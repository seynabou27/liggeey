/* Prestataires : services, missions, avis, et recherche par les entreprises.

   Les lignes ont la forme attendue par chaque écran du prototype (lib/fixtures/prestations.mjs), pour que les
   écrans restent identiques :
   - prestataire : ses services, ses missions, ses avis ;
   - entreprise : « Trouver un prestataire » (profils de test, puis les vrais inscrits) et proposition de mission ;
   - admin : tous les services et toutes les missions.

   Droits :
   - un prestataire ne voit et ne modifie que ses services et ses missions ; il ne peut pas rendre disponible
     un service suspendu par l’admin ;
   - une entreprise propose une mission à un prestataire actif (10 propositions par heure au plus) ;
   - le prestataire répond (accepter, refuser, proposer un autre tarif) ; l’entreprise est prévenue par la messagerie. */

import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { services, missions, avis, utilisateurs, profils } from './schema.mjs';
import { dateFr } from './annuaire.mjs';
import { lireProfil, profilParDefaut, photoDuCompte } from './profils.mjs';
import { messageAuProfil } from './messagerie.mjs';
import { verifierQuota, verifierDroit } from './abonnements.mjs';

const DOMAINE_TEST = 'test.liggeey.sn';
const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
const moisAnnee = (d) => `${MOIS[new Date(d).getUTCMonth()]} ${new Date(d).getUTCFullYear()}`;
const sauf = (o, cles) => Object.fromEntries(Object.entries(o ?? {}).filter(([k]) => !cles.includes(k)));
const texte = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
/** « 30 novembre 2026 à 14 h 05 » (heure de Dakar = UTC). */
const horodatage = (d = new Date()) => `${dateFr(d)} à ${d.getUTCHours()} h ${String(d.getUTCMinutes()).padStart(2, '0')}`;

/* ---------- Services ---------- */

export const statutService = (s) => (s.suspendu ? 'Suspendu' : s.disponible ? 'Actif' : 'En pause');

/** Service vu par le prestataire (« Mes services »). */
export function serviceVue(s) {
  const d = s.donnees ?? {};
  return {
    ...sauf(d, ['cle', 'admin']),
    id: s.id,
    nom: s.nom,
    tag: s.categorie,
    tarifBase: s.tarifBase,
    disponible: s.disponible && !s.suspendu,
    ...(s.suspendu ? { suspendu: true } : {}),
    note: d.note ?? 0,
    missions: d.missions ?? 0,
    avis: d.avis ?? [],
  };
}

/** Service vu par l’admin (liste « Services »). */
function serviceAdmin(s, profil) {
  const d = s.donnees ?? {};
  if (d.admin) return { ...d.admin, id: s.id, statut: statutService(s) };
  const p = profil ?? {};
  return {
    id: s.id,
    prestataire: s.prestataireNom,
    metier: p.metier || '',
    experience: p.experience ? `${p.experience} d’expérience` : '—',
    service: s.nom,
    categorie: s.categorie,
    tarif: s.tarifBase,
    statut: statutService(s),
    date: dateFr(s.creeLe),
    description: d.description ?? '',
    tarifHoraire: d.tarifSimple || '—',
    forfaitInstallation: d.tarifComplete || '—',
    zones: String(d.zone ?? '').split(',').map((z) => z.trim()).filter(Boolean),
    devisRecus: 0,
    missionsTerminees: d.missions ?? 0,
    note: d.note ?? 0,
    avis: (d.avis ?? []).map((a) => ({ title: a.auteur, sub: a.commentaire, value: `${a.note}/5` })),
  };
}

const CHAMPS_SERVICE = { description: 2000, tarifDeplacement: 60, tarifSimple: 60, tarifComplete: 60, zone: 200, disponibilite: 200 };

