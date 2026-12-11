import { useState } from 'react';
import { Briefcase, CalendarDays, ChevronRight, MapPin, Plus } from 'lucide-react';
import {
  IntroEcran,
  BarreOutils,
  FiltresOnglets,
  ListeGroupee,
  LigneListe,
  GroupeTitre,
  ListeDefinitions,
  SectionReglage,
  PanneauLateral,
  Avatar,
  Badge,
  Bouton,
  Carte,
  ChampRecherche,
} from '../../../../components/app';

export default {
  title: 'Composants/Application/Bibliothèque/Pages',
  component: ListeGroupee,
  parameters: {
    docs: {
      description: {
        component:
          'Briques des écrans de la plateforme, hors tableaux de bord (décembre 2026) : phrase d’introduction et action principale, filtres à compte, liste groupée à filets (toute la ligne est cliquable), définitions, sections de réglage et panneau latéral pour les formulaires. `components/app/Page.jsx`',
      },
    },
  },
};

const offres = [
  { id: 1, titre: 'Chargée de clientèle', entreprise: 'Ndiambour Télécom', ville: 'Dakar', contrat: 'CDI', date: '28 juillet 2026' },
  { id: 2, titre: 'Assistante comptable', entreprise: 'Siggil Capital', ville: 'Dakar', contrat: 'CDD', date: '22 juillet 2026' },
  { id: 3, titre: 'Chargée de communication', entreprise: 'Eaux des Niayes', ville: 'Thiès', contrat: 'Stage', date: '15 juillet 2026' },
];

function Ligne({ o, actif, onOuvrir }) {
  return (
    <LigneListe
      actif={actif}
      visuel={<Avatar nom={o.entreprise} taille="md" />}
      titre={o.titre}
      sousTitre={o.entreprise}
      labelOuvrir={`Voir l’offre : ${o.titre}`}
      onOuvrir={onOuvrir}
      meta={<>
        <Badge ton="info" taille="moyen">{o.contrat}</Badge>
        <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{o.ville}</span>
        <span className="inline-flex items-center gap-1"><CalendarDays size={14} aria-hidden="true" />{o.date}</span>
      </>}
      droite={onOuvrir && <ChevronRight size={18} className="hidden text-discret sm:block" aria-hidden="true" />}
    />
  );
}

export const Intro = {
  name: 'IntroEcran',
  render: () => (
    <IntroEcran
      texte="Suivez l’avancement de vos candidatures : chaque réponse de l’entreprise apparaît ici."
      actions={<Bouton petit variante="neutre"><Briefcase size={15} aria-hidden="true" /> Voir les offres</Bouton>}
    />
  ),
};

export const Filtres = {
  name: 'FiltresOnglets',
  render: function Rendu() {
    const [actif, setActif] = useState('toutes');
    return (
      <FiltresOnglets
        actif={actif}
        onChange={setActif}
        options={[
          { id: 'toutes', label: 'Toutes', compte: 4 },
          { id: 'cours', label: 'En cours', compte: 2 },
          { id: 'retenues', label: 'Retenues', compte: 1 },
          { id: 'refusees', label: 'Réponses négatives', compte: 1 },
        ]}
      />
    );
  },
};

export const Barre = {
  name: 'BarreOutils',
  render: () => (
    <BarreOutils
      gauche={<FiltresOnglets actif="toutes" onChange={() => {}} options={[{ id: 'toutes', label: 'Toutes', compte: 3 }, { id: 'publiees', label: 'Publiées', compte: 2 }]} />}
      droite={<>
        <ChampRecherche variante="carre" valeur="" onChange={() => {}} placeholder="Rechercher…" label="Rechercher" />
        <Bouton petit><Plus size={15} aria-hidden="true" /> Publier une offre</Bouton>
      </>}
    />
  ),
};

export const Liste = {
  name: 'ListeGroupee et LigneListe',
  render: function Rendu() {
    const [actif, setActif] = useState(1);
    return (
      <ListeGroupee label="Offres d’emploi">
        {offres.map((o) => <Ligne key={o.id} o={o} actif={o.id === actif} onOuvrir={() => setActif(o.id)} />)}
      </ListeGroupee>
    );
  },
};

export const ListeNonCliquable = {
  name: 'LigneListe sans ouverture',
  render: () => (
    <ListeGroupee>
      {offres.slice(0, 2).map((o) => <Ligne key={o.id} o={o} />)}
    </ListeGroupee>
  ),
};

export const Groupes = {
  name: 'GroupeTitre',
  render: () => (
    <div className="space-y-3">
      <GroupeTitre titre="À vérifier" compte={1} />
      <ListeGroupee>{offres.slice(0, 1).map((o) => <Ligne key={o.id} o={o} onOuvrir={() => {}} />)}</ListeGroupee>
      <GroupeTitre titre="Publiées" compte={2} />
      <ListeGroupee>{offres.slice(1).map((o) => <Ligne key={o.id} o={o} onOuvrir={() => {}} />)}</ListeGroupee>
    </div>
  ),
};

export const Definitions = {
  name: 'ListeDefinitions',
  render: () => (
    <Carte titre="En bref">
      <div className="-my-3">
        <ListeDefinitions
          elements={[
            { libelle: 'Contrat', valeur: 'CDI' },
            { libelle: 'Lieu', valeur: 'Dakar, Plateau' },
            { libelle: 'Expérience', valeur: '2 ans' },
            { libelle: 'Salaire', valeur: null },
          ]}
        />
      </div>
    </Carte>
  ),
};

export const Reglage = {
  name: 'SectionReglage',
  render: () => (
    <SectionReglage titre="Informations personnelles" description="Ces informations apparaissent sur votre profil, vu par les recruteurs.">
      <Carte>
        <ListeDefinitions elements={[{ libelle: 'Nom', valeur: 'Absatou Diallo' }, { libelle: 'Ville', valeur: 'Dakar' }]} />
      </Carte>
    </SectionReglage>
  ),
};

export const Panneau = {
  name: 'PanneauLateral',
  render: function Rendu() {
    const [ouvert, setOuvert] = useState(false);
    return (
      <>
        <Bouton petit onClick={() => setOuvert(true)}>Ouvrir le panneau</Bouton>
        <PanneauLateral
          ouvert={ouvert}
          onFermer={() => setOuvert(false)}
          titre="Modifier mon profil"
          sousTitre="Les changements sont visibles tout de suite."
          pied={<>
            <Bouton petit variante="neutre" onClick={() => setOuvert(false)}>Annuler</Bouton>
            <Bouton petit onClick={() => setOuvert(false)}>Enregistrer</Bouton>
          </>}
        >
          <p className="text-sm text-secondaire">Le formulaire prend place ici. Échap ou le bouton de fermeture ferment le panneau ; le focus revient au bouton d’ouverture.</p>
        </PanneauLateral>
      </>
    );
  },
};
