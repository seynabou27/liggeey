/* Statistiques du tableau de bord de l’admin, comptées dans la base (jamais inventées).

   - comptes par profil (hors admins), inscriptions des 6 derniers mois, comptes créés ce mois-ci ;
   - offres actives, candidatures, missions en cours ;
   - 5 dernières inscriptions ;
   - points de vigilance : documents à vérifier, signalements ouverts, comptes suspendus, mentors à valider.

   Les mois sont comptés à l’heure de Dakar (UTC). */

import { and, desc, eq, gte, inArray, ne, sql } from 'drizzle-orm';
import { utilisateurs, offres, candidatures, missions, documents, signalements } from './schema.mjs';
import { dateFr } from './annuaire.mjs';

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const LIBELLE_PROFIL = {
  chercheur: 'Chercheur d’emploi',
  prestataire: 'Prestataire',
  entreprise: 'Entreprise',
  jeune: 'Cap Métier',
  mentor: 'Mentor',
};

const nombre = (v) => Number(v) || 0;

/** Premier jour du mois, décalé de `decalage` mois (UTC). */
function debutMois(ref, decalage = 0) {
  return new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth() + decalage, 1));
}

/** Statut affiché d’un compte dans la liste des dernières inscriptions. */
function statutAffiche(u) {
  if (u.statut === 'suspendu') return 'Suspendu';
  if (u.statut === 'a_valider') return 'En attente';
  return u.details?.fiche?.statut || 'Nouveau';
}

export async function statistiquesAdmin(db, maintenant = new Date()) {
  const horsAdmin = ne(utilisateurs.profil, 'admin');
  const debut = debutMois(maintenant, -5);
  const ceMois = debutMois(maintenant);

  const [parProfil, parMois, [offresActives], [nbCandidatures], [candidaturesMois], [missionsEnCours], recents, [docsAttente], [signalementsOuverts]] = await Promise.all([
    db
      .select({ profil: utilisateurs.profil, statut: utilisateurs.statut, n: sql`count(*)` })
      .from(utilisateurs)
      .where(horsAdmin)
      .groupBy(utilisateurs.profil, utilisateurs.statut),
    db
      .select({ mois: sql`to_char(${utilisateurs.creeLe} at time zone 'UTC', 'YYYY-MM')`, n: sql`count(*)` })
      .from(utilisateurs)
      .where(and(horsAdmin, gte(utilisateurs.creeLe, debut)))
      .groupBy(sql`1`),
    db.select({ n: sql`count(*)` }).from(offres).where(eq(offres.statut, 'Active')),
    db.select({ n: sql`count(*)` }).from(candidatures),
    db.select({ n: sql`count(*)` }).from(candidatures).where(gte(candidatures.creeLe, ceMois)),
    db.select({ n: sql`count(*)` }).from(missions).where(inArray(missions.statut, ['Acceptée', 'En cours'])),
    db
      .select({ id: utilisateurs.id, nom: utilisateurs.nom, profil: utilisateurs.profil, statut: utilisateurs.statut, details: utilisateurs.details, creeLe: utilisateurs.creeLe })
      .from(utilisateurs)
      .where(horsAdmin)
      .orderBy(desc(utilisateurs.creeLe))
      .limit(5),
    db.select({ n: sql`count(*)` }).from(documents).where(and(eq(documents.actif, true), inArray(documents.statut, ['En attente', 'En cours']))),
    db.select({ n: sql`count(*)` }).from(signalements).where(eq(signalements.statut, 'Ouvert')),
  ]);

  const profils = Object.fromEntries(Object.keys(LIBELLE_PROFIL).map((p) => [p, 0]));
  let suspendus = 0;
  let mentorsAValider = 0;
  for (const l of parProfil) {
    if (l.profil in profils) profils[l.profil] += nombre(l.n);
    if (l.statut === 'suspendu') suspendus += nombre(l.n);
    if (l.profil === 'mentor' && l.statut === 'a_valider') mentorsAValider += nombre(l.n);
  }
  const total = Object.values(profils).reduce((a, b) => a + b, 0);

  const comptes = Object.fromEntries(parMois.map((l) => [l.mois, nombre(l.n)]));
  const inscriptions = Array.from({ length: 6 }, (_, i) => {
    const d = debutMois(maintenant, i - 5);
    const cle = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    return { mois: MOIS[d.getUTCMonth()], annee: d.getUTCFullYear(), valeur: comptes[cle] ?? 0 };
  });

  return {
    utilisateurs: { total, ceMois: inscriptions[5].valeur, parProfil: profils },
    offresActives: nombre(offresActives?.n),
    candidatures: { total: nombre(nbCandidatures?.n), ceMois: nombre(candidaturesMois?.n) },
    missionsEnCours: nombre(missionsEnCours?.n),
    inscriptions,
    dernieresInscriptions: recents.map((u) => ({
      id: u.id,
      nom: u.profil === 'entreprise' ? u.details?.entreprise || u.nom : u.nom,
      type: LIBELLE_PROFIL[u.profil] ?? u.profil,
      profil: u.profil,
      ville: u.details?.ville || u.details?.fiche?.ville || '—',
      date: dateFr(u.creeLe),
      statut: statutAffiche(u),
    })),
    vigilance: {
      documentsAVerifier: nombre(docsAttente?.n),
      signalementsOuverts: nombre(signalementsOuverts?.n),
      suspendus,
      mentorsAValider,
    },
  };
}
