const gitVersion = require('git-tag-version');

const BASE_PATH = process.env.BASE_PATH || '';

// `yarn export` writes the static site that Firebase Hosting serves
const IS_EXPORT = process.env.NEXT_EXPORT === 'true';

module.exports = {
  ...(IS_EXPORT ? { output: 'export', distDir: 'dist' } : {}),

  // Keep to this project when a lockfile exists in a parent folder
  outputFileTracingRoot: __dirname,

  trailingSlash: true,
  basePath: BASE_PATH,
  assetPrefix: BASE_PATH,
  // Compressed output starts with a byte-order mark when a style holds a
  // character like "×". Next joins the files without removing it, which
  // breaks the selector that follows. Next still minifies the result.
  sassOptions: { outputStyle: 'expanded' },

  images: {
    loader: 'imgix',
    path: ''
  },

  publicRuntimeConfig: {
    basePath: BASE_PATH,
    appVersion: `${gitVersion() || '0.0.0'}`.split(/-|_/)[0]
  },

  // Fix issue with node build
  // in some environments: https://stackoverflow.com/questions/67478532/module-not-found-cant-resolve-fs-nextjs
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback, // include other fallback
      fs: false // the solution
    };
    return config;
  }
};
