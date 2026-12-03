/* Régularisation des prestataires (facultative).

   Prestataire : ses étapes, à la forme du prototype (REGUL_STEPS_INITIAL) : la définition des étapes
   (ETAPES_REGULARISATION) complétée par son avancement (table regularisations), et son choix
   (« oui », « plus-tard » ou null, dans profils.donnees.regulChoix).
   Envoyer une étape la met « En vérification » (avec la valeur déclarée et le justificatif) et vaut engagement.

   Admin : les étapes envoyées par tous les prestataires (écran « Régularisations »). Valider ou refuser
   (avec un motif) prévient le prestataire par la messagerie ; quand toutes les étapes requises sont validées,
   son profil affiche « Activité régularisée » (aussi dans la recherche des entreprises). */

import { and, desc, eq, sql } from 'drizzle-orm';
import { regularisations, profils, utilisateurs } from './schema.mjs';
import { ETAPES_REGULARISATION } from '../fixtures/regularisation.mjs';
import { dateFr } from './annuaire.mjs';
import { lireProfil, profilParDefaut, enregistrerFichier } from './profils.mjs';
import { messageAuProfil, notifierAdmin } from './messagerie.mjs';

const ETAPES = new Map(ETAPES_REGULARISATION.map((e) => [e.id, e]));
const OBLIGATOIRES = ETAPES_REGULARISATION.filter((e) => e.obligatoire).map((e) => e.id);
const CHOIX = ['oui', 'plus-tard'];

/** Étapes du prestataire, à la forme du prototype. */
function etapesVue(lignes) {
  const parEtape = new Map(lignes.map((l) => [l.etape, l]));
  return ETAPES_REGULARISATION.map((e) => {
    const l = parEtape.get(e.id);
    if (!l) return { ...e };
    return {
      ...e,
      ...(l.donnees ?? {}),
      statut: l.statut,
      ...(e.champ || e.choix || l.valeur ? { valeur: l.valeur } : {}),
      ...(l.documentNom ? { document: l.documentNom } : {}),
      ...(l.envoyeLe ? { envoyeLe: l.envoyeLe } : {}),
      ...(l.motif ? { motif: l.motif } : {}),
    };
  });
}

/** Régularisation du prestataire connecté : { choix, etapes }. */
export async function lireRegularisation(db, u) {
  const lignes = await db.select().from(regularisations).where(eq(regularisations.prestataireId, u.id));
  const { profil } = await lireProfil(db, u);
  return { choix: profil.regulChoix ?? null, etapes: etapesVue(lignes) };
}

async function enregistrerChoix(db, u, choix) {
  const { profil } = await lireProfil(db, u);
  const donnees = { ...profil, regulChoix: choix };
  await db
    .insert(profils)
    .values({ utilisateurId: u.id, donnees })
    .onConflictDoUpdate({ target: profils.utilisateurId, set: { donnees, misAJourLe: new Date() } });
}

/** Choix du prestataire : « oui » (accompagnement) ou « plus-tard » (ne pas régulariser, ou arrêter). */
export async function choisirRegularisation(db, u, choix) {
  if (!CHOIX.includes(choix)) return { erreur: 'Choix inconnu.', status: 400 };
  await enregistrerChoix(db, u, choix);
  return lireRegularisation(db, u);
}

/**
 * Envoi d’une étape pour vérification : { etape, valeur, fichier } (formulaire multipart).
 * Une étape avec un champ demande une valeur ; une étape sans liste de choix demande un justificatif.
 */
export async function envoyerEtape(db, u, { etape, valeur, fichier }) {
  const def = ETAPES.get(String(etape ?? ''));
  if (!def) return { erreur: 'Étape inconnue.', status: 400 };
  const [actuelle] = await db
    .select()
    .from(regularisations)
    .where(and(eq(regularisations.prestataireId, u.id), eq(regularisations.etape, def.id)))
    .limit(1);
  if (actuelle && !['Refusé'].includes(actuelle.statut)) return { erreur: 'Cette étape est déjà envoyée ou validée.', status: 409 };

  const v = typeof valeur === 'string' ? valeur.trim().slice(0, 120) : '';
  if ((def.champ || def.choix) && !v) return { erreur: `Indiquez : ${(def.champ ?? 'votre régime').toLowerCase()}.`, status: 400 };
  if (def.choix && !def.choix.includes(v)) return { erreur: 'Choisissez un régime dans la liste.', status: 400 };
  const avecFichier = fichier && typeof fichier.arrayBuffer === 'function' && fichier.size > 0;
  if (!def.choix && !avecFichier) return { erreur: 'Ajoutez le justificatif.', status: 400 };

  let document = null;
  if (avecFichier) {
    const r = await enregistrerFichier(db, u, 'regularisation', fichier);
    if (r.erreur) return r;
    document = r.document;
  }
  const { profil } = await lireProfil(db, u);
  const valeurs = {
    prestataireNom: u.nom,
    metier: profil.metier || u.details?.competences || '',
    statut: 'En vérification',
    valeur: v,
    documentId: document?.id ?? null,
    documentNom: document?.nom ?? '—',
    envoyeLe: dateFr(new Date()),
    motif: null,
    soumis: true,
    decideLe: null,
  };
  await db
    .insert(regularisations)
    .values({ ...valeurs, prestataireId: u.id, etape: def.id })
    .onConflictDoUpdate({ target: [regularisations.prestataireId, regularisations.etape], set: valeurs });
  if (profil.regulChoix !== 'oui') await enregistrerChoix(db, u, 'oui');
  await notifierAdmin(db, {
    titre: 'Justificatif de régularisation à vérifier',
    description: `${u.nom} a envoyé l’étape « ${def.titre} ».`,
    icone: 'FileText',
    cible: 'regularisations',
  });
  return lireRegularisation(db, u);
}

