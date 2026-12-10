import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { detailFormationAdmin, modifierFormation, supprimerFormation } from '@/lib/serveur/formations.mjs';

/**
 * Une session du catalogue (admin).
 * GET → { ok, formation, inscrits } ; PATCH { session } → { ok, formation } ; DELETE → { ok } (refusé s’il y a des inscrits).
 */
const repondre = (r, cle) =>
  r.erreur ? reponse({ ok: false, erreur: r.erreur, ...(r.erreurs ? { erreurs: r.erreurs } : {}) }, r.status ?? 400) : reponse({ ok: true, ...(cle ? { [cle]: r[cle] } : r) });

export const GET = route('admin/formations', ['admin'], async ({ db, id }) => repondre(await detailFormationAdmin(db, id)));
export const PATCH = route('admin/formations', ['admin'], async ({ db, id, corps }) => repondre(await modifierFormation(db, id, corps?.session ?? {}), 'formation'));
export const DELETE = route('admin/formations', ['admin'], async ({ db, id }) => repondre(await supprimerFormation(db, id)));
