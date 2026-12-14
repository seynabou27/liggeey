/* Offres et candidatures : lecture, droits et modifications.

   Les lignes renvoyées ont la forme attendue par chaque espace du prototype, pour que les écrans
   restent identiques (lib/fixtures/offres.mjs garde les données d’origine) :
   - chercheur : offres actives, ses candidatures ;
   - entreprise : ses offres (avec le nombre et la liste des candidats), les candidatures reçues ;
   - admin : toutes les offres et toutes les candidatures, et les offres à vérifier.

   Droits :
   - seul un chercheur postule, à une offre active, une fois par offre ;
   - une entreprise ne voit et ne modifie que ses offres et les candidatures reçues sur ses offres ;
     elle ne peut pas rendre une offre active elle-même : c’est l’admin qui valide. */

import { and, eq, inArray, ne, sql } from 'drizzle-orm';
import { offres, candidatures, utilisateurs } from './schema.mjs';
import { dateFr, telephoneAffiche } from './annuaire.mjs';
import { suiviCandidat, STATUTS_CANDIDATURE, STATUTS_OFFRE } from '../candidatures.mjs';
import { notifierOffreAVerifier } from './messagerie.mjs';
import { lireProfil, documentsCandidature } from './profils.mjs';
import { verifierQuota, verifierDroit, entrepriseAbonnee } from './abonnements.mjs';
import { suivreCandidature } from './suivi.mjs';

/* ---------- Formats ---------- */

const aujourdHui = () => new Date().toISOString().slice(0, 10);
/** « 2026-08-15 » → « 15/08 » */
const dateCourte = (iso) => (iso ? `${String(iso).slice(8, 10)}/${String(iso).slice(5, 7)}` : '');
const ville = (localisation) => String(localisation ?? '').split(',')[0].trim();
const sansVide = (objet) => Object.fromEntries(Object.entries(objet).filter(([, v]) => v !== null && v !== undefined));

/** Offre vue par le chercheur (liste et fiche « Offres d’emploi »). */
export function offreChercheur(o) {
  return sansVide({
    ...o.donnees,
    id: o.id,
    titre: o.titre,
    contrat: o.contrat,
    entreprise: o.entrepriseNom,
    secteur: o.secteur,
    localisation: o.localisation,
    experience: o.experience,
    salaire: o.salaire,
    publieeLe: o.publieeLe,
    dateLimite: o.dateLimite,
    description: o.description,
    ...(o.missions?.length ? { missions: o.missions } : {}),
    competences: o.competences?.length ? o.competences : o.categorie ? [o.categorie] : [],
    sponsorisee: o.sponsorisee || undefined,
  });
}

/** Offre vue par l’entreprise (« Mes offres »), avec ses candidats. */
export function offreEntreprise(o, cands = []) {
  return sansVide({
    ...o.donnees,
    id: o.id,
    titre: o.titre,
    categorie: o.categorie ?? (o.secteur || undefined),
    contrat: o.contrat,
    salaire: o.salaire,
    localisation: o.localisation,
    statut: o.statut,
    nbCandidatures: cands.length,
    experience: o.experience,
    dateLimite: o.dateLimite,
    description: o.description,
    competences: o.competences ?? [],
    candidats: cands.map((c) => sansVide({ nom: c.candidat.nom, metier: c.candidat.metier, date: dateCourte(c.date), statut: c.statut, photo: c.candidat.photo })),
    soumiseLe: o.soumiseLe ? dateFr(o.soumiseLe) : undefined,
    sponsorisee: o.sponsorisee || undefined,
    motifRefus: o.motifRefus,
    decision: o.decision,
    entreprise: o.entrepriseNom,
  });
}

/** Offre vue par l’admin (liste « Offres d’emploi »). */
export function offreAdmin(o, cands = []) {
  return {
    id: o.id,
    titre: o.titre,
    entreprise: o.entrepriseNom,
    secteur: o.secteur,
    candidatures: cands.length,
    date: dateFr(o.publieeLe ?? o.soumiseLe),
    statut: o.statut,
    localisation: o.localisation,
    contrat: o.contrat,
    experience: o.experience ?? '—',
    salaire: o.salaire ?? '—',
    description: o.description,
    competences: o.competences ?? [],
    publieeLe: o.publieeLe ? dateFr(o.publieeLe) : '—',
    expireLe: o.dateLimite ?? '—',
    candidatsRecents: cands.slice(0, 3).map((c) => ({ title: c.candidat.nom, sub: c.candidat.metier ?? '', badge: c.statut })),
  };
}

