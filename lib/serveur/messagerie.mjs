/* Messagerie avec l’équipe LIGGEEY et notifications de l’admin.

   Les conversations renvoyées ont la forme du prototype (lib/fixtures/messagerie.mjs), pour que les écrans
   restent identiques : { id, nom, role, nonLu, nonLuProfil, messages: [{ de, texte, heure?, le }] },
   avec de = « moi » pour l’équipe LIGGEEY et « eux » pour le profil (dans les deux espaces, comme le prototype).
   heure : texte fixe des données de test ; sinon le navigateur l’écrit depuis le (date ISO), dans son fuseau.

   Droits :
   - un profil (hors admin) ne voit et n’écrit que dans sa propre conversation, créée à son premier message ;
   - l’admin voit toutes les conversations non archivées, répond, marque comme lu et archive.
     Une conversation archivée revient dans sa liste au prochain message du profil. */

import { and, eq, gt, inArray, sql } from 'drizzle-orm';
import { conversations, messages, notificationsAdmin, utilisateurs } from './schema.mjs';

/** Rôle affiché à l’admin pour une conversation créée par un profil (comme le prototype). */
const ROLE_CONVERSATION = { chercheur: 'Chercheur d’emploi', prestataire: 'Prestataire', entreprise: 'Entreprise', jeune: 'Cap Métier', mentor: 'Mentor' };

const TEXTE_MAX = 2000;
/** Au plus 20 messages par compte en 10 minutes. */
const LIMITE_MESSAGES = { nombre: 20, minutes: 10 };

const ORDRE_CONVERSATIONS = [sql`coalesce(${conversations.ordre}, 0) asc`, sql`${conversations.dernierMessageLe} desc`];

/* ---------- Formes ---------- */

function messageVue(m) {
  return { de: m.auteur === 'equipe' ? 'moi' : 'eux', texte: m.texte, ...(m.heure ? { heure: m.heure } : {}), le: m.creeLe.toISOString() };
}

function conversationVue(c, lignes = [], espace) {
  return {
    id: c.id,
    ...(espace ? { espace } : {}),
    nom: c.nom,
    role: c.role,
    nonLu: c.nonLuEquipe,
    nonLuProfil: c.nonLuProfil,
    messages: lignes.map(messageVue),
  };
}

async function messagesDe(db, ids) {
  if (!ids.length) return new Map();
  const lignes = await db
    .select()
    .from(messages)
    .where(inArray(messages.conversationId, ids))
    .orderBy(messages.id);
  const parConv = new Map();
  for (const m of lignes) parConv.set(m.conversationId, [...(parConv.get(m.conversationId) ?? []), m]);
  return parConv;
}

async function conversationComplete(db, c, espace) {
  const parConv = await messagesDe(db, [c.id]);
  return conversationVue(c, parConv.get(c.id), espace);
}

/* ---------- Lecture ---------- */

/**
 * Conversations visibles par le compte connecté.
 * Admin : toutes les conversations non archivées. Profil : la sienne (liste vide s’il n’a encore rien écrit),
 * avec espace = son profil, comme le prototype.
 */
export async function donneesMessagerie(db, u) {
  if (u.profil === 'admin') {
    const lignes = await db.select().from(conversations).where(eq(conversations.archivee, false)).orderBy(...ORDRE_CONVERSATIONS);
    const parConv = await messagesDe(db, lignes.map((c) => c.id));
    return { conversations: lignes.map((c) => conversationVue(c, parConv.get(c.id))) };
  }
  const [c] = await db.select().from(conversations).where(eq(conversations.utilisateurId, u.id)).limit(1);
  return { conversations: c ? [await conversationComplete(db, c, u.profil)] : [] };
}

/* ---------- Envoi ---------- */

const texteMessage = (v) => (typeof v === 'string' ? v.trim() : '');

function verifierTexte(texte) {
  if (!texte) return { erreur: 'Écrivez votre message avant de l’envoyer.', status: 400 };
  if (texte.length > TEXTE_MAX) return { erreur: `Votre message est trop long (${TEXTE_MAX} caractères au plus).`, status: 400 };
  return null;
}

async function tropDeMessages(db, auteurId) {
  const depuis = new Date(Date.now() - LIMITE_MESSAGES.minutes * 60 * 1000);
  const [{ n }] = await db
    .select({ n: sql`count(*)::int` })
    .from(messages)
    .where(and(eq(messages.auteurId, auteurId), gt(messages.creeLe, depuis)));
  return n >= LIMITE_MESSAGES.nombre;
}

