import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { mentorsReels } from '@/lib/serveur/cap.mjs';

/**
 * Mentors proposés aux chercheurs d’emploi et aux prestataires : comptes mentor validés par l’admin.
 * GET → { ok, mentors }
 */
export const GET = route('mentors', ['chercheur', 'prestataire'], async ({ db }) => reponse({ ok: true, mentors: await mentorsReels(db) }));
