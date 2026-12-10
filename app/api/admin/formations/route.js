import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerFormationsAdmin, creerFormation } from '@/lib/serveur/formations.mjs';

/**
 * Catalogue de l’admin (formations et ateliers).
 * GET → { ok, formations } ; POST { session } → 201 { ok, formation } ; 422 { erreur, erreurs }.
 */
export const GET = route('admin/formations', ['admin'], async ({ db }) => reponse({ ok: true, formations: await listerFormationsAdmin(db) }));

export const POST = route('admin/formations', ['admin'], async ({ db, corps }) => {
  const r = await creerFormation(db, corps?.session ?? {});
  if (r.erreur) return reponse({ ok: false, erreur: r.erreur, erreurs: r.erreurs }, r.status ?? 400);
  return reponse({ ok: true, formation: r.formation }, 201);
});
