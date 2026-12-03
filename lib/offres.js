import offresDemo from '@/content/offres-demo.json';

/**
 * Offres affichées en vitrine sur l’accueil (8 au maximum).
 *
 * - Si APP_API_URL est défini : on lit l’API d’une application externe, mise en cache 1 h.
 *   Format attendu : [{ id, titre, entreprise, ville, contrat, secteur, experience, niveau, competences }]
 * - Sinon, si NEXT_PUBLIC_DEMO_OFFRES=true : offres d’exemple (entreprises fictives), pour les captures.
 * - Sinon : les offres actives de la base (vérifiées par l’admin). Liste vide si aucune : la vitrine affiche
 *   un message et invite à s’inscrire.
 */
export async function getOffresVitrine() {
  const api = process.env.APP_API_URL;
  if (api) {
    try {
      const reponse = await fetch(`${api}/offres/vitrine`, { next: { revalidate: 3600 } });
      if (!reponse.ok) throw new Error(`HTTP ${reponse.status}`);
      const donnees = await reponse.json();
      return Array.isArray(donnees) ? donnees.slice(0, 8) : [];
    } catch (erreur) {
      console.error('[offres] API indisponible :', erreur);
      return [];
    }
  }
  if (process.env.NEXT_PUBLIC_DEMO_OFFRES === 'true') return offresDemo.slice(0, 8);
  try {
    const { obtenirDb } = await import('@/lib/serveur/db.mjs');
    const { offresVitrine } = await import('@/lib/serveur/offres.mjs');
    return (await offresVitrine(await obtenirDb())).map(formeVitrine);
  } catch (erreur) {
    console.error('[offres] Base indisponible :', erreur);
    return [];
  }
}

const sansAccents = (t) => String(t ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/* Secteur libre de l’offre → identifiant de content/referentiels.js (null si aucun ne correspond). */
const SECTEURS = [
  ['btp', /btp|construction|batiment|electri|plomb|macon|carrel|peint/],
  ['informatique', /informatique|digital|numerique|telecom|it\b|logiciel|reseau/],
  ['finance', /financ|banque|compta|assurance|microfinance/],
  ['commerce', /commerce|vente|distribution|e-commerce/],
  ['restauration', /restaura|hotel|cuisine/],
  ['beaute', /beaute|coiff|esthet/],
  ['artisanat', /artisanat|couture|textile|menuis|ebenist/],
  ['transport', /transport|logisti/],
];
function secteurVitrine(secteur) {
  const s = sansAccents(secteur);
  return SECTEURS.find(([, motif]) => motif.test(s))?.[0] ?? null;
}

/* « 2-5 ans », « Débutant accepté », « 5+ ans » → tranche de content/referentiels.js. */
function experienceVitrine(experience) {
  const e = sansAccents(experience);
  if (!e) return null;
  if (/debutant|sans experience|apprenti/.test(e)) return 'debutant';
  const min = Number(e.match(/\d+/)?.[0]);
  if (Number.isNaN(min)) return null;
  if (min < 1) return 'debutant';
  if (min < 3) return '1-3';
  if (min < 5) return '3-5';
  return '5+';
}

function formeVitrine(o) {
  return {
    id: o.id,
    titre: o.titre,
    entreprise: o.entrepriseNom,
    ville: String(o.localisation ?? '').split(',')[0].trim(),
    contrat: o.contrat,
    secteur: secteurVitrine(o.secteur),
    experience: experienceVitrine(o.experience),
    niveau: null,
    competences: Array.isArray(o.competences) ? o.competences.slice(0, 3) : [],
  };
}
