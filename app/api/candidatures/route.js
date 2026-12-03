import { route, resultat } from '@/lib/serveur/route';
import { postuler } from '@/lib/serveur/offres.mjs';
import { UUID } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';

/**
 * Postuler (chercheur) : POST /api/candidatures, corps { offreId }
 * Réponses : 200 { ok, candidature } ; 404 offre indisponible ; 409 déjà postulé.
 */
export const POST = route('candidatures', ['chercheur'], async ({ db, utilisateur, corps }) => {
  if (!UUID.test(corps?.offreId ?? '')) return reponse({ ok: false, erreur: 'Cette offre n’est plus disponible.' }, 404);
  return resultat(await postuler(db, utilisateur, corps.offreId), 'candidature');
});
