/* Appels à l’API (app/api/…) depuis le prototype : annuaire et listes de l’admin, offres et candidatures.
   Chaque fonction renvoie { ok, …, erreur? } et ne lève jamais d’exception :
   une coupure réseau (fréquente en 4G) donne un message lisible. */

const HORS_LIGNE = 'Connexion au serveur impossible. Vérifiez votre connexion Internet, puis réessayez.';

async function appeler(chemin, { method = 'GET', corps } = {}) {
  try {
    const r = await fetch(chemin, {
      method,
      headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
      body: corps === undefined ? undefined : JSON.stringify(corps),
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const donnees = await r.json().catch(() => ({}));
    return { ok: r.ok && donnees.ok !== false, ...donnees };
  } catch {
    return { ok: false, erreur: HORS_LIGNE };
  }
}

const element = (ressource, id) => `/api/admin/${ressource}/${encodeURIComponent(id)}`;

/* ---------- Listes de l’admin (AdminEntityModule) ----------
   ressource : « utilisateurs » (avec profil), « offres » ou « candidatures ». */

/** → { ok, lignes } */
export const apiListeAdmin = ({ ressource, profil }) =>
  appeler(`/api/admin/${ressource}${profil ? `?profil=${encodeURIComponent(profil)}` : ''}`);

/** → { ok, ligne } */
export const apiModifierAdmin = ({ ressource }, id, modif) => appeler(element(ressource, id), { method: 'PATCH', corps: { modif } });

/** → { ok } */
export const apiSupprimerAdmin = ({ ressource }, id) => appeler(element(ressource, id), { method: 'DELETE' });

/** Décision de l’admin sur une offre à vérifier : statut « Active » ou « Refusée » (avec motif). → { ok, offre } */
export const apiDeciderOffre = (id, statut, motif) => appeler(element('offres', id), { method: 'PATCH', corps: { modif: { statut, motif } } });

/* ---------- Espaces ---------- */

/** Offres et candidatures de l’espace connecté (chercheur, entreprise, admin). */
export const apiEspaceOffres = () => appeler('/api/espace/offres');

/** Chercheur : postuler. → { ok, candidature } */
export const apiPostuler = (offreId) => appeler('/api/candidatures', { method: 'POST', corps: { offreId } });

/** Entreprise : publier une offre (envoyée en vérification). → { ok, offre } */
export const apiCreerOffre = (offre) => appeler('/api/offres', { method: 'POST', corps: { offre } });

/** Entreprise : modifier, sponsoriser, mettre en pause ou clôturer une offre. → { ok, offre } */
export const apiModifierOffre = (id, modif) => appeler(`/api/offres/${encodeURIComponent(id)}`, { method: 'PATCH', corps: { modif } });

/** Entreprise : statut d’une candidature reçue. → { ok, candidature } */
export const apiStatutCandidature = (id, statut) => appeler(`/api/candidatures/${encodeURIComponent(id)}`, { method: 'PATCH', corps: { statut } });
