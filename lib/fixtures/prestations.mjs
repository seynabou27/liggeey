/* Données de test : services, missions, avis et réalisations des prestataires, repris tels quels du prototype.

   - Mamadou Ndiaye (personnage prestataire) : SERVICES_INITIAL, MISSIONS_INITIAL, REVIEWS_DATA, PORTFOLIO_REALISATIONS ;
   - écrans de l’admin : SERVICES_ADMIN_INITIAL et MISSIONS_ADMIN_INITIAL (prestataires et clients sans compte) ;
   - avis des profils de « Trouver un prestataire » (lib/fixtures/recherche.mjs).
   Avec le serveur, construirePrestationsTest() les range dans une seule base (tables services, missions, avis) :
   l’écran du prestataire reste identique, l’admin voit tout. Sans serveur (Storybook), le prototype les affiche directement. */

import { PERSONNAGES, COMPTES_RECHERCHE } from './comptes.mjs';
import { PRESTATAIRES_SEARCH } from './recherche.mjs';

export const SERVICES_INITIAL = [
  { id: "elec-bat", nom: "Électricité bâtiment", tag: "Installation", tarifBase: "25 000 FCFA", note: 4.5, missions: 15, disponible: true, description: "Installation, réparation et mise aux normes de systèmes électriques résidentiels et commerciaux. Câblage complet, pose de tableaux électriques, installation de prises et éclairage, dépannage urgent.", tarifDeplacement: "5 000 FCFA", tarifSimple: "15 000 - 25 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar, Pikine, Guédiawaye, Rufisque", disponibilite: "Du lundi au samedi, 8 h – 18 h | Urgences 24 h/7", avis: [{ auteur: "Fatou Sarr", note: 5, commentaire: "Excellent travail, rapide et soigné" }, { auteur: "Ousmane Ba", note: 4, commentaire: "Bon prestataire, ponctuel" }] },
  { id: "cablage", nom: "Câblage réseau", tag: "Câblage réseau", tarifBase: "50 000 FCFA", note: 4.8, missions: 8, disponible: true, description: "Installation et maintenance de réseaux informatiques et de télécommunication pour bureaux et résidences.", tarifDeplacement: "5 000 FCFA", tarifSimple: "40 000 - 60 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar", disponibilite: "Du lundi au samedi, 8 h – 18 h", avis: [{ auteur: "Aminata Diop", note: 5, commentaire: "Très satisfaite du câblage de mon bureau" }] },
  { id: "depannage", nom: "Dépannage électrique", tag: "Dépannage", tarifBase: "15 000 FCFA", note: 4.6, missions: 32, disponible: false, description: "Intervention rapide en cas de panne électrique, urgences comprises, 24 h/24 et 7j/7.", tarifDeplacement: "5 000 FCFA", tarifSimple: "10 000 - 20 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar, Guédiawaye", disponibilite: "Urgences 24 h/7", avis: [{ auteur: "Cheikh Fall", note: 5, commentaire: "Intervention rapide en urgence" }] },
  { id: "solaire", nom: "Installation solaire", tag: "Énergie solaire", tarifBase: "150 000 FCFA", note: 4.4, missions: 5, disponible: true, description: "Pose et raccordement de panneaux solaires domestiques.", tarifDeplacement: "10 000 FCFA", tarifSimple: "120 000 - 180 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar, Thiès", disponibilite: "Du lundi au vendredi, 8 h – 17 h", avis: [] },
  { id: "maintenance", nom: "Maintenance préventive", tag: "Maintenance", tarifBase: "20 000 FCFA", note: 4.7, missions: 12, disponible: false, description: "Contrôle et entretien périodique des installations électriques.", tarifDeplacement: "5 000 FCFA", tarifSimple: "15 000 - 25 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar", disponibilite: "Du lundi au samedi, 8 h – 18 h", avis: [] },
  { id: "domotique", nom: "Installation domotique", tag: "Domotique", tarifBase: "60 000 FCFA", note: 4.9, missions: 22, disponible: true, description: "Pilotage de l’éclairage, des volets et de la climatisation depuis un téléphone ou un interrupteur central.", tarifDeplacement: "5 000 FCFA", tarifSimple: "60 000 - 90 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar, Pikine", disponibilite: "Du lundi au samedi, 8 h – 18 h", avis: [] },
  { id: "eclairage", nom: "Éclairage LED", tag: "Éclairage", tarifBase: "20 000 FCFA", note: 4.3, missions: 18, disponible: true, description: "Remplacement de l’éclairage par des LED basse consommation, à l’intérieur comme à l’extérieur.", tarifDeplacement: "5 000 FCFA", tarifSimple: "20 000 - 45 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar, Thiès", disponibilite: "Du lundi au samedi, 8 h – 18 h", avis: [] },
  { id: "normes", nom: "Mise aux normes électriques", tag: "Mise aux normes", tarifBase: "40 000 FCFA", note: 4.6, missions: 9, disponible: true, description: "Diagnostic de l’installation et mise en conformité avec la norme NF C 15-100, avec un rapport remis au client.", tarifDeplacement: "5 000 FCFA", tarifSimple: "40 000 - 65 000 FCFA", tarifComplete: "Sur devis", zone: "Dakar", disponibilite: "Du lundi au vendredi, 8 h – 17 h", avis: [] },
  { id: "formation-elec", nom: "Formation électricité", tag: "Formation", tarifBase: "75 000 FCFA", note: 5.0, missions: 2, disponible: true, description: "Initiation aux normes électriques et aux gestes de sécurité pour particuliers et professionnels.", tarifDeplacement: "—", tarifSimple: "75 000 FCFA / session", tarifComplete: "Sur devis (groupe)", zone: "Dakar", disponibilite: "Sur rendez-vous", avis: [] },
];

