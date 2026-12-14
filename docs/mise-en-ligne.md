# Mise en ligne sur Vercel avec Neon

Ce guide met le site et la plateforme en ligne :

- le site est hébergé par **Vercel**, en région Francfort (`fra1`, réglée dans `vercel.json`) ;
- la base de données est sur **Neon** (PostgreSQL), dans la même région, pour des requêtes rapides.

Le projet est déjà prêt côté code. Les étapes ci-dessous se font dans les tableaux de bord de Vercel, de Neon et de votre registraire de domaine.

Comptez environ une heure, hors délai de propagation du domaine.

## Ce que fait le code tout seul

À chaque déploiement, Vercel lance `npm run vercel-build`, c'est-à-dire `scripts/avant-build.mjs` puis le build.

- **En production**, le script :
  - vérifie les réglages, et **arrête la mise en ligne** si l'un d'eux manque ou est dangereux (comptes de test activés, bannière d'exemple, adresse du site absente…). Le message dit quoi corriger ;
  - applique les migrations de la base (`drizzle/`). Vous n'avez rien à lancer à la main.
- **En prévisualisation** (toute branche autre que `main`), le script ne touche pas à la base, sauf réglage contraire (voir l'étape 3).

## 1. Créer les comptes

1. **Vercel** : créez un compte sur vercel.com avec le compte GitHub qui a accès au dépôt `seynabou27/liggeey`.
   - L'offre gratuite **Hobby est réservée à un usage personnel et non commercial**. LIGGEEY vend des abonnements : prenez l'offre **Pro**, d'environ 20 $ par mois et par membre de l'équipe (tarif à vérifier sur vercel.com/pricing).
2. **Neon** : pas besoin d'aller sur neon.tech. La base se crée depuis Vercel (étape 3), avec une facturation regroupée sur Vercel. L'offre gratuite de Neon suffit pour le pilote.

## 2. Importer le projet dans Vercel

1. Dans Vercel, cliquez sur **Add New › Project**, puis choisissez le dépôt `seynabou27/liggeey`.
2. Vérifiez trois réglages :
   - **Framework** : Next.js, détecté tout seul ;
   - **Root Directory** : la racine du dépôt, à laisser tel quel ;
   - **Branche de production** : `main`, à vérifier ensuite dans Settings › Git.
3. Cliquez sur **Deploy**. Le premier déploiement **va échouer**, avec le message « Mise en ligne arrêtée » : c'est normal, les réglages ne sont pas encore posés. Le projet est créé, c'est ce qui compte.

## 3. Créer la base Neon

1. Dans le projet Vercel, ouvrez l'onglet **Storage**, puis **Create Database** et choisissez **Neon**.
2. **Région** : **Frankfurt** (AWS `eu-central-1`), la même que le site.
3. Reliez la base au projet pour l'environnement **Production**. Vercel ajoute alors tout seul `DATABASE_URL` et `DATABASE_URL_UNPOOLED` aux variables du projet.
4. Pour les **prévisualisations**, deux choix :
   - **recommandé** : activez l'option de Neon qui crée **une branche de base par prévisualisation** (son nom varie selon les versions, par exemple « Create database branch for deployment » › Preview). Ajoutez ensuite `MIGRATIONS_AUTO=true` et `DONNEES_DE_TEST=true` dans l'environnement Preview (étape 4). Chaque prévisualisation aura sa propre copie de la base, avec les comptes de test (liste dans le README) ;
   - sinon, ne reliez pas la base aux prévisualisations et laissez `MIGRATIONS_AUTO` vide. Les prévisualisations ne toucheront jamais à la base de production, mais la connexion n'y marchera pas.

> **Ne mettez jamais `MIGRATIONS_AUTO=true` si les prévisualisations utilisent la base de production** : une branche en cours de travail pourrait modifier la vraie base.

## 4. Renseigner les variables

Dans **Settings › Environment Variables**, ajoutez les variables suivantes. Choisissez l'environnement (Production ou Preview) au moment de l'ajout.

| Variable | Production | Preview |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://liggeey.sn` | `https://liggeey.sn` |
| `NEXT_PUBLIC_APP_URL` | `/plateforme` | `/plateforme` |
| `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | posées par Neon | posées par Neon, si la base est reliée |
| `DONNEES_DE_TEST` | ne pas mettre (le build s'arrête sinon) | `true` si `MIGRATIONS_AUTO=true`, sinon vide |
| `NEXT_PUBLIC_PUB_EXEMPLE` | `false` (obligatoire) | au choix |
| `NEXT_PUBLIC_DEMO_OFFRES` | `false` : l'accueil affiche les offres actives de la base (ou « Les premières offres vérifiées arrivent… » s'il n'y en a pas) | `true` |
| `FORM_WEBHOOK_URL` | l'adresse du script Google avec sa clé : voir [formulaires-gmail/README.md](formulaires-gmail/README.md) | vide |
| `NEXT_PUBLIC_WAVE_PAYMENT_URL`, `NEXT_PUBLIC_OM_PAYMENT_URL` | liens marchands du Job Dating | vide |
| `PAYTECH_API_KEY`, `PAYTECH_API_SECRET` | clés de l'espace marchand PayTech (paiement des formules) | clés de test, ou vide |
| `PAYTECH_ENV` | `prod` (compte validé par PayTech) | `test` |
| `PAIEMENTS_SIMULES` | ne pas mettre (le build s'arrête sinon) | `true` pour tester le parcours sans PayTech |
| `APP_API_URL` | vide | vide |
| `MIGRATIONS_AUTO` | ne pas mettre | `true` seulement avec une branche Neon par prévisualisation |
| `DEMONSTRATION_SOUTENANCE` | `true` seulement pour la soutenance (comptes de démonstration dans la base en ligne), à retirer ensuite | ne pas mettre |
| `MOT_DE_PASSE_DEMONSTRATION` | avec `DEMONSTRATION_SOUTENANCE` : mot de passe des comptes de démonstration, 12 caractères au moins, connu de l’équipe seule | ne pas mettre |

À savoir :

- Les variables qui commencent par `NEXT_PUBLIC_` sont figées au moment du build. Après en avoir changé une, relancez un déploiement : Deployments › ⋯ › **Redeploy**.
- Sans `FORM_WEBHOOK_URL`, les demandes de contact et de démo ne sont écrites que dans les journaux de Vercel. Le build l'accepte, mais vous risquez de les manquer.

### Paiement des formules (PayTech)

Les formules Essentiel, Premium et Entreprise se paient par Wave ou Orange Money, via l'agrégateur sénégalais PayTech (un seul contrat pour les deux).

1. Créez un compte marchand sur https://paytech.sn, puis copiez la clé API et la clé secrète (Paramètres › API) dans `PAYTECH_API_KEY` et `PAYTECH_API_SECRET`.
2. Testez d'abord avec `PAYTECH_ENV=test` : PayTech débite alors 100 à 150 FCFA, quel que soit le prix de la formule.
3. Pour passer en `prod`, PayTech demande l'activation du compte (e-mail à contact@paytech.sn, objet « Activation Compte PayTech », avec NINEA, pièce d'identité, registre du commerce, statuts, justificatif de domicile et téléphone).
4. Rien à déclarer chez PayTech pour les adresses : chaque demande de paiement donne l'adresse de notification (`https://liggeey.sn/api/paiements/notification`) et la page de retour (« Abonnement »).

À savoir :

- la formule s'active à la réception de la notification de PayTech, vérifiée par sa signature (HMAC) ; la page de retour seule ne suffit pas ;
- pas de prélèvement automatique avec Wave et Orange Money : trois jours avant la fin du mois payé, la personne reçoit un message dans « Messages » ; sans nouveau paiement, elle revient à l'Essentiel (offert pendant le pilote) ou, pour une entreprise, à « sans formule » ;
- « Rembourser », dans l'écran « Abonnements » de l'admin, demande le remboursement à PayTech ;
- sans clés PayTech en production, le paiement affiche « Le paiement en ligne n'est pas encore ouvert » et renvoie vers WhatsApp.

## 5. Déployer

1. Onglet **Deployments**, dernier déploiement, puis **⋯ › Redeploy**.
2. Dans le journal du build, vous devez voir « Migrations appliquées (DATABASE_URL) », puis la liste des pages.
3. Le site répond sur l'adresse provisoire de Vercel (`…vercel.app`).

## 6. Créer votre compte admin

Les admins ne passent pas par l'inscription. Le **premier** compte admin se crée sur votre ordinateur (ci-dessous). Les suivants s'ajoutent depuis la plateforme : Paramètres › Administrateurs › **Ajouter un admin**.

Premier compte, sur votre ordinateur :

1. Dans Vercel, Storage › votre base Neon, copiez l'adresse **directe** (`DATABASE_URL_UNPOOLED`, sans « pooler »).
2. Dans le terminal de VS Code, dans le dossier `site-liggeey`, tapez `npm run db:admin`, puis Entrée.
3. Répondez aux questions, une par une : l'adresse de la base (collez-la ; elle ne s'affiche pas), vos prénom et nom, votre e-mail, votre téléphone, puis un mot de passe de 12 caractères minimum avec au moins un chiffre (il ne s'affiche pas non plus, c'est normal). Vérifiez le récapitulatif et répondez `o`.
4. Le message « Compte admin créé » s'affiche. Connectez-vous ensuite sur `/plateforme/connexion` avec cet e-mail ou ce téléphone.

Si la commande échoue avec `ECONNRESET` (certains réseaux coupent les connexions aux bases de données, port 5432) :

1. Lancez `npm run db:admin -- --sql` et répondez aux mêmes questions (sans l'adresse de la base). Rien n'est envoyé : la commande affiche une ligne `INSERT INTO utilisateurs …`.
2. Dans Vercel, Storage › votre base Neon › **Open in Neon**, puis **SQL Editor**. Collez la ligne et cliquez sur **Run**.

> L'adresse de la base donne un accès complet à toutes les données. Ne l'écrivez dans aucun fichier du projet, et ne l'envoyez ni par e-mail ni sur WhatsApp.

## 7. Brancher le domaine liggeey.sn

1. Dans Vercel, ouvrez **Settings › Domains**, puis ajoutez `liggeey.sn` et `www.liggeey.sn`. Choisissez lequel redirige vers l'autre ; nous recommandons `www` vers `liggeey.sn`.
2. Vercel affiche les enregistrements DNS à créer (en général un enregistrement `A` pour `liggeey.sn` et un `CNAME` pour `www`). **Recopiez exactement les valeurs affichées** chez le registraire qui gère votre `.sn`.
3. La propagation prend de quelques minutes à 48 h. Le certificat HTTPS est créé tout seul.
4. Si vous n'avez pas encore réservé `liggeey.sn`, passez par un registraire accrédité par le NIC Sénégal.

## 8. Vérifier après la mise en ligne

- [ ] L'accueil, les tarifs, le contact et les pages légales s'affichent en https sur `liggeey.sn`.
- [ ] Un formulaire de contact envoyé arrive bien sur votre webhook.
- [ ] `/plateforme/connexion` : la connexion admin marche, et `admin@test.liggeey.sn` n'existe pas.
- [ ] `/plateforme/admin/offres` ouvert sans être connecté renvoie vers la connexion.
- [ ] Une inscription de test (chercheur) marche. Supprimez ensuite ce compte dans la base (Neon › Tables › `utilisateurs`).
- [ ] Avec `PAYTECH_ENV=test`, un passage à Premium débite 100 à 150 FCFA, puis la formule s'active et un reçu arrive dans « Messages ». Remboursez-le depuis l'admin.
- [ ] Le site se charge correctement sur un vrai téléphone, en 4G.

## Au quotidien

- **Chaque fusion dans `main` met le site à jour** automatiquement, migrations comprises. Toute autre branche poussée sur GitHub reçoit une adresse de prévisualisation, pour vérifier avant de fusionner.
- **Revenir en arrière** : Deployments › choisissez un déploiement précédent › **Promote to Production**. Attention : cela ne défait pas une migration de la base.
- **Sauvegardes** : Neon permet de restaurer la base à un instant passé. La durée disponible dépend de l'offre : vérifiez-la dans Neon et choisissez une offre adaptée avant d'avoir de vrais utilisateurs.
- **Erreurs** : Vercel › Logs montre les erreurs du serveur. Les messages commencent par `[connexion]`, `[inscription]` ou `[formulaires]`.

## Points juridiques à faire valider

- **Mentions légales** : l'hébergeur doit apparaître avec son adresse complète. Aujourd'hui, seul « Vercel Inc. » est indiqué (`lib/site.js`). Adresse à faire confirmer par votre juriste : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.
- **Confidentialité** : les données des utilisateurs, dont des mineurs de 15 à 17 ans, seront stockées en **Allemagne** (Neon, Francfort). Il s'agit d'un transfert de données hors du Sénégal, encadré par la loi n° 2008-12. À faire valider par votre juriste, à mentionner dans la politique de confidentialité et à déclarer à la **CDP**.
