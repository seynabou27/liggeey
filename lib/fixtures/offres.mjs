/* Données de test : offres et candidatures, reprises telles quelles du prototype.

   Chaque espace du prototype avait ses propres listes. Avec le serveur, elles sont réunies dans une seule base
   (tables offres et candidatures) par construireOffresTest(), plus bas : les écrans du chercheur et de l’entreprise
   restent identiques ; l’admin voit tout ce qui existe ; les compteurs donnent le vrai nombre de candidatures.
   Sans serveur (Storybook), le prototype affiche ces listes directement. */

export const OFFRES_DATA = [
  {
    titre: "Développeur full stack",
    contrat: "CDI",
    entreprise: "Ndiambour Télécom",
    secteur: "Télécommunications",
    localisation: "Dakar, Plateau",
    experience: "2-5 ans",
    publieeLe: "2026-10-13",
    dateLimite: "15 novembre 2026",
    description:
      "Vous serez en charge du développement des applications web de l’entreprise, en utilisant des technologies modernes telles que React, Node.js et MongoDB. Vous travaillerez en équipe pour concevoir des interfaces utilisateur fluides et des backends robustes.",
    missions: [
      "Développer de nouvelles fonctionnalités, de l’interface jusqu’à l’API.",
      "Relire le code de l’équipe et écrire des tests.",
      "Participer aux choix techniques avec le responsable produit.",
    ],
    competences: ["React", "Node.js", "MongoDB"],
  },
  {
    titre: "Chargée de clientèle",
    contrat: "CDD",
    entreprise: "Banque de la Petite-Côte",
    secteur: "Finance et banque",
    localisation: "Dakar",
    experience: "1-2 ans",
    publieeLe: "2026-10-12",
    dateLimite: "31 octobre 2026",
    description:
      "Vous accueillez, conseillez et fidélisez un portefeuille de clients particuliers, en veillant à la qualité de service et à l’atteinte des objectifs commerciaux de l’agence.",
    missions: [
      "Accueillir et conseiller les clients de l’agence.",
      "Présenter les produits adaptés à chaque besoin.",
      "Suivre votre portefeuille et vos objectifs commerciaux.",
    ],
    competences: ["Relation client", "Vente", "Sens du service"],
  },
  {
    titre: "Assistante comptable",
    contrat: "CDI",
    entreprise: "Siggil Capital",
    secteur: "Investissement",
    localisation: "Dakar",
    experience: "1-2 ans",
    publieeLe: "2026-10-09",
    dateLimite: "10 novembre 2026",
    description:
      "Vous assurez la saisie comptable, le suivi des factures fournisseurs/clients et participez à la préparation des clôtures mensuelles sous la supervision du responsable financier.",
    missions: [
      "Saisir les écritures comptables courantes.",
      "Suivre les factures des clients et des fournisseurs.",
      "Préparer les clôtures mensuelles avec le responsable financier.",
    ],
    competences: ["Comptabilité", "Excel", "Rigueur"],
  },
  {
    titre: "Responsable marketing digital",
    contrat: "CDI",
    entreprise: "Ndimbal Pay",
    secteur: "Fintech",
    localisation: "Dakar",
    experience: "5-10 ans",
    publieeLe: "2026-10-07",
    dateLimite: "7 novembre 2026",
    description:
      "Vous définissez et pilotez la stratégie d’acquisition digitale (SEO, SEA, réseaux sociaux) et analysez la performance des campagnes pour optimiser le coût d’acquisition.",
    missions: [
      "Construire le plan d’acquisition digitale.",
      "Piloter les campagnes et le budget associé.",
      "Mesurer les résultats et proposer des améliorations.",
    ],
    competences: ["SEO/SEA", "Réseaux sociaux", "Analytics"],
  },
  {
    titre: "Ingénieur réseau",
    contrat: "Stage",
    entreprise: "Kayor Mobile",
    secteur: "Télécommunications",
    localisation: "Dakar",
    experience: "Débutant",
    publieeLe: "2026-10-05",
    dateLimite: "30 octobre 2026",
    description:
      "Vous participez à la supervision et à l’optimisation de l’infrastructure réseau, sous l’encadrement de l’équipe technique.",
    missions: [
      "Surveiller l’état du réseau et signaler les incidents.",
      "Participer aux interventions de maintenance.",
      "Documenter les procédures avec l’équipe technique.",
    ],
    competences: ["Réseaux", "Supervision", "Dépannage"],
  },
  {
    titre: "Chef de projet IT",
    contrat: "CDI",
    entreprise: "Dakar Numérique",
    secteur: "Consulting IT",
    localisation: "Dakar",
    experience: "5-10 ans",
    publieeLe: "2026-10-01",
    dateLimite: "1er novembre 2026",
    description:
      "Vous pilotez des projets d’intégration IT pour des clients grands comptes, de la phase de cadrage jusqu’à la mise en production.",
    missions: [
      "Cadrer les besoins avec le client.",
      "Planifier le projet et coordonner l’équipe.",
      "Suivre les délais, le budget et la mise en production.",
    ],
    competences: ["Gestion de projet", "Agile", "Relation client"],
  },
  {
    titre: "Community manager",
    contrat: "CDD",
    entreprise: "Sandaga Shop",
    secteur: "E-commerce",
    localisation: "Dakar",
    experience: "1-2 ans",
    publieeLe: "2026-09-28",
    dateLimite: "28 octobre 2026",
    description:
      "Vous animez les réseaux sociaux de la marque, créez du contenu engageant et suivez les indicateurs de performance des publications.",
    missions: [
      "Publier et animer les réseaux sociaux de la marque.",
      "Créer les visuels et les textes des publications.",
      "Suivre les résultats et répondre à la communauté.",
    ],
    competences: ["Réseaux sociaux", "Création de contenu", "Reporting"],
  },
];

