import { route, resultat } from '@/lib/serveur/route';
import { modifierSignalement } from '@/lib/serveur/suivi.mjs';

/** Signalement post-embauche (admin) : PATCH { modif: { statut: « Traité » } } ou { contacter: true } → { ok, signalement }. */
export const PATCH = route('admin/signalements', ['admin'], async ({ db, corps, id }) =>
  resultat(await modifierSignalement(db, id, corps?.contacter ? { contacter: true } : corps?.modif ?? {})),
);
