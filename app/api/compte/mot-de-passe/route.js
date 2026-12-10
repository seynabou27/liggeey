import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { PROFILS } from '@/lib/comptes.mjs';
import { changerMotDePasse } from '@/lib/serveur/motsDePasseComptes.mjs';

/**
 * Changement du mot de passe par la personne connectée.
 * POST { actuel, nouveau } → { ok } ; 422 { erreur, erreurs: { champ: message } }
 */
export const POST = route('compte/mot-de-passe', PROFILS, async ({ db, utilisateur, corps }) => {
  const r = await changerMotDePasse(db, utilisateur, corps ?? {});
  if (r.erreur) return reponse({ ok: false, erreur: r.erreur, ...(r.erreurs ? { erreurs: r.erreurs } : {}) }, r.status);
  return reponse({ ok: true });
});