export const MISSIONS_INITIAL = [
  { id: "m1", titre: "Installation électrique complète", client: "Fatou Sarr", ville: "Dakar Plateau", budget: "85 000 FCFA", dateDemande: "Aujourd’hui, 10 h 30", statut: "En attente", description: "Le client souhaite une installation électrique complète pour un appartement de 4 pièces. Travaux incluant le câblage, la pose du tableau électrique, l’installation des prises et interrupteurs, et la mise en conformité.", type: "Installation complète", lieu: "Rue 10, Dakar Plateau", dateSouhaitee: "1er septembre 2026", dureeEstimee: "3 jours", telephone: "+221 77 123 45 67", email: "fatou.sarr@email.sn", membreDepuis: "Mars 2025", missionsPrecedentes: 2 },
  { id: "m2", titre: "Réparation prise défectueuse", client: "Ibrahima Diallo", ville: "Médina", budget: "15 000 FCFA", dateDemande: "Aujourd’hui, 5 h 15", statut: "En attente", description: "Une prise électrique dans la cuisine ne fonctionne plus et présente un léger échauffement. Intervention rapide souhaitée par sécurité.", type: "Dépannage", lieu: "Médina, Dakar", dateSouhaitee: "Dès que possible", dureeEstimee: "2 heures", telephone: "+221 77 456 78 90", email: "ibrahima.diallo@email.sn", membreDepuis: "Janvier 2024", missionsPrecedentes: 5 },
  { id: "m3", titre: "Câblage bureau 3 pièces", client: "Aminata Diop", ville: "Almadies", budget: "120 000 FCFA", dateDemande: "Hier, 9 h 10", statut: "Acceptée", description: "Câblage réseau et électrique complet pour un bureau de 3 pièces destiné à une petite entreprise.", type: "Câblage réseau", lieu: "Almadies, Dakar", dateSouhaitee: "5 septembre 2026", dureeEstimee: "2 jours", telephone: "+221 76 234 56 78", email: "aminata.diop@email.sn", membreDepuis: "Juin 2024", missionsPrecedentes: 1 },
  { id: "m4", titre: "Mise aux normes tableau", client: "Cheikh Fall", ville: "Parcelles Assainies", budget: "65 000 FCFA", dateDemande: "Aujourd’hui, 8 h 45", statut: "En cours", description: "Le tableau électrique doit être mis aux normes NF C 15-100 suite à un contrôle d’assurance.", type: "Mise aux normes", lieu: "Parcelles Assainies, Dakar", dateSouhaitee: "En cours", dureeEstimee: "1 jour", telephone: "+221 77 345 67 89", email: "cheikh.fall2@email.sn", membreDepuis: "Février 2023", missionsPrecedentes: 4 },
  { id: "m5", titre: "Installation éclairage LED", client: "Mariama Sow", ville: "Ouakam", budget: "45 000 FCFA", dateDemande: "Il y a 1 semaine", statut: "Terminée", description: "Remplacement de l’éclairage traditionnel par des LED basse consommation dans toute la maison.", type: "Installation", lieu: "Ouakam, Dakar", dateSouhaitee: "Terminée", dureeEstimee: "1 jour", telephone: "+221 76 567 89 01", email: "mariama.sow@email.sn", membreDepuis: "Mai 2022", missionsPrecedentes: 3 },
  { id: "m6", titre: "Dépannage urgent tableau", client: "Ousmane Ba", ville: "Médina", budget: "20 000 FCFA", dateDemande: "Il y a 2 jours", statut: "En attente", description: "Coupure générale récurrente sur le tableau électrique, intervention urgente demandée.", type: "Dépannage urgent", lieu: "Médina, Dakar", dateSouhaitee: "Dès que possible", dureeEstimee: "3 heures", telephone: "+221 78 678 90 12", email: "ousmane.ba@email.sn", membreDepuis: "Août 2024", missionsPrecedentes: 0 },
  { id: "m7", titre: "Maintenance annuelle installation", client: "Khady Touré", ville: "Liberté 6", budget: "30 000 FCFA", dateDemande: "Il y a 3 jours", statut: "Acceptée", description: "Contrôle et entretien annuel de l’installation électrique d’une villa.", type: "Maintenance", lieu: "Liberté 6, Dakar", dateSouhaitee: "10 septembre 2026", dureeEstimee: "1 jour", telephone: "+221 77 789 01 23", email: "khady.toure@email.sn", membreDepuis: "Mars 2021", missionsPrecedentes: 6 },
  { id: "m8", titre: "Installation panneaux solaires", client: "Babacar Niang", ville: "Ngor", budget: "200 000 FCFA", dateDemande: "Il y a 2 semaines", statut: "Terminée", description: "Installation d’un kit solaire domestique avec raccordement au tableau existant.", type: "Installation", lieu: "Ngor, Dakar", dateSouhaitee: "Terminée", dureeEstimee: "4 jours", telephone: "+221 76 890 12 34", email: "babacar.niang@email.sn", membreDepuis: "Octobre 2023", missionsPrecedentes: 2 },
];

