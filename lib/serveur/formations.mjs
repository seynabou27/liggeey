/* Catalogue de formations (chercheurs, prestataires) et d’ateliers découverte (Cap Métier), créé par l’admin.

   - l’admin crée une session (brouillon), la publie, la modifie, l’annule ou la supprime ; il voit les inscrits ;
   - un espace voit les sessions publiées qui le concernent et à venir, plus celles où il est inscrit ;
   - inscription dans la limite des places ; une session « Premium » demande la formule Premium
     (chercheur, prestataire) ; les jeunes de Cap Métier n’ont pas d’abonnement ;
   - session annulée : les inscrits sont prévenus par la messagerie.

   Aucune donnée inventée : sans session créée par l’admin, les écrans affichent un état vide. */

import { and, asc, eq, inArray, sql } from 'drizzle-orm';
import { formations, formationInscriptions, utilisateurs } from './schema.mjs';
import { verifierDroit } from './abonnements.mjs';
import { messageAuProfil, notifierAdmin } from './messagerie.mjs';
import { dateFr, telephoneAffiche } from './annuaire.mjs';

export const TYPES = ['formation', 'atelier'];
export const PUBLICS = ['chercheur', 'prestataire', 'jeune'];
export const ACCES = ['essentiel', 'premium'];
export const FORMATS = ['Présentiel', 'En ligne'];
export const STATUTS = ['Brouillon', 'Publiée', 'Annulée'];

const LIBELLE_PROFIL = { chercheur: 'Chercheur d’emploi', prestataire: 'Prestataire', jeune: 'Cap Métier' };
const texte = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const ISO = /^\d{4}-\d{2}-\d{2}$/;
const HEURE = /^([01]?\d|2[0-3])( h( [0-5]\d)?)?$/;

/** Date du jour à Dakar (UTC), « AAAA-MM-JJ ». */
export const aujourdhui = (d = new Date()) => d.toISOString().slice(0, 10);

/* ---------- Vues ---------- */

function vue(f, { inscrits = 0, inscrit = false } = {}) {
  const passee = f.date < aujourdhui();
  const restantes = Math.max(0, f.places - inscrits);
  return {
    id: f.id,
    type: f.type,
    titre: f.titre,
    description: f.description,
    theme: f.theme,
    publics: f.publics ?? [],
    acces: f.acces,
    format: f.format,
    lieu: f.lieu,
    organisme: f.organisme,
    date: f.date,
    dateFr: dateFr(`${f.date}T12:00:00Z`),
    heureDebut: f.heureDebut,
    heureFin: f.heureFin,
    duree: f.duree,
    places: f.places,
    inscrits,
    restantes,
    inscrit,
    passee,
    statut: f.statut === 'Publiée' && restantes === 0 ? 'Complète' : f.statut,
  };
}

async function comptes(db, ids) {
  if (!ids.length) return {};
  const lignes = await db
    .select({ formationId: formationInscriptions.formationId, n: sql`count(*)` })
    .from(formationInscriptions)
    .where(inArray(formationInscriptions.formationId, ids))
    .groupBy(formationInscriptions.formationId);
  return Object.fromEntries(lignes.map((l) => [l.formationId, Number(l.n) || 0]));
}

/* ---------- Espaces ---------- */

/** Sessions visibles par l’espace connecté : publiées et à venir, plus celles où il est inscrit. */
export async function formationsPourEspace(db, u) {
  const mes = await db.select({ id: formationInscriptions.formationId }).from(formationInscriptions).where(eq(formationInscriptions.utilisateurId, u.id));
  const mesIds = new Set(mes.map((m) => m.id));
  const lignes = await db
    .select()
    .from(formations)
    .where(sql`${formations.statut} <> 'Brouillon' and ${formations.publics} @> ${JSON.stringify([u.profil])}::jsonb`)
    .orderBy(asc(formations.date), asc(formations.heureDebut));
  const visibles = lignes.filter((f) => mesIds.has(f.id) || (f.statut === 'Publiée' && f.date >= aujourdhui()));
  const n = await comptes(db, visibles.map((f) => f.id));
  return visibles.map((f) => vue(f, { inscrits: n[f.id] ?? 0, inscrit: mesIds.has(f.id) }));
}