/** Candidature vue par le candidat (« Mes candidatures »). */
export function candidatureChercheur(c, o) {
  return sansVide({
    id: c.id,
    offreId: o.id,
    poste: o.titre,
    entreprise: o.entrepriseNom,
    ville: ville(o.localisation),
    date: dateFr(c.date),
    statut: c.statutCandidat,
    step: c.etape,
    embauche: c.embauche || undefined,
    negative: c.statut === 'Rejeté' || undefined,
    motif: c.motif,
  });
}

/**
 * Candidature vue par l’entreprise (« Candidatures »).
 * masquer : entreprise sans formule, sans les coordonnées ni les fichiers du candidat (noms des documents gardés).
 */
export function candidatureEntreprise(c, o, { masquer = false } = {}) {
  const { nom, metier, localisation, experience, competences, photo, ...reste } = c.candidat ?? {};
  let { telephone, email, documents } = c.candidat ?? {};
  if (masquer) {
    telephone = '';
    email = '';
    documents = (documents ?? []).map(({ fichierId, ...d }) => d);
  }
  return sansVide({
    ...reste,
    id: c.id,
    nom,
    metier: metier ?? '',
    localisation: localisation ?? '',
    offre: o.titre,
    date: dateFr(c.date),
    statut: c.statut,
    experience: experience ?? '',
    telephone: telephone ?? '',
    email: email ?? '',
    lettre: c.lettre,
    competences: competences ?? [],
    documents: documents ?? [],
    photo,
  });
}

/** Candidature vue par l’admin : celle de l’entreprise, avec le nom de l’entreprise. */
export const candidatureAdmin = (c, o) => ({ ...candidatureEntreprise(c, o), entreprise: o.entrepriseNom });

/* ---------- Lecture ---------- */

// Vraies données d’abord (les plus récentes en tête), puis les données de test dans leur ordre d’origine.
const ORDRE_OFFRES = [sql`coalesce(${offres.ordre}, 0) asc`, sql`${offres.creeLe} desc`];
const ORDRE_CANDIDATURES = [sql`coalesce(${candidatures.ordre}, 0) asc`, sql`${candidatures.creeLe} desc`];

async function candidaturesDesOffres(db, ids) {
  if (!ids.length) return new Map();
  const lignes = await db.select().from(candidatures).where(inArray(candidatures.offreId, ids)).orderBy(...ORDRE_CANDIDATURES);
  const parOffre = new Map();
  for (const c of lignes) parOffre.set(c.offreId, [...(parOffre.get(c.offreId) ?? []), c]);
  return parOffre;
}

async function candidaturesAvecOffre(db, condition) {
  const lignes = await db
    .select({ c: candidatures, o: offres })
    .from(candidatures)
    .innerJoin(offres, eq(candidatures.offreId, offres.id))
    .where(condition)
    .orderBy(...ORDRE_CANDIDATURES);
  return lignes;
}

/** Offres actives, pour la vitrine du site : 8 au plus, sponsorisées puis récentes. */
export async function offresVitrine(db, limite = 8) {
  return db
    .select()
    .from(offres)
    .where(eq(offres.statut, 'Active'))
    .orderBy(sql`${offres.sponsorisee} desc`, sql`${offres.publieeLe} desc nulls last`, ...ORDRE_OFFRES)
    .limit(limite);
}

/**
 * Données de l’espace du compte connecté.
 * chercheur → { offres, candidatures } ; entreprise → { offres, candidatures } ; admin → { offres (à vérifier ou décidées) }.
 */
