import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerDocumentsAdmin } from '@/lib/serveur/profils.mjs';

/** Justificatifs à vérifier (admin) : GET /api/admin/documents → { ok, lignes } */
export const GET = route('admin/documents', ['admin'], async ({ db }) => reponse({ ok: true, lignes: await listerDocumentsAdmin(db) }));
