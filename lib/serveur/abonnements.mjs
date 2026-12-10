/* Abonnements et paiements (étape 7).

   Formules et droits : lib/abonnements.mjs (prix et quotas modifiables par l’admin, table parametres).
   Sans abonnement payé en cours : Essentiel offert (chercheur, prestataire), « sans formule » pour une entreprise.

   Quotas comptés par le serveur, pas par le navigateur :
   - chercheur : candidatures envoyées ce mois-ci ;
   - prestataire : services publiés (non archivés) ;
   - entreprise : offres créées ce mois-ci.
   Les données de test ajoutent le quota déjà utilisé dans la démo (abonnements.usage).

   Paiement d’une formule (Wave ou Orange Money) :
   1. creerPaiement : paiement « En attente » au prix du serveur (jamais celui envoyé par le navigateur) ;
      avec PayTech, la personne est envoyée sur la page de paiement, numéro prérempli ;
   2. la confirmation arrive par la notification PayTech (confirmerNotification), ou, en simulation
      (hors production, sans clés PayTech), deux secondes après la demande ;
   3. confirmer : paiement « Payé », abonnement actif un mois de plus (prolongé s’il était déjà en cours),
      message de l’équipe LIGGEEY avec la référence et la date de fin.
   Pas de prélèvement automatique : trois jours avant la fin, un message invite à payer le mois suivant ;
   à l’échéance, le compte revient à la formule de base. */

import { and, eq, gte, inArray, isNull, lt, ne, sql, desc } from 'drizzle-orm';
import { abonnements, paiements, parametres, candidatures, services, offres, utilisateurs } from './schema.mjs';
import {
  FORMULES_PAR_DEFAUT, FORMULE_SANS, ESPACES_ABONNEMENT, MOYENS_PAIEMENT, ILLIMITE,
  formuleAppliquee, formulesVersJson, numeroMobile,
} from '../abonnements.mjs';
import { dateFr } from './annuaire.mjs';
import { messageAuProfil, notifierAdmin } from './messagerie.mjs';
import { paytechConfigure, demanderPaiementPaytech, notificationAuthentique, rembourserPaytech } from './paytech.mjs';