export const REVIEWS_DATA = [
  { auteur: "Fatou Sarr", service: "Installation électrique complète", note: 5, date: "il y a 3 jours", commentaire: "Excellent travail, intervention rapide et propre. Je recommande vivement." },
  { auteur: "Ibrahima Diallo", service: "Réparation prise défectueuse", note: 4, date: "il y a 1 semaine", commentaire: "Bon travail, ponctuel et de bon conseil." },
  { auteur: "Aminata Diop", service: "Câblage réseau", note: 5, date: "il y a 2 semaines", commentaire: "Très satisfaite, tout fonctionne parfaitement." },
  { auteur: "Cheikh Fall", service: "Mise aux normes tableau", note: 5, date: "il y a 3 semaines", commentaire: "Sérieux, professionnel et de bon conseil." },
  { auteur: "Mariama Sow", service: "Installation éclairage LED", note: 5, date: "il y a 1 mois", commentaire: "Rapide et soigné, je referai appel à lui." },
  { auteur: "Ousmane Ba", service: "Dépannage urgent tableau", note: 3, date: "il y a 2 mois", commentaire: "Correct mais un léger retard sur le planning initial." },
];

export const PORTFOLIO_REALISATIONS = [
  { id: "r1", titre: "Installation tableau électrique — Villa Almadies", photo: "/images/plateforme/realisations/realisation-1.jpg", date: "Juillet 2026", lieu: "Almadies, Dakar", description: "Installation complète d’un tableau électrique neuf pour une villa de 5 pièces, avec mise aux normes NF C 15-100." },
  { id: "r2", titre: "Panneaux solaires — Résidence Ngor", photo: "/images/plateforme/realisations/realisation-2.jpg", date: "Juin 2026", lieu: "Ngor, Dakar", description: "Pose et raccordement d’un kit solaire domestique de 3kW avec onduleur." },
  { id: "r3", titre: "Câblage réseau — Bureau Plateau", photo: "/images/plateforme/realisations/realisation-3.jpg", date: "Mai 2026", lieu: "Plateau, Dakar", description: "Câblage réseau complet pour un open-space de 12 postes de travail." },
  { id: "r4", titre: "Mise aux normes — Immeuble Médina", photo: "/images/plateforme/realisations/realisation-4.jpg", date: "Avril 2026", lieu: "Médina, Dakar", description: "Mise en conformité de l’installation électrique d’un immeuble de 4 étages suite à un contrôle d’assurance." },
  { id: "r5", titre: "Dépannage urgence — Appartement Sacré-Cœur", photo: "/images/plateforme/realisations/realisation-5.jpg", date: "Mars 2026", lieu: "Sacré-Cœur, Dakar", description: "Intervention d’urgence suite à une coupure générale, remplacement du disjoncteur principal." },
  { id: "r6", titre: "Éclairage extérieur — Villa Ouakam", photo: "/images/plateforme/realisations/realisation-6.jpg", date: "Février 2026", lieu: "Ouakam, Dakar", description: "Installation d’un éclairage extérieur basse consommation pour un jardin et une allée." },
  { id: "r7", titre: "Installation domotique — Résidence Fann", photo: "/images/plateforme/realisations/realisation-7.jpg", date: "Janvier 2026", lieu: "Fann, Dakar", description: "Mise en place d’un système domotique pour la gestion de l’éclairage et des volets roulants." },
  { id: "r8", titre: "Rénovation électrique complète — Maison Yoff", photo: "/images/plateforme/realisations/realisation-8.jpg", date: "Décembre 2025", lieu: "Yoff, Dakar", description: "Rénovation complète de l’installation électrique d’une maison ancienne, câblage neuf de bout en bout." },
];

