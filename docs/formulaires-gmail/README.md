# Recevoir les formulaires dans Gmail

Les formulaires du site (contact, demande de démo, Job Dating, newsletter) peuvent arriver dans la boîte **liggeey.sn@gmail.com**, grâce au script [Code.gs](Code.gs) :

- **un e-mail par demande**, avec tous les champs. Le bouton « Répondre » écrit directement à la personne quand elle a laissé son e-mail ;
- **une ligne dans une feuille de calcul Google Sheets**, avec un onglet par formulaire, pour garder l'historique. Les inscriptions à la newsletter n'y sont qu'enregistrées, sans e-mail (réglable dans `CONFIG`).

Comptez 15 minutes. Tout se fait **connecté au compte liggeey.sn@gmail.com**.

## 1. Créer la feuille de calcul

1. Ouvrez sheets.google.com et créez une feuille vide.
2. Nommez-la « LIGGEEY · Formulaires ».

## 2. Coller le script

1. Dans la feuille, menu **Extensions › Apps Script**.
2. Effacez le code affiché, puis collez tout le contenu de [Code.gs](Code.gs).
3. Nommez le projet « LIGGEEY Formulaires », puis enregistrez (icône disquette).

## 3. Installer et tester

1. En haut de l'éditeur, choisissez la fonction **`installer`** dans la liste, puis cliquez sur **Exécuter**.
2. Google demande des autorisations : **Examiner les autorisations**, puis choisissez le compte liggeey.sn@gmail.com.
   - Un écran « Google n'a pas validé cette application » s'affiche : c'est normal, c'est votre propre script. Cliquez sur **Paramètres avancés**, puis sur **Accéder à LIGGEEY Formulaires**, puis **Autoriser**.
3. Le journal d'exécution affiche une ligne `?cle=…`. **Copiez-la** : c'est la clé secrète, à mettre à l'étape 5.
4. Choisissez ensuite la fonction **`tester`**, puis **Exécuter**. Vous devez recevoir un e-mail « [LIGGEEY] Contact : Test LIGGEEY », et voir une ligne dans l'onglet « Contact » de la feuille. Supprimez ensuite cette ligne.

## 4. Déployer le script

1. En haut à droite : **Déployer › Nouveau déploiement**.
2. Roue dentée › type **Application Web**.
3. Réglages :
   - **Description** : `Formulaires du site` ;
   - **Exécuter en tant que** : **Moi** (liggeey.sn@gmail.com) ;
   - **Qui a accès** : **Tout le monde**. Le site doit pouvoir l'appeler sans compte Google ; c'est la clé secrète qui bloque les autres.
4. **Déployer**, puis copiez l'**URL de l'application Web**. Elle se termine par `/exec`.

## 5. Brancher le site

L'adresse du webhook est l'URL de l'étape 4 suivie de la clé de l'étape 3 :

```
https://script.google.com/macros/s/AKfy…/exec?cle=3f9a…
```

- **Sur Vercel** : Settings › Environment Variables, variable `FORM_WEBHOOK_URL`, environnement **Production**. Relancez ensuite un déploiement.
- **Pour tester sur votre ordinateur** : ajoutez la même ligne dans `.env.local` (`FORM_WEBHOOK_URL=https://…`), puis redémarrez `npm run dev`. Envoyez un message depuis la page Contact : il doit arriver dans Gmail en quelques secondes.

> Cette adresse, avec sa clé, permet d'écrire dans votre boîte. Ne la mettez dans aucun fichier du dépôt Git, et ne la partagez pas.

## Au quotidien

- **Modifier le script** (destinataire, libellés…) : modifiez le code dans l'éditeur, enregistrez, puis **Déployer › Gérer les déploiements › ✏️ Modifier › Version : Nouvelle version › Déployer**. L'adresse ne change pas, rien à faire sur le site.
- **Changer la clé** (si l'adresse a fuité) : dans l'éditeur, ⚙️ Paramètres du projet › Propriétés du script, supprimez `CLE`, relancez `installer`, puis mettez la nouvelle adresse dans Vercel et redéployez.
- **Si une demande n'arrive pas** : le visiteur voit un message d'erreur et un lien WhatsApp. Regardez Vercel › Logs (lignes `[formulaires]`) et, dans Apps Script, le menu **Exécutions**.
- **Limite** : un compte Gmail gratuit envoie au plus **100 e-mails par jour** depuis un script. Au-delà, les demandes restent enregistrées dans la feuille de calcul, mais sans e-mail. Avec Google Workspace (domaine `liggeey.sn`), la limite passe à 1 500.

## Données personnelles

Les demandes (noms, téléphones, e-mails, messages) seront stockées chez **Google**, hors du Sénégal. Comme pour l'hébergement, ce point est à mentionner dans la politique de confidentialité et à faire valider par votre juriste (déclaration à la CDP). Supprimez les lignes dont vous n'avez plus besoin, selon la durée de conservation annoncée sur le site.
