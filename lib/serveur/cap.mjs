/* Cap Métier et mentorat.

   Les lignes ont la forme du prototype (lib/fixtures/cap.mjs) : jeunes (« cap-jeunes »), séances
   (« mentorat-seances ») et comptes rendus (« mentorat-notes »), avec les identifiants des écrans (cle).

   Qui voit quoi :
   - le jeune : son parcours, ses séances, les comptes rendus de son mentor ;
   - le mentor : les jeunes qui lui sont attribués (sans téléphone pour un mineur, ni celui de son parent),
     ses séances et ses comptes rendus ;
   - l’admin : tous les jeunes, avec le parent ou tuteur, et les séances.

   Règles (protection des mineurs) :
   - un mentor n’est attribué qu’après l’accord du parent ou tuteur ;
   - avec un mineur, les séances ont lieu en groupe ou au bureau de Dakar ;
   - seul le mentor attribué voit le jeune, programme des séances et écrit des comptes rendus. */

import { and, asc, desc, eq, inArray, isNull, notLike, or, sql } from 'drizzle-orm';
import { capJeunes, mentoratSeances, mentoratNotes, utilisateurs, tuteurs, profils, coachings } from './schema.mjs';
import { dateFr, telephoneAffiche } from './annuaire.mjs';
import { lireProfil } from './profils.mjs';
import { messageAuProfil } from './messagerie.mjs';
import { ETAPES_CAP, ATELIERS_CAP, FORMATS_SEANCE, FORMATS_SEANCE_MINEUR, HEURES_SEANCE, ageDepuis } from '../cap.mjs';
import { AGE_MAJORITE } from '../comptes.mjs';
import { MENTORS } from '../fixtures/cap.mjs';

const DOMAINE_TEST = 'test.liggeey.sn';
const IDS_MENTORS_DEMO = new Set(MENTORS.map((m) => m.id));
const IDS_ATELIERS = new Set(ATELIERS_CAP.map((a) => a.id));
const DERNIERE_ETAPE = ETAPES_CAP.length - 1;
const ETAPE_PISTE = 2; // choisir une piste fait passer à « Découverte et formation »

/** Identifiant d’un mentor dans les écrans : « cheikh-fall » pour le personnage, l’identifiant du compte sinon. */
export const cleMentor = (u) => u.details?.mentorCle ?? u.id;
const estMineur = (j) => {
  const age = ageDepuis(j.naissance);
  return age !== null && age < AGE_MAJORITE;
};
const texte = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

/* ---------- Formes ---------- */

/** Jeune vu par les écrans. Pour un mentor, un mineur n’a ni téléphone, ni celui de son parent. */
function jeuneVue(ligne, { pourMentor = false } = {}) {
  const { gouts, ateliers, ...d } = ligne.donnees ?? {};
  const j = { id: ligne.cle, ...d };
  if (pourMentor && estMineur(j)) {
    delete j.telephone;
    if (j.parent) j.parent = { nom: j.parent.nom, lien: j.parent.lien, accord: j.parent.accord };
  }
  return j;
}

const seanceVue = (s) => ({ id: s.id, mentoreId: s.mentoreCle, date: s.date, heure: s.heure, format: s.format, statut: s.statut, ...(s.message ? { message: s.message } : {}) });

/** { mentoréCle: [{ date, note }] }, le plus récent d’abord (vraies notes, puis notes de test dans leur ordre). */
function notesParMentore(lignes) {
  const n = {};
  for (const l of lignes) (n[l.mentoreCle] ??= []).push({ date: l.date, note: l.note });
  return n;
}
const ORDRE_NOTES = [sql`coalesce(${mentoratNotes.ordre}, 0) asc`, desc(mentoratNotes.creeLe)];

/** Ancienneté sur LIGGEEY : « moins d’un mois », « 3 mois », « 1 an », « 2 ans ». */
function anciennete(creeLe, maintenant = new Date()) {
  const mois = Math.floor((maintenant - new Date(creeLe)) / (30.44 * 24 * 3600 * 1000));
  if (mois < 1) return 'moins d’un mois';
  if (mois < 12) return `${mois} mois`;
  const ans = Math.floor(mois / 12);
  return `${ans} an${ans > 1 ? 's' : ''}`;
}

