import { obtenirDb } from '@/lib/serveur/db.mjs';
import { adminConnecte } from '@/lib/serveur/session';
import { reponse, refuserSiAutreOrigine, lireJson } from '@/lib/serveur/http';
import { modifierFiche, supprimerCompte } from '@/lib/serveur/annuaire.mjs';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const INTROUVABLE = reponse.bind(null, { ok: false, erreur: 'Compte introuvable.' }, 404);

/* Contrôles communs : même origine, admin connecté, identifiant valide. Renvoie une réponse d’erreur ou null. */
async function controler(requete, id) {
  const refus = refuserSiAutreOrigine(requete);
  if (refus) return refus;
  if (!(await adminConnecte())) return reponse({ ok: false, erreur: 'Réservé à l’équipe LIGGEEY.' }, 401);
  if (!UUID.test(id)) return INTROUVABLE();
  return null;
}

/**
 * Modifier une fiche : PATCH /api/admin/utilisateurs/{id}, corps { modif: { statut: 'Vérifié', … } }
 * « Suspendu » bloque le compte et le déconnecte ; un autre statut le réactive.
 * Réponses : 200 { ok, ligne } ; 400 modification invalide ; 401 ; 404.
 */
export async function PATCH(requete, { params }) {
  const { id } = await params;
  try {
    const refus = await controler(requete, id);
    if (refus) return refus;
    const corps = await lireJson(requete);
    const db = await obtenirDb();
    const resultat = await modifierFiche(db, id, corps?.modif);
    if (!resultat) return INTROUVABLE();
    if (resultat.erreur) return reponse({ ok: false, erreur: resultat.erreur }, 400);
    return reponse({ ok: true, ligne: resultat });
  } catch (e) {
    console.error('[admin/utilisateurs]', e);
    return reponse({ ok: false, erreur: 'Modification impossible pour le moment.' }, 500);
  }
}

/**
 * Supprimer un compte : DELETE /api/admin/utilisateurs/{id}
 * Envoyer l’en-tête Content-Type: application/json (protection contre les requêtes d’autres sites).
 * Réponses : 200 { ok } ; 401 ; 404.
 */
export async function DELETE(requete, { params }) {
  const { id } = await params;
  try {
    const refus = await controler(requete, id);
    if (refus) return refus;
    const db = await obtenirDb();
    if (!(await supprimerCompte(db, id))) return INTROUVABLE();
    return reponse({ ok: true });
  } catch (e) {
    console.error('[admin/utilisateurs]', e);
    return reponse({ ok: false, erreur: 'Suppression impossible pour le moment.' }, 500);
  }
}
