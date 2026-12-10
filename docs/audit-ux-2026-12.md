# Audit UX de la plateforme : décembre 2026

Visite complète faite le 4 décembre 2026 avec des comptes neufs, un par espace (chercheur, prestataire, entreprise, Cap Métier, mentor, admin). Branche : `feat/audit-ux-donnees-reelles`.

## Ce que l’audit a trouvé

1. **Des données inventées montrées aux vrais comptes.** Un compte qui venait de s’inscrire voyait les données des personnages de démonstration :
   - formations commencées et certificat ;
   - mentor attitré et notes ;
   - demandes de mission ;
   - avis et réalisations ;
   - « 48 vues » et recruteurs qui ont consulté le profil ;
   - « Senegal Construction SARL » ;
   - chiffres de l’admin : « 87 % », « 6,8 % », « 38 % », « 41 h », « 1 247 », courbes, archives.
2. **Des actions qui ne faisaient rien**, en dehors d’un message de confirmation :
   - mot de passe oublié ;
   - « Contacter » un prestataire ;
   - « Signaler » côté mentor ;
   - télécharger un reçu ;
   - SMS annoncés au parent ;
   - bouton « Signaler » de l’admin.
3. **Des états vides trompeurs**, comme « Aucune candidature ne correspond » sans aucun filtre, ou une complétion du profil à 0 % alors que l’identité était remplie.
4. **Des signes qui font « généré par IA »** :
   - slogan répété au bas de chaque écran ;
   - icône d’étincelles ;
   - « & » dans les titres ;
   - dégradé et halo flou sur la connexion ;
   - mois abrégés ;
   - certificat en majuscules « plateforme nationale ».
5. **Le vocabulaire** : « Profil Premium » et « Comparer les profils » au lieu de « formule ».

## Décisions prises

| Sujet | Décision |
|---|---|
| Formations et ateliers | Catalogue géré par l’admin. Un vrai compte ne voit que les sessions créées par l’équipe, sinon « bientôt disponible ». |
| Mentors | Seuls les mentors validés par l’admin dans l’annuaire sont proposés. |
| Style « IA » | Corrigé sur tous les écrans. Les captures du document sont à refaire. |
| Mot de passe oublié | Renvoi vers WhatsApp ou le bureau. L’admin réinitialise le mot de passe depuis l’annuaire. |

## Ce qui a changé

**Règle générale.** Un vrai compte voit ses vraies données ou un état vide qui explique la suite. Les personnages de test et Storybook gardent exactement l’affichage des captures (`useDemo()`).

- **Admin** :
  - le tableau de bord affiche les vrais chiffres : inscriptions sur 6 mois, offres, candidatures, missions, points de vigilance ;
  - les revenus viennent des vrais paiements ;
  - le suivi, les régularisations et la communication affichent des chiffres calculés ;
  - la colonne « Formule » de l’annuaire est lue dans les abonnés ;
  - les fiches de l’annuaire montrent les vraies candidatures, sessions, missions, avis et offres ;
  - nouveaux boutons : « Valider le mentor » et « Réinitialiser le mot de passe ».
- **Catalogue** :
  - l’admin crée une session (brouillon ou publiée), la modifie, l’annule (les inscrits sont prévenus) et exporte les inscrits ;
  - les sessions apparaissent dans le planning ;
  - chercheurs, prestataires et jeunes s’inscrivent ; la formule Premium est vérifiée par le serveur ;
  - les ateliers Cap Métier sont gratuits.
- **Chercheur** :
  - complétion du profil plus juste ;
  - « Formations à venir » vient du catalogue ;
  - plus de mentor ni de vues inventés.
- **Prestataire** :
  - les vraies propositions de mission en attente ;
  - « Pas encore d’avis » ;
  - pas de réalisations ni de sous-notes inventées.
- **Entreprise** :
  - le nom de l’entreprise ;
  - « Offres en vérification » ;
  - des états vides clairs ;
  - « Contacter » envoie le message à l’équipe LIGGEEY, qui met en relation.
- **Mentor** :
  - profil à compléter, avec la mention « En cours de validation » ;
  - état vide des mentorés ;
  - « Signaler » écrit à l’équipe.
- **Partout** :
  - numéro du compte prérempli au paiement ;
  - reçu imprimable ;
  - Essentiel affichée « offerte » sans abonnement payé ;
  - sauvegarde du navigateur séparée par compte (téléphone partagé) ;
  - style sobre : panneau uni sur la connexion, pas de slogan en pied d’écran, « et » au lieu de « & », mois en toutes lettres.

## Reste à faire

- **Captures du document et du prototype à refaire** : connexion et inscription, pied des écrans, certificat de démonstration, icône « Sponsoriser ».
- Mot de passe oublié en libre-service (SMS ou e-mail), et SMS au parent ou tuteur.
- Certificats et présence aux sessions du catalogue.
  - La page Tarifs promet des « formations gratuites avec certificat » : à aligner sur l’offre réelle.
- « Qui a consulté votre profil » (formule Premium) n’est pas mesuré : à construire, ou à retirer des avantages affichés.
- Badge Premium des candidats côté entreprise : pas encore lu dans les abonnements.
