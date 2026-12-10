import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { statistiquesAdmin } from '@/lib/serveur/statistiques.mjs';

/**
 * Statistiques du tableau de bord de l’admin, comptées dans la base.
 * GET → { ok, statistiques }
 */
export const GET = route('admin/statistiques', ['admin'], async ({ db }) => reponse({ ok: true, statistiques: await statistiquesAdmin(db) }));
