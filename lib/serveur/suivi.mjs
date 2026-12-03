/* Suivi post-embauche (étape 7).

   Une embauche naît quand une entreprise passe une candidature à « Retenu » (le candidat voit « Vous avez été
   recrutée ») ; elle disparaît si l’entreprise revient sur sa décision avant tout point de suivi.
   - recrue (chercheur) : son embauche, ses points de suivi (J+7, J+30, J+60, J+90), ses objectifs d’intégration,
     ses signalements. Un point difficile (ressenti difficile ou une réponse « Non ») ouvre un signalement pour l’équipe ;
   - entreprise : ses recrues, évaluations aux jalons, confirmation de l’embauche, signalement (recrue « À risque ») ;
   - admin : tous les placements et signalements ; « Contacter » écrit à l’auteur, « Marquer traité ».
   Les données de test gardent la date de démo (14 octobre 2026) pour leurs jalons ; les vraies embauches, la date du jour. */

import { and, desc, eq, sql } from 'drizzle-orm';
import { embauches, signalements, utilisateurs, candidatures } from './schema.mjs';
import { dateFr } from './annuaire.mjs';
import { messageAuProfil, notifierAdmin } from './messagerie.mjs';
import {
  JALONS, CHECKIN_QUESTIONS, REPONSES_CHECKIN, OBJECTIFS_INTEGRATION, TYPES_SIGNALEMENT, TYPES_SIGNALEMENT_ENTREPRISE,
  dateJalonIso, pointEnAlerte,
} from '../suivi.mjs';
import { DEMO_AUJOURDHUI } from '../fixtures/suivi.mjs';

const aujourdhuiIso = () => new Date().toISOString().slice(0, 10);
/** Date du jour de référence : la date de démo pour les données de test. */
const reference = (e) => (e.ordre !== null ? DEMO_AUJOURDHUI : aujourdhuiIso());
const texte = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const jours = (debut, fin) => Math.max(0, Math.floor((new Date(`${fin}T00:00:00Z`) - new Date(`${debut}T00:00:00Z`)) / 86400000));
const ORDRE = (t) => [sql`coalesce(${t.ordre}, 0) asc`, desc(t.creeLe)];

/* ---------- Vues (forme du prototype) ---------- */

const signalementVue = (s) => ({ id: s.id, date: s.date, auteur: s.auteur, espace: s.espace, concerne: s.concerne, type: s.type, description: s.description, statut: s.statut });

/** Embauche vue par la recrue (EMBAUCHE_CHERCHEUR) ; demo : jalons comptés depuis la date de démo. */
const embaucheVue = (e) => ({
  id: e.id, poste: e.poste, entreprise: e.entrepriseNom, ville: e.ville, contrat: e.contrat, dateIso: e.dateDebut, manager: e.manager,
  referent: e.referent ?? { nom: 'Équipe LIGGEEY', role: 'Suivi post-embauche', telephone: '' },
  demo: e.ordre !== null,
});

/** Recrue vue par l’entreprise (RECRUES_INITIAL). */
const recrueVue = (e) => ({
  id: e.id, nom: e.nom, poste: e.poste, contrat: e.contrat, dateIso: e.dateDebut, statut: e.statut, ressenti: e.ressenti ?? 0,
  evaluations: e.evaluations ?? {}, demo: e.ordre !== null,
});

/** Placement vu par l’admin. */
const placementVue = (e) => ({ id: e.id, nom: e.nom, entreprise: e.entrepriseNom, poste: e.poste, jour: jours(e.dateDebut, reference(e)), statut: e.statut });

/* ---------- Lecture ---------- */

async function embaucheDuChercheur(db, u) {
  const [e] = await db.select().from(embauches).where(eq(embauches.chercheurId, u.id)).orderBy(desc(embauches.dateDebut)).limit(1);
  return e ?? null;
}