/** Message d’un profil à l’équipe LIGGEEY (crée sa conversation au premier message). → { conversation } */
export async function envoyerParProfil(db, u, entree) {
  const texte = texteMessage(entree);
  const refus = verifierTexte(texte);
  if (refus) return refus;
  if (await tropDeMessages(db, u.id)) return { erreur: 'Vous avez envoyé beaucoup de messages. Patientez quelques minutes avant d’écrire à nouveau.', status: 429 };

  const nom = u.profil === 'entreprise' ? u.details?.fiche?.nom ?? u.details?.entreprise ?? u.nom : u.nom;
  const maintenant = new Date();
  const c = await db.transaction(async (tx) => {
    const [conv] = await tx
      .insert(conversations)
      .values({ utilisateurId: u.id, nom, role: ROLE_CONVERSATION[u.profil] ?? '', nonLuEquipe: 1, dernierMessageLe: maintenant })
      .onConflictDoUpdate({
        target: conversations.utilisateurId,
        set: { nonLuEquipe: sql`${conversations.nonLuEquipe} + 1`, archivee: false, dernierMessageLe: maintenant },
      })
      .returning();
    await tx.insert(messages).values({ conversationId: conv.id, auteur: 'profil', auteurId: u.id, texte });
    return conv;
  });
  return { conversation: await conversationComplete(db, c, u.profil) };
}

/** Réponse de l’équipe LIGGEEY (admin). → { conversation } */
export async function repondreParEquipe(db, admin, id, entree) {
  const texte = texteMessage(entree);
  const refus = verifierTexte(texte);
  if (refus) return refus;
  const c = await db.transaction(async (tx) => {
    const [conv] = await tx
      .update(conversations)
      .set({ nonLuProfil: sql`${conversations.nonLuProfil} + 1`, dernierMessageLe: new Date() })
      .where(eq(conversations.id, id))
      .returning();
    if (!conv) return null;
    await tx.insert(messages).values({ conversationId: id, auteur: 'equipe', auteurId: admin.id, texte });
    return conv;
  });
  if (!c) return { erreur: 'Conversation introuvable.', status: 404 };
  return { conversation: await conversationComplete(db, c) };
}

/**
 * Message de l’équipe LIGGEEY envoyé d’office à un compte (document validé ou refusé…).
 * Crée sa conversation si besoin. Ne fait jamais échouer l’action qui le déclenche.
 */
export async function messageAuProfil(db, u, texte) {
  try {
    const nom = u.profil === 'entreprise' ? u.details?.fiche?.nom ?? u.details?.entreprise ?? u.nom : u.nom;
    const maintenant = new Date();
    await db.transaction(async (tx) => {
      const [conv] = await tx
        .insert(conversations)
        .values({ utilisateurId: u.id, nom, role: ROLE_CONVERSATION[u.profil] ?? '', nonLuProfil: 1, dernierMessageLe: maintenant })
        .onConflictDoUpdate({ target: conversations.utilisateurId, set: { nonLuProfil: sql`${conversations.nonLuProfil} + 1`, dernierMessageLe: maintenant } })
        .returning({ id: conversations.id });
      await tx.insert(messages).values({ conversationId: conv.id, auteur: 'equipe', texte });
    });
  } catch (e) {
    console.error('[messages]', e);
  }
}

/* ---------- Lecture et archivage ---------- */

/** Le profil a lu les messages de l’équipe. */
export async function marquerLuParProfil(db, u) {
  await db.update(conversations).set({ nonLuProfil: 0 }).where(eq(conversations.utilisateurId, u.id));
  return {};
}

/** Admin : lu ({ lu: true }) ou archivé ({ archivee: true }). → { conversation } */
export async function modifierConversationAdmin(db, id, modif = {}) {
  const maj = {};
  if (modif.lu === true) maj.nonLuEquipe = 0;
  if (modif.archivee === true) maj.archivee = true;
  if (!Object.keys(maj).length) return { erreur: 'Aucune modification demandée.', status: 400 };
  const [c] = await db.update(conversations).set(maj).where(eq(conversations.id, id)).returning();
  if (!c) return { erreur: 'Conversation introuvable.', status: 404 };
  return { conversation: await conversationComplete(db, c) };
}

/* ---------- Notifications de l’admin ---------- */

function notificationVue(n) {
  return {
    id: n.id,
    titre: n.titre,
    badge: n.badge,
    description: n.description,
    ...(n.temps ? { temps: n.temps } : {}),
    le: n.creeLe.toISOString(),
    lu: n.lu,
    icone: n.icone,
    target: n.cible,
  };
}

/** Les 100 dernières notifications (les vraies d’abord, puis les données de test dans leur ordre). */
export async function listerNotifications(db) {
  const lignes = await db
    .select()
    .from(notificationsAdmin)
    .orderBy(sql`coalesce(${notificationsAdmin.ordre}, 0) asc`, sql`${notificationsAdmin.creeLe} desc`)
    .limit(100);
  return lignes.map(notificationVue);
}

