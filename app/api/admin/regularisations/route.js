import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerRegularisationsAdmin } from '@/lib/serveur/regularisation.mjs';

/** Étapes de régularisation envoyées par les prestataires (admin) : GET → { ok, lignes } */
export const GET = route('admin/regularisations', ['admin'], async ({ db }) => reponse({ ok: true, lignes: await listerRegularisationsAdmin(db) }));
