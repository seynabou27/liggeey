import { route, resultat, UUID } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { proposerMission } from '@/lib/serveur/prestations.mjs';

/**
 * Proposer une mission (entreprise) : POST /api/missions, corps { prestataireId, mission: { titre, description, lieu, dateSouhaitee?, budget } }
 * Le prestataire est prévenu par la messagerie. Réponses : 200 { ok, mission } ; 400 ; 404 prestataire indisponible ; 429.
 */
export const POST = route('missions', ['entreprise'], async ({ db, utilisateur, corps }) => {
  if (!UUID.test(corps?.prestataireId ?? '')) return reponse({ ok: false, erreur: 'Ce prestataire n’est plus disponible.' }, 404);
  return resultat(await proposerMission(db, utilisateur, corps.prestataireId, corps.mission), 'mission');
});
