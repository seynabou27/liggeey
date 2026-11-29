/**
 * Configuration générale du site.
 *
 * ⚠️ VALEURS PROVISOIRES : les mentions légales ci-dessous sont déduites du
 * mémoire. À faire valider avant la mise en ligne (liste complète dans README.md).
 * Le WhatsApp, l’e-mail, l’adresse et les horaires du bureau sont les vrais.
 */
export const site = {
  nom: 'LIGGEEY',
  slogan: "Rendons l’insertion plus facile et plus juste.",
  description:
    "LIGGEEY, plateforme sénégalaise d’insertion professionnelle : offres vérifiées, valorisation des compétences et accompagnement humain pour les talents, les indépendants et les entreprises.",
  url: process.env.NEXT_PUBLIC_SITE_URL || 'https://liggeey.sn',
  // Plateforme intégrée au site (/plateforme). Mettre l’adresse de l’app quand elle sera déployée à part.
  appUrl: process.env.NEXT_PUBLIC_APP_URL || '/plateforme',

  contact: {
    whatsapp: '221778856131', // format wa.me : indicatif + numéro, sans « + » ni espaces
    whatsappAffiche: '+221 77 885 61 31',
    email: 'liggeey.sn@gmail.com', // Boîte provisoire. Avec le domaine : contact@liggeey.sn, redirigée vers cette boîte.
    // Pied de page : une icône par réseau qui a une adresse (noms reconnus : LinkedIn, Facebook,
    // Instagram, TikTok, YouTube, X ; voir components/ui/IconeReseau.jsx). Sans adresse, l’icône s’affiche sans lien.
    reseaux: [
      { nom: 'LinkedIn', url: '' },
      { nom: 'Facebook', url: '' },
      { nom: 'Instagram', url: '' },
      { nom: 'TikTok', url: '' },
    ],
  },

  bureau: {
    nom: "Bureau d’accueil LIGGEEY",
    adresse: 'Scat Urbam, rue GY-02',
    ville: 'Dakar',
    pays: 'Sénégal',
    horaires: [
      { jours: 'Du lundi au vendredi', heures: '8 h 30 – 13 h et 14 h – 17 h 30' },
      { jours: 'Le samedi', heures: '9 h – 12 h' },
    ],
    horairesCourts: 'Lun.–ven. 8 h 30 – 17 h 30 (pause 13 h – 14 h) · sam. 9 h – 12 h',
  },

  delais: {
    demo: 'sous 48 h ouvrées',
    contact: 'sous 24 h ouvrées',
    verification: '48 h ouvrées',
  },

  legal: {
    raisonSociale: 'LIGGEEY SARL',
    capital: '1 000 000 FCFA',
    siege: 'Hann Maristes 1, Îlot J, Villa n° 63, Dakar',
    ninea: "En cours d’attribution",
    rccm: "En cours d’attribution",
    directionPublication: 'La gérante de LIGGEEY SARL',
    hebergeur: 'Vercel Inc.',
    miseAJour: '15 octobre 2026',
  },
};