/** Mentor réel (compte), à la forme des mentors du prototype. */
async function mentorVue(db, u) {
  const { profil } = await lireProfil(db, u);
  return {
    id: cleMentor(u),
    nom: u.nom,
    role: u.details?.metier || 'Mentor',
    exp: Number(u.details?.experience) || 0,
    ...(profil.photo ? { photo: profil.photo } : {}),
    disponible: profil.disponible !== false,
    reel: true,
    valide: u.statut === 'actif',
    bio: typeof profil.bio === 'string' ? profil.bio : '',
    competences: Array.isArray(profil.competences) ? profil.competences : [],
    langues: Array.isArray(profil.langues) ? profil.langues : [],
    formats: Array.isArray(profil.formats) ? profil.formats : [],
    stats: { mentores: await nombreMentores(db, cleMentor(u)), note: '—', anciennete: anciennete(u.creeLe), heures: await heuresMentorat(db, cleMentor(u)) },
  };
}

/** Heures de mentorat : séances Cap Métier confirmées déjà passées et coachings déjà faits (une heure chacun). */
async function heuresMentorat(db, cle) {
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const [[r], [c]] = await Promise.all([
    db
      .select({ n: sql`count(*)` })
      .from(mentoratSeances)
      .where(and(eq(mentoratSeances.mentorCle, cle), eq(mentoratSeances.statut, 'Confirmée'), sql`${mentoratSeances.date} < ${aujourdhui}`)),
    db
      .select({ n: sql`coalesce(sum(jsonb_array_length(coalesce(${coachings.donnees} -> 'historique', '[]'::jsonb))), 0)` })
      .from(coachings)
      .where(eq(coachings.mentorCle, cle)),
  ]);
  return (Number(r?.n) || 0) + (Number(c?.n) || 0);
}

/** Mentorés : jeunes Cap Métier attribués à ce mentor, et personnes qui ont des coachings avec lui (faits ou à venir). */
async function nombreMentores(db, cle) {
  const [[r], [c]] = await Promise.all([
    db.select({ n: sql`count(*)` }).from(capJeunes).where(sql`${capJeunes.donnees} ->> 'mentorId' = ${cle}`),
    db
      .select({ n: sql`count(*)` })
      .from(coachings)
      .where(and(eq(coachings.mentorCle, cle), sql`(jsonb_array_length(coalesce(${coachings.donnees} -> 'historique', '[]'::jsonb)) > 0 or jsonb_array_length(coalesce(${coachings.donnees} -> 'ajouts', '[]'::jsonb)) > jsonb_array_length(coalesce(${coachings.donnees} -> 'annules', '[]'::jsonb)))`)),
  ]);
  return (Number(r?.n) || 0) + (Number(c?.n) || 0);
}

/** Mentors réels : comptes mentor validés par l’admin (actifs, fiche non désactivée), hors comptes de test
    (les mentors de démo sont MENTORS). Proposés à l’admin (Cap Métier) et aux chercheurs et prestataires. */
export async function mentorsReels(db) {
  const comptes = await db
    .select()
    .from(utilisateurs)
    .where(
      and(
        eq(utilisateurs.profil, 'mentor'),
        eq(utilisateurs.statut, 'actif'),
        sql`${utilisateurs.details} ->> 'mentorCle' is null`,
        sql`coalesce(${utilisateurs.details} -> 'fiche' ->> 'statut', '') <> 'Inactif'`,
        or(isNull(utilisateurs.email), notLike(utilisateurs.email, `%@${DOMAINE_TEST}`)),
      ),
    )
    .orderBy(asc(utilisateurs.nom));
  return Promise.all(comptes.map((u) => mentorVue(db, u)));
}

/** Compte d’un mentor à partir de son identifiant d’écran (null pour un mentor de démo sans compte). */
export async function compteMentor(db, cle) {
  const [u] = await db
    .select()
    .from(utilisateurs)
    .where(
      and(
        eq(utilisateurs.profil, 'mentor'),
        /^[0-9a-f-]{36}$/i.test(cle) ? or(eq(utilisateurs.id, cle), sql`${utilisateurs.details} ->> 'mentorCle' = ${cle}`) : sql`${utilisateurs.details} ->> 'mentorCle' = ${cle}`,
      ),
    )
    .limit(1);
  return u ?? null;
}

