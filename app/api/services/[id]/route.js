import { route, resultat } from '@/lib/serveur/route';
import { modifierService, archiverService } from '@/lib/serveur/prestations.mjs';

/**
 * Service du prestataire connecté :
 * - PATCH /api/services/{id}, corps { modif } : contenu ou disponibilité → { ok, service } ;
 * - DELETE /api/services/{id} : archive le service → { ok }.
 */
export const PATCH = route('services', ['prestataire'], async ({ db, utilisateur, corps, id }) => resultat(await modifierService(db, utilisateur, id, corps?.modif), 'service'));

export const DELETE = route('services', ['prestataire'], async ({ db, utilisateur, id }) => resultat(await archiverService(db, utilisateur, id)));
