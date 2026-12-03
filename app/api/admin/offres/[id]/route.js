import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { modifierOffreAdmin, supprimerOffre } from '@/lib/serveur/offres.mjs';

/**
 * Offre (admin) :
 * - PATCH /api/admin/offres/{id}, corps { modif: { statut, motif? } } : valider (« Active »), refuser (« Refusée », avec motif),
 *   suspendre, réactiver… Réponse { ok, ligne (liste admin), offre (forme entreprise) } ;
 * - DELETE /api/admin/offres/{id} (avec Content-Type: application/json) : supprime l’offre et ses candidatures.
 */
export const PATCH = route('admin/offres', ['admin'], async ({ db, corps, id }) =>
  resultat(await modifierOffreAdmin(db, id, corps?.modif ?? {})),
);

export const DELETE = route('admin/offres', ['admin'], async ({ db, id }) =>
  (await supprimerOffre(db, id)) ? reponse({ ok: true }) : reponse({ ok: false, erreur: 'Offre introuvable.' }, 404),
);
