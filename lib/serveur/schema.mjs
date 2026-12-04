/* Schéma de la base de données (PostgreSQL, Drizzle ORM).
   Après une modification : npm run db:generer (crée la migration SQL dans drizzle/), puis npm run db:migrer.

   Socle : comptes, parents ou tuteurs (Cap Métier), sessions, tentatives de connexion.
   Étape 2 : offres et candidatures.
   Étape 3 : messagerie avec l’équipe LIGGEEY et notifications de l’admin.
   Étape 4 : profils et documents (fichiers gardés dans la base).
   Étape 5 : services, missions et avis des prestataires, et leur régularisation.
   Étape 6 : Cap Métier et mentorat.
   Étape 7 : abonnements et paiements, suivi post-embauche, coachings avec les mentors. */

import { pgTable, pgEnum, uuid, text, date, jsonb, timestamp, boolean, serial, integer, index, uniqueIndex, customType } from 'drizzle-orm/pg-core';

/** Contenu binaire d’un fichier (PostgreSQL bytea). */
const bytea = customType({ dataType: () => 'bytea' });

export const profilEnum = pgEnum('profil', ['chercheur', 'prestataire', 'entreprise', 'jeune', 'mentor', 'admin']);

/** actif : accès normal ; a_valider : candidature mentor en cours d’examen ; suspendu : accès bloqué par l’admin. */
export const statutCompteEnum = pgEnum('statut_compte', ['actif', 'a_valider', 'suspendu']);

export const accordParentalEnum = pgEnum('accord_parental', ['en_attente', 'accorde', 'refuse']);

export const utilisateurs = pgTable(
  'utilisateurs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    profil: profilEnum('profil').notNull(),
    statut: statutCompteEnum('statut').notNull().default('actif'),
    /** Nom complet ; pour une entreprise, le responsable des recrutements. */
    nom: text('nom').notNull(),
    /** En minuscules. Facultatif pour Cap Métier. */
    email: text('email'),
    /** Format international : +221XXXXXXXXX. */
    telephone: text('telephone').notNull(),
    motDePasseHash: text('mot_de_passe_hash').notNull(),
    dateNaissance: date('date_naissance'),
    /** Champs propres au profil : entreprise, secteur, competences, ville, metier, experience. */
    details: jsonb('details').notNull().default({}),
    cguAccepteesLe: timestamp('cgu_acceptees_le', { withTimezone: true }),
    derniereConnexionLe: timestamp('derniere_connexion_le', { withTimezone: true }),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('utilisateurs_email_unique').on(t.email), uniqueIndex('utilisateurs_telephone_unique').on(t.telephone)],
);

/** Parent ou tuteur d’un jeune de 15 à 17 ans (Cap Métier). Le mentor n’est attribué qu’après l’accord. */
export const tuteurs = pgTable('tuteurs', {
  id: uuid('id').primaryKey().defaultRandom(),
  utilisateurId: uuid('utilisateur_id')
    .notNull()
    .unique()
    .references(() => utilisateurs.id, { onDelete: 'cascade' }),
  nom: text('nom').notNull(),
  telephone: text('telephone').notNull(),
  lien: text('lien').notNull(),
  accord: accordParentalEnum('accord').notNull().default('en_attente'),
  accordLe: timestamp('accord_le', { withTimezone: true }),
  creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
});

/** Sessions ouvertes. L’identifiant est l’empreinte SHA-256 du jeton : le jeton lui-même n’est que dans le cookie. */
export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    utilisateurId: uuid('utilisateur_id')
      .notNull()
      .references(() => utilisateurs.id, { onDelete: 'cascade' }),
    expireLe: timestamp('expire_le', { withTimezone: true }).notNull(),
    agentUtilisateur: text('agent_utilisateur'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('sessions_utilisateur_idx').on(t.utilisateurId)],
);