export async function donneesEspace(db, u) {
  if (u.profil === 'chercheur') {
    const actives = await db.select().from(offres).where(eq(offres.statut, 'Active')).orderBy(...ORDRE_OFFRES);
    const miennes = await candidaturesAvecOffre(db, eq(candidatures.candidatId, u.id));
    return { offres: actives.map(offreChercheur), candidatures: miennes.map(({ c, o }) => candidatureChercheur(c, o)) };
  }
  if (u.profil === 'entreprise') {
    const lignes = await db
      .select()
      .from(offres)
      .where(and(eq(offres.entrepriseId, u.id), ne(offres.statut, 'Archivée')))
      .orderBy(...ORDRE_OFFRES);
    const parOffre = await candidaturesDesOffres(db, lignes.map((o) => o.id));
    const recues = await candidaturesAvecOffre(db, eq(offres.entrepriseId, u.id));
    const masquer = !(await entrepriseAbonnee(db, u.id));
    return {
      offres: lignes.map((o) => offreEntreprise(o, parOffre.get(o.id))),
      candidatures: recues.map(({ c, o }) => candidatureEntreprise(c, o, { masquer })),
    };
  }
  if (u.profil === 'admin') {
    const lignes = await db
      .select()
      .from(offres)
      .where(sql`${offres.statut} = 'En vérification' or ${offres.decision} is not null`)
      .orderBy(...ORDRE_OFFRES);
    const parOffre = await candidaturesDesOffres(db, lignes.map((o) => o.id));
    return { offres: lignes.map((o) => offreEntreprise(o, parOffre.get(o.id))) };
  }
  return {};
}

export async function listerOffresAdmin(db) {
  const lignes = await db.select().from(offres).orderBy(...ORDRE_OFFRES);
  const parOffre = await candidaturesDesOffres(db, lignes.map((o) => o.id));
  return lignes.map((o) => offreAdmin(o, parOffre.get(o.id)));
}

export async function listerCandidaturesAdmin(db) {
  const lignes = await candidaturesAvecOffre(db, sql`true`);
  return lignes.map(({ c, o }) => candidatureAdmin(c, o));
}

/* ---------- Validation ---------- */

const texte = (v, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const liste = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, 80)).filter(Boolean).slice(0, 20) : []);

/** Champs d’une offre saisis par l’entreprise. Renvoie { erreur } ou { valeurs }. */
function champsOffre(e) {
  const valeurs = {
    titre: texte(e?.titre, 120),
    categorie: texte(e?.categorie, 60) || null,
    contrat: texte(e?.contrat, 30),
    salaire: texte(e?.salaire, 60) || null,
    localisation: texte(e?.localisation, 120),
    experience: texte(e?.experience, 60) || null,
    dateLimite: texte(e?.dateLimite, 60) || null,
    description: texte(e?.description, 4000),
    competences: liste(e?.competences),
  };
  if (!valeurs.titre || !valeurs.contrat || !valeurs.localisation) return { erreur: 'Titre, contrat et lieu sont obligatoires.' };
  return { valeurs };
}

/* ---------- Chercheur ---------- */

/** Postuler. Renvoie { candidature } ou { erreur, status }. */
export async function postuler(db, u, offreId) {
  const [o] = await db.select().from(offres).where(eq(offres.id, offreId)).limit(1);
  if (!o || o.statut !== 'Active') return { erreur: 'Cette offre n’est plus disponible.', status: 404 };
  const [deja] = await db.select({ id: candidatures.id }).from(candidatures).where(and(eq(candidatures.offreId, o.id), eq(candidatures.candidatId, u.id))).limit(1);
  if (deja) return { erreur: 'Vous avez déjà postulé à cette offre.', status: 409 };
  const quota = await verifierQuota(db, u, 'candidatures');
  if (quota) return quota;
  // Profil du candidat au moment de la candidature, avec son CV (que l’entreprise peut télécharger).
  const fiche = u.details?.fiche ?? {};
  const { profil } = await lireProfil(db, u);
  const candidat = sansVide({
    nom: u.nom,
    metier: profil.profession || fiche.metier || u.details?.metier,
    localisation: profil.ville || fiche.ville || u.details?.ville,
    experience: fiche.experience,
    telephone: profil.telephone || telephoneAffiche(u.telephone),
    email: profil.email || u.email,
    competences: profil.competences ?? fiche.competences ?? [],
    documents: await documentsCandidature(db, u),
    photo: profil.photo ?? fiche.photo,
  });
  try {
    const [c] = await db
      .insert(candidatures)
      .values({ offreId: o.id, candidatId: u.id, candidat, statut: 'Nouveau', ...suiviCandidat('Nouveau'), date: aujourdHui() })
      .returning();
    return { candidature: candidatureChercheur(c, o) };
  } catch (e) {
    const contrainte = e?.constraint ?? e?.cause?.constraint ?? '';
    if (contrainte.includes('offre_candidat')) return { erreur: 'Vous avez déjà postulé à cette offre.', status: 409 };
    throw e;
  }
}

