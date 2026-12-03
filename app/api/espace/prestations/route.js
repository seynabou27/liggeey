import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { donneesPrestataire } from '@/lib/serveur/prestations.mjs';

/** Services, missions et avis du prestataire connecté : GET /api/espace/prestations → { ok, services, missions, avis } */
export const GET = route('espace/prestations', ['prestataire'], async ({ db, utilisateur }) => reponse({ ok: true, ...(await donneesPrestataire(db, utilisateur)) }));
