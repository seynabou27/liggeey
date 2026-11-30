/* Données de test : profils (chercheur, prestataire, entreprise) et documents à vérifier, repris tels quels du prototype.

   - Personnages : Absatou Diallo (chercheuse), Mamadou Ndiaye (prestataire), Senegal Construction SARL (Awa Diallo).
     Le prototype affiche ces constantes ; avec le serveur, construireProfilsTest() les range dans la table profils
     (un objet complet par compte : informations, compétences, langues, photo…) et dans la table documents.
   - DOCUMENTS_ADMIN_INITIAL : écran « Vérification des documents » de l’admin. Ces personnes n’ont pas de compte et
     les fichiers n’existent pas : l’admin voit le fac-similé du prototype. */

import { PERSONNAGES, COMPTES_RECHERCHE, experienceCourte } from './comptes.mjs';
import { PRESTATAIRES_SEARCH, PREMIUM_PRESTATAIRES, PRESTATAIRES_REGULARISES } from './recherche.mjs';
import { PORTFOLIO_REALISATIONS } from './prestations.mjs';

/** Photos des personnages (public/images/plateforme/portraits/). */
export const PHOTO_CHERCHEUR = "/images/plateforme/portraits/absatou-diallo.jpg";
export const PHOTO_PRESTATAIRE = "/images/plateforme/portraits/mamadou-ndiaye.jpg";

export const CV_CHERCHEUR_INITIAL = { nom: "CV_Absatou_Diallo.pdf", date: "28 juillet 2026" };

export const LANGUES_CHERCHEUR = [{ l: "Français", n: "Courant" }, { l: "Wolof", n: "Langue maternelle" }, { l: "Anglais", n: "Intermédiaire" }];

export const COMPETENCES_CHERCHEUR = ["Relation client", "Communication", "Excel", "Comptabilité de base", "Anglais professionnel"];

export const PRESTATAIRE_DETAILS = {
  experience: "8 ans",
  membreDepuis: "Janvier 2024",
  disponibilite: "Lundi – samedi, 8 h – 18 h · urgences 24 h/24",
  langues: [{ l: "Wolof", n: "Langue maternelle" }, { l: "Français", n: "Courant" }],
  certifications: ["CAP Électricité (2018)", "Formation sécurité électrique Énergie du Cap-Vert (2020)", "Attestation installation solaire (2023)"],
};

export const RECRUTEUR_ENTREPRISE = { fonction: "Responsable du recrutement", telephone: "+221 77 845 21 10", email: "awa.diallo@senegalconstruct.sn" };

export const PROFIL_ENTREPRISE_INITIAL = {
  nom: "Senegal Construction SARL",
  secteurPrincipal: "BTP et construction",
  ninea: "2938472 2G3",
  rccm: "SN-DKR-2008-B-1120",
  taille: "45-50 employés",
  chiffreAffaires: "500 millions à 1 milliard de FCFA",
  telephone: "+221 33 824 55 99",
  email: "contact@senegalconstruct.sn",
  siteWeb: "www.senegalconstruct.sn",
  adresse: "Avenue Cheikh Anta Diop, Dakar",
  fondee: "2008",
  ville: "Dakar, Sénégal",
  description: "Senegal Construction SARL est un acteur leader du BTP au Sénégal depuis plus de 15 ans. Nous intervenons sur des projets d’envergure nationale, résidentiels et industriels, en garantissant des standards de qualité et de sécurité internationaux. Notre force réside dans nos équipes locales hautement qualifiées.",
  secteurs: ["BTP", "Électricité", "Plomberie", "Maçonnerie", "Métallerie"],
};

export const PROFIL_CHERCHEUR_INITIAL = { email: "absatou.diallo@example.com", ville: "Dakar", profession: "Chargée de clientèle", telephone: "+221 77 123 45 67" };

export const PROFIL_PRESTATAIRE_INITIAL = { metier: "Électricien bâtiment", email: "mamadou.ndiaye@email.sn", telephone: "+221 76 412 33 08", localisation: "Dakar, Sénégal" };

