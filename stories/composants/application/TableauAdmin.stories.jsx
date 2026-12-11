import { TableauDeBordAdmin, tableauAdminReel } from "../../../components/plateforme/LiggeeyPrototype";
import { AvecPlateforme } from "./_outils";

/* Tableau de bord de l’admin avec des chiffres de la base (vrai compte), sans la coquille.
   « Simulation de la soutenance » : réponse de /api/admin/statistiques le 11 décembre 2026, sur les données
   de soutenance/ajouter-simulation.sql (comptes fictifs). « Base vide » : premier jour de la plateforme. */
const SIMULATION = {
  utilisateurs: {
    total: 65,
    ceMois: 9,
    parProfil: {
      chercheur: 45,
      prestataire: 9,
      entreprise: 8,
      jeune: 0,
      mentor: 3
    }
  },
  offresActives: 11,
  candidatures: {
    total: 112,
    ceMois: 43
  },
  missionsEnCours: 4,
  evolution: [
    {
      mois: "juillet",
      annee: 2026,
      inscriptions: 0,
      candidatures: 0,
      offres: 0,
      revenus: 0
    },
    {
      mois: "août",
      annee: 2026,
      inscriptions: 6,
      candidatures: 2,
      offres: 1,
      revenus: 47500
    },
    {
      mois: "septembre",
      annee: 2026,
      inscriptions: 13,
      candidatures: 12,
      offres: 3,
      revenus: 133500
    },
    {
      mois: "octobre",
      annee: 2026,
      inscriptions: 17,
      candidatures: 39,
      offres: 5,
      revenus: 190000
    },
    {
      mois: "novembre",
      annee: 2026,
      inscriptions: 20,
      candidatures: 16,
      offres: 3,
      revenus: 205000
    },
    {
      mois: "décembre",
      annee: 2026,
      inscriptions: 9,
      candidatures: 43,
      offres: 9,
      revenus: 102500
    }
  ],
  comparaison: {
    inscriptions: 10,
    candidatures: 8,
    offres: 1,
    revenus: 104000,
    periode: "du 1er au 11 novembre"
  },
  revenus: {
    ceMois: 102500,
    parEspace: {
      chercheur: 85500,
      prestataire: 33000,
      entreprise: 560000
    }
  },
  dernieresCandidatures: [
    {
      id: "feed0000-0000-4000-a000-0000000000ab",
      nom: "Yacine Sarr",
      metier: "Comptable",
      offre: "Chargée de clientèle",
      entreprise: "Banque de la Petite-Côte",
      date: "10 décembre 2026",
      statut: "Nouveau"
    },
    {
      id: "feed0000-0000-4000-a000-0000000000b0",
      nom: "Babacar Fall",
      metier: "Assistante administrative",
      offre: "Assistante comptable",
      entreprise: "Siggil Capital",
      date: "10 décembre 2026",
      statut: "En cours"
    },
    {
      id: "feed0000-0000-4000-a000-00000000009f",
      nom: "Sokhna Diop",
      metier: "Chargée de clientèle",
      offre: "Technicien support informatique",
      entreprise: "Yoff Digital",
      date: "10 décembre 2026",
      statut: "Nouveau"
    },
    {
      id: "feed0000-0000-4000-a000-0000000000ae",
      nom: "Oumou Gueye",
      metier: "Développeur web",
      offre: "Chargée de clientèle",
      entreprise: "Banque de la Petite-Côte",
      date: "10 décembre 2026",
      statut: "En cours"
    },
    {
      id: "feed0000-0000-4000-a000-0000000000a7",
      nom: "Boubacar Dieng",
      metier: "Assistante administrative",
      offre: "Développeur full stack",
      entreprise: "Ndiambour Télécom",
      date: "10 décembre 2026",
      statut: "Nouveau"
    },
    {
      id: "feed0000-0000-4000-a000-0000000000aa",
      nom: "Ramatoulaye Diop",
      metier: "Caissière",
      offre: "Développeur full stack",
      entreprise: "Ndiambour Télécom",
      date: "10 décembre 2026",
      statut: "En cours"
    }
  ],
  offresDemandees: [
    {
      id: "feed0000-0000-4000-a000-000000000046",
      titre: "Logisticien",
      entreprise: "Sahel Logistique",
      ville: "Rufisque",
      contrat: "CDI",
      statut: "Clôturée",
      candidatures: 9
    },
    {
      id: "feed0000-0000-4000-a000-000000000045",
      titre: "Caissière",
      entreprise: "Teranga Distribution",
      ville: "Dakar",
      contrat: "CDD",
      statut: "Clôturée",
      candidatures: 8
    },
    {
      id: "feed0000-0000-4000-a000-00000000004b",
      titre: "Chargée de recrutement",
      entreprise: "Baobab Conseil",
      ville: "Dakar",
      contrat: "Stage",
      statut: "Clôturée",
      candidatures: 7
    },
    {
      id: "feed0000-0000-4000-a000-000000000048",
      titre: "Réceptionniste",
      entreprise: "Petite-Côte Hôtels",
      ville: "Mbour",
      contrat: "CDD",
      statut: "Clôturée",
      candidatures: 7
    },
    {
      id: "feed0000-0000-4000-a000-000000000047",
      titre: "Infirmière",
      entreprise: "Keur Santé",
      ville: "Dakar",
      contrat: "CDD",
      statut: "Expirée",
      candidatures: 7
    }
  ],
  activite: [
    {
      id: "c-feed0000-0000-4000-a000-0000000000ab",
      type: "candidature",
      titre: "Yacine Sarr",
      detail: "A postulé · Chargée de clientèle",
      le: "2026-12-10T17:54:00.000Z",
      date: "10 décembre 2026",
      heure: "17 h 54"
    },
    {
      id: "c-feed0000-0000-4000-a000-0000000000b0",
      type: "candidature",
      titre: "Babacar Fall",
      detail: "A postulé · Assistante comptable",
      le: "2026-12-10T17:18:00.000Z",
      date: "10 décembre 2026",
      heure: "17 h 18"
    },
    {
      id: "p-feed0000-0000-4000-a000-000000000112",
      type: "paiement",
      titre: "Yacine Sarr",
      detail: "Formule Essentiel · Wave",
      montant: 1500,
      le: "2026-12-10T16:09:00.000Z",
      date: "10 décembre 2026",
      heure: "16 h 09"
    },
    {
      id: "u-feed0000-0000-4000-a000-00000000002a",
      type: "inscription",
      titre: "Moussa Niang",
      detail: "Nouveau compte · Chercheur d’emploi",
      le: "2026-12-10T15:33:00.000Z",
      date: "10 décembre 2026",
      heure: "15 h 33"
    },
    {
      id: "p-feed0000-0000-4000-a000-000000000121",
      type: "paiement",
      titre: "Babacar Mendy",
      detail: "Formule Premium · Wave",
      montant: 3000,
      le: "2026-12-10T15:30:00.000Z",
      date: "10 décembre 2026",
      heure: "15 h 30"
    },
    {
      id: "u-feed0000-0000-4000-a000-000000000028",
      type: "inscription",
      titre: "Adja Gueye",
      detail: "Nouveau compte · Chercheur d’emploi",
      le: "2026-12-10T14:36:00.000Z",
      date: "10 décembre 2026",
      heure: "14 h 36"
    }
  ],
  vigilance: {
    documentsAVerifier: 0,
    signalementsOuverts: 1,
    suspendus: 0,
    mentorsAValider: 1
  }
};

