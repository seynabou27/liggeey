import { route, resultat } from '@/lib/serveur/route';
import { repondreMission } from '@/lib/serveur/prestations.mjs';

/**
 * Réponse du prestataire : PATCH /api/missions/{id}, corps { statut } (« Acceptée », « Refusée », « En cours », « Terminée »)
 * ou { contreOffre } (montant). L’entreprise est prévenue par la messagerie. → { ok, mission }
 */
export const PATCH = route('missions', ['prestataire'], async ({ db, utilisateur, corps, id }) => resultat(await repondreMission(db, utilisateur, id, corps), 'mission'));
