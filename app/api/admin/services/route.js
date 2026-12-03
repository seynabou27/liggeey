import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerServicesAdmin } from '@/lib/serveur/prestations.mjs';

/** Tous les services (admin) : GET /api/admin/services → { ok, lignes } */
export const GET = route('admin/services', ['admin'], async ({ db }) => reponse({ ok: true, lignes: await listerServicesAdmin(db) }));
