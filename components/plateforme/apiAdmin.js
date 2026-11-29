/* Appels à l’API de l’admin (app/api/admin/…), depuis le prototype.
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

/** Fiches d’un profil : chercheur, prestataire, entreprise ou mentor. → { ok, lignes } */
export const apiAnnuaire = (profil) => appeler(`/api/admin/utilisateurs?profil=${encodeURIComponent(profil)}`);

/** Modifie une fiche (statut, etc.). → { ok, ligne } */
export const apiModifierFiche = (id, modif) => appeler(`/api/admin/utilisateurs/${encodeURIComponent(id)}`, { method: 'PATCH', corps: { modif } });

/** Supprime un compte de l’annuaire. → { ok } */
export const apiSupprimerCompte = (id) => appeler(`/api/admin/utilisateurs/${encodeURIComponent(id)}`, { method: 'DELETE' });
