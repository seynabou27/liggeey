/* Appels à l’API (app/api/…) depuis le prototype : annuaire et listes de l’admin, offres et candidatures,
   messagerie et notifications.
   Chaque fonction renvoie { ok, …, erreur? } et ne lève jamais d’exception :
   une coupure réseau (fréquente en 4G) donne un message lisible. */

const HORS_LIGNE = 'Connexion au serveur impossible. Vérifiez votre connexion Internet, puis réessayez.';

async function appeler(chemin, { method = 'GET', corps } = {}) {
  try {
    const r = await fetch(chemin, {
      method,
      headers: method === 'GET' ? undefined : { 'Content-Type': 'application/json' },
      body: corps === undefined ? undefined : JSON.stringify(corps),
      credentials: 'same-origin',
      cache: 'no-store',
    });
    const donnees = await r.json().catch(() => ({}));
    return { ok: r.ok && donnees.ok !== false, ...donnees };
  } catch {
    return { ok: false, erreur: HORS_LIGNE };
  }
}

const element = (ressource, id) => `/api/admin/${ressource}/${encodeURIComponent(id)}`;

/* ---------- Listes de l’admin (AdminEntityModule) ----------
   ressource : « utilisateurs » (avec profil), « offres » ou « candidatures ». */

/** → { ok, lignes } */
export const apiListeAdmin = ({ ressource, profil }) =>
  appeler(`/api/admin/${ressource}${profil ? `?profil=${encodeURIComponent(profil)}` : ''}`);

/** → { ok, ligne } */
export const apiModifierAdmin = ({ ressource }, id, modif) => appeler(element(ressource, id), { method: 'PATCH', corps: { modif } });

/** → { ok } */
export const apiSupprimerAdmin = ({ ressource }, id) => appeler(element(ressource, id), { method: 'DELETE' });

/** Décision de l’admin sur une offre à vérifier : statut « Active » ou « Refusée » (avec motif). → { ok, offre } */
export const apiDeciderOffre = (id, statut, motif) => appeler(element('offres', id), { method: 'PATCH', corps: { modif: { statut, motif } } });

/* ---------- Espaces ---------- */

/** Offres et candidatures de l’espace connecté (chercheur, entreprise, admin). */
export const apiEspaceOffres = () => appeler('/api/espace/offres');

/** Chercheur : postuler. → { ok, candidature } */
export const apiPostuler = (offreId) => appeler('/api/candidatures', { method: 'POST', corps: { offreId } });

/** Entreprise : publier une offre (envoyée en vérification). → { ok, offre } */
export const apiCreerOffre = (offre) => appeler('/api/offres', { method: 'POST', corps: { offre } });

/** Entreprise : modifier, sponsoriser, mettre en pause ou clôturer une offre. → { ok, offre } */
export const apiModifierOffre = (id, modif) => appeler(`/api/offres/${encodeURIComponent(id)}`, { method: 'PATCH', corps: { modif } });

/** Entreprise : statut d’une candidature reçue. → { ok, candidature } */
export const apiStatutCandidature = (id, statut) => appeler(`/api/candidatures/${encodeURIComponent(id)}`, { method: 'PATCH', corps: { statut } });

/* ---------- Messagerie et notifications (étape 3) ---------- */

/** Conversations du compte connecté (profil : la sienne ; admin : toutes). → { ok, conversations } */
export const apiMessagerie = () => appeler('/api/espace/messages');

/** Profil : message à l’équipe LIGGEEY. → { ok, conversation } */
export const apiEnvoyerMessage = (texte) => appeler('/api/messages', { method: 'POST', corps: { texte } });

/** Profil : messages de l’équipe lus. → { ok } */
export const apiMessagesLus = () => appeler('/api/messages', { method: 'PATCH', corps: { lu: true } });

/** Admin : réponse dans une conversation. → { ok, conversation } */
export const apiRepondreConversation = (id, texte) => appeler(element('conversations', id), { method: 'POST', corps: { texte } });

/** Admin : conversation lue ({ lu: true }) ou archivée ({ archivee: true }). → { ok, conversation } */
export const apiModifierConversation = (id, modif) => appeler(element('conversations', id), { method: 'PATCH', corps: { modif } });

/** Admin : notifications. → { ok, notifications } */
export const apiNotifications = () => appeler('/api/admin/notifications');

/** Admin : une notification lue (id), ou toutes (sans id). → { ok } */
export const apiNotificationsLues = (id) =>
  id ? appeler(element('notifications', id), { method: 'PATCH', corps: {} }) : appeler('/api/admin/notifications', { method: 'PATCH', corps: { toutes: true } });

/* ---------- Profils et documents (étape 4) ---------- */

/** Profil du compte connecté. → { ok, profil, verification, cv? } */
export const apiProfil = () => appeler('/api/espace/profil');

/** Modifier son profil. → { ok, profil } */
export const apiModifierProfil = (modif) => appeler('/api/espace/profil', { method: 'PATCH', corps: { modif } });

/** Taille maximale d’un fichier envoyé (vérifiée aussi par le serveur). */
export const TAILLE_MAX_FICHIER = { cv: 4, justificatif: 4, logo: 1 };

