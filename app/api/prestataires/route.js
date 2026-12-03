import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { rechercherPrestataires } from '@/lib/serveur/prestations.mjs';

/** « Trouver un prestataire » (entreprise) : GET /api/prestataires → { ok, prestataires } */
export const GET = route('prestataires', ['entreprise'], async ({ db, utilisateur }) => reponse({ ok: true, prestataires: await rechercherPrestataires(db, utilisateur) }));
