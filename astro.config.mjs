import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://shayam-portfolio.pages.dev',
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    assets: 'assets',
    inlineStylesheets: 'auto',
  },
});
