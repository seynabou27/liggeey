import { useState } from 'react';
import { Bell, ClipboardList, MessageCircle } from 'lucide-react';
import {
  ResumeAccueil,
  BandeauChiffres,
  GrilleAccueil,
  ListeTaches,
  ListeActivite,
  BarreRepartition,
  LienCarte,
  ListeClassee,
  Carte,
  Avatar,
  Badge,
  Bouton,
  CarteTendance,
  MiniCourbe,
  LegendeSeries,
  PastilleVariation,
  variationPct,
} from '../../../../components/app';

const rien = () => {};

export default {
  title: 'Composants/Application/Bibliothèque/Tableau de bord',
  component: BandeauChiffres,
  parameters: {
    docs: {
      description: {
        component:
          'Briques des tableaux de bord (décembre 2026) : phrase de situation, bandeau de chiffres, grille « principal / côté » (« À faire » d’abord sur mobile), lignes d’activité et barre de répartition. `components/app/Accueil.jsx`',
      },
    },
  },
};

export const Resume = {
  name: 'ResumeAccueil',
  render: () => (
    <ResumeAccueil
      date="Mercredi 14 octobre 2026"
      phrase="2 candidatures attendent une réponse. Prochain coaching : vendredi 16 octobre · 16 h – 17 h."
      actions={<Bouton petit>Voir les offres</Bouton>}
    />
  ),
};

export const Chiffres = {
  name: 'BandeauChiffres',
  render: () => (
    <BandeauChiffres
      elements={[
        { libelle: 'Candidatures envoyées', valeur: 4, detail: 'Depuis votre inscription', onClick: rien },
        { libelle: 'Entretiens programmés', valeur: 0, detail: 'Aucun pour le moment' },
        { libelle: 'Utilisateurs', valeur: '25 694', detail: '+12 % sur le mois', tendance: 'hausse', onClick: rien },
        { libelle: 'Profil complété', valeur: '75 %', progression: 75, detail: 'Un profil complet est vu plus souvent', onClick: rien },
      ]}
    />
  ),
};

export const Taches = {
  name: 'ListeTaches',
  render: () => (
    <div className="grid max-w-3xl gap-4 md:grid-cols-2">
      <ListeTaches
        elements={[
          { label: 'Lire 1 message de l’équipe LIGGEEY', icone: MessageCircle, onClick: rien },
          { label: 'Traiter 1 signalement post-embauche', icone: Bell, urgent: true, onClick: rien },
        ]}
      />
      <ListeTaches elements={[]} />
    </div>
  ),
};

const CANDIDATURES = [
  { id: 1, poste: 'Chargée de clientèle', entreprise: 'Ndiambour Télécom', ville: 'Dakar', date: '28 juillet 2026', statut: 'Candidature retenue', ton: 'succes' },
  { id: 2, poste: 'Assistante comptable', entreprise: 'Siggil Capital', ville: 'Dakar', date: '22 juillet 2026', statut: 'Vue par le recruteur', ton: 'alerte' },
  { id: 3, poste: 'Chargée de communication', entreprise: 'Eaux des Niayes', ville: 'Thiès', date: '15 juillet 2026', statut: 'Réponse négative', ton: 'danger' },
];

export const Activite = {
  name: 'ListeActivite et BarreRepartition',
  render: () => (
    <Carte titre="Mes candidatures" actions={<LienCarte onClick={rien}>Tout voir</LienCarte>} flush className="max-w-3xl">
      <div className="px-6 pb-4 pt-2">
        <BarreRepartition
          segments={[
            { libelle: 'Candidature retenue', valeur: 1, ton: 'succes' },
            { libelle: 'Vue par le recruteur', valeur: 1, ton: 'info' },
            { libelle: 'Réponse négative', valeur: 1, ton: 'danger' },
            { libelle: 'Candidature reçue', valeur: 2, ton: 'neutre' },
          ]}
        />
      </div>
      <ListeActivite
        elements={CANDIDATURES.map((c) => ({
          id: c.id,
          visuel: <Avatar nom={c.entreprise} taille="sm" ton="neutre" />,
          titre: c.poste,
          sousTitre: `${c.entreprise} · ${c.ville}`,
          meta: c.date,
          badge: <Badge ton={c.ton} taille="moyen">{c.statut}</Badge>,
        }))}
        onElement={rien}
      />
    </Carte>
  ),
};

export const ActiviteVide = {
  name: 'ListeActivite · vide',
  render: () => (
    <Carte titre="Dernières demandes" flush className="max-w-3xl">
      <ListeActivite elements={[]} vide="Aucune demande pour l’instant. Les entreprises vous proposent des missions à partir de vos services publiés." />
    </Carte>
  ),
};

