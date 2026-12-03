import { route } from '@/lib/serveur/route';
import { reponse } from '@/lib/serveur/http';
import { donneesAbonnementsAdmin } from '@/lib/serveur/abonnements.mjs';

/** Écran « Abonnements » (admin) : GET → { ok, abonnes, transactions, formules } */
export const GET = route('admin/abonnements', ['admin'], async ({ db }) => reponse({ ok: true, ...(await donneesAbonnementsAdmin(db)) }));
