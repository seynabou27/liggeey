import { useEffect, useState } from 'react';
import { CatalogueScreen, CatalogueAdminScreen, FormulaireSession, ServeurContext } from '../../../components/plateforme/LiggeeyPrototype';
import { AvecPlateforme, policeApp } from './_outils';

/* Catalogue des formations et ateliers (vrais comptes). Hors Storybook, ces écrans lisent l’API ;
   ici, un faux serveur répond à /api/formations et /api/admin/formations. */

const SESSIONS = [
  { id: 's1', type: 'formation', titre: 'Excel pour la gestion d’un petit commerce', theme: 'Informatique', organisme: 'Équipe LIGGEEY', description: 'Tenir ses comptes, suivre son stock et préparer un devis avec Excel.', publics: ['chercheur', 'prestataire'], acces: 'essentiel', format: 'Présentiel', lieu: 'Bureau LIGGEEY, Dakar', date: '2027-01-14', dateFr: '14 janvier 2027', heureDebut: '9 h 30', heureFin: '12 h', duree: '', places: 15, inscrits: 4, restantes: 11, inscrit: true, passee: false, statut: 'Publiée' },
  { id: 's2', type: 'formation', titre: 'Préparer un entretien d’embauche', theme: 'Recherche d’emploi', organisme: '', description: '', publics: ['chercheur'], acces: 'premium', format: 'En ligne', lieu: 'Google Meet', date: '2027-01-21', dateFr: '21 janvier 2027', heureDebut: '15 h', heureFin: '17 h', duree: '', places: 20, inscrits: 0, restantes: 20, inscrit: false, passee: false, statut: 'Publiée' },
  { id: 's3', type: 'atelier', titre: 'Découvrir la couture', theme: 'Couture', organisme: 'Atelier partenaire', description: 'Deux heures pour découvrir le métier avec une couturière.', publics: ['jeune'], acces: 'essentiel', format: 'Présentiel', lieu: 'Pikine', date: '2027-01-09', dateFr: '9 janvier 2027', heureDebut: '10 h', heureFin: '12 h', duree: '', places: 12, inscrits: 12, restantes: 0, inscrit: false, passee: false, statut: 'Complète' },
  { id: 's4', type: 'formation', titre: 'Devis et facturation', theme: 'Gestion', organisme: '', description: '', publics: ['prestataire'], acces: 'essentiel', format: 'Présentiel', lieu: 'Bureau LIGGEEY, Dakar', date: '2027-02-04', dateFr: '4 février 2027', heureDebut: '', heureFin: '', duree: '', places: 20, inscrits: 0, restantes: 20, inscrit: false, passee: false, statut: 'Brouillon' },
];
const json = (corps, status = 200) => new Response(JSON.stringify(corps), { status });

function AvecApiCatalogue({ vide = false, profil = 'chercheur', children }) {
  // Posée dès le rendu : l’effet de l’écran (chargement) passe avant celui du parent.
  useState(() => {
    const original = window.fetch;
    window.__fetchAvantCatalogue = original;
    let sessions = vide ? [] : SESSIONS.map((s) => ({ ...s }));
    window.fetch = async (url, options = {}) => {
      const u = String(url);
      const methode = options.method || 'GET';
      if (u === '/api/formations') return json({ ok: true, formations: sessions.filter((s) => s.publics.includes(profil) && s.statut !== 'Brouillon') });
      const inscription = u.match(/^\/api\/formations\/([^/]+)\/inscription$/);
      if (inscription) {
        sessions = sessions.map((s) => (s.id === inscription[1] ? { ...s, inscrit: methode === 'POST', inscrits: s.inscrits + (methode === 'POST' ? 1 : -1), restantes: s.restantes - (methode === 'POST' ? 1 : -1) } : s));
        return json({ ok: true, formation: sessions.find((s) => s.id === inscription[1]) });
      }
      if (u === '/api/admin/formations') {
        if (methode === 'GET') return json({ ok: true, formations: sessions });
        const { session } = JSON.parse(options.body || '{}');
        const cree = { ...session, id: `s${sessions.length + 1}`, dateFr: session.date, inscrits: 0, restantes: session.places, inscrit: false, passee: false, statut: session.statut || 'Brouillon' };
        sessions = [...sessions, cree];
        return json({ ok: true, formation: cree }, 201);
      }
      const detail = u.match(/^\/api\/admin\/formations\/([^/]+)$/);
      if (detail) {
        const s = sessions.find((x) => x.id === decodeURIComponent(detail[1]));
        if (methode === 'GET') return json({ ok: true, formation: s, inscrits: s.inscrits ? [{ id: 'i1', nom: 'Fatou Ndiaye', profil: 'Chercheur d’emploi', telephone: '+221 77 000 00 01', email: 'fatou@exemple.sn', le: '4 décembre 2026' }] : [] });
        if (methode === 'DELETE') { sessions = sessions.filter((x) => x.id !== s.id); return json({ ok: true }); }
        const { session } = JSON.parse(options.body || '{}');
        Object.assign(s, session);
        return json({ ok: true, formation: s });
      }
      return original(url, options);
    };
  });
  useEffect(() => () => { window.fetch = window.__fetchAvantCatalogue; }, []);
  return (
    <ServeurContext.Provider value={{ compte: { id: 'u1', profil, email: 'compte@exemple.sn' } }}>
      <AvecPlateforme espace={profil === 'jeune' ? 'chercheur' : profil}>
        {children}
      </AvecPlateforme>
    </ServeurContext.Provider>
  );
}

export const Formations = {
  name: 'CatalogueScreen · formations (chercheur)',
  render: () => <AvecApiCatalogue><CatalogueScreen type="formation" /></AvecApiCatalogue>,
};

export const FormationsVide = {
  name: 'CatalogueScreen · aucune session',
  render: () => <AvecApiCatalogue vide><CatalogueScreen type="formation" /></AvecApiCatalogue>,
};

export const Ateliers = {
  name: 'CatalogueScreen · ateliers (Cap Métier)',
  render: () => <AvecApiCatalogue profil="jeune"><CatalogueScreen type="atelier" /></AvecApiCatalogue>,
};

export const Admin = {
  name: 'CatalogueAdminScreen · sessions',
  render: () => <AvecApiCatalogue profil="admin"><CatalogueAdminScreen /></AvecApiCatalogue>,
};

export const AdminVide = {
  name: 'CatalogueAdminScreen · aucune session',
  render: () => <AvecApiCatalogue profil="admin" vide><CatalogueAdminScreen /></AvecApiCatalogue>,
};

export const NouvelleSession = {
  name: 'FormulaireSession · nouvelle session',
  render: () => <AvecApiCatalogue profil="admin"><FormulaireSession dateParDefaut="2027-01-14" onEnregistre={() => {}} onFermer={() => {}} /></AvecApiCatalogue>,
};

export default {
  title: 'Composants/Application/Catalogue',
  decorators: [policeApp],
  parameters: { docs: { description: { component: 'Catalogue des formations et ateliers créé par l’admin : liste et inscription (chercheur, prestataire, Cap Métier), gestion des sessions par l’admin, formulaire de session. API imitée.' } } },
};