export const SERVICES_ADMIN_INITIAL = [
  { id: "sa1", prestataire: "Moussa Diop", service: "Plomberie générale", categorie: "Plomberie", tarif: "15 000 FCFA/h", statut: "Actif", date: "12 avril 2026", metier: "Plombier qualifié", experience: "5 ans d’expérience", description: "Service complet d’installation, de réparation et de dépannage de plomberie générale. Intervention sur fuites d’eau, débouchage de canalisations, pose de sanitaires, chauffe-eau et raccordements divers. Travail soigné et respect des normes de sécurité.", tarifHoraire: "15 000 FCFA / heure", forfaitInstallation: "45 000 FCFA", zones: ["Dakar Ville", "Pikine", "Guédiawaye", "Rufisque"], devisRecus: 47, missionsTerminees: 38, note: 4.5, avis: [{ title: "Amadou Bamba", sub: "Intervention rapide pour une fuite d’eau urgente. Très professionnel !", value: "5/5" }, { title: "Khady Sy", sub: "Installation propre du nouveau lavabo. Service fiable et courtois.", value: "4/5" }] },
  { id: "sa2", prestataire: "Fatou Cissé", service: "Couture traditionnelle", categorie: "Couture", tarif: "25 000 FCFA/forfait", statut: "Actif", date: "8 avril 2026", metier: "Couturière", experience: "10 ans d’expérience", description: "Confection de vêtements traditionnels sur mesure.", tarifHoraire: "—", forfaitInstallation: "25 000 FCFA / pièce", zones: ["Dakar"], devisRecus: 30, missionsTerminees: 25, note: 4.7, avis: [] },
  { id: "sa3", prestataire: "Ibrahima Diallo", service: "Installation & dépannage électrique", categorie: "Électricité", tarif: "12 000 FCFA/h", statut: "En pause", date: "5 avril 2026", metier: "Électricien", experience: "6 ans d’expérience", description: "Installation et dépannage électrique résidentiel.", tarifHoraire: "12 000 FCFA / heure", forfaitInstallation: "—", zones: ["Saint-Louis"], devisRecus: 20, missionsTerminees: 15, note: 4.6, avis: [] },
  { id: "sa4", prestataire: "Amadou Sow", service: "Rénovation de maison", categorie: "Maçonnerie", tarif: "35 000 FCFA/jour", statut: "Actif", date: "30 mars 2026", metier: "Maçon", experience: "8 ans d’expérience", description: "Travaux de rénovation complète de maisons.", tarifHoraire: "—", forfaitInstallation: "35 000 FCFA / jour", zones: ["Dakar"], devisRecus: 25, missionsTerminees: 20, note: 4.8, avis: [] },
  { id: "sa5", prestataire: "Khady Ndiaye", service: "Tresses & soins capillaires", categorie: "Esthétique", tarif: "10 000 FCFA/forfait", statut: "Actif", date: "24 mars 2026", metier: "Coiffeuse", experience: "7 ans d’expérience", description: "Tresses, soins et coiffures pour femmes.", tarifHoraire: "—", forfaitInstallation: "10 000 FCFA / prestation", zones: ["Dakar"], devisRecus: 40, missionsTerminees: 35, note: 4.9, avis: [] },
  { id: "sa6", prestataire: "Ousmane Fall", service: "Fabrication de meubles", categorie: "Menuiserie", tarif: "150 000 FCFA/forfait", statut: "Suspendu", date: "15 mars 2026", metier: "Menuisier", experience: "12 ans d’expérience", description: "Fabrication de meubles sur mesure.", tarifHoraire: "—", forfaitInstallation: "150 000 FCFA / meuble", zones: ["Dakar"], devisRecus: 10, missionsTerminees: 8, note: 4.5, avis: [] },
  { id: "sa7", prestataire: "Babacar Gueye", service: "Peinture intérieure/extérieure", categorie: "Peinture", tarif: "8 000 FCFA/h", statut: "Actif", date: "10 mars 2026", metier: "Peintre", experience: "5 ans d’expérience", description: "Peinture intérieure et extérieure de bâtiments.", tarifHoraire: "8 000 FCFA / heure", forfaitInstallation: "—", zones: ["Dakar"], devisRecus: 18, missionsTerminees: 14, note: 4.4, avis: [] },
  { id: "sa8", prestataire: "Mariama Sarr", service: "Entretien & réparation climatisation", categorie: "Froid et climatisation", tarif: "20 000 FCFA/forfait", statut: "En pause", date: "2 mars 2026", metier: "Technicienne froid", experience: "6 ans d’expérience", description: "Entretien et réparation de climatiseurs.", tarifHoraire: "—", forfaitInstallation: "20 000 FCFA / intervention", zones: ["Dakar"], devisRecus: 22, missionsTerminees: 18, note: 4.6, avis: [] },
];

