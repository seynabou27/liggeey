import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { formationsPourEspace } from '@/lib/serveur/formations.mjs';

/**
 * Formations (chercheur, prestataire) et ateliers (Cap Métier) proposés à l’espace connecté.
 * GET → { ok, formations } : sessions publiées à venir, plus celles où la personne est inscrite.
 */
export const GET = route('formations', ['chercheur', 'prestataire', 'jeune'], async ({ db, utilisateur }) =>
  reponse({ ok: true, formations: await formationsPourEspace(db, utilisateur) }),
);
