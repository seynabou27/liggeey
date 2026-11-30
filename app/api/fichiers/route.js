import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { enregistrerFichier } from '@/lib/serveur/profils.mjs';

/**
 * Envoi d’un fichier : POST /api/fichiers, multipart/form-data { type, fichier }
 * type : « cv » (chercheur), « justificatif » (chercheur : pièce d’identité ou diplôme), « logo » (entreprise).
 * Réponses : 200 { ok, document: { id, nom, date, url }, verification? } ; 400, 413 (trop lourd), 415 (format), 429.
 */
export const POST = route(
  'fichiers',
  ['chercheur', 'prestataire', 'entreprise'],
  async ({ db, utilisateur, requete }) => {
    const formulaire = await requete.formData().catch(() => null);
    if (!formulaire) return reponse({ ok: false, erreur: 'Requête invalide.' }, 400);
    return resultat(await enregistrerFichier(db, utilisateur, String(formulaire.get('type') ?? ''), formulaire.get('fichier')));
  },
  { formulaire: true },
);