/** Journal des connexions, pour limiter les essais de mots de passe. */
export const tentativesConnexion = pgTable(
  'tentatives_connexion',
  {
    id: serial('id').primaryKey(),
    identifiant: text('identifiant').notNull(),
    ip: text('ip'),
    reussie: boolean('reussie').notNull(),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('tentatives_identifiant_idx').on(t.identifiant, t.creeLe), index('tentatives_ip_idx').on(t.ip, t.creeLe)],
);

/* ---------- Étape 2 : offres et candidatures ----------
   Les libellés de statut sont ceux des écrans (vocabulaire du métier) :
   - offre : « En vérification » (en attente de l’admin), « Active » (visible des candidats), « Refusée »,
     « En pause », « Clôturée », « Expirée », « Suspendue » (par l’admin), « Archivée » (masquée de « Mes offres ») ;
   - candidature, vue par l’entreprise : « Nouveau », « En cours », « Retenu », « Rejeté ».
     Le candidat voit l’étape (1 à 4) et son propre libellé (statut_candidat). */

export const offres = pgTable(
  'offres',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Compte de l’entreprise. Null pour une offre de données de test sans compte entreprise. */
    entrepriseId: uuid('entreprise_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    /** Nom affiché de l’entreprise, gardé tel qu’à la publication. */
    entrepriseNom: text('entreprise_nom').notNull(),
    secteur: text('secteur').notNull().default(''),
    categorie: text('categorie'),
    titre: text('titre').notNull(),
    contrat: text('contrat').notNull(),
    localisation: text('localisation').notNull(),
    experience: text('experience'),
    salaire: text('salaire'),
    description: text('description').notNull().default(''),
    missions: jsonb('missions').notNull().default([]),
    competences: jsonb('competences').notNull().default([]),
    /** Saisie libre de l’entreprise, affichée telle quelle (« 30 novembre 2026 »). */
    dateLimite: text('date_limite'),
    statut: text('statut').notNull().default('En vérification'),
    sponsorisee: boolean('sponsorisee').notNull().default(false),
    publieeLe: date('publiee_le'),
    soumiseLe: date('soumise_le'),
    motifRefus: text('motif_refus'),
    /** Dernière décision de l’admin : { statut, le, motif }. */
    decision: jsonb('decision'),
    /** Champs du prototype sans colonne dédiée. */
    donnees: jsonb('donnees').notNull().default({}),
    /** Ordre d’affichage des données de test (null pour les vraies offres, affichées en premier). */
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('offres_statut_idx').on(t.statut), index('offres_entreprise_idx').on(t.entrepriseId)],
);

export const candidatures = pgTable(
  'candidatures',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    offreId: uuid('offre_id')
      .notNull()
      .references(() => offres.id, { onDelete: 'cascade' }),
    /** Compte du candidat (null s’il a été supprimé : la candidature reste chez l’entreprise). */
    candidatId: uuid('candidat_id').references(() => utilisateurs.id, { onDelete: 'set null' }),
    /** Profil du candidat au moment de la candidature : nom, métier, localisation, expérience, contact, compétences… */
    candidat: jsonb('candidat').notNull().default({}),
    lettre: text('lettre').notNull().default(''),
    statut: text('statut').notNull().default('Nouveau'),
    etape: integer('etape').notNull().default(1),
    statutCandidat: text('statut_candidat').notNull().default('Candidature reçue'),
    embauche: boolean('embauche').notNull().default(false),
    motif: text('motif'),
    date: date('date').notNull().defaultNow(),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index('candidatures_offre_idx').on(t.offreId),
    index('candidatures_candidat_idx').on(t.candidatId),
    uniqueIndex('candidatures_offre_candidat_unique').on(t.offreId, t.candidatId),
  ],
);

/* ---------- Étape 3 : messagerie et notifications ----------
   Chaque compte (chercheur, prestataire, entreprise, Cap Métier, mentor) a une conversation avec l’équipe LIGGEEY.
   L’admin répond depuis Communication › Messagerie. Pas de messagerie entre utilisateurs pour l’instant. */

