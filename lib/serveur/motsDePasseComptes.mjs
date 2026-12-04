/* Mots de passe des comptes :
   - changement par la personne connectée (mot de passe actuel demandé) ;
   - réinitialisation par l’admin, quand quelqu’un a oublié le sien et le demande sur WhatsApp ou au bureau :
     un mot de passe provisoire est créé, affiché une seule fois à l’admin, et toutes les sessions du compte
     sont fermées. La personne le change ensuite depuis son espace. */

import { randomInt } from 'node:crypto';
import { and, eq, ne } from 'drizzle-orm';
import { utilisateurs, sessions } from './schema.mjs';
import { chiffrerMotDePasse, verifierMotDePasse } from './motDePasse.mjs';
import { motDePasseValide } from '../comptes.mjs';

/** Règle du nouveau mot de passe : 8 caractères dont un chiffre ; 12 pour un admin. */
function erreurNouveau(profil, nouveau) {
  if (!motDePasseValide(nouveau)) return 'Le mot de passe doit contenir au moins 8 caractères, dont un chiffre.';
  if (profil === 'admin' && nouveau.length < 12) return 'Pour un admin, le mot de passe doit contenir au moins 12 caractères, dont un chiffre.';
  return null;
}

/** Changement par la personne connectée. → { ok } ou { erreur, erreurs, status } */
export async function changerMotDePasse(db, u, { actuel, nouveau } = {}) {
  if (typeof actuel !== 'string' || typeof nouveau !== 'string') return { erreur: 'Requête invalide.', status: 400 };
  if (!(await verifierMotDePasse(actuel.slice(0, 200), u.motDePasseHash))) {
    return { erreur: 'Mot de passe actuel incorrect.', erreurs: { actuel: 'Mot de passe actuel incorrect.' }, status: 422 };
  }
  const erreur = erreurNouveau(u.profil, nouveau);
  if (erreur) return { erreur, erreurs: { nouveau: erreur }, status: 422 };
  await db.update(utilisateurs).set({ motDePasseHash: await chiffrerMotDePasse(nouveau), misAJourLe: new Date() }).where(eq(utilisateurs.id, u.id));
  return { ok: true };
}

/* Mot de passe provisoire facile à dicter : sans 0/O, 1/l/I. */
const LETTRES = 'abcdefghjkmnpqrstuvwxyz';
const CHIFFRES = '23456789';
function motDePasseProvisoire() {
  const l = () => LETTRES[randomInt(LETTRES.length)];
  const c = () => CHIFFRES[randomInt(CHIFFRES.length)];
  return `${l()}${l()}${l()}${l()}-${c()}${c()}${c()}${c()}`;
}

/** Réinitialisation par l’admin (comptes des espaces, pas les admins). → { motDePasse } ou { erreur, status } */
export async function reinitialiserMotDePasse(db, id) {
  const [u] = await db.select({ id: utilisateurs.id, profil: utilisateurs.profil }).from(utilisateurs).where(and(eq(utilisateurs.id, id), ne(utilisateurs.profil, 'admin'))).limit(1);
  if (!u) return { erreur: 'Compte introuvable.', status: 404 };
  const motDePasse = motDePasseProvisoire();
  await db.update(utilisateurs).set({ motDePasseHash: await chiffrerMotDePasse(motDePasse), misAJourLe: new Date() }).where(eq(utilisateurs.id, id));
  await db.delete(sessions).where(eq(sessions.utilisateurId, id));
  return { motDePasse };
}
