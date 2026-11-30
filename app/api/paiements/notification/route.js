import { NextResponse } from 'next/server';
import { obtenirDb } from '@/lib/serveur/db.mjs';
import { confirmerNotification } from '@/lib/serveur/abonnements.mjs';

/**
 * Notification de paiement de PayTech (ipn_url) : POST, formulaire ou JSON, sans session.
 * Authenticité vérifiée par hmac_compute (lib/serveur/paytech.mjs) ; réponse « OK », ou 403.
 */
export async function POST(requete) {
  try {
    const type = requete.headers.get('content-type') ?? '';
    let champs = {};
    if (type.includes('application/json')) champs = (await requete.json().catch(() => ({}))) ?? {};
    else {
      const f = await requete.formData().catch(() => null);
      if (f) champs = Object.fromEntries([...f.entries()].map(([k, v]) => [k, typeof v === 'string' ? v : '']));
    }
    const db = await obtenirDb();
    const r = await confirmerNotification(db, champs);
    return new NextResponse(r.ok ? 'OK' : 'Forbidden', { status: r.ok ? 200 : 403, headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' } });
  } catch (e) {
    console.error('[paiements/notification]', e);
    return new NextResponse('Erreur', { status: 500 });
  }
}