/** Données de l’écran « Suivi post-embauche » selon le profil. */
export async function donneesSuivi(db, u) {
  if (u.profil === 'chercheur') {
    const e = await embaucheDuChercheur(db, u);
    const sig = await db.select().from(signalements).where(eq(signalements.auteurId, u.id)).orderBy(...ORDRE(signalements));
    return {
      embauche: e ? embaucheVue(e) : null,
      suivi: { reponses: e?.reponses ?? {}, objectifs: e?.objectifs ?? {} },
      signalements: sig.map(signalementVue),
    };
  }
  if (u.profil === 'entreprise') {
    const lignes = await db.select().from(embauches).where(eq(embauches.entrepriseId, u.id)).orderBy(...ORDRE(embauches));
    return { recrues: lignes.map(recrueVue) };
  }
  const [lignes, sig] = await Promise.all([
    db.select().from(embauches).orderBy(...ORDRE(embauches)),
    db.select().from(signalements).orderBy(...ORDRE(signalements)),
  ]);
  return { placements: lignes.map(placementVue), signalements: sig.map(signalementVue) };
}

/* ---------- Naissance d’une embauche (candidature retenue) ---------- */

/**
 * Appelé quand une entreprise change le statut d’une candidature.
 * « Retenu » : embauche créée (prise de poste ce jour), la recrue est prévenue. Autre statut : embauche retirée
 * si aucun point de suivi ni évaluation n’a encore été fait. Renvoie la valeur du drapeau candidatures.embauche.
 */
export async function suivreCandidature(db, { candidature: c, offre: o, entreprise }) {
  const [existante] = await db.select().from(embauches).where(eq(embauches.candidatureId, c.id)).limit(1);
  if (c.statut === 'Retenu') {
    if (existante) return true;
    const [e] = await db
      .insert(embauches)
      .values({
        candidatureId: c.id,
        chercheurId: c.candidatId,
        entrepriseId: entreprise.id,
        nom: c.candidat?.nom ?? 'Candidat',
        entrepriseNom: o.entrepriseNom,
        poste: o.titre,
        contrat: o.contrat ?? '',
        ville: String(o.localisation ?? '').split(',')[0].trim(),
        dateDebut: aujourdhuiIso(),
      })
      .returning();
    if (c.candidatId) {
      const [recrue] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, c.candidatId)).limit(1);
      if (recrue) {
        await messageAuProfil(
          db,
          recrue,
          `Félicitations : ${o.entrepriseNom} a retenu votre candidature « ${o.titre} ». LIGGEEY vous accompagne pendant vos 90 premiers jours : répondez aux points de suivi dans « Suivi post-embauche », le premier le ${dateFr(`${dateJalonIso(e.dateDebut, 7)}T12:00:00Z`)}.`,
        );
      }
    }
    return true;
  }
  if (existante && !Object.keys(existante.reponses ?? {}).length && !Object.keys(existante.evaluations ?? {}).length) {
    await db.delete(embauches).where(eq(embauches.id, existante.id));
    return false;
  }
  return !!existante;
}

/* ---------- Recrue ---------- */

const JALON = new Map(JALONS.map((j) => [j.id, j]));

/** Point de suivi : { jalon, humeur (1 à 5), reponses { missions, formation, salaire, integration }, commentaire }. */
export async function repondrePoint(db, u, entree = {}) {
  const e = await embaucheDuChercheur(db, u);
  if (!e) return { erreur: 'Aucune embauche suivie.', status: 404 };
  const j = JALON.get(entree.jalon);
  if (!j) return { erreur: 'Point de suivi inconnu.', status: 400 };
  if (e.reponses?.[j.id]) return { erreur: 'Vous avez déjà répondu à ce point de suivi.', status: 409 };
  if (dateJalonIso(e.dateDebut, j.jour) > reference(e)) return { erreur: 'Ce point de suivi n’est pas encore ouvert.', status: 409 };
  const humeur = Number(entree.humeur);
  if (!Number.isInteger(humeur) || humeur < 1 || humeur > 5) return { erreur: 'Dites-nous comment se passe votre poste.', status: 400 };
  const reponses = {};
  for (const q of CHECKIN_QUESTIONS) {
    const r = entree.reponses?.[q.id];
    if (!REPONSES_CHECKIN.includes(r)) return { erreur: 'Répondez à toutes les questions pour envoyer le point de suivi.', status: 400 };
    reponses[q.id] = r;
  }
  const point = { humeur, reponses, commentaire: texte(entree.commentaire, 1000) };
  await db
    .update(embauches)
    .set({ reponses: { ...e.reponses, [j.id]: point }, ressenti: humeur, misAJourLe: new Date() })
    .where(eq(embauches.id, e.id));
  const alerte = pointEnAlerte(point);
  if (alerte) {
    await creerSignalement(db, u, e, { type: `Alerte du point « ${j.label} »`, description: point.commentaire || 'Réponses négatives au questionnaire de suivi.' });
  }
  return { ...(await donneesSuivi(db, u)), alerte };
}

