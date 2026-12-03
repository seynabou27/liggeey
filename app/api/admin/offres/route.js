import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerOffresAdmin } from '@/lib/serveur/offres.mjs';

/** Toutes les offres (admin) : GET /api/admin/offres → { ok, lignes } */
export const GET = route('admin/offres', ['admin'], async ({ db }) => reponse({ ok: true, lignes: await listerOffresAdmin(db) }));