/* ---------- Entreprise ---------- */

/** Nouvelle offre : toujours envoyée à l’admin pour vérification. */
export async function creerOffre(db, u, entree) {
  const { erreur, valeurs } = champsOffre(entree);
  if (erreur) return { erreur, status: 400 };
  const quota = await verifierQuota(db, u, 'offres');
  if (quota) return quota;
  const [o] = await db
    .insert(offres)
    .values({
      ...valeurs,
      entrepriseId: u.id,
      entrepriseNom: u.details?.fiche?.nom ?? u.details?.entreprise ?? u.nom,
      secteur: u.details?.secteur ?? '',
      statut: 'En vérification',
      soumiseLe: aujourdHui(),
    })
    .returning();
  await notifierOffreAVerifier(db, o);
  return { offre: offreEntreprise(o, []) };
}

/**
 * Modification par l’entreprise : contenu, sponsorisation, mise en pause ou clôture.
 * Une offre refusée puis corrigée repart en vérification. L’entreprise ne peut pas activer une offre elle-même
 * (sauf reprise d’une offre qu’elle avait mise en pause).
 */
export async function modifierOffreEntreprise(db, u, id, entree) {
  const [o] = await db.select().from(offres).where(and(eq(offres.id, id), eq(offres.entrepriseId, u.id))).limit(1);
  if (!o) return { erreur: 'Offre introuvable.', status: 404 };
  const maj = {};

  const contenu = ['titre', 'contrat', 'localisation', 'description', 'competences', 'categorie', 'salaire', 'experience', 'dateLimite'].some((k) => k in (entree ?? {}));
  if (contenu) {
    const { erreur, valeurs } = champsOffre({ ...offreEntreprise(o), ...entree });
    if (erreur) return { erreur, status: 400 };
    Object.assign(maj, valeurs);
  }
  if (entree?.sponsorisee === true && !o.sponsorisee) {
    const refus = await verifierDroit(db, u, 'sponsoring');
    if (refus) return refus;
    maj.sponsorisee = true;
  }

  if (o.statut === 'Refusée' && contenu) Object.assign(maj, { statut: 'En vérification', soumiseLe: aujourdHui(), motifRefus: null });
  else if (typeof entree?.statut === 'string' && entree.statut !== o.statut) {
    const permis = ['Clôturée', 'En pause'].includes(entree.statut) || (entree.statut === 'Active' && o.statut === 'En pause');
    if (!permis) return { erreur: 'Ce changement de statut est réservé à l’équipe LIGGEEY.', status: 403 };
    maj.statut = entree.statut;
  }
  if (!Object.keys(maj).length) return { offre: await offreAvecCandidats(db, o, offreEntreprise) };

  const [modifiee] = await db.update(offres).set({ ...maj, misAJourLe: new Date() }).where(eq(offres.id, id)).returning();
  if (o.statut === 'Refusée' && modifiee.statut === 'En vérification') await notifierOffreAVerifier(db, modifiee, { corrigee: true });
  return { offre: await offreAvecCandidats(db, modifiee, offreEntreprise) };
}

async function offreAvecCandidats(db, o, forme) {
  const parOffre = await candidaturesDesOffres(db, [o.id]);
  return forme(o, parOffre.get(o.id));
}

/** L’entreprise change le statut d’une candidature reçue ; le candidat voit l’étape correspondante. */
export async function modifierCandidatureEntreprise(db, u, id, statut) {
  if (!STATUTS_CANDIDATURE.includes(statut)) return { erreur: 'Statut inconnu.', status: 400 };
  const [ligne] = await db
    .select({ c: candidatures, o: offres })
    .from(candidatures)
    .innerJoin(offres, eq(candidatures.offreId, offres.id))
    .where(and(eq(candidatures.id, id), eq(offres.entrepriseId, u.id)))
    .limit(1);
  if (!ligne) return { erreur: 'Candidature introuvable.', status: 404 };
  let [c] = await db
    .update(candidatures)
    .set({ statut, ...suiviCandidat(statut), motif: null, misAJourLe: new Date() })
    .where(eq(candidatures.id, id))
    .returning();
  // Retenue : l’embauche est suivie 90 jours (lib/serveur/suivi.mjs).
  const embauche = await suivreCandidature(db, { candidature: c, offre: ligne.o, entreprise: u });
  if (embauche !== c.embauche) [c] = await db.update(candidatures).set({ embauche }).where(eq(candidatures.id, id)).returning();
  return { candidature: candidatureEntreprise(c, ligne.o, { masquer: !(await entrepriseAbonnee(db, u.id)) }) };
}