export const MISSIONS_ADMIN_INITIAL = [
  { id: "mia1", refId: "M-2026-041", description: "Réparation fuite d’eau urgente", prestataire: "Moussa Diop", client: "Alioune Sow", service: "Plomberie", statut: "En cours", montant: "45 000 FCFA", dateDebut: "15 avril 2026 à 9 h", dateFin: "15 avril 2026 à 13 h", duree: "4 heures", statutPaiement: "En attente", historique: [{ label: "Mission créée et devis validé", meta: "14 avril 2026 à 15 h 30 · Par Alioune Sow" }, { label: "Prestataire assigné", meta: "14 avril 2026 à 16 h · Moussa Diop" }, { label: "Début des travaux validé", meta: "15 avril 2026 à 9 h 15 · Par le prestataire" }] },
  { id: "mia2", refId: "M-2026-039", description: "Couture de rideaux sur mesure", prestataire: "Fatou Cissé", client: "Awa Ndiaye", service: "Couture", statut: "Terminée", montant: "65 000 FCFA", dateDebut: "10 avril 2026 à 10 h", dateFin: "12 avril 2026 à 17 h", duree: "2 jours", statutPaiement: "Payé", historique: [{ label: "Mission créée et devis validé", meta: "9 avril 2026 à 11 h · Par Awa Ndiaye" }, { label: "Mission terminée", meta: "12 avril 2026 à 17 h · Par le prestataire" }] },
  { id: "mia3", refId: "M-2026-038", description: "Installation tableau électrique", prestataire: "Ibrahima Diallo", client: "Dakar Bâtiment", service: "Électricité", statut: "Terminée", montant: "80 000 FCFA", dateDebut: "5 avril 2026 à 8 h", dateFin: "5 avril 2026 à 16 h", duree: "8 heures", statutPaiement: "Payé", historique: [] },
  { id: "mia4", refId: "M-2026-035", description: "Construction mur de clôture", prestataire: "Amadou Sow", client: "Modou Fall", service: "Maçonnerie", statut: "En attente", montant: "120 000 FCFA", dateDebut: "20 avril 2026 à 8 h", dateFin: "25 avril 2026 à 18 h", duree: "5 jours", statutPaiement: "En attente", historique: [] },
  { id: "mia5", refId: "M-2026-032", description: "Peinture façade extérieure", prestataire: "Babacar Gueye", client: "Seynabou Diop", service: "Peinture", statut: "Annulée", montant: "35 000 FCFA", dateDebut: "—", dateFin: "—", duree: "—", statutPaiement: "Annulé", historique: [] },
  { id: "mia6", refId: "M-2026-030", description: "Entretien climatiseur split", prestataire: "Mariama Sarr", client: "Pathé Gueye", service: "Climatisation", statut: "Terminée", montant: "20 000 FCFA", dateDebut: "1er avril 2026 à 9 h", dateFin: "1er avril 2026 à 11 h", duree: "2 heures", statutPaiement: "Payé", historique: [] },
  { id: "mia7", refId: "M-2026-027", description: "Soudure structure métallique", prestataire: "Cheikh Ndiaye", client: "Gorgui Diouf", service: "Soudure", statut: "Terminée", montant: "45 000 FCFA", dateDebut: "20 mars 2026 à 8 h", dateFin: "21 mars 2026 à 17 h", duree: "2 jours", statutPaiement: "Payé", historique: [] },
  { id: "mia8", refId: "M-2026-025", description: "Tresses et soins capillaires", prestataire: "Khady Ndiaye", client: "Aicha Cissé", service: "Esthétique", statut: "Terminée", montant: "10 000 FCFA", dateDebut: "15 mars 2026 à 10 h", dateFin: "15 mars 2026 à 12 h", duree: "2 heures", statutPaiement: "Payé", historique: [] },
];


