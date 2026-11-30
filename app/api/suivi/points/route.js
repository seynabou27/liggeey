import { route, resultat } from '@/lib/serveur/route';
import { repondrePoint } from '@/lib/serveur/suivi.mjs';

/** Point de suivi de la recrue : POST { jalon, humeur, reponses, commentaire } → données du suivi, plus alerte (référente prévenue). */
export const POST = route('suivi/points', ['chercheur'], async ({ db, utilisateur, corps }) => resultat(await repondrePoint(db, utilisateur, corps ?? {})));
