/* Données de test : Cap Métier et mentorat, reprises telles quelles du prototype.

   - MENTORS : les mentors présentés aux chercheurs ; le premier, Cheikh Fall, est le personnage mentor
     (compte cheikh.fall@, details.mentorCle = « cheikh-fall ») ;
   - JEUNES_CAP_INITIAL : les jeunes suivis ; Mame Diarra Sène est le personnage Cap Métier ;
   - SEANCES_INITIAL, NOTES_MENTORAT_INITIAL : séances et comptes rendus du mentor de démo.
   Avec le serveur, construireCapTest() les range dans les tables cap_jeunes, mentorat_seances et mentorat_notes,
   avec les identifiants du prototype (« cheikh-fall », « mame-diarra-sene »). */

import { PERSONNAGES } from './comptes.mjs';

export const MENTORS = [
  { id: "cheikh-fall", nom: "Cheikh Fall", role: "Responsable RH", exp: 12, photo: "/images/plateforme/portraits/cheikh-fall-cadre.jpg", tagline: "Accompagne des jeunes diplômés depuis 8 ans sur la préparation aux entretiens et la construction de parcours.", competences: ["Préparation entretien", "Rédaction CV", "Orientation professionnelle", "Négociation salariale", "Personal branding", "Réseautage", "Gestion du stress", "Prise de parole"], stats: { mentores: 24, note: "4,8/5", anciennete: "3 ans", heures: 156 }, historique: [
      { date: "30 juillet 2026", note: "Simulation d’entretien pour le poste de Chargée de clientèle chez Ndiambour Télécom. Point à travailler : structurer les réponses avec la méthode STAR." },
      { date: "18 juillet 2026", note: "Relecture du CV : mise en avant des compétences Excel et suppression des expériences non pertinentes." },
      { date: "2 juillet 2026", note: "Premier échange : définition des secteurs ciblés (banque, télécoms) et du rythme de candidatures." },
    ], documents: [
      { nom: "Guide de préparation aux entretiens.pdf", meta: "PDF · 15 mars 2026" },
      { nom: "Template CV professionnel.docx", meta: "DOCX · 2 avril 2026" },
      { nom: "Liste des entreprises qui recrutent.xlsx", meta: "XLSX · 20 juin 2026" },
    ], prochainRdv: "Jeudi 11 août 2026 · 15 h – 16 h" },
  { id: "aminata-ndiaye", nom: "Aminata Ndiaye", role: "Directrice marketing", exp: 15, photo: "/images/plateforme/portraits/aminata-ndiaye-cadre.jpg" },
  { id: "moussa-diop", nom: "Moussa Diop", role: "Ingénieur logiciel", exp: 10, photo: "/images/plateforme/portraits/moussa-diop-cadre.jpg" },
  { id: "fatou-sarr", nom: "Fatou Sarr", role: "Consultante finance", exp: 18, photo: "/images/plateforme/portraits/fatou-sarr-cadre.jpg" },
  { id: "ousmane-ba", nom: "Ousmane Ba", role: "Chef de projet", exp: 8, photo: "/images/plateforme/portraits/ousmane-ba-cadre.jpg" },
  { id: "mariama-sow", nom: "Mariama Sow", role: "Avocate d’affaires", exp: 14, photo: "/images/plateforme/portraits/mariama-sow-cadre.jpg" },
  { id: "ibrahima-diallo", nom: "Ibrahima Diallo", role: "Architecte", exp: 20, photo: "/images/plateforme/portraits/ibrahima-diallo-cadre.jpg" },
  { id: "aissatou-dia", nom: "Aissatou Dia", role: "Data scientist", exp: 7, photo: "/images/plateforme/portraits/aissatou-dia-cadre.jpg" },
  { id: "papa-seck", nom: "Papa Seck", role: "Entrepreneur", exp: 16, photo: "/images/plateforme/portraits/papa-seck-cadre.jpg" },
  { id: "khady-toure", nom: "Khady Touré", role: "Journaliste", exp: 11, photo: "/images/plateforme/portraits/khady-toure-cadre.jpg" },
  { id: "babacar-niang", nom: "Babacar Niang", role: "Médecin", exp: 22, photo: "/images/plateforme/portraits/babacar-niang-cadre.jpg" },
  { id: "ndeye-mbaye", nom: "Ndèye Mbaye", role: "Comptable", exp: 9, photo: "/images/plateforme/portraits/ndeye-mbaye-cadre.jpg" },
];

