/* Données de test : régularisation des prestataires, reprises telles quelles du prototype.

   - REGUL_STEPS_INITIAL : les étapes de Mamadou Ndiaye (personnage prestataire), pièce d’identité déjà validée ;
   - REGUL_DEMANDES_AUTRES : justificatifs d’autres prestataires (sans compte) à vérifier par l’admin.
   ETAPES_REGULARISATION : les mêmes étapes, vierges, pour tout prestataire (la pièce d’identité reste à envoyer).
   Avec le serveur, construireRegularisationTest() les range dans la table regularisations. */

import { PERSONNAGES } from './comptes.mjs';

export const REGUL_STEPS_INITIAL = [
  { id: "identite", titre: "Pièce d’identité", obligatoire: true, statut: "Validé", description: "Carte nationale d’identité CEDEAO ou passeport en cours de validité.", ou: "Déjà fournie lors de votre inscription.", document: "CNI_Mamadou_Ndiaye.pdf" },
  { id: "ninea", titre: "Numéro NINEA", obligatoire: true, statut: "À compléter", champ: "Numéro NINEA", valeur: "", description: "Identifiant unique de votre activité auprès de l’administration fiscale.", ou: "Centre des services fiscaux de votre zone ou guichet unique de l’APIX." },
  { id: "immatriculation", titre: "Immatriculation de l’activité", obligatoire: true, statut: "À compléter", champ: "Numéro d’immatriculation", valeur: "", description: "Inscription au Registre des métiers pour les artisans, ou au RCCM pour une activité commerciale.", ou: "Chambre de métiers de votre région, ou greffe du tribunal de commerce." },
  { id: "fiscal", titre: "Régime fiscal", obligatoire: true, statut: "À compléter", choix: ["Contribution globale unique (CGU)", "Régime du réel", "Je ne sais pas encore"], valeur: "", description: "Le régime d’imposition qui s’applique à votre activité, selon votre chiffre d’affaires.", ou: "Centre des services fiscaux ou conseiller LIGGEEY." },
  { id: "social", titre: "Protection sociale", obligatoire: false, statut: "À compléter", description: "Affiliation à une caisse de retraite ou à une mutuelle de santé pour vous protéger, vous et votre famille.", ou: "IPRES, Caisse de sécurité sociale ou mutuelle de santé de votre commune." },
  { id: "assurance", titre: "Assurance responsabilité civile professionnelle", obligatoire: false, statut: "À compléter", description: "Couvre les dommages causés chez vos clients pendant une intervention.", ou: "Compagnies d’assurance agréées au Sénégal." },
];

export const REGUL_DEMANDES_AUTRES = [
  { id: "rd1", prestataire: "Fatou Cissé", metier: "Couturière", etape: "Numéro NINEA", document: "ninea_fatou_cisse.pdf", valeur: "008 765 432", date: "11 octobre 2026", statut: "En vérification" },
  { id: "rd2", prestataire: "Babacar Gueye", metier: "Peintre", etape: "Immatriculation de l’activité", document: "carte_artisan_bgueye.jpg", valeur: "RM-DKR-2026-0412", date: "10 octobre 2026", statut: "En vérification" },
  { id: "rd3", prestataire: "Khady Ndiaye", metier: "Esthéticienne", etape: "Régime fiscal", document: "—", valeur: "Contribution globale unique (CGU)", date: "8 octobre 2026", statut: "En vérification" },
];

/** Étapes vierges : la définition de chaque étape, sans l’avancement du personnage. */
export const ETAPES_REGULARISATION = REGUL_STEPS_INITIAL.map(({ statut, document, valeur, ...etape }) => ({
  ...etape,
  statut: "À compléter",
  ...(etape.champ || etape.choix ? { valeur: "" } : {}),
  ...(etape.id === "identite" ? { ou: "Une photo nette de votre carte nationale d’identité ou de votre passeport, recto et verso." } : {}),
}));

/** Lignes de la table regularisations : l’avancement de Mamadou Ndiaye, puis les demandes des autres prestataires. */
export function construireRegularisationTest() {
  const mamadou = PERSONNAGES.find((p) => p.profil === "prestataire");
  const vierges = new Map(ETAPES_REGULARISATION.map((e) => [e.id, e]));
  const lignes = [
    ...REGUL_STEPS_INITIAL.filter((e) => e.statut !== "À compléter").map((e) => ({
      prestataireEmail: mamadou.email,
      prestataireNom: mamadou.nom,
      metier: "Électricien bâtiment",
      etape: e.id,
      statut: e.statut,
      valeur: e.valeur ?? "",
      documentNom: e.document ?? null,
      envoyeLe: e.envoyeLe ?? null,
      soumis: false, // fournie à l’inscription : n’apparaît pas dans la liste de l’admin
      donnees: e.ou !== vierges.get(e.id)?.ou ? { ou: e.ou } : {},
    })),
    ...REGUL_DEMANDES_AUTRES.map((d) => ({
      prestataireEmail: null,
      prestataireNom: d.prestataire,
      metier: d.metier,
      etape: REGUL_STEPS_INITIAL.find((e) => e.titre === d.etape)?.id ?? d.etape,
      statut: d.statut,
      valeur: d.valeur,
      documentNom: d.document,
      envoyeLe: d.date,
      soumis: true,
      donnees: {},
    })),
  ];
  return lignes.map((l, i) => ({ ...l, ordre: i + 1 }));
}
