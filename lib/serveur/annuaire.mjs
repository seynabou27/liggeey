/* Annuaire de l’admin : chercheurs, prestataires, entreprises et mentors, lus dans la base.

   Chaque ligne a la forme des fiches du prototype (lib/fixtures/annuaire.mjs), pour que les écrans
   de l’admin restent identiques :
   - un compte de test garde sa fiche complète dans details.fiche ;
   - un compte créé par l’inscription n’a pas de fiche : elle est construite à partir du compte
     (statut « Nouveau », listes vides). La première modification par l’admin l’enregistre. */

import { and, asc, desc, eq, inArray, sql } from 'drizzle-orm';
import { estCompteTest } from '../fixtures/comptes.mjs';
import { utilisateurs, sessions, offres, candidatures, missions, avis, formations, formationInscriptions } from './schema.mjs';

export const PROFILS_ANNUAIRE = ['chercheur', 'prestataire', 'entreprise', 'mentor'];

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** Date → « 12 juin 2025 », « 1er juillet 2026 » (heure de Dakar = UTC). */
export function dateFr(valeur) {
  if (!valeur) return '—';
  const d = new Date(valeur);
  if (Number.isNaN(d.getTime())) return '—';
  const jour = d.getUTCDate();
  return `${jour === 1 ? '1er' : jour} ${MOIS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** « +221771234567 » → « +221 77 123 45 67 » */
export function telephoneAffiche(tel) {
  const m = /^\+221(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(tel ?? '');
  return m ? `+221 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : tel ?? '';
}

/** Fiche construite à partir d’un compte sans fiche (inscription réelle). */
function ficheDepuisCompte(u) {
  const d = u.details ?? {};
  const commun = {
    nom: u.nom,
    statut: 'Nouveau',
    email: u.email ?? '—',
    telephone: telephoneAffiche(u.telephone),
    inscritLe: dateFr(u.creeLe),
  };
  switch (u.profil) {
    case 'chercheur':
      return {
        ...commun,
        metier: d.metier ?? '—',
        ville: d.ville ?? '—',
        date: dateFr(u.creeLe),
        naissance: dateFr(u.dateNaissance),
        genre: '—',
        experience: '—',
        competences: [],
        derniereConnexion: dateFr(u.derniereConnexionLe),
        candidatures: [],
        formations: [],
      };
    case 'prestataire':
      return {
        ...commun,
        metier: d.competences ?? '—',
        ville: d.ville ?? '—',
        missions: 0,
        note: 0,
        ninea: '—',
        anneesActivite: '—',
        competences: d.competences ? [d.competences] : [],
        derniereConnexion: dateFr(u.derniereConnexionLe),
        missionsRecentes: [],
        avis: [],
      };
    case 'entreprise':
      return {
        ...commun,
        nom: d.entreprise ?? u.nom,
        secteur: d.secteur ?? '—',
        ville: d.ville ?? '—',
        offresActives: 0,
        employes: '—',
        ninea: '—',
        rccm: '—',
        siteWeb: '',
        secteurs: d.secteur ? [d.secteur] : [],
        derniereActivite: dateFr(u.derniereConnexionLe),
        offresListe: [],
        recrutements: [],
      };
    case 'mentor':
      return {
        ...commun,
        statut: u.statut === 'a_valider' ? 'En attente' : 'Nouveau',
        metier: d.metier ?? '—',
        specialite: d.metier ?? '—',
        mentoresActifs: 0,
        note: 0,
        experience: Number.isInteger(d.experience) ? `${d.experience} ans d’expérience` : '—',
        ninea: '—',
        competences: [],
        certifications: [],
        totalAccompagnes: 0,
        membresActuels: [],
      };
    default:
      return commun;
  }
}

/** Ligne affichée par l’admin : la fiche, l’identifiant et le profil du compte, et le statut « Suspendu » s’il l’est.
    typeCompte sert à l’écran « Tous les utilisateurs » (colonne Profil, fiche à ouvrir) ; il n’est jamais enregistré dans la fiche. */
export function ligneAnnuaire(u) {
  const fiche = u.details?.fiche ?? ficheDepuisCompte(u);
  // Photo de profil du compte (voir photoDuCompte, lib/serveur/profils.mjs) : jamais pour une entreprise ni un jeune.
  const photo = ['chercheur', 'prestataire', 'mentor'].includes(u.profil) && typeof u.details?.photo === 'string' ? u.details.photo : null;
  return { ...fiche, ...(photo ? { photo } : {}), id: u.id, typeCompte: u.profil, ...(u.statut === 'suspendu' ? { statut: 'Suspendu' } : {}) };
}

