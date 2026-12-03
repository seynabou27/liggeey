import { route, resultat } from '@/lib/serveur/route';
import { creerPaiement } from '@/lib/serveur/abonnements.mjs';

/**
 * Payer une formule : POST { formule, moyen (« wave » | « om »), telephone } → { ok, paiement, redirection? }.
 * redirection : page de paiement PayTech ; sans elle (simulation), suivre l’état par GET /api/paiements/{ref}.
 */
export const POST = route('paiements', ['chercheur', 'prestataire', 'entreprise'], async ({ db, utilisateur, corps, requete }) =>
  resultat(await creerPaiement(db, utilisateur, corps ?? {}, { origine: requete.headers.get('origin') })),
);
