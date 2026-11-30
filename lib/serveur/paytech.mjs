/* Paiements Wave et Orange Money par l’agrégateur PayTech (https://docs.intech.sn/doc_paytech.php).

   - Demande : POST /payment/request-payment (en-têtes API_KEY et API_SECRET), renvoie un jeton et l’adresse
     de la page de paiement. Le numéro est prérempli (pn, nn) et le moyen choisi d’avance (tp), envoi direct (nac=1) :
     la personne valide sur son téléphone.
   - Confirmation : PayTech appelle ipn_url (POST, formulaire) avec type_event « sale_complete » ou « sale_canceled ».
     Authenticité : hmac_compute = HMAC-SHA256(clé secrète, « montant|ref_command|clé API »), montant = final_item_price
     ou item_price. Seule cette vérification est acceptée (les empreintes api_key_sha256 / api_secret_sha256 circulent
     dans chaque notification et ne prouvent rien).
   - Remboursement : POST /payment/refund-payment { ref_command }.

   Variables : PAYTECH_API_KEY, PAYTECH_API_SECRET, PAYTECH_ENV (« test » : 100 à 150 FCFA débités quel que soit
   le montant ; « prod » : compte validé par PayTech). Les clés ne quittent jamais le serveur. */

import { createHmac, timingSafeEqual } from 'node:crypto';

const BASE = 'https://paytech.sn/api';
const DELAI_MS = 15000;

export const paytechConfigure = () => !!(process.env.PAYTECH_API_KEY && process.env.PAYTECH_API_SECRET);
const environnement = () => (process.env.PAYTECH_ENV === 'prod' ? 'prod' : 'test');

const enTetes = (type = 'application/json') => ({
  API_KEY: process.env.PAYTECH_API_KEY,
  API_SECRET: process.env.PAYTECH_API_SECRET,
  'Content-Type': type,
  Accept: 'application/json',
});

async function appeler(chemin, corps, type) {
  const r = await fetch(`${BASE}${chemin}`, {
    method: 'POST',
    headers: enTetes(type),
    body: type === 'application/json' ? JSON.stringify(corps) : new URLSearchParams(corps).toString(),
    signal: AbortSignal.timeout(DELAI_MS),
  });
  return r.json().catch(() => ({}));
}

/**
 * Demande de paiement. → { jeton, redirection } ou { erreur }.
 * moyen : nom PayTech (« Wave », « Orange Money ») ; telephone : 9 chiffres (« 771234567 »).
 */
export async function demanderPaiementPaytech({ ref, montant, libelle, description, moyen, telephone, nomClient, ipnUrl, retourUrl, annulationUrl, donnees }) {
  try {
    const r = await appeler(
      '/payment/request-payment',
      {
        item_name: libelle,
        item_price: montant,
        currency: 'XOF',
        ref_command: ref,
        command_name: description,
        env: environnement(),
        ipn_url: ipnUrl,
        success_url: retourUrl,
        cancel_url: annulationUrl,
        target_payment: moyen,
        custom_field: JSON.stringify(donnees ?? {}),
      },
      'application/json',
    );
    const adresse = r?.redirect_url ?? r?.redirectUrl;
    if (Number(r?.success) !== 1 || !adresse || !r.token) {
      console.error('[paytech] demande refusée', r?.message ?? r);
      return { erreur: 'Le service de paiement ne répond pas pour le moment. Réessayez dans quelques minutes.' };
    }
    const u = new URL(adresse);
    u.searchParams.set('pn', `+221${telephone}`);
    u.searchParams.set('nn', telephone);
    if (nomClient) u.searchParams.set('fn', nomClient);
    u.searchParams.set('tp', moyen);
    u.searchParams.set('nac', '1');
    // Espaces en %20 (« Orange%20Money »), comme dans la documentation PayTech.
    return { jeton: String(r.token), redirection: u.toString().replace(/\+/g, '%20') };
  } catch (e) {
    console.error('[paytech] demande impossible', e);
    return { erreur: 'Le service de paiement ne répond pas pour le moment. Réessayez dans quelques minutes.' };
  }
}

const egal = (a, b) => {
  const x = Buffer.from(String(a ?? ''), 'utf8');
  const y = Buffer.from(String(b ?? ''), 'utf8');
  return x.length === y.length && timingSafeEqual(x, y);
};

/** Notification authentique (hmac_compute) ? champs : objet des champs reçus. */
export function notificationAuthentique(champs) {
  if (!paytechConfigure() || !champs?.hmac_compute || !champs.ref_command) return false;
  const montants = [champs.final_item_price, champs.item_price].filter((v) => v !== undefined && v !== null && v !== '');
  return montants.some((montant) => {
    const attendu = createHmac('sha256', process.env.PAYTECH_API_SECRET).update(`${montant}|${champs.ref_command}|${process.env.PAYTECH_API_KEY}`).digest('hex');
    return egal(attendu, String(champs.hmac_compute).toLowerCase());
  });
}

/** Remboursement d’un paiement PayTech. → {} ou { erreur } */
export async function rembourserPaytech(ref) {
  try {
    const r = await appeler('/payment/refund-payment', { ref_command: ref }, 'application/x-www-form-urlencoded');
    if (Number(r?.success) === 1) return {};
    console.error('[paytech] remboursement refusé', r?.message ?? r);
    return { erreur: 'Remboursement refusé par le service de paiement. Réessayez ou faites-le depuis l’espace PayTech.' };
  } catch (e) {
    console.error('[paytech] remboursement impossible', e);
    return { erreur: 'Le service de paiement ne répond pas pour le moment. Réessayez dans quelques minutes.' };
  }
}
