import { defineConfig } from 'rolldown';
import { replacePlugin } from 'rolldown/plugins';
import metablock from 'rollup-plugin-userscript-metablock';

const DISTRIBUTION_BASE_URL = 'https://flandredaisuki.github.io/browser-extensions';
const STYLE_URL = 'https://raw.githubusercontent.com/FlandreDaisuki/stylus-usercss/refs/heads/master/FaceBullshit/face-bullshit.user.css';
const response = await fetch(STYLE_URL, { signal: AbortSignal.timeout(15000) });
if (!response.ok) { throw new Error(`Cannot load FaceBullshit (HTTP ${response.status}).`); }
const style = await response.text();
if (!/^@name\s+FaceBullshit\s*$/mu.test(style) || !style.includes('@-moz-document')) {
  throw new Error(`Invalid FaceBullshit stylesheet from ${STYLE_URL}`);
}

// Keep the update URL and identity of the existing GitHub Pages installation.
const faceBullshit = style
  .replace(/^@namespace .+$/mu, '@namespace      https://github.com/FlandreDaisuki')
  .replace(/^@author .+$/mu, '@author         FlandreDaisuki')
  .replace(/^@updateURL .+$/mu, `@updateURL      ${DISTRIBUTION_BASE_URL}/face-bullshit.user.css`);

export default defineConfig([{
  input: './index.js',
  plugins: [
    {
      name: 'face-bullshit',
      buildStart() {
        this.emitFile({ fileName: 'face-bullshit.user.css', source: faceBullshit, type: 'asset' });
      },
    },
    metablock({
      order: [
        'name',
        'description',
        'namespace',
        'version',
        '...',
        'grant',
        'noframes',
        'author',
        'supportURL',
        'homepageURL',
        'license',
      ],
      override: {
        downloadURL: `${DISTRIBUTION_BASE_URL}/fuck-facebook.user.js`,
        updateURL: `${DISTRIBUTION_BASE_URL}/fuck-facebook.user.js`,
      },
    }),
  ],

  output: {
    file: 'dist/FμckFacebook.user.js',
    format: 'iife',
  },
}, {
  input: './index.js',
  plugins: [
    replacePlugin({
      '$getResourceText(\'faceBullshit\')': JSON.stringify(faceBullshit),
    }, {
      delimiters: ['', ''],
      preventAssignment: true,
    }),
    metablock({
      order: [
        'name',
        'description',
        'namespace',
        'version',
        '...',
        'grant',
        'noframes',
        'author',
        'supportURL',
        'homepageURL',
        'license',
      ],
      override: {
        downloadURL: `${DISTRIBUTION_BASE_URL}/fuck-facebook-ios.user.js`,
        updateURL: `${DISTRIBUTION_BASE_URL}/fuck-facebook-ios.user.js`,
      },
    }),
  ],
  output: {
    file: 'dist/FμckFacebook.ios.user.js',
    format: 'iife',
  },
}]);
