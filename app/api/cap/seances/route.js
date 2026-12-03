import { route, resultat } from '@/lib/serveur/route';
import { creerSeance } from '@/lib/serveur/cap.mjs';

/**
 * Séance de mentorat : POST /api/cap/seances, corps { mentoreId?, date (AAAA-MM-JJ), heure, format, message? }
 * Le jeune la demande à son mentor ; le mentor la programme pour un de ses mentorés. L’autre partie est prévenue.
 * Avec un mineur : en groupe ou au bureau de Dakar seulement. → { ok, seance }
 */
export const POST = route('cap/seances', ['jeune', 'mentor'], async ({ db, utilisateur, corps }) => resultat(await creerSeance(db, utilisateur, corps ?? {}), 'seance'));
