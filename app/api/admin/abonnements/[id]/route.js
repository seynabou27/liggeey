import { route, resultat } from '@/lib/serveur/route';
import { modifierAbonnementAdmin, relancer } from '@/lib/serveur/abonnements.mjs';

/**
 * Abonné (admin) : PATCH { modif: { statut: « Actif » | « Suspendu » } } → { ok, abonne },
 * ou { relancer: true } → { ok, envoye } (message à l’abonné s’il a un compte).
 */
export const PATCH = route('admin/abonnements', ['admin'], async ({ db, corps, id }) =>
  resultat(corps?.relancer ? await relancer(db, { abonnementId: id }) : await modifierAbonnementAdmin(db, id, corps?.modif ?? {})),
);
