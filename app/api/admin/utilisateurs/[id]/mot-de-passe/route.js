import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { reinitialiserMotDePasse } from '@/lib/serveur/motsDePasseComptes.mjs';

/**
 * Réinitialisation du mot de passe d’un compte par l’admin (mot de passe oublié, demandé sur WhatsApp ou au bureau).
 * POST → { ok, motDePasse } : mot de passe provisoire, affiché une seule fois ; le compte est déconnecté partout.
 */
export const POST = route('admin/utilisateurs/mot-de-passe', ['admin'], async ({ db, id }) => {
  const r = await reinitialiserMotDePasse(db, id);
  if (r.erreur) return reponse({ ok: false, erreur: r.erreur }, r.status);
  return reponse({ ok: true, motDePasse: r.motDePasse });
});
