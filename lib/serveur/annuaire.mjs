/* Annuaire de l’admin : chercheurs, prestataires, entreprises et mentors, lus dans la base.

   Chaque ligne a la forme des fiches du prototype (lib/fixtures/annuaire.mjs), pour que les écrans
   de l’admin restent identiques :
   - un compte de test garde sa fiche complète dans details.fiche ;
   - un compte créé par l’inscription n’a pas de fiche : elle est construite à partir du compte
     (statut « Nouveau », listes vides). La première modification par l’admin l’enregistre. */

import { and, asc, eq, sql } from 'drizzle-orm';
import { utilisateurs, sessions } from './schema.mjs';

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

/** Ligne affichée par l’admin : la fiche, l’identifiant du compte, et le statut « Suspendu » s’il l’est. */
export function ligneAnnuaire(u) {
  const fiche = u.details?.fiche ?? ficheDepuisCompte(u);
  return { ...fiche, id: u.id, ...(u.statut === 'suspendu' ? { statut: 'Suspendu' } : {}) };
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
  return lignes.map(ligneAnnuaire);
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

  const { id: _, ...ficheActuelle } = ligneAnnuaire(u);
  const fiche = { ...ficheActuelle, ...propre };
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
