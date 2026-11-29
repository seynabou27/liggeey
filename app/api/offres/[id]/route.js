import { route, resultat } from '@/lib/serveur/route';
import { modifierOffreEntreprise } from '@/lib/serveur/offres.mjs';

/**
 * Modifier une de ses offres (entreprise) : PATCH /api/offres/{id}, corps { modif: { …champs, sponsorisee, statut } }
 * Statuts permis : « Clôturée », « En pause », et « Active » pour reprendre une offre en pause.
 * Réponses : 200 { ok, offre } ; 400 ; 403 ; 404.
 */
export const PATCH = route('offres', ['entreprise'], async ({ db, utilisateur, corps, id }) =>
  resultat(await modifierOffreEntreprise(db, utilisateur, id, corps?.modif), 'offre'),
);
