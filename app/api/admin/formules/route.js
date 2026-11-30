import { route, resultat } from '@/lib/serveur/route';
import { enregistrerFormules } from '@/lib/serveur/abonnements.mjs';

/** Prix et quotas des formules (admin) : PATCH { formules } (null = illimité) → { ok, formules }. */
export const PATCH = route('admin/formules', ['admin'], async ({ db, corps }) => resultat(await enregistrerFormules(db, corps?.formules)));
