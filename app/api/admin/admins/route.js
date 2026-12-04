import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerAdmins, creerAdmin } from '@/lib/serveur/admins.mjs';

/**
 * Comptes de l’équipe LIGGEEY (réservé à l’admin).
 * GET → { ok, admins } ; POST { nom, email, telephone, motDePasse } → 201 { ok, admin }
 * Refus : 400 champs invalides, 409 e-mail ou téléphone déjà utilisé ({ erreur, erreurs: { champ: message } }).
 */
export const GET = route('admin/admins', ['admin'], async ({ db }) => reponse({ ok: true, admins: await listerAdmins(db) }));

export const POST = route('admin/admins', ['admin'], async ({ db, corps }) => {
  const r = await creerAdmin(db, corps);
  if (r.erreur) return reponse({ ok: false, erreur: r.erreur, erreurs: r.erreurs }, r.status);
  return reponse({ ok: true, admin: r.admin }, 201);
});
