/* Règles des offres et des candidatures, partagées par le navigateur, le serveur et les données de test. */

/** Statuts d’une candidature, vus par l’entreprise. */
export const STATUTS_CANDIDATURE = ['Nouveau', 'En cours', 'Retenu', 'Rejeté'];

/** Statuts d’une offre. « Active » = visible des candidats. */
export const STATUTS_OFFRE = ['En vérification', 'Active', 'Refusée', 'En pause', 'Clôturée', 'Expirée', 'Suspendue', 'Archivée'];

/** Statut vu par l’entreprise → étape (1 à 4) et libellé vus par le candidat. */
export function suiviCandidat(statut) {
  if (statut === 'En cours') return { etape: 2, statutCandidat: 'Vue par le recruteur' };
  if (statut === 'Retenu') return { etape: 4, statutCandidat: 'Candidature retenue' };
  if (statut === 'Rejeté') return { etape: 4, statutCandidat: 'Réponse négative' };
  return { etape: 1, statutCandidat: 'Candidature reçue' };
}
