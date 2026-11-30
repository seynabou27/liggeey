import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { lireCoachings, modifierCoaching } from '@/lib/serveur/coachings.mjs';

const PROFILS = ['chercheur', 'prestataire'];

/**
 * Coachings avec les mentors (changements de la personne, par mentor) :
 * - GET → { ok, coachings } ;
 * - PATCH { mentorId, mentorNom, action: « reserver » | « reprogrammer » | « annuler » | « noter », … } → { ok, coachings }.
 *   Réserver et reprogrammer : formule Premium (sinon 403, raison « mentorat »).
 */
export const GET = route('coachings', PROFILS, async ({ db, utilisateur }) => reponse({ ok: true, coachings: await lireCoachings(db, utilisateur) }));

export const PATCH = route('coachings', PROFILS, async ({ db, utilisateur, corps }) => resultat(await modifierCoaching(db, utilisateur, corps ?? {})));