export const conversations = pgTable(
  'conversations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Compte du profil (une conversation par compte). Null pour une conversation de test sans compte. */
    utilisateurId: uuid('utilisateur_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    /** Nom et rôle affichés à l’admin (pour une entreprise : son nom). */
    nom: text('nom').notNull(),
    role: text('role').notNull().default(''),
    /** Messages du profil pas encore lus par l’équipe, et messages de l’équipe pas encore lus par le profil. */
    nonLuEquipe: integer('non_lu_equipe').notNull().default(0),
    nonLuProfil: integer('non_lu_profil').notNull().default(0),
    /** Archivée par l’admin : masquée de sa liste jusqu’au prochain message du profil. */
    archivee: boolean('archivee').notNull().default(false),
    dernierMessageLe: timestamp('dernier_message_le', { withTimezone: true }).notNull().defaultNow(),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('conversations_utilisateur_unique').on(t.utilisateurId)],
);

export const messages = pgTable(
  'messages',
  {
    /** Numéro croissant : l’ordre des messages dans la conversation. */
    id: serial('id').primaryKey(),
    conversationId: uuid('conversation_id')
      .notNull()
      .references(() => conversations.id, { onDelete: 'cascade' }),
    /** « equipe » (admin) ou « profil ». */
    auteur: text('auteur').notNull(),
    auteurId: uuid('auteur_id').references(() => utilisateurs.id, { onDelete: 'set null' }),
    texte: text('texte').notNull(),
    /** Heure affichée telle quelle (données de test : « 09:12 », « Hier »…). Null : calculée depuis cree_le. */
    heure: text('heure'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('messages_conversation_idx').on(t.conversationId, t.id)],
);

/** Notifications de l’admin (Communication › Notifications). */
export const notificationsAdmin = pgTable(
  'notifications_admin',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    titre: text('titre').notNull(),
    description: text('description').notNull().default(''),
    /** « Système » ou « Utilisateurs ». */
    badge: text('badge').notNull(),
    /** Nom de l’icône lucide-react. */
    icone: text('icone').notNull(),
    /** Écran de l’admin ouvert par « Gérer ». */
    cible: text('cible').notNull(),
    lu: boolean('lu').notNull().default(false),
    /** Moment affiché tel quel (données de test : « Il y a 5 min »). Null : calculé depuis cree_le. */
    temps: text('temps'),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('notifications_admin_cree_idx').on(t.creeLe)],
);

/* ---------- Étape 4 : profils et documents ----------
   Le profil affiché dans « Mon profil » (chercheur, prestataire, entreprise) : un objet par compte, à la forme du
   prototype. Sans ligne, il est construit à partir du compte (inscription ou fiche de l’annuaire).
   Les fichiers (CV, justificatifs d’identité et diplômes, logo) sont gardés dans la base : jamais publics, ils ne
   sont servis qu’à leur propriétaire, à l’admin et, pour un CV joint à une candidature, à l’entreprise concernée. */

export const profils = pgTable('profils', {
  utilisateurId: uuid('utilisateur_id')
    .primaryKey()
    .references(() => utilisateurs.id, { onDelete: 'cascade' }),
  donnees: jsonb('donnees').notNull().default({}),
  /** Vérification d’identité : « a-transmettre », « en-cours » ou « verifie ». */
  verification: text('verification').notNull().default('a-transmettre'),
  misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
});

export const documents = pgTable(
  'documents',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Numéro de dossier (LIG-année-numéro). */
    numero: serial('numero'),
    /** Propriétaire. Null pour un document de test sans compte. */
    utilisateurId: uuid('utilisateur_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    /** « cv », « justificatif » (identité ou diplôme, vérifié par l’admin) ou « logo ». */
    type: text('type').notNull(),
    /** Nom du fichier envoyé. */
    nom: text('nom').notNull(),
    /** Type MIME, déduit du contenu (jamais de celui annoncé par le navigateur). */
    mime: text('mime').notNull(),
    /** Taille en octets. */
    taille: integer('taille').notNull().default(0),
    /** Null pour les données de test (pas de fichier réel). */
    contenu: bytea('contenu'),
    /** Justificatif : « En attente », « En cours », « Validé » ou « Rejeté ». Null pour un CV ou un logo. */
    statut: text('statut'),
    /** Faux quand le document a été remplacé (CV) ou renvoyé après un refus (justificatif). */
    actif: boolean('actif').notNull().default(true),
    /** Champs d’affichage des données de test (métier, type de document, date…). */
    donnees: jsonb('donnees').notNull().default({}),
    ordre: integer('ordre'),
    decideLe: timestamp('decide_le', { withTimezone: true }),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('documents_utilisateur_idx').on(t.utilisateurId, t.type), index('documents_type_idx').on(t.type, t.creeLe)],
);

