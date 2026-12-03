import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { modifierCandidatureAdmin, supprimerCandidature } from '@/lib/serveur/offres.mjs';

/**
 * Candidature (admin) :
 * - PATCH /api/admin/candidatures/{id}, corps { modif: { statut } } → { ok, ligne } ;
 * - DELETE /api/admin/candidatures/{id} (avec Content-Type: application/json).
 */
export const PATCH = route('admin/candidatures', ['admin'], async ({ db, corps, id }) =>
  resultat(await modifierCandidatureAdmin(db, id, corps?.modif?.statut), 'ligne'),
);

export const DELETE = route('admin/candidatures', ['admin'], async ({ db, id }) =>
  (await supprimerCandidature(db, id)) ? reponse({ ok: true }) : reponse({ ok: false, erreur: 'Candidature introuvable.' }, 404),
);
