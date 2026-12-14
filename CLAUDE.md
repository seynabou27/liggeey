# LIGGEEY : site public et plateforme

Contexte pour Claude Code. À lire avant toute modification.

## Le projet

LIGGEEY (« travail » en wolof) est une plateforme sénégalaise d'insertion professionnelle. Elle rapproche les compétences des opportunités, vérifie les offres et les profils, et ajoute un accompagnement humain : WhatsApp et un bureau d'accueil à Dakar.

- Slogan : « Rendons l'insertion plus facile et plus juste. »
- Trois parcours, toujours séparés sur le site :
  - **talents** : chercheurs d'emploi et jeunes diplômés ;
  - **indépendants** : formalisation de l'activité ou accès à l'emploi ;
  - **entreprises** : recrutement accompagné et suivi pendant 90 jours.
- Statut : pilote. Les visiteurs accèdent directement à la plateforme, par les boutons Connexion et Inscription.
- Public : surtout sur téléphone, en 4G. Le site est pensé d'abord pour le mobile, avec des pages légères et des textes simples.

## Ce dépôt

Un seul projet Next.js 16 (App Router, JavaScript, Tailwind CSS 3), qui contient :

1. **le site public** :
   - `app/` : les pages ;
   - `components/` : les composants ;
   - `content/fr/` : tous les textes ;
   - `lib/` : la configuration et les liens ;
2. **la plateforme** : le prototype React, servi sur `/plateforme` (`components/plateforme/`) ;
3. **le back-end** : l'API (`app/api/`) et le code serveur (`lib/serveur/`), avec une base PostgreSQL. Voir la section « Back-end ».