function champsService(e, actuel = {}) {
  const v = {
    nom: texte(e?.nom ?? actuel.nom, 120),
    categorie: texte(e?.tag ?? actuel.tag, 60),
    tarifBase: texte(e?.tarifBase ?? actuel.tarifBase, 60),
  };
  const donnees = {};
  for (const [cle, max] of Object.entries(CHAMPS_SERVICE)) donnees[cle] = texte(e?.[cle] ?? actuel[cle] ?? '', max);
  if (!v.nom || !v.categorie || !donnees.description || !v.tarifBase) return { erreur: 'Nom, catégorie, description et tarif de base sont obligatoires.' };
  return { valeurs: v, donnees };
}

export async function creerService(db, u, entree) {
  const { erreur, valeurs, donnees } = champsService(entree);
  if (erreur) return { erreur, status: 400 };
  const quota = await verifierQuota(db, u, 'services');
  if (quota) return quota;
  const [s] = await db
    .insert(services)
    .values({ ...valeurs, prestataireId: u.id, prestataireNom: u.nom, disponible: entree?.disponible !== false, donnees: { ...donnees, note: 0, missions: 0, avis: [] } })
    .returning();
  return { service: serviceVue(s) };
}

export async function modifierService(db, u, id, entree) {
  const [s] = await db.select().from(services).where(and(eq(services.id, id), eq(services.prestataireId, u.id), eq(services.archive, false))).limit(1);
  if (!s) return { erreur: 'Service introuvable.', status: 404 };
  const maj = {};
  const contenu = ['nom', 'tag', 'tarifBase', ...Object.keys(CHAMPS_SERVICE)].some((k) => k in (entree ?? {}));
  if (contenu) {
    const { erreur, valeurs, donnees } = champsService(entree, serviceVue(s));
    if (erreur) return { erreur, status: 400 };
    Object.assign(maj, valeurs, { donnees: { ...s.donnees, ...donnees } });
  }
  if (typeof entree?.disponible === 'boolean') {
    if (entree.disponible && s.suspendu) return { erreur: 'Ce service est suspendu par l’équipe LIGGEEY. Écrivez-nous pour le réactiver.', status: 403 };
    maj.disponible = entree.disponible;
  }
  if (!Object.keys(maj).length) return { service: serviceVue(s) };
  const [m] = await db.update(services).set({ ...maj, misAJourLe: new Date() }).where(eq(services.id, id)).returning();
  return { service: serviceVue(m) };
}

export async function archiverService(db, u, id) {
  const r = await db
    .update(services)
    .set({ archive: true, disponible: false, misAJourLe: new Date() })
    .where(and(eq(services.id, id), eq(services.prestataireId, u.id)))
    .returning({ id: services.id });
  return r.length ? {} : { erreur: 'Service introuvable.', status: 404 };
}

/* ---------- Missions ---------- */

/** Mission vue par le prestataire (« Missions »). */
export function missionVue(m) {
  const d = m.donnees ?? {};
  return {
    ...sauf(d, ['cle', 'admin', 'historique', 'statutPaiement']),
    id: m.id,
    titre: m.titre,
    client: m.clientNom,
    budget: m.budget,
    statut: m.statut,
    description: m.description,
    ...(m.contreOffre ? { contreOffre: m.contreOffre } : {}),
    le: m.creeLe.toISOString(),
  };
}

/** Mission vue par l’admin (liste « Missions »). */
function missionAdmin(m) {
  const d = m.donnees ?? {};
  if (d.admin) return { ...d.admin, id: m.id, statut: m.statut, statutPaiement: d.statutPaiement };
  return {
    id: m.id,
    refId: `M-${new Date(m.creeLe).getUTCFullYear()}-${String(m.numero).padStart(3, '0')}`,
    description: m.titre,
    prestataire: m.prestataireNom,
    client: m.clientNom,
    service: d.type || '—',
    statut: m.statut,
    montant: m.budget || '—',
    dateDebut: d.dateSouhaitee || '—',
    dateFin: '—',
    duree: d.dureeEstimee || '—',
    statutPaiement: d.statutPaiement ?? (m.statut === 'Terminée' ? 'Payé' : 'En attente'),
    historique: d.historique ?? [],
  };
}

