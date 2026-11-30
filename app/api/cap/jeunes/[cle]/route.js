import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { modifierJeune } from '@/lib/serveur/cap.mjs';

/**
 * Parcours d’un jeune : PATCH /api/cap/jeunes/{cle}, corps { modif }
 * - jeune (le sien) : piste, etape, souhait, gouts, ateliers ;
 * - mentor attribué : etape (suivante), objectifs ;
 * - admin : mentorId (après l’accord parental), parentAccord: « Confirmé ».
 * → { ok, jeune, gouts, ateliers }
 */
export const PATCH = route('cap/jeunes', ['jeune', 'mentor', 'admin'], async ({ db, utilisateur, corps, requete }) => {
  const cle = decodeURIComponent(new URL(requete.url).pathname.split('/').pop());
  if (!/^[a-z0-9-]{1,80}$/i.test(cle)) return reponse({ ok: false, erreur: 'Parcours introuvable.' }, 404);
  return resultat(await modifierJeune(db, utilisateur, cle, corps?.modif ?? {}));
});
