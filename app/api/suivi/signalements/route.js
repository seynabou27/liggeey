import { route, resultat } from '@/lib/serveur/route';
import { signaler } from '@/lib/serveur/suivi.mjs';

/** Signaler une difficulté : POST { type, description } (recrue) ou { embaucheId, type, description } (entreprise) → données du suivi. */
export const POST = route('suivi/signalements', ['chercheur', 'entreprise'], async ({ db, utilisateur, corps }) => resultat(await signaler(db, utilisateur, corps ?? {})));
