import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { lireRegularisation, choisirRegularisation, envoyerEtape } from '@/lib/serveur/regularisation.mjs';

/**
 * Régularisation du prestataire connecté :
 * - GET → { ok, choix, etapes } ;
 * - PATCH, corps { choix } (« oui » ou « plus-tard ») → { ok, choix, etapes } ;
 * - POST, multipart { etape, valeur?, fichier? } : envoi d’une étape pour vérification → { ok, choix, etapes }.
 */
export const GET = route('espace/regularisation', ['prestataire'], async ({ db, utilisateur }) => reponse({ ok: true, ...(await lireRegularisation(db, utilisateur)) }));

export const PATCH = route('espace/regularisation', ['prestataire'], async ({ db, utilisateur, corps }) => resultat(await choisirRegularisation(db, utilisateur, corps?.choix)));

export const POST = route(
  'espace/regularisation',
  ['prestataire'],
  async ({ db, utilisateur, requete }) => {
    const f = await requete.formData().catch(() => null);
    if (!f) return reponse({ ok: false, erreur: 'Requête invalide.' }, 400);
    return resultat(await envoyerEtape(db, utilisateur, { etape: f.get('etape'), valeur: f.get('valeur'), fichier: f.get('fichier') }));
  },
  { formulaire: true },
);