const nomMentor = async (db, cle) => MENTORS.find((m) => m.id === cle)?.nom ?? (await compteMentor(db, cle))?.nom ?? 'Votre mentor';

/* ---------- Parcours d’un jeune ---------- */

/** Parcours du jeune connecté ; créé à partir du compte et de son parent ou tuteur au premier passage. */
async function ligneJeune(db, u) {
  const [ligne] = await db.select().from(capJeunes).where(eq(capJeunes.utilisateurId, u.id)).limit(1);
  if (ligne) return ligne;
  const [t] = await db.select().from(tuteurs).where(eq(tuteurs.utilisateurId, u.id)).limit(1);
  const donnees = {
    nom: u.nom,
    naissance: u.dateNaissance ?? '',
    ville: u.details?.ville ?? '',
    telephone: telephoneAffiche(u.telephone),
    parent: t ? { nom: t.nom, lien: t.lien, telephone: telephoneAffiche(t.telephone), accord: t.accord === 'accorde' ? 'Confirmé' : 'En attente' } : null,
    etape: 0,
    piste: '',
    mentorId: null,
    souhait: '',
    inscription: dateFr(u.creeLe),
    objectifs: [],
    gouts: [],
    ateliers: [],
  };
  await db.insert(capJeunes).values({ cle: u.id, utilisateurId: u.id, donnees }).onConflictDoNothing();
  const [creee] = await db.select().from(capJeunes).where(eq(capJeunes.utilisateurId, u.id)).limit(1);
  return creee;
}

/** Parcours des jeunes inscrits qui ne l’ont pas encore (pour la liste de l’admin). */
async function creerParcoursManquants(db) {
  const sans = await db
    .select({ u: utilisateurs })
    .from(utilisateurs)
    .leftJoin(capJeunes, eq(capJeunes.utilisateurId, utilisateurs.id))
    .where(and(eq(utilisateurs.profil, 'jeune'), isNull(capJeunes.id)));
  for (const { u } of sans) await ligneJeune(db, u);
}

/* ---------- Lecture ---------- */

/** Données Cap Métier de l’espace connecté (jeune, mentor ou admin). */
export async function donneesCap(db, u) {
  if (u.profil === 'jeune') {
    const ligne = await ligneJeune(db, u);
    const seances = await db.select().from(mentoratSeances).where(eq(mentoratSeances.mentoreCle, ligne.cle)).orderBy(asc(mentoratSeances.date));
    const notes = await db.select().from(mentoratNotes).where(eq(mentoratNotes.mentoreCle, ligne.cle)).orderBy(...ORDRE_NOTES);
    const mentorId = ligne.donnees?.mentorId;
    const mentorReel = mentorId && !IDS_MENTORS_DEMO.has(mentorId) ? await compteMentor(db, mentorId) : null;
    return {
      moi: ligne.cle,
      jeunes: [jeuneVue(ligne)],
      seances: seances.map(seanceVue),
      notes: notesParMentore(notes),
      gouts: ligne.donnees?.gouts ?? [],
      ateliers: ligne.donnees?.ateliers ?? [],
      mentors: mentorReel ? [await mentorVue(db, mentorReel)] : [],
    };
  }
  if (u.profil === 'mentor') {
    const cle = cleMentor(u);
    const jeunes = await db.select().from(capJeunes).where(sql`${capJeunes.donnees} ->> 'mentorId' = ${cle}`).orderBy(sql`coalesce(${capJeunes.ordre}, 2147483647) asc`, asc(capJeunes.creeLe));
    const seances = await db.select().from(mentoratSeances).where(eq(mentoratSeances.mentorCle, cle)).orderBy(asc(mentoratSeances.date));
    const notes = await db.select().from(mentoratNotes).where(eq(mentoratNotes.mentorCle, cle)).orderBy(...ORDRE_NOTES);
    const { profil } = await lireProfil(db, u);
    return {
      mentorMoi: IDS_MENTORS_DEMO.has(cle) ? { id: cle } : await mentorVue(db, u),
      disponible: profil.disponible !== false,
      jeunes: jeunes.map((j) => jeuneVue(j, { pourMentor: true })),
      seances: seances.map(seanceVue),
      notes: notesParMentore(notes),
    };
  }
  if (u.profil === 'admin') {
    await creerParcoursManquants(db);
    const jeunes = await db.select().from(capJeunes).orderBy(sql`coalesce(${capJeunes.ordre}, 0) asc`, desc(capJeunes.creeLe));
    const seances = await db.select().from(mentoratSeances).orderBy(asc(mentoratSeances.date));
    return { jeunes: jeunes.map((j) => jeuneVue(j)), seances: seances.map(seanceVue), mentors: await mentorsReels(db) };
  }
  return {};
}

