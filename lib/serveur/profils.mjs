/* Profils (chercheur, prestataire, entreprise) et documents : CV, justificatifs d’identité ou diplômes, logo.

   Profil : un objet par compte, à la forme du prototype (lib/fixtures/profils.mjs), dans la table profils.
   Sans ligne, il est construit à partir du compte : fiche de l’annuaire (comptes de test) ou champs de l’inscription.
   Une modification met aussi à jour ce que voit l’admin (fiche de l’annuaire, ou champs du compte).

   Fichiers : gardés dans la base (table documents), jamais publics. Le type est déduit du contenu, pas du nom.
   Accès : le propriétaire, l’admin, et l’entreprise abonnée qui a reçu une candidature avec ce CV.

   Vérification d’identité (chercheur) : le chercheur transmet ses justificatifs (« en-cours ») ; l’admin les valide
   ou les refuse (écran « Vérification des documents »). Le compte est prévenu par la messagerie. */

import { and, desc, eq, sql } from 'drizzle-orm';
import { profils, documents, utilisateurs, offres, candidatures } from './schema.mjs';
import { dateFr, telephoneAffiche } from './annuaire.mjs';
import { messageAuProfil, notifierAdmin } from './messagerie.mjs';
import { entrepriseAbonnee } from './abonnements.mjs';

export const PROFILS_AVEC_PROFIL = ['chercheur', 'prestataire', 'entreprise'];

