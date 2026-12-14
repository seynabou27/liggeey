import { useId } from 'react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, CheckCircle2, ChevronRight, Minus, TrendingDown, TrendingUp } from 'lucide-react';
import { BarreProgression } from './Progression';
import { Carte } from './Carte';

/* =====================================================================
   TABLEAU DE BORD (décembre 2026)
   Briques des tableaux de bord de tous les espaces, plus sobres que les anciennes cartes de chiffres :
   - ResumeAccueil : la date et une phrase qui dit où en est la personne, calculée sur ses données ;
   - BandeauChiffres : les chiffres clés dans un seul bloc, séparés par des filets (2 colonnes sur mobile) ;
   - GrilleAccueil : colonne principale et colonne de côté ; sur mobile, « À faire » passe avant le reste ;
   - ListeTaches : les actions à faire, en tête de la colonne de côté ;
   - ListeActivite : lignes compactes (candidatures, demandes, séances…) à la place des tableaux ;
   - BarreRepartition : une barre empilée et sa légende (statuts, profils) ;
   - LienCarte : « Tout voir » en lien discret dans l’en-tête d’une carte ;
   - CarteTendance, MiniCourbe, variationPct : chiffre clé teinté de la couleur de sa série, avec sa variation
     et sa courbe des derniers mois (tableau de bord de l’admin).
   Pas d’effet décoratif : seuls le survol et le focus réagissent.
   ===================================================================== */

