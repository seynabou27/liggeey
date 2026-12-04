/* Crée un compte admin (les admins ne passent pas par l'inscription).

   Le plus simple : npm run db:admin, puis répondre aux questions (adresse de la base, nom, e-mail,
   téléphone, mot de passe masqué), et confirmer.

   Réseau qui bloque les bases de données (connexion coupée, ECONNRESET) : npm run db:admin -- --sql
   pose les mêmes questions sans se connecter, puis affiche une commande à coller dans l’éditeur SQL de Neon.

   Sans questions (scripts) : ADMIN_NOM="Prénom Nom" ADMIN_EMAIL=… ADMIN_TELEPHONE=… ADMIN_MOT_DE_PASSE=… npm run db:admin
   Les variables peuvent aussi être posées dans .env.local, puis retirées après usage. */
import { stdin, stdout } from 'node:process';
import readline from 'node:readline/promises';
import { Writable } from 'node:stream';
import { migrerDb, obtenirDb, fermerDb } from '../lib/serveur/db.mjs';
import { creerUtilisateur, ErreurDoublon } from '../lib/serveur/comptes.mjs';
import { chiffrerMotDePasse } from '../lib/serveur/motDePasse.mjs';
import { motDePasseValide, normaliserEmail, normaliserTelephone } from '../lib/comptes.mjs';

const env = process.env;
const modeSql = process.argv.includes('--sql');
const complet = env.ADMIN_NOM && env.ADMIN_EMAIL && env.ADMIN_TELEPHONE && env.ADMIN_MOT_DE_PASSE;

if (!complet && stdin.isTTY) {
  await poserLesQuestions();
}

const telephone = normaliserTelephone(env.ADMIN_TELEPHONE);
if (!env.ADMIN_NOM || !env.ADMIN_EMAIL || !telephone || !motDePasseValide(env.ADMIN_MOT_DE_PASSE) || env.ADMIN_MOT_DE_PASSE.length < 12) {
  console.error('Renseignez ADMIN_NOM, ADMIN_EMAIL, ADMIN_TELEPHONE (numéro sénégalais) et ADMIN_MOT_DE_PASSE (12 caractères minimum, dont un chiffre).');
  process.exit(1);
}

if (modeSql) {
  await afficherCommandeSql();
  process.exit(0);
}

try {
  await migrerDb();
  const db = await obtenirDb();
  await creerUtilisateur(db, {
    profil: 'admin',
    statut: 'actif',
    nom: env.ADMIN_NOM.trim(),
    email: normaliserEmail(env.ADMIN_EMAIL),
    telephone,
    dateNaissance: null,
    details: {},
    motDePasse: env.ADMIN_MOT_DE_PASSE,
    tuteur: null,
  });
  console.log(`\n✓ Compte admin créé pour ${normaliserEmail(env.ADMIN_EMAIL)}. Vous pouvez vous connecter.`);
} catch (erreur) {
  console.error(erreur instanceof ErreurDoublon ? erreur.message : erreur);
  process.exitCode = 1;
} finally {
  await fermerDb();
}

