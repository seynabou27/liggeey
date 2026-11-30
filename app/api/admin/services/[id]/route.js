import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { modifierServiceAdmin, supprimerServiceAdmin } from '@/lib/serveur/prestations.mjs';

/** Service (admin) : PATCH { modif: { statut } } (« Suspendu », « Actif », « En pause ») → { ok, ligne } ; DELETE → { ok } */
export const PATCH = route('admin/services', ['admin'], async ({ db, corps, id }) => resultat(await modifierServiceAdmin(db, id, corps?.modif ?? {})));

export const DELETE = route('admin/services', ['admin'], async ({ db, id }) =>
  (await supprimerServiceAdmin(db, id)) ? reponse({ ok: true }) : reponse({ ok: false, erreur: 'Service introuvable.' }, 404),
);