/** Objectif d’intégration coché ou décoché. */
export async function cocherObjectif(db, u, { objectif, fait } = {}) {
  const e = await embaucheDuChercheur(db, u);
  if (!e) return { erreur: 'Aucune embauche suivie.', status: 404 };
  if (!OBJECTIFS_INTEGRATION.some((o) => o.id === objectif)) return { erreur: 'Objectif inconnu.', status: 400 };
  await db.update(embauches).set({ objectifs: { ...e.objectifs, [objectif]: !!fait }, misAJourLe: new Date() }).where(eq(embauches.id, e.id));
  return donneesSuivi(db, u);
}

async function creerSignalement(db, u, e, { type, description }) {
  await db.insert(signalements).values({
    embaucheId: e.id,
    auteurId: u.id,
    auteur: u.profil === 'entreprise' ? e.entrepriseNom : u.nom,
    espace: u.profil,
    concerne: u.profil === 'entreprise' ? `${e.nom} · ${e.poste}` : `${e.entrepriseNom} · ${e.poste}`,
    type,
    description,
    date: dateFr(new Date()),
  });
  await notifierAdmin(db, {
    titre: 'Signalement post-embauche',
    description: `${u.profil === 'entreprise' ? e.entrepriseNom : u.nom} : ${type}.`,
    badge: 'Suivi',
    icone: 'AlertCircle',
    cible: 'suivi',
  });
}

/** Signalement d’une difficulté : { type, description } (recrue) ou { embaucheId, type, description } (entreprise). */
export async function signaler(db, u, entree = {}) {
  const description = texte(entree.description, 2000);
  if (!description) return { erreur: 'Décrivez la situation en quelques mots.', status: 400 };
  if (u.profil === 'chercheur') {
    const e = await embaucheDuChercheur(db, u);
    if (!e) return { erreur: 'Aucune embauche suivie.', status: 404 };
    if (!TYPES_SIGNALEMENT.includes(entree.type)) return { erreur: 'Choisissez le type de difficulté.', status: 400 };
    await creerSignalement(db, u, e, { type: entree.type, description });
    return donneesSuivi(db, u);
  }
  const e = await recrueDe(db, u, entree.embaucheId);
  if (!e) return { erreur: 'Recrue introuvable.', status: 404 };
  if (!TYPES_SIGNALEMENT_ENTREPRISE.includes(entree.type)) return { erreur: 'Choisissez le type de difficulté.', status: 400 };
  await creerSignalement(db, u, e, { type: entree.type, description });
  await db.update(embauches).set({ statut: 'À risque', misAJourLe: new Date() }).where(eq(embauches.id, e.id));
  return donneesSuivi(db, u);
}

/* ---------- Entreprise ---------- */

async function recrueDe(db, u, id) {
  if (typeof id !== 'string') return null;
  const [e] = await db.select().from(embauches).where(and(eq(embauches.id, id), eq(embauches.entrepriseId, u.id))).limit(1);
  return e ?? null;
}

const note = (v) => (Number.isInteger(v) && v >= 1 && v <= 5 ? v : null);

/**
 * Entreprise : { evaluation: { jalon, competences, integration, ponctualite, commentaire } } ou { statut: « Confirmé » }.
 */
