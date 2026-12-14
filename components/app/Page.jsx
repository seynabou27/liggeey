'use client';

import { Children, isValidElement, useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

/* =====================================================================
   PAGES DE LA PLATEFORME (décembre 2026)
   Briques communes à tous les écrans autres que le tableau de bord, pour une structure plus calme :
   - IntroEcran : une phrase qui dit à quoi sert l’écran, et l’action principale à droite ;
   - BarreOutils : filtres, recherche et actions sur une seule ligne, sans cadre ;
   - FiltresOnglets : filtres d’une liste en onglets compacts, avec leur compte (l’onglet actif est plein) ;
   - ListeGroupee : les éléments d’une liste en lignes séparées par un filet, dans un seul bloc ;
   - PanneauLateral : détail ou formulaire qui glisse depuis la droite (en bas sur mobile), sans quitter la liste ;
   - ListeDefinitions : « intitulé · valeur » en lignes (aperçu d’une offre, informations d’un profil) ;
   - SectionReglage : titre et explication à gauche, contenu à droite (profils, paramètres) ;
   - useEcranLarge : vrai au-dessus d’une largeur donnée (vue en deux volets).
   Pas d’effet décoratif : seuls le survol, le focus et l’ouverture du panneau bougent.
   ===================================================================== */

/** Phrase d’introduction de l’écran et action principale. */
export function IntroEcran({ texte, actions, children }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 max-w-3xl">
        {texte && <p className="text-[15px] leading-relaxed text-secondaire">{texte}</p>}
        {children}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

/** Filtres (à gauche) et recherche ou actions (à droite) sur une ligne ; empilés sur mobile. */
export function BarreOutils({ gauche, droite, label = 'Filtres', className = '' }) {
  return (
    <section aria-label={label} className={`flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between ${className}`}>
      {gauche && <div className="min-w-0">{gauche}</div>}
      {droite && <div className="flex min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center lg:justify-end">{droite}</div>}
    </section>
  );
}

/**
 * Filtres d’une liste en onglets compacts, l’actif plein. options : [{ id, label, compte? }].
 * Ce sont des boutons à bascule (aria-pressed) : ils filtrent la liste, ils ne changent pas de page.
 */
export function FiltresOnglets({ options, actif, onChange, label = 'Afficher' }) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex gap-1 overflow-x-auto px-1">
      {options.map((o) => {
        const estActif = o.id === actif;
        return (
          <button
            key={o.id}
            type="button"
            aria-pressed={estActif}
            onClick={() => onChange?.(o.id)}
            className={`inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-md px-3 text-sm font-medium transition-colors ${
              estActif ? 'bg-sombre-doux text-sur-sombre' : 'text-secondaire hover:bg-doux hover:text-principal'
            }`}
          >
            {o.label}
            {o.compte !== undefined && (
              <span className={`tabular-nums text-xs ${estActif ? 'text-sur-sombre-secondaire' : 'text-discret'}`}>{o.compte}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}

/**
 * Liste en lignes dans un seul bloc, séparées par un filet. Chaque enfant devient un élément de liste.
 * Les lignes elles-mêmes n’ont ni cadre ni ombre (CarteListe, OfferCard… dans le prototype).
 */
export function ListeGroupee({ children, label, className = '' }) {
  const elements = Children.toArray(children).filter(Boolean);
  return (
    <ul aria-label={label} className={`divide-y divide-base overflow-hidden rounded-lg border border-base bg-surface ${className}`}>
      {elements.map((e, i) => (
        <li key={isValidElement(e) && e.key != null ? e.key : i}>{e}</li>
      ))}
    </ul>
  );
}

/** « intitulé · valeur » en lignes. elements : [{ libelle, valeur, icone? }] ; les valeurs vides sont omises. */
export function ListeDefinitions({ elements, colonnes = 1 }) {
  const visibles = elements.filter((e) => e.valeur !== undefined && e.valeur !== null && e.valeur !== '');
  return (
    <dl className={`grid gap-x-8 ${colonnes === 2 ? 'sm:grid-cols-2' : ''}`}>
      {visibles.map(({ libelle, valeur, icone: Icone }) => (
        <div key={libelle} className="flex items-start justify-between gap-4 border-b border-base py-3 last:border-b-0">
          <dt className="flex shrink-0 items-center gap-2 text-sm text-secondaire">
            {Icone && <Icone size={15} className="text-discret" aria-hidden="true" />}
            {libelle}
          </dt>
          <dd className="min-w-0 text-right text-sm font-medium text-principal">{valeur}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Section de réglage : titre et explication à gauche (1/3), contenu à droite (2/3) ; empilés sur mobile. */
export function SectionReglage({ titre, description, actions, children, id }) {
  return (
    <section id={id} className="grid grid-cols-1 gap-4 border-b border-base py-7 last:border-b-0 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-10">
      <div className="min-w-0">
        <h2 className="text-base font-semibold text-principal">{titre}</h2>
        {description && <p className="mt-1 text-sm leading-relaxed text-secondaire">{description}</p>}
        {actions && <div className="mt-3 flex flex-wrap gap-2">{actions}</div>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
}

/** Vrai au-dessus de la largeur donnée (en px). Faux côté serveur et au premier rendu. */
export function useEcranLarge(min = 1280) {
  const [large, setLarge] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(`(min-width: ${min}px)`);
    const maj = () => setLarge(mq.matches);
    maj();
    mq.addEventListener?.('change', maj);
    return () => mq.removeEventListener?.('change', maj);
  }, [min]);
  return large;
}

const LARGEURS_PANNEAU = { sm: 'md:max-w-md', md: 'md:max-w-xl', lg: 'md:max-w-2xl', xl: 'md:max-w-3xl' };

/**
 * Panneau qui glisse depuis la droite (ordinateur et tablette) ou monte du bas (mobile).
 * - titre, sousTitre : en-tête fixe, avec le bouton Fermer ;
 * - pied : actions fixées en bas (Enregistrer, Annuler…) ;
 * - sansEnTete : le contenu gère son propre en-tête (formulaires existants), labelledBy le nomme ;
 *   sansFermer : le contenu a déjà son bouton Fermer.
 * Échap ferme, le focus va au panneau à l’ouverture et revient au déclencheur à la fermeture.
 */
export function PanneauLateral({ ouvert = true, onFermer, titre, sousTitre, pied, largeur = 'md', sansEnTete = false, sansFermer = false, labelledBy, children }) {
  const idTitre = useId();
  const ref = useRef(null);
  useEffect(() => {
    if (!ouvert) return undefined;
    const avant = typeof document !== 'undefined' ? document.activeElement : null;
    const onKey = (e) => {
      if (e.key === 'Escape') onFermer?.();
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const premier = f[0];
        const dernier = f[f.length - 1];
        if (e.shiftKey && document.activeElement === premier) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    const html = document.documentElement;
    const debordement = html.style.overflow;
    html.style.overflow = 'hidden';
    ref.current?.focus();
    return () => {
      window.removeEventListener('keydown', onKey);
      html.style.overflow = debordement;
      if (avant && typeof avant.focus === 'function') avant.focus();
    };
  }, [ouvert, onFermer]);
  if (!ouvert) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end md:items-stretch" onClick={onFermer}>
      <div className="panneau-voile absolute inset-0 bg-neutre-900/50" aria-hidden="true" />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={sansEnTete ? labelledBy : idTitre}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={`panneau-lateral relative flex max-h-[92vh] w-full flex-col rounded-t-xl bg-surface shadow-xl outline-none md:h-full md:max-h-none md:rounded-none md:border-l md:border-base ${LARGEURS_PANNEAU[largeur] || LARGEURS_PANNEAU.md}`}
      >
        {!sansEnTete && (
          <header className="flex items-start justify-between gap-4 border-b border-base px-5 py-4 md:px-6">
            <div className="min-w-0">
              <h2 id={idTitre} className="text-lg font-semibold leading-snug text-principal">{titre}</h2>
              {sousTitre && <p className="mt-0.5 text-sm text-secondaire">{sousTitre}</p>}
            </div>
            <BoutonFermer onClick={onFermer} />
          </header>
        )}
        <div className="relative min-h-0 flex-1 overflow-y-auto">
          {sansEnTete && !sansFermer && (
            <div className="absolute right-3 top-3 z-10">
              <BoutonFermer onClick={onFermer} />
            </div>
          )}
          {sansEnTete ? children : <div className="px-5 py-5 md:px-6">{children}</div>}
        </div>
        {pied && <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-base px-5 py-3 md:px-6">{pied}</footer>}
      </div>
    </div>
  );
}

function BoutonFermer({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Fermer"
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-secondaire transition-colors hover:bg-doux hover:text-principal"
    >
      <X size={18} aria-hidden="true" />
    </button>
  );
}

/** Ligne d’une liste groupée : visuel, titre, sous-titre, informations, et contenu à droite. Cliquable si onOuvrir. */
export function LigneListe({ visuel, titre, badges, sousTitre, meta, droite, onOuvrir, actif = false, accent = false, children, labelOuvrir }) {
  return (
    <div className={`group relative flex gap-4 px-4 py-4 transition-colors sm:px-5 ${onOuvrir ? 'hover:bg-doux/70' : ''} ${actif ? 'bg-doux' : ''}`}>
      {(actif || accent) && <span className="absolute inset-y-0 left-0 w-[3px] bg-marque" aria-hidden="true" />}
      {visuel}
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {onOuvrir ? (
            <h3 className="text-[15px] font-semibold leading-snug text-principal">
              <button type="button" onClick={onOuvrir} aria-label={labelOuvrir} className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:rounded-md focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-focus group-hover:text-marque">
                {titre}
              </button>
            </h3>
          ) : (
            <h3 className="text-[15px] font-semibold leading-snug text-principal">{titre}</h3>
          )}
          {badges}
        </div>
        {sousTitre && <p className="mt-0.5 text-sm text-secondaire">{sousTitre}</p>}
        {meta && <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5">{meta}</div>}
        {children}
      </div>
      {droite && <div className="relative z-10 flex shrink-0 flex-col items-end justify-center gap-2 sm:flex-row sm:items-center">{droite}</div>}
    </div>
  );
}

/** Groupe de lignes sous un intertitre discret (ex. : « À vérifier », « Publiées »). */
export function GroupeTitre({ titre, compte, actions }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-sm font-semibold text-principal">
        {titre}
        {compte !== undefined && <span className="ml-2 font-normal tabular-nums text-discret">{compte}</span>}
      </h2>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