const evenement = (label, par) => ({ label, meta: `${horodatage()} · Par ${par}` });

/** Au plus 10 propositions par entreprise et par heure. */
async function tropDePropositions(db, entrepriseId) {
  const [{ n }] = await db
    .select({ n: sql`count(*)::int` })
    .from(missions)
    .where(and(eq(missions.clientId, entrepriseId), sql`${missions.creeLe} > now() - interval '1 hour'`));
  return n >= 10;
}

/** Proposition de mission par une entreprise. Le prestataire est prévenu par la messagerie. Renvoie { mission } ou { erreur, status }. */
export async function proposerMission(db, entreprise, prestataireId, entree) {
  const refus = await verifierDroit(db, entreprise, 'contactPrestataires');
  if (refus) return refus;
  const valeurs = {
    titre: texte(entree?.titre, 120),
    description: texte(entree?.description, 2000),
    lieu: texte(entree?.lieu, 120),
    dateSouhaitee: texte(entree?.dateSouhaitee, 60) || 'À convenir',
    budget: texte(entree?.budget, 40),
  };
  if (!valeurs.titre || !valeurs.description || !valeurs.lieu || !valeurs.budget) return { erreur: 'Intitulé, description, lieu et budget sont obligatoires.', status: 400 };
  if (/^\d[\d\s]*$/.test(valeurs.budget)) valeurs.budget = `${valeurs.budget.replace(/\s/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;

  const [p] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, prestataireId)).limit(1);
  if (!p || p.profil !== 'prestataire' || p.statut !== 'actif') return { erreur: 'Ce prestataire n’est plus disponible.', status: 404 };
  if (await tropDePropositions(db, entreprise.id)) return { erreur: 'Vous avez envoyé beaucoup de propositions. Réessayez dans une heure.', status: 429 };

  const { profil: e } = await lireProfil(db, entreprise);
  const [{ n: precedentes }] = await db
    .select({ n: sql`count(*)::int` })
    .from(missions)
    .where(and(eq(missions.clientId, entreprise.id), eq(missions.prestataireId, p.id)));
  const clientNom = e.nom || entreprise.details?.entreprise || entreprise.nom;
  const [m] = await db
    .insert(missions)
    .values({
      prestataireId: p.id,
      prestataireNom: p.nom,
      clientId: entreprise.id,
      clientNom,
      titre: valeurs.titre,
      description: valeurs.description,
      budget: valeurs.budget,
      statut: 'En attente',
      donnees: {
        ville: valeurs.lieu.split(',')[0].trim(),
        lieu: valeurs.lieu,
        dateSouhaitee: valeurs.dateSouhaitee,
        type: '',
        dureeEstimee: '',
        telephone: e.recruteur?.telephone || e.telephone || '',
        email: e.recruteur?.email || e.email || '',
        membreDepuis: moisAnnee(entreprise.creeLe),
        missionsPrecedentes: precedentes,
        historique: [evenement('Mission proposée', clientNom)],
      },
    })
    .returning();
  await messageAuProfil(db, p, `Nouvelle demande de mission de ${clientNom} : « ${m.titre} » (${m.budget}). Retrouvez-la dans « Missions » pour l’accepter, la refuser ou proposer un autre tarif.`);
  return { mission: missionVue(m) };
}

/* Réponses permises au prestataire : statut voulu → statuts de départ. */
const TRANSITIONS = { Acceptée: ['En attente'], Refusée: ['En attente'], 'En cours': ['Acceptée'], Terminée: ['En cours'] };

/** Réponse du prestataire : { statut } ou { contreOffre }. L’entreprise est prévenue. */
export async function repondreMission(db, u, id, entree) {
  const [m] = await db.select().from(missions).where(and(eq(missions.id, id), eq(missions.prestataireId, u.id))).limit(1);
  if (!m) return { erreur: 'Mission introuvable.', status: 404 };
  const d = m.donnees ?? {};
  let maj;
  let message;
  if (typeof entree?.contreOffre === 'string') {
    const montant = texte(entree.contreOffre, 30);
    if (!montant) return { erreur: 'Indiquez le montant proposé.', status: 400 };
    if (m.statut !== 'En attente') return { erreur: 'Cette mission n’attend plus de réponse.', status: 409 };
    const refus = await verifierDroit(db, u, 'contreOffre');
    if (refus) return refus;
    maj = { contreOffre: montant, donnees: { ...d, historique: [...(d.historique ?? []), evenement(`Autre tarif proposé : ${montant} FCFA`, u.nom)] } };
    const { profil } = await lireProfil(db, u);
    message = `${u.nom} propose un autre tarif pour la mission « ${m.titre} » : ${montant} FCFA au lieu de ${m.budget}.${profil.telephone ? ` Répondez-lui au ${profil.telephone}.` : ''}`;
  } else {
    const statut = entree?.statut;
    if (!TRANSITIONS[statut]) return { erreur: 'Statut inconnu.', status: 400 };
    if (!TRANSITIONS[statut].includes(m.statut)) return { erreur: 'Cette mission a déjà changé de statut.', status: 409 };
    const libelle = { Acceptée: 'Mission acceptée', Refusée: 'Mission refusée', 'En cours': 'Début des travaux', Terminée: 'Mission terminée' }[statut];
    maj = { statut, donnees: { ...d, historique: [...(d.historique ?? []), evenement(libelle, u.nom)] } };
    message = {
      Acceptée: `${u.nom} a accepté votre mission « ${m.titre} ». Vous pouvez le contacter pour organiser l’intervention.`,
      Refusée: `${u.nom} n’est pas disponible pour votre mission « ${m.titre} ». Vous pouvez la proposer à un autre prestataire depuis « Trouver un prestataire ».`,
      'En cours': `${u.nom} a commencé la mission « ${m.titre} ».`,
      Terminée: `${u.nom} a terminé la mission « ${m.titre} ».`,
    }[statut];
  }
  const [modifiee] = await db.update(missions).set({ ...maj, misAJourLe: new Date() }).where(eq(missions.id, id)).returning();
  if (m.clientId) {
    const [client] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, m.clientId)).limit(1);
    if (client) await messageAuProfil(db, client, message);
  }
  return { mission: missionVue(modifiee) };
}

/* ---------- Avis ---------- */

const avisVue = (a) => ({ auteur: a.auteur, service: a.service ?? undefined, note: a.note, date: a.date ?? dateFr(a.creeLe), commentaire: a.commentaire });

const ORDRE = (table) => [sql`coalesce(${table.ordre}, 0) asc`, desc(table.creeLe)];

/** Données de l’espace prestataire : { services, missions, avis }. */
export async function donneesPrestataire(db, u) {
  const mesServices = await db
    .select()
    .from(services)
    .where(and(eq(services.prestataireId, u.id), eq(services.archive, false)))
    .orderBy(sql`coalesce(${services.ordre}, 2147483647) asc`, asc(services.creeLe));
  const mesMissions = await db.select().from(missions).where(eq(missions.prestataireId, u.id)).orderBy(...ORDRE(missions));
  const mesAvis = await db.select().from(avis).where(eq(avis.prestataireId, u.id)).orderBy(...ORDRE(avis));
  return { services: mesServices.map(serviceVue), missions: mesMissions.map(missionVue), avis: mesAvis.map(avisVue) };
}

/* ---------- Recherche (entreprise) ---------- */

/**
 * « Trouver un prestataire » : les profils de test de la recherche (dans leur ordre), puis les vrais inscrits
 * (les plus récents d’abord). Les autres comptes de test (annuaire, personnage) n’y figurent pas.
 */
export async function rechercherPrestataires(db, entreprise) {
  const comptes = await db
    .select({ u: utilisateurs, profil: profils.donnees })
    .from(utilisateurs)
    .leftJoin(profils, eq(profils.utilisateurId, utilisateurs.id))
    .where(
      and(
        eq(utilisateurs.profil, 'prestataire'),
        eq(utilisateurs.statut, 'actif'),
        sql`(${utilisateurs.details} ? 'recherche' or ${utilisateurs.email} is null or ${utilisateurs.email} not like ${`%@${DOMAINE_TEST}`})`,
      ),
    )
    .orderBy(sql`${utilisateurs.details} ->> 'recherche' asc nulls last`, desc(utilisateurs.creeLe));
  const ids = comptes.map((c) => c.u.id);
  if (!ids.length) return [];
  const tousAvis = await db.select().from(avis).where(inArray(avis.prestataireId, ids)).orderBy(...ORDRE(avis));
  const dispo = await db
    .select({ id: services.prestataireId })
    .from(services)
    .where(and(inArray(services.prestataireId, ids), eq(services.disponible, true), eq(services.suspendu, false), eq(services.archive, false)));
  const proposees = await db
    .select({ id: missions.prestataireId })
    .from(missions)
    .where(and(eq(missions.clientId, entreprise.id), eq(missions.statut, 'En attente'), inArray(missions.prestataireId, ids)));
  const avecService = new Set(dispo.map((x) => x.id));
  const dejaProposee = new Set(proposees.map((x) => x.id));

  return comptes.map(({ u, profil }) => {
    const p = { ...(profil ?? profilParDefaut(u)), ...(photoDuCompte(u) ? { photo: photoDuCompte(u) } : {}) };
    const sesAvis = tousAvis.filter((a) => a.prestataireId === u.id);
    const moyenne = sesAvis.length ? sesAvis.reduce((s, a) => s + a.note, 0) / sesAvis.length : 0;
    return {
      id: u.id,
      nom: u.nom,
      metier: p.metier || u.details?.competences || '',
      localisation: p.localisation || u.details?.ville || '',
      experience: p.experience ? `${p.experience} d’expérience` : '',
      note: p.note ?? Math.round(moyenne * 10) / 10,
      disponible: p.disponible ?? avecService.has(u.id),
      telephone: p.telephone || '',
      email: p.email || '',
      timeline: p.timeline ?? [],
      competences: p.competences ?? (p.metier ? [p.metier] : []),
      avis: sesAvis.map(({ auteur, date, note, commentaire, creeLe }) => ({ auteur, date: date ?? dateFr(creeLe), note, commentaire })),
      certifications: p.certifications ?? [],
      ...(p.photo ? { photo: p.photo } : {}),
      premium: !!p.premium,
      regularise: !!p.regularise,
      ...(dejaProposee.has(u.id) ? { missionProposee: true } : {}),
    };
  });
}

/* ---------- Admin ---------- */

export async function listerServicesAdmin(db) {
  const lignes = await db
    .select({ s: services, profil: profils.donnees })
    .from(services)
    .leftJoin(profils, eq(profils.utilisateurId, services.prestataireId))
    .where(eq(services.archive, false))
    .orderBy(...ORDRE(services));
  return lignes.map(({ s, profil }) => serviceAdmin(s, profil));
}

/** Admin : « Suspendu », « Actif » (réactivé) ou « En pause ». */
export async function modifierServiceAdmin(db, id, { statut } = {}) {
  const maj = { Suspendu: { suspendu: true, disponible: false }, Actif: { suspendu: false, disponible: true }, 'En pause': { disponible: false } }[statut];
  if (!maj) return { erreur: 'Statut inconnu.', status: 400 };
  const [s] = await db.update(services).set({ ...maj, misAJourLe: new Date() }).where(eq(services.id, id)).returning();
  if (!s) return { erreur: 'Service introuvable.', status: 404 };
  const [{ profil } = {}] = s.prestataireId ? await db.select({ profil: profils.donnees }).from(profils).where(eq(profils.utilisateurId, s.prestataireId)) : [];
  return { ligne: serviceAdmin(s, profil) };
}

export async function supprimerServiceAdmin(db, id) {
  const r = await db.delete(services).where(eq(services.id, id)).returning({ id: services.id });
  return r.length > 0;
}

export async function listerMissionsAdmin(db) {
  const lignes = await db.select().from(missions).orderBy(...ORDRE(missions));
  return lignes.map(missionAdmin);
}

/** Admin : annuler (« Annulée ») ou marquer comme terminée (« Terminée », avec statutPaiement « Payé »). */
export async function modifierMissionAdmin(db, id, { statut, statutPaiement } = {}) {
  if (!['Annulée', 'Terminée', 'En cours', 'En attente'].includes(statut)) return { erreur: 'Statut inconnu.', status: 400 };
  const [m] = await db.select().from(missions).where(eq(missions.id, id)).limit(1);
  if (!m) return { erreur: 'Mission introuvable.', status: 404 };
  const d = { ...(m.donnees ?? {}) };
  if (statutPaiement === 'Payé' || statutPaiement === 'En attente') d.statutPaiement = statutPaiement;
  if (!d.admin) d.historique = [...(d.historique ?? []), evenement(statut === 'Annulée' ? 'Mission annulée' : `Statut : ${statut}`, 'l’équipe LIGGEEY')];
  const [modifiee] = await db.update(missions).set({ statut, donnees: d, misAJourLe: new Date() }).where(eq(missions.id, id)).returning();
  if (statut === 'Annulée' && m.statut !== 'Annulée') {
    const ids = [m.prestataireId, m.clientId].filter(Boolean);
    const comptes = ids.length ? await db.select().from(utilisateurs).where(inArray(utilisateurs.id, ids)) : [];
    for (const c of comptes) await messageAuProfil(db, c, `La mission « ${m.titre} » a été annulée par l’équipe LIGGEEY. Écrivez-nous ici pour toute question.`);
  }
  return { ligne: missionAdmin(modifiee) };
}

export async function supprimerMissionAdmin(db, id) {
  const r = await db.delete(missions).where(eq(missions.id, id)).returning({ id: missions.id });
  return r.length > 0;
}

/* ---------- Données de test ---------- */

/** Services, missions et avis de test (lib/fixtures/prestations.mjs), s’ils n’existent pas encore. */
export async function amorcerPrestations(db, donnees) {
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(services).where(sql`${services.ordre} is not null`);
  if (n > 0) return { services: 0, missions: 0, avis: 0 };
  const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
  const idParEmail = new Map(comptes.map((c) => [c.email, c.id]));
  const id = (email) => (email ? idParEmail.get(email) ?? null : null);
  for (const { prestataireEmail, ...s } of donnees.services) await db.insert(services).values({ ...s, prestataireId: id(prestataireEmail) });
  for (const { prestataireEmail, ...m } of donnees.missions) await db.insert(missions).values({ ...m, prestataireId: id(prestataireEmail) });
  let nAvis = 0;
  for (const { prestataireEmail, ...a } of donnees.avis) {
    const prestataireId = id(prestataireEmail);
    if (!prestataireId) continue;
    await db.insert(avis).values({ ...a, prestataireId });
    nAvis += 1;
  }
  return { services: donnees.services.length, missions: donnees.missions.length, avis: nAvis };
}

/** Supprime les services, missions et avis de test. */
export async function supprimerPrestationsTest(db) {
  await db.delete(services).where(sql`${services.ordre} is not null`);
  await db.delete(missions).where(sql`${missions.ordre} is not null`);
  await db.delete(avis).where(sql`${avis.ordre} is not null`);
}