export const CANDIDATURES = [
  { id: "cand-sonatel", poste: "Chargée de clientèle", entreprise: "Ndiambour Télécom", ville: "Dakar", date: "28 juillet 2026", statut: "Candidature retenue", step: 4, embauche: true },
  { poste: "Assistante comptable", entreprise: "Siggil Capital", ville: "Dakar", date: "22 juillet 2026", statut: "Vue par le recruteur", step: 2 },
  {
    poste: "Chargée de communication",
    entreprise: "Eaux des Niayes",
    ville: "Thiès",
    date: "15 juillet 2026",
    statut: "Réponse négative",
    step: 4,
    negative: true,
    motif: "Poste pourvu en interne. Votre profil a été conservé pour de prochaines offres similaires.",
  },
  { poste: "Assistante RH", entreprise: "Supermarchés Baol", ville: "Dakar", date: "1er août 2026", statut: "Candidature reçue", step: 1 },
];

export const OFFRES_ENTREPRISE_INITIAL = [
  { id: "off1", titre: "Chef d’équipe électricité", categorie: "BTP", contrat: "CDI", salaire: "350 000 FCFA/mois", localisation: "Dakar, Plateau", statut: "Active", nbCandidatures: 12, experience: "5-10 ans", dateLimite: "30 novembre 2026", description: "Nous recherchons un Chef d’équipe électricité expérimenté pour superviser nos chantiers résidentiels et tertiaires à Dakar. Vous serez garant de la conformité réglementaire (normes NF C 15-100) et animerez une équipe d’électriciens qualifiés.", competences: ["Normes NF C 15-100", "Lecture de plans", "Management d’équipe"], candidats: [
    { nom: "Moussa Diop", metier: "Électricien bâtiment", date: "15/08", statut: "Nouveau", photo: "/images/plateforme/portraits/moussa-diop.jpg" },
    { nom: "Fatou Sarr", metier: "Plombière", date: "14/08", statut: "En cours", photo: "/images/plateforme/portraits/fatou-sarr.jpg" },
    { nom: "Ibrahima Diallo", metier: "Soudeur", date: "12/08", statut: "Retenu", photo: "/images/plateforme/portraits/ibrahima-diallo.jpg" },
    { nom: "Aminata Ndiaye", metier: "Couturière", date: "10/08", statut: "Rejeté", photo: "/images/plateforme/portraits/aminata-ndiaye.jpg" },
  ] },
  { id: "off2", titre: "Technicienne plomberie", categorie: "Plomberie", contrat: "CDD", salaire: "250 000 FCFA/mois", localisation: "Dakar, Médina", statut: "Active", nbCandidatures: 8, experience: "2-5 ans", dateLimite: "15 novembre 2026", description: "Poste de technicienne plomberie pour l’entretien et l’installation de systèmes sanitaires sur nos chantiers.", competences: ["Plomberie sanitaire", "Diagnostic de panne"], candidats: [
    { nom: "Fatou Mbaye", metier: "Plombière sanitaire", date: "13/08", statut: "Nouveau", photo: "/images/plateforme/portraits/fatou-mbaye.jpg" },
  ] },
  { id: "off3", titre: "Soudeur TIG/MIG", categorie: "Industrie", contrat: "CDI", salaire: "300 000 FCFA/mois", localisation: "Thiès", statut: "Active", nbCandidatures: 15, experience: "3-8 ans", dateLimite: "10 décembre 2026", description: "Soudeur qualifié TIG/MIG pour la fabrication et l’assemblage de structures métalliques industrielles.", competences: ["Soudure TIG", "Soudure MIG", "Lecture de plans"], candidats: [
    { nom: "Ibrahima Diallo", metier: "Soudeur industriel", date: "11/08", statut: "Retenu", photo: "/images/plateforme/portraits/ibrahima-diallo.jpg" },
    { nom: "Ousmane Diaw", metier: "Soudeur TIG/MIG", date: "09/08", statut: "En cours", photo: "/images/plateforme/portraits/ousmane-diaw.jpg" },
  ] },
  { id: "off4", titre: "Carreleur expérimenté", categorie: "BTP", contrat: "CDD", salaire: "280 000 FCFA/mois", localisation: "Dakar, Almadies", statut: "En pause", nbCandidatures: 6, experience: "3-6 ans", dateLimite: "5 novembre 2026", description: "Carreleur expérimenté pour la finition de villas haut standing aux Almadies.", competences: ["Pose de carrelage", "Finitions"], candidats: [
    { nom: "Mariama Tall", metier: "Carreleuse", date: "07/08", statut: "En cours", photo: "/images/plateforme/portraits/mariama-tall.jpg" },
  ] },
  { id: "off5", titre: "Menuisier ébéniste", categorie: "Artisanat", contrat: "CDI", salaire: "300 000 FCFA/mois", localisation: "Saint-Louis", statut: "Clôturée", nbCandidatures: 5, experience: "5+ ans", dateLimite: "1er août 2026", description: "Menuisier ébéniste pour la fabrication de mobilier sur mesure.", competences: ["Menuiserie", "Ébénisterie"], candidats: [
    { nom: "Ousmane Ba", metier: "Menuisier ébéniste", date: "28/07", statut: "Nouveau", photo: "/images/plateforme/portraits/ousmane-ba.jpg" },
  ] },
  { id: "off6", titre: "Peintre bâtiment", categorie: "BTP", contrat: "CDD", salaire: "220 000 FCFA/mois", localisation: "Dakar, Parcelles", statut: "Active", nbCandidatures: 9, experience: "1-3 ans", dateLimite: "20 novembre 2026", description: "Peintre bâtiment pour travaux de finition sur nos chantiers résidentiels.", competences: ["Peinture intérieure/extérieure", "Enduits"], candidats: [
    { nom: "Abdoulaye Sow", metier: "Peintre bâtiment", date: "18/08", statut: "Nouveau", photo: "/images/plateforme/portraits/abdoulaye-sow.jpg" },
  ] },
  { id: "off7", titre: "Aide-électricien (apprenti)", categorie: "BTP", contrat: "CDD", salaire: "120 000 FCFA/mois", localisation: "Dakar, Pikine", statut: "En vérification", soumiseLe: "18 octobre 2026", nbCandidatures: 0, experience: "Débutant accepté", dateLimite: "15 décembre 2026", description: "Nous recherchons un aide-électricien pour accompagner nos chefs d’équipe sur des chantiers résidentiels. Formation assurée sur le terrain, encadrement par un électricien confirmé.", competences: ["Motivation", "Travail en équipe", "Bases en électricité"], candidats: [] },
];