/** Date du jour et phrase de situation. actions : boutons à droite (un seul de préférence). */
export function ResumeAccueil({ date, phrase, actions }) {
  return (
    <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between" aria-label="Votre situation">
      <div className="min-w-0">
        {date && <p className="text-sm text-discret">{date}</p>}
        {phrase && <p className="mt-1 max-w-3xl text-[17px] leading-relaxed text-principal">{phrase}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </section>
  );
}

const COULEUR_TENDANCE = { hausse: 'text-statut-succes', baisse: 'text-statut-danger', aucune: 'text-discret' };

/**
 * Chiffres clés dans un seul bloc.
 * elements : [{ libelle, valeur, detail?, tendance?: hausse | baisse | aucune, progression?: 0–100, onClick? }]
 */
export function BandeauChiffres({ elements, label = 'Chiffres clés' }) {
  const n = elements.length;
  const colonnes = n >= 4 ? 'xl:grid-cols-4' : n === 3 ? 'xl:grid-cols-3' : 'xl:grid-cols-2';
  return (
    <section aria-label={label} className="overflow-hidden rounded-lg border border-base bg-surface">
      <ul className={`grid grid-cols-2 ${colonnes}`}>
        {elements.map((e, i) => {
          const Tendance = e.tendance === 'hausse' ? TrendingUp : e.tendance === 'baisse' ? TrendingDown : null;
          // Filets : vertical entre les colonnes, horizontal entre les rangées (2 colonnes sous 1 280 px).
          const filets = [
            i % 2 === 1 ? 'border-l border-base' : '',
            i >= 2 ? 'border-t border-base xl:border-t-0' : '',
            i % 2 === 0 && i > 0 ? 'xl:border-l' : '',
          ].join(' ');
          const contenu = (
            <>
              <span className="flex items-center justify-between gap-2">
                <span className="text-sm text-secondaire">{e.libelle}</span>
                {e.onClick && <ChevronRight size={16} className="shrink-0 text-discret opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" aria-hidden="true" />}
              </span>
              <span className="mt-2 block text-[26px] font-semibold leading-none tracking-tight text-principal tabular-nums sm:text-[28px]">{e.valeur}</span>
              {e.progression !== undefined && (
                <span className="mt-3 block">
                  <BarreProgression valeur={e.progression} label={`${e.libelle} : ${Math.round(e.progression)} %`} />
                </span>
              )}
              {e.detail && (
                <span className={`mt-2 items-start gap-1 text-xs leading-snug ${e.tendance && e.tendance !== 'aucune' ? 'flex' : 'hidden sm:flex'} ${COULEUR_TENDANCE[e.tendance] || COULEUR_TENDANCE.aucune}`}>
                  {Tendance && <Tendance size={13} className="mt-px shrink-0" aria-hidden="true" />}
                  {e.detail}
                </span>
              )}
            </>
          );
          return (
            <li key={e.libelle} className={`min-w-0 ${filets}`}>
              {e.onClick ? (
                <button type="button" onClick={e.onClick} className="group flex h-full w-full flex-col p-4 text-left transition-colors hover:bg-doux focus-visible:bg-doux sm:p-5">
                  {contenu}
                </button>
              ) : (
                <div className="flex h-full flex-col p-4 sm:p-5">{contenu}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/**
 * Mise en page d’un tableau de bord : colonne principale (2/3) et colonne de côté (1/3) sur ordinateur.
 * Sur mobile, l’ordre est : taches, principal, cote (les actions à faire passent avant les listes).
 */
export function GrilleAccueil({ taches, principal, cote }) {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3 xl:grid-rows-[auto_1fr]">
      {taches && <div className="space-y-4 xl:col-start-3 xl:row-start-1">{taches}</div>}
      <div className="min-w-0 space-y-4 xl:col-span-2 xl:col-start-1 xl:row-span-2 xl:row-start-1">{principal}</div>
      {cote && <div className={`space-y-4 xl:col-start-3 ${taches ? 'xl:row-start-2' : 'xl:row-span-2 xl:row-start-1'}`}>{cote}</div>}
    </div>
  );
}

/**
 * Actions à faire. elements : [{ label, icone?, urgent?, onClick }].
 * Sans action : un message court qui rassure, au lieu d’un bloc vide.
 */
export function ListeTaches({ elements = [], titre = 'À faire', vide = 'Rien d’urgent pour le moment. Vous êtes à jour.' }) {
  const n = elements.length;
  return (
    <Carte
      titre={titre}
      actions={n > 0 ? <span className="rounded bg-marque-doux px-2 py-0.5 text-xs font-semibold text-marque-fort">{n}</span> : null}
      flush
    >
      {n === 0 ? (
        <p className="flex items-center gap-2 px-6 pb-5 pt-1 text-sm text-secondaire">
          <CheckCircle2 size={16} className="shrink-0 text-statut-succes" aria-hidden="true" />
          {vide}
        </p>
      ) : (
        <ul className="px-3 pb-3">
          {elements.map((t) => {
            const Icone = t.icone;
            return (
              <li key={t.label}>
                <button type="button" onClick={t.onClick} className="group flex min-h-[48px] w-full items-center gap-3 rounded-md px-3 py-2 text-left transition-colors hover:bg-doux">
                  <span className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${t.urgent ? 'bg-statut-danger-doux text-statut-danger' : 'bg-doux text-secondaire'}`} aria-hidden="true">
                    {Icone ? <Icone size={15} strokeWidth={1.75} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}
                  </span>
                  <span className="min-w-0 flex-1 text-sm leading-snug text-principal">{t.label}</span>
                  <ChevronRight size={16} className="shrink-0 text-discret transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Carte>
  );
}

/**
 * Lignes compactes d’activité, cliquables si onElement est fourni.
 * elements : [{ id, visuel, titre, sousTitre?, meta?, badge? }]
 * Sur mobile, le badge et la méta passent sous le titre.
 */
export function ListeActivite({ elements, onElement, vide = 'Rien à afficher pour l’instant.', label }) {
  if (!elements.length) return <p className="px-6 pb-6 pt-1 text-sm text-secondaire">{vide}</p>;
  return (
    <ul className="divide-y divide-base px-3 pb-3" aria-label={label}>
      {elements.map((e) => {
        const corps = (
          <>
            {e.visuel}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium text-principal">{e.titre}</span>
              {e.sousTitre && <span className="block truncate text-[13px] text-secondaire">{e.sousTitre}</span>}
              {(e.badge || e.meta) && (
                <span className="mt-1.5 flex flex-wrap items-center gap-2 sm:hidden">
                  {e.badge}
                  {e.meta && <span className="text-xs text-discret">{e.meta}</span>}
                </span>
              )}
            </span>
            {e.meta && <span className="hidden shrink-0 text-[13px] text-discret sm:block">{e.meta}</span>}
            {e.badge && <span className="hidden w-[168px] shrink-0 justify-end sm:flex">{e.badge}</span>}
          </>
        );
        return (
          <li key={e.id}>
            {onElement ? (
              <button type="button" onClick={() => onElement(e)} className="flex min-h-[60px] w-full items-center gap-3 rounded-md px-3 py-3 text-left transition-colors hover:bg-doux">
                {corps}
              </button>
            ) : (
              <div className="flex min-h-[60px] items-center gap-3 px-3 py-3">{corps}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

const FONDS_SEGMENT = {
  marque: 'bg-marque',
  succes: 'bg-statut-succes',
  alerte: 'bg-statut-alerte',
  danger: 'bg-statut-danger',
  info: 'bg-statut-info',
  neutre: 'bg-neutre-400',
  sombre: 'bg-sombre-doux',
};

/**
 * Barre empilée et légende. segments : [{ libelle, valeur, ton?, couleur? }] (valeur : nombre ;
 * couleur : une valeur CSS tirée des tokens, à la place du ton, pour suivre un graphique voisin).
 * format : (valeur) => texte de la légende (par défaut, le nombre).
 */
export function BarreRepartition({ segments, label, format = (v) => v.toLocaleString('fr-FR') }) {
  const total = segments.reduce((t, s) => t + s.valeur, 0);
  if (!total) return null;
  return (
    <div>
      <div className="flex h-2.5 w-full gap-0.5 overflow-hidden rounded-full" role="img" aria-label={label || segments.map((s) => `${s.libelle} : ${format(s.valeur)}`).join(', ')}>
        {segments.filter((s) => s.valeur > 0).map((s) => (
          <span key={s.libelle} className={`h-full first:rounded-l-full last:rounded-r-full ${s.couleur ? '' : FONDS_SEGMENT[s.ton] || FONDS_SEGMENT.neutre}`} style={{ width: `${(s.valeur / total) * 100}%`, background: s.couleur }} />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-[13px]">
        {segments.map((s) => (
          <li key={s.libelle} className="flex items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${s.couleur ? '' : FONDS_SEGMENT[s.ton] || FONDS_SEGMENT.neutre}`} style={{ background: s.couleur }} aria-hidden="true" />
            <span className="text-secondaire">{s.libelle}</span>
            <span className="font-semibold text-principal tabular-nums">{format(s.valeur)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Lien discret d’en-tête de carte (« Tout voir »), zone cliquable de 44 px. */
export function LienCarte({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className="group -my-2 inline-flex min-h-[44px] items-center gap-1 rounded text-sm font-medium text-marque hover:text-principal">
      {children}
      <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
    </button>
  );
}

/* ---------- Chiffres clés avec tendance (tableau de bord de l’admin) ---------- */

/** Couleur d’une série de graphique (tokens « graphique » de lib/tokens/couleurs.mjs). */
export const couleurSerie = (serie, alpha) => (alpha === undefined ? `rgb(var(--graphique-${serie}))` : `rgb(var(--graphique-${serie}) / ${alpha})`);

/**
 * Variation entre deux périodes, prête pour CarteTendance.
 * Sur une petite base (moins de `seuil`), un pourcentage trompe (« +800 % » pour 1 → 9) : on affiche l’écart en nombre.
 * Un écart de moins de 3 % est dit stable (pastille neutre). Renvoie null quand il n’y a rien à comparer.
 */
export function variationPct(actuel, precedent, { seuil = 20, format = (v) => v.toLocaleString('fr-FR') } = {}) {
  if (!precedent && !actuel) return null;
  const ecart = actuel - precedent;
  const sens = ecart > 0 ? 'hausse' : ecart < 0 ? 'baisse' : 'stable';
  const signe = ecart > 0 ? '+' : ecart < 0 ? '−' : '';
  if (!precedent || precedent < seuil) return { sens, texte: `${signe}${format(Math.abs(ecart))}` };
  const pct = Math.round((Math.abs(ecart) * 100) / precedent);
  // Moins de 3 % d’écart : stable (pastille neutre), le chiffre reste affiché.
  return { sens: pct < 3 ? 'stable' : sens, texte: pct === 0 ? '0 %' : `${signe}${pct} %` };
}

/**
 * Courbe miniature d’une série (sans axe) : un trait de 2 px, un fond qui s’efface, le dernier point marqué.
 * valeurs : nombres, du plus ancien au plus récent.
 */
export function MiniCourbe({ valeurs, serie = 'orange', largeur = 112, hauteur = 44, label }) {
  const id = useId().replace(/:/g, '');
  if (!valeurs?.length) return null;
  const max = Math.max(...valeurs);
  const min = Math.min(...valeurs, 0);
  const marge = 4;
  const x = (i) => (valeurs.length === 1 ? largeur / 2 : marge + (i * (largeur - 2 * marge)) / (valeurs.length - 1));
  const y = (v) => (max === min ? hauteur - marge : hauteur - marge - ((v - min) * (hauteur - 2 * marge)) / (max - min));
  const points = valeurs.map((v, i) => [x(i), y(v)]);
  // Courbe lissée (Catmull-Rom vers Bézier), sans dépasser les points : lecture d’une tendance, pas d’une valeur.
  let trace = `M${points[0][0]},${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [p0, p1, p2, p3] = [points[i - 1] || points[i], points[i], points[i + 1], points[i + 2] || points[i + 1]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, Math.min(hauteur - marge, Math.max(marge, p1[1] + (p2[1] - p0[1]) / 6))];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, Math.min(hauteur - marge, Math.max(marge, p2[1] - (p3[1] - p1[1]) / 6))];
    trace += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  const dernier = points[points.length - 1];
  const aire = `${trace} L${dernier[0]},${hauteur} L${points[0][0]},${hauteur} Z`;
  return (
    <svg width={largeur} height={hauteur} viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label={label} className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={`mc-${id}`} x1="0" y1="0" x2="0" y2="1">
          {/* stop-color en style : un attribut SVG ne lit pas les variables CSS. */}
          <stop offset="0%" style={{ stopColor: couleurSerie(serie), stopOpacity: 0.28 }} />
          <stop offset="100%" style={{ stopColor: couleurSerie(serie), stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <path d={aire} fill={`url(#mc-${id})`} />
      <path d={trace} fill="none" stroke={couleurSerie(serie)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={dernier[0]} cy={dernier[1]} r="3.5" fill={couleurSerie(serie)} stroke="rgb(var(--fond-surface))" strokeWidth="2" />
    </svg>
  );
}

const PASTILLE_VARIATION = {
  hausse: { classe: 'bg-statut-succes-doux text-statut-succes', Icone: ArrowUpRight },
  baisse: { classe: 'bg-statut-danger-doux text-statut-danger', Icone: ArrowDownRight },
  stable: { classe: 'bg-doux-fort text-secondaire', Icone: Minus },
};

/** Pastille de variation (voir variationPct) : flèche et texte, verte, rouge ou neutre. comparaison : lu par les lecteurs d’écran. */
export function PastilleVariation({ variation, comparaison }) {
  if (!variation) return null;
  const pastille = PASTILLE_VARIATION[variation.sens] || PASTILLE_VARIATION.stable;
  return (
    <span className={`inline-flex shrink-0 items-center gap-0.5 rounded px-1.5 py-0.5 text-xs font-semibold tabular-nums ${pastille.classe}`} title={comparaison}>
      <pastille.Icone size={13} aria-hidden="true" />
      {variation.texte}
      {comparaison && <span className="sr-only"> {comparaison}</span>}
    </span>
  );
}

/**
 * Chiffre clé teinté de la couleur de sa série, comme les graphiques voisins.
 * Disposition : libellé et variation en haut ; valeur (et son unité en petit) à gauche de la courbe ; détail en bas.
 * - serie : orange | bleu | sarcelle | violet (la même couleur que la série dans les graphiques)
 * - unite : texte court après la valeur (« FCFA »)
 * - variation : { sens: hausse | baisse | stable, texte } (voir variationPct), comparaison : texte lu avec la variation
 * - courbe : valeurs des derniers mois ; labelCourbe : sa description pour les lecteurs d’écran
 * - onClick : rend la carte cliquable (ouvre la liste correspondante)
 */
export function CarteTendance({ libelle, valeur, unite, detail, serie = 'orange', variation, comparaison, courbe, labelCourbe, onClick }) {
  const Balise = onClick ? 'button' : 'div';
  return (
    <Balise
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`group flex h-full min-w-0 flex-col rounded-lg border px-5 pb-4 pt-5 text-left ${onClick ? 'transition-shadow hover:shadow-[0_8px_20px_rgb(var(--neutre-800)/0.08)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus' : ''}`}
      style={{ background: couleurSerie(serie, 0.07), borderColor: couleurSerie(serie, 0.3) }}
    >
      <span className="flex items-start justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-medium text-secondaire">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: couleurSerie(serie) }} aria-hidden="true" />
          <span className="truncate">{libelle}</span>
        </span>
        <PastilleVariation variation={variation} comparaison={comparaison} />
      </span>
      <span className="mt-3 flex items-end justify-between gap-3">
        <span className="min-w-0 whitespace-nowrap leading-none">
          <span className="text-[26px] font-semibold tracking-tight text-principal tabular-nums">{valeur}</span>
          {unite && <span className="ml-1 text-sm font-medium text-secondaire">{unite}</span>}
        </span>
        {courbe && <MiniCourbe valeurs={courbe} serie={serie} label={labelCourbe} largeur={84} hauteur={36} />}
      </span>
      {detail && <span className="mt-3 block text-xs leading-snug text-secondaire">{detail}</span>}
    </Balise>
  );
}

/**
 * Légende d’un graphique à plusieurs séries : pastille, nom et total de la période (texte en couleur de texte).
 * Avec onBasculer(cle), chaque série devient un bouton qui la masque ou l’affiche (masquees : clés masquées).
 */
export function LegendeSeries({ series, masquees = [], onBasculer }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-2">
      {series.map((s) => {
        const masquee = masquees.includes(s.cle);
        const contenu = (
          <>
            <span className="flex items-center gap-2 text-[13px] text-secondaire">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full border-2 transition-colors"
                style={{ borderColor: couleurSerie(s.serie), background: masquee ? 'transparent' : couleurSerie(s.serie) }}
                aria-hidden="true"
              />
              {s.libelle}
            </span>
            {s.valeur !== undefined && <span className="mt-1 block text-xl font-semibold leading-tight text-principal tabular-nums">{s.valeur}</span>}
          </>
        );
        return (
          <li key={s.cle || s.libelle} className="min-w-0">
            {onBasculer ? (
              <button
                type="button"
                aria-pressed={!masquee}
                onClick={() => onBasculer(s.cle)}
                title={masquee ? `Afficher : ${s.libelle}` : `Masquer : ${s.libelle}`}
                className={`min-h-[44px] rounded-md px-3 py-2 text-left transition-[background-color,opacity] hover:bg-doux focus-visible:outline focus-visible:outline-2 focus-visible:outline-focus ${masquee ? 'opacity-50' : ''}`}
              >
                {contenu}
              </button>
            ) : (
              <span className="block pr-5">{contenu}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
