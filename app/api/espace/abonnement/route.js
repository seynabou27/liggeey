import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { donneesAbonnement, resilier } from '@/lib/serveur/abonnements.mjs';

const PROFILS = ['chercheur', 'prestataire', 'entreprise'];

/**
 * Formule du compte connecté :
 * - GET → { ok, formules, abonnement: { planId, cycle, moyen, depuis, prochain }, usage, transactions } ;
 * - PATCH { resilier: true } : retour à la formule de base → même réponse.
 */
export const GET = route('espace/abonnement', PROFILS, async ({ db, utilisateur }) => reponse({ ok: true, ...(await donneesAbonnement(db, utilisateur)) }));

export const PATCH = route('espace/abonnement', PROFILS, async ({ db, utilisateur, corps }) => {
  if (corps?.resilier !== true) return reponse({ ok: false, erreur: 'Requête invalide.' }, 400);
  return resultat(await resilier(db, utilisateur));
});
