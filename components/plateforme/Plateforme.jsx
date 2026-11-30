'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useThemeApplique } from '../app/Theme';
import EcranChargement from '../layout/EcranChargement';

/* Écran de chargement : visible dès le HTML du serveur, jusqu’à ce que le prototype soit chargé
   et que les données du compte soient arrivées (prop onPret du prototype). Puis un fondu.
   - DUREE_MIN : le temps de voir le logo se former, même quand tout est déjà en cache ;
   - APRES_CHARGEMENT : prototype chargé mais données lentes : on laisse la main au prototype,
     qui affiche son propre « Chargement… » ;
   - DUREE_MAX : filet de sécurité, l’écran ne bloque jamais la plateforme. */
const DUREE_MIN = 1400;
const APRES_CHARGEMENT = 8000;
const DUREE_MAX = 20000;
const FONDU = 400;

let surChargement = null; // prévenu quand le code du prototype est arrivé

// Le prototype garde ses données de démo dans le navigateur (localStorage) : il n’est rendu que côté client.
const LiggeeyPrototype = dynamic(
  () =>
    import('./LiggeeyPrototype').then((m) => {
      surChargement?.();
      return m.default;
    }),
  { ssr: false, loading: () => null },
);

/**
 * chemin : segments après /plateforme ; profil : ?profil= de l’inscription. L’adresse suit ensuite chaque écran.
 * compte : compte connecté, lu côté serveur (null si personne).
 */
export default function Plateforme({ chemin = [], profil = null, compte = null }) {
  useThemeApplique(); // thème clair ou sombre choisi dans l’application (components/app/Theme.jsx)
  const [chargement, setChargement] = useState('visible'); // visible | sortie | fini
  const debut = useRef(0);
  const minuteries = useRef([]);
  const fait = useRef(false);

  const terminer = useCallback(() => {
    if (fait.current) return;
    fait.current = true;
    const reste = Math.max(0, DUREE_MIN - (Date.now() - debut.current));
    minuteries.current.push(
      setTimeout(() => {
        setChargement('sortie');
        minuteries.current.push(setTimeout(() => setChargement('fini'), FONDU));
      }, reste),
    );
  }, []);

  useEffect(() => {
    debut.current = Date.now();
    fait.current = false;
    const liste = minuteries.current;
    surChargement = () => liste.push(setTimeout(terminer, APRES_CHARGEMENT));
    liste.push(setTimeout(terminer, DUREE_MAX));
    return () => {
      surChargement = null;
      liste.forEach(clearTimeout);
      liste.length = 0;
    };
  }, [terminer]);

  return (
    <>
      <LiggeeyPrototype cheminInitial={chemin} profilAdresse={profil} synchroniserAdresse compte={compte} onPret={terminer} />
      {chargement !== 'fini' && <EcranChargement variante="plateforme" sortie={chargement === 'sortie'} />}
    </>
  );
}