export const DOCUMENTS_ADMIN_INITIAL = [
  { id: "da1", nom: "Moustapha Diop", metier: "Électricien BTP", document: "Diplôme d’État (CAP)", fichier: "CAP_Electricite_Diop.pdf", date: "14 août 2026", statut: "En attente", taille: "2.4 MB", pages: 2, correspondance: 85 },
  { id: "da2", nom: "Fatoumata Diallo", metier: "Couturière styliste", document: "Certificat de couture", fichier: "Attestation_Diallo.pdf", date: "14 août 2026", statut: "En attente", taille: "1.1 MB", pages: 1, correspondance: 72 },
  { id: "da3", nom: "Amadou Sow", metier: "Maçon applicateur", document: "CV technique", fichier: "CV_Sow_Macon.pdf", date: "13 août 2026", statut: "En cours", taille: "0.8 MB", pages: 2, correspondance: 60 },
  { id: "da4", nom: "Aissatou Ndiaye", metier: "Coiffeuse esthéticienne", document: "Certificat Pro", fichier: "Certif_Salon.pdf", date: "12 août 2026", statut: "Validé", taille: "1.5 MB", pages: 1, correspondance: 90 },
  { id: "da5", nom: "Ibrahima Fall", metier: "Mécanicien auto", document: "CAP mécanique", fichier: "CAP_Meca_Fall.pdf", date: "11 août 2026", statut: "Validé", taille: "2.0 MB", pages: 2, correspondance: 88 },
  { id: "da6", nom: "Mariama Sarr", metier: "Transformateur agroalimentaire", document: "Attestation", fichier: "Attestation_Sarr.pdf", date: "10 août 2026", statut: "Rejeté", taille: "0.9 MB", pages: 1, correspondance: 40 },
  { id: "da7", nom: "Ousmane Cissé", metier: "Plombier sanitaire", document: "CV technique", fichier: "CV_Cisse_Plomberie.pdf", date: "9 août 2026", statut: "Validé", taille: "1.2 MB", pages: 2, correspondance: 82 },
  { id: "da8", nom: "Aminata Gueye", metier: "Teinturière artisanale", document: "Attestation", fichier: "Certif_Teinture.pdf", date: "8 août 2026", statut: "En attente", taille: "1.0 MB", pages: 1, correspondance: 65 },
];


/** Lignes des tables : profils des personnages, CV d’Absatou Diallo et documents de l’admin. */
export function construireProfilsTest() {
  const email = (profil) => PERSONNAGES.find((p) => p.profil === profil)?.email;
  const profils = [
    {
      utilisateurEmail: email("chercheur"),
      verification: "a-transmettre",
      donnees: { ...PROFIL_CHERCHEUR_INITIAL, competences: COMPETENCES_CHERCHEUR, langues: LANGUES_CHERCHEUR, photo: PHOTO_CHERCHEUR },
    },
    {
      utilisateurEmail: email("prestataire"),
      verification: "a-transmettre",
      donnees: { ...PROFIL_PRESTATAIRE_INITIAL, ...PRESTATAIRE_DETAILS, photo: PHOTO_PRESTATAIRE, realisations: PORTFOLIO_REALISATIONS },
    },
    // Profils de « Trouver un prestataire » : ce que voient les entreprises, et leur propre « Mon profil ».
    ...PRESTATAIRES_SEARCH.map((p) => ({
      utilisateurEmail: COMPTES_RECHERCHE.find((c) => c.details.recherche === p.id).email,
      verification: "a-transmettre",
      donnees: {
        metier: p.metier,
        email: p.email,
        telephone: p.telephone,
        localisation: p.localisation,
        experience: experienceCourte(p.experience),
        membreDepuis: "",
        disponibilite: "",
        langues: [],
        certifications: p.certifications ?? [],
        photo: p.photo ?? null,
        competences: p.competences ?? [],
        timeline: p.timeline ?? [],
        note: p.note,
        disponible: p.disponible,
        premium: PREMIUM_PRESTATAIRES.has(p.id),
        regularise: PRESTATAIRES_REGULARISES.has(p.id),
        realisations: [],
      },
    })),
    {
      utilisateurEmail: email("entreprise"),
      verification: "a-transmettre",
      donnees: { ...PROFIL_ENTREPRISE_INITIAL, recruteur: RECRUTEUR_ENTREPRISE },
    },
  ];
  const documents = [
    { utilisateurEmail: email("chercheur"), type: "cv", nom: CV_CHERCHEUR_INITIAL.nom, mime: "application/pdf", taille: 0, statut: null, donnees: { date: CV_CHERCHEUR_INITIAL.date }, ordre: 1 },
    ...DOCUMENTS_ADMIN_INITIAL.map(({ id, fichier, statut, ...d }, i) => ({
      utilisateurEmail: null, type: "justificatif", nom: fichier, mime: "application/pdf", taille: 0, statut, ordre: i + 2,
      donnees: { ...d, dossier: `LIG-2026-${id.slice(2).padStart(4, "0")}` },
    })),
  ];
  return { profils, documents };
}
