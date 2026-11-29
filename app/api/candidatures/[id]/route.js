import { route, resultat } from '@/lib/serveur/route';
import { modifierCandidatureEntreprise } from '@/lib/serveur/offres.mjs';

/**
 * Changer le statut d’une candidature reçue (entreprise) : PATCH /api/candidatures/{id}, corps { statut }
 * Statuts : « Nouveau », « En cours », « Retenu », « Rejeté ». Le candidat voit l’étape correspondante.
 */
export const PATCH = route('candidatures', ['entreprise'], async ({ db, utilisateur, corps, id }) =>
  resultat(await modifierCandidatureEntreprise(db, utilisateur, id, corps?.statut), 'candidature'),
);
