import { route, resultat } from '@/lib/serveur/route';
import { inscrire, desinscrire } from '@/lib/serveur/formations.mjs';

/**
 * Inscription à une session : POST → { ok, formation } ; DELETE → { ok, formation }.
 * Refus : 404 session indisponible, 409 passée ou complète, 403 { raison } réservée à la formule Premium.
 */
export const POST = route('formations/inscription', ['chercheur', 'prestataire', 'jeune'], async ({ db, utilisateur, id }) =>
  resultat(await inscrire(db, utilisateur, id), 'formation'),
);

export const DELETE = route('formations/inscription', ['chercheur', 'prestataire', 'jeune'], async ({ db, utilisateur, id }) =>
  resultat(await desinscrire(db, utilisateur, id), 'formation'),
);
