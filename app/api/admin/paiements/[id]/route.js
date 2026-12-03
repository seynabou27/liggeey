import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { rembourser, relancer } from '@/lib/serveur/abonnements.mjs';

/** Transaction (admin) : PATCH { modif: { statut: « Remboursé » } } → { ok, transaction }, ou { relancer: true } → { ok, envoye }. */
export const PATCH = route('admin/paiements', ['admin'], async ({ db, corps, id }) => {
  if (corps?.relancer) return resultat(await relancer(db, { paiementId: id }));
  if (corps?.modif?.statut !== 'Remboursé') return reponse({ ok: false, erreur: 'Statut inconnu.' }, 400);
  return resultat(await rembourser(db, id));
});
