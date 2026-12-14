/* Comptes de test, créés par npm run db:amorcer (jamais en production).

   - Personnages : un compte par espace, celui des captures (Absatou Diallo, chercheuse ; Awa Diallo,
     Senegal Construction ; etc.). Ils gardent l’affichage d’origine du prototype (USER_BY_ESPACE).
   - Annuaire : un compte par fiche de l’admin (lib/fixtures/annuaire.mjs). La fiche est gardée dans
     utilisateurs.details.fiche, et l’admin la lit et la modifie par l’API.

   Connexion : e-mail en @test.liggeey.sn (domaine LIGGEEY, aucun e-mail réel n’y part) ou téléphone
   en +221 33 000 …, avec le mot de passe commun MOT_DE_PASSE_TEST. */

import { CHERCHEURS_ADMIN_INITIAL, PRESTATAIRES_ADMIN_INITIAL, ENTREPRISES_ADMIN_INITIAL, MENTORAT_ADMIN_INITIAL } from './annuaire.mjs';
import { PRESTATAIRES_SEARCH, PRESTATAIRES_REGULARISES } from './recherche.mjs';

export const MOT_DE_PASSE_TEST = 'test1234';
export const DOMAINE_TEST = 'test.liggeey.sn';

const ENTREPRISE_PERSONNAGE = ENTREPRISES_ADMIN_INITIAL[0]; // Senegal Construction SARL, l’entreprise d’Awa Diallo

/** Sans l’identifiant interne du prototype (« ch1 »…) : l’API utilise celui du compte. */
const fiche = ({ id, ...reste }) => reste;

export const PERSONNAGES = [
  { profil: 'chercheur', nom: 'Absatou Diallo', email: `absatou.diallo@${DOMAINE_TEST}`, telephone: '+221330000001', dateNaissance: '1999-03-12', details: {} },
  { profil: 'prestataire', nom: 'Mamadou Ndiaye', email: `mamadou.ndiaye@${DOMAINE_TEST}`, telephone: '+221330000002', dateNaissance: '1990-07-04', details: { competences: 'Électricité', ville: 'Dakar' } },
  {
    profil: 'entreprise',
    nom: 'Awa Diallo',
    email: `awa.diallo@${DOMAINE_TEST}`,
    telephone: '+221330000003',
    dateNaissance: null,
    details: { entreprise: ENTREPRISE_PERSONNAGE.nom, secteur: 'BTP et construction', fiche: fiche(ENTREPRISE_PERSONNAGE) },
  },
  {
    profil: 'jeune',
    nom: 'Mame Diarra Sène',
    email: `mame.diarra.sene@${DOMAINE_TEST}`,
    telephone: '+221330000004',
    dateNaissance: '2010-05-20',
    details: { ville: 'Pikine' },
    tuteur: { nom: 'Ndèye Sène', telephone: '+221330000014', lien: 'Mère', accord: 'accorde' },
  },
  { profil: 'mentor', nom: 'Cheikh Fall', email: `cheikh.fall@${DOMAINE_TEST}`, telephone: '+221330000005', dateNaissance: '1980-11-02', details: { metier: 'Responsable RH', experience: 15, mentorCle: 'cheikh-fall' } },
  { profil: 'admin', nom: 'Admin LIGGEEY', email: `admin@${DOMAINE_TEST}`, telephone: '+221330000006', dateNaissance: null, details: {} },
].map((c) => ({ ...c, details: { ...c.details, personnage: true } }));

/** « Ndèye Fatou Mbaye » → « ndeye.fatou.mbaye » */
const slug = (texte) =>
  texte
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '');

const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

