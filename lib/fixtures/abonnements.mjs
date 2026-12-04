/* Abonnements et paiements de démonstration, repris du prototype (section 9).
   Les écrans les importent tels quels (Storybook) ; npm run db:amorcer les recrée dans la base
   (tables abonnements et paiements) avec construireAbonnementsTest().
   Les personnages (Absatou Diallo, Mamadou Ndiaye, Senegal Construction SARL) sont reliés à leur compte ;
   les autres abonnés et clients n’ont pas de compte (liste de l’admin seulement). */

import { PERSONNAGES, dateIso } from "./comptes.mjs";

export const SUBS_INITIAL = {
  chercheur: { planId: "essentiel", cycle: "mensuel", moyen: "Wave", depuis: "1er septembre 2026", prochain: "1er novembre 2026" },
  prestataire: { planId: "essentiel", cycle: "mensuel", moyen: "Orange Money", depuis: "15 août 2026", prochain: "15 octobre 2026" },
  entreprise: { planId: "premium", cycle: "mensuel", moyen: "Wave", depuis: "3 septembre 2026", prochain: "3 novembre 2026" },
};

export const USAGE_INITIAL = {
  chercheur: { candidatures: 3 },
  prestataire: { services: 9 },
  entreprise: { offres: 0 },
};
export const TRANSACTIONS_INITIAL = [
  { id: "t1", ref: "LIG-26-10-0418", date: "7 octobre 2026", client: "Ndiambour Télécom", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, moyen: "Orange Money", statut: "Payé" },
  { id: "t2", ref: "LIG-26-10-0417", date: "6 octobre 2026", client: "Fatou Cissé", espace: "prestataire", offre: "Premium", cycle: "Mensuel", montant: 3000, moyen: "Wave", statut: "Payé" },
  { id: "t3", ref: "LIG-26-10-0415", date: "5 octobre 2026", client: "Moussa Diop", espace: "chercheur", offre: "Premium", cycle: "Mensuel", montant: 3000, moyen: "Wave", statut: "Payé" },
  { id: "t4", ref: "LIG-26-10-0411", date: "4 octobre 2026", client: "Eaux des Niayes", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, moyen: "Wave", statut: "Échoué" },
  { id: "t11", ref: "LIG-26-10-0410", date: "3 octobre 2026", client: "Senegal Construction SARL", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, moyen: "Wave", statut: "Payé" },
  { id: "t5", ref: "LIG-26-10-0409", date: "3 octobre 2026", client: "Ibrahima Diallo", espace: "prestataire", offre: "Premium", cycle: "Mensuel", montant: 3000, moyen: "Orange Money", statut: "Payé" },
  { id: "t6", ref: "LIG-26-10-0402", date: "2 octobre 2026", client: "Aïcha Ndoye", espace: "chercheur", offre: "Premium", cycle: "Mensuel", montant: 3000, moyen: "Orange Money", statut: "Payé" },
  { id: "t12", ref: "LIG-26-10-0398", date: "1er octobre 2026", client: "Absatou Diallo", espace: "chercheur", offre: "Essentiel", cycle: "Mensuel", montant: 1500, moyen: "Wave", statut: "Payé" },
  { id: "t7", ref: "LIG-26-10-0397", date: "1er octobre 2026", client: "Siggil Capital", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, moyen: "Wave", statut: "Payé" },
  { id: "t8", ref: "LIG-26-09-0388", date: "29 septembre 2026", client: "Khady Ndiaye", espace: "prestataire", offre: "Premium", cycle: "Mensuel", montant: 3000, moyen: "Wave", statut: "Remboursé" },
  { id: "t9", ref: "LIG-26-09-0381", date: "27 septembre 2026", client: "Ousmane Fall", espace: "chercheur", offre: "Premium", cycle: "Mensuel", montant: 3000, moyen: "Wave", statut: "Échoué" },
  { id: "t10", ref: "LIG-26-09-0376", date: "25 septembre 2026", client: "Dakar Bâtiment", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, moyen: "Orange Money", statut: "Payé" },
  { id: "t13", ref: "LIG-26-09-0367", date: "15 septembre 2026", client: "Mamadou Ndiaye", espace: "prestataire", offre: "Essentiel", cycle: "Mensuel", montant: 1500, moyen: "Orange Money", statut: "Payé" },
  { id: "t14", ref: "LIG-26-09-0352", date: "3 septembre 2026", client: "Senegal Construction SARL", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, moyen: "Wave", statut: "Payé" },
  { id: "t15", ref: "LIG-26-09-0348", date: "1er septembre 2026", client: "Absatou Diallo", espace: "chercheur", offre: "Essentiel", cycle: "Mensuel", montant: 1500, moyen: "Wave", statut: "Payé" },
  { id: "t16", ref: "LIG-26-08-0331", date: "15 août 2026", client: "Mamadou Ndiaye", espace: "prestataire", offre: "Essentiel", cycle: "Mensuel", montant: 1500, moyen: "Orange Money", statut: "Payé" },
];