/** Champs du prototype gardés dans donnees (sans colonne dédiée). */
const sauf = (o, cles) => Object.fromEntries(Object.entries(o).filter(([k]) => !cles.includes(k)));

/** Lignes des tables services, missions et avis. */
export function construirePrestationsTest() {
  const mamadou = PERSONNAGES.find((p) => p.profil === "prestataire");
  const services = [
    ...SERVICES_INITIAL.map((s) => ({
      prestataireEmail: mamadou.email,
      prestataireNom: mamadou.nom,
      nom: s.nom,
      categorie: s.tag,
      tarifBase: s.tarifBase,
      disponible: s.disponible,
      suspendu: false,
      donnees: { ...sauf(s, ["id", "nom", "tag", "tarifBase", "disponible"]), cle: s.id },
    })),
    ...SERVICES_ADMIN_INITIAL.map(({ id, ...r }) => ({
      prestataireEmail: null,
      prestataireNom: r.prestataire,
      nom: r.service,
      categorie: r.categorie,
      tarifBase: r.tarif,
      disponible: r.statut === "Actif",
      suspendu: r.statut === "Suspendu",
      donnees: { admin: sauf(r, ["statut"]) },
    })),
  ].map((s, i) => ({ ...s, ordre: i + 1 }));

  const missions = [
    ...MISSIONS_INITIAL.map((m) => ({
      prestataireEmail: mamadou.email,
      prestataireNom: mamadou.nom,
      clientNom: m.client,
      titre: m.titre,
      description: m.description,
      budget: m.budget,
      statut: m.statut,
      donnees: { ...sauf(m, ["id", "titre", "client", "description", "budget", "statut"]), cle: m.id },
    })),
    ...MISSIONS_ADMIN_INITIAL.map(({ id, ...r }) => ({
      prestataireEmail: null,
      prestataireNom: r.prestataire,
      clientNom: r.client,
      titre: r.description,
      description: r.description,
      budget: r.montant,
      statut: r.statut,
      donnees: { admin: sauf(r, ["statut", "statutPaiement"]), statutPaiement: r.statutPaiement },
    })),
  ].map((m, i) => ({ ...m, ordre: i + 1 }));

  const emailRecherche = new Map(COMPTES_RECHERCHE.map((c) => [c.details.recherche, c.email]));
  const avis = [
    ...REVIEWS_DATA.map((a) => ({ prestataireEmail: mamadou.email, ...a })),
    ...PRESTATAIRES_SEARCH.flatMap((p) => p.avis.map((a) => ({ prestataireEmail: emailRecherche.get(p.id), service: null, ...a }))),
  ].map((a, i) => ({ ...a, ordre: i + 1 }));

  return { services, missions, avis };
}
