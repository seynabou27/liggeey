import { route, resultat } from '@/lib/serveur/route';
import { marquerNotificationsLues } from '@/lib/serveur/messagerie.mjs';

/** Notification lue (bouton « Gérer ») : PATCH /api/admin/notifications/{id} → { ok } */
export const PATCH = route('admin/notifications', ['admin'], async ({ db, id }) => resultat(await marquerNotificationsLues(db, { id })));