/* ---------- Étape 5 : prestataires ----------
   Services proposés, missions (proposées par une entreprise, ou données de test) et avis des clients.
   Les champs d’affichage du prototype sans colonne dédiée sont gardés dans donnees. */

export const services = pgTable(
  'services',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Compte du prestataire. Null pour un service de test sans compte (liste de l’admin). */
    prestataireId: uuid('prestataire_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    prestataireNom: text('prestataire_nom').notNull(),
    nom: text('nom').notNull(),
    /** Catégorie (« tag » dans le prototype). */
    categorie: text('categorie').notNull().default(''),
    tarifBase: text('tarif_base').notNull().default(''),
    /** Proposé aux clients (choix du prestataire). */
    disponible: boolean('disponible').notNull().default(true),
    /** Suspendu par l’admin : le prestataire ne peut plus le rendre disponible. */
    suspendu: boolean('suspendu').notNull().default(false),
    /** Archivé par le prestataire : masqué partout. */
    archive: boolean('archive').notNull().default(false),
    donnees: jsonb('donnees').notNull().default({}),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('services_prestataire_idx').on(t.prestataireId)],
);

export const missions = pgTable(
  'missions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Numéro de mission (M-année-numéro). */
    numero: serial('numero'),
    prestataireId: uuid('prestataire_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    prestataireNom: text('prestataire_nom').notNull(),
    /** Entreprise qui a proposé la mission (null pour une mission de test). */
    clientId: uuid('client_id').references(() => utilisateurs.id, { onDelete: 'set null' }),
    clientNom: text('client_nom').notNull(),
    titre: text('titre').notNull(),
    description: text('description').notNull().default(''),
    budget: text('budget').notNull().default(''),
    /** « En attente », « Acceptée », « Refusée », « En cours », « Terminée », « Annulée ». */
    statut: text('statut').notNull().default('En attente'),
    contreOffre: text('contre_offre'),
    donnees: jsonb('donnees').notNull().default({}),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('missions_prestataire_idx').on(t.prestataireId), index('missions_client_idx').on(t.clientId)],
);

export const avis = pgTable(
  'avis',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    prestataireId: uuid('prestataire_id')
      .notNull()
      .references(() => utilisateurs.id, { onDelete: 'cascade' }),
    auteur: text('auteur').notNull(),
    /** Service ou mission concernés. */
    service: text('service'),
    note: integer('note').notNull(),
    /** Date affichée telle quelle (données de test : « il y a 3 jours »). Null : calculée depuis cree_le. */
    date: text('date'),
    commentaire: text('commentaire').notNull().default(''),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('avis_prestataire_idx').on(t.prestataireId)],
);

/* Régularisation (facultative) : avancement d’un prestataire, une ligne par étape envoyée ou validée.
   La définition des étapes est dans lib/fixtures/regularisation.mjs (ETAPES_REGULARISATION) ; son choix
   (« oui », « plus-tard » ou rien) est dans profils.donnees.regulChoix. */
