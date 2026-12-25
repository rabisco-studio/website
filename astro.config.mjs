import { readFileSync } from 'node:fs';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

const { endereco } = JSON.parse(readFileSync(process.env.RABISCO_SITE ?? './site.json', 'utf8'));

export default defineConfig({
  site: endereco || undefined,
  trailingSlash: 'always',
  outDir: process.env.RABISCO_SAIDA ?? './dist',
  integrations: [mdx(), react()],
  devToolbar: { enabled: false },
  // Folhas de estilo em arquivo: a política de segurança não aceita estilo solto na página.
  build: { inlineStylesheets: 'never' },
  markdown: { syntaxHighlight: false },
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
    },
  },
});
