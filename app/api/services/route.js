import { route, resultat } from '@/lib/serveur/route';
import { creerService } from '@/lib/serveur/prestations.mjs';

/** Nouveau service (prestataire) : POST /api/services, corps { service } → { ok, service } */
export const POST = route('services', ['prestataire'], async ({ db, utilisateur, corps }) => resultat(await creerService(db, utilisateur, corps?.service), 'service'));
