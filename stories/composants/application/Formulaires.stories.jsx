import { useEffect, useState } from 'react';
import { fn } from 'storybook/test';
import {
  ProfileRadioCard, PROFILES, EditableTags, Pagination, ServiceForm, OffreEntrepriseForm, EventForm,
  CheckinForm, SignalementForm, PasswordChanger, EquipeAdmins, ServeurContext, Toaster, SERVICES_INITIAL, OFFRES_ENTREPRISE_INITIAL, TYPES_SIGNALEMENT, JALONS,
} from '../../../components/plateforme/LiggeeyPrototype';
import { fondApp, policeApp } from './_outils';

export const ChoixProfil = {
  name: 'ProfileRadioCard',
  render: (args) => <div className="max-w-md"><ProfileRadioCard {...args} /></div>,
  args: { profile: PROFILES[0], selected: null, onSelect: fn() },
};

export const ChoixProfilSelectionne = { ...ChoixProfil, name: 'ProfileRadioCard · sélectionnée', args: { profile: PROFILES[0], selected: PROFILES[0].id, onSelect: fn() } };

export const ChoixProfilGroupe = {
  name: 'ProfileRadioCard · groupe interactif',
  render: () => {
    const [choix, setChoix] = useState('prestataire');
    return (
      <div className="max-w-md">
        {PROFILES.map((p) => <ProfileRadioCard key={p.id} profile={p} selected={choix} onSelect={setChoix} />)}
      </div>
    );
  },
};

export const Etiquettes = {
  name: 'EditableTags',
  render: (args) => {
    const [tags, setTags] = useState(args.tags);
    return <EditableTags tags={tags} onChange={(t) => { setTags(t); args.onChange(t); }} />;
  },
  args: { tags: ['BTP', 'Électricité', 'Génie civil'], onChange: fn() },
};

export const EtiquettesVides = { ...Etiquettes, name: 'EditableTags · vide', args: { tags: [], onChange: fn() } };

export const PaginationInteractive = {
  name: 'Pagination',
  render: (args) => {
    const [page, setPage] = useState(args.page);
    return <Pagination {...args} page={page} onPageChange={(p) => { setPage(p); args.onPageChange(p); }} />;
  },
  args: { page: 1, pageSize: 6, totalItems: 32, onPageChange: fn() },
};

export const PaginationDernierePage = { ...PaginationInteractive, name: 'Pagination · dernière page', args: { page: 6, pageSize: 6, totalItems: 32, onPageChange: fn() } };

export const PaginationVide = { ...PaginationInteractive, name: 'Pagination · aucun résultat', args: { page: 1, pageSize: 6, totalItems: 0, onPageChange: fn() } };

export const ServiceNouveau = { name: 'ServiceForm · nouveau service', render: (args) => <ServiceForm {...args} />, args: { onSave: fn(), onCancel: fn() } };

export const ServiceModification = { name: 'ServiceForm · modification', render: (args) => <ServiceForm {...args} />, args: { initial: SERVICES_INITIAL[0], onSave: fn(), onCancel: fn() } };

export const OffreNouvelle = { name: 'OffreEntrepriseForm · nouvelle offre', render: (args) => <OffreEntrepriseForm {...args} />, args: { onSave: fn(), onCancel: fn() } };

export const OffreModification = {
  name: 'OffreEntrepriseForm · modification',
  render: (args) => <OffreEntrepriseForm {...args} />,
  args: { initial: { ...OFFRES_ENTREPRISE_INITIAL[0], competencesTxt: (OFFRES_ENTREPRISE_INITIAL[0].competences || []).join(', ') }, onSave: fn(), onCancel: fn() },
};

export const Evenement = { name: 'EventForm (planning)', render: (args) => <div className="max-w-lg"><EventForm {...args} /></div>, args: { defaultDate: '2026-10-20', onSave: fn(), onCancel: fn() } };

export const PointDeSuivi = { name: 'CheckinForm (suivi post-embauche)', render: (args) => <div className="max-w-lg"><CheckinForm {...args} /></div>, args: { jalon: JALONS[1], onSubmit: fn(), onCancel: fn() } };

export const Signalement = {
  name: 'SignalementForm',
  render: (args) => <div className="max-w-lg"><SignalementForm {...args} /></div>,
  args: { types: TYPES_SIGNALEMENT, onSubmit: fn(), onCancel: fn() },
};

export const MotDePasse = { name: 'PasswordChanger', render: () => <div className="max-w-lg"><PasswordChanger /></div> };

export default {
  title: 'Composants/Application/Formulaires',
  decorators: [policeApp],
  parameters: { docs: { description: { component: 'Champs et formulaires de la plateforme : choix du profil, étiquettes, pagination, création de service, d’offre, d’événement, suivi post-embauche, signalement, mot de passe, ajout d’un admin.' } } },
};

/* EquipeAdmins n’apparaît qu’avec le serveur : la story fournit un compte connecté et imite l’API /api/admin/admins. */
const ADMINS_DEMO = [{ id: 'a1', nom: 'Admin LIGGEEY', email: 'admin@liggeey.sn', telephone: '+221 77 000 00 06', depuis: '30 novembre 2026', statut: 'actif' }];

function AvecApiAdmins({ reponse, children }) {
  // Posée dès le rendu : l’effet de l’enfant (chargement de la liste) passe avant celui du parent.
  useState(() => {
    const original = window.fetch;
    window.__fetchAvantAdmins = original;
    window.fetch = async (url, options = {}) => {
      if (!String(url).endsWith('/api/admin/admins')) return original(url, options);
      if ((options.method || 'GET') === 'GET') return new Response(JSON.stringify({ ok: true, admins: ADMINS_DEMO }), { status: 200 });
      const corps = JSON.parse(options.body || '{}');
      return reponse === 'doublon'
        ? new Response(JSON.stringify({ ok: false, erreur: 'Cette adresse e-mail est déjà utilisée.', erreurs: { email: 'Cette adresse e-mail est déjà utilisée.' } }), { status: 409 })
        : new Response(JSON.stringify({ ok: true, admin: { id: 'a2', nom: corps.nom, email: corps.email, telephone: corps.telephone, depuis: '4 décembre 2026', statut: 'actif' } }), { status: 201 });
    };
  });
  useEffect(() => () => { window.fetch = window.__fetchAvantAdmins; }, []);
  return (
    <ServeurContext.Provider value={{ compte: { id: 'a1', profil: 'admin' } }}>
      {children}
      <Toaster />
    </ServeurContext.Provider>
  );
}

export const AjoutAdmin = {
  name: 'EquipeAdmins · ajout réussi',
  render: () => <AvecApiAdmins reponse="succes"><div className="max-w-3xl"><EquipeAdmins /></div></AvecApiAdmins>,
};

export const AjoutAdminDoublon = {
  name: 'EquipeAdmins · e-mail déjà utilisé',
  render: () => <AvecApiAdmins reponse="doublon"><div className="max-w-3xl"><EquipeAdmins /></div></AvecApiAdmins>,
};