export const CANDIDATURES_ENTREPRISE_INITIAL = [
  { id: "c1", nom: "Moussa Diop", metier: "Électricien bâtiment", localisation: "Dakar", offre: "Chef d’équipe électricité", date: "15 août 2026", statut: "Nouveau", experience: "8 ans d’expérience", telephone: "+221 77 123 45 67", email: "moussa.diop@email.sn", lettre: "Bonjour, je suis très intéressé par votre offre de Chef d’équipe électricité. Fort de mes 8 ans d’expérience sur divers chantiers à Dakar et Thiès, je maîtrise l’installation électrique complète, le câblage industriel et l’encadrement des équipes sur le terrain dans le respect strict des normes NF C 15-100. Motivé et rigoureux, je suis disponible immédiatement.", competences: ["Normes NF C 15-100", "Lecture de plans", "Management d’équipe", "Habilitation B2V"], documents: [{ nom: "CV_Moussa_Diop.pdf", taille: "1,2 Mo" }, { nom: "Certificat_Habilitation.pdf", taille: "850 Ko" }] },
  { id: "c2", nom: "Fatou Sarr", metier: "Plombière sanitaire", localisation: "Dakar", offre: "Technicienne plomberie", date: "14 août 2026", statut: "En cours", experience: "5 ans d’expérience", telephone: "+221 76 234 56 78", email: "fatou.sarr@email.sn", lettre: "Madame, Monsieur, je souhaite postuler au poste de technicienne plomberie. J’ai travaillé 5 ans sur des chantiers résidentiels et je maîtrise le diagnostic de panne et l’installation sanitaire complète.", competences: ["Plomberie sanitaire", "Diagnostic de panne"], documents: [{ nom: "CV_Fatou_Sarr.pdf", taille: "1,0 Mo" }] },
  { id: "c3", nom: "Ibrahima Diallo", metier: "Soudeur industriel", localisation: "Dakar", offre: "Soudeur TIG/MIG", date: "12 août 2026", statut: "Retenu", experience: "6 ans d’expérience", telephone: "+221 78 345 67 89", email: "ibrahima.diallo@email.sn", lettre: "Je suis soudeur industriel qualifié TIG et MIG, avec 6 ans d’expérience dans la fabrication de structures métalliques. Je souhaite mettre mon expertise au service de votre équipe.", competences: ["Soudure TIG", "Soudure MIG", "Lecture de plans"], documents: [{ nom: "CV_Ibrahima_Diallo.pdf", taille: "980 Ko" }, { nom: "Certificat_Soudure.pdf", taille: "620 Ko" }] },
  { id: "c4", nom: "Aminata Ndiaye", metier: "Couturière", localisation: "Dakar", offre: "Responsable atelier couture", date: "10 août 2026", statut: "Rejeté", experience: "10 ans d’expérience", telephone: "+221 77 456 78 90", email: "aminata.ndiaye@email.sn", lettre: "Couturière expérimentée, je gère depuis 10 ans un petit atelier et souhaite rejoindre une structure plus importante pour développer mes compétences en gestion d’équipe.", competences: ["Couture sur mesure", "Gestion d’atelier"], documents: [{ nom: "CV_Aminata_Ndiaye.pdf", taille: "1,1 Mo" }] },
  { id: "c5", nom: "Ousmane Ba", metier: "Menuisier ébéniste", localisation: "Saint-Louis", offre: "Menuisier ébéniste", date: "9 août 2026", statut: "Nouveau", experience: "12 ans d’expérience", telephone: "+221 76 567 89 01", email: "ousmane.ba@email.sn", lettre: "Menuisier ébéniste depuis 12 ans, spécialisé dans le mobilier sur mesure, je suis disponible pour rejoindre votre atelier à Saint-Louis.", competences: ["Menuiserie", "Ébénisterie"], documents: [{ nom: "CV_Ousmane_Ba.pdf", taille: "900 Ko" }] },
  { id: "c6", nom: "Mariama Tall", metier: "Carreleur", localisation: "Dakar", offre: "Carreleur expérimenté", date: "8 août 2026", statut: "En cours", experience: "4 ans d’expérience", telephone: "+221 78 678 90 12", email: "mariama.tall@email.sn", lettre: "Carreleuse spécialisée dans les finitions haut de gamme, je souhaite intégrer votre équipe pour vos chantiers résidentiels aux Almadies.", competences: ["Pose de carrelage", "Finitions"], documents: [{ nom: "CV_Mariama_Tall.pdf", taille: "1,0 Mo" }] },
  { id: "c7", nom: "Abdoulaye Sow", metier: "Peintre bâtiment", localisation: "Dakar", offre: "Peintre bâtiment", date: "7 août 2026", statut: "Nouveau", experience: "3 ans d’expérience", telephone: "+221 77 789 01 23", email: "abdoulaye.sow@email.sn", lettre: "Peintre en bâtiment depuis 3 ans, je maîtrise les enduits et les finitions intérieures/extérieures. Disponible rapidement.", competences: ["Peinture intérieure/extérieure", "Enduits"], documents: [{ nom: "CV_Abdoulaye_Sow.pdf", taille: "870 Ko" }] },
  { id: "c8", nom: "Aissatou Gueye", metier: "Électricienne", localisation: "Dakar", offre: "Chef d’équipe électricité", date: "6 août 2026", statut: "Retenu", experience: "7 ans d’expérience", telephone: "+221 76 890 12 34", email: "aissatou.gueye@email.sn", lettre: "Électricienne qualifiée avec 7 ans d’expérience en encadrement de chantier, je suis particulièrement intéressée par un poste à responsabilités.", competences: ["Normes NF C 15-100", "Management d’équipe", "Habilitation B2V"], documents: [{ nom: "CV_Aissatou_Gueye.pdf", taille: "1,3 Mo" }] },
];

