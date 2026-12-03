import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { donneesSuivi } from '@/lib/serveur/suivi.mjs';

/**
 * Suivi post-embauche du compte connecté : GET →
 * chercheur { ok, embauche, suivi: { reponses, objectifs }, signalements } ; entreprise { ok, recrues } ; admin { ok, placements, signalements }.
 */
export const GET = route('espace/suivi', ['chercheur', 'entreprise', 'admin'], async ({ db, utilisateur }) => reponse({ ok: true, ...(await donneesSuivi(db, utilisateur)) }));
