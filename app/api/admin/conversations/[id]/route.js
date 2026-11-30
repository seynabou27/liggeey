import { route, resultat } from '@/lib/serveur/route';
import { repondreParEquipe, modifierConversationAdmin } from '@/lib/serveur/messagerie.mjs';

/**
 * Conversation (admin, Communication › Messagerie) :
 * - POST /api/admin/conversations/{id}, corps { texte } : réponse de l’équipe LIGGEEY → { ok, conversation } ;
 * - PATCH /api/admin/conversations/{id}, corps { modif: { lu: true } | { archivee: true } } → { ok, conversation }.
 */
export const POST = route('admin/conversations', ['admin'], async ({ db, utilisateur, corps, id }) =>
  resultat(await repondreParEquipe(db, utilisateur, id, corps?.texte), 'conversation'),
);

export const PATCH = route('admin/conversations', ['admin'], async ({ db, corps, id }) =>
  resultat(await modifierConversationAdmin(db, id, corps?.modif ?? {}), 'conversation'),
);