export const OFFRES_ADMIN_INITIAL = [
  { id: "oa1", titre: "Chef d’équipe électricité", entreprise: "Senegal Construction SARL", secteur: "BTP et construction", candidatures: 5, date: "15 juillet 2026", statut: "Active", localisation: "Dakar, Plateau", contrat: "CDI", experience: "5+ ans", salaire: "350 000 - 450 000 FCFA/mois", description: "Nous recherchons un Chef d’équipe électricité expérimenté pour superviser nos chantiers de construction résidentiels et tertiaires à Dakar. Vous serez responsable de la gestion d’une équipe d’électriciens, de la planification des travaux et du respect rigoureux des consignes de sécurité sur le terrain.", competences: ["Normes NF C 15-100", "Management d’équipe", "Lecture de plans", "Câblage industriel"], publieeLe: "15 juillet 2026", expireLe: "15 septembre 2026", candidatsRecents: [{ title: "Moussa Diop", sub: "Électricien bâtiment", badge: "En cours" }, { title: "Fatou Sarr", sub: "Plombière sanitaire", badge: "Retenu" }, { title: "Ibrahima Diallo", sub: "Soudeur industriel", badge: "Rejeté" }] },
  { id: "oa2", titre: "Plombier qualifié", entreprise: "Diallo & Fils", secteur: "Plomberie", candidatures: 8, date: "10 juillet 2026", statut: "Active", localisation: "Saint-Louis", contrat: "CDD", experience: "2-5 ans", salaire: "200 000 - 250 000 FCFA/mois", description: "Poste de plombier qualifié pour l’entretien et l’installation de systèmes sanitaires.", competences: ["Plomberie sanitaire"], publieeLe: "10 juillet 2026", expireLe: "10 septembre 2026", candidatsRecents: [] },
  { id: "oa3", titre: "Menuisier ébéniste", entreprise: "Ndiaye Menuiserie", secteur: "Menuiserie", candidatures: 12, date: "5 juillet 2026", statut: "Active", localisation: "Kaolack", contrat: "CDI", experience: "5+ ans", salaire: "280 000 - 320 000 FCFA/mois", description: "Fabrication de mobilier sur mesure.", competences: ["Menuiserie", "Ébénisterie"], publieeLe: "5 juillet 2026", expireLe: "5 septembre 2026", candidatsRecents: [] },
  { id: "oa4", titre: "Technicien maintenance", entreprise: "Dakar Services Pro", secteur: "Multi-services", candidatures: 3, date: "1er juillet 2026", statut: "En vérification", localisation: "Dakar", contrat: "CDI", experience: "3-5 ans", salaire: "250 000 FCFA/mois", description: "Maintenance générale de bâtiments tertiaires.", competences: ["Maintenance générale"], publieeLe: "1er juillet 2026", expireLe: "1er septembre 2026", candidatsRecents: [] },
  { id: "oa5", titre: "Maçon qualifié", entreprise: "Mbour Construction", secteur: "BTP", candidatures: 15, date: "25 juin 2026", statut: "Active", localisation: "Mbour", contrat: "CDD", experience: "3-8 ans", salaire: "250 000 - 300 000 FCFA/mois", description: "Travaux de maçonnerie générale sur chantiers résidentiels.", competences: ["Maçonnerie", "Fondations"], publieeLe: "25 juin 2026", expireLe: "25 août 2026", candidatsRecents: [] },
  { id: "oa6", titre: "Électricien chantier", entreprise: "Thiès Électrique", secteur: "Électricité", candidatures: 0, date: "20 juin 2026", statut: "Expirée", localisation: "Thiès", contrat: "CDD", experience: "1-3 ans", salaire: "180 000 FCFA/mois", description: "Installation électrique sur chantier.", competences: ["Électricité de base"], publieeLe: "20 juin 2026", expireLe: "20 août 2026", candidatsRecents: [] },
  { id: "oa7", titre: "Peintre bâtiment", entreprise: "Rufisque Bâtiment", secteur: "BTP", candidatures: 7, date: "15 juin 2026", statut: "Suspendue", localisation: "Rufisque", contrat: "CDD", experience: "1-3 ans", salaire: "180 000 - 220 000 FCFA/mois", description: "Travaux de peinture sur chantiers résidentiels.", competences: ["Peinture", "Enduits"], publieeLe: "15 juin 2026", expireLe: "15 août 2026", candidatsRecents: [] },
  { id: "oa8", titre: "Carreleur intérieur", entreprise: "Senegal Construction", secteur: "BTP", candidatures: 4, date: "10 juin 2026", statut: "Active", localisation: "Dakar", contrat: "CDD", experience: "2-4 ans", salaire: "230 000 FCFA/mois", description: "Pose de carrelage sur chantiers résidentiels.", competences: ["Pose de carrelage"], publieeLe: "10 juin 2026", expireLe: "10 août 2026", candidatsRecents: [] },
];

