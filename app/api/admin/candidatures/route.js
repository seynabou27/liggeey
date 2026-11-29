import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerCandidaturesAdmin } from '@/lib/serveur/offres.mjs';

/** Toutes les candidatures (admin) : GET /api/admin/candidatures → { ok, lignes } */
export const GET = route('admin/candidatures', ['admin'], async ({ db }) => reponse({ ok: true, lignes: await listerCandidaturesAdmin(db) }));