Commandes : `npm install`, `npm run db:amorcer` (comptes de démonstration), `npm run dev` (http://localhost:3000), `npm run build`, `npm run storybook` (http://localhost:6006, fondations et composants). Copier `.env.example` en `.env.local`.

## Règles à respecter

- **Parité visuelle avec les captures (depuis octobre 2026)** : la version de la branche `feat/harmonisation-design` sert de référence aux captures du document et du prototype. Elle remplace `feat/back-socle` depuis la passe d’harmonisation validée le 24 octobre 2026 (contrastes, typographie, vocabulaire, données de démo) : les captures faites avant sont à refaire.
  - Le back-end se branche **sous** les écrans, sans changer leur aspect : même mise en page, mêmes textes, mêmes composants.
  - Les personnages de test (`lib/fixtures/comptes.mjs` : Absatou Diallo, Awa Diallo, etc.) affichent toujours les mêmes données fictives. Quand un domaine passe au serveur (offres, candidatures…), ses données de démo vont dans `lib/fixtures/`, et `npm run db:amorcer` les recrée exactement (comme l'annuaire de l'admin, `lib/fixtures/annuaire.mjs`). La date de démo (`DEMO_TODAY`, 14 octobre 2026) reste fixe pour ces comptes.
  - Tout changement visible (texte, disposition, écran ajouté ou retiré) est soumis à validation avant d'être fait. Seules exceptions : les messages d'erreur et d'attente propres au serveur (« Connexion… », « Connexion au serveur impossible… »).

- **N'inventer aucun chiffre, témoignage, partenaire ou logo client.** Les chiffres affichés viennent de l'enquête LIGGEEY (200 répondants, 2026) ou de l'ANSD, toujours avec leur source.
- **Tarifs, à afficher tels quels** :
  - Pack Essentiel : 1 500 FCFA par mois ;
  - Abonnement Premium : 3 000 FCFA par mois ;
  - Abonnement Entreprise : 40 000 FCFA ;
  - Services complémentaires :
    - mentorat personnalisé : 15 000 FCFA ;
    - formations et ateliers : 40 000 FCFA ;
    - suivi post-embauche : 25 000 FCFA ;
    - Job Dating : 5 000 FCFA ;
    - accompagnement à la formalisation : 5 000 FCFA ;
    - publicité pour les marques affiliées, sur la plateforme : 25 000 FCFA.
  - Paiement : Wave et Orange Money.
- **Textes** : en français, avec le vouvoiement, des phrases courtes et un ton chaleureux et professionnel.
  - Ils vivent dans `content/fr/`, pas dans les composants.
  - Le wolof et l'anglais pourront s'ajouter plus tard dans `content/wo/` et `content/en/`.
  - **Typographie française**, sur le site comme dans la plateforme :
    - apostrophe typographique ’ (jamais l’apostrophe droite) et points de suspension « … » ;
    - majuscule au premier mot et aux noms propres seulement : « Marketing digital », « Chef de projet », « Candidature retenue » ;
    - virgule décimale : « 4,5/5 », « 43,5 % », « 1,2 Mo » (`noteFr` dans le prototype) ;
    - dates en toutes lettres, mois en minuscules : « 28 juillet 2026 », « 1er août 2026 » (`dateFr` dans le prototype) ; jamais « 28/07/2026 » ni « 30 nov. » ;
    - heures : « 15 h », « 9 h 30 », « 16 h – 17 h » ;
    - exemples des champs : « Ex. : Moussa Diop ».
  - **Vocabulaire** :
    - abonnements : « formule » (Essentiel, Premium, Entreprise), jamais « profil », qui désigne le profil de la personne ; l’entreprise n’a qu’une formule, « Entreprise » ;
    - suivi post-embauche : 90 jours, jalons J+7 (point de la première semaine), J+30, J+60 et J+90 (fin de la période d’essai), comme la page Entreprises ;
    - statut d’une offre en attente de l’admin : « En vérification ».
- **Accessibilité** :
  - contraste de 4,5:1 minimum ;
  - l'orange (`bg-marque`, #F0891D) sert de fond, toujours avec du texte ardoise (`text-sur-marque`), ou de couleur de grand titre ;
  - le texte orange sur fond blanc utilise `text-marque` (primaire-700, #A85A0F) ;
  - zones cliquables de 44 px minimum, focus visible, `alt` sur les images, un seul `h1` par page.
- **Âges d'accès (droit sénégalais, à faire valider par un juriste)** : date de naissance demandée à l'inscription (`AGE_MIN_PAR_PROFIL` dans le prototype).
  - chercheur d'emploi, prestataire et mentor : 18 ans minimum (majorité civile ; un mineur non émancipé ne peut pas être commerçant, droit OHADA) ;
  - Cap Métier (jeunes sans métier) : dès 15 ans (âge minimum du travail et de l'apprentissage : Code du travail, art. L.145, arrêté n° 3748 du 6 juin 2003), avec l'accord d'un parent ou tuteur avant 18 ans ;
  - avant 15 ans : pas de compte, orientation vers le bureau ou WhatsApp ;
  - protection des mineurs : mentor attribué par l'admin seulement après l'accord parental, séances en groupe ou au bureau de Dakar, coordonnées masquées pour le mentor, pas de photo.
- **Photos** : elles montrent en grande majorité des personnes africaines, ou des scènes en Afrique (le Sénégal en priorité). Pas de service d'avatars aléatoires (randomuser.me, picsum…) : les photos sont hébergées dans `public/images/` et créditées (`content/fr/legal.js`).
- **Performance** :
  - pas de bibliothèque lourde sur les pages du site ;
  - images avec `next/image`, compressées (moins de 300 Ko pour les grands bandeaux).

## Charte graphique

- **Couleurs** : source unique dans `lib/tokens/couleurs.mjs`, lue par `tailwind.config.mjs` et par Storybook (page « Fondations / Couleurs »). Aucun code couleur dans les composants.
  - **Palettes** de 18 nuances (50 à 900) :
    - `primaire` : l'orange de marque, la couleur principale (boutons, accents). Référence : `primaire-500` = #F0891D ;
    - `neutre` : le bleu ardoise, la couleur neutre (textes, fonds, bordures). Référence : `neutre-800` = #1E2733.
  - **Tokens sémantiques**, à utiliser en priorité. Chacun a une valeur claire et une valeur sombre :
    - fonds : `bg-page`, `bg-surface`, `bg-doux`, `bg-sombre` (en-tête, pied de page, menu de l'application), `bg-marque`, `bg-marque-survol`, `bg-marque-doux`… ;
    - textes : `text-principal`, `text-secondaire`, `text-discret`, `text-sur-sombre`, `text-sur-marque` (texte ardoise sur l'orange), `text-marque` (orange lisible sur blanc) ;
    - bordures : `border-base`, `border-forte`, `border-principal`, `border-marque` ;
    - focus : `ring-focus`, `outline-focus`.
  - Dans le prototype (styles en ligne), l'objet `COLORS` pointe vers les mêmes variables CSS.
  - **Thème sombre** : actif dans la plateforme seulement (le site public reste en clair). Il s'active avec `data-theme="sombre"` sur `<html>`.
    - choix : bouton lune/soleil dans la barre du haut et sur la connexion et l'inscription, plus « Apparence » dans les paramètres de l'admin (clair, sombre, comme l'appareil). Clair par défaut (`THEME_PAR_DEFAUT`) ;
    - code : `components/app/Theme.jsx` (`useTheme`, `useThemeApplique` appelé dans `Plateforme.jsx`, `BoutonTheme`, `ChoixTheme`) et `lib/theme.js` (clé du navigateur, script posé dans la page `/plateforme` pour éviter un flash clair) ;
    - texte orange : jamais l’orange de fond comme couleur de texte (2,5:1). Sur blanc `text-marque` (`COLORS.orangeText`), sur orange doux `text-marque-fort` (`COLORS.orangeStrong`), sur fond sombre `text-marque-vif` (`COLORS.orangeOnDark`). Le texte discret (`neutre-550`) passe 4,5:1 sur tous les fonds clairs ;
    - pastilles et logos sombres : `bg-sombre-doux` (`COLORS.darkSoft`), qui reste visible en thème sombre ;
    - règle : pas de couleur fixe dans le prototype. Statuts via `COLORS.success`, `danger`, `info`… (tokens `statut`), texte sur un statut plein en `text-sur-statut`. Un bloc qui doit rester clair (fac-similé de document) porte `data-theme="clair"`.
  - Ajouter ou modifier une couleur : changer `lib/tokens/couleurs.mjs`, puis vérifier les contrastes dans Storybook.
- **Polices** :
  - Plus Jakarta Sans pour l'interface (`font-sans`, chargée par `next/font`), comme le modèle JobStock ;
  - Georgia pour les contenus éditoriaux (`font-serif`).
- **Typographie et espacements** (repris du modèle JobStock, https://jobstock-shreethemes.netlify.app/) :
  - texte courant : 15 px, interligne 1,5 ; titres en demi-gras (`font-semibold`), jamais en gras ;
  - grand titre de l'accueil : 25 px sur mobile, 40 px, puis 57 px sur ordinateur ; texte du bandeau : 20 px, interligne 1,8 ;
  - titres de section (h2) : 22 px sur mobile, 35 px sur ordinateur ; phrase d'intro : 15 px, interligne 1,7 ;
  - sections : 48 px d'espace en haut et en bas sur mobile, 80 px à partir de 768 px (`py-12 md:py-20`) ; conteneur de 1 320 px maximum, marges de 12 px ;
  - sous 768 px, les blocs longs sont compactés sans changer le style (le public est surtout sur téléphone) : offres en carrousel horizontal, cartes d'atouts et d'engagements avec l'icône à gauche du titre, maquette de l'ordinateur masquée dans « Comment ça marche », chiffres et secteurs sur deux colonnes, pied de page sur deux colonnes. Au-dessus de 768 px, rien ne change ;
  - menu : 14 px, moyen ; étiquettes de formulaire : 12 px ; champs de 56 px de haut ; pied de page : titres 15 px, liens 13 px.
- **Icônes** : `lucide-react`.
- **Formes** : boutons à coins de 4 px (y compris les boutons écrits à la main dans le prototype), cartes à coins de 8 px, ombre `shadow-carte`. Champs : 56 px sur le site, 48 px dans la plateforme (`FORM`).
- **Logo** : `public/logo/` (versions ardoise, blanche, et monogramme orange).

## Storybook

`npm run storybook` (http://localhost:6006). Les stories vivent dans `stories/` :

- `fondations/` : les tokens (couleurs, typographie, espacements, formes et ombres, icônes, logos, classes utilitaires) ;
- `composants/site/` : un fichier par famille de composants du site (actions, formulaires, navigation, mise en page, contenus, médias, offres, accueil, tarifs, Job Dating, ressources, gabarits) ;
- `composants/application/` : les composants de la plateforme, importés depuis le bloc d'exports de `LiggeeyPrototype.jsx`. `_outils.jsx` fournit `AvecPlateforme` (contextes d'abonnement et de mémoire partagée) ;
- `ecrans/` : chaque écran de l'application, par espace, rendu par le composant racine (`_ecran.jsx`).

Tout nouveau composant reçoit sa story, avec ses états. Simulations (`.storybook/`) : `lib/images` (lecture disque), envoi des formulaires (`parameters.formulaire` : `succes`, `erreur`, `attente`), absence de photos (`parameters.sansPhotos`). `.storybook/main.js` contient aussi un correctif de compatibilité Next 16.4 / Storybook 10.6.2, à retirer quand Storybook gérera `parentRenderTree`.

## Bibliothèque de l'application (`components/app/`)

Structure de la plateforme inspirée du modèle Mifty (https://mannatthemes.com/mifty/default/index.html), refaite avec les tokens, les couleurs et la police de LIGGEEY. Aucun code ni visuel de Mifty n'est copié.

- `Coquille.jsx` : barre d'icônes bleu foncé avant le menu (`BarreIcones`, ordinateur seulement), avec les icônes et la mise en page d'origine. Chaque icône est un raccourci, avec info-bulle et compteur du menu ; son rôle est fixe et adapté à chaque espace (`RACCOURCIS_PAR_ESPACE` dans le prototype) : Flame = priorités, Grid3x3 = explorer, Zap = action rapide (`creer: true` ouvre le formulaire de création d'offre ou de service), Triangle = à surveiller, AlignJustify = mes suivis, Layers = progresser, Bell = messages. Depuis le 11 décembre 2026 (à la demande), les icônes sont masquées dans la plateforme : la bande reste, vide (`RACCOURCIS_VISIBLES` dans le prototype, `true` pour les remettre ; les stories de la barre les montrent toujours). Barre latérale claire (groupes en petites capitales, élément actif teinté avec barre orange, encart de formule en bas, repliable et retenu dans le navigateur ; tiroir sur mobile), barre du haut (salutation, recherche de page, notifications alimentées par les tâches « À faire », menu du compte), en-tête de page (titre et fil d'Ariane), pied de page.
- `Carte.jsx` : `Carte`, `CarteStat`, `CarteProfil`, `PastilleIcone`, `LigneInfo`, `EtatVide`.
- `Accueil.jsx` (tableaux de bord épurés, 11 décembre 2026, à la demande) : `ResumeAccueil` (date du jour et une phrase qui résume la situation, calculée sur les données du compte, plus une action principale), `BandeauChiffres` (les 4 chiffres clés dans un seul bloc à filets, 2 colonnes sur mobile, barre fine pour un pourcentage), `GrilleAccueil` (principal 2/3, côté 1/3 ; sur mobile « À faire » passe avant le reste), `ListeTaches` (« À faire », message rassurant quand il n’y a rien), `ListeActivite` (lignes compactes à la place des tableaux), `BarreRepartition` (barre empilée et légende), `LienCarte` (« Tout voir » en lien). Utilisé par les tableaux de bord chercheur, prestataire, entreprise, mentor et admin (`TachesAccueil`, `dateAccueil`, `phrases`, `nb` dans le prototype) ; les données affichées ne changent pas, seule la présentation. `ListeClassee` a une option `compacte`. Le fil d’Ariane n’est plus affiché quand il n’a qu’un niveau (il répétait le titre), le pied de page n’est plus encadré, l’encart de formule du menu est allégé. Les captures des tableaux de bord sont à refaire.
  - **Tableau de bord de l’admin** (11 décembre 2026, à la demande, d’après une maquette de référence) : 4 cartes `CarteTendance` (chiffre, pastille de variation, mini-courbe `MiniCourbe` des 6 derniers mois, fond teinté de la couleur de la série) : Utilisateurs, Offres actives, Candidatures, Revenus du mois ; un clic ouvre la liste. La variation compare le mois en cours à la même période du mois précédent (« du 1er au 11 novembre »), avec `variationPct` : écart en nombre sous 20 (un pourcentage tromperait), pastille neutre sous 3 %. Puis des rangées de deux tiers et un tiers (une colonne sous 1 280 px, « À traiter » en premier sur mobile) : « Activité de la plateforme » (courbes inscriptions et candidatures, 3 ou 6 mois ; légende `LegendeSeries` avec les totaux, chaque série masquable d’un clic ; mois en cours signalé par un trait « en cours » et un point creux ; infobulle avec l’écart au mois précédent, `PastilleVariation`) et « À traiter » (les 4 points de vigilance en tuiles, puis 5 tâches au plus) ; « Revenus des formules » (barres violettes par mois : le mois survolé, sinon le mois en cours, en couleur pleine avec son montant, les autres atténués ; à droite, total sur 6 mois, détail du mois choisi avec l’écart au précédent, part de chaque espace) et « Répartition des profils » (anneau, total au centre) ; « Dernières candidatures » (6, tableau, lignes compactes sous 768 px) et « Activité récente » (2 inscriptions, 2 candidatures, 2 paiements) ; enfin « Offres les plus demandées » sur toute la largeur (5 offres, barre du nombre de candidatures). `CarteTendance` accepte une `unite` (« 1,96 M FCFA ») ; les axes ne coupent jamais les mois (étiquettes sautées quand la place manque). Animation de 0,7 s à l’arrivée et au changement de période (`useAnimationGraphique`), aucune si « moins d’animations ». Affichage dans `TableauDeBordAdmin` (exporté pour Storybook : « Composants / Application / Tableau de bord de l’admin », avec la simulation de la soutenance et une base vide) ; données de démo `TABLEAU_ADMIN_DEMO` (mai à octobre 2026, date de démo).
  - **Couleurs des graphiques** : tokens `graphique` de `lib/tokens/couleurs.mjs` (`--graphique-orange`, `bleu`, `sarcelle`, `violet`, valeurs claire et sombre ; `App.couleurSerie('bleu', 0.1)` dans les styles en ligne). Une couleur par indicateur, partout la même : inscriptions orange, candidatures bleu, offres sarcelle, revenus violet. Jamais pour du texte (le texte reste en `text-principal` ou `text-secondaire`). Orange, bleu et sarcelle sont vérifiés pour les daltoniens ; le violet sert seulement à une série seule. Dans un SVG, la couleur d’un dégradé passe par `style={{ stopColor }}` (un attribut ne lit pas les variables CSS). Après un changement de `couleurs.mjs`, relancer `npm run dev` et Storybook (Tailwind lit le fichier au démarrage).
- `Page.jsx` (écrans restructurés, 11 décembre 2026, à la demande : tous les écrans sauf les tableaux de bord) : `IntroEcran` (phrase qui dit à quoi sert l’écran, action principale à droite), `FiltresOnglets` (filtres d’une liste en onglets compacts avec leur compte ; dans le prototype, `SegmentsListe` convertit les anciennes options « Toutes (4) »), `BarreOutils`, `ListeGroupee` (une liste = un seul bloc, lignes séparées par un filet, plus de cartes empilées), `LigneListe` (toute la ligne est cliquable, chevron à droite, barre orange pour l’élément actif ou à mettre en avant ; les boutons « Voir… » redondants sont retirés), `GroupeTitre`, `ListeDefinitions` (« intitulé · valeur » en lignes), `SectionReglage` (intitulé et explication à gauche, réglages à droite : Paramètres de l’admin), `PanneauLateral` (formulaire qui glisse depuis la droite, en bas sur mobile ; Échap, focus gardé puis rendu) et `useEcranLarge`. Dans le prototype :
  - offres du chercheur : deux volets à partir de 1 280 px (liste compacte à gauche, détail collant à droite, `OffreDetail` avec `volet`), page de détail en dessous ;
  - candidatures : avancement en 4 segments fins (`CandidatureStepper`) ;
  - listes de l’admin (`AdminEntityModule`) : barre de recherche et filtres dans le bloc du tableau, compte des résultats, `Tableau` en `variante="liste"` (sans cadre propre, ligne entière cliquable, chevron) ;
  - `ModalFrame` avec `panneau` : proposition de mission, événement du planning, modification du profil, session du catalogue. Confirmations, paiement et changement de formule restent des fenêtres centrées (`ModaleCentree`) ;
  - en-têtes de fiche à plat (`EnTeteFiche`), chiffres en un bandeau (`GrilleChiffres`, `ChiffresProfil` via `BandeauChiffres`).
  Story « Composants / Application / Bibliothèque / Pages ». Les données affichées ne changent pas, seule la présentation. Les captures des écrans concernés sont à refaire.
- `Badge.jsx`, `Avatar.jsx`, `Controles.jsx` (boutons ronds, recherche, sélecteur, onglets, segments, pagination, interrupteur), `Tableau.jsx`, `Progression.jsx`, `Messagerie.jsx`.
- `Export.jsx` : `MenuExport`, bouton « Exporter » des listes de l'admin (PDF, Excel .xlsx, CSV), sur toutes les lignes filtrées. Logique dans `lib/export.js` : le .xlsx et le CSV sont écrits sans bibliothèque ; le PDF utilise `jspdf` et `jspdf-autotable`, chargés seulement au clic.
- Tout s'importe depuis `components/app` (`import * as App from "../app"` dans le prototype). Le `Bouton` du site a deux variantes de plus pour l'application : `doux` et `neutre`.
- Le titre de chaque écran est affiché par la coquille (libellé du menu) : un écran ne remet pas de `h1`. Ses sous-titres sont des `h2` en demi-gras.
- Onglets et filtres : `App.Onglets` (soulignés) pour les sections d’une page, `App.FiltresOnglets` (onglets à compte) pour filtrer une liste, avec `BarreFiltres` (recherche, sans cadre) et `CompteResultats`. `App.Segments` reste pour les choix courts hors listes (graphique du tableau de bord de l’admin, formulaire de session). Pas d’onglets recopiés à la main.
- Couleurs de statut : tokens `statut` (`bg-statut-succes-doux`, `text-statut-danger`…). Les tons de `StatusBadge` sont dans `STATUT_TONS`.
- Stories : `stories/composants/application/bibliotheque/`.

## Pages du site

- **Accueil et parcours** : `/`, `/talents`, `/independants`, `/entreprises`, `/entreprises/demande-de-demo`.
- **Offres et services** : `/tarifs`, `/formations-mentorat`, `/job-dating`, `/job-dating/[slug]`.
- **Confiance et contenus** : `/verification` (« Comment nous vérifions »), `/a-propos`, `/ressources` et `/ressources/[slug]` (articles Markdown dans `content/ressources/`), `/faq`, `/contact`.
- **Pages légales** : `/mentions-legales`, `/cgu`, `/confidentialite`.

Les formulaires (contact, démo, Job Dating, newsletter) passent par `app/api/formulaires/route.js`, qui les transmet au webhook `FORM_WEBHOOK_URL`. Le webhook prévu est le script Google Apps Script de `docs/formulaires-gmail/` (e-mail vers liggeey.sn@gmail.com et ligne dans Google Sheets). Il répond toujours HTTP 200 : la route lit `{ ok: false }` dans le corps pour détecter un refus.

Pour le référencement : chaque page a ses métadonnées, avec `app/sitemap.js` et `app/robots.js`.

**Écrans de chargement** (30 novembre 2026, version sobre : pas de halo, de slogan ni d’effets) : `components/layout/EcranChargement.jsx`. Fond ardoise uni (`bg-sombre`), logo officiel (monogramme orange, lettres blanches) en fondu, fine ligne de progression orange ; aucun texte visible. Animations en CSS (classes `.chargement-…` de `app/globals.css`), immobiles si `prefers-reduced-motion`. Texte pour lecteurs d’écran dans `commun.chargement`.
- **site** : posé dans `app/layout.jsx`, dans le HTML du serveur. Le script `SCRIPT_CHARGEMENT` (`lib/chargement.js`) le pilote avec `data-chargement` sur `<html>` : une fois par session (onglet), jamais sur `/plateforme`, de 0,7 à 2,5 s. Masqué sans JavaScript (`<noscript>`), et retiré par le CSS après 4 s si le script échoue ;
- **plateforme** : posé par `components/plateforme/Plateforme.jsx`, jusqu’à l’arrivée du prototype et des données du compte (prop `onPret`), 0,5 s au moins ; au plus 8 s après le chargement du prototype (il affiche alors son « Chargement… ») et 20 s en tout ;
- captures : attendre la fin du fondu (3 s environ) ; story « Composants / Site / Écran de chargement ».

**Publicités des marques affiliées** (service à 25 000 FCFA / campagne) : bannières maison, sans régie extérieure (pas d'AdSense : pas de script tiers ni de cookies).
- campagnes dans `content/fr/publicites.js` (annonceur, lien, `alt`, image mobile 640 × 400 et large 2 600 × 500 dans `public/images/publicites/`, emplacements, dates de début et de fin incluses), choix dans `lib/publicites.js` (`choisirCampagne`) ;
- composant `components/blocs/BannierePub.jsx` (aussi `App.BannierePub`) : mention « Publicité » visible (sauf la bannière LIGGEEY, qui fait la promotion du site lui-même), lien `rel="sponsored"`, pleine largeur comme les cartes voisines, `<picture>` 16:10 sous 768 px et 26:5 au-dessus, place réservée ; sans campagne, il ne rend rien ;
- emplacements : `accueil` (sous la vitrine des offres), `ressources` (fin d'article, après le bouton d'inscription), `tableau-de-bord` (bas du tableau de bord chercheur, prestataire et entreprise, `PubTableauDeBord` dans le prototype) ;
- jamais dans l'espace Cap Métier (mineurs), chez les mentors, dans l'admin, sur la connexion et l'inscription, ni au milieu des offres (confusion avec les offres vérifiées). Pas de bannière pour les comptes de démonstration ni dans Storybook : les captures restent identiques ;
- campagne d'exemple (`publicites.exemple`, `animation: 'liggeey'`) : publicité animée pour LIGGEEY elle-même, `components/blocs/PubLiggeey.jsx`. Style moderne : personne détourée (WebP transparent, `public/images/publicites/liggeey-*.webp`, photos Unsplash créditées dans `content/fr/legal.js`) qui dépasse du haut de la carte sur un disque orange, formes lumineuses, badge par message, effet de profondeur à la souris. Diaporama de 4 messages de 5 s (slogan, talents, indépendants, entreprises), animé en CSS (classes `.pub-…` de `app/globals.css`) ; le JavaScript ne gère que la profondeur. Textes dans `publicites.liggeey`. Pause au survol et au clavier, immobile si `prefers-reduced-motion`. Elle est affichée sur les trois emplacements, comptes de démonstration compris, si `NEXT_PUBLIC_PUB_EXEMPLE=true`. Sert aux tests et aux captures ; `false` avant la mise en ligne ;
- campagne `liggeey-promotion` (9 décembre 2026, à la demande) : la même bannière animée, en vraie campagne sur le site en ligne (du 9 décembre 2026 au 31 décembre 2027), pour les vrais comptes et les visiteurs seulement ;
- à venir : table `campagnes`, écran « Publicités » de l'admin, décompte des affichages et des clics.

## La plateforme (prototype)

- **Fichier** : `components/plateforme/LiggeeyPrototype.jsx`. C'est le prototype repris tel quel, en un seul fichier d'environ 8 300 lignes, avec un sommaire en tête.
- **Montage** : côté navigateur seulement (`components/plateforme/Plateforme.jsx`, avec `dynamic(..., { ssr: false })`), sur `app/plateforme/[[...ecran]]/page.jsx`.
- **Espaces** : chercheur, prestataire, entreprise, Cap Métier (`jeune` : orientation, ateliers découverte, mentor attribué), mentor (`mentor` : mentorés, séances, comptes rendus, charte) et admin (dont l'écran « Cap Métier » : accords parentaux et attribution des mentors). Cap Métier et mentor n'ont pas d'abonnement : leur tarif reste à décider.
- **Écrans ouverts depuis le site** : uniquement la connexion et l'inscription.
  - `/plateforme/connexion` ;
  - `/plateforme/inscription`, avec `?profil=chercheur`, `prestataire`, `entreprise`, `jeune` ou `mentor`.
- **Adresses** (`lib/routesPlateforme.js`) : chaque écran a la sienne, `/plateforme/{espace}/{écran}` (espaces : `chercheur`, `prestataire`, `entreprise`, `cap-metier`, `mentor`, `admin` ; écrans : identifiants du menu, `dashboard` devient `tableau-de-bord`), par exemple `/plateforme/admin/offres`. L'adresse suit la navigation ; Précédent, Suivant et le rechargement fonctionnent.
- **Règle d'accès**, contrôlée côté serveur par `app/plateforme/[[...ecran]]/page.jsx`, avec la session :
  - le site ne renvoie jamais directement vers une page interne de la plateforme (offres, tableau de bord…) ;
  - un écran interne n'est ouvert qu'au compte connecté de cet espace. Un compte d'un autre espace arrive sur son propre tableau de bord ; sans session, on arrive sur `/plateforme/connexion` ;
  - déjà connecté, la connexion et l'inscription renvoient vers le tableau de bord ;
  - une adresse inconnue renvoie vers le tableau de bord, ou vers la connexion sans session.

  Le prototype refait le même contrôle quand on utilise Précédent et Suivant. Les offres se consultent sur le site, dans la vitrine de l'accueil et sa fenêtre de détail (`/?offre=…`, `/?secteur=…`), qui invite à se connecter.
- **Données** :
  - les comptes sont réels (base PostgreSQL, API `app/api/auth/`). Le nom, le rôle et les initiales affichés dans la coquille viennent du compte connecté ;
  - offres, candidatures (étape 2), messagerie (étape 3), profils et documents (étape 4), services, missions, avis et régularisation des prestataires (étape 5), Cap Métier et mentorat (étape 6), abonnements, paiements, suivi post-embauche et coachings (étape 7) sont dans la base. Avec le serveur, ces données ne sont jamais gardées dans le navigateur (`CLES_SERVEUR`, et l’état du composant racine pour les formules, paiements et suivi) ;
  - **vrais comptes et personnages (audit UX du 4 décembre 2026)** : `estDemo(serveur)` / `useDemo()` vaut vrai seulement dans Storybook et pour les personnages (`estPersonnage`). Un vrai compte ne voit jamais de donnée inventée : ses vraies données ou un état vide honnête. Les personnages gardent l’affichage des captures. L’horloge suit la même règle (`horlogeReelle`, `demoNow()` : date du jour pour un vrai compte, `DEMO_TODAY` sinon). Ce qui a changé pour les vrais comptes :
    - tableau de bord de l’admin : `/api/admin/statistiques` (`lib/serveur/statistiques.mjs` : inscriptions, offres, candidatures, missions, points de vigilance ; depuis le 11 décembre 2026, évolution sur 6 mois des inscriptions, candidatures, offres publiées et revenus payés, mêmes chiffres du début du mois précédent jusqu’au même jour, revenus par espace, dernières candidatures, offres les plus demandées, activité récente) ; abonnements : revenus des vrais paiements ; suivi, régularisations et communication : chiffres calculés (les « 87 % », « 6,8 % », « 38 % », « 41 h », « 1 247 » et les archives restent pour les personnages) ;
    - formations et ateliers : catalogue géré par l’admin (voir « Catalogue » ci-dessous) ;
    - mentors : seuls les mentors validés par l’admin (« Valider le mentor » dans l’annuaire) sont proposés (`/api/mentors`) ; le mentor complète son profil (bio, compétences, langues, formats) ;
    - mot de passe : changement dans les paramètres (`/api/compte/mot-de-passe`), réinitialisation par l’admin depuis l’annuaire (mot de passe provisoire affiché une fois, sessions fermées) ; « Mot de passe oublié » renvoie vers WhatsApp et le bureau ;
    - fiches de l’annuaire : vraies candidatures, sessions, missions, avis, offres et recrutements (`activitesReelles`, comptes hors `@test.liggeey.sn`) ;
    - « Contacter » un prestataire et « Signaler » (mentor) : message à l’équipe LIGGEEY, qui met en relation ;
    - reçu de paiement imprimable ; numéro du compte prérempli au paiement ; Essentiel affichée « offerte » sans abonnement payé ;
    - sauvegarde du navigateur séparée par compte (`cleSauvegarde`) ;
  - le reste est encore de démonstration, gardé dans le navigateur (localStorage), pour les personnages et Storybook seulement : ancien catalogue de formations avec progression et certificat, planning de démonstration, archives de la communication.
  - **Catalogue des formations et ateliers** (décision du 4 décembre 2026) : tables `formations` et `formation_inscriptions` (migration 0008), règles dans `lib/serveur/formations.mjs`. L’admin crée une session (formation pour chercheurs ou prestataires, atelier pour Cap Métier), en brouillon ou publiée, la modifie, l’annule (inscrits prévenus par la messagerie) ou la supprime sans inscrit, et exporte les inscrits (`CatalogueAdminScreen`, `FormulaireSession`). Le planning de l’admin montre les sessions. Chercheur, prestataire et jeune voient les sessions publiées à venir et s’inscrivent (`CatalogueScreen`) ; « Premium » vérifié par le serveur (`formationsPremium`), gratuit pour Cap Métier. Routes : `/api/formations`, `/api/formations/[id]/inscription`, `/api/admin/formations`, `/api/admin/formations/[id]`. Stories : « Composants / Application / Catalogue ». Pas encore de certificat ni de présence. Depuis le 14 décembre 2026 (à la demande : même design pour les vrais comptes que pour la démonstration), `CatalogueScreen` reprend la présentation de `FormationsScreen` (formations) et de `CapAteliersScreen` (ateliers) : intro, recherche et filtre d’accès, onglets à compte, liste groupée (`LigneSession`), pagination ; `CatalogueAdminScreen` celle des listes de l’admin (`AdminEntityModule` : un seul bloc avec recherche, filtre, nombre de résultats, export). La ligne d’un vrai mentor (`MentorCard`) affiche les mêmes informations que celle d’un mentor de démonstration (note, mentorés, langues), avec ses vraies valeurs. Sur sa fiche (`MentorDetail`), un vrai mentor montre ses mentorés (jeunes de Cap Métier attribués) et ses heures de mentorat (séances confirmées déjà passées, une heure chacune, `heuresMentorat`), quand il en a ; jamais de note inventée. Les coachings peuvent porter un `historique` (séances déjà faites avec un vrai mentor : date, thème, compte rendu), affiché dans « Historique » (`coachingsFusionnes`) ; pour un vrai compte, le mentor avec qui la personne a des coachings devient « Votre mentor » (encart en tête de l’écran Mentors), et ses mentorés et heures comptent ces coachings.
- **Affichage** : plein écran, sans l'en-tête ni le pied de page du site (`components/layout/Cadre.jsx`). La plateforme n'est pas indexée par Google.
- **Changements faits au fichier d'origine** (à refaire si une nouvelle version du prototype remplace ce fichier) :
  - la directive `'use client'` et les props `ecranInitial`, `espaceInitial` et `profilInitial` du composant racine ;
  - la barre « Mode test » n'est plus affichée (les deux `<TestModeBar … />` du composant racine sont retirés ; la sauvegarde locale reste) ;
  - les liens de retour vers le site (constante `SITE_URL`) : logo cliquable, « Retour au site » sur la connexion et l'inscription, et en bas du menu de l'application ;
  - le bouton « Découvrir les offres d'emploi » de la connexion mène aux offres du site (`/#offres`), plus aux offres internes ;
  - connexion et inscription allégées (30 novembre 2026, à la demande) : sur ordinateur, le panneau de gauche ne garde que le titre et un seul message (`AuthMessages`). Connexion : 3 messages qui défilent toutes les 6 s, avec une barre de progression cliquable par message, en pause au survol et au clavier, immobiles si « moins d’animations ». Inscription : le message suit le profil coché (`AuthApercuContext`, `useApercuProfil`). Bas du panneau : une ligne « Besoin d’aide ? » vers WhatsApp (plus d’adresse ni de copyright). Les aides sous les champs n’apparaissent que dans le champ actif ou en cas d’erreur (`AUTH.aideFocus`, parent `group`), toujours lues par les lecteurs d’écran. Phrase d’intro de l’étape 2 et mention « Connexion sécurisée SSL 256-bit » retirées (`SSLNote` reste pour Storybook). Chaque étape arrive en fondu (`AuthShell` prop `etape`, classes `.auth-…` de `app/globals.css`). Sur ordinateur, l’écran tient dans la fenêtre (3 décembre 2026) : la page ne défile pas, le panneau reste fixe (marges resserrées sous 900 px de haut) et seule la colonne du formulaire défile si besoin, remise en haut à chaque étape. Les captures de ces écrans sont à refaire ;
  - un bloc `export { … }` en fin de fichier, qui expose les composants et données de démo à Storybook (sans changer le comportement) ;
  - la date de naissance et les règles d'âge à l'inscription, les profils « Je cherche ma voie » (Cap Métier) et « Je veux devenir mentor », et la section « 11 bis. Cap Métier et espace mentor » ;
  - les comptes réels : prop `compte` du composant racine. Elle alimente `ServeurContext`, qui vaut `null` dans Storybook, où la connexion reste simulée. Ce mode touche :
    - `ConnexionScreen` : e-mail ou téléphone, appel à l'API (sans boutons de démo ; Storybook garde le choix de l'espace) ;
    - `AdminEntityModule` avec `source` : listes de l'admin lues et modifiées par `/api/admin/…` (`apiAdmin.js`) : utilisateurs (`lib/serveur/annuaire.mjs`), offres et candidatures (`lib/serveur/offres.mjs`) ;
    - offres et candidatures (étape 2) : le composant racine charge `/api/espace/offres` à la connexion (chercheur, entreprise, admin) et remplace les données de démo du navigateur ; « Chargement… » en attendant. Postuler (`usePostuler`), publier, modifier, sponsoriser ou clôturer une offre (`MesOffresScreen`), changer le statut d'une candidature reçue, et la décision de l'admin (`VerificationOffresAdmin`) passent par l'API ;
    - messagerie et notifications (étape 3) : le composant racine charge `/api/espace/messages` à la connexion (tous les comptes) dans la mémoire « conversations », puis toutes les minutes quand la page est visible. Envoi, lecture et archivage (`MessagesScreen`, `MessagerieTab`) et les notifications de l'admin (`CommunicationScreen`) passent par l'API. Les compteurs du menu et les tâches attendent la fin du chargement ;
    - profils et documents (étape 4) : le composant racine charge `/api/espace/profil` (chercheur, prestataire, entreprise) dans les mémoires « profil-… », « cv-chercheur » et « verif-chercheur ». « Mon profil » affiche le compte connecté (prop `user`), pas le personnage. Modifier le profil, remplacer le CV, « Transmettre mes documents » (sélecteur de fichiers, plusieurs à la fois), le logo de l'entreprise (réduit à 256 px avant l'envoi) et l'écran « Vérification des documents » de l'admin (`VerificationCVScreen`, vrai fichier à la place du fac-similé) passent par l'API. Données de démo : `lib/fixtures/profils.mjs` ;
    - prestataires (étape 5) : le composant racine charge `/api/espace/prestations` (prestataire) dans les mémoires « services », « missions » et « avis-prestataire », puis toutes les minutes. Services (`ServicesScreen`), réponses aux missions (`MissionsScreen`), « Trouver un prestataire » (`/api/prestataires`) et « Proposer une mission » (`PropositionMissionModal`, court formulaire validé le 30 novembre 2026) passent par l'API ; l'autre partie est prévenue par la messagerie. Listes « Services » et « Missions » de l'admin : `source`. Données de démo : `lib/fixtures/prestations.mjs` et `lib/fixtures/recherche.mjs` (les 6 profils de la recherche sont des comptes de test, e-mail en `.pro@`) ;
    - régularisation (étape 5) : le composant racine charge `/api/espace/regularisation` (prestataire : étapes dans `regulSteps`, choix dans « regul-choix ») ou `/api/admin/regularisations` (admin : « regul-autres »). Le choix (`useRegulChoix`), l'envoi d'une étape avec son justificatif (`RegulStepCard` garde le fichier) et la décision de l'admin passent par l'API. Données de démo : `lib/fixtures/regularisation.mjs` (`ETAPES_REGULARISATION` : étapes vierges pour tout prestataire) ;
    - abonnements et paiements (étape 7) : le composant racine charge `/api/espace/abonnement` (chercheur, prestataire, entreprise : formules, formule du compte, quotas, paiements) ou `/api/admin/abonnements` (abonnés dans « abonnes-admin », transactions, formules) dans l’état de `PlanContext` (`buildPlanApi` avec `serveur`, `appliquer`, `recharger`). Règles partagées : `lib/abonnements.mjs` (formules, `FORMULE_SANS`, `formuleAppliquee`) ; données de démo : `lib/fixtures/abonnements.mjs`. `PaymentModal` demande le paiement à l’API, puis interroge son état ; avec PayTech, la personne part sur la page de paiement et revient sur « Abonnement » (`?paiement=…`, la fenêtre reprend). Résilier, suspendre, relancer, rembourser et les tarifs de l’admin passent par l’API. Sans abonnement payé : Essentiel offert (chercheur, prestataire) et « Sans formule » pour une entreprise (1 offre par mois, coordonnées masquées), décision du 30 novembre 2026 ;
    - suivi post-embauche (étape 7) : `/api/espace/suivi`, rechargé à chaque ouverture de l’écran « Suivi ». Recrue : embauche (« embauche-chercheur », état vide sans embauche), points de suivi, objectifs, signalements, référente (« Appeler », « Prendre rendez-vous » par la messagerie) ; entreprise : recrues, évaluations, confirmation, signalement ; admin : placements (« placements-admin ») et signalements (« Contacter », « Marquer traité »). Les actions passent par `actionsSuivi` du composant racine. Règles : `lib/suivi.mjs` ; données de démo : `lib/fixtures/suivi.mjs`. Les jalons des données de démo comptent depuis la date de démo, ceux d’une vraie embauche depuis la date du jour (`refSuivi`, `demo: false`) ;
    - coachings avec les mentors (étape 7) : `/api/coachings` garde les changements de la personne par mentor (ajouts, annulations, reprogrammations, notes), appliqués aux séances de démonstration (`coachingsFusionnes`) dans « coachings-c » / « coachings-p ». `MentorDetail` reçoit `onAction` ; réserver demande la formule Premium (sinon l’invitation s’ouvre). Créneaux proposés depuis la date du jour pour un vrai compte ;
    - Cap Métier et mentorat (étape 6) : le composant racine charge `/api/espace/cap` (jeune, mentor, admin) dans les mémoires « cap-jeunes », « mentorat-seances », « mentorat-notes », « cap-orientation », « cap-ateliers », « mentor-disponible », plus l'identité connectée « cap-moi » (`useJeuneConnecte`) et « cap-mentor-moi » (`useMentorConnecte`), et les vrais mentors « cap-mentors » (`useMentors`). Parcours, ateliers, goûts, séances, comptes rendus, disponibilité, accord parental et attribution du mentor passent par l'API. Données de démo : `lib/fixtures/cap.mjs` ; règles partagées : `lib/cap.mjs` ;
    - `SignupInfoScreen` : envoi à l'API, erreurs affichées par champ ;
    - `ConfirmationScreen` : textes sans SMS ni e-mail automatiques ;
    - le menu du compte : « Se déconnecter » ;
    - Paramètres de l’admin : bloc « Administrateurs » (`EquipeAdmins`, validé le 4 décembre 2026) avec la liste des admins et « Ajouter un admin » (court formulaire). Affiché seulement avec le serveur : rien ne change en démonstration ni dans Storybook (stories `EquipeAdmins` avec une API imitée) ;
    - la prop `onPret` du composant racine, appelée quand les données du compte sont arrivées (fin de l’écran de chargement de `Plateforme.jsx`) ;
    - les règles d'âge, importées de `lib/comptes.mjs` ;
  - les formulaires des espaces, refaits au style des écrans de connexion (`AUTH`) avec des briques communes placées juste après : `FORM` (classes des champs de 48 px, grilles, pastilles de choix, barre d'actions), `Champ` (libellé relié, aide ou erreur), `ListeChamp` (liste déroulante avec flèche), `useFormulaire` (valeurs, erreurs affichées après un premier envoi, attributs `aria-*`), `AlerteFormulaire` et `BoutonDanger`. Tout nouveau formulaire les utilise, avec `App.Carte` et `App.Bouton`.
- **Messagerie** : chaque profil (chercheur, prestataire, entreprise, Cap Métier, mentor) a un écran « Messages » pour écrire à l'équipe LIGGEEY. L'admin répond depuis Communication › Messagerie : c'est la même conversation (mémoire partagée « conversations » ; données de démo `CONVERSATIONS_INITIAL` dans `lib/fixtures/messagerie.mjs`). Pas de messagerie entre utilisateurs pour l'instant. Les non-lus alimentent les compteurs du menu et les tâches « À faire ».
  - avec le serveur : une conversation par compte, créée à son premier message ; 2 000 caractères et 20 messages en 10 minutes au plus ; une conversation archivée par l'admin revient à son prochain message ;
  - notifications de l'admin (Communication › Notifications) : données de test `NOTIFICATIONS_INITIAL`, plus les vraies : nouvelle inscription, offre à vérifier (nouvelle ou corrigée). « Gérer » et « Tout marquer comme lu » sont enregistrés. Les statistiques et les archives de cet écran restent de démonstration.
- **Régularisation des prestataires** : facultative. Le prestataire travaille et est payé sans régulariser ; l'écran pose d'abord une question (« Souhaitez-vous qu'on vous accompagne… ? », mémoire `regul-choix`) : Oui → les étapes à suivre ; Non → seulement les informations à savoir (comment ça marche, avec ou sans, questions) et « J'ai changé d'avis ». En cours de route, « Arrêter la régularisation » (avec confirmation) : plus de rappels, étapes validées gardées, documents envoyés toujours vérifiés, et « Reprendre ma régularisation » repart au même point (écran et carte du profil). Les rappels (tâches, compteur du menu, badge « en cours ») ne concernent que ceux qui ont commencé, et la régularisation ne compte plus dans la complétion du profil.
- **Vérification des offres** : une offre créée par l'entreprise (ou refusée puis corrigée) part « En vérification » et n'est visible des candidats qu'une fois validée par l'admin (écran « Offres », bloc « Offres à vérifier » : points à contrôler, puis « Valider et publier » ou « Refuser » avec un motif, que l'entreprise voit sur son offre).
- **Dépendances** : `recharts` et `lucide-react` (plus `jspdf` et `jspdf-autotable` pour l'export PDF de l'admin). Si la compilation échoue sur une icône, vérifier son nom dans la version installée de `lucide-react`.

## Back-end

- **Pile** : routes Next (`app/api/…`) et code serveur dans `lib/serveur/` (jamais importé par un composant client), base PostgreSQL avec Drizzle ORM.
- **Base** :
  - `DATABASE_URL` vide : PGlite (PostgreSQL intégré) dans `.donnees/pglite`, en développement seulement. Les migrations s'y appliquent toutes seules. Un seul processus à la fois : arrêter `npm run dev` avant un script `db:…`, sinon la base locale peut s'abîmer ;
  - en production : Vercel (région `fra1`, `vercel.json`) et Neon (Francfort). Le guide est dans `docs/mise-en-ligne.md`.
    - `DATABASE_URL` est l'adresse « poolée », pour le site. `DATABASE_URL_UNPOOLED` est l'adresse directe, pour les migrations. Les deux sont posées par l'intégration Neon ;
    - sur Vercel, `npm run vercel-build` lance d'abord `scripts/avant-build.mjs`. En production, ce script vérifie les variables (build arrêté si `DONNEES_DE_TEST` ou `NEXT_PUBLIC_PUB_EXEMPLE` vaut `true`, ou si `DATABASE_URL` ou `NEXT_PUBLIC_SITE_URL` manque), puis applique les migrations. En prévisualisation, il ne touche à la base que si `MIGRATIONS_AUTO=true` (une branche Neon par prévisualisation), et crée alors aussi les comptes de test si `DONNEES_DE_TEST=true` ;
    - **exception temporaire pour la soutenance** (14 décembre 2026, à la demande) : avec `DEMONSTRATION_SOUTENANCE=true` et `MOT_DE_PASSE_DEMONSTRATION` (12 caractères au moins) en Production, chaque déploiement crée aussi les comptes de test et leurs données dans la base en ligne (`scripts/db-amorcer.mjs`, une seule fois, sans doublon), avec ce mot de passe à la place de `test1234`, pour que le site en ligne s’affiche comme en local. Les offres de test ont un numéro d’ordre sous 9000 : les 7 offres de la soutenance (9001 à 9007) ne sont jamais prises pour elles. À retirer après la soutenance, avec les données ; attention, `--reinitialiser` et les fonctions `supprimer…Test` effacent aussi toutes les notifications de l’admin et les tarifs enregistrés (`parametres`), donc ne pas les lancer telles quelles sur la base en ligne ;
    - les migrations doivent rester compatibles avec la version précédente du code (ajouts plutôt que suppressions) : elles passent avant la fin du build, et revenir à un ancien déploiement ne les défait pas ;
    - `attachDatabasePool` (`@vercel/functions`) libère les connexions entre deux requêtes ; PGlite est exclu des fonctions mises en ligne (`next.config.mjs`).
- **Fichiers** :
  - `lib/serveur/schema.mjs` : les tables `utilisateurs`, `tuteurs` (parent d'un jeune de 15 à 17 ans), `sessions`, `tentatives_connexion`, `offres`, `candidatures`, `conversations`, `messages`, `notifications_admin`, `profils`, `documents`, `services`, `missions`, `avis`, `regularisations`, `cap_jeunes`, `mentorat_seances`, `mentorat_notes`, `parametres` (prix et quotas de l’admin), `abonnements`, `paiements`, `embauches`, `signalements`, `coachings`, `formations` et `formation_inscriptions` ;
  - `lib/serveur/db.mjs` : la connexion ;
  - `lib/serveur/comptes.mjs` : la validation de l'inscription, la création de compte et `comptePublic` (ce que le navigateur voit) ;
  - `lib/serveur/session.js` : `ouvrirSession`, `compteConnecte`, `utilisateurConnecte`, `adminConnecte`, `fermerSession` ;
  - `lib/serveur/annuaire.mjs` : l'annuaire de l'admin (fiches des comptes, modification, suppression). `?profil=tous` (`listerTout`) sert l’écran « Tous les utilisateurs » (11 décembre 2026, à la demande) : chercheurs, prestataires, entreprises et mentors dans une seule liste, du plus récent au plus ancien, chaque ligne avec `typeCompte` (jamais enregistré dans la fiche). L’écran (`TousUtilisateursAdminScreen`, premier de la section « Utilisateurs ») ouvre la fiche du profil, la même que dans son propre écran ; les liens « Utilisateurs » du tableau de bord y mènent. Les jeunes de Cap Métier restent dans l’écran Cap Métier, les admins dans les Paramètres ;
  - `lib/serveur/offres.mjs` : offres et candidatures (formes attendues par chaque espace, droits, modifications, données de test) ; règles partagées dans `lib/candidatures.mjs` (statuts, étape vue par le candidat) ;
  - `lib/serveur/messagerie.mjs` : conversations avec l'équipe LIGGEEY, notifications de l'admin (`notifierAdmin`, `notifierInscription`, `notifierOffreAVerifier`), message d'office de l'équipe (`messageAuProfil`), données de test ;
  - `lib/serveur/prestations.mjs` : services, missions (proposition par une entreprise, réponse du prestataire, transitions de statut, décisions de l'admin), avis, recherche de prestataires (profils de test de la recherche, puis les vrais inscrits ; les autres comptes de test n'y figurent pas) ;
  - `lib/serveur/cap.mjs` : Cap Métier et mentorat. Le jeune voit son parcours ; le mentor, seulement les jeunes qui lui sont attribués (sans téléphone pour un mineur ni celui de son parent) ; l'admin, tous. Mentor attribué après l'accord parental (le tuteur est mis à jour), séances avec un mineur en groupe ou au bureau de Dakar, l'autre partie prévenue par la messagerie. Identifiants d'écran (« cle ») : ceux du prototype pour les données de test, l'identifiant du compte sinon (`details.mentorCle` pour le mentor de démo) ;
  - `lib/serveur/regularisation.mjs` : étapes du prestataire, choix, envoi (justificatif dans `documents`, type « regularisation »), décision de l'admin (motif obligatoire pour un refus, prestataire prévenu, badge « Activité régularisée » quand les 4 étapes requises sont validées) ;
  - `lib/serveur/abonnements.mjs` : formules (prix et quotas de l’admin), droits et quotas comptés par le serveur (`verifierQuota` : candidatures et offres du mois, services publiés ; `verifierDroit` : coordonnées des candidats, missions aux prestataires, sponsoring, contre-proposition, mentorat ; refus 403 avec `raison`, qui ouvre l’invitation à changer de formule), paiement (« En attente », puis « Payé » à la confirmation : formule active un mois de plus, message avec la référence), rappel trois jours avant l’échéance (pas de prélèvement automatique), écran de l’admin ;
  - `lib/serveur/paytech.mjs` : agrégateur PayTech (Wave, Orange Money) : demande de paiement (numéro prérempli), notification vérifiée par `hmac_compute` (HMAC-SHA256), remboursement. Sans clés : simulation hors production (`PAIEMENTS_SIMULES=true` sur une prévisualisation), paiement fermé en production. Notification : `POST /api/paiements/notification`, sans session ;
  - `lib/serveur/suivi.mjs` : suivi post-embauche. Une candidature passée à « Retenu » crée l’embauche (prise de poste ce jour, recrue prévenue) ; un point difficile ouvre un signalement pour l’admin ;
  - `lib/serveur/admins.mjs` : comptes de l’équipe LIGGEEY (`/api/admin/admins`, admin seulement) : liste et ajout d’un admin par un admin connecté (mot de passe de 12 caractères minimum, dont un chiffre ; e-mail et téléphone uniques). Le premier admin se crée avec `npm run db:admin` (ou `-- --sql`, à coller dans l’éditeur SQL de Neon) ;
  - `lib/serveur/coachings.mjs` : coachings (formule Premium) ; le mentor qui a un compte est prévenu par la messagerie, sinon l’équipe par une notification ;
  - `lib/serveur/profils.mjs` : profils (construits à partir du compte tant qu'ils n'ont pas été enregistrés ; une modification met aussi à jour la fiche vue par l'admin), fichiers et vérification des justificatifs ;
  - **fichiers** (`/api/fichiers`) : gardés dans la base (colonne `bytea` de `documents`), jamais publics. Type déduit des premiers octets (PDF, JPG, PNG, WebP, Word), 4 Mo au plus (1 Mo pour un logo), 15 envois par heure. Servis au propriétaire, à l'admin, et à l'entreprise abonnée (formule Entreprise) qui a reçu une candidature avec ce CV (le CV actif est joint à chaque candidature). Si le volume grandit, passer à un stockage objet (Vercel Blob privé, S3…) derrière les mêmes routes ;
  - **photo de profil** (14 décembre 2026, à la demande : en ligne, toutes les personnes ont une photo, les entreprises gardent leurs initiales) : chercheur, prestataire et mentor seulement (`PROFILS_AVEC_PHOTO`), jamais un jeune de Cap Métier. Une seule source, `details.photo` du compte (`photoDuCompte`, `lib/serveur/profils.mjs`), lue par le profil, l’annuaire de l’admin, la recherche de prestataires, les mentors et les candidatures (copie mise à jour au changement). Envoi : `POST /api/fichiers` (type « photo », 1 Mo au plus, réduite à 400 px dans le navigateur) puis `PATCH /api/compte/photo` (`changerPhoto` ; `null` pour la retirer). Une photo active est visible de tout compte connecté, jamais sans session. Écran : `BlocPhoto` dans « Modifier le profil » (chercheur, prestataire) et « Modifier mon profil de mentor », avec le serveur seulement. Les comptes simulés de la soutenance et les 6 profils de « Trouver un prestataire » reçoivent la leur par `soutenance/ajouter-photos-simulation.sql` (éditeur SQL de Neon) ; portraits dans `public/images/plateforme/portraits/simulation/`, crédités ;
  - `lib/serveur/route.js` : enveloppe des routes (origine, compte, profils autorisés, identifiant, erreurs) ;
  - `lib/serveur/http.js` : réponses JSON, refus des autres origines, limite d'essais de connexion ;
  - `lib/serveur/motDePasse.mjs` : scrypt.
- **Règles partagées** entre le navigateur et le serveur : `lib/comptes.mjs` (profils, âges, téléphone sénégalais au format +221…, mot de passe) et `lib/fixtures/` (comptes et données de test).
- **Fichiers `.mjs`** : ceux qui sont aussi lus par les scripts Node (`scripts/`). Ils s'importent entre eux par chemin relatif, avec l'extension.
- **Modifier le schéma** : changer `schema.mjs`, puis lancer `npm run db:generer`. Committer la migration créée dans `drizzle/`.
- **Nouvelle route protégée** :
  - appeler `utilisateurConnecte()` et vérifier `profil` et `statut` ;
  - pour un POST, commencer par `refuserSiAutreOrigine(requete)` (ou utiliser `route()` de `lib/serveur/route.js`, qui le fait ; option `{ formulaire: true }` pour un envoi de fichier en multipart, avec en-tête `Origin` obligatoire) ;
  - ne jamais renvoyer `motDePasseHash`.
- **Pas encore fait** :
  - mot de passe oublié en libre-service (aujourd’hui : WhatsApp ou bureau, puis réinitialisation par l’admin) ;
  - SMS au parent ou tuteur, et e-mails ;
  - certificats et présence aux sessions du catalogue ; « Qui a consulté votre profil » (formule Premium) n’est pas mesuré ;
  - suspension de compte depuis l'admin.

## Chantiers ouverts (ordre de priorité suggéré)

1. ~~Aligner les formules du prototype (`PLANS_INITIAL`) sur les tarifs ci-dessus.~~ Fait : Essentiel 1 500 et Premium 3 000 FCFA (chercheur et prestataire), formule unique Entreprise à 40 000 FCFA, paiement mensuel par Wave ou Orange Money. Reste à trancher : la commission des prestataires (retirée, absente du site) et l'accompagnement à la formalisation, inclus dans Premium sur la plateforme mais vendu 5 000 FCFA sur le site.
2. ~~Remplacer les vraies entreprises citées dans les données de démo du prototype.~~ Fait : noms fictifs vérifiés (Ndiambour Télécom, Siggil Capital, Eaux des Niayes, Énergie du Cap-Vert…). N'ajoutez aucune vraie entreprise dans les données de démo.
3. **Lire le paramètre `formule`** dans le prototype. Il est envoyé par les boutons d'inscription de la page Tarifs.
4. **Découper le prototype en modules**, un dossier par espace (chercheur, prestataire, entreprise, admin), sans changer son comportement.
5. **Optimiser le référencement et l'accessibilité** : audit Lighthouse sur mobile, contrastes, navigation au clavier, données schema.org.
6. **Préparer la checklist** de mise en ligne et de tests.
7. **Back-end, par étapes** :
   - ~~socle : comptes, sessions, contrôle d'accès côté serveur~~ (fait) ;
   - mot de passe oublié par SMS ou e-mail ;
   - ~~comptes de test et annuaire de l'admin~~ (fait, étape 1) ;
   - ~~offres et candidatures~~ (fait, étape 2) : une seule base pour tous les espaces. Les écrans du chercheur et de l'entreprise sont identiques aux données de démo ; l'admin voit tout ; les compteurs de candidatures donnent le vrai nombre. Le quota de candidatures et d'offres est compté par le serveur depuis l’étape 7 ;
   - ~~messagerie avec l'équipe et notifications de l'admin~~ (fait, étape 3) : écrans identiques aux données de démo ; notifications réelles pour les inscriptions et les offres à vérifier ;
   - ~~profils et documents~~ (fait, étape 4) : profils du chercheur, du prestataire et de l'entreprise, CV, justificatifs vérifiés par l'admin (le compte est prévenu par la messagerie), logo. Les profils Cap Métier et mentor viendront avec l'étape 6 ;
   - ~~services, missions et avis des prestataires~~ (fait, étape 5) : une seule base ; écrans du prestataire et de la recherche identiques aux données de démo ; l'admin voit tout (17 services, 16 missions). La régularisation aussi (choix, envoi des étapes, décision de l'admin). Restent : laisser un avis après une mission, « Contacter » un prestataire (pas de messagerie entre utilisateurs) ;
   - ~~Cap Métier (accord parental, attribution des mentors)~~ (fait, étape 6) : parcours, ateliers, séances et comptes rendus, mentors réels (inscrits et actifs) proposés à l'admin en plus de ceux de démo. Validation des mentors par l’admin depuis l’annuaire : faite (4 décembre 2026). Reste : SMS au parent ou tuteur ;
   - ~~abonnements, paiements Wave et Orange Money, suivi post-embauche, coachings~~ (fait, étape 7) : PayTech (décision du 30 novembre 2026), simulation sans clés hors production. Écrans identiques aux données de démo. Restent : ouvrir le compte marchand PayTech, paiement anticipé du mois suivant (aujourd’hui : à l’échéance), lien entre remboursement et durée de la formule, reçus en PDF (« Télécharger » reste simulé), référente nommée par l’admin pour une vraie embauche ;
   - ~~données de démo encore visibles pour les vrais comptes~~ (fait, audit UX du 4 décembre 2026 : `docs/audit-ux-2026-12.md`) ;
   - écrans de l'admin.

## Valeurs provisoires

La liste complète est dans `README.md`, section « Valeurs provisoires ». À remplacer avant la mise en ligne :

- dans `lib/site.js` : les adresses des réseaux sociaux, puis `contact@liggeey.sn` quand le domaine sera actif (le WhatsApp, l'e-mail Gmail, l'adresse et les horaires du bureau sont les vrais) ;
- les unités des prix ;
- les informations du Job Dating du 12 décembre 2026 ;
- les mentions légales, à faire valider par un juriste ;
- les logos Wave et Orange Money ;
- les photos Unsplash provisoires (`public/images/README.md`) et celles des profils de démonstration de la plateforme (`public/images/plateforme/README.md`).

## Maquettes de référence

`docs/design/` contient les livrables de conception :

- l'arborescence et les parcours ;
- les contenus des pages ;
- les wireframes ;
- l'aperçu haute fidélité de l'accueil.

Pour les ouvrir, lancer un petit serveur local, par exemple `npx serve docs/design`. Ce sont des références visuelles, pas du code à copier.
