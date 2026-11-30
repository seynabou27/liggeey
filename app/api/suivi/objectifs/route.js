import { route, resultat } from '@/lib/serveur/route';
import { cocherObjectif } from '@/lib/serveur/suivi.mjs';

/** Objectif d’intégration : PATCH { objectif, fait } → données du suivi. */
export const PATCH = route('suivi/objectifs', ['chercheur'], async ({ db, utilisateur, corps }) => resultat(await cocherObjectif(db, utilisateur, corps ?? {})));
