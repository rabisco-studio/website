// O site montado tem as duas línguas completas, nenhum link quebrado, nada de fora, e só promete o que existe.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { after, test } from 'node:test';
import { parse } from 'node-html-parser';

const RAIZ = join(import.meta.dirname, '..');
// No mesmo disco do projeto: o Astro move arquivos ao montar.
mkdirSync(join(RAIZ, '.astro'), { recursive: true });
const pasta = mkdtempSync(join(RAIZ, '.astro/teste-'));
after(() => rmSync(pasta, { recursive: true }));

const ENDERECO = 'https://exemplo.test';
const ABERTO = { endereco: ENDERECO, envio: '/api/feedback', contato: 'oi@exemplo.test' };
const VERSOES = ['1.0.1', '1.0.0'].map((v) => ({
  versao: v,
  data: '2027-01-15',
  notas: { pt: ['Corrige <b>algo</b>'], en: ['Fixes something'] },
  arquivos: [{ sistema: 'linux', nome: `rabisco-${v}.tar.gz`, url: `https://exemplo.test/rabisco-${v}.tar.gz`, bytes: 52_300_000, sha256: 'a'.repeat(64) }],
}));

let vez = 0;
function monta(site, versoes = []) {
  const n = join(pasta, String(vez++));
  writeFileSync(`${n}-site.json`, JSON.stringify(site));
  writeFileSync(`${n}-versoes.json`, JSON.stringify(versoes));
  const r = spawnSync(process.execPath, [join(RAIZ, 'node_modules/astro/bin/astro.mjs'), 'build'], {
    cwd: RAIZ,
    encoding: 'utf8',
    env: { ...process.env, NODE_ENV: 'production', ASTRO_TELEMETRY_DISABLED: '1', RABISCO_SITE: `${n}-site.json`, RABISCO_VERSOES: `${n}-versoes.json`, RABISCO_SAIDA: n },
  });
  return { ok: r.status === 0, saida: r.stdout + r.stderr, dir: n };
}
const arquivos = (dir, fim) => readdirSync(dir, { recursive: true }).filter((f) => f.endsWith(fim)).map((f) => join(dir, f));
const lidas = new Map();
const ler = (f) => lidas.get(f) ?? lidas.set(f, parse(readFileSync(f, 'utf8'))).get(f);

const previa = monta({ endereco: '', envio: '', contato: '' });
const final = monta(ABERTO, VERSOES);
assert.ok(previa.ok, previa.saida);
assert.ok(final.ok, final.saida);
const paginas = [previa, final].flatMap((m) => arquivos(m.dir, '.html'));
const pagina = (m, c) => readFileSync(join(m.dir, c, 'index.html'), 'utf8');

