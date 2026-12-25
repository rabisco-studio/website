import { SITE } from '../dados';

export const GET = () =>
  new Response(SITE.endereco ? `User-agent: *\nAllow: /\nSitemap: ${SITE.endereco}/sitemap.xml\n` : 'User-agent: *\nDisallow: /\n');
