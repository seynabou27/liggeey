/**
 * LIGGEEY : réception des formulaires du site dans Gmail et Google Sheets.
 *
 * Le site (app/api/formulaires/route.js) envoie chaque demande en JSON à FORM_WEBHOOK_URL,
 * c’est-à-dire à l’adresse de ce script suivie de « ?cle=… ». Le script :
 *   1. vérifie la clé ;
 *   2. ajoute une ligne dans la feuille de calcul, un onglet par formulaire ;
 *   3. envoie un e-mail à CONFIG.destinataire (sauf pour la newsletter, voir CONFIG).
 *
 * Installation pas à pas : docs/formulaires-gmail/README.md.
 * Après toute modification de ce code : Déployer › Gérer les déploiements › Modifier › Nouvelle version.
 */

const CONFIG = {
  destinataire: 'liggeey.sn@gmail.com',
  nomExpediteur: 'Site LIGGEEY',
  // true : un e-mail aussi pour chaque inscription à la newsletter (sinon, seulement la feuille de calcul).
  emailNewsletter: false,
};

const TITRES = {
  contact: 'Contact',
  demo: 'Demande de démo',
  jobdating: 'Inscription Job Dating',
  newsletter: 'Newsletter',
};

// Ordre et libellés des colonnes. Un champ inconnu est ajouté à la fin, avec son nom technique.
const LIBELLES = {
  recuLe: 'Reçu le',
  nom: 'Nom',
  telephone: 'Téléphone',
  email: 'E-mail',
  entreprise: 'Entreprise',
  taille: 'Taille',
  secteur: 'Secteur',
  postes: 'Postes à pourvoir',
  profil: 'Profil',
  metier: 'Métier',
  evenement: 'Événement',
  interets: 'Intérêts',
  motif: 'Motif',
  message: 'Message',
  consentement: 'Consentement',
};

/* ---------- Point d’entrée appelé par le site ---------- */

function doPost(e) {
  try {
    const cle = PropertiesService.getScriptProperties().getProperty('CLE');
    if (!cle || !e || !e.parameter || e.parameter.cle !== cle) return repondre({ ok: false, erreur: 'Clé invalide.' });

    const demande = JSON.parse(e.postData.contents);
    if (!TITRES[demande.type]) return repondre({ ok: false, erreur: 'Formulaire inconnu.' });

    const verrou = LockService.getScriptLock();
    verrou.waitLock(15000);
    try {
      enregistrer(demande);
    } finally {
      verrou.releaseLock();
    }

    if (demande.type !== 'newsletter' || CONFIG.emailNewsletter) envoyerEmail(demande);
    return repondre({ ok: true });
  } catch (erreur) {
    console.error(erreur);
    return repondre({ ok: false, erreur: 'Erreur du script.' });
  }
}

// Ouvrir l’adresse du script dans un navigateur affiche ce message : utile pour vérifier le déploiement.
function doGet() {
  return repondre({ ok: true, message: 'Script LIGGEEY actif. Les demandes arrivent en POST.' });
}

/* ---------- À lancer une fois depuis l’éditeur ---------- */

/** Crée la clé secrète (si besoin) et les onglets, puis affiche la clé dans le journal d’exécution. */
function installer() {
  const proprietes = PropertiesService.getScriptProperties();
  let cle = proprietes.getProperty('CLE');
  if (!cle) {
    cle = Utilities.getUuid().replace(/-/g, '');
    proprietes.setProperty('CLE', cle);
  }
  Object.keys(TITRES).forEach((type) => onglet(type));
  console.log('Clé à ajouter à la fin de l’adresse du script : ?cle=' + cle);
}

/** Simule une demande de contact : une ligne dans l’onglet « Contact » et un e-mail. */
function tester() {
  enregistrer({
    type: 'contact',
    nom: 'Test LIGGEEY',
    telephone: '+221 77 000 00 00',
    email: CONFIG.destinataire,
    motif: 'Test',
    message: 'Demande de test envoyée depuis l’éditeur Apps Script. Vous pouvez supprimer cette ligne.',
    consentement: true,
    recuLe: new Date().toISOString(),
  });
  envoyerEmail({
    type: 'contact',
    nom: 'Test LIGGEEY',
    message: 'Si vous lisez cet e-mail, le script fonctionne.',
    recuLe: new Date().toISOString(),
  });
  console.log('Test envoyé : regardez l’onglet « Contact » et la boîte ' + CONFIG.destinataire + '.');
}