/* ---------- Parcours : modifications ---------- */

const liste = (v, max, longueur) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, longueur)).filter(Boolean).slice(0, max) : null);

/**
 * Modification d’un parcours, selon le rôle :
 * - le jeune (le sien) : piste, étape (jusqu’à « Découverte »), mentor souhaité, goûts, ateliers ;
 * - son mentor : étape suivante, objectifs ;
 * - l’admin : mentor attribué (après l’accord parental), accord parental reçu.
 */
export async function modifierJeune(db, u, cle, modif = {}) {
  const [ligne] = await db.select().from(capJeunes).where(eq(capJeunes.cle, cle)).limit(1);
  if (!ligne) return { erreur: 'Parcours introuvable.', status: 404 };
  const d = { ...(ligne.donnees ?? {}) };
  const maj = {};
  const messages = [];

  if (u.profil === 'jeune') {
    if (ligne.utilisateurId !== u.id) return { erreur: 'Parcours introuvable.', status: 404 };
    if ('piste' in modif) maj.piste = texte(modif.piste, 80);
    if ('etape' in modif) {
      const e = Number(modif.etape);
      if (!Number.isInteger(e) || e < d.etape || e > Math.max(d.etape, ETAPE_PISTE)) return { erreur: 'Étape invalide.', status: 400 };
      maj.etape = e;
    }
    if ('souhait' in modif) maj.souhait = texte(modif.souhait, 300);
    if ('gouts' in modif) {
      const g = liste(modif.gouts, 8, 20);
      if (!g) return { erreur: 'Requête invalide.', status: 400 };
      maj.gouts = g;
    }
    if ('ateliers' in modif) {
      const a = liste(modif.ateliers, ATELIERS_CAP.length, 40);
      if (!a || a.some((x) => !IDS_ATELIERS.has(x))) return { erreur: 'Atelier inconnu.', status: 400 };
      maj.ateliers = a;
    }
  } else if (u.profil === 'mentor') {
    if (d.mentorId !== cleMentor(u)) return { erreur: 'Parcours introuvable.', status: 404 };
    if ('etape' in modif) {
      if (Number(modif.etape) !== d.etape + 1 || d.etape >= DERNIERE_ETAPE) return { erreur: 'Étape invalide.', status: 400 };
      maj.etape = d.etape + 1;
    }
    if ('objectifs' in modif) {
      const o = liste(modif.objectifs, 10, 200);
      if (!o) return { erreur: 'Requête invalide.', status: 400 };
      maj.objectifs = o;
    }
  } else if (u.profil === 'admin') {
    if (modif.parentAccord === 'Confirmé' && d.parent) {
      maj.parent = { ...d.parent, accord: 'Confirmé' };
      if (ligne.utilisateurId) await db.update(tuteurs).set({ accord: 'accorde', accordLe: new Date() }).where(eq(tuteurs.utilisateurId, ligne.utilisateurId));
    }
    if ('mentorId' in modif) {
      const accord = (maj.parent ?? d.parent)?.accord;
      if (d.parent && accord !== 'Confirmé') return { erreur: 'Le mentor sera attribué après l’accord du parent ou tuteur.', status: 409 };
      const id = modif.mentorId;
      if (id !== null) {
        // Les mentors de démonstration sont réservés aux parcours de test : un vrai jeune reçoit un vrai mentor validé.
        if (IDS_MENTORS_DEMO.has(id) && ligne.utilisateurId) {
          const [compteJeune] = await db.select({ email: utilisateurs.email }).from(utilisateurs).where(eq(utilisateurs.id, ligne.utilisateurId)).limit(1);
          if (compteJeune && !compteJeune.email?.endsWith(`@${DOMAINE_TEST}`)) return { erreur: 'Choisissez un mentor validé par LIGGEEY.', status: 400 };
        }
        const reel = IDS_MENTORS_DEMO.has(id) ? null : await compteMentor(db, String(id));
        if (!IDS_MENTORS_DEMO.has(id) && (!reel || reel.statut !== 'actif')) return { erreur: 'Mentor introuvable.', status: 404 };
        const nom = MENTORS.find((m) => m.id === id)?.nom ?? reel.nom;
        messages.push({ vers: 'jeune', texte: `Bonne nouvelle : ${nom} sera votre mentor. Vous pouvez lui demander une séance depuis « Mon mentor ».` });
        messages.push({ vers: 'mentor', cle: id, texte: `Un nouveau mentoré vous est attribué : ${d.nom}. Retrouvez son parcours dans « Mes mentorés ».` });
      }
      maj.mentorId = id;
    }
  } else {
    return { erreur: 'Action non autorisée pour ce compte.', status: 403 };
  }
  if (!Object.keys(maj).length) return { erreur: 'Aucune modification demandée.', status: 400 };

  const [m] = await db.update(capJeunes).set({ donnees: { ...d, ...maj }, misAJourLe: new Date() }).where(eq(capJeunes.id, ligne.id)).returning();
  for (const msg of messages) {
    const compte = msg.vers === 'jeune'
      ? ligne.utilisateurId && (await db.select().from(utilisateurs).where(eq(utilisateurs.id, ligne.utilisateurId)).limit(1))[0]
      : await compteMentor(db, msg.cle);
    if (compte) await messageAuProfil(db, compte, msg.texte);
  }
  return { jeune: jeuneVue(m, { pourMentor: u.profil === 'mentor' }), gouts: m.donnees.gouts ?? [], ateliers: m.donnees.ateliers ?? [] };
}

