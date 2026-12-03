/* Formules d’abonnement et droits, partagés par le navigateur (prototype) et le serveur.

   Tarifs de CLAUDE.md : Essentiel 1 500 FCFA et Premium 3 000 FCFA par mois (chercheur et prestataire),
   formule unique Entreprise à 40 000 FCFA par mois. Paiement mensuel par Wave ou Orange Money.
   L’admin peut changer les prix et les quotas (écran « Abonnements », onglet « Formules et tarifs ») :
   la version enregistrée est dans la table parametres (clé « formules »).

   Sans abonnement payé et en cours (pilote, décision du 30 novembre 2026) :
   - chercheur et prestataire ont l’Essentiel, offert ;
   - une entreprise est « sans formule » : 1 offre par mois, coordonnées et CV des candidats masqués,
     pas de sponsoring ni de mission proposée aux prestataires. */

/** Quota sans limite. Transmis en JSON comme null (voir formulesVersJson). */
export const ILLIMITE = Infinity;

export const FORMULES_PAR_DEFAUT = {
  chercheur: [
    { id: "essentiel", nom: "Essentiel", prixMensuel: 1500, description: "Les fonctionnalités essentielles pour démarrer votre recherche.", limits: { candidatures: 5 }, features: {}, avantages: ["Profil complet et badge « Profil vérifié »", "Offres vérifiées", "5 candidatures par mois", "Suivi des candidatures", "Formations gratuites avec certificat"] },
    { id: "premium", nom: "Premium", prixMensuel: 3000, recommande: true, description: "Pour aller plus loin : fonctionnalités avancées, mentorat, certaines formations.", limits: { candidatures: ILLIMITE }, features: { formationsPremium: true, mentorat: true, miseEnAvant: true }, avantages: ["Tout le Pack Essentiel", "Candidatures illimitées", "Profil mis en avant auprès des recruteurs", "Sessions de mentorat collectives", "Formations premium incluses", "Voir qui a consulté votre profil"] },
  ],
  prestataire: [
    { id: "essentiel", nom: "Essentiel", prixMensuel: 1500, description: "Les fonctionnalités essentielles pour proposer vos services.", limits: { services: 10 }, features: {}, avantages: ["Profil complet et badge « Profil vérifié »", "Jusqu’à 10 services publiés", "Formations gratuites avec certificat", "Guide de formalisation en ligne"] },
    { id: "premium", nom: "Premium", prixMensuel: 3000, recommande: true, description: "Pour aller plus loin : fonctionnalités avancées, mentorat, certaines formations.", limits: { services: ILLIMITE }, features: { formationsPremium: true, mentorat: true, contreOffre: true, badgePro: true, accompagnementRegularisation: true }, avantages: ["Tout le Pack Essentiel", "Services illimités", "Profil prioritaire et badge Premium", "Contre-propositions de tarif aux clients", "Sessions de mentorat collectives", "Formations premium incluses"] },
  ],
  entreprise: [
    { id: "premium", nom: "Entreprise", prixMensuel: 40000, description: "Publication d’offres, sélection et short-list des profils par LIGGEEY.", limits: { offres: ILLIMITE }, features: { coordonnees: true, contactPrestataires: true, sponsoring: true }, avantages: ["Offres illimitées", "Sélection et short-list des profils par LIGGEEY", "Coordonnées et CV des candidats", "Contact direct et missions aux prestataires", "Offres sponsorisées en tête de liste"] },
  ],
};

/** Entreprise sans abonnement en cours (comme la colonne « Essentiel » du tableau du profil entreprise). */
export const FORMULE_SANS = { id: "sans", nom: "Sans formule", prixMensuel: 0, description: "", limits: { offres: 1 }, features: {}, avantages: [] };

export const ESPACES_ABONNEMENT = Object.keys(FORMULES_PAR_DEFAUT);

/** Moyens de paiement (identifiant, nom affiché, nom chez l’agrégateur PayTech). */
export const MOYENS_PAIEMENT = [
  { id: "wave", nom: "Wave", paytech: "Wave" },
  { id: "om", nom: "Orange Money", paytech: "Orange Money" },
];

/** Numéro mobile sénégalais (Wave, Orange Money) : 9 chiffres commençant par 70, 75, 76, 77 ou 78. → « 771234567 » ou null */
export function numeroMobile(saisie) {
  const chiffres = String(saisie ?? "").replace(/\D/g, "").replace(/^221/, "");
  return /^7[05678]\d{7}$/.test(chiffres) ? chiffres : null;
}

/* ---------- Transport JSON (Infinity n’existe pas en JSON) ---------- */

const versJson = (v) => (v === ILLIMITE ? null : v);
const depuisJson = (v) => (v === null ? ILLIMITE : v);
const mapLimites = (formules, f) =>
  Object.fromEntries(Object.entries(formules).map(([esp, liste]) => [esp, liste.map((p) => ({ ...p, limits: Object.fromEntries(Object.entries(p.limits ?? {}).map(([k, v]) => [k, f(v)])) }))]));

export const formulesVersJson = (formules) => mapLimites(formules, versJson);
export const formulesDepuisJson = (formules) => mapLimites(formules, depuisJson);

/* ---------- Droits ---------- */

/** Formule de base d’un espace, sans abonnement en cours : Essentiel, ou « sans formule » pour une entreprise. */
export function formuleDeBase(formules, espace) {
  if (espace === "entreprise") return FORMULE_SANS;
  return (formules[espace] ?? [])[0] ?? null;
}

/**
 * Formule appliquée : celle de l’abonnement s’il est actif (statut « Actif » et payé jusqu’à aujourd’hui inclus),
 * sinon la formule de base. abonnement : { formule, statut, prochain (ISO ou null), demo }.
 * Les abonnements de démonstration (demo) gardent leur statut, sans échéance.
 */
export function formuleAppliquee(formules, espace, abonnement, aujourdhuiIso) {
  const liste = formules[espace] ?? [];
  const actif = abonnement && abonnement.statut === "Actif" && (abonnement.demo || !abonnement.prochain || abonnement.prochain >= aujourdhuiIso);
  return (actif && liste.find((p) => p.id === abonnement.formule)) || formuleDeBase(formules, espace);
}
