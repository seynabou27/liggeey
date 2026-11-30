/* Données de test : messagerie avec l’équipe LIGGEEY et notifications de l’admin, reprises telles quelles du prototype.

   - Conversations : de « moi » = l’équipe LIGGEEY (admin), « eux » = le profil ; espace = personnage de test
     de cet espace (Absatou Diallo, Senegal Construction SARL, Mamadou Ndiaye). Les autres conversations
     (Moustapha Diop, Fatou Sow, Diallo & Fils) n’ont pas de compte : l’admin les voit et peut y répondre.
   - nonLu : messages non lus par l’admin ; nonLuProfil : non lus par le profil.
   - Notifications : icone = nom de l’icône lucide-react ; target = écran de l’admin ouvert par « Gérer ».

   Avec le serveur, construireMessagerieTest() les range dans les tables conversations, messages et
   notifications_admin. Sans serveur (Storybook), le prototype les affiche directement. */

import { PERSONNAGES } from './comptes.mjs';

export const CONVERSATIONS_INITIAL = [
  {
    id: "c1", nom: "Moustapha Diop", role: "Prestataire · Électricien", nonLu: 2,
    messages: [
      { de: "eux", texte: "Bonjour, j’ai envoyé mon diplôme CAP électricité hier. Pouvez-vous me dire si le format convient ?", heure: "09:12" },
      { de: "moi", texte: "Bonjour Moustapha, nous l’avons bien reçu. Le scan est un peu flou en bas de page.", heure: "09:40" },
      { de: "eux", texte: "D’accord, je peux le renvoyer en meilleure qualité ce soir.", heure: "10:02" },
      { de: "eux", texte: "Faut-il aussi l’attestation de stage ?", heure: "10:03" },
    ],
  },
  {
    id: "c2", espace: "entreprise", nom: "Senegal Construction SARL", role: "Entreprise · BTP", nonLu: 1,
    messages: [
      { de: "eux", texte: "Notre offre « Chef de chantier » a été signalée. Pouvons-nous savoir pourquoi ?", heure: "Hier" },
    ],
  },
  {
    id: "c3", espace: "chercheur", nom: "Absatou Diallo", role: "Chercheuse d’emploi", nonLu: 0, nonLuProfil: 1,
    messages: [
      { de: "eux", texte: "Merci pour la mise en relation avec Cheikh Fall, la première séance s’est très bien passée.", heure: "Lun." },
      { de: "moi", texte: "Avec plaisir Absatou ! N’hésitez pas à revenir vers nous après la simulation d’entretien.", heure: "Lun." },
    ],
  },
  {
    id: "c6", espace: "prestataire", nom: "Mamadou Ndiaye", role: "Prestataire · Électricien", nonLu: 0, nonLuProfil: 1,
    messages: [
      { de: "moi", texte: "Bonjour Mamadou, bienvenue sur LIGGEEY ! Si un jour vous souhaitez régulariser votre activité, nous pouvons vous accompagner : tout est expliqué dans l’écran Régularisation. Ce n’est pas obligatoire.", heure: "Hier" },
    ],
  },
  {
    id: "c4", nom: "Fatou Sow", role: "Prestataire · Couturière", nonLu: 0,
    messages: [
      { de: "moi", texte: "Bonjour Fatou, il reste 3 places pour l’atelier couture de Pikine. Souhaitez-vous animer la seconde session ?", heure: "28 sept." },
      { de: "eux", texte: "Oui, avec plaisir. Je suis disponible le samedi.", heure: "28 sept." },
    ],
  },
  {
    id: "c5", nom: "Diallo & Fils", role: "Client · Particulier", nonLu: 0,
    messages: [
      { de: "eux", texte: "La mission de plomberie est terminée et réglée. Comment laisser un avis au prestataire ?", heure: "25 sept." },
      { de: "moi", texte: "Depuis l’onglet Missions, cliquez sur la mission terminée puis sur « Laisser un avis ».", heure: "25 sept." },
    ],
  },
];

export const NOTIFICATIONS_INITIAL = [
  { id: "n1", titre: "Nouveau profil en attente de vérification", badge: "Utilisateurs", description: "Moustapha Diop a soumis un document d’électricien CAP.", temps: "Il y a 5 min", lu: false, icone: "UserPlus", target: "verifications" },
  { id: "n2", titre: "Signalement reçu – Offre #2847", badge: "Système", description: "Offre signalée pour motif d’informations suspicieuses par un utilisateur.", temps: "Il y a 2 heures", lu: false, icone: "AlertCircle", target: "offres" },
  { id: "n3", titre: "Formation complétée par 15 participants", badge: "Système", description: "La formation « Électricité Pro » s’est achevée avec succès.", temps: "Il y a 4 heures", lu: true, icone: "CheckCircle2", target: "formations" },
  { id: "n4", titre: "Mission #M-2024-0892 terminée", badge: "Système", description: "Diallo & Fils a marqué le travail de plomberie comme payé.", temps: "Hier", lu: true, icone: "CheckCircle2", target: "missions" },
  { id: "n5", titre: "3 nouveaux avis à modérer", badge: "Utilisateurs", description: "Les avis d’utilisateurs sur les prestataires de Pikine attendent approbation.", temps: "Hier", lu: true, icone: "AlertCircle", target: "prestataires" },
];

/** Lignes des tables : conversations (avec leurs messages, dans l’ordre) et notifications de l’admin. */
export function construireMessagerieTest() {
  const emailPersonnage = (espace) => PERSONNAGES.find((p) => p.profil === espace)?.email ?? null;
  const conversations = CONVERSATIONS_INITIAL.map((c, i) => ({
    utilisateurEmail: c.espace ? emailPersonnage(c.espace) : null,
    nom: c.nom,
    role: c.role,
    nonLuEquipe: c.nonLu || 0,
    nonLuProfil: c.nonLuProfil || 0,
    ordre: i + 1,
    messages: c.messages.map((m) => ({ auteur: m.de === "moi" ? "equipe" : "profil", texte: m.texte, heure: m.heure })),
  }));
  const notifications = NOTIFICATIONS_INITIAL.map(({ id, target, ...n }, i) => ({ ...n, cible: target, ordre: i + 1 }));
  return { conversations, notifications };
}
