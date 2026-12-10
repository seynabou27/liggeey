/* Coachings d’un chercheur ou d’un prestataire avec un mentor (formule Premium : fonctionnalité « mentorat »).

   L’écran garde ses séances de démonstration (defaultCoachings du prototype, calculées à partir du mentor) ;
   le serveur ne garde que ce que la personne a changé, par mentor :
   { ajouts: [{ id, date, theme, format, message }], annules: [id], deplaces: { id: date }, notes: { id: 1 à 5 } }.
   Le navigateur fusionne les deux (coachingsFusionnes).

   Réserver ou reprogrammer : formule Premium. Le mentor est prévenu par la messagerie s’il a un compte
   (details.mentorCle), sinon l’équipe LIGGEEY par une notification, pour organiser la séance. */

import { and, eq, sql } from 'drizzle-orm';
import { coachings, utilisateurs } from './schema.mjs';
import { verifierDroit } from './abonnements.mjs';
import { compteMentor } from './cap.mjs';
import { messageAuProfil, notifierAdmin } from './messagerie.mjs';
import { estCompteTest } from '../fixtures/comptes.mjs';

const CLE = /^[a-z0-9-]{2,80}$/;
const ID = /^[a-z0-9-]{1,40}$/i;
const texte = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const vide = () => ({ ajouts: [], annules: [], deplaces: {}, notes: {} });

/** Changements de la personne, par mentor : { [mentorCle]: { ajouts, annules, deplaces, notes } }. */
export async function lireCoachings(db, u) {
  const lignes = await db.select().from(coachings).where(eq(coachings.utilisateurId, u.id));
  return Object.fromEntries(lignes.map((l) => [l.mentorCle, { ...vide(), ...l.donnees }]));
}

async function prevenir(db, u, mentorCle, mentorNom, texteMessage) {
  const mentor = await compteMentor(db, mentorCle).catch(() => null);
  if (mentor) await messageAuProfil(db, mentor, texteMessage);
  else await notifierAdmin(db, { titre: 'Coaching à organiser', description: `${u.nom} · ${mentorNom || mentorCle} : ${texteMessage}`, badge: 'Mentorat', icone: 'Heart', cible: 'mentorat' });
}

/**
 * Action sur les coachings avec un mentor : { mentorId, mentorNom, action, … }
 * - « reserver » : { date, theme, format, message } ; « reprogrammer » : { id, date } ; « annuler » : { id } ; « noter » : { id, note }.
 * → { coachings } (tous les mentors).
 */
export async function modifierCoaching(db, u, entree = {}) {
  const mentorCle = String(entree.mentorId ?? '');
  if (!CLE.test(mentorCle)) return { erreur: 'Mentor inconnu.', status: 400 };
  // Un vrai compte ne réserve qu’avec un vrai mentor validé ; les comptes de test gardent les mentors de démonstration.
  if (!estCompteTest(u.email)) {
    const mentor = await compteMentor(db, mentorCle).catch(() => null);
    if (!mentor || mentor.statut !== 'actif' || mentor.details?.fiche?.statut === 'Inactif') return { erreur: 'Ce mentor n’est pas disponible.', status: 404 };
  }
  const mentorNom = texte(entree.mentorNom, 80);
  const [ligne] = await db.select().from(coachings).where(and(eq(coachings.utilisateurId, u.id), eq(coachings.mentorCle, mentorCle))).limit(1);
  const d = { ...vide(), ...(ligne?.donnees ?? {}) };
  const id = String(entree.id ?? '');
  let message = null;

  if (entree.action === 'reserver' || entree.action === 'reprogrammer') {
    const refus = await verifierDroit(db, u, 'mentorat');
    if (refus) return refus;
    const date = texte(entree.date, 80);
    if (!date) return { erreur: 'Choisissez un créneau.', status: 400 };
    if (entree.action === 'reserver') {
      if (d.ajouts.length >= 30) return { erreur: 'Trop de demandes de coaching. Écrivez-nous depuis « Messages ».', status: 429 };
      const theme = texte(entree.theme, 80);
      const format = texte(entree.format, 40);
      if (!theme || !format) return { erreur: 'Choisissez le sujet et le format de la séance.', status: 400 };
      d.ajouts.push({ id: `s${Date.now().toString(36)}`, date, theme, format, message: texte(entree.message, 1000) });
      message = `${u.nom} demande un coaching : ${date}, « ${theme} » (${format.charAt(0).toLowerCase() + format.slice(1)}).${d.ajouts.at(-1).message ? ` Message : « ${d.ajouts.at(-1).message} »` : ''}`;
    } else {
      if (!ID.test(id)) return { erreur: 'Séance introuvable.', status: 404 };
      d.deplaces[id] = date;
      message = `${u.nom} reprogramme son coaching : nouveau créneau ${date}.`;
    }
  } else if (entree.action === 'annuler') {
    if (!ID.test(id)) return { erreur: 'Séance introuvable.', status: 404 };
    if (!d.annules.includes(id)) d.annules.push(id);
    message = `${u.nom} annule son coaching${d.deplaces[id] ? ` du ${d.deplaces[id]}` : ''}.`;
  } else if (entree.action === 'noter') {
    const note = Number(entree.note);
    if (!ID.test(id) || !Number.isInteger(note) || note < 1 || note > 5) return { erreur: 'Note invalide.', status: 400 };
    d.notes[id] = note;
  } else return { erreur: 'Action inconnue.', status: 400 };

  await db
    .insert(coachings)
    .values({ utilisateurId: u.id, mentorCle, donnees: d })
    .onConflictDoUpdate({ target: [coachings.utilisateurId, coachings.mentorCle], set: { donnees: d, misAJourLe: new Date() } });
  if (message) await prevenir(db, u, mentorCle, mentorNom, message);
  return { coachings: await lireCoachings(db, u) };
}

/** Supprime les coachings des comptes de test. */
export async function supprimerCoachingsTest(db) {
  await db.delete(coachings).where(sql`${coachings.utilisateurId} in (select id from ${utilisateurs} where email like '%@test.liggeey.sn')`);
}
