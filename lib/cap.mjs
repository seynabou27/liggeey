/* Règles de Cap Métier et du mentorat, partagées par le navigateur et le serveur :
   étapes du parcours, ateliers découverte, formats et heures des séances.
   Avec un jeune de moins de 18 ans, les séances ont lieu en groupe ou au bureau de Dakar (FORMATS_SEANCE_MINEUR). */

export const ETAPES_CAP = [
  { id: "bilan", label: "Bilan d’orientation", texte: "Ce que vous aimez, vos forces, vos contraintes." },
  { id: "piste", label: "Choix d’une piste métier", texte: "Un ou deux métiers à explorer." },
  { id: "decouverte", label: "Découverte et formation", texte: "Ateliers, rencontres avec des professionnels, bases du métier." },
  { id: "apprentissage", label: "Apprentissage ou stage", texte: "Apprendre auprès d’un professionnel, possible dès 15 ans." },
  { id: "projet", label: "Projet prêt", texte: "Vers l’emploi ou une activité à son compte, à partir de 18 ans." },
];

export const ATELIERS_CAP = [
  { id: "at-couture", titre: "Découvrir la couture", lieu: "Bureau LIGGEEY, Dakar", date: "2026-10-24", heure: "10 h – 12 h", places: 12, texte: "Prendre en main une machine à coudre et réaliser une première pièce simple." },
  { id: "at-numerique", titre: "Les métiers du numérique", lieu: "En ligne", date: "2026-10-28", heure: "16 h – 17 h", places: 30, texte: "Graphisme, réseaux sociaux, maintenance informatique : qui fait quoi, et comment s’y former ?" },
  { id: "at-cuisine", titre: "Cuisine et pâtisserie", lieu: "Bureau LIGGEEY, Dakar", date: "2026-11-07", heure: "10 h – 12 h", places: 10, texte: "Rencontrer une pâtissière et découvrir le travail en cuisine." },
  { id: "at-electricite", titre: "Électricité : le métier et la sécurité", lieu: "Bureau LIGGEEY, Dakar", date: "2026-11-14", heure: "10 h – 12 h", places: 12, texte: "Comprendre le métier, ses risques et les règles de sécurité.", noteMineur: "Avant 18 ans : démonstration seulement, sans manipulation." },
];

export const FORMATS_SEANCE = ["Visio", "Téléphone", "Au bureau de Dakar", "En groupe, au bureau de Dakar"];

export const FORMATS_SEANCE_MINEUR = ["Au bureau de Dakar", "En groupe, au bureau de Dakar"];

export const HEURES_SEANCE = ["10 h", "14 h", "16 h", "18 h"];

/** Âge à aujourd’hui à partir d’une date ISO (« 2010-03-12 »), ou null. */
export function ageDepuis(naissance, maintenant = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(naissance ?? ''));
  if (!m) return null;
  let age = maintenant.getFullYear() - Number(m[1]);
  const anniversairePasse = maintenant.getMonth() + 1 > Number(m[2]) || (maintenant.getMonth() + 1 === Number(m[2]) && maintenant.getDate() >= Number(m[3]));
  if (!anniversairePasse) age -= 1;
  return age;
}