export async function modifierRecrue(db, u, id, entree = {}) {
  const e = await recrueDe(db, u, id);
  if (!e) return { erreur: 'Recrue introuvable.', status: 404 };
  if (entree.statut !== undefined) {
    if (entree.statut !== 'Confirmé') return { erreur: 'Statut inconnu.', status: 400 };
    if (e.statut === 'Confirmé') return donneesSuivi(db, u);
    await db.update(embauches).set({ statut: 'Confirmé', misAJourLe: new Date() }).where(eq(embauches.id, e.id));
    if (e.chercheurId) {
      const [recrue] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, e.chercheurId)).limit(1);
      if (recrue) await messageAuProfil(db, recrue, `Bonne nouvelle : ${e.entrepriseNom} a confirmé votre embauche au poste « ${e.poste} ». Félicitations !`);
    }
    return donneesSuivi(db, u);
  }
  const ev = entree.evaluation ?? {};
  const j = JALON.get(ev.jalon);
  if (!j) return { erreur: 'Point de suivi inconnu.', status: 400 };
  if (e.evaluations?.[j.id]) return { erreur: 'Ce point de suivi est déjà évalué.', status: 409 };
  if (dateJalonIso(e.dateDebut, j.jour) > reference(e)) return { erreur: 'Ce point de suivi n’est pas encore ouvert.', status: 409 };
  const valeurs = { competences: note(ev.competences), integration: note(ev.integration), ponctualite: note(ev.ponctualite) };
  if (Object.values(valeurs).some((v) => v === null)) return { erreur: 'Donnez une note à chacun des trois critères.', status: 400 };
  await db
    .update(embauches)
    .set({ evaluations: { ...e.evaluations, [j.id]: { ...valeurs, commentaire: texte(ev.commentaire, 1000) } }, misAJourLe: new Date() })
    .where(eq(embauches.id, e.id));
  return donneesSuivi(db, u);
}

/* ---------- Admin ---------- */

/** { statut: « Traité » } ou { contacter: true } (message à l’auteur, s’il a un compte). */
export async function modifierSignalement(db, id, entree = {}) {
  const [s] = await db.select().from(signalements).where(eq(signalements.id, id)).limit(1);
  if (!s) return { erreur: 'Signalement introuvable.', status: 404 };
  if (entree.contacter) {
    if (s.auteurId) {
      const [auteur] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, s.auteurId)).limit(1);
      const qui = s.espace === 'entreprise' ? 'Un conseiller LIGGEEY' : 'Votre référente LIGGEEY';
      if (auteur) await messageAuProfil(db, auteur, `Nous avons bien reçu votre signalement « ${s.type} ». ${qui} revient vers vous très vite. Vous pouvez aussi nous répondre ici.`);
    }
    return { signalement: signalementVue(s) };
  }
  if (entree.statut !== 'Traité') return { erreur: 'Statut inconnu.', status: 400 };
  const [m] = await db.update(signalements).set({ statut: 'Traité' }).where(eq(signalements.id, id)).returning();
  return { signalement: signalementVue(m) };
}

/* ---------- Données de test ---------- */

export async function amorcerSuivi(db, { embauches: lignesE, signalements: lignesS }) {
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(embauches).where(sql`${embauches.ordre} is not null`);
  if (n > 0) return { embauches: 0, signalements: 0 };
  const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
  const id = (email) => (email ? new Map(comptes.map((c) => [c.email, c.id])).get(email) ?? null : null);
  const idParCle = new Map();
  for (const { chercheurEmail, entrepriseEmail, candidatureCle, ...e } of lignesE) {
    const [ligne] = await db.insert(embauches).values({ ...e, chercheurId: id(chercheurEmail), entrepriseId: id(entrepriseEmail) }).returning({ id: embauches.id });
    idParCle.set(e.cle, ligne.id);
  }
  for (const { cle, auteurEmail, ...s } of lignesS) {
    const embauche = s.auteur === 'Modou Faye' ? idParCle.get('pl2') : null;
    await db.insert(signalements).values({ ...s, auteurId: id(auteurEmail), embaucheId: embauche });
  }
  return { embauches: lignesE.length, signalements: lignesS.length };
}

/** Supprime le suivi de test, et celui des candidatures de test (embauches créées pendant les essais). */
export async function supprimerSuiviTest(db) {
  await db.delete(signalements).where(sql`${signalements.ordre} is not null or ${signalements.embaucheId} in (select id from embauches where ordre is not null or candidature_id in (select id from candidatures where ordre is not null))`);
  await db.delete(embauches).where(sql`${embauches.ordre} is not null or ${embauches.candidatureId} in (select id from candidatures where ordre is not null)`);
  // Embauches dont les deux comptes ont disparu (comptes de test supprimés).
  await db.delete(embauches).where(sql`${embauches.chercheurId} is null and ${embauches.entrepriseId} is null and ${embauches.ordre} is null`);
}