/* ---------- Séances ---------- */

/** Le mentoré appartient-il à ce mentor (jeune attribué, ou chercheur déjà suivi) ? Renvoie la ligne du jeune s’il y en a une. */
async function mentoreDe(db, mentorCle, mentoreCle) {
  const [jeune] = await db.select().from(capJeunes).where(eq(capJeunes.cle, mentoreCle)).limit(1);
  if (jeune) return jeune.donnees?.mentorId === mentorCle ? { jeune } : null;
  const [suivi] = await db
    .select({ id: mentoratSeances.id })
    .from(mentoratSeances)
    .where(and(eq(mentoratSeances.mentorCle, mentorCle), eq(mentoratSeances.mentoreCle, mentoreCle)))
    .limit(1);
  return suivi ? { jeune: null } : null;
}

async function prevenir(db, { jeune, mentorCle }, versJeune, texteMessage) {
  const compte = versJeune
    ? jeune?.utilisateurId && (await db.select().from(utilisateurs).where(eq(utilisateurs.id, jeune.utilisateurId)).limit(1))[0]
    : await compteMentor(db, mentorCle);
  if (compte) await messageAuProfil(db, compte, texteMessage);
}

const dateLisible = (iso) => dateFr(new Date(`${iso}T12:00:00Z`));
/** « Au bureau de Dakar » → « au bureau de Dakar » (seule la première lettre change). */
const formatLisible = (f) => f.charAt(0).toLowerCase() + f.slice(1);