/** Questions une par une, avec vérification de chaque réponse. Le mot de passe ne s’affiche pas. */
async function poserLesQuestions() {
  // Sortie relayée vers le terminal, sauf pendant une réponse masquée (adresse de la base, mot de passe).
  let masquer = false;
  const sortie = new Writable({
    write(morceau, _encodage, suite) {
      const texte = morceau.toString();
      if (!masquer) stdout.write(texte);
      else if (/[\r\n]/.test(texte)) stdout.write('\n');
      suite();
    },
  });
  sortie.columns = stdout.columns;
  const rl = readline.createInterface({ input: stdin, output: sortie, terminal: true });
  const demander = async (question, valide, aide, { cache = false } = {}) => {
    for (;;) {
      const attente = rl.question(question);
      masquer = cache;
      const reponse = (await attente).trim();
      masquer = false;
      if (valide(reponse)) return reponse;
      console.log(`  → ${aide}`);
    }
  };

  console.log('\nCréation d’un compte admin LIGGEEY. Répondez aux questions, puis appuyez sur Entrée.\n');

  if (!modeSql && !env.DATABASE_URL) {
    console.log('Adresse de la base : dans Vercel, Storage › votre base Neon, copiez DATABASE_URL_UNPOOLED');
    console.log('(elle commence par postgresql:// et ne contient pas « pooler »). Elle ne s’affichera pas.');
    const url = await demander(
      'Adresse de la base : ',
      (r) => /^postgres(ql)?:\/\//.test(r),
      'L’adresse doit commencer par postgresql://',
      { cache: true },
    );
    env.DATABASE_URL = url;
    env.DATABASE_URL_UNPOOLED = url;
  }

  env.ADMIN_NOM ||= await demander('Prénom et nom : ', (r) => r.length >= 3, 'Indiquez au moins 3 caractères.');
  env.ADMIN_EMAIL ||= await demander('Adresse e-mail : ', (r) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r), 'Adresse e-mail invalide.');
  env.ADMIN_TELEPHONE ||= await demander(
    'Téléphone (ex. : 77 000 00 00) : ',
    (r) => !!normaliserTelephone(r),
    'Numéro sénégalais attendu, par exemple 77 000 00 00.',
  );
  if (!env.ADMIN_MOT_DE_PASSE) {
    for (;;) {
      const mdp = await demander(
        'Mot de passe (il ne s’affiche pas) : ',
        (r) => r.length >= 12 && motDePasseValide(r),
        '12 caractères minimum, dont au moins un chiffre.',
        { cache: true },
      );
      const confirmation = await demander('Retapez le mot de passe : ', () => true, '', { cache: true });
      if (mdp === confirmation) { env.ADMIN_MOT_DE_PASSE = mdp; break; }
      console.log('  → Les deux mots de passe sont différents. Recommencez.');
    }
  }

  const base = modeSql ? 'commande à coller dans Neon' : new URL(env.DATABASE_URL).hostname;
  console.log(`\nRécapitulatif :\n  Base : ${base}\n  Nom : ${env.ADMIN_NOM}\n  E-mail : ${env.ADMIN_EMAIL}\n  Téléphone : ${env.ADMIN_TELEPHONE}`);
  const ok = await demander('Créer ce compte admin ? (o/n) : ', (r) => /^[onON]/.test(r), 'Répondez o (oui) ou n (non).');
  rl.close();
  if (!/^[oO]/.test(ok)) {
    console.log('Rien n’a été créé.');
    process.exit(0);
  }
}

/** Mode --sql : la ligne du compte admin, à coller dans l’éditeur SQL de Neon (seule l’empreinte du mot de passe y figure). */
async function afficherCommandeSql() {
  const texte = (v) => `'${String(v).replace(/'/g, "''")}'`;
  const valeurs = [
    "'admin'",
    "'actif'",
    texte(env.ADMIN_NOM.trim()),
    texte(normaliserEmail(env.ADMIN_EMAIL)),
    texte(telephone),
    // Sans « $ » dans la commande : l’éditeur de Neon prend « $1 » pour un paramètre. chr(36) = « $ ».
    `replace(${texte((await chiffrerMotDePasse(env.ADMIN_MOT_DE_PASSE)).replaceAll('$', '#'))}, '#', chr(36))`,
    "'{}'::jsonb",
    'now()',
  ];
  console.log('\nCopiez la commande ci-dessous (de INSERT jusqu’au point-virgule), puis collez-la dans l’éditeur SQL de Neon et cliquez sur Run :\n');
  console.log('INSERT INTO utilisateurs (profil, statut, nom, email, telephone, mot_de_passe_hash, details, cgu_acceptees_le)');
  console.log(`VALUES (${valeurs.join(', ')});\n`);
}