export const regularisations = pgTable(
  'regularisations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Null pour une demande de test sans compte (liste de l’admin). */
    prestataireId: uuid('prestataire_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    prestataireNom: text('prestataire_nom').notNull(),
    metier: text('metier').notNull().default(''),
    /** Identifiant de l’étape : identite, ninea, immatriculation, fiscal, social, assurance. */
    etape: text('etape').notNull(),
    /** « En vérification », « Validé » ou « Refusé ». */
    statut: text('statut').notNull(),
    /** Numéro ou régime déclaré. */
    valeur: text('valeur').notNull().default(''),
    /** Justificatif envoyé (table documents), s’il y en a un. */
    documentId: uuid('document_id').references(() => documents.id, { onDelete: 'set null' }),
    documentNom: text('document_nom'),
    /** Date d’envoi affichée (« 11 octobre 2026 »). */
    envoyeLe: text('envoye_le'),
    motif: text('motif'),
    /** Envoyé pour vérification (faux : déjà fourni à l’inscription, absent de la liste de l’admin). */
    soumis: boolean('soumis').notNull().default(true),
    donnees: jsonb('donnees').notNull().default({}),
    ordre: integer('ordre'),
    decideLe: timestamp('decide_le', { withTimezone: true }),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('regularisations_prestataire_etape_unique').on(t.prestataireId, t.etape), index('regularisations_statut_idx').on(t.statut)],
);

/* ---------- Étape 6 : Cap Métier et mentorat ----------
   Les identifiants « cle » sont ceux qu’utilisent les écrans : « mame-diarra-sene », « cheikh-fall » pour les
   données de test, l’identifiant du compte pour les vrais jeunes et mentors (details.mentorCle pour le personnage). */

/** Parcours d’un jeune : forme du prototype (nom, naissance, ville, parent, étape, piste, mentorId, objectifs…). */
export const capJeunes = pgTable(
  'cap_jeunes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    cle: text('cle').notNull(),
    /** Compte du jeune (null pour un jeune de test sans compte). */
    utilisateurId: uuid('utilisateur_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    donnees: jsonb('donnees').notNull().default({}),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('cap_jeunes_cle_unique').on(t.cle), uniqueIndex('cap_jeunes_utilisateur_unique').on(t.utilisateurId)],
);

export const mentoratSeances = pgTable(
  'mentorat_seances',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    mentorCle: text('mentor_cle').notNull(),
    mentoreCle: text('mentore_cle').notNull(),
    /** Date ISO (« 2026-10-17 »). */
    date: text('date').notNull(),
    heure: text('heure').notNull(),
    format: text('format').notNull(),
    /** « Demandée », « Confirmée », « Refusée » ou « Annulée ». */
    statut: text('statut').notNull(),
    message: text('message'),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('mentorat_seances_mentor_idx').on(t.mentorCle), index('mentorat_seances_mentore_idx').on(t.mentoreCle)],
);

export const mentoratNotes = pgTable(
  'mentorat_notes',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    mentorCle: text('mentor_cle').notNull(),
    mentoreCle: text('mentore_cle').notNull(),
    /** Date affichée (« 3 octobre 2026 »). */
    date: text('date').notNull(),
    note: text('note').notNull(),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('mentorat_notes_mentore_idx').on(t.mentoreCle)],
);

/* ---------- Étape 7 : abonnements, paiements, suivi post-embauche, coachings ---------- */

