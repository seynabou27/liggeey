import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { listerNotifications, marquerNotificationsLues } from '@/lib/serveur/messagerie.mjs';

/** Notifications de l’admin : GET /api/admin/notifications → { ok, notifications } */
export const GET = route('admin/notifications', ['admin'], async ({ db }) => reponse({ ok: true, notifications: await listerNotifications(db) }));

/** Tout marquer comme lu : PATCH /api/admin/notifications, corps { toutes: true } → { ok } */
export const PATCH = route('admin/notifications', ['admin'], async ({ db, corps }) =>
  corps?.toutes === true ? resultat(await marquerNotificationsLues(db, { toutes: true })) : reponse({ ok: false, erreur: 'Requête invalide.' }, 400),
);