/** Comptes d’un profil, dans l’ordre de création. Les personnages sans fiche n’y figurent pas. */
export async function listerAnnuaire(db, profil) {
  const lignes = await db
    .select()
    .from(utilisateurs)
    .where(
      and(
        eq(utilisateurs.profil, profil),
        sql`(${utilisateurs.details} ->> 'personnage' is null or ${utilisateurs.details} ? 'fiche')`,
      ),
    )
    .orderBy(asc(utilisateurs.creeLe));
  return activitesReelles(db, profil, lignes.map(ligneAnnuaire), lignes.filter((u) => !estCompteTest(u.email)).map((u) => u.id));
}

/** Écran « Tous les utilisateurs » : les comptes des quatre profils, du plus récent au plus ancien. */
export async function listerTout(db) {
  const parProfil = await Promise.all(PROFILS_ANNUAIRE.map((p) => listerAnnuaire(db, p)));
  const ordre = await db
    .select({ id: utilisateurs.id })
    .from(utilisateurs)
    .where(inArray(utilisateurs.profil, PROFILS_ANNUAIRE))
    .orderBy(desc(utilisateurs.creeLe));
  const rang = new Map(ordre.map((u, i) => [u.id, i]));
  return parProfil.flat().sort((a, b) => (rang.get(a.id) ?? 0) - (rang.get(b.id) ?? 0));
}

const regrouper = (liste, cle) => liste.reduce((m, x) => ((m[x[cle]] ??= []).push(x), m), {});

/* Listes de la fiche des vrais comptes (les comptes de test, e-mail en @test.liggeey.sn, gardent leur fiche) : candidatures et sessions
   du catalogue d’un chercheur, missions et avis d’un prestataire, offres et recrutements d’une entreprise. */
async function activitesReelles(db, profil, lignes, ids) {
  if (!ids.length || !['chercheur', 'prestataire', 'entreprise'].includes(profil)) return lignes;
  const aujourdhui = new Date().toISOString().slice(0, 10);
  const ajouts = {};
  if (profil === 'chercheur') {
    const cands = await db
      .select({ uid: candidatures.candidatId, titre: offres.titre, entreprise: offres.entrepriseNom, statut: candidatures.statutCandidat })
      .from(candidatures).innerJoin(offres, eq(candidatures.offreId, offres.id))
      .where(inArray(candidatures.candidatId, ids)).orderBy(desc(candidatures.creeLe));
    const sess = await db
      .select({ uid: formationInscriptions.utilisateurId, titre: formations.titre, date: formations.date, statut: formations.statut })
      .from(formationInscriptions).innerJoin(formations, eq(formationInscriptions.formationId, formations.id))
      .where(inArray(formationInscriptions.utilisateurId, ids)).orderBy(desc(formations.date));
    const c = regrouper(cands, 'uid'), s = regrouper(sess, 'uid');
    for (const id of ids) {
      ajouts[id] = {
        candidatures: (c[id] ?? []).map((x) => ({ title: x.titre, sub: x.entreprise, badge: x.statut })),
        formations: (s[id] ?? []).map((x) => ({ title: x.titre, sub: dateFr(`${x.date}T12:00:00Z`), badge: x.statut === 'Annulée' ? 'Annulée' : x.date < aujourdhui ? 'Passée' : 'À venir' })),
      };
    }
  } else if (profil === 'prestataire') {
    const mis = await db.select().from(missions).where(inArray(missions.prestataireId, ids)).orderBy(desc(missions.creeLe));
    const av = await db.select().from(avis).where(inArray(avis.prestataireId, ids)).orderBy(desc(avis.creeLe));
    const m = regrouper(mis, 'prestataireId'), a = regrouper(av, 'prestataireId');
    for (const id of ids) {
      const sesAvis = a[id] ?? [];
      ajouts[id] = {
        missions: (m[id] ?? []).filter((x) => x.statut === 'Terminée').length,
        missionsRecentes: (m[id] ?? []).slice(0, 5).map((x) => ({ title: x.titre, sub: x.clientNom, badge: x.statut })),
        avis: sesAvis.slice(0, 5).map((x) => ({ title: x.auteur, sub: x.commentaire, value: `${x.note}/5` })),
        note: sesAvis.length ? Math.round((sesAvis.reduce((t, x) => t + x.note, 0) / sesAvis.length) * 10) / 10 : 0,
      };
    }
  } else {
    const offs = await db.select().from(offres).where(inArray(offres.entrepriseId, ids)).orderBy(desc(offres.creeLe));
    const retenus = await db
      .select({ uid: offres.entrepriseId, titre: offres.titre, candidat: candidatures.candidat })
      .from(candidatures).innerJoin(offres, eq(candidatures.offreId, offres.id))
      .where(and(inArray(offres.entrepriseId, ids), eq(candidatures.statut, 'Retenu')));
    const o = regrouper(offs, 'entrepriseId'), r = regrouper(retenus, 'uid');
    for (const id of ids) {
      const actives = (o[id] ?? []).filter((x) => x.statut === 'Active');
      ajouts[id] = {
        offresActives: actives.length,
        offresListe: actives.map((x) => ({ title: x.titre, sub: x.localisation, badge: x.statut })),
        recrutements: (r[id] ?? []).map((x) => ({ title: x.candidat?.nom ?? 'Candidat', sub: x.titre, badge: 'Retenu' })),
      };
    }
  }
  return lignes.map((l) => (ajouts[l.id] ? { ...l, ...ajouts[l.id] } : l));
}

