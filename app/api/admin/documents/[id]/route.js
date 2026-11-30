import { route, resultat } from '@/lib/serveur/route';
import { modifierDocumentAdmin } from '@/lib/serveur/profils.mjs';

/**
 * Décision de l’admin sur un justificatif : PATCH /api/admin/documents/{id}, corps { modif: { statut } }
 * Statuts : « En attente », « En cours », « Validé », « Rejeté ». Le compte est prévenu par la messagerie.
 */
export const PATCH = route('admin/documents', ['admin'], async ({ db, corps, id }) => resultat(await modifierDocumentAdmin(db, id, corps?.modif ?? {})));
