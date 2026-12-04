/* Comptes de l’équipe LIGGEEY (profil admin) : liste et ajout depuis les Paramètres de l’admin.
   Les admins ne passent pas par l’inscription : un admin connecté crée le compte d’un autre admin
   (ou `npm run db:admin`, pour le premier compte). */

import { asc, eq } from 'drizzle-orm';
import { utilisateurs } from './schema.mjs';
import { creerUtilisateur, ErreurDoublon } from './comptes.mjs';
import { dateFr, telephoneAffiche } from './annuaire.mjs';
import { motDePasseValide, normaliserEmail, normaliserTelephone } from '../comptes.mjs';

/** Plus long que pour les autres comptes : un admin voit toutes les données. */
export const MOT_DE_PASSE_ADMIN_MIN = 12;

const ligne = (u) => ({
  id: u.id,
  nom: u.nom,
  email: u.email ?? '—',
  telephone: telephoneAffiche(u.telephone),
  depuis: dateFr(u.creeLe),
  statut: u.statut,
});

export async function listerAdmins(db) {
  const lignes = await db.select().from(utilisateurs).where(eq(utilisateurs.profil, 'admin')).orderBy(asc(utilisateurs.creeLe));
  return lignes.map(ligne);
}

/** → { admin } ou { erreur, erreurs: { champ: message }, status } */
export async function creerAdmin(db, corps) {
  const nom = typeof corps?.nom === 'string' ? corps.nom.trim().slice(0, 120) : '';
  const email = normaliserEmail(typeof corps?.email === 'string' ? corps.email.slice(0, 200) : '');
  const telephone = normaliserTelephone(corps?.telephone);
  const motDePasse = typeof corps?.motDePasse === 'string' ? corps.motDePasse : '';

  const erreurs = {};
  if (nom.length < 3) erreurs.nom = 'Indiquez le prénom et le nom.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) erreurs.email = 'Adresse e-mail invalide.';
  if (!telephone) erreurs.telephone = 'Numéro sénégalais attendu, par exemple 77 000 00 00.';
  if (motDePasse.length < MOT_DE_PASSE_ADMIN_MIN || !motDePasseValide(motDePasse)) {
    erreurs.motDePasse = `${MOT_DE_PASSE_ADMIN_MIN} caractères minimum, dont un chiffre.`;
  }
  if (Object.keys(erreurs).length > 0) return { erreur: 'Complétez les champs signalés.', erreurs, status: 400 };

  try {
    const u = await creerUtilisateur(db, {
      profil: 'admin',
      statut: 'actif',
      nom,
      email,
      telephone,
      dateNaissance: null,
      details: {},
      motDePasse,
      tuteur: null,
    });
    return { admin: ligne(u) };
  } catch (e) {
    if (e instanceof ErreurDoublon) return { erreur: e.message, erreurs: { [e.champ]: e.message }, status: 409 };
    throw e;
  }
}