export const CANDIDATURES_ADMIN_INITIAL = [
  { id: "cda1", nom: "Moussa Diop", metier: "Électricien", offre: "Chef d’équipe électricité", entreprise: "Senegal Construction", date: "15 août 2026", statut: "Nouveau", localisation: "Dakar", experience: "8 ans d’expérience", telephone: "+221 77 123 45 67", email: "moussa.diop@email.sn", lettre: "Je me permets de postuler à votre offre de chef d’équipe en électricité. Fort de mes 8 années d’expérience en électricité de bâtiment, j’ai supervisé plusieurs chantiers d’envergure à Dakar, assurant à la fois le respect des délais et des strictes normes réglementaires. Dynamique et rigoureux, je souhaite mettre mes compétences de meneur d’hommes au service de Senegal Construction.", competences: ["Normes NF C 15-100", "Lecture de plans", "Management d’équipe", "Habilitation B2V"], documents: [{ nom: "CV_Moussa_Diop.pdf" }, { nom: "Certificat_NF_C15.pdf" }] },
  { id: "cda2", nom: "Fatou Sarr", metier: "Plombière", offre: "Plombier qualifié", entreprise: "Diallo & Fils", date: "14 août 2026", statut: "En cours", localisation: "Thiès", experience: "5 ans d’expérience", telephone: "+221 76 234 56 78", email: "fatou.sarr@email.sn", lettre: "Je souhaite postuler au poste de plombier qualifié. J’ai 5 ans d’expérience en installation et dépannage sanitaire.", competences: ["Plomberie sanitaire"], documents: [{ nom: "CV_Fatou_Sarr.pdf" }] },
  { id: "cda3", nom: "Ibrahima Diallo", metier: "Soudeur", offre: "Technicien maintenance", entreprise: "Dakar Services Pro", date: "12 août 2026", statut: "Retenu", localisation: "Saint-Louis", experience: "6 ans d’expérience", telephone: "+221 78 345 67 89", email: "ibrahima.diallo@email.sn", lettre: "Soudeur industriel qualifié, je souhaite intégrer votre équipe de maintenance.", competences: ["Soudure TIG", "Soudure MIG"], documents: [{ nom: "CV_Ibrahima_Diallo.pdf" }] },
  { id: "cda4", nom: "Aminata Ndiaye", metier: "Couturière", offre: "Couturière atelier", entreprise: "Atelier Couture", date: "10 août 2026", statut: "Rejeté", localisation: "Dakar", experience: "10 ans d’expérience", telephone: "+221 77 456 78 90", email: "aminata.ndiaye@email.sn", lettre: "Couturière expérimentée, je gère un atelier depuis 10 ans.", competences: ["Couture sur mesure"], documents: [{ nom: "CV_Aminata_Ndiaye.pdf" }] },
  { id: "cda5", nom: "Ousmane Ba", metier: "Menuisier", offre: "Menuisier ébéniste", entreprise: "Ndiaye Menuiserie", date: "9 août 2026", statut: "En cours", localisation: "Kaolack", experience: "12 ans d’expérience", telephone: "+221 76 567 89 01", email: "ousmane.ba@email.sn", lettre: "Menuisier ébéniste depuis 12 ans, spécialisé dans le mobilier sur mesure.", competences: ["Menuiserie", "Ébénisterie"], documents: [{ nom: "CV_Ousmane_Ba.pdf" }] },
  { id: "cda6", nom: "Mariama Tall", metier: "Carreleur", offre: "Carreleur intérieur", entreprise: "Senegal Construction", date: "8 août 2026", statut: "Nouveau", localisation: "Rufisque", experience: "4 ans d’expérience", telephone: "+221 78 678 90 12", email: "mariama.tall@email.sn", lettre: "Carreleuse spécialisée dans les finitions haut de gamme.", competences: ["Pose de carrelage"], documents: [{ nom: "CV_Mariama_Tall.pdf" }] },
  { id: "cda7", nom: "Abdoulaye Sow", metier: "Peintre", offre: "Peintre bâtiment", entreprise: "Rufisque Bâtiment", date: "7 août 2026", statut: "En cours", localisation: "Ziguinchor", experience: "3 ans d’expérience", telephone: "+221 77 789 01 23", email: "abdoulaye.sow@email.sn", lettre: "Peintre en bâtiment depuis 3 ans, disponible rapidement.", competences: ["Peinture", "Enduits"], documents: [{ nom: "CV_Abdoulaye_Sow.pdf" }] },
  { id: "cda8", nom: "Aissatou Gueye", metier: "Électricienne", offre: "Électricien chantier", entreprise: "Thiès Électrique", date: "5 août 2026", statut: "Nouveau", localisation: "Mbour", experience: "7 ans d’expérience", telephone: "+221 76 890 12 34", email: "aissatou.gueye@email.sn", lettre: "Électricienne qualifiée avec 7 ans d’expérience en encadrement de chantier.", competences: ["Normes NF C 15-100", "Management d’équipe"], documents: [{ nom: "CV_Aissatou_Gueye.pdf" }] },
];

