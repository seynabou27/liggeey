/* Données de test (npm run db:amorcer) : les comptes de lib/fixtures/comptes.mjs.
   - les personnages, un par espace (Absatou Diallo, chercheuse ; Awa Diallo, entreprise ; etc.) ;
   - un compte par fiche de l’annuaire de l’admin (chercheurs, prestataires, entreprises, mentors).
   - les offres et candidatures (lib/fixtures/offres.mjs), créées une seule fois ;
   - les conversations avec l’équipe et les notifications de l’admin (lib/fixtures/messagerie.mjs), créées une seule fois ;
   - les profils des personnages et les documents à vérifier (lib/fixtures/profils.mjs), créés une seule fois ;
   - les services, missions et avis des prestataires (lib/fixtures/prestations.mjs), créés une seule fois ;
   - la régularisation (lib/fixtures/regularisation.mjs), créée une seule fois ;
   - Cap Métier et mentorat (lib/fixtures/cap.mjs), créés une seule fois ;
   - les abonnements et paiements (lib/fixtures/abonnements.mjs) et le suivi post-embauche (lib/fixtures/suivi.mjs),
     créés une seule fois.
   Mot de passe commun : MOT_DE_PASSE_TEST. Les comptes déjà présents sont laissés tels quels.

   npm run db:amorcer -- --reinitialiser : supprime puis recrée tous les comptes de test
   (annule les modifications faites depuis l’admin ou les espaces : suspension, candidatures, offres, messages, profils, documents…).

   Refusé en production : ces comptes ont un mot de passe connu de tous.
   Autorisé sur les prévisualisations Vercel (VERCEL_ENV=preview), qui ont leur propre base.

   Exception temporaire, soutenance (14 décembre 2026, à la demande) : en production, avec
   DEMONSTRATION_SOUTENANCE=true et MOT_DE_PASSE_DEMONSTRATION (12 caractères au moins, connu de la seule équipe),
   les mêmes comptes sont créés avec ce mot de passe à la place de MOT_DE_PASSE_TEST, pour que le site en ligne
   s’affiche comme en local. Lancé par scripts/avant-build.mjs. --reinitialiser y reste refusé. */
import { like, or } from 'drizzle-orm';
import { migrerDb, obtenirDb, fermerDb } from '../lib/serveur/db.mjs';
import { creerUtilisateur, ErreurDoublon } from '../lib/serveur/comptes.mjs';
import { utilisateurs } from '../lib/serveur/schema.mjs';
import { COMPTES_TEST, MOT_DE_PASSE_TEST, DOMAINE_TEST } from '../lib/fixtures/comptes.mjs';
import { construireOffresTest } from '../lib/fixtures/offres.mjs';
import { amorcerOffres, supprimerOffresTest } from '../lib/serveur/offres.mjs';
import { construireMessagerieTest } from '../lib/fixtures/messagerie.mjs';
import { amorcerMessagerie, supprimerMessagerieTest } from '../lib/serveur/messagerie.mjs';
import { construireProfilsTest } from '../lib/fixtures/profils.mjs';
import { amorcerProfils, supprimerProfilsTest } from '../lib/serveur/profils.mjs';
import { construirePrestationsTest } from '../lib/fixtures/prestations.mjs';
import { amorcerPrestations, supprimerPrestationsTest } from '../lib/serveur/prestations.mjs';
import { construireRegularisationTest } from '../lib/fixtures/regularisation.mjs';
import { amorcerRegularisation, supprimerRegularisationTest } from '../lib/serveur/regularisation.mjs';
import { construireCapTest, JEUNES_CAP_INITIAL, SEANCES_INITIAL } from '../lib/fixtures/cap.mjs';
import { amorcerCap, supprimerCapTest } from '../lib/serveur/cap.mjs';
import { construireAbonnementsTest } from '../lib/fixtures/abonnements.mjs';
import { amorcerAbonnements, supprimerAbonnementsTest } from '../lib/serveur/abonnements.mjs';
import { construireSuiviTest } from '../lib/fixtures/suivi.mjs';
import { amorcerSuivi, supprimerSuiviTest } from '../lib/serveur/suivi.mjs';
import { supprimerCoachingsTest } from '../lib/serveur/coachings.mjs';

const reinitialiser = process.argv.includes('--reinitialiser');
const enProduction = process.env.VERCEL_ENV === 'production' || (process.env.NODE_ENV === 'production' && process.env.VERCEL_ENV !== 'preview');
const motDePasseDemonstration = process.env.MOT_DE_PASSE_DEMONSTRATION || '';
const demonstration = enProduction && process.env.DEMONSTRATION_SOUTENANCE === 'true' && motDePasseDemonstration.length >= 12 && !reinitialiser;
if (enProduction && !demonstration) {
  console.error('Données de test refusées en production.');
  process.exit(1);
}
const motDePasse = demonstration ? motDePasseDemonstration : MOT_DE_PASSE_TEST;

