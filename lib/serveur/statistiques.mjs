/* Statistiques du tableau de bord de l’admin, comptées dans la base (jamais inventées).

   - comptes par profil (hors admins), inscriptions des 6 derniers mois, comptes créés ce mois-ci ;
   - offres actives, candidatures, missions en cours ;
   - 5 dernières inscriptions ;
   - points de vigilance : documents à vérifier, signalements ouverts, comptes suspendus, mentors à valider ;
   - évolution des 6 derniers mois (inscriptions, candidatures, offres publiées, revenus payés), et les mêmes
     chiffres du début du mois précédent jusqu’au même jour, pour comparer à période égale ;
   - 6 dernières candidatures, 5 offres les plus demandées, activité récente (inscriptions, candidatures, paiements).

   Les mois sont comptés à l’heure de Dakar (UTC). */

import { and, desc, eq, gte, inArray, ne, sql } from 'drizzle-orm';
import { utilisateurs, offres, candidatures, missions, documents, signalements, paiements } from './schema.mjs';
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
/** « 2026-12-11 » (jour UTC), pour les colonnes de type date. */
const jour = (d) => d.toISOString().slice(0, 10);
/** « 18 h 04 » (heure de Dakar = UTC). */
const heureFr = (d) => `${d.getUTCHours()} h ${String(d.getUTCMinutes()).padStart(2, '0')}`;
const cleMois = (d) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;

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

  // Période de comparaison : du 1er du mois précédent au même moment du mois (jamais au-delà de sa fin).
  const debutPrec = debutMois(maintenant, -1);
  const finPrec = new Date(Math.min(debutPrec.getTime() + (maintenant.getTime() - ceMois.getTime()), ceMois.getTime()));
  const parMoisDe = (colonne) => sql`to_char(${colonne} at time zone 'UTC', 'YYYY-MM')`;
  const paye = eq(paiements.statut, 'Payé');

  const [
    parProfil, parMois, [offresActives], [nbCandidatures], [candidaturesMois], [missionsEnCours], recents, [docsAttente], [signalementsOuverts],
    candParMois, offresParMois, revenusParMois, [inscPrec], [candPrec], [offresPrec], [revenusPrec], candRecentes, offresDemandees, paiementsRecents,
  ] = await Promise.all([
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
    // Évolution sur 6 mois
    db.select({ mois: parMoisDe(candidatures.creeLe), n: sql`count(*)` }).from(candidatures).where(gte(candidatures.creeLe, debut)).groupBy(sql`1`),
    db
      .select({ mois: sql`to_char(${offres.publieeLe}, 'YYYY-MM')`, n: sql`count(*)` })
      .from(offres)
      .where(sql`${offres.publieeLe} >= ${jour(debut)}`)
      .groupBy(sql`1`),
    db
      .select({ mois: sql`to_char(${paiements.date}, 'YYYY-MM')`, espace: paiements.espace, n: sql`coalesce(sum(${paiements.montant}), 0)` })
      .from(paiements)
      .where(and(paye, sql`${paiements.date} >= ${jour(debut)}`))
      .groupBy(sql`1`, paiements.espace),
    // Même période du mois précédent
    db.select({ n: sql`count(*)` }).from(utilisateurs).where(and(horsAdmin, gte(utilisateurs.creeLe, debutPrec), sql`${utilisateurs.creeLe} < ${finPrec.toISOString()}`)),
    db.select({ n: sql`count(*)` }).from(candidatures).where(and(gte(candidatures.creeLe, debutPrec), sql`${candidatures.creeLe} < ${finPrec.toISOString()}`)),
    db.select({ n: sql`count(*)` }).from(offres).where(sql`${offres.publieeLe} >= ${jour(debutPrec)} and ${offres.publieeLe} <= ${jour(finPrec)}`),
    db.select({ n: sql`coalesce(sum(${paiements.montant}), 0)` }).from(paiements).where(and(paye, sql`${paiements.date} >= ${jour(debutPrec)} and ${paiements.date} <= ${jour(finPrec)}`)),
    // Listes
    db
      .select({ id: candidatures.id, candidat: candidatures.candidat, statut: candidatures.statut, creeLe: candidatures.creeLe, titre: offres.titre, entreprise: offres.entrepriseNom })
      .from(candidatures)
      .innerJoin(offres, eq(candidatures.offreId, offres.id))
      .orderBy(desc(candidatures.creeLe))
      .limit(6),
    db
      .select({ id: offres.id, titre: offres.titre, entreprise: offres.entrepriseNom, ville: offres.localisation, contrat: offres.contrat, statut: offres.statut, n: sql`count(${candidatures.id})` })
      .from(offres)
      .innerJoin(candidatures, eq(candidatures.offreId, offres.id))
      .groupBy(offres.id)
      .orderBy(sql`count(${candidatures.id}) desc`, desc(offres.creeLe))
      .limit(5),
    db
      .select({ id: paiements.id, client: paiements.client, offre: paiements.offre, montant: paiements.montant, moyen: paiements.moyen, confirmeLe: paiements.confirmeLe, creeLe: paiements.creeLe })
      .from(paiements)
      .where(paye)
      .orderBy(desc(sql`coalesce(${paiements.confirmeLe}, ${paiements.creeLe})`))
      .limit(2),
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

  const parCle = (lignes) => Object.fromEntries(lignes.map((l) => [l.mois, nombre(l.n)]));
  const comptes = parCle(parMois);
  const candComptes = parCle(candParMois);
  const offresComptes = parCle(offresParMois);
  const revenusComptes = {};
  const revenusParEspace = { chercheur: 0, prestataire: 0, entreprise: 0 };
  for (const l of revenusParMois) {
    revenusComptes[l.mois] = (revenusComptes[l.mois] ?? 0) + nombre(l.n);
    if (l.espace in revenusParEspace) revenusParEspace[l.espace] += nombre(l.n);
  }
  const evolution = Array.from({ length: 6 }, (_, i) => {
    const d = debutMois(maintenant, i - 5);
    const cle = cleMois(d);
    return {
      mois: MOIS[d.getUTCMonth()],
      annee: d.getUTCFullYear(),
      inscriptions: comptes[cle] ?? 0,
      candidatures: candComptes[cle] ?? 0,
      offres: offresComptes[cle] ?? 0,
      revenus: revenusComptes[cle] ?? 0,
    };
  });
  const inscriptions = evolution.map((m) => ({ mois: m.mois, annee: m.annee, valeur: m.inscriptions }));

  // Activité récente : les 2 dernières inscriptions, candidatures et paiements, mêlées du plus récent au plus ancien.
  const quand = (d) => ({ le: d.toISOString(), date: dateFr(d), heure: heureFr(d) });
  const activite = [
    ...recents.slice(0, 2).map((u) => ({
      id: `u-${u.id}`,
      type: 'inscription',
      titre: u.profil === 'entreprise' ? u.details?.entreprise || u.nom : u.nom,
      detail: `Nouveau compte · ${LIBELLE_PROFIL[u.profil] ?? u.profil}`,
      ...quand(u.creeLe),
    })),
    ...candRecentes.slice(0, 2).map((c) => ({
      id: `c-${c.id}`,
      type: 'candidature',
      titre: c.candidat?.nom || 'Candidat',
      detail: `A postulé · ${c.titre}`,
      ...quand(c.creeLe),
    })),
    ...paiementsRecents.slice(0, 2).map((p) => ({
      id: `p-${p.id}`,
      type: 'paiement',
      titre: p.client,
      detail: `Formule ${p.offre} · ${p.moyen}`,
      montant: p.montant,
      ...quand(p.confirmeLe ?? p.creeLe),
    })),
  ]
    .sort((a, b) => b.le.localeCompare(a.le));

  return {
    utilisateurs: { total, ceMois: inscriptions[5].valeur, parProfil: profils },
    offresActives: nombre(offresActives?.n),
    candidatures: { total: nombre(nbCandidatures?.n), ceMois: nombre(candidaturesMois?.n) },
    missionsEnCours: nombre(missionsEnCours?.n),
    inscriptions,
    evolution,
    /** Mêmes chiffres du 1er du mois précédent au même jour (comparaison à période égale). */
    comparaison: {
      inscriptions: nombre(inscPrec?.n),
      candidatures: nombre(candPrec?.n),
      offres: nombre(offresPrec?.n),
      revenus: nombre(revenusPrec?.n),
      /** « du 1er au 11 novembre » (dernier jour compté). */
      periode: `du 1er au ${dateFr(new Date(Math.max(finPrec.getTime() - 1, debutPrec.getTime()))).replace(/ \d{4}$/, '')}`,
    },
    revenus: { ceMois: evolution[5].revenus, parEspace: revenusParEspace },
    dernieresCandidatures: candRecentes.map((c) => ({
      id: c.id,
      nom: c.candidat?.nom || 'Candidat',
      metier: c.candidat?.metier || '',
      offre: c.titre,
      entreprise: c.entreprise,
      date: dateFr(c.creeLe),
      statut: c.statut,
    })),
    offresDemandees: offresDemandees.map((o) => ({ id: o.id, titre: o.titre, entreprise: o.entreprise, ville: o.ville, contrat: o.contrat, statut: o.statut, candidatures: nombre(o.n) })),
    activite,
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
