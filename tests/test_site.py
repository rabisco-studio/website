"""O site montado tem as duas línguas completas, nenhum link quebrado, nada de fora, e só promete o que existe."""
import json
import pathlib
import re
import sys
import tempfile
import unittest
from html.parser import HTMLParser

SITE = pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0, str(SITE))
import montar  # noqa: E402
from textos import CAMINHOS, TEXTOS  # noqa: E402

ENDERECO = 'https://exemplo.test'
VERSOES = [{'versao': v, 'data': '2027-01-15', 'notas': {'pt': ['Corrige <b>algo</b>'], 'en': ['Fixes something']},
            'arquivos': [{'sistema': 'linux', 'nome': f'rabisco-{v}.tar.gz', 'url': f'https://exemplo.test/rabisco-{v}.tar.gz', 'bytes': 52_300_000, 'sha256': 'a' * 64}]}
           for v in ('1.0.1', '1.0.0')]


class Leitor(HTMLParser):
    def __init__(self):
        super().__init__()
        self.tags, self.ids = [], []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        self.tags.append((tag, a))
        if 'id' in a:
            self.ids.append(a['id'])


def ler(p):
    r = Leitor()
    r.feed(p.read_text(encoding='utf-8'))
    return r


class SiteTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        t = tempfile.TemporaryDirectory()
        cls.addClassCleanup(t.cleanup)
        cls.pasta = pathlib.Path(t.name)
        cls.previa, cls.final = cls.pasta / 'previa', cls.pasta / 'final'
        montar.montar(cls.previa)
        montar.montar(cls.final, {'endereco': ENDERECO, 'envio': '/api/feedback', 'contato': 'oi@exemplo.test'}, VERSOES)
        cls.paginas = [d / c / 'index.html' for d in (cls.previa, cls.final) for par in CAMINHOS.values() for c in par]

    def test_as_duas_linguas_tem_as_mesmas_paginas_e_textos(self):
        self.assertEqual(TEXTOS['pt'].keys(), TEXTOS['en'].keys())
        self.assertFalse([k for t in TEXTOS.values() for k, v in t.items() if not v])
        pt, en = ({p.relative_to(SITE / 'conteudo' / x): p.read_text(encoding='utf-8') for p in (SITE / 'conteudo' / x).rglob('*.md')} for x in ('pt', 'en'))
        self.assertEqual(pt.keys(), en.keys())
        for p in pt:
            for forma in (r'^## ', r'^\|', r'^- ', r'^\d+\. ', r'^!\[', r'\]\(/[^)]*\)', r'^:: \w+'):
                self.assertEqual(re.findall(forma, pt[p], re.M), re.findall(forma, en[p], re.M), (p, forma))

    def test_nenhuma_marca_de_texto_ficou_crua(self):
        for p in [*self.paginas, self.previa / '404.html']:
            texto = re.sub(r'<[^>]+>', '', p.read_text(encoding='utf-8'))
            self.assertNotRegex(texto, r'\{\{|\*\*|\]\(|:: \w|`|\[\[\w', p)
            for tag, a in ler(p).tags:
                if tag == 'meta':
                    self.assertNotRegex(a.get('content', ''), r'\[\[|\]\(|\*\*')

    def test_nada_vem_de_fora_e_so_o_feedback_tem_script(self):
        for p in self.paginas:
            scripts = [a for t, a in ler(p).tags if t == 'script']
            self.assertEqual(len(scripts), int(p.parent.name == 'feedback'))
            for tag, a in ler(p).tags:
                self.assertNotIn(tag, ('iframe', 'style'))
                self.assertFalse([k for k in a if k.startswith('on') or k == 'style'], (p, tag))
                if tag in ('img', 'script') or (tag == 'link' and a['rel'] in ('icon', 'stylesheet')):
                    self.assertNotRegex(a.get('src') or a.get('href'), r'^(https?:)?//')
        self.assertNotRegex((SITE / 'estilo.css').read_text(encoding='utf-8'), r'@import|https?:')

    def test_todo_link_arquivo_e_ancora_existem(self):
        for p in self.paginas:
            r = ler(p)
            self.assertEqual(len(r.ids), len(set(r.ids)), p)
            for tag, a in r.tags:
                for alvo in [a[k] for k in ('src', 'href') if k in a] + [x.split()[0] for x in a.get('srcset', '').split(',') if x]:
                    if alvo.startswith('https://'):
                        continue
                    caminho, _, ancora = alvo.partition('#')
                    destino = (p.parent / caminho).resolve() if caminho else p
                    destino = destino / 'index.html' if destino.is_dir() else destino
                    self.assertTrue(destino.is_file(), (p, alvo))
                    if ancora:
                        self.assertIn(ancora, ler(destino).ids, (p, alvo))
        for t, a in ler(self.previa / '404.html').tags:
            if t in ('a', 'link', 'img') and not (a.get('href') or '').startswith('#'):
                self.assertTrue((self.previa / (a.get('href') or a.get('src')).lstrip('/')).exists(), a)
        for f in re.findall(r'url\((.*?)\)', (SITE / 'estilo.css').read_text(encoding='utf-8')):
            self.assertTrue((self.final / f).exists(), f)

    def test_estrutura_acessivel(self):
        for p in [*self.paginas, self.previa / '404.html']:
            r = ler(p)
            nomes = [t for t, _ in r.tags]
            self.assertEqual((nomes.count('h1'), nomes.count('main')), (1, 1), p)
            niveis = [int(n[1]) for n in nomes if re.fullmatch(r'h[1-6]', n)]
            self.assertTrue(all(b <= a + 1 for a, b in zip(niveis, niveis[1:])), (p, niveis))
            rotulos = {a.get('for') for t, a in r.tags if t == 'label'}
            for t, a in r.tags:
                if t == 'img':
                    self.assertTrue({'alt', 'width', 'height'} <= a.keys())
                if t == 'svg':
                    self.assertTrue(a.get('aria-label'))
                if t in ('input', 'textarea') and 'id' in a:
                    self.assertIn(a['id'], rotulos)

    def test_sem_versao_nao_ha_o_que_baixar(self):
        texto = (self.previa / 'baixar/index.html').read_text(encoding='utf-8')
        self.assertIn(TEXTOS['pt']['v_nada'], texto)
        self.assertNotIn('Baixar para', texto)
        self.assertEqual(json.loads((SITE / 'versoes.json').read_text()), montar.ler_versoes(SITE / 'versoes.json'))

    def test_com_versoes_a_nova_vem_primeiro_e_as_antigas_continuam(self):
        texto = (self.final / 'baixar/index.html').read_text(encoding='utf-8')
        for parte in ('Versão 1.0.1', '15 de janeiro de 2027', 'Baixar para Linux', '52,3 MB', 'a' * 64, 'Versões anteriores', 'rabisco-1.0.0.tar.gz', 'Corrige &lt;b&gt;'):
            self.assertIn(parte, texto)
        self.assertIn('January 15, 2027', (self.final / 'en/download/index.html').read_text(encoding='utf-8'))

    def test_versoes_mal_escritas_sao_recusadas(self):
        arquivo = VERSOES[0]['arquivos'][0]
        ruins = [[{**VERSOES[0], 'arquivos': [{**arquivo, **m}]}] for m in ({'url': 'http://x.test/a'}, {'sha256': 'abc'}, {'sistema': 'amiga'}, {'bytes': 0})]
        for ruim in [*ruins, VERSOES[::-1], [{**VERSOES[0], 'notas': {'pt': ['x'], 'en': []}}]]:
            (self.pasta / 'v.json').write_text(json.dumps(ruim))
            with self.assertRaises(ValueError):
                montar.ler_versoes(self.pasta / 'v.json')

    def test_o_envio_so_abre_com_destino_e_contato(self):
        fechado = (self.previa / 'feedback/index.html').read_text(encoding='utf-8')
        aberto = (self.final / 'feedback/index.html').read_text(encoding='utf-8')
        self.assertIn(TEXTOS['pt']['fb_fechado'], fechado)
        self.assertIn('type="submit" disabled', fechado)
        self.assertNotIn(TEXTOS['pt']['fb_fechado'], aberto)
        self.assertNotIn('type="submit" disabled', aberto)
        self.assertIn('oi@exemplo.test', aberto)
        for ruim in ({'envio': '/api/feedback'}, {'envio': 'https://terceiro.test/f', 'contato': 'a@b.test'}, {'envio': '//terceiro.test/f', 'contato': 'a@b.test'}):
            with self.assertRaises(ValueError):
                montar.montar(self.pasta / 'x', ruim)

    def test_a_previa_fica_fora_dos_buscadores_e_a_final_entra(self):
        self.assertIn('noindex', (self.previa / 'index.html').read_text(encoding='utf-8'))
        self.assertIn('Disallow: /', (self.previa / 'robots.txt').read_text())
        final = (self.final / 'en/help/layers/index.html').read_text(encoding='utf-8')
        self.assertNotIn('noindex', final)
        self.assertIn(f'<link rel="canonical" href="{ENDERECO}/en/help/layers/">', final)
        self.assertIn(f'hreflang="pt-BR" href="{ENDERECO}/ajuda/camadas/"', final)
        self.assertEqual((self.final / 'sitemap.xml').read_text().count('<loc>'), 2 * len(CAMINHOS))

    def test_endereco_inseguro_e_pasta_alheia_sao_recusados(self):
        for ruim in ('http://exemplo.test', 'https://exemplo.test/pasta', 'https://a"b.test'):
            with self.assertRaises(ValueError):
                montar.montar(self.pasta / 'x', {'endereco': ruim})
        alheia = self.pasta / 'alheia'
        alheia.mkdir()
        (alheia / 'foto.png').write_text('x')
        with self.assertRaises(ValueError):
            montar.montar(alheia)
        self.assertTrue((alheia / 'foto.png').exists())


if __name__ == '__main__':
    unittest.main()