/** Réglages modifiables par l’admin. Clé « formules » : prix et quotas (forme de lib/abonnements.mjs, null = illimité). */
export const parametres = pgTable('parametres', {
  cle: text('cle').primaryKey(),
  valeur: jsonb('valeur').notNull(),
  misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Abonnement payant d’un compte (au plus un), ou abonné de démonstration sans compte (liste de l’admin).
 * Sans ligne active, le compte a l’Essentiel offert (entreprise : sans formule), voir lib/abonnements.mjs.
 */
export const abonnements = pgTable(
  'abonnements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    utilisateurId: uuid('utilisateur_id').references(() => utilisateurs.id, { onDelete: 'cascade' }),
    /** Abonné : la personne, ou l’entreprise. */
    nom: text('nom').notNull(),
    espace: text('espace').notNull(),
    /** Identifiant de la formule : « essentiel » ou « premium » (la formule Entreprise a l’identifiant « premium »). */
    formule: text('formule').notNull(),
    cycle: text('cycle').notNull().default('Mensuel'),
    montant: integer('montant').notNull(),
    moyen: text('moyen'),
    depuis: date('depuis').notNull(),
    /** Payé jusqu’à cette date (prochain paiement). Null : suspendu sans échéance. */
    prochain: date('prochain'),
    /** « Actif », « Suspendu », « Échec de paiement » ou « Résilié ». */
    statut: text('statut').notNull().default('Actif'),
    /** Quota déjà utilisé dans la démo ({ candidatures: 3 }), ajouté au décompte réel. */
    usage: jsonb('usage').notNull().default({}),
    /** Date d’échéance déjà rappelée par message (une seule fois par période). */
    rappelPour: date('rappel_pour'),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('abonnements_utilisateur_unique').on(t.utilisateurId)],
);

/** Paiement d’une formule (Wave ou Orange Money, par l’agrégateur PayTech, ou simulé hors production). */
export const paiements = pgTable(
  'paiements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    numero: serial('numero').notNull(),
    /** Référence affichée et envoyée à l’agrégateur (« LIG-26-11-1001 »). */
    ref: text('ref').notNull(),
    utilisateurId: uuid('utilisateur_id').references(() => utilisateurs.id, { onDelete: 'set null' }),
    client: text('client').notNull(),
    espace: text('espace').notNull(),
    /** Identifiant de la formule payée, et son nom au moment du paiement. */
    formule: text('formule').notNull(),
    offre: text('offre').notNull(),
    cycle: text('cycle').notNull().default('Mensuel'),
    montant: integer('montant').notNull(),
    moyen: text('moyen').notNull(),
    telephone: text('telephone'),
    /** « En attente », « Payé », « Échoué », « Remboursé » ou « Annulé » (abandonné). */
    statut: text('statut').notNull(),
    /** « paytech », « simulation » ou « demo » (données de test). */
    fournisseur: text('fournisseur').notNull(),
    /** Jeton de paiement de l’agrégateur. */
    jeton: text('jeton'),
    date: date('date').notNull(),
    confirmeLe: timestamp('confirme_le', { withTimezone: true }),
    donnees: jsonb('donnees').notNull().default({}),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('paiements_ref_unique').on(t.ref), index('paiements_utilisateur_idx').on(t.utilisateurId), index('paiements_statut_idx').on(t.statut)],
);

/**
 * Embauche suivie pendant 90 jours (jalons J+7, J+30, J+60, J+90). Créée quand une entreprise retient une candidature ;
 * données de test sans compte pour la liste de l’admin.
 */
export const embauches = pgTable(
  'embauches',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** Identifiant des données de test (« pl0 », « r1 »…), null sinon. */
    cle: text('cle'),
    candidatureId: uuid('candidature_id').references(() => candidatures.id, { onDelete: 'set null' }),
    chercheurId: uuid('chercheur_id').references(() => utilisateurs.id, { onDelete: 'set null' }),
    entrepriseId: uuid('entreprise_id').references(() => utilisateurs.id, { onDelete: 'set null' }),
    /** Personne recrutée. */
    nom: text('nom').notNull(),
    entrepriseNom: text('entreprise_nom').notNull(),
    poste: text('poste').notNull(),
    contrat: text('contrat').notNull().default(''),
    ville: text('ville').notNull().default(''),
    manager: text('manager').notNull().default(''),
    /** Prise de poste (ISO). */
    dateDebut: date('date_debut').notNull(),
    /** « En période d’essai », « À risque » ou « Confirmé ». */
    statut: text('statut').notNull().default('En période d’essai'),
    /** Dernier ressenti de la recrue (1 à 5). */
    ressenti: integer('ressenti'),
    /** Points de suivi de la recrue ({ j7: { humeur, reponses, commentaire } }). */
    reponses: jsonb('reponses').notNull().default({}),
    objectifs: jsonb('objectifs').notNull().default({}),
    /** Évaluations de l’entreprise ({ j7: { competences, integration, ponctualite, commentaire } }). */
    evaluations: jsonb('evaluations').notNull().default({}),
    /** Référente LIGGEEY ({ nom, role, telephone }) ; null : l’équipe LIGGEEY. */
    referent: jsonb('referent'),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('embauches_candidature_unique').on(t.candidatureId), index('embauches_chercheur_idx').on(t.chercheurId), index('embauches_entreprise_idx').on(t.entrepriseId)],
);