const VIDE = {
  utilisateurs: { total: 0, ceMois: 0, parProfil: { chercheur: 0, prestataire: 0, entreprise: 0, jeune: 0, mentor: 0 } },
  offresActives: 0,
  candidatures: { total: 0, ceMois: 0 },
  missionsEnCours: 0,
  inscriptions: [],
  evolution: ["juillet", "août", "septembre", "octobre", "novembre", "décembre"].map((mois) => ({ mois, annee: 2026, inscriptions: 0, candidatures: 0, offres: 0, revenus: 0 })),
  comparaison: { inscriptions: 0, candidatures: 0, offres: 0, revenus: 0, periode: "du 1er au 11 novembre" },
  revenus: { ceMois: 0, parEspace: { chercheur: 0, prestataire: 0, entreprise: 0 } },
  dernieresCandidatures: [],
  offresDemandees: [],
  activite: [],
  vigilance: { documentsAVerifier: 0, signalementsOuverts: 0, suspendus: 0, mentorsAValider: 0 },
};

const rien = () => {};

/* Tâches « À faire » cohérentes avec la simulation (2 offres en vérification, 1 signalement ouvert, 1 mentor à valider). */
const TACHES_SIMULATION = [
  { label: "Vérifier 2 offres d’emploi avant publication", to: "offres", urgent: true },
  { label: "Traiter 1 signalement post-embauche", to: "suivi", urgent: true },
  { label: "Valider 1 mentor", to: "mentorat" },
];

export default {
  title: "Composants/Application/Tableau de bord de l’admin",
  component: TableauDeBordAdmin,
  parameters: { layout: "padded" },
  decorators: [(Story) => <AvecPlateforme espace="admin"><div className="bg-page p-2"><Story /></div></AvecPlateforme>],
};

export const Simulation = {
  name: "Simulation de la soutenance",
  render: () => <TableauDeBordAdmin t={tableauAdminReel(SIMULATION)} demo={false} onNavigate={rien} todos={TACHES_SIMULATION} />,
};

export const BaseVide = {
  name: "Base vide",
  render: () => <TableauDeBordAdmin t={tableauAdminReel(VIDE)} demo={false} onNavigate={rien} todos={[]} />,
};
