import { route, resultat } from '@/lib/serveur/route';
import { deciderRegularisation } from '@/lib/serveur/regularisation.mjs';

/** Décision (admin) : PATCH { modif: { statut: « Validé » | « Refusé », motif? } } → { ok, ligne }. Le prestataire est prévenu. */
export const PATCH = route('admin/regularisations', ['admin'], async ({ db, corps, id }) => resultat(await deciderRegularisation(db, id, corps?.modif ?? {})));
