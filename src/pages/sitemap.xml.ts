import { SITE } from '../dados';
import { caminho, PAGINAS } from '../rotas';
import { LINGUAS } from '../textos';

export const GET = () => {
  const urls = SITE.endereco ? PAGINAS.flatMap((p) => LINGUAS.map((x) => `<url><loc>${SITE.endereco}${caminho(p, x)}</loc></url>`)) : [];
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
