import { route, resultat } from '@/lib/serveur/route';
import { creerOffre } from '@/lib/serveur/offres.mjs';

/**
 * Publier une offre (entreprise) : POST /api/offres, corps { offre: { titre, contrat, localisation, … } }
 * L’offre part en vérification chez l’admin. Réponse : 200 { ok, offre }.
 */
export const POST = route('offres', ['entreprise'], async ({ db, utilisateur, corps }) =>
  resultat(await creerOffre(db, utilisateur, corps?.offre), 'offre'),
);