/* ---------- Feuille de calcul ---------- */

function onglet(type) {
  const classeur = SpreadsheetApp.getActiveSpreadsheet();
  const nom = TITRES[type];
  let feuille = classeur.getSheetByName(nom);
  if (!feuille) {
    feuille = classeur.insertSheet(nom);
    feuille.appendRow(['Reçu le']);
    feuille.getRange(1, 1, 1, 1).setFontWeight('bold');
    feuille.setFrozenRows(1);
  }
  return feuille;
}

function enregistrer(demande) {
  const feuille = onglet(demande.type);
  const champs = Object.keys(demande).filter((c) => c !== 'type');
  champs.sort((a, b) => rang(a) - rang(b));

  // En-têtes : on ajoute les colonnes qui manquent, sans toucher aux existantes.
  const nbColonnes = Math.max(feuille.getLastColumn(), 1);
  const entetes = feuille.getRange(1, 1, 1, nbColonnes).getValues()[0].map(String);
  champs.forEach((champ) => {
    const libelle = LIBELLES[champ] || champ;
    if (entetes.indexOf(libelle) === -1) {
      entetes.push(libelle);
      feuille.getRange(1, entetes.length).setValue(libelle).setFontWeight('bold');
    }
  });

  const ligne = entetes.map((libelle) => {
    const champ = champs.find((c) => (LIBELLES[c] || c) === libelle);
    if (!champ) return '';
    if (champ === 'recuLe') return new Date(demande.recuLe);
    return pourCellule(texte(demande[champ]));
  });
  feuille.appendRow(ligne);
}

function rang(champ) {
  const ordre = Object.keys(LIBELLES).indexOf(champ);
  return ordre === -1 ? 999 : ordre;
}

// Une valeur qui commence par = + - @ serait lue comme une formule (le « +221 » d’un téléphone, par exemple).
function pourCellule(valeur) {
  return /^[=+\-@]/.test(valeur) ? "'" + valeur : valeur;
}

/* ---------- E-mail ---------- */

function envoyerEmail(demande) {
  const titre = TITRES[demande.type];
  const qui = demande.nom || demande.email || 'sans nom';
  const champs = Object.keys(demande).filter((c) => c !== 'type' && c !== 'recuLe');
  champs.sort((a, b) => rang(a) - rang(b));

  const lignesHtml = champs
    .map((c) => '<tr><td style="padding:6px 12px 6px 0;color:#6B7480;vertical-align:top;white-space:nowrap">'
      + echapper(LIBELLES[c] || c) + '</td><td style="padding:6px 0;white-space:pre-wrap">'
      + echapper(texte(demande[c])) + '</td></tr>')
    .join('');
  const lignesTexte = champs.map((c) => (LIBELLES[c] || c) + ' : ' + texte(demande[c])).join('\n');
  const recu = demande.recuLe
    ? Utilities.formatDate(new Date(demande.recuLe), 'Africa/Dakar', "dd/MM/yyyy 'à' HH:mm")
    : '';

  const message = {
    to: CONFIG.destinataire,
    name: CONFIG.nomExpediteur,
    subject: '[LIGGEEY] ' + titre + ' : ' + qui,
    body: titre + (recu ? ', reçu le ' + recu : '') + '\n\n' + lignesTexte,
    htmlBody: '<p style="font-family:Arial,sans-serif;font-size:15px"><strong>' + echapper(titre) + '</strong>'
      + (recu ? ', reçu le ' + echapper(recu) : '') + '</p>'
      + '<table style="font-family:Arial,sans-serif;font-size:14px;border-collapse:collapse">' + lignesHtml + '</table>',
  };
  // « Répondre » écrit directement à la personne quand elle a laissé son e-mail.
  if (demande.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(demande.email)) message.replyTo = demande.email;
  MailApp.sendEmail(message);
}

/* ---------- Outils ---------- */

function texte(valeur) {
  if (valeur === true) return 'Oui';
  if (valeur === false) return 'Non';
  if (Array.isArray(valeur)) return valeur.join(', ');
  return valeur == null ? '' : String(valeur);
}

function echapper(valeur) {
  return String(valeur)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function repondre(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}
