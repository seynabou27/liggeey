/* Écran de chargement du site public (components/layout/EcranChargement.jsx, posé dans app/layout.jsx).

   Il est dans le HTML envoyé par le serveur : il couvre la page dès le premier affichage, avant le JavaScript.
   Le script ci-dessous, lu juste avant lui, décide de son sort avec l’attribut data-chargement de <html> :
   - absent : l’écran est visible ;
   - « sortie » : fondu de disparition ;
   - « fini » : masqué (display: none).
   Règles :
   - une seule fois par session (onglet) : pas d’écran au rechargement ni en revenant d’une autre page ;
   - jamais sur /plateforme, qui a le sien (components/plateforme/Plateforme.jsx) ;
   - visible au moins DUREE_MIN (le temps de voir le logo se former), au plus DUREE_MAX, même si la page
     n’a pas fini de charger ses images (4G) ;
   - sans JavaScript : masqué par <noscript> ; si le script échoue, une animation CSS le retire après 5 s. */

export const CLE_CHARGEMENT = 'liggeey-chargement-vu';
const DUREE_MIN = 1700;
const DUREE_MAX = 3000;
const FONDU = 450;

export const SCRIPT_CHARGEMENT = `(function(){var h=document.documentElement;try{if(location.pathname.indexOf('/plateforme')===0||sessionStorage.getItem('${CLE_CHARGEMENT}')){h.dataset.chargement='fini';return;}sessionStorage.setItem('${CLE_CHARGEMENT}','1');}catch(e){}var debut=Date.now(),fait=false;function finir(){if(fait)return;fait=true;setTimeout(function(){h.dataset.chargement='sortie';setTimeout(function(){h.dataset.chargement='fini';},${FONDU});},Math.max(0,${DUREE_MIN}-(Date.now()-debut)));}if(document.readyState==='complete')finir();else window.addEventListener('load',finir);setTimeout(finir,${DUREE_MAX});})();`;
