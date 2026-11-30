import { route, resultat } from '@/lib/serveur/route';
import { envoyerParProfil, marquerLuParProfil } from '@/lib/serveur/messagerie.mjs';

const PROFILS = ['chercheur', 'prestataire', 'entreprise', 'jeune', 'mentor'];

/**
 * Message à l’équipe LIGGEEY : POST /api/messages, corps { texte } → { ok, conversation }
 * Réponses : 400 message vide ou trop long ; 429 trop de messages en peu de temps.
 */
export const POST = route('messages', PROFILS, async ({ db, utilisateur, corps }) =>
  resultat(await envoyerParProfil(db, utilisateur, corps?.texte), 'conversation'),
);

/** Messages de l’équipe lus : PATCH /api/messages, corps { lu: true } → { ok } */
export const PATCH = route('messages', PROFILS, async ({ db, utilisateur }) => resultat(await marquerLuParProfil(db, utilisateur)));