/* ---------- Admin ---------- */

/** Décision sur une offre à vérifier (Active ou Refusée), ou changement de statut depuis la liste. */
export async function modifierOffreAdmin(db, id, { statut, motif } = {}) {
  if (!STATUTS_OFFRE.includes(statut)) return { erreur: 'Statut inconnu.', status: 400 };
  const [o] = await db.select().from(offres).where(eq(offres.id, id)).limit(1);
  if (!o) return { erreur: 'Offre introuvable.', status: 404 };
  const maj = { statut, misAJourLe: new Date() };
  if (o.statut === 'En vérification' && (statut === 'Active' || statut === 'Refusée')) {
    const motifPropre = texte(motif, 500) || null;
    maj.motifRefus = statut === 'Refusée' ? motifPropre : null;
    maj.decision = { statut, le: dateFr(new Date()), motif: statut === 'Refusée' ? motifPropre : null };
  }
  if (statut === 'Active' && !o.publieeLe) maj.publieeLe = aujourdHui();
  const [modifiee] = await db.update(offres).set(maj).where(eq(offres.id, id)).returning();
  const parOffre = await candidaturesDesOffres(db, [id]);
  return { ligne: offreAdmin(modifiee, parOffre.get(id)), offre: offreEntreprise(modifiee, parOffre.get(id)) };
}

export async function supprimerOffre(db, id) {
  const r = await db.delete(offres).where(eq(offres.id, id)).returning({ id: offres.id });
  return r.length > 0;
}

export async function modifierCandidatureAdmin(db, id, statut) {
  if (!STATUTS_CANDIDATURE.includes(statut)) return { erreur: 'Statut inconnu.', status: 400 };
  const [ligne] = await db.select({ c: candidatures, o: offres }).from(candidatures).innerJoin(offres, eq(candidatures.offreId, offres.id)).where(eq(candidatures.id, id)).limit(1);
  if (!ligne) return { erreur: 'Candidature introuvable.', status: 404 };
  const [c] = await db.update(candidatures).set({ statut, ...suiviCandidat(statut), misAJourLe: new Date() }).where(eq(candidatures.id, id)).returning();
  return { ligne: candidatureAdmin(c, ligne.o) };
}

export async function supprimerCandidature(db, id) {
  const r = await db.delete(candidatures).where(eq(candidatures.id, id)).returning({ id: candidatures.id });
  return r.length > 0;
}

/* ---------- Données de test ---------- */

/* Offres de test : numéro d’ordre de 1 à 8999. Au-delà (9001 à 9007) : les offres de la soutenance, ajoutées
   à la main dans la base en ligne, qui ne sont ni des offres de test ni à supprimer avec elles. */
const OFFRE_DE_TEST = sql`${offres.ordre} is not null and ${offres.ordre} < 9000`;

/** Crée les offres et candidatures de test (lib/fixtures/offres.mjs), si elles n’existent pas encore. */
export async function amorcerOffres(db, { offres: lignesOffres, candidatures: lignesCandidatures }) {
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(offres).where(OFFRE_DE_TEST);
  if (n > 0) return { offres: 0, candidatures: 0 };
  const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
  const idParEmail = new Map(comptes.map((c) => [c.email, c.id]));
  const idParCle = new Map();
  for (const { cle, entrepriseEmail, ...o } of lignesOffres) {
    const [creee] = await db
      .insert(offres)
      .values({ ...o, entrepriseId: entrepriseEmail ? idParEmail.get(entrepriseEmail) ?? null : null })
      .returning({ id: offres.id });
    idParCle.set(cle, creee.id);
  }
  for (const { offreCle, candidatEmail, ...c } of lignesCandidatures) {
    await db.insert(candidatures).values({ ...c, offreId: idParCle.get(offreCle), candidatId: idParEmail.get(candidatEmail) ?? null });
  }
  return { offres: lignesOffres.length, candidatures: lignesCandidatures.length };
}

/** Supprime les offres de test (et leurs candidatures). */
export async function supprimerOffresTest(db) {
  await db.delete(offres).where(OFFRE_DE_TEST);
}