/** Demande (jeune) ou programmation (mentor) d’une séance. */
export async function creerSeance(db, u, entree = {}) {
  const date = texte(entree.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(new Date(`${date}T12:00:00Z`).getTime())) return { erreur: 'Choisissez une date.', status: 400 };
  if (!HEURES_SEANCE.includes(entree.heure)) return { erreur: 'Choisissez une heure.', status: 400 };
  if (!FORMATS_SEANCE.includes(entree.format)) return { erreur: 'Choisissez un format.', status: 400 };
  const message = texte(entree.message, 300) || null;

  let mentorCle;
  let jeune;
  let statut;
  if (u.profil === 'jeune') {
    jeune = await ligneJeune(db, u);
    mentorCle = jeune.donnees?.mentorId;
    if (!mentorCle) return { erreur: 'Votre mentor n’est pas encore attribué.', status: 409 };
    statut = 'Demandée';
  } else if (u.profil === 'mentor') {
    mentorCle = cleMentor(u);
    const lien = await mentoreDe(db, mentorCle, texte(entree.mentoreId, 80));
    if (!lien) return { erreur: 'Mentoré introuvable.', status: 404 };
    jeune = lien.jeune;
    statut = 'Confirmée';
  } else {
    return { erreur: 'Action non autorisée pour ce compte.', status: 403 };
  }
  const mentoreCle = jeune ? jeune.cle : texte(entree.mentoreId, 80);
  if (jeune && estMineur(jeune.donnees) && !FORMATS_SEANCE_MINEUR.includes(entree.format)) {
    return { erreur: 'Avec un jeune de moins de 18 ans, la séance a lieu en groupe ou au bureau de Dakar.', status: 400 };
  }
  const [s] = await db
    .insert(mentoratSeances)
    .values({ mentorCle, mentoreCle, date, heure: entree.heure, format: entree.format, statut, message: u.profil === 'jeune' ? message : null })
    .returning();
  if (u.profil === 'jeune') {
    await prevenir(db, { mentorCle }, false, `${jeune.donnees.nom} demande une séance le ${dateLisible(date)} à ${entree.heure} (${formatLisible(entree.format)}). Répondez-lui depuis « Séances ».`);
  } else {
    await prevenir(db, { jeune }, true, `${u.nom} a programmé une séance avec vous le ${dateLisible(date)} à ${entree.heure} (${formatLisible(entree.format)}).`);
  }
  return { seance: seanceVue(s) };
}

/** Réponse à une séance : le mentor accepte, refuse ou annule ; le jeune annule. L’autre partie est prévenue. */
export async function modifierSeance(db, u, id, statut) {
  const [s] = await db.select().from(mentoratSeances).where(eq(mentoratSeances.id, id)).limit(1);
  if (!s) return { erreur: 'Séance introuvable.', status: 404 };
  const permis = { Confirmée: ['Demandée'], Refusée: ['Demandée'], Annulée: ['Demandée', 'Confirmée'] };
  let jeune = null;
  if (u.profil === 'mentor') {
    if (s.mentorCle !== cleMentor(u)) return { erreur: 'Séance introuvable.', status: 404 };
    [jeune] = await db.select().from(capJeunes).where(eq(capJeunes.cle, s.mentoreCle)).limit(1);
  } else if (u.profil === 'jeune') {
    jeune = await ligneJeune(db, u);
    if (s.mentoreCle !== jeune.cle) return { erreur: 'Séance introuvable.', status: 404 };
    if (statut !== 'Annulée') return { erreur: 'Action non autorisée pour ce compte.', status: 403 };
  } else {
    return { erreur: 'Action non autorisée pour ce compte.', status: 403 };
  }
  if (!permis[statut]) return { erreur: 'Statut inconnu.', status: 400 };
  if (!permis[statut].includes(s.statut)) return { erreur: 'Cette séance a déjà changé de statut.', status: 409 };
  const [m] = await db.update(mentoratSeances).set({ statut }).where(eq(mentoratSeances.id, id)).returning();
  const quand = `le ${dateLisible(s.date)} à ${s.heure}`;
  if (u.profil === 'mentor') {
    const texteJeune = { Confirmée: `Votre séance ${quand} est confirmée.`, Refusée: `Votre mentor ne peut pas assurer la séance ${quand}. Proposez un autre créneau depuis « Mon mentor ».`, Annulée: `Votre séance ${quand} est annulée par votre mentor.` }[statut];
    await prevenir(db, { jeune }, true, texteJeune);
  } else {
    await prevenir(db, { mentorCle: s.mentorCle }, false, `${jeune.donnees.nom} a annulé la séance ${quand}.`);
  }
  return { seance: seanceVue(m) };
}

/* ---------- Comptes rendus et disponibilité ---------- */

