import { route, resultat } from '@/lib/serveur/route';
import { ajouterNote } from '@/lib/serveur/cap.mjs';

/** Compte rendu du mentor : POST /api/cap/notes, corps { mentoreId, note } → { ok, note: { date, note } } */
export const POST = route('cap/notes', ['mentor'], async ({ db, utilisateur, corps }) => resultat(await ajouterNote(db, utilisateur, corps ?? {}), 'note'));