/* Modification par l’admin : seulement des valeurs simples ou des listes, de taille raisonnable. */
const TAILLE_MAX = 20000;
function modificationValide(modif) {
  if (!modif || typeof modif !== 'object' || Array.isArray(modif)) return null;
  const propre = {};
  for (const [cle, valeur] of Object.entries(modif)) {
    if (cle === 'id' || !/^[a-zA-Z]{1,40}$/.test(cle)) continue;
    const ok = ['string', 'number', 'boolean'].includes(typeof valeur) || Array.isArray(valeur) || valeur === null;
    if (ok) propre[cle] = valeur;
  }
  return Object.keys(propre).length && JSON.stringify(propre).length <= TAILLE_MAX ? propre : null;
}

/* Statut du compte selon le statut choisi par l’admin dans la fiche. */
function statutCompte(profil, statutFiche, actuel) {
  if (statutFiche === undefined) return actuel === 'suspendu' ? 'suspendu' : actuel;
  if (statutFiche === 'Suspendu') return 'suspendu';
  if (profil === 'mentor' && statutFiche === 'En attente') return 'a_valider';
  return 'actif';
}

/**
 * Applique une modification de l’admin à une fiche.
 * Renvoie la ligne mise à jour, null si le compte n’existe pas, ou { erreur } si la modification est refusée.
 * Un compte suspendu est déconnecté partout.
 */
export async function modifierFiche(db, id, modif) {
  const propre = modificationValide(modif);
  if (!propre) return { erreur: 'Modification invalide.' };
  const [u] = await db.select().from(utilisateurs).where(eq(utilisateurs.id, id)).limit(1);
  if (!u || !PROFILS_ANNUAIRE.includes(u.profil)) return null;

  const { id: _, typeCompte: __, ...ficheActuelle } = ligneAnnuaire(u);
  const { typeCompte: ___, ...propreSansType } = propre;
  const fiche = { ...ficheActuelle, ...propreSansType };
  const statut = statutCompte(u.profil, propre.statut, u.statut);
  const [maj] = await db
    .update(utilisateurs)
    .set({ details: { ...u.details, fiche }, statut, misAJourLe: new Date() })
    .where(eq(utilisateurs.id, id))
    .returning();
  if (statut === 'suspendu') await db.delete(sessions).where(eq(sessions.utilisateurId, id));
  return ligneAnnuaire(maj);
}

/** Supprime un compte de l’annuaire (ses sessions et son tuteur partent avec). Renvoie false s’il n’existe pas. */
export async function supprimerCompte(db, id) {
  const supprimes = await db
    .delete(utilisateurs)
    .where(and(eq(utilisateurs.id, id), sql`${utilisateurs.profil} in ('chercheur', 'prestataire', 'entreprise', 'mentor')`))
    .returning({ id: utilisateurs.id });
  return supprimes.length > 0;
}