/* ---------- Admin ---------- */

/** Ligne de l’écran « Régularisations » (forme du prototype). */
function demandeVue(l) {
  return {
    id: l.id,
    prestataire: l.prestataireNom,
    metier: l.metier,
    etape: ETAPES.get(l.etape)?.titre ?? l.etape,
    document: l.documentNom ?? '—',
    valeur: l.valeur,
    date: l.envoyeLe ?? dateFr(l.creeLe),
    statut: l.statut,
    ...(l.documentId ? { url: `/api/fichiers/${l.documentId}` } : {}),
  };
}

/** Étapes envoyées par les prestataires : les plus récentes d’abord, puis les données de test dans leur ordre. */
export async function listerRegularisationsAdmin(db) {
  const lignes = await db
    .select()
    .from(regularisations)
    .where(eq(regularisations.soumis, true))
    .orderBy(sql`coalesce(${regularisations.ordre}, 0) asc`, desc(regularisations.creeLe));
  return lignes.map(demandeVue);
}

/** Décision de l’admin : « Validé », ou « Refusé » avec un motif (vu par le prestataire). */
export async function deciderRegularisation(db, id, { statut, motif } = {}) {
  if (!['Validé', 'Refusé'].includes(statut)) return { erreur: 'Statut inconnu.', status: 400 };
  const m = typeof motif === 'string' ? motif.trim().slice(0, 300) : '';
  if (statut === 'Refusé' && !m) return { erreur: 'Indiquez le motif du refus.', status: 400 };
  const [l] = await db
    .update(regularisations)
    .set({ statut, motif: statut === 'Refusé' ? m : null, decideLe: new Date() })
    .where(and(eq(regularisations.id, id), eq(regularisations.statut, 'En vérification')))
    .returning();
  if (!l) return { erreur: 'Cette demande n’est plus en attente.', status: 409 };

  if (l.prestataireId) {
    const [u] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, l.prestataireId)).limit(1);
    if (u) {
      const titre = ETAPES.get(l.etape)?.titre ?? l.etape;
      const prenom = u.nom.split(' ')[0];
      const lignes = await db.select({ etape: regularisations.etape, statut: regularisations.statut }).from(regularisations).where(eq(regularisations.prestataireId, u.id));
      const complete = OBLIGATOIRES.every((e) => lignes.some((x) => x.etape === e && x.statut === 'Validé'));
      // Le badge « Activité régularisée » suit l’avancement (profil et recherche des entreprises).
      const [p] = await db.select().from(profils).where(eq(profils.utilisateurId, u.id)).limit(1);
      const donnees = { ...(p?.donnees ?? profilParDefaut(u)), regularise: complete };
      await db.insert(profils).values({ utilisateurId: u.id, donnees }).onConflictDoUpdate({ target: profils.utilisateurId, set: { donnees, misAJourLe: new Date() } });
      await messageAuProfil(
        db,
        u,
        statut === 'Refusé'
          ? `Bonjour ${prenom}, votre étape « ${titre} » n’a pas pu être validée : ${m} Vous pouvez la renvoyer depuis l’écran Régularisation.`
          : complete
            ? `Félicitations ${prenom} : toutes les étapes requises sont validées. Votre profil affiche maintenant le badge « Activité régularisée ».`
            : `Bonne nouvelle, ${prenom} : votre étape « ${titre} » est validée.`,
      );
    }
  }
  return { ligne: demandeVue(l) };
}

/* ---------- Données de test ---------- */

export async function amorcerRegularisation(db, lignes) {
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(regularisations).where(sql`${regularisations.ordre} is not null`);
  if (n > 0) return 0;
  const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
  const idParEmail = new Map(comptes.map((c) => [c.email, c.id]));
  for (const { prestataireEmail, ...l } of lignes) {
    await db.insert(regularisations).values({ ...l, prestataireId: prestataireEmail ? idParEmail.get(prestataireEmail) ?? null : null });
  }
  return lignes.length;
}

export async function supprimerRegularisationTest(db) {
  await db.delete(regularisations).where(sql`${regularisations.ordre} is not null`);
}