/* ------------------------------------------------------------------------------------------------
   Réunion des listes dans une seule base (npm run db:amorcer).
   Choix faits pour garder les écrans du chercheur et de l’entreprise identiques :
   - les 7 offres de Senegal Construction SARL (entreprise d’Awa Diallo) sont celles de son espace ; l’offre
     « Carreleur intérieur » de l’admin est fusionnée avec « Carreleur expérimenté » ;
   - les offres des autres entreprises vues par le chercheur (OFFRES_DATA) n’ont pas de compte entreprise ;
   - les offres de l’admin appartiennent aux entreprises de l’annuaire. Celles qui étaient « Active » passent
     « Expirée », sinon le chercheur les verrait et sa liste changerait ;
   - les offres des candidatures d’Absatou absentes de sa liste sont créées non visibles (clôturées ou en pause) ;
   - « Responsable atelier couture » (candidature d’Aminata Ndiaye chez Senegal Construction) devient une offre
     archivée : elle n’apparaît plus dans « Mes offres ».
   ------------------------------------------------------------------------------------------------ */

import { PERSONNAGES, COMPTES_ANNUAIRE, dateIso } from './comptes.mjs';
import { suiviCandidat } from '../candidatures.mjs';

const SC = 'Senegal Construction SARL';
const emailPersonnage = (profil) => PERSONNAGES.find((c) => c.profil === profil).email;
const emailAnnuaire = (profil, nom) => COMPTES_ANNUAIRE.find((c) => c.profil === profil && c.nom === nom)?.email ?? null;
const ficheAnnuaire = (profil, nom) => COMPTES_ANNUAIRE.find((c) => c.profil === profil && c.nom === nom)?.details.fiche ?? null;