/** Inscription de la personne connectée. → { formation } ou { erreur, status, raison } */
export async function inscrire(db, u, id) {
  const [f] = await db.select().from(formations).where(eq(formations.id, id)).limit(1);
  if (!f || f.statut !== 'Publiée' || !(f.publics ?? []).includes(u.profil)) return { erreur: 'Cette session n’est plus proposée.', status: 404 };
  if (f.date < aujourdhui()) return { erreur: 'Cette session est déjà passée.', status: 409 };
  if (f.acces === 'premium' && u.profil !== 'jeune') {
    const refus = await verifierDroit(db, u, 'formationsPremium');
    if (refus) return refus;
  }
  const n = (await comptes(db, [id]))[id] ?? 0;
  if (n >= f.places) return { erreur: 'Il n’y a plus de place pour cette session.', status: 409 };
  await db.insert(formationInscriptions).values({ formationId: id, utilisateurId: u.id }).onConflictDoNothing();
  await notifierAdmin(db, {
    titre: f.type === 'atelier' ? 'Inscription à un atelier' : 'Inscription à une formation',
    description: `${u.nom} s’est inscrit(e) à « ${f.titre} » (${dateFr(`${f.date}T12:00:00Z`)}).`,
    badge: 'Formations',
    icone: 'GraduationCap',
    cible: 'formations',
  });
  const total = (await comptes(db, [id]))[id] ?? 0;
  return { formation: vue(f, { inscrits: total, inscrit: true }) };
}

/** Désinscription de la personne connectée. → { formation } */
export async function desinscrire(db, u, id) {
  const [f] = await db.select().from(formations).where(eq(formations.id, id)).limit(1);
  if (!f) return { erreur: 'Session introuvable.', status: 404 };
  await db.delete(formationInscriptions).where(and(eq(formationInscriptions.formationId, id), eq(formationInscriptions.utilisateurId, u.id)));
  const total = (await comptes(db, [id]))[id] ?? 0;
  return { formation: vue(f, { inscrits: total, inscrit: false }) };
}

/* ---------- Admin ---------- */

/** Valide une session envoyée par l’admin. → { donnees } ou { erreur, erreurs } */
export function verifierSession(e = {}, { partiel = false } = {}) {
  const erreurs = {};
  const d = {};
  const champ = (cle, fn) => {
    if (partiel && !(cle in e)) return;
    fn();
  };
  champ('type', () => { if (TYPES.includes(e.type)) d.type = e.type; else erreurs.type = 'Choisissez formation ou atelier.'; });
  champ('titre', () => { d.titre = texte(e.titre, 120); if (d.titre.length < 3) erreurs.titre = 'Indiquez le titre.'; });
  champ('description', () => { d.description = texte(e.description, 3000); });
  champ('theme', () => { d.theme = texte(e.theme, 80); });
  champ('organisme', () => { d.organisme = texte(e.organisme, 120); });
  champ('publics', () => {
    d.publics = Array.isArray(e.publics) ? [...new Set(e.publics.filter((p) => PUBLICS.includes(p)))] : [];
    if (!d.publics.length) erreurs.publics = 'Choisissez au moins un public.';
  });
  champ('acces', () => { if (ACCES.includes(e.acces)) d.acces = e.acces; else erreurs.acces = 'Accès inconnu.'; });
  champ('format', () => { if (FORMATS.includes(e.format)) d.format = e.format; else erreurs.format = 'Choisissez le format.'; });
  champ('lieu', () => { d.lieu = texte(e.lieu, 160); if (!d.lieu) erreurs.lieu = 'Indiquez le lieu ou le lien de la séance.'; });
  champ('date', () => { if (ISO.test(e.date ?? '') && !Number.isNaN(new Date(e.date).getTime())) d.date = e.date; else erreurs.date = 'Indiquez la date.'; });
  champ('heureDebut', () => { d.heureDebut = texte(e.heureDebut, 10); if (d.heureDebut && !HEURE.test(d.heureDebut)) erreurs.heureDebut = 'Ex. : 9 h 30'; });
  champ('heureFin', () => { d.heureFin = texte(e.heureFin, 10); if (d.heureFin && !HEURE.test(d.heureFin)) erreurs.heureFin = 'Ex. : 12 h'; });
  champ('duree', () => { d.duree = texte(e.duree, 40); });
  champ('places', () => {
    const n = Number(e.places);
    if (Number.isInteger(n) && n >= 1 && n <= 1000) d.places = n;
    else erreurs.places = 'Entre 1 et 1 000 places.';
  });
  champ('statut', () => { if (STATUTS.includes(e.statut)) d.statut = e.statut; else erreurs.statut = 'Statut inconnu.'; });
  if (Object.keys(erreurs).length) return { erreur: 'Complétez les champs signalés.', erreurs, status: 422 };
  return { donnees: d };
}