test('as duas línguas têm as mesmas páginas, na mesma estrutura', () => {
  const [pt, en] = ['pt', 'en'].map((l) => {
    const raiz = join(RAIZ, 'src/content/paginas', l);
    return new Map(arquivos(raiz, '.mdx').map((f) => [relative(raiz, f), readFileSync(f, 'utf8')]));
  });
  assert.deepEqual([...pt.keys()].sort(), [...en.keys()].sort());
  for (const [f, texto] of pt)
    for (const forma of [/^## /gm, /^\|/gm, /^- /gm, /^\d+\. /gm, /<[A-Z]\w*/g, /\]\(\/[^)]*\)/g])
      assert.deepEqual(texto.match(forma), en.get(f).match(forma), `${f} ${forma}`);
  const html = arquivos(final.dir, '.html').filter((f) => !f.endsWith('404.html'));
  assert.equal(html.length, 30);
  assert.equal(html.filter((f) => ler(f).querySelector('html').getAttribute('lang') === 'en').length, 15);
});

test('nenhuma marca de texto ficou crua', () => {
  for (const f of paginas) {
    const doc = ler(f);
    const copia = parse(doc.querySelector('body').toString());
    copia.querySelectorAll('script, style').forEach((s) => s.remove());
    for (const s of [copia.text, ...doc.querySelectorAll('meta').map((m) => m.getAttribute('content') ?? '')])
      assert.doesNotMatch(s, /\{\w*\}|\*\*|\]\(|`|undefined|\[object/, f);
  }
});

test('nada vem de fora e a política de segurança está em cada página', () => {
  for (const f of paginas) {
    const doc = ler(f);
    const csp = doc.querySelector('meta[http-equiv="content-security-policy"]')?.getAttribute('content') ?? '';
    assert.match(csp, /default-src 'none'/, f);
    assert.doesNotMatch(csp, /unsafe|https?:/, f);
    assert.equal(doc.querySelectorAll('iframe').length, 0);
    for (const e of doc.querySelectorAll('*')) assert.deepEqual(Object.keys(e.attributes).filter((k) => k === 'style' || /^on/i.test(k)), [], `${f} ${e.tagName}`);
    for (const e of doc.querySelectorAll('img, script, source, link[rel=icon], link[rel=stylesheet], link[rel=preload], link[rel=modulepreload]'))
      assert.doesNotMatch(e.getAttribute('src') ?? e.getAttribute('href') ?? '', /^(https?:)?\/\//, f);
  }
  for (const f of arquivos(final.dir, '.css')) assert.doesNotMatch(readFileSync(f, 'utf8'), /@import|url\(["']?(https?:)?\/\//);
});

test('todo link, arquivo e âncora existe', () => {
  for (const m of [previa, final])
    for (const f of arquivos(m.dir, '.html')) {
      const doc = ler(f);
      const ids = doc.querySelectorAll('[id]').map((e) => e.id);
      assert.equal(ids.length, new Set(ids).size, `${f} tem id repetido`);
      const alvos = doc.querySelectorAll('[href], [src]').flatMap((e) => [e.getAttribute('href'), e.getAttribute('src')]);
      const varios = doc.querySelectorAll('[srcset]').flatMap((e) => e.getAttribute('srcset').split(',').map((x) => x.trim().split(' ')[0]));
      for (const alvo of [...alvos, ...varios]) {
        if (!alvo || alvo.startsWith('https://') || alvo.startsWith('data:')) continue;
        const [caminho, ancora] = alvo.split('#');
        let destino = caminho ? (caminho.startsWith('/') ? join(m.dir, caminho) : join(dirname(f), caminho)) : f;
        if (existsSync(destino) && statSync(destino).isDirectory()) destino = join(destino, 'index.html');
        assert.ok(existsSync(destino), `${f} → ${alvo}`);
        if (ancora) assert.ok(ler(destino).getElementById(ancora), `${f} → ${alvo}`);
      }
    }
});

test('a estrutura serve a quem usa leitor de tela', () => {
  for (const f of paginas) {
    const doc = ler(f);
    assert.equal(doc.querySelectorAll('h1').length, 1, f);
    assert.equal(doc.querySelectorAll('main').length, 1, f);
    const niveis = doc.querySelectorAll('h1, h2, h3, h4').map((h) => Number(h.tagName[1]));
    niveis.reduce((a, b) => (assert.ok(b <= a + 1, `${f} ${niveis}`), b));
    const rotulos = new Set(doc.querySelectorAll('label[for]').map((l) => l.getAttribute('for')));
    for (const i of doc.querySelectorAll('img')) for (const a of ['alt', 'width', 'height']) assert.ok(i.hasAttribute(a), `${f} img sem ${a}`);
    for (const s of doc.querySelectorAll('svg')) assert.ok(s.getAttribute('aria-hidden') === 'true' || s.getAttribute('aria-label'), `${f} svg sem nome`);
    for (const c of doc.querySelectorAll('input, textarea')) assert.ok(rotulos.has(c.id) || c.closest('label') || c.hasAttribute('aria-label'), `${f} campo sem rótulo`);
  }
});

test('sem versão publicada não há o que baixar', () => {
  assert.match(pagina(previa, 'baixar'), /Ainda não há versão para baixar/);
  assert.doesNotMatch(pagina(previa, 'baixar'), /Baixar para/);
});

test('a versão nova vem primeiro e as antigas continuam', () => {
  const texto = pagina(final, 'baixar');
  for (const parte of ['Versão 1.0.1', '15 de janeiro de 2027', 'Baixar para Linux', '52,3 MB', 'a'.repeat(64), 'Versões anteriores', 'rabisco-1.0.0.tar.gz', 'Corrige &lt;b&gt;']) assert.ok(texto.includes(parte), parte);
  assert.ok(texto.indexOf('rabisco-1.0.1') < texto.indexOf('rabisco-1.0.0'));
  assert.match(pagina(final, 'en/download'), /January 15, 2027/);
});

test('o envio de feedback só abre com destino, e diz como pedir a exclusão', () => {
  const botao = (m) => ler(join(m.dir, 'feedback/index.html')).querySelector('button[type=submit]');
  assert.ok(botao(previa).hasAttribute('disabled'));
  assert.match(pagina(previa, 'feedback'), /O envio ainda não está aberto/);
  assert.match(pagina(previa, 'feedback'), /rabisco-studio\/website\/issues\/new/);
  assert.doesNotMatch(pagina(final, 'feedback'), /issues\/new/);
  assert.ok(!botao(final).hasAttribute('disabled'));
  assert.ok(pagina(final, 'feedback').includes('oi@exemplo.test'));
  assert.match(pagina(previa, 'feedback'), /Para pedir a exclusão, envie outra mensagem/);
});

test('a prévia fica fora dos buscadores e a final entra', () => {
  assert.match(pagina(previa, ''), /noindex/);
  assert.match(readFileSync(join(previa.dir, 'robots.txt'), 'utf8'), /Disallow: \//);
  const doc = ler(join(final.dir, 'en/help/layers/index.html'));
  assert.equal(doc.querySelector('meta[name=robots]'), null);
  assert.equal(doc.querySelector('link[rel=canonical]').getAttribute('href'), `${ENDERECO}/en/help/layers/`);
  assert.equal(doc.querySelector('link[hreflang="pt-BR"]').getAttribute('href'), `${ENDERECO}/ajuda/camadas/`);
  assert.equal(readFileSync(join(final.dir, 'sitemap.xml'), 'utf8').match(/<loc>/g).length, 30);
});

test('dados errados não montam', () => {
  const [v] = VERSOES;
  const arquivo = (m) => [{ ...v, arquivos: [{ ...v.arquivos[0], ...m }] }];
  const vazio = { endereco: '', envio: '', contato: '' };
  for (const [site, versoes] of [
    [vazio, arquivo({ url: 'http://x.test/a' })],
    [vazio, arquivo({ sha256: 'abc' })],
    [vazio, arquivo({ sistema: 'amiga' })],
    [vazio, VERSOES.toReversed()],
    [vazio, [{ ...v, notas: { pt: ['x'], en: [] } }]],
    [{ ...ABERTO, envio: '//terceiro.test/f' }, []],
    [{ ...vazio, endereco: 'http://exemplo.test' }, []],
  ])
    assert.equal(monta(site, versoes).ok, false, JSON.stringify([site, versoes]));
});
