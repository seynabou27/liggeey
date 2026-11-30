import EcranChargement from '../../../components/layout/EcranChargement';

/* Dans Storybook, l'écran reste affiché : on retire le filet de sécurité du site (fondu après 5 s). */
const SansFiletDeSecurite = (Story) => (
  <>
    <style>{'.chargement-site{animation:none}'}</style>
    <Story />
  </>
);

export default {
  title: 'Composants/Site/Écran de chargement',
  component: EcranChargement,
  decorators: [SansFiletDeSecurite],
  parameters: {
    layout: 'fullscreen',
    docs: {
      story: { inline: false, iframeHeight: 520 },
      description: {
        component:
          'Écran de chargement plein écran, sur la bande ardoise. Le logo se forme (les deux moitiés du monogramme se rejoignent, puis les lettres apparaissent), puis le halo respire et la barre avance. Variante « site » : premier affichage du site, une fois par session, jamais sur /plateforme (app/layout.jsx, lib/chargement.js), visible de 1,7 à 3 s. Variante « plateforme » : jusqu’à l’arrivée du prototype et des données du compte (components/plateforme/Plateforme.jsx). Immobile si « moins d’animations » est demandé. Textes : content/fr/commun.js (chargement).',
      },
    },
  },
  args: { variante: 'site', sortie: false },
  argTypes: { variante: { control: 'inline-radio', options: ['site', 'plateforme'] } },
};

export const Site = { name: 'Site · premier affichage' };

export const Plateforme = { name: 'Plateforme · préparation de l’espace', args: { variante: 'plateforme' } };

export const PlateformeSombre = {
  name: 'Plateforme · thème sombre',
  args: { variante: 'plateforme' },
  globals: { theme: 'sombre' },
};

export const SurMobile = {
  name: 'Site · sur mobile',
  globals: { viewport: { value: 'mobile2', isRotated: false } },
};
