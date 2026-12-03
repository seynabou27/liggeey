/* Suivi post-embauche : règles partagées par le navigateur (prototype) et le serveur.
   90 jours, jalons J+7, J+30, J+60 et J+90 (fin de la période d’essai), comme la page Entreprises. */

export const JALONS = [
  { id: "j7", jour: 7, label: "Point de la première semaine" },
  { id: "j30", jour: 30, label: "Bilan du premier mois" },
  { id: "j60", jour: 60, label: "Point à mi-parcours" },
  { id: "j90", jour: 90, label: "Fin de la période d’essai" },
];
export const DUREE_ESSAI = 90;

export const OBJECTIFS_INTEGRATION = [
  { id: "o1", label: "Signer le contrat et remettre les documents administratifs" },
  { id: "o2", label: "Suivre la formation d’accueil sur les outils clients" },
  { id: "o3", label: "Traiter ses premiers dossiers en autonomie" },
  { id: "o4", label: "Faire un point objectifs avec son manager" },
  { id: "o5", label: "Valider la période d’essai" },
];

export const CHECKIN_QUESTIONS = [
  { id: "missions", label: "Vos missions correspondent-elles à l’offre ?" },
  { id: "formation", label: "Avez-vous été formé(e) ou accompagné(e) à votre arrivée ?" },
  { id: "salaire", label: "Votre salaire est-il versé à temps ?" },
  { id: "integration", label: "Vous sentez-vous bien intégré(e) dans l’équipe ?" },
];
export const REPONSES_CHECKIN = ["Oui", "En partie", "Non"];
export const HUMEURS = ["Très difficile", "Difficile", "Correct", "Bien", "Très bien"];

/** Difficultés signalées par la recrue, et par l’employeur. */
export const TYPES_SIGNALEMENT = ["Retard ou absence de salaire", "Missions différentes de l’offre", "Conditions de travail", "Conflit avec la hiérarchie ou l’équipe", "Contrat non remis", "Autre"];
export const TYPES_SIGNALEMENT_ENTREPRISE = ["Absences répétées", "Compétences insuffisantes", "Comportement", "Départ annoncé", "Autre"];

export const STATUTS_EMBAUCHE = ["En période d’essai", "À risque", "Confirmé"];

/** Date du jalon : « 2026-09-01 » + 7 jours. */
export function dateJalonIso(debutIso, jours) {
  const d = new Date(`${debutIso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
}

/** Alerte pour la référente : ressenti difficile, ou une réponse « Non ». */
export const pointEnAlerte = (point) => point.humeur <= 2 || Object.values(point.reponses ?? {}).includes("Non");