/** Marque une notification ({ id }) ou toutes ({ toutes: true }) comme lues. */
export async function marquerNotificationsLues(db, { id, toutes } = {}) {
  if (toutes === true) {
    await db.update(notificationsAdmin).set({ lu: true }).where(eq(notificationsAdmin.lu, false));
    return {};
  }
  const r = await db.update(notificationsAdmin).set({ lu: true }).where(eq(notificationsAdmin.id, id)).returning({ id: notificationsAdmin.id });
  return r.length ? {} : { erreur: 'Notification introuvable.', status: 404 };
}

/**
 * Nouvelle notification pour l’admin. Ne fait jamais échouer l’action qui la déclenche :
 * une erreur est seulement journalisée.
 */
export async function notifierAdmin(db, { titre, description = '', badge = 'Utilisateurs', icone, cible }) {
  try {
    await db.insert(notificationsAdmin).values({ titre, description, badge, icone, cible });
  } catch (e) {
    console.error('[notifications]', e);
  }
}

const NOM_PROFIL = {
  chercheur: { libelle: 'chercheur d’emploi', cible: 'chercheurs', icone: 'UserPlus' },
  prestataire: { libelle: 'prestataire', cible: 'prestataires', icone: 'UserPlus' },
  entreprise: { libelle: 'entreprise', cible: 'entreprises', icone: 'Building2' },
  jeune: { libelle: 'jeune de Cap Métier', cible: 'cap-metier', icone: 'Compass' },
  mentor: { libelle: 'mentor', cible: 'mentorat', icone: 'Heart' },
};

/** Inscription d’un nouveau compte (route d’inscription). */
export async function notifierInscription(db, u) {
  const p = NOM_PROFIL[u.profil];
  if (!p) return;
  const nom = u.profil === 'entreprise' ? u.details?.entreprise ?? u.nom : u.nom;
  const aValider = u.statut === 'a_valider';
  await notifierAdmin(db, {
    titre: aValider ? 'Candidature de mentor à examiner' : `Nouvelle inscription : ${p.libelle}`,
    description: u.profil === 'jeune' ? `${nom} s’est inscrit(e) à Cap Métier.` : `${nom} a créé son compte ${p.libelle}.`,
    icone: p.icone,
    cible: p.cible,
  });
}

/** Offre envoyée en vérification par une entreprise (création, ou correction d’une offre refusée). */
export async function notifierOffreAVerifier(db, offre, { corrigee = false } = {}) {
  await notifierAdmin(db, {
    titre: corrigee ? 'Offre corrigée à vérifier' : 'Nouvelle offre à vérifier',
    description: `${offre.entrepriseNom} a soumis l’offre « ${offre.titre} ».`,
    icone: 'Briefcase',
    cible: 'offres',
  });
}

/* ---------- Données de test ---------- */

/** Crée les conversations, messages et notifications de test (lib/fixtures/messagerie.mjs), s’ils n’existent pas encore. */
export async function amorcerMessagerie(db, { conversations: convs, notifications }) {
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(conversations).where(sql`${conversations.ordre} is not null`);
  const crees = { conversations: 0, notifications: 0 };
  if (n === 0) {
    const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
    const idParEmail = new Map(comptes.map((c) => [c.email, c.id]));
    for (const { utilisateurEmail, messages: lignes, ...c } of convs) {
      const utilisateurId = utilisateurEmail ? idParEmail.get(utilisateurEmail) ?? null : null;
      const [conv] = await db.insert(conversations).values({ ...c, utilisateurId }).returning({ id: conversations.id });
      for (const m of lignes) {
        await db.insert(messages).values({ ...m, conversationId: conv.id, auteurId: m.auteur === 'profil' ? utilisateurId : null });
      }
    }
    crees.conversations = convs.length;
  }
  const [{ n: nNotif }] = await db.select({ n: sql`count(*)::int` }).from(notificationsAdmin).where(sql`${notificationsAdmin.ordre} is not null`);
  if (nNotif === 0) {
    await db.insert(notificationsAdmin).values(notifications);
    crees.notifications = notifications.length;
  }
  return crees;
}

/**
 * Supprime les conversations de test et toutes les notifications de l’admin : celles créées pendant les essais
 * parlent de comptes et d’offres de test que la réinitialisation supprime aussi. Jamais lancé en production.
 */
export async function supprimerMessagerieTest(db) {
  await db.delete(conversations).where(sql`${conversations.ordre} is not null`);
  await db.delete(notificationsAdmin);
}
