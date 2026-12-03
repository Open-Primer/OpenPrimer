/** @type {import('knip').KnipConfig} */
const config = {
  entry: [
    'src/app/**/page.{ts,tsx}',
    'src/app/**/layout.{ts,tsx}',
    'src/app/**/route.{ts,tsx}',
    'src/app/**/loading.{ts,tsx}',
    'src/app/**/error.{ts,tsx}',
    'src/app/**/not-found.{ts,tsx}',
    'src/middleware.{ts,tsx}',
    'src/proxy.{ts,tsx}',
    'scripts/**/*.{js,ts}',
  ],
  project: ['src/**/*.{ts,tsx}'],
  ignore: [
    'src/content/**',
    'scratch/**',
    'drafts_revisions/**',
    'tests/**',
    '**/*.d.ts',
  ],
  ignoreDependencies: [
    '@tailwindcss/typography',
    'tailwindcss',
    '@tailwindcss/postcss',
    'sharp',
  ],
};

export default config;
