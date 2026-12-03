import { route, resultat } from '@/lib/serveur/route';
import { modifierRecrue } from '@/lib/serveur/suivi.mjs';

/** Recrue (entreprise) : PATCH { evaluation: { jalon, competences, integration, ponctualite, commentaire } } ou { statut: « Confirmé » } → { ok, recrues }. */
export const PATCH = route('suivi/recrues', ['entreprise'], async ({ db, utilisateur, corps, id }) => resultat(await modifierRecrue(db, utilisateur, id, corps ?? {})));
