import 'server-only';
import { obtenirDb } from './db.mjs';
import { utilisateurConnecte } from './session';
import { reponse, refuserSiAutreOrigine, lireJson } from './http';

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Enveloppe commune des routes de l’API :
 * - modification (POST, PATCH, DELETE) : même origine et JSON obligatoires ;
 * - compte connecté (un compte suspendu n’a plus de session), avec un des profils autorisés ;
 * - identifiant d’URL vérifié (UUID) ;
 * - erreurs inattendues journalisées sous l’étiquette donnée, message neutre pour l’utilisateur.
 * Le gestionnaire reçoit { db, utilisateur, corps, id, requete } et renvoie une réponse.
 * Option { formulaire: true } : corps envoyé en multipart/form-data (fichiers), lu par le gestionnaire (requete.formData()).
 */
export function route(etiquette, profils, gestionnaire, { formulaire = false } = {}) {
  return async (requete, contexte) => {
    try {
      if (requete.method !== 'GET') {
        const refus = refuserSiAutreOrigine(requete, { multipart: formulaire });
        if (refus) return refus;
      }
      const utilisateur = await utilisateurConnecte();
      if (!utilisateur) return reponse({ ok: false, erreur: 'Connectez-vous pour continuer.' }, 401);
      if (!profils.includes(utilisateur.profil)) return reponse({ ok: false, erreur: 'Action non autorisée pour ce compte.' }, 403);
      const params = contexte?.params ? await contexte.params : {};
      if (params.id !== undefined && !UUID.test(params.id)) return reponse({ ok: false, erreur: 'Introuvable.' }, 404);
      const corps = !formulaire && ['POST', 'PATCH'].includes(requete.method) ? await lireJson(requete) : null;
      const db = await obtenirDb();
      return await gestionnaire({ db, utilisateur, corps, id: params.id, requete });
    } catch (e) {
      console.error(`[${etiquette}]`, e);
      return reponse({ ok: false, erreur: 'Action impossible pour le moment. Réessayez dans quelques minutes.' }, 500);
    }
  };
}

/** Résultat d’une fonction métier ({ erreur, status } ou données) → réponse JSON. */
export function resultat(r, cle) {
  // raison : fonctionnalité ou quota réservé à une formule supérieure (le navigateur propose de changer de formule).
  if (r?.erreur) return reponse({ ok: false, erreur: r.erreur, ...(r.raison ? { raison: r.raison } : {}) }, r.status ?? 400);
  return reponse({ ok: true, ...(cle ? { [cle]: r[cle] } : r) });
}
