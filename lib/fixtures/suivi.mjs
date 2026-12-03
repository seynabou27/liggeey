/* Suivi post-embauche de démonstration, repris du prototype (section 10).
   Les écrans les importent tels quels (Storybook) ; npm run db:amorcer les recrée dans la base
   (tables embauches et signalements) avec construireSuiviTest().
   Dates : comptées depuis la date de démo (14 octobre 2026, DEMO_TODAY du prototype), qui reste fixe pour ces données. */

import { PERSONNAGES } from "./comptes.mjs";

/** Date de démo du prototype (DEMO_TODAY). */
export const DEMO_AUJOURDHUI = "2026-10-14";

/** Date ISO, n jours après (ou avant, si n < 0) la date de démo. */
export function isoDepuis(n) {
  const d = new Date(`${DEMO_AUJOURDHUI}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const EMBAUCHE_CHERCHEUR = {
  poste: "Chargée de clientèle",
  entreprise: "Ndiambour Télécom",
  ville: "Dakar",
  contrat: "CDI",
  dateIso: isoDepuis(-43),
  manager: "Ndèye Fall, responsable du service client",
  referent: { nom: "Khadija Sy", role: "Conseillère insertion LIGGEEY", telephone: "+221 77 500 12 34" },
};
export const SUIVI_CHERCHEUR_INITIAL = {
  reponses: {
    j7: { humeur: 4, reponses: { missions: "Oui", formation: "Oui", salaire: "Oui", integration: "Oui" }, commentaire: "Très bon accueil de l’équipe. Beaucoup à apprendre sur les outils internes." },
  },
  objectifs: { o1: true, o2: true },
};

export const SIGNALEMENTS_INITIAL = [
  { id: "s1", date: "9 octobre 2026", auteur: "Modou Faye", espace: "chercheur", concerne: "Dakar Bâtiment · Aide-maçon", type: "Retard ou absence de salaire", description: "Le salaire de septembre n’a toujours pas été versé.", statut: "Ouvert" },
  { id: "s2", date: "2 octobre 2026", auteur: "Thiès Électrique", espace: "entreprise", concerne: "Alioune Ndiaye · Électricien", type: "Absences répétées", description: "Trois absences non justifiées depuis la prise de poste.", statut: "Traité" },
];

export const RECRUES_INITIAL = [
  { id: "r1", nom: "Ibrahima Diallo", poste: "Soudeur TIG/MIG", contrat: "CDD 12 mois", dateIso: isoDepuis(-57), statut: "En période d’essai", ressenti: 4, evaluations: { j7: { competences: 4, integration: 4, ponctualite: 5, commentaire: "Bonne prise en main des postes de soudure." }, j30: { competences: 4, integration: 4, ponctualite: 4, commentaire: "Autonome sur les travaux courants." } } },
  { id: "r2", nom: "Aissatou Gueye", poste: "Chef d’équipe électricité", contrat: "CDI", dateIso: isoDepuis(-35), statut: "À risque", ressenti: 2, evaluations: { j7: { competences: 5, integration: 2, ponctualite: 4, commentaire: "A du mal à s’imposer auprès de l’équipe déjà en place." } } },
  { id: "r3", nom: "Khadim Sarr", poste: "Maçon coffreur", contrat: "CDI", dateIso: isoDepuis(-150), statut: "Confirmé", ressenti: 5, evaluations: { j7: { competences: 4, integration: 5, ponctualite: 5, commentaire: "Très bon départ." }, j30: { competences: 4, integration: 5, ponctualite: 5, commentaire: "Fiable." }, j60: { competences: 5, integration: 5, ponctualite: 5, commentaire: "Prend des initiatives." }, j90: { competences: 5, integration: 5, ponctualite: 5, commentaire: "Embauche confirmée." } } },
];

export const PLACEMENTS_AUTRES = [
  { id: "pl1", nom: "Moussa Diop", entreprise: "Énergie du Cap-Vert", poste: "Technicien réseau", jour: 120, statut: "Confirmé" },
  { id: "pl2", nom: "Modou Faye", entreprise: "Dakar Bâtiment", poste: "Aide-maçon", jour: 38, statut: "À risque" },
  { id: "pl3", nom: "Awa Ndiaye", entreprise: "Siggil Capital", poste: "Assistante comptable", jour: 74, statut: "En période d’essai" },
];

const email = (profil) => PERSONNAGES.find((p) => p.profil === profil).email;
const ENTREPRISE_DEMO = "Senegal Construction SARL";

/** Lignes des tables embauches et signalements (données de test, ordre de l’admin). */
export function construireSuiviTest() {
  const e = EMBAUCHE_CHERCHEUR;
  const embauches = [
    {
      cle: "pl0", chercheurEmail: email("chercheur"), entrepriseEmail: null, candidatureCle: "cand-sonatel",
      nom: "Absatou Diallo", entrepriseNom: e.entreprise, poste: e.poste, contrat: e.contrat, ville: e.ville, manager: e.manager,
      dateDebut: e.dateIso, statut: "En période d’essai", ressenti: SUIVI_CHERCHEUR_INITIAL.reponses.j7.humeur,
      reponses: SUIVI_CHERCHEUR_INITIAL.reponses, objectifs: SUIVI_CHERCHEUR_INITIAL.objectifs, evaluations: {}, referent: e.referent,
    },
    ...RECRUES_INITIAL.map((r) => ({
      cle: r.id, chercheurEmail: null, entrepriseEmail: email("entreprise"), candidatureCle: null,
      nom: r.nom, entrepriseNom: ENTREPRISE_DEMO, poste: r.poste, contrat: r.contrat, ville: "", manager: "",
      dateDebut: r.dateIso, statut: r.statut, ressenti: r.ressenti, reponses: {}, objectifs: {}, evaluations: r.evaluations, referent: null,
    })),
    ...PLACEMENTS_AUTRES.map((p) => ({
      cle: p.id, chercheurEmail: null, entrepriseEmail: null, candidatureCle: null,
      nom: p.nom, entrepriseNom: p.entreprise, poste: p.poste, contrat: "", ville: "", manager: "",
      dateDebut: isoDepuis(-p.jour), statut: p.statut, ressenti: null, reponses: {}, objectifs: {}, evaluations: {}, referent: null,
    })),
  ].map((l, i) => ({ ...l, ordre: i + 1 }));
  const signalements = SIGNALEMENTS_INITIAL.map((s, i) => ({ cle: s.id, auteurEmail: null, auteur: s.auteur, espace: s.espace, concerne: s.concerne, type: s.type, description: s.description, statut: s.statut, date: s.date, ordre: i + 1 }));
  return { embauches, signalements };
}
