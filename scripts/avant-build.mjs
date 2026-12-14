/* Lancé par Vercel avant chaque build (script « vercel-build » de package.json).

   Production (VERCEL_ENV=production) :
   - vérifie les réglages : le build s’arrête si un réglage manque ou est dangereux ;
   - applique les migrations de la base (drizzle/) ;
   - soutenance (exception temporaire) : avec DEMONSTRATION_SOUTENANCE=true et MOT_DE_PASSE_DEMONSTRATION,
     crée aussi les comptes de démonstration et leurs données (scripts/db-amorcer.mjs).

   Prévisualisation (VERCEL_ENV=preview) :
   - ne touche pas à la base, sauf si MIGRATIONS_AUTO=true. À ne mettre que si chaque prévisualisation
     a sa propre branche de base Neon (option de l’intégration Neon) : sinon, une prévisualisation
     modifierait la base de production avec des migrations pas encore validées ;
   - avec MIGRATIONS_AUTO=true et DONNEES_DE_TEST=true : crée aussi les comptes de test (lib/fixtures/comptes.mjs).

   Hors de Vercel, ce script ne fait rien. */
import { spawnSync } from 'node:child_process';

const env = process.env.VERCEL_ENV;
if (!env) process.exit(0);

const erreurs = [];
const avertissements = [];
const vrai = (nom) => process.env[nom] === 'true';

if (env === 'production') {
  const site = process.env.NEXT_PUBLIC_SITE_URL || '';
  if (!/^https:\/\/[^/]+[^/]$/.test(site) || site.includes('localhost')) {
    erreurs.push('NEXT_PUBLIC_SITE_URL : adresse publique du site, en https et sans « / » final (ex. https://liggeey.sn).');
  }
  if (!process.env.DATABASE_URL) erreurs.push('DATABASE_URL : adresse de la base Neon (posée par l’intégration Neon).');
  if (vrai('DONNEES_DE_TEST')) {
    erreurs.push('DONNEES_DE_TEST doit être vide : les comptes de test (mot de passe connu de tous) n’existent pas en production.');
  }
  // Soutenance (exception temporaire) : comptes de test créés avec un mot de passe secret, voir scripts/db-amorcer.mjs.
  if (vrai('DEMONSTRATION_SOUTENANCE')) {
    if ((process.env.MOT_DE_PASSE_DEMONSTRATION || '').length < 12) {
      erreurs.push('MOT_DE_PASSE_DEMONSTRATION : mot de passe des comptes de démonstration, 12 caractères au moins (jamais « test1234 »).');
    } else {
      avertissements.push('DEMONSTRATION_SOUTENANCE=true : les comptes de démonstration et leurs données sont dans la base en ligne. À retirer après la soutenance.');
    }
  }
  if (vrai('NEXT_PUBLIC_PUB_EXEMPLE')) erreurs.push('NEXT_PUBLIC_PUB_EXEMPLE doit être à false : la bannière d’exemple est réservée aux tests.');
  if (vrai('PAIEMENTS_SIMULES')) erreurs.push('PAIEMENTS_SIMULES doit être vide : en production, les abonnements se paient pour de vrai (PayTech).');
  if (!process.env.PAYTECH_API_KEY || !process.env.PAYTECH_API_SECRET) {
    avertissements.push('PAYTECH_API_KEY / PAYTECH_API_SECRET vides : le paiement des formules est fermé (message « pas encore ouvert »).');
  } else if (process.env.PAYTECH_ENV !== 'prod') {
    avertissements.push('PAYTECH_ENV n’est pas « prod » : PayTech débite 100 à 150 FCFA par paiement, quel que soit le prix de la formule.');
  }
  if (!process.env.FORM_WEBHOOK_URL) {
    avertissements.push('FORM_WEBHOOK_URL vide : les demandes (contact, démo, Job Dating, newsletter) ne seront écrites que dans les journaux de Vercel.');
  }
  if (vrai('NEXT_PUBLIC_DEMO_OFFRES')) avertissements.push('NEXT_PUBLIC_DEMO_OFFRES=true : la vitrine de l’accueil affiche des offres fictives.');
}

for (const a of avertissements) console.warn(`⚠️  ${a}`);
if (erreurs.length > 0) {
  console.error(`\nMise en ligne arrêtée (${env}) : corrigez ces variables dans Vercel › Settings › Environment Variables, puis relancez le déploiement.\n`);
  for (const e of erreurs) console.error(`  ✗ ${e}`);
  process.exit(1);
}

const migrer = env === 'production' || (env === 'preview' && vrai('MIGRATIONS_AUTO'));
if (!migrer) {
  console.log(`Base de données : pas de migration pour cet environnement (${env}).`);
  process.exit(0);
}

const lancer = (script) => {
  const r = spawnSync(process.execPath, [script], { stdio: 'inherit' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};
lancer('scripts/db-migrer.mjs');
if (env === 'preview' && vrai('DONNEES_DE_TEST')) lancer('scripts/db-amorcer.mjs');
if (env === 'production' && vrai('DEMONSTRATION_SOUTENANCE')) lancer('scripts/db-amorcer.mjs');