/** « 15 mars 1992 » ou « 1er juillet 2026 » → « 1992-03-15 » (null si illisible). */
export function dateIso(texte) {
  const m = /^(\d{1,2})(?:er)? (\S+) (\d{4})$/.exec(String(texte ?? '').trim());
  const mois = m ? MOIS.indexOf(m[2]) + 1 : 0;
  return mois ? `${m[3]}-${String(mois).padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
}

/* Statut du compte selon le statut affiché dans la fiche. */
const statutCompte = (profil, statutFiche) => {
  if (statutFiche === 'Suspendu') return 'suspendu';
  if (profil === 'mentor' && statutFiche === 'En attente') return 'a_valider';
  return 'actif';
};

const LISTES = [
  ['chercheur', CHERCHEURS_ADMIN_INITIAL],
  ['prestataire', PRESTATAIRES_ADMIN_INITIAL],
  ['entreprise', ENTREPRISES_ADMIN_INITIAL.slice(1)], // la première est celle du personnage entreprise
  ['mentor', MENTORAT_ADMIN_INITIAL],
];

/** Un compte par fiche de l’annuaire, dans l’ordre des listes de l’admin. */
export const COMPTES_ANNUAIRE = LISTES.flatMap(([profil, lignes]) =>
  lignes.map((ligne) => ({ profil, ligne })),
).map(({ profil, ligne }, i) => ({
  profil,
  nom: ligne.nom,
  email: `${slug(ligne.nom)}${profil === 'entreprise' ? '' : `.${profil}`}@${DOMAINE_TEST}`,
  telephone: `+221330001${String(i + 1).padStart(3, '0')}`,
  dateNaissance: dateIso(ligne.naissance),
  statut: statutCompte(profil, ligne.statut),
  details: {
    ...(profil === 'entreprise' ? { entreprise: ligne.nom, secteur: ligne.secteur } : {}),
    ...(ligne.ville ? { ville: ligne.ville } : {}),
    fiche: fiche(ligne),
  },
}));

/** « 10 ans d’expérience » → « 10 ans » (le profil ajoute « d’expérience » à l’affichage). */
export const experienceCourte = (texte) => String(texte ?? "").replace(/ d’expérience$/, "");
const noteFr = (n) => Number(n || 0).toFixed(1).replace(".", ",");

/**
 * Un compte prestataire par profil de « Trouver un prestataire » (étape 5), e-mail en .pro@ (Cheikh Fall existe déjà
 * dans l’annuaire). details.recherche garde l’identifiant du prototype (p1…) ; la fiche alimente la liste de l’admin.
 */
export const COMPTES_RECHERCHE = PRESTATAIRES_SEARCH.map((p, i) => ({
  profil: "prestataire",
  nom: p.nom,
  email: `${slug(p.nom)}.pro@${DOMAINE_TEST}`,
  telephone: `+221330002${String(i + 1).padStart(3, "0")}`,
  dateNaissance: null,
  statut: "actif",
  details: {
    competences: p.metier,
    ville: p.localisation,
    recherche: p.id,
    ...(p.photo ? { photo: p.photo } : {}),
    fiche: {
      nom: p.nom,
      ...(p.photo ? { photo: p.photo } : {}),
      metier: p.metier,
      ville: p.localisation,
      missions: 0,
      note: p.note,
      statut: PRESTATAIRES_REGULARISES.has(p.id) ? "Vérifié" : "Actif",
      telephone: p.telephone,
      email: p.email,
      ninea: "—",
      anneesActivite: experienceCourte(p.experience),
      competences: p.competences,
      inscritLe: "—",
      derniereConnexion: "—",
      missionsRecentes: [],
      avis: p.avis.map((a) => ({ title: a.auteur, sub: a.commentaire, value: `★ ${noteFr(a.note)}` })),
    },
  },
}));

export const COMPTES_TEST = [...PERSONNAGES, ...COMPTES_ANNUAIRE, ...COMPTES_RECHERCHE];

/** Vrai pour un compte de test (personnage ou annuaire), d’après son e-mail. */
export const estCompteTest = (email) => typeof email === 'string' && email.endsWith(`@${DOMAINE_TEST}`);

/** Vrai pour un personnage (affichage d’origine du prototype). */
export const estPersonnage = (email) => PERSONNAGES.some((c) => c.email === email);
