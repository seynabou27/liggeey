import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { changerPhoto, PROFILS_AVEC_PHOTO } from '@/lib/serveur/profils.mjs';

/**
 * Photo de profil de la personne connectée (chercheur, prestataire, mentor).
 * La photo est d’abord envoyée par POST /api/fichiers (type « photo »), puis choisie ici.
 * PATCH { photo: '/api/fichiers/…' | null } → { ok, photo }
 */
export const PATCH = route('compte/photo', PROFILS_AVEC_PHOTO, async ({ db, utilisateur, corps }) => {
  const r = await changerPhoto(db, utilisateur, corps?.photo ?? null);
  if (r.erreur) return reponse({ ok: false, erreur: r.erreur }, r.status);
  return reponse({ ok: true, photo: r.photo });
});