try {
  await migrerDb();
  const db = await obtenirDb();

  if (reinitialiser) {
    await supprimerSuiviTest(db); // avant les candidatures de test, dont dépendent les embauches créées pendant les essais
    await supprimerOffresTest(db);
    await supprimerMessagerieTest(db);
    await supprimerProfilsTest(db);
    await supprimerPrestationsTest(db);
    await supprimerRegularisationTest(db);
    await supprimerCapTest(db, { clesJeunes: JEUNES_CAP_INITIAL.map((j) => j.id), clesMentores: SEANCES_INITIAL.map((x) => x.mentoreId) });
    await supprimerAbonnementsTest(db);
    await supprimerCoachingsTest(db);
  }

  // Anciens comptes de démonstration (demo-…@liggeey.sn), remplacés par les comptes de test.
  const conditions = [like(utilisateurs.email, 'demo-%@liggeey.sn')];
  // Comptes de test : e-mail @test.liggeey.sn, ou numéro de la plage fictive +221 33 000 … (jeunes sans e-mail).
  if (reinitialiser) conditions.push(like(utilisateurs.email, `%@${DOMAINE_TEST}`), like(utilisateurs.telephone, '+22133000%'));
  const supprimes = await db.delete(utilisateurs).where(or(...conditions)).returning({ id: utilisateurs.id });
  if (supprimes.length) console.log(`  ${supprimes.length} compte(s) supprimé(s) avant création`);

  let crees = 0;
  for (const compte of COMPTES_TEST) {
    const { tuteur, statut = 'actif', ...reste } = compte;
    try {
      await creerUtilisateur(db, {
        ...reste,
        statut,
        motDePasse,
        tuteur: tuteur ? { ...tuteur, accordLe: tuteur.accord === 'accorde' ? new Date() : null } : null,
      });
      crees += 1;
      if (compte.details.personnage) console.log(`  créé    ${compte.profil.padEnd(12)} ${compte.email}`);
    } catch (erreur) {
      if (!(erreur instanceof ErreurDoublon)) throw erreur;
      if (compte.details.personnage) console.log(`  présent ${compte.profil.padEnd(12)} ${compte.email}`);
    }
  }
  console.log(`\n${crees} compte(s) créé(s) sur ${COMPTES_TEST.length} (personnages ci-dessus, plus l’annuaire de l’admin).`);
  const o = await amorcerOffres(db, construireOffresTest());
  console.log(o.offres ? `${o.offres} offres et ${o.candidatures} candidatures créées.` : 'Offres et candidatures de test déjà présentes.');
  const m = await amorcerMessagerie(db, construireMessagerieTest());
  console.log(m.conversations || m.notifications ? `${m.conversations} conversations et ${m.notifications} notifications créées.` : 'Messagerie de test déjà présente.');
  const pr = await amorcerProfils(db, construireProfilsTest());
  console.log(`${pr.profils} profil(s) et ${pr.documents} document(s) de test créés.`);
  const ps = await amorcerPrestations(db, construirePrestationsTest());
  console.log(ps.services ? `${ps.services} services, ${ps.missions} missions et ${ps.avis} avis créés.` : 'Services et missions de test déjà présents.');
  const rg = await amorcerRegularisation(db, construireRegularisationTest());
  console.log(rg ? `${rg} étapes de régularisation créées.` : 'Régularisation de test déjà présente.');
  const cap = await amorcerCap(db, construireCapTest());
  console.log(cap.jeunes ? `${cap.jeunes} jeunes Cap Métier, ${cap.seances} séances et ${cap.notes} comptes rendus créés.` : 'Cap Métier de test déjà présent.');
  const ab = await amorcerAbonnements(db, construireAbonnementsTest());
  console.log(ab.abonnements ? `${ab.abonnements} abonnements et ${ab.paiements} paiements créés.` : 'Abonnements de test déjà présents.');
  const sv = await amorcerSuivi(db, construireSuiviTest());
  console.log(sv.embauches ? `${sv.embauches} embauches suivies et ${sv.signalements} signalements créés.` : 'Suivi post-embauche de test déjà présent.');
  // En production, le mot de passe n’est jamais écrit dans les journaux.
  console.log(demonstration ? 'Mot de passe des comptes de test : MOT_DE_PASSE_DEMONSTRATION (réglage Vercel).' : `Mot de passe de tous les comptes de test : ${MOT_DE_PASSE_TEST}`);
} catch (erreur) {
  console.error('Échec :', erreur);
  process.exitCode = 1;
} finally {
  await fermerDb();
}