/** Compte rendu écrit par le mentor pour un de ses mentorés. */
export async function ajouterNote(db, u, { mentoreId, note } = {}) {
  const cle = cleMentor(u);
  const lien = await mentoreDe(db, cle, texte(mentoreId, 80));
  if (!lien) return { erreur: 'Mentoré introuvable.', status: 404 };
  const t = texte(note, 2000);
  if (!t) return { erreur: 'Écrivez le compte rendu avant de l’enregistrer.', status: 400 };
  const [n] = await db.insert(mentoratNotes).values({ mentorCle: cle, mentoreCle: lien.jeune?.cle ?? texte(mentoreId, 80), date: dateFr(new Date()), note: t }).returning();
  return { note: { date: n.date, note: n.note } };
}

/* Profil public du mentor, rempli par lui-même : présentation, domaines d’accompagnement, langues, formats. */
export const LANGUES_MENTOR = ['Français', 'Wolof', 'Anglais', 'Pulaar', 'Sérère', 'Diola', 'Mandingue', 'Soninké', 'Arabe'];
export const FORMATS_MENTOR = ['Visio', 'Téléphone', 'Au bureau de Dakar'];

export async function modifierProfilMentor(db, u, modif = {}) {
  if (!modif || typeof modif !== 'object') return { erreur: 'Requête invalide.', status: 400 };
  const { profil } = await lireProfil(db, u);
  const donnees = { ...profil };
  if ('bio' in modif) donnees.bio = texte(modif.bio, 1200);
  if ('competences' in modif) donnees.competences = liste(modif.competences, 8, 60) ?? [];
  if ('langues' in modif) donnees.langues = (liste(modif.langues, 9, 20) ?? []).filter((l) => LANGUES_MENTOR.includes(l));
  if ('formats' in modif) donnees.formats = (liste(modif.formats, 3, 30) ?? []).filter((f) => FORMATS_MENTOR.includes(f));
  if (!donnees.bio) return { erreur: 'Présentez-vous en quelques phrases.', status: 400 };
  if (!donnees.formats?.length) return { erreur: 'Choisissez au moins un format de séance.', status: 400 };
  await db.insert(profils).values({ utilisateurId: u.id, donnees }).onConflictDoUpdate({ target: profils.utilisateurId, set: { donnees, misAJourLe: new Date() } });
  return { mentorMoi: await mentorVue(db, u) };
}

/** Le mentor accepte (ou non) de nouveaux mentorés. */
export async function modifierDisponibilite(db, u, disponible) {
  if (typeof disponible !== 'boolean') return { erreur: 'Requête invalide.', status: 400 };
  const { profil } = await lireProfil(db, u);
  const donnees = { ...profil, disponible };
  await db.insert(profils).values({ utilisateurId: u.id, donnees }).onConflictDoUpdate({ target: profils.utilisateurId, set: { donnees, misAJourLe: new Date() } });
  return { disponible };
}

/* ---------- Données de test ---------- */

export async function amorcerCap(db, { jeunes, seances, notes }) {
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(capJeunes).where(sql`${capJeunes.ordre} is not null`);
  if (n > 0) return { jeunes: 0, seances: 0, notes: 0 };
  const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
  const idParEmail = new Map(comptes.map((c) => [c.email, c.id]));
  for (const { utilisateurEmail, ...j } of jeunes) await db.insert(capJeunes).values({ ...j, utilisateurId: utilisateurEmail ? idParEmail.get(utilisateurEmail) ?? null : null });
  for (const s of seances) await db.insert(mentoratSeances).values(s);
  for (const x of notes) await db.insert(mentoratNotes).values(x);
  return { jeunes: jeunes.length, seances: seances.length, notes: notes.length };
}

/**
 * Supprime les données de test, et les séances et comptes rendus créés depuis pour les personnages de test
 * (mentor de démo, jeunes de démo) : la réinitialisation rend les écrans d’origine.
 */
export async function supprimerCapTest(db, { clesJeunes = [], clesMentores = [] } = {}) {
  await db.delete(capJeunes).where(sql`${capJeunes.ordre} is not null`);
  const cles = [...clesJeunes, ...clesMentores];
  for (const table of [mentoratSeances, mentoratNotes]) {
    await db
      .delete(table)
      .where(or(sql`${table.ordre} is not null`, inArray(table.mentorCle, [...IDS_MENTORS_DEMO]), cles.length ? inArray(table.mentoreCle, cles) : sql`false`));
  }
}
