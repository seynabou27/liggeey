import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { etatPaiement } from '@/lib/serveur/abonnements.mjs';

const REF = /^LIG-\d{2}-\d{2}-\d{4,6}$/;

/** État d’un paiement du compte : GET → { ok, paiement: { ref, statut, offre, montant, moyen, telephone, prochain? } }. */
export const GET = route('paiements', ['chercheur', 'prestataire', 'entreprise'], async ({ db, utilisateur, requete }) => {
  const ref = decodeURIComponent(new URL(requete.url).pathname.split('/').pop() ?? '');
  if (!REF.test(ref)) return reponse({ ok: false, erreur: 'Paiement introuvable.' }, 404);
  return resultat(await etatPaiement(db, utilisateur, ref));
});