export const Grille = {
  name: 'GrilleAccueil',
  parameters: { docs: { description: { story: 'Sur ordinateur : principal à gauche (2/3), « À faire » puis le reste à droite. Sur mobile : « À faire », principal, puis le reste.' } } },
  render: () => (
    <GrilleAccueil
      taches={<ListeTaches elements={[{ label: 'Répondre à 3 demandes de mission', icone: ClipboardList, onClick: rien }]} />}
      principal={
        <Carte titre="Dernières demandes" flush>
          <ListeActivite
            elements={[{ id: 1, visuel: <Avatar nom="Fatou Sarr" taille="sm" />, titre: 'Installation électrique', sousTitre: 'Fatou Sarr · Dakar Plateau · 85 000 FCFA', meta: 'Aujourd’hui, 10 h 30', badge: <Badge ton="danger" taille="moyen">Urgent</Badge> }]}
          />
        </Carte>
      }
      cote={
        <Carte titre="Mes services actifs" sousTitre="Missions réalisées par service">
          <ListeClassee
            compacte
            elements={[
              { id: 1, libelle: 'Électricité bâtiment', pourcentage: 68, valeur: '15 missions' },
              { id: 2, libelle: 'Installation domotique', pourcentage: 100, valeur: '22 missions' },
            ]}
          />
        </Carte>
      }
    />
  ),
};

const fcfa = (v) => `${v.toLocaleString('fr-FR')} FCFA`;
const COMPARAISON = 'par rapport à la période du 1er au 11 novembre';

export const Tendances = {
  name: 'CarteTendance',
  parameters: {
    docs: {
      description: {
        story:
          'Chiffres clés de l’admin : teinte et courbe de la couleur de la série (tokens « graphique »), variation à période égale. Sous 20 sur la période précédente, la variation est donnée en nombre (« +35 ») : un pourcentage tromperait.',
      },
    },
  },
  render: () => (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <CarteTendance libelle="Utilisateurs" valeur="65" serie="orange" detail="9 inscriptions ce mois-ci" courbe={[0, 6, 13, 17, 20, 9]} variation={variationPct(9, 10)} comparaison={COMPARAISON} onClick={rien} />
      <CarteTendance libelle="Offres actives" valeur="11" serie="sarcelle" detail="9 offres publiées ce mois-ci" courbe={[0, 1, 3, 5, 3, 9]} variation={variationPct(9, 1)} comparaison={COMPARAISON} onClick={rien} />
      <CarteTendance libelle="Candidatures" valeur="3 421" serie="bleu" detail="705 candidatures envoyées ce mois-ci" courbe={[410, 455, 520, 580, 640, 705]} variation={variationPct(705, 613)} comparaison={COMPARAISON} onClick={rien} />
      <CarteTendance libelle="Revenus du mois" valeur="102 500" unite="FCFA" serie="violet" detail="Formules payées par Wave et Orange Money" courbe={[0, 47500, 133500, 190000, 205000, 102500]} variation={variationPct(102500, 104000, { seuil: 1, format: fcfa })} comparaison={COMPARAISON} onClick={rien} />
    </div>
  ),
};

export const TendanceSansDonnees = {
  name: 'CarteTendance · sans comparaison',
  render: () => (
    <div className="max-w-xs">
      <CarteTendance libelle="Candidatures" valeur="0" serie="bleu" detail="Aucune candidature ce mois-ci" courbe={[0, 0, 0, 0, 0, 0]} variation={variationPct(0, 0)} />
    </div>
  ),
};

export const Courbes = {
  name: 'MiniCourbe et LegendeSeries',
  render: () => (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-6">
        {['orange', 'bleu', 'sarcelle', 'violet'].map((s) => (
          <MiniCourbe key={s} serie={s} valeurs={[3, 5, 4, 7, 6, 9]} label={`Série ${s}`} />
        ))}
      </div>
      <LegendeSeries series={[{ libelle: 'Inscriptions', serie: 'orange', valeur: '65' }, { libelle: 'Candidatures', serie: 'bleu', valeur: '112' }]} />
    </div>
  ),
};

function LegendeCliquable() {
  const [masquees, setMasquees] = useState(['candidatures']);
  const basculer = (cle) => setMasquees((m) => (m.includes(cle) ? m.filter((c) => c !== cle) : [...m, cle]));
  return (
    <LegendeSeries
      series={[{ cle: 'inscriptions', libelle: 'Inscriptions', serie: 'orange', valeur: '65' }, { cle: 'candidatures', libelle: 'Candidatures', serie: 'bleu', valeur: '112' }]}
      masquees={masquees}
      onBasculer={basculer}
    />
  );
}

export const LegendeMasquable = {
  name: 'LegendeSeries · séries masquables',
  parameters: {
    docs: { description: { story: 'Avec `onBasculer`, chaque série devient un bouton (`aria-pressed`) qui la masque ou l’affiche dans le graphique. Ici, « Candidatures » est masquée.' } },
  },
  render: () => <LegendeCliquable />,
};

export const Variations = {
  name: 'PastilleVariation',
  render: () => (
    <div className="flex flex-wrap items-center gap-3">
      <PastilleVariation variation={variationPct(705, 613)} comparaison="par rapport à septembre" />
      <PastilleVariation variation={variationPct(9, 10)} comparaison="par rapport à novembre" />
      <PastilleVariation variation={variationPct(102500, 104000, { seuil: 1, format: fcfa })} comparaison="par rapport à novembre" />
    </div>
  ),
};
