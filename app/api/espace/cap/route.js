import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { donneesCap, modifierDisponibilite, modifierProfilMentor } from '@/lib/serveur/cap.mjs';

/**
 * Cap Métier et mentorat de l’espace connecté :
 * - GET → jeune { moi, jeunes, seances, notes, gouts, ateliers, mentors } ; mentor { mentorMoi, disponible, jeunes, seances, notes } ;
 *   admin { jeunes, seances, mentors } ;
 * - PATCH (mentor), corps { disponible } → { ok, disponible } ;
 *   ou corps { profil: { bio, competences, langues, formats } } → { ok, mentorMoi }.
 */
export const GET = route('espace/cap', ['jeune', 'mentor', 'admin'], async ({ db, utilisateur }) => reponse({ ok: true, ...(await donneesCap(db, utilisateur)) }));

export const PATCH = route('espace/cap', ['mentor'], async ({ db, utilisateur, corps }) =>
  resultat(corps?.profil ? await modifierProfilMentor(db, utilisateur, corps.profil) : await modifierDisponibilite(db, utilisateur, corps?.disponible)),
);
