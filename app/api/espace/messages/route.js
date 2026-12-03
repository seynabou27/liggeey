import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { donneesMessagerie } from '@/lib/serveur/messagerie.mjs';

/**
 * Conversations du compte connecté : GET /api/espace/messages → { ok, conversations }
 * - profil : sa conversation avec l’équipe LIGGEEY (liste vide s’il n’a encore rien écrit) ;
 * - admin : toutes les conversations non archivées.
 */
export const GET = route('espace/messages', ['chercheur', 'prestataire', 'entreprise', 'jeune', 'mentor', 'admin'], async ({ db, utilisateur }) =>
  reponse({ ok: true, ...(await donneesMessagerie(db, utilisateur)) }),
);