const JOUR = 86400000;
export const aujourdhuiIso = () => new Date().toISOString().slice(0, 10);
const debutDuMois = () => `${aujourdhuiIso().slice(0, 8)}01`;
const fcfa = (n) => `${String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
/** « 2026-11-30 » + 1 mois → « 2026-12-30 » (fin de mois ramenée au dernier jour). */
function moisSuivant(iso) {
  const [a, m, j] = iso.split('-').map(Number);
  const dernier = new Date(Date.UTC(a, m + 1, 0)).getUTCDate();
  return new Date(Date.UTC(a, m, Math.min(j, dernier))).toISOString().slice(0, 10);
}
const dateIsoFr = (iso) => (iso ? dateFr(`${iso}T12:00:00Z`) : '—');
const nomClient = (u) => (u.profil === 'entreprise' ? u.details?.fiche?.nom ?? u.details?.entreprise ?? u.nom : u.nom);

/* ---------- Formules (prix et quotas de l’admin) ---------- */

/** Formules en vigueur : celles du code, avec les prix et quotas enregistrés par l’admin. */
export async function lireFormules(db) {
  const [ligne] = await db.select().from(parametres).where(eq(parametres.cle, 'formules')).limit(1);
  const reglages = ligne?.valeur ?? {};
  return Object.fromEntries(
    Object.entries(FORMULES_PAR_DEFAUT).map(([esp, liste]) => [
      esp,
      liste.map((p) => {
        const r = reglages[esp]?.[p.id];
        if (!r) return p;
        const cle = Object.keys(p.limits)[0];
        return { ...p, prixMensuel: r.prixMensuel ?? p.prixMensuel, limits: cle && 'limite' in r ? { [cle]: r.limite === null ? ILLIMITE : r.limite } : p.limits };
      }),
    ]),
  );
}

/** Admin : nouveaux prix et quotas. entree : forme de FORMULES (null = illimité). */
export async function enregistrerFormules(db, entree) {
  if (!entree || typeof entree !== 'object') return { erreur: 'Formules invalides.', status: 400 };
  const reglages = {};
  for (const [esp, liste] of Object.entries(FORMULES_PAR_DEFAUT)) {
    reglages[esp] = {};
    for (const p of liste) {
      const e = (entree[esp] ?? []).find((x) => x?.id === p.id);
      if (!e) return { erreur: 'Formules incomplètes.', status: 400 };
      const prix = Number(e.prixMensuel);
      if (!Number.isInteger(prix) || prix < 0 || prix > 1000000) return { erreur: `Prix invalide pour ${p.nom}.`, status: 400 };
      const cle = Object.keys(p.limits)[0];
      const brut = e.limits?.[cle];
      const limite = brut === null ? null : Number(brut);
      if (limite !== null && (!Number.isInteger(limite) || limite < 1 || limite > 100000)) return { erreur: `Quota invalide pour ${p.nom}.`, status: 400 };
      reglages[esp][p.id] = { prixMensuel: prix, limite };
    }
  }
  await db
    .insert(parametres)
    .values({ cle: 'formules', valeur: reglages })
    .onConflictDoUpdate({ target: parametres.cle, set: { valeur: reglages, misAJourLe: new Date() } });
  return { formules: formulesVersJson(await lireFormules(db)) };
}

/* ---------- Droits et quotas ---------- */

const abonnementDe = async (db, utilisateurId) => (await db.select().from(abonnements).where(eq(abonnements.utilisateurId, utilisateurId)).limit(1))[0] ?? null;
const pourRegle = (a) => a && { formule: a.formule, statut: a.statut, prochain: a.prochain, demo: a.ordre !== null };

/** Clé de quota de chaque espace. */
const CLE_QUOTA = { chercheur: 'candidatures', prestataire: 'services', entreprise: 'offres' };

async function consommation(db, u, ab) {
  const cle = CLE_QUOTA[u.profil];
  if (!cle) return {};
  let n = 0;
  if (cle === 'candidatures') {
    [{ n }] = await db
      .select({ n: sql`count(*)::int` })
      .from(candidatures)
      .where(and(eq(candidatures.candidatId, u.id), isNull(candidatures.ordre), gte(candidatures.date, debutDuMois())));
  } else if (cle === 'services') {
    [{ n }] = await db.select({ n: sql`count(*)::int` }).from(services).where(and(eq(services.prestataireId, u.id), eq(services.archive, false)));
  } else {
    [{ n }] = await db
      .select({ n: sql`count(*)::int` })
      .from(offres)
      .where(and(eq(offres.entrepriseId, u.id), isNull(offres.ordre), gte(offres.creeLe, new Date(`${debutDuMois()}T00:00:00Z`))));
  }
  return { [cle]: n + (Number(ab?.usage?.[cle]) || 0) };
}

/** Droits du compte : { formule, abonnement, can(feature), limite(cle), usage }. */
export async function droitsDe(db, u) {
  const formules = await lireFormules(db);
  const ab = await abonnementDe(db, u.id);
  const formule = formuleAppliquee(formules, u.profil, pourRegle(ab), aujourdhuiIso());
  return {
    formules,
    abonnement: ab,
    formule,
    can: (feature) => !!formule?.features?.[feature],
    limite: (cle) => formule?.limits?.[cle] ?? ILLIMITE,
    usage: await consommation(db, u, ab),
  };
}

const RAISONS = {
  candidatures: 'Vous avez utilisé toutes vos candidatures du mois. Passez à la formule Premium pour postuler sans limite.',
  services: 'Vous avez atteint le nombre maximum de services de votre formule.',
  offres: 'Vous avez publié toutes vos offres du mois avec votre formule.',
  coordonnees: 'Les coordonnées et le CV des candidats sont réservés à la formule Entreprise.',
  contactPrestataires: 'Proposer une mission à un prestataire est réservé à la formule Entreprise.',
  sponsoring: 'Les offres sponsorisées sont réservées à la formule Entreprise.',
  contreOffre: 'Les contre-propositions sont réservées à la formule Premium.',
  mentorat: 'Le mentorat est réservé à la formule Premium.',
};
const refus = (raison) => ({ erreur: RAISONS[raison] ?? 'Fonctionnalité réservée à une formule supérieure.', status: 403, raison });

/** Refus si le quota du mois (ou des services) est atteint, sinon null. Les comptes hors abonnement (admin…) passent. */
export async function verifierQuota(db, u, cle) {
  if (!ESPACES_ABONNEMENT.includes(u.profil)) return null;
  const d = await droitsDe(db, u);
  return (d.usage[cle] ?? 0) >= d.limite(cle) ? refus(cle) : null;
}

/** Refus si la formule du compte n’a pas cette fonctionnalité, sinon null. */
export async function verifierDroit(db, u, feature) {
  if (!ESPACES_ABONNEMENT.includes(u.profil)) return null;
  return (await droitsDe(db, u)).can(feature) ? null : refus(feature);
}

/** Vrai si l’entreprise a la formule Entreprise en cours (coordonnées des candidats…). */
export async function entrepriseAbonnee(db, entrepriseId) {
  const formules = await lireFormules(db);
  const ab = await abonnementDe(db, entrepriseId);
  return formuleAppliquee(formules, 'entreprise', pourRegle(ab), aujourdhuiIso()).id !== FORMULE_SANS.id;
}

/* ---------- Vues ---------- */

export const transactionVue = (p) => ({
  id: p.id, ref: p.ref, date: dateIsoFr(p.date), dateIso: p.date, client: p.client, espace: p.espace, offre: p.offre,
  cycle: p.cycle, montant: p.montant, moyen: p.moyen, statut: p.statut,
});

const nomFormule = (formules, espace, id) => (formules[espace] ?? []).find((p) => p.id === id)?.nom ?? id;

/** Statut affiché : un abonnement réel dont l’échéance est passée est « Expiré ». */
const statutAbonne = (a) => (a.ordre === null && a.statut === 'Actif' && a.prochain && a.prochain < aujourdhuiIso() ? 'Expiré' : a.statut);

const abonneVue = (formules) => (a) => ({
  id: a.id, nom: a.nom, espace: a.espace, offre: nomFormule(formules, a.espace, a.formule), cycle: a.cycle, montant: a.montant,
  depuis: dateIsoFr(a.depuis), prochain: dateIsoFr(a.prochain), statut: statutAbonne(a),
});

/** Paiements abandonnés (plus de deux heures en attente) : « Annulé », retirés des listes. */
async function annulerAbandons(db) {
  await db
    .update(paiements)
    .set({ statut: 'Annulé' })
    .where(and(eq(paiements.statut, 'En attente'), lt(paiements.creeLe, new Date(Date.now() - 2 * 3600 * 1000))));
}

/** Trois jours avant l’échéance d’un vrai abonnement : un message, une fois par période. */
async function rappelerEcheance(db, u, ab, formule) {
  if (!ab || ab.ordre !== null || ab.statut !== 'Actif' || !ab.prochain || ab.rappelPour === ab.prochain) return;
  const reste = (new Date(`${ab.prochain}T00:00:00Z`) - new Date(`${aujourdhuiIso()}T00:00:00Z`)) / JOUR;
  if (reste < 0 || reste > 3) return;
  await db.update(abonnements).set({ rappelPour: ab.prochain }).where(eq(abonnements.id, ab.id));
  await messageAuProfil(
    db,
    u,
    `Votre formule ${formule.nom} se termine le ${dateIsoFr(ab.prochain)}. Il n’y a pas de prélèvement automatique : pour la garder, payez le mois suivant depuis « Abonnement » (Wave ou Orange Money).`,
  );
}

/**
 * Données de l’écran « Abonnement » et de PlanContext :
 * { formules, abonnement: { planId, cycle, moyen, depuis, prochain }, usage, transactions }.
 */
export async function donneesAbonnement(db, u) {
  await annulerAbandons(db);
  const d = await droitsDe(db, u);
  const ab = d.abonnement;
  const actif = ab && d.formule.id === ab.formule && d.formule.id !== FORMULE_SANS.id;
  await rappelerEcheance(db, u, actif ? ab : null, d.formule);
  const lignes = await db
    .select()
    .from(paiements)
    .where(and(eq(paiements.utilisateurId, u.id), inArray(paiements.statut, ['Payé', 'Échoué', 'Remboursé'])))
    .orderBy(sql`coalesce(${paiements.ordre}, 0) asc`, desc(paiements.creeLe));
  return {
    formules: formulesVersJson(d.formules),
    abonnement: {
      planId: d.formule.id,
      cycle: 'mensuel',
      moyen: actif ? ab.moyen : null,
      depuis: actif ? dateIsoFr(ab.depuis) : null,
      prochain: actif && ab.prochain ? dateIsoFr(ab.prochain) : null,
    },
    usage: d.usage,
    transactions: lignes.map(transactionVue),
  };
}

/* ---------- Paiement ---------- */

/** « paytech », « simulation » (hors production, ou PAIEMENTS_SIMULES=true sur une prévisualisation), ou null. */
export function modePaiement() {
  if (paytechConfigure()) return 'paytech';
  if (process.env.PAIEMENTS_SIMULES === 'true' || process.env.NODE_ENV !== 'production') return 'simulation';
  return null;
}

const SIMULATION_MS = 2000;
const LIMITE_DEMANDES = 10; // par heure et par compte

async function nouvelleRef(db) {
  const [{ n }] = await db.select({ n: sql`coalesce(max(${paiements.numero}), 0)::int` }).from(paiements);
  const d = aujourdhuiIso();
  return `LIG-${d.slice(2, 4)}-${d.slice(5, 7)}-${String(n + 1001).padStart(4, '0')}`;
}

/**
 * Demande de paiement d’une formule : { formule, moyen (« wave » ou « om »), telephone }.
 * → { paiement, redirection? } ; redirection : page de paiement PayTech.
 */
export async function creerPaiement(db, u, entree = {}, { origine } = {}) {
  if (!ESPACES_ABONNEMENT.includes(u.profil)) return { erreur: 'Pas d’abonnement pour ce compte.', status: 403 };
  const mode = modePaiement();
  if (!mode) return { erreur: 'Le paiement en ligne n’est pas encore ouvert. Écrivez-nous sur WhatsApp pour vous abonner.', status: 503 };
  const formules = await lireFormules(db);
  const cible = (formules[u.profil] ?? []).find((p) => p.id === entree.formule);
  if (!cible) return { erreur: 'Formule inconnue.', status: 400 };
  const moyen = MOYENS_PAIEMENT.find((m) => m.id === entree.moyen);
  if (!moyen) return { erreur: 'Choisissez Wave ou Orange Money.', status: 400 };
  const telephone = numeroMobile(entree.telephone);
  if (!telephone) return { erreur: 'Saisissez un numéro sénégalais à 9 chiffres, par exemple 77 123 45 67.', status: 400 };
  if (cible.prixMensuel <= 0) return { erreur: 'Cette formule est gratuite.', status: 400 };

  const d = await droitsDe(db, u);
  const ab = d.abonnement;
  if (ab?.statut === 'Suspendu') return { erreur: 'Votre abonnement est suspendu. Écrivez-nous depuis « Messages ».', status: 403 };
  const [{ n }] = await db
    .select({ n: sql`count(*)::int` })
    .from(paiements)
    .where(and(eq(paiements.utilisateurId, u.id), gte(paiements.creeLe, new Date(Date.now() - 3600 * 1000))));
  if (n >= LIMITE_DEMANDES) return { erreur: 'Trop de demandes de paiement en une heure. Réessayez plus tard.', status: 429 };

  const ref = await nouvelleRef(db);
  const [p] = await db
    .insert(paiements)
    .values({
      ref, utilisateurId: u.id, client: nomClient(u), espace: u.profil, formule: cible.id, offre: cible.nom, cycle: 'Mensuel',
      montant: cible.prixMensuel, moyen: moyen.nom, telephone, statut: 'En attente', fournisseur: mode, date: aujourdhuiIso(),
    })
    .returning();
  if (mode === 'simulation') return { paiement: paiementVue(p) };

  const site = (process.env.NEXT_PUBLIC_SITE_URL || origine || '').replace(/\/$/, '');
  const retour = `${site}/plateforme/${u.profil}/abonnement?paiement=${encodeURIComponent(ref)}`;
  const r = await demanderPaiementPaytech({
    ref,
    montant: cible.prixMensuel,
    libelle: `Formule ${cible.nom} LIGGEEY (1 mois)`,
    description: `Abonnement ${cible.nom} · ${nomClient(u)}`,
    moyen: moyen.paytech,
    telephone,
    nomClient: u.nom,
    ipnUrl: `${site}/api/paiements/notification`,
    retourUrl: retour,
    annulationUrl: `${retour}&annule=1`,
    donnees: { ref },
  });
  if (r.erreur) {
    await db.update(paiements).set({ statut: 'Échoué', donnees: { motif: 'demande refusée' } }).where(eq(paiements.id, p.id));
    return { erreur: r.erreur, status: 502 };
  }
  await db.update(paiements).set({ jeton: r.jeton }).where(eq(paiements.id, p.id));
  return { paiement: paiementVue(p), redirection: r.redirection };
}

const paiementVue = (p) => ({ ref: p.ref, statut: p.statut, formule: p.formule, offre: p.offre, montant: p.montant, moyen: p.moyen, telephone: p.telephone });

/** Paiement confirmé (une seule fois) : abonnement prolongé ou activé, message avec la référence. */
async function confirmer(db, p) {
  const [paye] = await db
    .update(paiements)
    .set({ statut: 'Payé', confirmeLe: new Date(), date: aujourdhuiIso() })
    .where(and(eq(paiements.id, p.id), eq(paiements.statut, 'En attente')))
    .returning();
  if (!paye || !paye.utilisateurId) return;
  const [u] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, paye.utilisateurId)).limit(1);
  if (!u) return;
  const ab = await abonnementDe(db, u.id);
  const auj = aujourdhuiIso();
  const enCours = ab && ab.statut === 'Actif' && ab.formule === paye.formule && ab.prochain && ab.prochain >= auj;
  const prochain = moisSuivant(enCours ? ab.prochain : auj);
  const valeurs = {
    nom: nomClient(u), espace: u.profil, formule: paye.formule, cycle: 'Mensuel', montant: paye.montant, moyen: paye.moyen,
    depuis: enCours ? ab.depuis : auj, prochain, statut: 'Actif', rappelPour: null, misAJourLe: new Date(),
  };
  // Un abonnement de démonstration payé pour de vrai devient un abonnement réel (échéance comptée).
  if (ab) await db.update(abonnements).set({ ...valeurs, ordre: null, usage: {} }).where(eq(abonnements.id, ab.id));
  else await db.insert(abonnements).values({ ...valeurs, utilisateurId: u.id });
  await messageAuProfil(
    db,
    u,
    `Paiement reçu : ${fcfa(paye.montant)} par ${paye.moyen} (référence ${paye.ref}). Votre formule ${paye.offre} est active jusqu’au ${dateIsoFr(prochain)}. Merci de votre confiance !`,
  );
}

/** État d’un paiement du compte ; en simulation, il est confirmé deux secondes après la demande. */
export async function etatPaiement(db, u, ref) {
  const [p] = await db.select().from(paiements).where(and(eq(paiements.ref, String(ref ?? '')), eq(paiements.utilisateurId, u.id))).limit(1);
  if (!p) return { erreur: 'Paiement introuvable.', status: 404 };
  if (p.fournisseur === 'simulation' && p.statut === 'En attente' && Date.now() - new Date(p.creeLe).getTime() >= SIMULATION_MS) {
    await confirmer(db, p);
    return etatPaiement(db, u, ref);
  }
  const vue = paiementVue(p);
  if (p.statut !== 'Payé') return { paiement: vue };
  const ab = await abonnementDe(db, u.id);
  return { paiement: { ...vue, prochain: dateIsoFr(ab?.prochain) } };
}

/** Notification PayTech (vérifiée par HMAC). → { ok } ; ok faux : refusée (403). */
export async function confirmerNotification(db, champs) {
  if (!notificationAuthentique(champs)) return { ok: false };
  const [p] = await db.select().from(paiements).where(eq(paiements.ref, String(champs.ref_command))).limit(1);
  if (!p || p.fournisseur !== 'paytech') return { ok: false };
  if (champs.type_event === 'sale_complete') {
    const montant = Number(champs.item_price ?? champs.final_item_price);
    if (montant !== p.montant) {
      console.error('[paiements] montant différent', p.ref, montant, p.montant);
      return { ok: false };
    }
    await db.update(paiements).set({ donnees: { ...p.donnees, methode: champs.payment_method ?? null } }).where(eq(paiements.id, p.id));
    await confirmer(db, p);
  } else if (champs.type_event === 'sale_canceled') {
    await db.update(paiements).set({ statut: 'Échoué' }).where(and(eq(paiements.id, p.id), eq(paiements.statut, 'En attente')));
  } else if (champs.type_event === 'refund_complete') {
    await db.update(paiements).set({ statut: 'Remboursé' }).where(eq(paiements.id, p.id));
  }
  return { ok: true };
}

/** Résiliation : retour immédiat à la formule de base (comme le prototype). */
export async function resilier(db, u) {
  const ab = await abonnementDe(db, u.id);
  if (!ab || ab.statut !== 'Actif') return { erreur: 'Aucun abonnement à résilier.', status: 409 };
  if (u.profil === 'entreprise') return { erreur: 'La formule Entreprise se termine d’elle-même à son échéance.', status: 409 };
  await db.update(abonnements).set({ statut: 'Résilié', misAJourLe: new Date() }).where(eq(abonnements.id, ab.id));
  return donneesAbonnement(db, u);
}

/* ---------- Admin ---------- */

/** Écran « Abonnements » : { abonnes, transactions, formules }. */
export async function donneesAbonnementsAdmin(db) {
  await annulerAbandons(db);
  const formules = await lireFormules(db);
  const abonnes = await db.select().from(abonnements).orderBy(sql`coalesce(${abonnements.ordre}, 0) asc`, desc(abonnements.misAJourLe));
  const tx = await db
    .select()
    .from(paiements)
    .where(ne(paiements.statut, 'Annulé'))
    .orderBy(sql`coalesce(${paiements.ordre}, 0) asc`, desc(paiements.creeLe));
  return { abonnes: abonnes.map(abonneVue(formules)), transactions: tx.map(transactionVue), formules: formulesVersJson(formules) };
}

const compteDe = async (db, id) => (id ? (await db.select().from(utilisateurs).where(eq(utilisateurs.id, id)).limit(1))[0] ?? null : null);

/** Suspendre ou réactiver un abonnement. */
export async function modifierAbonnementAdmin(db, id, { statut } = {}) {
  if (!['Actif', 'Suspendu'].includes(statut)) return { erreur: 'Statut inconnu.', status: 400 };
  const [a] = await db.update(abonnements).set({ statut, misAJourLe: new Date() }).where(eq(abonnements.id, id)).returning();
  if (!a) return { erreur: 'Abonnement introuvable.', status: 404 };
  const u = await compteDe(db, a.utilisateurId);
  if (u) {
    await messageAuProfil(
      db,
      u,
      statut === 'Suspendu'
        ? 'Votre abonnement est suspendu par l’équipe LIGGEEY. Écrivez-nous ici pour en savoir plus.'
        : `Votre abonnement est réactivé${a.prochain ? ` jusqu’au ${dateIsoFr(a.prochain)}` : ''}.`,
    );
  }
  return { abonne: abonneVue(await lireFormules(db))(a) };
}

/** Relance d’un abonné (échec de paiement, échéance) : message dans sa conversation, s’il a un compte. */
export async function relancer(db, { abonnementId, paiementId } = {}) {
  let utilisateurId = null;
  let offre = '';
  if (abonnementId) {
    const [a] = await db.select().from(abonnements).where(eq(abonnements.id, abonnementId)).limit(1);
    if (!a) return { erreur: 'Abonnement introuvable.', status: 404 };
    utilisateurId = a.utilisateurId;
    offre = nomFormule(await lireFormules(db), a.espace, a.formule);
  } else if (paiementId) {
    const [p] = await db.select().from(paiements).where(eq(paiements.id, paiementId)).limit(1);
    if (!p) return { erreur: 'Paiement introuvable.', status: 404 };
    utilisateurId = p.utilisateurId;
    offre = p.offre;
  } else return { erreur: 'Relance invalide.', status: 400 };
  const u = await compteDe(db, utilisateurId);
  if (u) await messageAuProfil(db, u, `Votre paiement de la formule ${offre} n’a pas abouti. Vous pouvez le refaire depuis « Abonnement », par Wave ou Orange Money. Besoin d’aide ? Répondez à ce message.`);
  return { envoye: !!u };
}

/** Remboursement d’un paiement payé (PayTech, ou simple marquage pour la simulation et la démo). */
export async function rembourser(db, id) {
  const [p] = await db.select().from(paiements).where(eq(paiements.id, id)).limit(1);
  if (!p) return { erreur: 'Paiement introuvable.', status: 404 };
  if (p.statut !== 'Payé') return { erreur: 'Seul un paiement payé peut être remboursé.', status: 409 };
  if (p.fournisseur === 'paytech') {
    const r = await rembourserPaytech(p.ref);
    if (r.erreur) return { erreur: r.erreur, status: 502 };
  }
  const [m] = await db.update(paiements).set({ statut: 'Remboursé' }).where(eq(paiements.id, id)).returning();
  const u = await compteDe(db, p.utilisateurId);
  if (u) await messageAuProfil(db, u, `Votre paiement ${p.ref} de ${fcfa(p.montant)} est remboursé sur votre compte ${p.moyen}.`);
  await notifierAdmin(db, { titre: 'Paiement remboursé', description: `${p.ref} · ${p.client} · ${fcfa(p.montant)}`, badge: 'Paiements', icone: 'CheckCircle2', cible: 'abonnements' });
  return { transaction: transactionVue(m) };
}

/* ---------- Données de test ---------- */

export async function amorcerAbonnements(db, { abonnements: lignesAb, paiements: lignesP }) {
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(abonnements).where(sql`${abonnements.ordre} is not null`);
  if (n > 0) return { abonnements: 0, paiements: 0 };
  const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
  const idParEmail = new Map(comptes.map((c) => [c.email, c.id]));
  for (const { cle, utilisateurEmail, ...a } of lignesAb) {
    await db.insert(abonnements).values({ ...a, utilisateurId: utilisateurEmail ? idParEmail.get(utilisateurEmail) ?? null : null });
  }
  for (const { utilisateurEmail, ...p } of lignesP) {
    await db.insert(paiements).values({ ...p, utilisateurId: utilisateurEmail ? idParEmail.get(utilisateurEmail) ?? null : null });
  }
  return { abonnements: lignesAb.length, paiements: lignesP.length };
}

/** Supprime les abonnements et paiements de test, et ceux des comptes de test (simulations comprises). */
export async function supprimerAbonnementsTest(db) {
  await db.delete(abonnements).where(sql`${abonnements.ordre} is not null`);
  await db.delete(paiements).where(sql`${paiements.ordre} is not null or ${paiements.fournisseur} = 'simulation'`);
  await db.delete(parametres).where(eq(parametres.cle, 'formules'));
}
