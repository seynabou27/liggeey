import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerMissionsAdmin } from '@/lib/serveur/prestations.mjs';

/** Toutes les missions (admin) : GET /api/admin/missions → { ok, lignes } */
export const GET = route('admin/missions', ['admin'], async ({ db }) => reponse({ ok: true, lignes: await listerMissionsAdmin(db) }));
