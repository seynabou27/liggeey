import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { lireProfil, modifierProfil, PROFILS_AVEC_PROFIL } from '@/lib/serveur/profils.mjs';

/**
 * Profil du compte connecté (chercheur, prestataire, entreprise) :
 * - GET /api/espace/profil → { ok, profil, verification, cv? } ;
 * - PATCH /api/espace/profil, corps { modif } → { ok, profil }.
 */
export const GET = route('espace/profil', PROFILS_AVEC_PROFIL, async ({ db, utilisateur }) => reponse({ ok: true, ...(await lireProfil(db, utilisateur)) }));

export const PATCH = route('espace/profil', PROFILS_AVEC_PROFIL, async ({ db, utilisateur, corps }) =>
  resultat(await modifierProfil(db, utilisateur, corps?.modif), 'profil'),
);
