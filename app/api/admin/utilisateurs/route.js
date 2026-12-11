import { obtenirDb } from '@/lib/serveur/db.mjs';
import { adminConnecte } from '@/lib/serveur/session';
import { reponse } from '@/lib/serveur/http';
import { listerAnnuaire, listerTout, PROFILS_ANNUAIRE } from '@/lib/serveur/annuaire.mjs';

/**
 * Annuaire de l’admin : GET /api/admin/utilisateurs?profil=chercheur|prestataire|entreprise|mentor
 * ou ?profil=tous (écran « Tous les utilisateurs » : les quatre profils, chaque ligne avec typeCompte).
 * Réponses : 200 { ok, lignes } ; 400 profil inconnu ; 401 réservé à l’admin.
 */
export async function GET(requete) {
  const profil = new URL(requete.url).searchParams.get('profil');
  if (profil !== 'tous' && !PROFILS_ANNUAIRE.includes(profil)) return reponse({ ok: false, erreur: 'Profil inconnu.' }, 400);
  try {
    if (!(await adminConnecte())) return reponse({ ok: false, erreur: 'Réservé à l’équipe LIGGEEY.' }, 401);
    const db = await obtenirDb();
    return reponse({ ok: true, lignes: profil === 'tous' ? await listerTout(db) : await listerAnnuaire(db, profil) });
  } catch (e) {
    console.error('[admin/utilisateurs]', e);
    return reponse({ ok: false, erreur: 'Chargement impossible pour le moment.' }, 500);
  }
}