/**
 * Envoyer un fichier : type « cv », « justificatif » ou « logo ». → { ok, document: { id, nom, date, url }, verification? }
 * Le poids est vérifié avant l’envoi, pour ne pas consommer de données mobiles pour rien.
 */
export async function apiEnvoyerFichier(type, fichier, nom = fichier?.name) {
  const max = TAILLE_MAX_FICHIER[type] ?? 4;
  if (fichier?.size > max * 1024 * 1024) return { ok: false, erreur: `Fichier trop lourd : ${max} Mo au plus.` };
  const formulaire = new FormData();
  formulaire.append('type', type);
  formulaire.append('fichier', fichier, nom);
  try {
    const r = await fetch('/api/fichiers', { method: 'POST', body: formulaire, credentials: 'same-origin', cache: 'no-store' });
    const donnees = await r.json().catch(() => ({}));
    return { ok: r.ok && donnees.ok !== false, ...donnees };
  } catch {
    return { ok: false, erreur: HORS_LIGNE };
  }
}

/* ---------- Prestataires (étape 5) ---------- */

/** Prestataire : ses services, missions et avis. → { ok, services, missions, avis } */
export const apiPrestations = () => appeler('/api/espace/prestations');

/** Prestataire : nouveau service. → { ok, service } */
export const apiCreerService = (service) => appeler('/api/services', { method: 'POST', corps: { service } });

/** Prestataire : modifier un service (contenu ou disponibilité). → { ok, service } */
export const apiModifierService = (id, modif) => appeler(`/api/services/${encodeURIComponent(id)}`, { method: 'PATCH', corps: { modif } });

/** Prestataire : archiver un service. → { ok } */
export const apiArchiverService = (id) => appeler(`/api/services/${encodeURIComponent(id)}`, { method: 'DELETE' });

/** Prestataire : répondre à une mission ({ statut } ou { contreOffre }). → { ok, mission } */
export const apiRepondreMission = (id, reponse) => appeler(`/api/missions/${encodeURIComponent(id)}`, { method: 'PATCH', corps: reponse });

/** Entreprise : « Trouver un prestataire ». → { ok, prestataires } */
export const apiRechercherPrestataires = () => appeler('/api/prestataires');

/** Entreprise : proposer une mission. → { ok, mission } */
export const apiProposerMission = (prestataireId, mission) => appeler('/api/missions', { method: 'POST', corps: { prestataireId, mission } });

/* ---------- Régularisation (étape 5) ---------- */

/** Prestataire : sa régularisation. → { ok, choix, etapes } */
export const apiRegularisation = () => appeler('/api/espace/regularisation');

/** Prestataire : « oui » (accompagnement) ou « plus-tard ». → { ok, choix, etapes } */
export const apiChoixRegularisation = (choix) => appeler('/api/espace/regularisation', { method: 'PATCH', corps: { choix } });

/** Prestataire : envoyer une étape (valeur déclarée et justificatif). → { ok, choix, etapes } */
export async function apiEnvoyerEtape(etape, valeur, fichier) {
  if (fichier?.size > 4 * 1024 * 1024) return { ok: false, erreur: 'Fichier trop lourd : 4 Mo au plus.' };
  const f = new FormData();
  f.append('etape', etape);
  f.append('valeur', valeur ?? '');
  if (fichier) f.append('fichier', fichier, fichier.name);
  try {
    const r = await fetch('/api/espace/regularisation', { method: 'POST', body: f, credentials: 'same-origin', cache: 'no-store' });
    const donnees = await r.json().catch(() => ({}));
    return { ok: r.ok && donnees.ok !== false, ...donnees };
  } catch {
    return { ok: false, erreur: HORS_LIGNE };
  }
}

/* ---------- Cap Métier et mentorat (étape 6) ---------- */

/** Cap Métier de l’espace connecté (jeune, mentor, admin). */
export const apiCap = () => appeler('/api/espace/cap');

/** Parcours d’un jeune (selon le rôle). → { ok, jeune, gouts, ateliers } */
export const apiModifierJeune = (cle, modif) => appeler(`/api/cap/jeunes/${encodeURIComponent(cle)}`, { method: 'PATCH', corps: { modif } });

/** Séance : demander (jeune) ou programmer (mentor). → { ok, seance } */
export const apiCreerSeance = (seance) => appeler('/api/cap/seances', { method: 'POST', corps: seance });

/** Séance : accepter, refuser ou annuler. → { ok, seance } */
export const apiStatutSeance = (id, statut) => appeler(`/api/cap/seances/${encodeURIComponent(id)}`, { method: 'PATCH', corps: { statut } });

/** Mentor : compte rendu. → { ok, note } */
export const apiAjouterNote = (mentoreId, note) => appeler('/api/cap/notes', { method: 'POST', corps: { mentoreId, note } });

/** Mentor : accepter de nouveaux mentorés. → { ok, disponible } */
export const apiDisponibiliteMentor = (disponible) => appeler('/api/espace/cap', { method: 'PATCH', corps: { disponible } });