export async function listerFormationsAdmin(db) {
  const lignes = await db.select().from(formations).orderBy(asc(formations.date), asc(formations.heureDebut));
  const n = await comptes(db, lignes.map((f) => f.id));
  return lignes.map((f) => vue(f, { inscrits: n[f.id] ?? 0 }));
}

/** Session et liste de ses inscrits. */
export async function detailFormationAdmin(db, id) {
  const [f] = await db.select().from(formations).where(eq(formations.id, id)).limit(1);
  if (!f) return { erreur: 'Session introuvable.', status: 404 };
  const inscrits = await db
    .select({ id: utilisateurs.id, nom: utilisateurs.nom, profil: utilisateurs.profil, email: utilisateurs.email, telephone: utilisateurs.telephone, le: formationInscriptions.creeLe })
    .from(formationInscriptions)
    .innerJoin(utilisateurs, eq(formationInscriptions.utilisateurId, utilisateurs.id))
    .where(eq(formationInscriptions.formationId, id))
    .orderBy(asc(formationInscriptions.creeLe));
  return {
    formation: vue(f, { inscrits: inscrits.length }),
    inscrits: inscrits.map((i) => ({ id: i.id, nom: i.nom, profil: LIBELLE_PROFIL[i.profil] ?? i.profil, email: i.email ?? '—', telephone: telephoneAffiche(i.telephone), le: dateFr(i.le) })),
  };
}

export async function creerFormation(db, entree) {
  const r = verifierSession({ statut: 'Brouillon', ...entree });
  if (r.erreur) return r;
  const [f] = await db.insert(formations).values(r.donnees).returning();
  return { formation: vue(f) };
}

export async function modifierFormation(db, id, entree) {
  const [avant] = await db.select().from(formations).where(eq(formations.id, id)).limit(1);
  if (!avant) return { erreur: 'Session introuvable.', status: 404 };
  const r = verifierSession(entree, { partiel: true });
  if (r.erreur) return r;
  const [f] = await db.update(formations).set({ ...r.donnees, misAJourLe: new Date() }).where(eq(formations.id, id)).returning();
  const total = (await comptes(db, [id]))[id] ?? 0;
  if (total > 0 && f.places < total) {
    await db.update(formations).set({ places: total }).where(eq(formations.id, id));
    f.places = total;
  }
  // Annulation ou changement de date : les inscrits sont prévenus.
  const annulee = avant.statut !== 'Annulée' && f.statut === 'Annulée';
  const deplacee = f.statut !== 'Annulée' && (avant.date !== f.date || avant.heureDebut !== f.heureDebut || avant.lieu !== f.lieu);
  if (total > 0 && (annulee || deplacee)) {
    const inscrits = await db
      .select({ u: utilisateurs })
      .from(formationInscriptions)
      .innerJoin(utilisateurs, eq(formationInscriptions.utilisateurId, utilisateurs.id))
      .where(eq(formationInscriptions.formationId, id));
    const quand = `${dateFr(`${f.date}T12:00:00Z`)}${f.heureDebut ? `, ${f.heureDebut}` : ''}`;
    const message = annulee
      ? `La session « ${f.titre} » du ${dateFr(`${avant.date}T12:00:00Z`)} est annulée. Nous vous prévenons dès qu’une nouvelle date est fixée.`
      : `La session « ${f.titre} » change : ${quand}, ${f.lieu}.`;
    for (const { u } of inscrits) await messageAuProfil(db, u, message);
  }
  return { formation: vue(f, { inscrits: total }) };
}

export async function supprimerFormation(db, id) {
  const total = (await comptes(db, [id]))[id] ?? 0;
  if (total > 0) return { erreur: 'Des personnes sont inscrites : annulez la session plutôt que de la supprimer.', status: 409 };
  const supprimees = await db.delete(formations).where(eq(formations.id, id)).returning({ id: formations.id });
  return supprimees.length ? { ok: true } : { erreur: 'Session introuvable.', status: 404 };
}