export const JEUNES_CAP_INITIAL = [
  { id: "mame-diarra-sene", nom: "Mame Diarra Sène", naissance: "2010-03-12", ville: "Pikine", telephone: "+221 77 000 11 22", parent: { nom: "Ndèye Sène", lien: "Mère", telephone: "+221 77 000 12 34", accord: "Confirmé" }, etape: 2, piste: "Couture et stylisme", mentorId: "cheikh-fall", souhait: "", inscription: "2 septembre 2026", objectifs: ["Choisir entre la couture et la coiffure", "Trouver un atelier d’apprentissage à Pikine"] },
  { id: "serigne-mbaye", nom: "Serigne Mbaye", naissance: "2004-01-15", ville: "Dakar, Médina", telephone: "+221 78 000 22 33", parent: null, etape: 3, piste: "Électricité bâtiment", mentorId: "cheikh-fall", souhait: "", inscription: "10 juin 2026", objectifs: ["Terminer l’apprentissage chez un électricien de la Médina", "Préparer un CV pour les entreprises du BTP"] },
  { id: "ousmane-diatta", nom: "Ousmane Diatta", naissance: "2007-06-02", ville: "Ziguinchor", telephone: "+221 76 000 33 44", parent: null, etape: 1, piste: "Mécanique auto et moto", mentorId: null, souhait: "Un professionnel de la mécanique ou du froid", inscription: "28 septembre 2026", objectifs: [] },
  { id: "fatoumata-kane", nom: "Fatoumata Kane", naissance: "2009-11-20", ville: "Thiès", telephone: "+221 77 000 44 55", parent: { nom: "Abdou Kane", lien: "Père", telephone: "+221 77 000 45 67", accord: "En attente" }, etape: 0, piste: "", mentorId: null, souhait: "Quelqu’un qui travaille dans la santé", inscription: "12 octobre 2026", objectifs: [] },
  { id: "lamine-badji", nom: "Lamine Badji", naissance: "2008-02-28", ville: "Kaolack", telephone: "+221 70 000 55 66", parent: null, etape: 0, piste: "", mentorId: null, souhait: "Quelqu’un qui connaît l’agriculture", inscription: "8 octobre 2026", objectifs: [] },
  { id: "aicha-faye", nom: "Aïcha Faye", naissance: "2006-09-05", ville: "Rufisque", telephone: "+221 76 000 66 77", parent: null, etape: 4, piste: "Cuisine et pâtisserie", mentorId: "aminata-ndiaye", souhait: "", inscription: "3 mars 2026", objectifs: ["Ouvrir l’espace chercheur d’emploi", "Postuler dans les pâtisseries de Rufisque et de Dakar"] },
];

export const NOTES_MENTORAT_INITIAL = {
  "absatou-diallo": MENTORS[0].historique,
  "mame-diarra-sene": [
    { date: "3 octobre 2026", note: "Atelier découverte couture, en groupe : très motivée, à l’aise avec la machine. Prochaine étape : rencontrer une couturière de Pikine qui prend des apprentis." },
    { date: "19 septembre 2026", note: "Bilan d’orientation au bureau, avec sa mère : intérêt pour la couture et la coiffure. Elle veut continuer les cours du soir." },
  ],
  "serigne-mbaye": [{ date: "6 octobre 2026", note: "Point d’étape : l’apprentissage se passe bien. Il note chaque chantier pour préparer son CV." }],
};

export const SEANCES_INITIAL = [
  { id: "se1", mentoreId: "absatou-diallo", date: "2026-10-16", heure: "16 h", format: "Visio", statut: "Confirmée" }, // même créneau que le « prochain coaching » vu par Absatou (nextSlots)
  { id: "se2", mentoreId: "mame-diarra-sene", date: "2026-10-17", heure: "10 h", format: "En groupe, au bureau de Dakar", statut: "Confirmée" },
  { id: "se3", mentoreId: "serigne-mbaye", date: "2026-10-20", heure: "18 h", format: "Visio", statut: "Demandée", message: "Je voudrais qu’on travaille mon CV ensemble." },
  { id: "se4", mentoreId: "pape-ndiaye", date: "2026-10-22", heure: "16 h", format: "Téléphone", statut: "Demandée", message: "Préparer mon entretien au cabinet Diop & Associés." },
];

/** Réponses de démo du personnage Cap Métier (orientation et ateliers) et disponibilité du mentor de démo. */
export const GOUTS_INITIAUX = ["mains", "creer"];
export const ATELIERS_INITIAUX = ["at-couture"];

/** Lignes des tables : jeunes (le personnage relié à son compte), séances et comptes rendus. */
export function construireCapTest() {
  const emailJeune = PERSONNAGES.find((p) => p.profil === "jeune").email;
  const jeunes = JEUNES_CAP_INITIAL.map(({ id, ...j }, i) => ({
    cle: id,
    utilisateurEmail: i === 0 ? emailJeune : null,
    donnees: { ...j, ...(i === 0 ? { gouts: GOUTS_INITIAUX, ateliers: ATELIERS_INITIAUX } : { gouts: [], ateliers: [] }) },
    ordre: i + 1,
  }));
  const seances = SEANCES_INITIAL.map(({ id, mentoreId, ...s }, i) => ({ mentorCle: MENTORS[0].id, mentoreCle: mentoreId, message: null, ...s, ordre: i + 1 }));
  const notes = Object.entries(NOTES_MENTORAT_INITIAL).flatMap(([mentoreCle, liste]) =>
    liste.map((n) => ({ mentorCle: MENTORS[0].id, mentoreCle, date: n.date, note: n.note })),
  ).map((n, i) => ({ ...n, ordre: i + 1 }));
  return { jeunes, seances, notes };
}