export const ABONNES_ADMIN_INITIAL = [
  { id: "ab1", nom: "Ndiambour Télécom", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, depuis: "7 mars 2026", prochain: "7 novembre 2026", statut: "Actif" },
  { id: "ab2", nom: "Siggil Capital", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, depuis: "1er octobre 2026", prochain: "1er novembre 2026", statut: "Actif" },
  { id: "ab3", nom: "Eaux des Niayes", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, depuis: "4 juin 2026", prochain: "4 octobre 2026", statut: "Échec de paiement" },
  { id: "ab4", nom: "Dakar Bâtiment", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, depuis: "25 mai 2026", prochain: "25 octobre 2026", statut: "Actif" },
  { id: "ab5", nom: "Fatou Cissé", espace: "prestataire", offre: "Premium", cycle: "Mensuel", montant: 3000, depuis: "6 juillet 2026", prochain: "6 novembre 2026", statut: "Actif" },
  { id: "ab6", nom: "Ibrahima Diallo", espace: "prestataire", offre: "Premium", cycle: "Mensuel", montant: 3000, depuis: "3 octobre 2026", prochain: "3 novembre 2026", statut: "Actif" },
  { id: "ab7", nom: "Khady Ndiaye", espace: "prestataire", offre: "Premium", cycle: "Mensuel", montant: 3000, depuis: "29 août 2026", prochain: "—", statut: "Suspendu" },
  { id: "ab8", nom: "Moussa Diop", espace: "chercheur", offre: "Premium", cycle: "Mensuel", montant: 3000, depuis: "5 octobre 2026", prochain: "5 novembre 2026", statut: "Actif" },
  { id: "ab9", nom: "Aïcha Ndoye", espace: "chercheur", offre: "Premium", cycle: "Mensuel", montant: 3000, depuis: "2 août 2026", prochain: "2 novembre 2026", statut: "Actif" },
  { id: "ab10", nom: "Ousmane Fall", espace: "chercheur", offre: "Premium", cycle: "Mensuel", montant: 3000, depuis: "27 juillet 2026", prochain: "27 septembre 2026", statut: "Échec de paiement" },
  // Comptes de démonstration (même formule que dans leur espace, voir SUBS_INITIAL)
  { id: "ab11", nom: "Senegal Construction SARL", espace: "entreprise", offre: "Entreprise", cycle: "Mensuel", montant: 40000, depuis: "3 septembre 2026", prochain: "3 novembre 2026", statut: "Actif" },
  { id: "ab12", nom: "Mamadou Ndiaye", espace: "prestataire", offre: "Essentiel", cycle: "Mensuel", montant: 1500, depuis: "15 août 2026", prochain: "15 octobre 2026", statut: "Actif" },
  { id: "ab13", nom: "Absatou Diallo", espace: "chercheur", offre: "Essentiel", cycle: "Mensuel", montant: 1500, depuis: "1er septembre 2026", prochain: "1er novembre 2026", statut: "Actif" },
];

/* Revenus mensuels des abonnements. Le mois en cours reprend le revenu mensuel récurrent
   calculé sur les abonnés actifs, pour que le graphique et la carte affichent le même montant. */
export const REVENUS_MOIS = [
  { mois: "Mai", montant: 92000 },
  { mois: "Juin", montant: 107000 },
  { mois: "Juillet", montant: 121500 },
  { mois: "Août", montant: 138000 },
  { mois: "Septembre", montant: 156500 },
  { mois: "Octobre", montant: 175000 },
];

const NOM_PERSONNAGE = { chercheur: "Absatou Diallo", prestataire: "Mamadou Ndiaye", entreprise: "Senegal Construction SARL" };
const emailPersonnage = (espace, nom) => (NOM_PERSONNAGE[espace] === nom ? PERSONNAGES.find((p) => p.profil === espace)?.email ?? null : null);
const FORMULE_ID = { Essentiel: "essentiel", Premium: "premium", Entreprise: "premium" };

/** Lignes des tables abonnements et paiements (données de test, ordre de l’admin). */
export function construireAbonnementsTest() {
  const abonnements = ABONNES_ADMIN_INITIAL.map((a, i) => {
    const email = emailPersonnage(a.espace, a.nom);
    return {
      cle: a.id,
      utilisateurEmail: email,
      nom: a.nom,
      espace: a.espace,
      formule: FORMULE_ID[a.offre],
      cycle: a.cycle,
      montant: a.montant,
      moyen: email ? SUBS_INITIAL[a.espace].moyen : null,
      depuis: dateIso(a.depuis),
      prochain: dateIso(a.prochain),
      statut: a.statut,
      // Quota déjà utilisé ce mois-ci dans la démo (3 candidatures pour Absatou Diallo).
      usage: email && a.espace === "chercheur" ? { candidatures: USAGE_INITIAL.chercheur.candidatures } : {},
      ordre: i + 1,
    };
  });
  const paiements = TRANSACTIONS_INITIAL.map((t, i) => ({
    ref: t.ref,
    utilisateurEmail: emailPersonnage(t.espace, t.client),
    client: t.client,
    espace: t.espace,
    formule: FORMULE_ID[t.offre],
    offre: t.offre,
    cycle: t.cycle,
    montant: t.montant,
    moyen: t.moyen,
    statut: t.statut,
    fournisseur: "demo",
    date: dateIso(t.date),
    ordre: i + 1,
  }));
  return { abonnements, paiements };
}