/** Difficulté signalée par une recrue ou un employeur, traitée par l’équipe LIGGEEY. */
export const signalements = pgTable(
  'signalements',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    embaucheId: uuid('embauche_id').references(() => embauches.id, { onDelete: 'set null' }),
    auteurId: uuid('auteur_id').references(() => utilisateurs.id, { onDelete: 'set null' }),
    auteur: text('auteur').notNull(),
    espace: text('espace').notNull(),
    concerne: text('concerne').notNull(),
    type: text('type').notNull(),
    description: text('description').notNull(),
    /** « Ouvert » ou « Traité ». */
    statut: text('statut').notNull().default('Ouvert'),
    /** Date affichée (« 9 octobre 2026 »). */
    date: text('date').notNull(),
    ordre: integer('ordre'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('signalements_statut_idx').on(t.statut)],
);

/** Coachings d’un chercheur ou d’un prestataire avec un mentor (formule Premium) : { upcoming, history } du prototype. */
export const coachings = pgTable(
  'coachings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    utilisateurId: uuid('utilisateur_id')
      .notNull()
      .references(() => utilisateurs.id, { onDelete: 'cascade' }),
    mentorCle: text('mentor_cle').notNull(),
    donnees: jsonb('donnees').notNull().default({}),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('coachings_utilisateur_mentor_unique').on(t.utilisateurId, t.mentorCle)],
);

/* ---------- Catalogue : formations et ateliers (décembre 2026) ----------
   Sessions créées par l’admin (rien d’inventé) : formations pour les chercheurs et les prestataires,
   ateliers découverte pour Cap Métier. Une session a une date, un lieu et un nombre de places ;
   les inscriptions sont gardées à part. Le planning de l’admin les affiche. */

export const formations = pgTable(
  'formations',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    /** formation (chercheurs, prestataires) ou atelier (Cap Métier). */
    type: text('type').notNull().default('formation'),
    titre: text('titre').notNull(),
    description: text('description').notNull().default(''),
    theme: text('theme').notNull().default(''),
    /** Espaces qui la voient : chercheur, prestataire, jeune. */
    publics: jsonb('publics').notNull().default([]),
    /** essentiel : ouverte à tous ; premium : réservée à la formule Premium. */
    acces: text('acces').notNull().default('essentiel'),
    /** Présentiel ou En ligne. */
    format: text('format').notNull().default('Présentiel'),
    lieu: text('lieu').notNull().default(''),
    organisme: text('organisme').notNull().default(''),
    date: date('date').notNull(),
    heureDebut: text('heure_debut').notNull().default(''),
    heureFin: text('heure_fin').notNull().default(''),
    /** Ex. : « 3 jours », « 12 h ». */
    duree: text('duree').notNull().default(''),
    places: integer('places').notNull().default(20),
    /** Brouillon, Publiée, Annulée. « Complète » est calculé. */
    statut: text('statut').notNull().default('Brouillon'),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
    misAJourLe: timestamp('mis_a_jour_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index('formations_date_idx').on(t.date)],
);

export const formationInscriptions = pgTable(
  'formation_inscriptions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    formationId: uuid('formation_id')
      .notNull()
      .references(() => formations.id, { onDelete: 'cascade' }),
    utilisateurId: uuid('utilisateur_id')
      .notNull()
      .references(() => utilisateurs.id, { onDelete: 'cascade' }),
    creeLe: timestamp('cree_le', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex('formation_inscriptions_unique').on(t.formationId, t.utilisateurId)],
);
