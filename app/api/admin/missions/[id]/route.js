import { route, resultat } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { modifierMissionAdmin, supprimerMissionAdmin } from '@/lib/serveur/prestations.mjs';

/**
 * Mission (admin) : PATCH { modif: { statut, statutPaiement? } } (« Annulée », « Terminée »…) → { ok, ligne } ; DELETE → { ok }.
 * Une annulation prévient le prestataire et l’entreprise par la messagerie.
 */
export const PATCH = route('admin/missions', ['admin'], async ({ db, corps, id }) => resultat(await modifierMissionAdmin(db, id, corps?.modif ?? {})));

export const DELETE = route('admin/missions', ['admin'], async ({ db, id }) =>
  (await supprimerMissionAdmin(db, id)) ? reponse({ ok: true }) : reponse({ ok: false, erreur: 'Mission introuvable.' }, 404),
);