const MOIS = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
/** Date → « Janvier 2024 » (« Membre depuis … »). */
const moisAnnee = (d) => (d ? `${MOIS[new Date(d).getUTCMonth()]} ${new Date(d).getUTCFullYear()}` : '');
/** Valeur de fiche utilisable (« — » = vide). */
const val = (x) => (typeof x === 'string' && x !== '—' ? x : '');
/** 1 234 567 octets → « 1,2 Mo ». */
export const tailleFr = (n) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} Mo` : `${Math.max(1, Math.round(n / 1024))} Ko`);

/* ---------- Profil ---------- */

/** Profil construit à partir du compte, quand il n’a pas encore été enregistré. */
export function profilParDefaut(u) {
  const d = u.details ?? {};
  const f = d.fiche ?? {};
  const email = val(f.email) || u.email || '';
  const telephone = val(f.telephone) || telephoneAffiche(u.telephone);
  switch (u.profil) {
    case 'chercheur':
      return { email, telephone, ville: val(f.ville) || d.ville || '', profession: val(f.metier) || d.metier || '', competences: f.competences ?? [], langues: [], photo: d.photo ?? f.photo ?? null };
    case 'prestataire':
      return {
        metier: val(f.metier) || d.competences || '',
        email,
        telephone,
        localisation: val(f.ville) || d.ville || '',
        experience: val(f.anneesActivite) || val(f.experience),
        membreDepuis: moisAnnee(u.creeLe),
        disponibilite: '',
        langues: [],
        certifications: f.certifications ?? [],
        photo: d.photo ?? f.photo ?? null,
      };
    case 'entreprise':
      return {
        nom: val(f.nom) || d.entreprise || u.nom,
        secteurPrincipal: val(f.secteur) || d.secteur || '',
        ninea: val(f.ninea),
        rccm: val(f.rccm),
        taille: val(f.employes),
        chiffreAffaires: '',
        telephone,
        email,
        siteWeb: val(f.siteWeb),
        adresse: '',
        fondee: '',
        ville: val(f.ville),
        description: '',
        secteurs: f.secteurs ?? (d.secteur ? [d.secteur] : []),
        logo: null,
        recruteur: { fonction: 'Responsable du recrutement', telephone: telephoneAffiche(u.telephone), email: u.email ?? '' },
      };
    default:
      return {};
  }
}

const COLONNES_DOCUMENT = {
  id: documents.id,
  numero: documents.numero,
  utilisateurId: documents.utilisateurId,
  type: documents.type,
  nom: documents.nom,
  mime: documents.mime,
  taille: documents.taille,
  statut: documents.statut,
  actif: documents.actif,
  donnees: documents.donnees,
  ordre: documents.ordre,
  creeLe: documents.creeLe,
  aContenu: sql`${documents.contenu} is not null`.mapWith(Boolean),
};

const urlFichier = (doc) => (doc.aContenu ? `/api/fichiers/${doc.id}` : null);

/** CV vu par le chercheur : { id, nom, date, url } (url null pour un CV de test sans fichier). */
const cvVue = (doc) => ({ id: doc.id, nom: doc.nom, date: doc.donnees?.date ?? dateFr(doc.creeLe), url: urlFichier(doc) });

async function cvActif(db, utilisateurId) {
  const [doc] = await db
    .select(COLONNES_DOCUMENT)
    .from(documents)
    .where(and(eq(documents.utilisateurId, utilisateurId), eq(documents.type, 'cv'), eq(documents.actif, true)))
    .orderBy(desc(documents.creeLe))
    .limit(1);
  return doc ?? null;
}

/** Profil du compte : { profil, verification, cv } (cv : chercheur seulement, null s’il n’en a pas). */
/* Photo de profil (14 décembre 2026, à la demande) : une seule source, details.photo du compte (adresse /api/fichiers/…
   pour une photo envoyée, ou image du site pour les comptes simulés de la soutenance). Pas de photo pour une entreprise
   (initiales) ni pour un jeune de Cap Métier (protection des mineurs). */
export const PROFILS_AVEC_PHOTO = ['chercheur', 'prestataire', 'mentor'];
export const photoDuCompte = (u) => (PROFILS_AVEC_PHOTO.includes(u?.profil) && typeof u.details?.photo === 'string' ? u.details.photo : null);
const avecPhoto = (profil, u) => (photoDuCompte(u) ? { ...profil, photo: photoDuCompte(u) } : profil);

export async function lireProfil(db, u) {
  const [ligne] = await db.select().from(profils).where(eq(profils.utilisateurId, u.id)).limit(1);
  const resultat = { profil: avecPhoto(ligne?.donnees ?? profilParDefaut(u), u), verification: ligne?.verification ?? 'a-transmettre' };
  if (u.profil === 'chercheur') {
    const doc = await cvActif(db, u.id);
    resultat.cv = doc ? cvVue(doc) : null;
  }
  return resultat;
}

/* Champs modifiables depuis « Mon profil », obligatoires sauf mention. */
const CHAMPS = {
  chercheur: { profession: 120, email: 120, telephone: 40, ville: 120 },
  prestataire: { metier: 120, email: 120, telephone: 40, localisation: 120 },
  entreprise: { nom: 120, secteurPrincipal: 120, taille: 60, description: 3000, ninea: 40, rccm: 60, telephone: 40, email: 120, siteWeb: 120, adresse: 200 },
};
const FACULTATIFS = ['taille', 'siteWeb'];
const estEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const LOGO = /^\/api\/fichiers\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

/** Modification par le compte. Renvoie { profil } ou { erreur, status }. */
export async function modifierProfil(db, u, modif) {
  const champs = CHAMPS[u.profil];
  if (!champs) return { erreur: 'Action non autorisée pour ce compte.', status: 403 };
  if (!modif || typeof modif !== 'object') return { erreur: 'Requête invalide.', status: 400 };
  const propre = {};
  for (const [cle, max] of Object.entries(champs)) {
    if (!(cle in modif)) continue;
    const v = typeof modif[cle] === 'string' ? modif[cle].trim().slice(0, max) : '';
    if (!v && !FACULTATIFS.includes(cle)) return { erreur: 'Complétez les champs obligatoires.', status: 400 };
    if (cle === 'email' && !estEmail(v)) return { erreur: 'Saisissez une adresse e-mail valide, par exemple nom@exemple.com.', status: 400 };
    propre[cle] = v;
  }
  if (u.profil === 'entreprise' && 'secteurs' in modif) {
    if (!Array.isArray(modif.secteurs)) return { erreur: 'Requête invalide.', status: 400 };
    propre.secteurs = modif.secteurs.filter((x) => typeof x === 'string').map((x) => x.trim().slice(0, 60)).filter(Boolean).slice(0, 20);
  }
  if (u.profil === 'entreprise' && 'logo' in modif) {
    if (modif.logo === null) propre.logo = null;
    else {
      const id = LOGO.exec(String(modif.logo))?.[1];
      const [doc] = id
        ? await db.select({ id: documents.id }).from(documents).where(and(eq(documents.id, id), eq(documents.utilisateurId, u.id), eq(documents.type, 'logo'))).limit(1)
        : [];
      if (!doc) return { erreur: 'Logo introuvable. Choisissez-le à nouveau.', status: 400 };
      propre.logo = modif.logo;
    }
  }
  if (!Object.keys(propre).length) return { erreur: 'Aucune modification demandée.', status: 400 };

  const { profil: actuel } = await lireProfil(db, u);
  const profil = { ...actuel, ...propre };
  await db
    .insert(profils)
    .values({ utilisateurId: u.id, donnees: profil })
    .onConflictDoUpdate({ target: profils.utilisateurId, set: { donnees: profil, misAJourLe: new Date() } });
  await synchroniserCompte(db, u, profil);
  return { profil };
}

/* Ce que voit l’admin (fiche de l’annuaire) et ce qu’utilisent les candidatures et les offres suit le profil. */
async function synchroniserCompte(db, u, p) {
  const details = { ...(u.details ?? {}) };
  if (u.profil === 'chercheur') {
    Object.assign(details, { metier: p.profession, ville: p.ville });
    if (details.fiche) details.fiche = { ...details.fiche, metier: p.profession, ville: p.ville, email: p.email, telephone: p.telephone };
  } else if (u.profil === 'prestataire') {
    Object.assign(details, { competences: p.metier, ville: p.localisation });
    if (details.fiche) details.fiche = { ...details.fiche, metier: p.metier, ville: p.localisation, email: p.email, telephone: p.telephone };
  } else if (u.profil === 'entreprise') {
    Object.assign(details, { entreprise: p.nom, secteur: p.secteurPrincipal });
    if (details.fiche) {
      details.fiche = {
        ...details.fiche,
        nom: p.nom,
        secteur: p.secteurPrincipal,
        ninea: p.ninea,
        rccm: p.rccm,
        telephone: p.telephone,
        email: p.email,
        siteWeb: p.siteWeb,
        secteurs: p.secteurs,
      };
    }
  }
  await db.update(utilisateurs).set({ details, misAJourLe: new Date() }).where(eq(utilisateurs.id, u.id));
}

/* ---------- Fichiers ---------- */

const PDF = 'application/pdf';
const JPEG = 'image/jpeg';
const PNG = 'image/png';
const WEBP = 'image/webp';
const DOC = 'application/msword';
const DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const MO = 1024 * 1024;

/** Types de documents : profils autorisés, formats acceptés, taille maximale. */
export const TYPES_DOCUMENT = {
  cv: { profils: ['chercheur'], formats: [PDF, DOC, DOCX], max: 4 * MO, message: 'Format non accepté : PDF ou Word.' },
  justificatif: { profils: ['chercheur'], formats: [PDF, JPEG, PNG, WEBP], max: 4 * MO, message: 'Format non accepté : PDF, JPG ou PNG.' },
  regularisation: { profils: ['prestataire'], formats: [PDF, JPEG, PNG, WEBP], max: 4 * MO, message: 'Format non accepté : PDF, JPG ou PNG.' },
  logo: { profils: ['entreprise'], formats: [JPEG, PNG, WEBP], max: 1 * MO, message: 'Format non accepté : JPG ou PNG.' },
  photo: { profils: PROFILS_AVEC_PHOTO, formats: [JPEG, PNG, WEBP], max: 1 * MO, message: 'Format non accepté : JPG ou PNG.' },
};

/** Type MIME déduit des premiers octets du fichier (null si inconnu). */
export function detecterFormat(o) {
  const commence = (...octets) => octets.every((b, i) => o[i] === b);
  if (commence(0x25, 0x50, 0x44, 0x46)) return PDF; // %PDF
  if (commence(0xff, 0xd8, 0xff)) return JPEG;
  if (commence(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return PNG;
  if (commence(0x52, 0x49, 0x46, 0x46) && o[8] === 0x57 && o[9] === 0x45 && o[10] === 0x42 && o[11] === 0x50) return WEBP; // RIFF….WEBP
  if (commence(0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1)) return DOC;
  if (commence(0x50, 0x4b, 0x03, 0x04)) return DOCX; // archive ZIP : .docx
  return null;
}

/** Nom de fichier sans chemin ni caractère de contrôle. */
const nomPropre = (nom) =>
  String(nom ?? 'document')
    .split(/[\\/]/)
    .pop()
    .replace(/[\u0000-\u001f\u007f"]/g, '')
    .trim()
    .slice(0, 120) || 'document';

/** Au plus 15 fichiers par compte et par heure. */
async function tropDEnvois(db, utilisateurId) {
  const [{ n }] = await db
    .select({ n: sql`count(*)::int` })
    .from(documents)
    .where(and(eq(documents.utilisateurId, utilisateurId), sql`${documents.creeLe} > now() - interval '1 hour'`));
  return n >= 15;
}

/**
 * Enregistre un fichier envoyé par le compte (champ « fichier » d’un formulaire multipart, avec « type »).
 * Renvoie { document, verification? } ou { erreur, status }.
 */
export async function enregistrerFichier(db, u, type, fichier) {
  const regle = TYPES_DOCUMENT[type];
  if (!regle) return { erreur: 'Type de document inconnu.', status: 400 };
  if (!regle.profils.includes(u.profil)) return { erreur: 'Action non autorisée pour ce compte.', status: 403 };
  if (!fichier || typeof fichier.arrayBuffer !== 'function' || !fichier.size) return { erreur: 'Choisissez un fichier.', status: 400 };
  if (fichier.size > regle.max) return { erreur: `Fichier trop lourd : ${regle.max / MO} Mo au plus.`, status: 413 };
  if (await tropDEnvois(db, u.id)) return { erreur: 'Vous avez envoyé beaucoup de fichiers. Réessayez dans une heure.', status: 429 };

  const contenu = Buffer.from(await fichier.arrayBuffer());
  const mime = detecterFormat(contenu);
  if (!mime || !regle.formats.includes(mime)) return { erreur: regle.message, status: 415 };

  const doc = await db.transaction(async (tx) => {
    // Un seul CV, un seul logo et une seule photo actifs ; un justificatif refusé est remplacé par le nouvel envoi.
    if (type === 'cv' || type === 'logo' || type === 'photo') {
      await tx.update(documents).set({ actif: false }).where(and(eq(documents.utilisateurId, u.id), eq(documents.type, type)));
    } else {
      await tx
        .update(documents)
        .set({ actif: false })
        .where(and(eq(documents.utilisateurId, u.id), eq(documents.type, type), eq(documents.statut, 'Rejeté')));
    }
    const [cree] = await tx
      .insert(documents)
      .values({ utilisateurId: u.id, type, nom: nomPropre(fichier.name), mime, taille: contenu.length, contenu, statut: type === 'justificatif' ? 'En attente' : null })
      .returning({ id: documents.id, nom: documents.nom, creeLe: documents.creeLe });
    return cree;
  });

  const document = { id: doc.id, nom: doc.nom, date: dateFr(doc.creeLe), url: `/api/fichiers/${doc.id}` };
  if (type !== 'justificatif') return { document };
  const verification = await recalculerVerification(db, u);
  await notifierAdmin(db, { titre: 'Nouveau document à vérifier', description: `${u.nom} a transmis « ${doc.nom} ».`, icone: 'FileText', cible: 'verifications' });
  return { document, verification };
}

/**
 * Fichier demandé par le compte connecté, s’il y a droit. Renvoie { document } (avec contenu) ou { erreur, status }.
 * Droits : propriétaire, admin, entreprise qui a reçu une candidature avec ce document.
 */
export async function lireFichier(db, u, id) {
  const [doc] = await db.select().from(documents).where(eq(documents.id, id)).limit(1);
  const introuvable = { erreur: 'Document introuvable.', status: 404 };
  if (!doc?.contenu) return introuvable;
  if (doc.utilisateurId === u.id || u.profil === 'admin') return { document: doc };
  // Photo de profil active : visible de tout compte connecté (listes, fiches, candidatures).
  if (doc.type === 'photo' && doc.actif) return { document: doc };
  // Entreprise : seulement avec la formule Entreprise (coordonnées et CV des candidats).
  if (u.profil === 'entreprise' && (await entrepriseAbonnee(db, u.id))) {
    const [lien] = await db
      .select({ id: candidatures.id })
      .from(candidatures)
      .innerJoin(offres, eq(candidatures.offreId, offres.id))
      .where(and(eq(offres.entrepriseId, u.id), sql`${candidatures.candidat} -> 'documents' @> ${JSON.stringify([{ fichierId: id }])}::jsonb`))
      .limit(1);
    if (lien) return { document: doc };
  }
  return introuvable;
}

/** CV actif à joindre à une candidature : [{ nom, fichierId? }] (sans fichierId pour un CV de test). */
export async function documentsCandidature(db, u) {
  const doc = await cvActif(db, u.id);
  if (!doc) return [];
  return [doc.aContenu ? { nom: doc.nom, fichierId: doc.id } : { nom: doc.nom }];
}

/* ---------- Vérification des documents (admin) ---------- */

export const STATUTS_DOCUMENT = ['En attente', 'En cours', 'Validé', 'Rejeté'];
const EN_ATTENTE = ['En attente', 'En cours'];

/** Vérification d’identité du compte, d’après ses justificatifs actifs ; enregistrée dans son profil. */
async function recalculerVerification(db, u) {
  const docs = await db
    .select({ statut: documents.statut })
    .from(documents)
    .where(and(eq(documents.utilisateurId, u.id), eq(documents.type, 'justificatif'), eq(documents.actif, true)));
  const statuts = docs.map((d) => d.statut);
  const verification = statuts.some((s) => EN_ATTENTE.includes(s))
    ? 'en-cours'
    : statuts.includes('Rejeté')
      ? 'a-transmettre'
      : statuts.includes('Validé')
        ? 'verifie'
        : 'a-transmettre';
  await db
    .insert(profils)
    .values({ utilisateurId: u.id, donnees: profilParDefaut(u), verification })
    .onConflictDoUpdate({ target: profils.utilisateurId, set: { verification, misAJourLe: new Date() } });
  return verification;
}

/** Ligne de l’écran « Vérification des documents » (forme du prototype). */
function ligneDocument(doc, proprietaire, profil) {
  if (doc.ordre !== null) return { ...doc.donnees, id: doc.id, fichier: doc.nom, statut: doc.statut };
  const p = profil ?? (proprietaire ? profilParDefaut(proprietaire) : {});
  return {
    id: doc.id,
    nom: proprietaire?.nom ?? 'Compte supprimé',
    metier: p.profession || p.metier || '',
    ville: p.ville || p.localisation || '',
    document: 'Pièce d’identité ou diplôme',
    fichier: doc.nom,
    date: dateFr(doc.creeLe),
    statut: doc.statut,
    taille: tailleFr(doc.taille),
    url: urlFichier(doc),
    mime: doc.mime,
    dossier: `LIG-${new Date(doc.creeLe).getUTCFullYear()}-${String(doc.numero).padStart(4, '0')}`,
  };
}

/** Justificatifs à vérifier (les plus récents d’abord, puis les données de test dans leur ordre). */
export async function listerDocumentsAdmin(db) {
  const lignes = await db
    .select({ doc: COLONNES_DOCUMENT, u: utilisateurs, profil: profils.donnees })
    .from(documents)
    .leftJoin(utilisateurs, eq(documents.utilisateurId, utilisateurs.id))
    .leftJoin(profils, eq(documents.utilisateurId, profils.utilisateurId))
    .where(eq(documents.type, 'justificatif'))
    .orderBy(sql`coalesce(${documents.ordre}, 0) asc`, desc(documents.creeLe));
  return lignes.map(({ doc, u, profil }) => ligneDocument(doc, u, profil));
}

/** Décision de l’admin. Le compte est prévenu par la messagerie. Renvoie { ligne } ou { erreur, status }. */
export async function modifierDocumentAdmin(db, id, { statut } = {}) {
  if (!STATUTS_DOCUMENT.includes(statut)) return { erreur: 'Statut inconnu.', status: 400 };
  const [avant] = await db.select({ statut: documents.statut, type: documents.type }).from(documents).where(eq(documents.id, id)).limit(1);
  if (!avant || avant.type !== 'justificatif') return { erreur: 'Document introuvable.', status: 404 };
  await db
    .update(documents)
    .set({ statut, decideLe: ['Validé', 'Rejeté'].includes(statut) ? new Date() : null })
    .where(eq(documents.id, id));
  const [{ doc, u, profil }] = await db
    .select({ doc: COLONNES_DOCUMENT, u: utilisateurs, profil: profils.donnees })
    .from(documents)
    .leftJoin(utilisateurs, eq(documents.utilisateurId, utilisateurs.id))
    .leftJoin(profils, eq(documents.utilisateurId, profils.utilisateurId))
    .where(eq(documents.id, id));

  if (u && statut !== avant.statut) {
    const verification = await recalculerVerification(db, u);
    if (statut === 'Rejeté') {
      await messageAuProfil(
        db,
        u,
        `Bonjour ${u.nom.split(' ')[0]}, votre document « ${doc.nom} » n’a pas pu être validé : il doit être lisible, complet et à votre nom. Vous pouvez en transmettre un nouveau depuis « Mon profil ».`,
      );
    } else if (statut === 'Validé' && verification === 'verifie') {
      await messageAuProfil(db, u, `Bonne nouvelle, ${u.nom.split(' ')[0]} : vos documents ont été vérifiés. Votre profil affiche maintenant le badge « Profil vérifié ».`);
    }
  }
  return { ligne: ligneDocument(doc, u, profil) };
}

/* ---------- Données de test ---------- */

/** Profils des personnages et documents de test (lib/fixtures/profils.mjs), s’ils n’existent pas encore. */
export async function amorcerProfils(db, { profils: lignesProfils, documents: lignesDocuments }) {
  const comptes = await db.select({ id: utilisateurs.id, email: utilisateurs.email }).from(utilisateurs);
  const idParEmail = new Map(comptes.map((c) => [c.email, c.id]));
  let nProfils = 0;
  for (const { utilisateurEmail, ...p } of lignesProfils) {
    const utilisateurId = idParEmail.get(utilisateurEmail);
    if (!utilisateurId) continue;
    const r = await db.insert(profils).values({ ...p, utilisateurId }).onConflictDoNothing().returning({ id: profils.utilisateurId });
    nProfils += r.length;
  }
  const [{ n }] = await db.select({ n: sql`count(*)::int` }).from(documents).where(sql`${documents.ordre} is not null`);
  if (n > 0) return { profils: nProfils, documents: 0 };
  for (const { utilisateurEmail, ...d } of lignesDocuments) {
    await db.insert(documents).values({ ...d, utilisateurId: utilisateurEmail ? idParEmail.get(utilisateurEmail) ?? null : null });
  }
  return { profils: nProfils, documents: lignesDocuments.length };
}

/** Supprime les documents de test (les profils des comptes de test partent avec les comptes). */
export async function supprimerProfilsTest(db) {
  await db.delete(documents).where(sql`${documents.ordre} is not null`);
}

/** Photo de profil du compte : { photo: '/api/fichiers/…' } (photo envoyée par le compte) ou { photo: null } (retirer). */
export async function changerPhoto(db, u, photo) {
  if (!PROFILS_AVEC_PHOTO.includes(u.profil)) return { erreur: 'Action non autorisée pour ce compte.', status: 403 };
  let adresse = null;
  if (photo !== null) {
    const id = LOGO.exec(String(photo ?? ''))?.[1];
    const [doc] = id
      ? await db.select({ id: documents.id }).from(documents).where(and(eq(documents.id, id), eq(documents.utilisateurId, u.id), eq(documents.type, 'photo'), eq(documents.actif, true))).limit(1)
      : [];
    if (!doc) return { erreur: 'Photo introuvable. Choisissez-la à nouveau.', status: 400 };
    adresse = `/api/fichiers/${doc.id}`;
  }
  const details = { ...(u.details ?? {}) };
  if (adresse) details.photo = adresse;
  else delete details.photo;
  await db.update(utilisateurs).set({ details, misAJourLe: new Date() }).where(eq(utilisateurs.id, u.id));
  const [ligne] = await db.select().from(profils).where(eq(profils.utilisateurId, u.id)).limit(1);
  if (ligne) await db.update(profils).set({ donnees: { ...ligne.donnees, photo: adresse }, misAJourLe: new Date() }).where(eq(profils.utilisateurId, u.id));
  // Les candidatures gardent le profil du moment, mais la photo suit celle du compte.
  if (u.profil === 'chercheur') {
    const candidat = adresse ? sql`${candidatures.candidat} || ${JSON.stringify({ photo: adresse })}::jsonb` : sql`${candidatures.candidat} - 'photo'`;
    await db.update(candidatures).set({ candidat }).where(eq(candidatures.candidatId, u.id));
  }
  return { photo: adresse };
}
