/** @type {import('next').NextConfig} */
const nextConfig = {
  // Images servies en AVIF / WebP : bien plus légères en 4G.
  images: { formats: ['image/avif', 'image/webp'] },
  poweredByHeader: false,
  // Base de données (lib/serveur/db.mjs) : chargées par Node, pas empaquetées (PGlite embarque du WebAssembly).
  serverExternalPackages: ['@electric-sql/pglite', 'pg'],
  // Les pages vérifient la présence des photos dans public/images (lib/images.js).
  // On les inclut dans les fonctions serveur pour que la vérification marche aussi
  // lors des mises à jour automatiques (revalidation) en production.
  outputFileTracingIncludes: { '/**': ['./public/images/**/*'] },
  // PGlite (base intégrée) sert seulement en développement : inutile dans les fonctions mises en ligne.
  outputFileTracingExcludes: { '/**': ['./node_modules/@electric-sql/pglite/**/*'] },
  // En-têtes de sécurité sur toutes les pages (Vercel ajoute déjà HSTS sur le domaine en https).
  async headers() {
    return [
      {
        source: '/:chemin*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
