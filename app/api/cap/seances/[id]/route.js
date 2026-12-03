import { route, resultat } from '@/lib/serveur/route';
import { modifierSeance } from '@/lib/serveur/cap.mjs';

/** Séance : PATCH { statut } (« Confirmée », « Refusée », « Annulée » pour le mentor ; « Annulée » pour le jeune) → { ok, seance } */
export const PATCH = route('cap/seances', ['jeune', 'mentor'], async ({ db, utilisateur, corps, id }) => resultat(await modifierSeance(db, utilisateur, id, corps?.statut), 'seance'));