const CHAMPS_OFFRE = ['titre', 'categorie', 'contrat', 'salaire', 'localisation', 'experience', 'dateLimite', 'description', 'competences', 'missions', 'statut', 'sponsorisee', 'motifRefus', 'decision'];
/** Champs du prototype sans colonne dédiée (gardés dans offres.donnees). */
const restes = (o, ignores) => Object.fromEntries(Object.entries(o).filter(([k]) => !CHAMPS_OFFRE.includes(k) && !ignores.includes(k)));

export function construireOffresTest() {
  const offres = [];
  const candidatures = [];
  const ajouterOffre = (o) => {
    offres.push({ missions: [], competences: [], sponsorisee: false, publieeLe: null, soumiseLe: null, ...o, ordre: offres.length + 1 });
    return o.cle;
  };
  const trouver = (titre, entrepriseNom) => offres.find((o) => o.titre === titre && o.entrepriseNom === entrepriseNom)?.cle;

  // 1. Senegal Construction SARL : les offres de l’espace entreprise.
  for (const o of OFFRES_ENTREPRISE_INITIAL) {
    ajouterOffre({
      cle: `sc:${o.id}`,
      entrepriseEmail: emailPersonnage('entreprise'),
      entrepriseNom: SC,
      secteur: 'BTP et construction',
      ...Object.fromEntries(CHAMPS_OFFRE.filter((k) => k in o).map((k) => [k, o[k]])),
      sponsorisee: !!o.sponsorisee,
      soumiseLe: dateIso(o.soumiseLe),
      donnees: restes(o, ['id', 'nbCandidatures', 'candidats', 'soumiseLe']),
    });
  }
  ajouterOffre({
    cle: 'sc:atelier-couture', entrepriseEmail: emailPersonnage('entreprise'), entrepriseNom: SC, secteur: 'BTP et construction',
    titre: 'Responsable atelier couture', categorie: 'Artisanat', contrat: 'CDI', localisation: 'Dakar', statut: 'Archivée', description: '',
  });

  // 2. Offres des autres entreprises vues par le chercheur.
  OFFRES_DATA.forEach((o, i) => ajouterOffre({
    cle: `od:${i}`, entrepriseEmail: null, entrepriseNom: o.entreprise, secteur: o.secteur,
    ...Object.fromEntries(CHAMPS_OFFRE.filter((k) => k in o).map((k) => [k, o[k]])),
    statut: 'Active', publieeLe: o.publieeLe,
    donnees: restes(o, ['entreprise', 'secteur', 'publieeLe']),
  }));

  // 3. Offres de l’admin (entreprises de l’annuaire), sauf celles de Senegal Construction, déjà présentes.
  const NOMS_ANNUAIRE = { 'Diallo & Fils': 'Diallo & Fils Plomberie' };
  for (const o of OFFRES_ADMIN_INITIAL) {
    if (o.entreprise.startsWith('Senegal Construction')) continue;
    const nom = NOMS_ANNUAIRE[o.entreprise] ?? o.entreprise;
    ajouterOffre({
      cle: `adm:${o.id}`, entrepriseEmail: emailAnnuaire('entreprise', nom), entrepriseNom: nom, secteur: o.secteur,
      titre: o.titre, contrat: o.contrat, localisation: o.localisation, experience: o.experience, salaire: o.salaire,
      description: o.description, competences: o.competences, dateLimite: o.expireLe,
      statut: o.statut === 'Active' ? 'Expirée' : o.statut,
      publieeLe: dateIso(o.publieeLe), soumiseLe: dateIso(o.publieeLe),
    });
  }
  ajouterOffre({
    cle: 'adm:couture', entrepriseEmail: emailAnnuaire('entreprise', 'Atelier Couture Nationale'), entrepriseNom: 'Atelier Couture Nationale',
    secteur: 'Textile', titre: 'Couturière atelier', contrat: 'CDI', localisation: 'Dakar', statut: 'Clôturée', description: '',
  });

  // 4. Candidatures d’Absatou Diallo (personnage chercheur). Offres absentes de sa liste : créées non visibles.
  const ABSENTES = { 'Ndiambour Télécom': ['Clôturée', 'Télécommunications'], 'Eaux des Niayes': ['Clôturée', 'Agroalimentaire'], 'Supermarchés Baol': ['En pause', 'Commerce'] };
  for (const c of CANDIDATURES) {
    let offre = trouver(c.poste, c.entreprise);
    if (!offre) {
      const [statut, secteur] = ABSENTES[c.entreprise];
      offre = ajouterOffre({ cle: `abs:${c.id ?? c.poste}`, entrepriseEmail: null, entrepriseNom: c.entreprise, secteur, titre: c.poste, contrat: 'CDI', localisation: c.ville, statut, description: '' });
    }
    candidatures.push({
      offreCle: offre, candidatEmail: emailPersonnage('chercheur'), candidat: { nom: 'Absatou Diallo', localisation: c.ville },
      statut: c.negative ? 'Rejeté' : c.step >= 4 ? 'Retenu' : c.step >= 2 ? 'En cours' : 'Nouveau',
      etape: c.step, statutCandidat: c.statut, embauche: !!c.embauche, motif: c.motif ?? null, date: dateIso(c.date), lettre: '',
    });
  }

  // 5. Candidatures reçues par Senegal Construction SARL.
  const titreSC = { 'Responsable atelier couture': 'Responsable atelier couture' };
  for (const c of CANDIDATURES_ENTREPRISE_INITIAL) {
    const { id, offre, date, statut, lettre, ...candidat } = c;
    const fiche = ficheAnnuaire('chercheur', c.nom);
    candidatures.push({
      offreCle: trouver(titreSC[offre] ?? offre, SC), candidatEmail: emailAnnuaire('chercheur', c.nom),
      candidat: { ...candidat, ...(fiche?.photo ? { photo: fiche.photo } : {}) },
      statut, ...suiviCandidat(statut), embauche: false, motif: null, date: dateIso(date), lettre,
    });
  }

  // 6. Candidatures de l’admin chez les autres entreprises (les deux de Senegal Construction sont déjà là).
  const OFFRE_ADMIN = { 'Couturière atelier': ['Couturière atelier', 'Atelier Couture Nationale'] };
  for (const c of CANDIDATURES_ADMIN_INITIAL) {
    if (c.entreprise.startsWith('Senegal Construction')) continue;
    const { id, offre, entreprise, date, statut, lettre, ...candidat } = c;
    const [titre, nomEntreprise] = OFFRE_ADMIN[offre] ?? [offre, NOMS_ANNUAIRE[entreprise] ?? entreprise];
    const fiche = ficheAnnuaire('chercheur', c.nom);
    candidatures.push({
      offreCle: trouver(titre, nomEntreprise), candidatEmail: emailAnnuaire('chercheur', c.nom),
      candidat: { ...candidat, ...(fiche?.photo ? { photo: fiche.photo } : {}) },
      statut, ...suiviCandidat(statut), embauche: false, motif: null, date: dateIso(date), lettre,
    });
  }

  candidatures.forEach((c, i) => { c.ordre = i + 1; });
  const sansOffre = candidatures.filter((c) => !c.offreCle);
  if (sansOffre.length) throw new Error(`Candidatures sans offre : ${sansOffre.map((c) => c.candidat.nom).join(', ')}`);
  return { offres, candidatures };
}
