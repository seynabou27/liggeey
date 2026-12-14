/* Données de test : les profils de « Trouver un prestataire » (espace entreprise), repris tels quels du prototype.
   Avec le serveur, chacun devient un compte prestataire de test (lib/fixtures/comptes.mjs, e-mail en .pro@) :
   il apparaît dans la recherche des entreprises et reçoit leurs propositions de mission.
   PREMIUM_PRESTATAIRES et PRESTATAIRES_REGULARISES : badges affichés (identifiants p1 à p6). */

export const PRESTATAIRES_SEARCH = [
  {
    id: "p1", nom: "Amadou Niang", photo: "/images/plateforme/portraits/amadou-niang.jpg", metier: "Électricien bâtiment", localisation: "Dakar, Plateau", experience: "10 ans d’expérience", note: 4.8, disponible: true,
    telephone: "+221 76 456 78 90", email: "amadou.niang@email.sn",
    timeline: [
      { poste: "Chef d’équipe électricité", periode: "2020 – Présent", lieu: "Senegal Construction", description: "Supervision des chantiers de câblage résidentiels et gestion d’une équipe de 5 électriciens." },
      { poste: "Électricien senior", periode: "2016 – 2020", lieu: "BTP Dakar", description: "Diagnostic de pannes complexes et réalisation de plans électriques pour bâtiments tertiaires." },
      { poste: "Électricien", periode: "2014 – 2016", lieu: "Artisan Elec", description: "Travaux d’installation courants forts et faibles en rénovation immobilière." },
    ],
    competences: ["Installation électrique", "Normes NF C 15-100", "Câblage industriel", "Domotique", "Lecture de plans", "Habilitation B2V"],
    avis: [
      { auteur: "Moussa Sy", date: "12 mai 2026", note: 5, commentaire: "Excellent travail sur mon chantier à Mermoz. Amadou est très professionnel et respecte les normes." },
      { auteur: "Fatoumata Diop", date: "28 avril 2026", note: 5, commentaire: "Disponible et compétent. A rapidement résolu un problème de court-circuit complexe." },
    ],
    certifications: ["Habilitation électrique B2V / BR / BC", "CAP électricien – Lycée technique de Dakar", "Attestation de formation sécurité chantier BTP"],
  },
  { id: "p2", nom: "Fatou Mbaye", photo: "/images/plateforme/portraits/fatou-mbaye.jpg", metier: "Plombière sanitaire", localisation: "Thiès", experience: "6 ans d’expérience", note: 4.5, disponible: true, telephone: "+221 77 567 89 01", email: "fatou.mbaye@email.sn", timeline: [{ poste: "Plombière sanitaire", periode: "2020 – Présent", lieu: "Indépendante", description: "Installation et dépannage sanitaire pour particuliers et professionnels." }], competences: ["Plomberie sanitaire", "Diagnostic de panne"], avis: [{ auteur: "Cheikh Ba", date: "3 mai 2026", note: 5, commentaire: "Très efficace et de bon conseil." }], certifications: ["CAP Plomberie sanitaire et thermique"] },
  { id: "p3", nom: "Cheikh Fall", photo: "/images/plateforme/portraits/cheikh-fall.jpg", metier: "Électricien industriel", localisation: "Dakar, Plateau", experience: "12 ans d’expérience", note: 4.9, disponible: false, telephone: "+221 78 678 90 12", email: "cheikh.fall3@email.sn", timeline: [{ poste: "Électricien industriel", periode: "2018 – Présent", lieu: "Industries Sénégal", description: "Maintenance électrique de lignes de production industrielles." }], competences: ["Électricité industrielle", "Automatisme", "Normes NF C 15-100"], avis: [{ auteur: "Senegal Construction SARL", date: "20 avril 2026", note: 5, commentaire: "Intervention rapide et de très haute qualité." }], certifications: ["BTS électrotechnique", "Habilitation B2V/BR"] },
  { id: "p4", nom: "Mariama Seck", photo: "/images/plateforme/portraits/mariama-seck.jpg", metier: "Couturière", localisation: "Saint-Louis", experience: "8 ans d’expérience", note: 4.7, disponible: true, telephone: "+221 76 789 01 23", email: "mariama.seck@email.sn", timeline: [{ poste: "Couturière", periode: "2017 – Présent", lieu: "Atelier Seck", description: "Confection et retouche de vêtements sur mesure." }], competences: ["Couture sur mesure", "Retouches"], avis: [{ auteur: "Awa Diallo", date: "15 avril 2026", note: 5, commentaire: "Travail soigné et délais respectés." }], certifications: ["Certificat de qualification professionnelle en couture"] },
  { id: "p5", nom: "Ibrahima Gueye", photo: "/images/plateforme/portraits/ibrahima-gueye.jpg", metier: "Menuisier ébéniste", localisation: "Dakar, Plateau", experience: "15 ans d’expérience", note: 4.6, disponible: true, telephone: "+221 77 890 12 34", email: "ibrahima.gueye@email.sn", timeline: [{ poste: "Menuisier ébéniste", periode: "2015 – Présent", lieu: "Atelier Gueye", description: "Fabrication de mobilier sur mesure pour particuliers et entreprises." }], competences: ["Menuiserie", "Ébénisterie", "Finitions bois"], avis: [{ auteur: "Khady Touré", date: "2 avril 2026", note: 5, commentaire: "Un vrai artisan, travail impeccable." }], certifications: ["CAP Menuiserie du bâtiment"] },
  { id: "p6", nom: "Ousmane Diaw", photo: "/images/plateforme/portraits/ousmane-diaw.jpg", metier: "Soudeur TIG/MIG", localisation: "Thiès", experience: "7 ans d’expérience", note: 4.4, disponible: false, telephone: "+221 78 901 23 45", email: "ousmane.diaw@email.sn", timeline: [{ poste: "Soudeur TIG/MIG", periode: "2019 – Présent", lieu: "Industries Sénégal", description: "Soudure de structures métalliques industrielles." }], competences: ["Soudure TIG", "Soudure MIG"], avis: [{ auteur: "Babacar Niang", date: "18 mars 2026", note: 4, commentaire: "Bon travail, quelques retards sur le planning." }], certifications: ["Certificat de soudage industriel"] },
];

export const PREMIUM_PRESTATAIRES = new Set(["p1", "p3", "p5"]);

export const PRESTATAIRES_REGULARISES = new Set(["p1", "p3", "p4", "p5"]);
