import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { lireFichier } from '@/lib/serveur/profils.mjs';

const A_TELECHARGER = ['application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

/**
 * Fichier : GET /api/fichiers/{id}[?telecharger=1]
 * Servi au propriétaire, à l’admin, et à l’entreprise qui a reçu une candidature avec ce CV. Jamais mis en cache.
 * Les documents Word sont toujours téléchargés ; les PDF et les images s’affichent, sauf avec ?telecharger=1.
 */
export const GET = route('fichiers', ['chercheur', 'prestataire', 'entreprise', 'jeune', 'mentor', 'admin'], async ({ db, utilisateur, id, requete }) => {
  const r = await lireFichier(db, utilisateur, id);
  if (r.erreur) return reponse({ ok: false, erreur: r.erreur }, r.status);
  const { document: d } = r;
  const telecharger = A_TELECHARGER.includes(d.mime) || new URL(requete.url).searchParams.get('telecharger') === '1';
  const nomAscii = d.nom.normalize('NFD').replace(/[^\x20-\x7e]/g, '').replace(/["\\]/g, '') || 'document';
  return new Response(d.contenu, {
    headers: {
      'Content-Type': d.mime,
      'Content-Length': String(d.contenu.length),
      'Content-Disposition': `${telecharger ? 'attachment' : 'inline'}; filename="${nomAscii}"; filename*=UTF-8''${encodeURIComponent(d.nom)}`,
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': 'private, no-store',
    },
  });
});
