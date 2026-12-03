import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { donneesEspace } from '@/lib/serveur/offres.mjs';

/**
 * Offres et candidatures de l’espace du compte connecté : GET /api/espace/offres
 * - chercheur : { offres (actives), candidatures (les siennes) } ;
 * - entreprise : { offres (les siennes), candidatures (reçues) } ;
 * - admin : { offres (à vérifier, ou déjà décidées) }.
 */
export const GET = route('espace/offres', ['chercheur', 'entreprise', 'admin'], async ({ db, utilisateur }) =>
  reponse({ ok: true, ...(await donneesEspace(db, utilisateur)) }),
);
