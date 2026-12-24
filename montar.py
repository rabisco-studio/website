#!/usr/bin/env python3
"""Monta o site estático do Rabisco: HTML e CSS prontos, sem nada de fora. Só o formulário de feedback usa JavaScript.

Uso:
  python3 montar.py             # monta em dist/
  python3 montar.py --abrir     # monta e mostra em http://127.0.0.1:4210

Sem "endereco" em site.json, sai uma prévia, fora dos buscadores.

Só biblioteca padrão. Não publica nada: o resultado é uma pasta para enviar a qualquer hospedagem de arquivos.
"""
import argparse
import datetime
import functools
import html
import http.server
import json
import pathlib
import re
import shutil
import sys

AQUI = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(AQUI))
from textos import CAMINHOS, FORMATOS, TEXTOS  # noqa: E402

COPIAR = ['estilo.css', 'feedback.js', 'img', 'fonte']
GUIAS = [k for k in CAMINHOS if k.startswith('ajuda/')]
MENU = ['sobre', 'funcionalidades', 'ajuda', 'baixar', 'feedback']
SISTEMAS = {'windows': 'Windows', 'macos': 'macOS', 'linux': 'Linux'}
esc = html.escape


def dentro_do_svg(texto):
    return re.search(r'<svg[^>]*>(.*)</svg>', texto, re.S).group(1)


def heroi(t):
    """O tucano com o bico em edição, como vetor, e a asa com traços de pincel."""
    passaro = dentro_do_svg((AQUI / 'img/tucano.svg').read_text(encoding='utf-8'))
    pontos = [(560, 235), (850, 300), (850, 430), (600, 372)]
    alcas = [((560, 235), (660, 165)), ((850, 300), (800, 190)), ((850, 300), (872, 350)), ((850, 430), (815, 385)), ((600, 372), (565, 340))]
    linhas = ''.join(f'<path d="M{a[0]} {a[1]}L{b[0]} {b[1]}"/>' for a, b in alcas)
    bolas = ''.join(f'<circle cx="{b[0]}" cy="{b[1]}" r="7"/>' for _, b in alcas)
    quadros = ''.join(f'<rect x="{x - 9}" y="{y - 9}" width="18" height="18"/>' for x, y in pontos)
    pena = ''.join(f'<path d="M{306 + k * 9} {470 + k * 27}q-22 34 {30 + k} {66 + k}"/>' for k in range(7))
    folha = ''.join(f'<path d="M{120 - k % 2 * 3} {335 + k * 38}q-24 8 -42 30"/>' for k in range(5))
    e = {k: html.escape(t[k]) for k in ('alt_heroi', 'vetor_rotulo', 'pintura_rotulo')}
    return (f'<svg viewBox="30 40 900 860" role="img" aria-label="{e["alt_heroi"]}">{passaro}'
            f'<g fill="none" stroke-linecap="round"><g stroke="#8fa9c4" stroke-width="7" opacity=".9">{pena}</g><g stroke="#8fcba8" stroke-width="6">{folha}</g></g>'
            '<path d="M560 235C660 165 800 190 850 300C872 350 868 400 850 430C815 385 735 368 600 372C565 340 548 285 560 235Z" fill="none" stroke="#fff" stroke-width="9"/>'
            '<path d="M560 235C660 165 800 190 850 300C872 350 868 400 850 430C815 385 735 368 600 372C565 340 548 285 560 235Z" fill="none" stroke="#1d5bbf" stroke-width="4"/>'
            f'<g stroke="#1d5bbf" stroke-width="3">{linhas}</g><g fill="#1d5bbf" stroke="#fff" stroke-width="3">{bolas}</g><g fill="#fff" stroke="#1d5bbf" stroke-width="4">{quadros}</g>'
            '<g font-size="30" font-weight="700" fill="#fff"><path d="M722 132L712 182" stroke="#fff" stroke-width="3"/>'
            f'<text x="728" y="120" text-anchor="middle">{e["vetor_rotulo"]}</text>'
            f'<path d="M306 540L128 652" stroke="#fff" stroke-width="3"/><text x="112" y="686" text-anchor="middle">{e["pintura_rotulo"]}</text></g></svg>')


def figura(alt, conteudo):
    return f'<svg viewBox="0 0 400 260" role="img" aria-label="{html.escape(alt)}">{conteudo}</svg>'


ONDA = 'q42 -44 84 0t84 0t84 0t52 -14'


def figuras(t):
    pintar = (f'<g fill="none" stroke-linecap="round"><path d="M48 56{ONDA}" stroke="#1b2430" stroke-width="4" stroke-dasharray="1 5" opacity=".55"/><path d="M48 56{ONDA}" stroke="#1b2430" stroke-width="3"/>'
              f'<path d="M48 104{ONDA}" stroke="#30638e" stroke-width="9"/>'
              f'<path d="M48 156{ONDA}" stroke="#d1495b" stroke-width="34" opacity=".12"/><path d="M48 156{ONDA}" stroke="#d1495b" stroke-width="24" opacity=".2"/><path d="M48 156{ONDA}" stroke="#d1495b" stroke-width="13" opacity=".35"/>'
              f'<path d="M48 214{ONDA}" stroke="#3c8a62" stroke-width="22" stroke-linecap="butt" opacity=".75"/></g>')
    estrela = [(110, 50), (131, 101), (186, 105), (144, 141), (157, 195), (110, 166), (63, 195), (76, 141), (34, 105), (89, 101)]
    d = 'M' + 'L'.join(f'{x} {y}' for x, y in estrela) + 'Z'
    vetor = (f'<path d="{d}" fill="#d1495b"/><path d="{d}" fill="none" stroke="#1d5bbf" stroke-width="3"/><g fill="#fff" stroke="#1d5bbf" stroke-width="3">'
             + ''.join(f'<rect x="{x - 5}" y="{y - 5}" width="10" height="10"/>' for x, y in estrela)
             + '</g><path d="M232 82h72a52 52 0 1 1 -14 100h-58z" fill="#30638e"/><path d="M232 82h72a52 52 0 1 1 -14 100h-58z" fill="none" stroke="#1d5bbf" stroke-width="3"/>'
             '<g fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 6"><path d="M304 82v100M290 182a52 52 0 0 1 14 -100"/></g>')
    plano = 'M200 {a}L350 {b}L200 {c}L50 {b}Z'
    def camada(y, cor, dentro):
        return f'<path d="{plano.format(a=y, b=y + 56, c=y + 112)}" fill="{cor}" stroke="#1b2430" stroke-width="3" stroke-linejoin="round"/>{dentro}'
    juntar = (camada(134, '#dfe9f2', '<ellipse cx="200" cy="190" rx="66" ry="25" fill="#edae49"/><path d="M160 200q34 -44 86 -22q-26 40 -86 22z" fill="#2f6f4f"/>')
              + camada(74, '#f3f6f9', '<ellipse cx="200" cy="130" rx="66" ry="25" fill="#edae49" stroke="#1d5bbf" stroke-width="3"/>')
              + camada(14, '#ffffff', '<path d="M160 80q34 -44 86 -22q-26 40 -86 22z" fill="#2f6f4f"/><path d="M168 78q34 -10 70 -17" fill="none" stroke="#8fcba8" stroke-width="4" stroke-linecap="round"/>'))
    return {'fig_pintar': figura(t['pintar_alt'], pintar), 'fig_vetor': figura(t['vetor_alt'], vetor), 'fig_juntar': figura(t['juntar_alt'], juntar)}


def endereco_de(pagina, lingua):
    return CAMINHOS[pagina][0 if lingua == 'pt' else 1]


def relativo(de, alvo, lingua):
    """Do caminho escrito no texto (/ajuda/pintar/, /#situacao) ao endereço relativo, para o site abrir em qualquer pasta."""
    caminho, _, ancora = alvo.partition('#')
    pagina = caminho.strip('/') or 'inicio'
    if pagina not in CAMINHOS:
        raise ValueError(f'link para uma página que não existe: {alvo}')
    return (raiz(de, lingua) + endereco_de(pagina, lingua) or './') + (f'#{ancora}' if ancora else '')


def raiz(pagina, lingua):
    return '../' * endereco_de(pagina, lingua).count('/')


def na_linha(texto, de, lingua):
    """Negrito, código, teclas e links. O resto sai como texto."""
    teclas = []

    def tecla(m):
        teclas.append('<span class="teclas">' + '+'.join(f'<kbd>{esc(k)}</kbd>' for k in re.split(r'(?<=.)\+(?=.)', m[1].strip())) + '</span>')
        return f'\0{len(teclas) - 1}\0'
    t = esc(re.sub(r'\[\[(.+?)\]\](?!\])', tecla, texto), quote=False)
    t = re.sub(r'`(.+?)`', r'<code>\1</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'\[([^\]]+)\]\((/[^)]*)\)', lambda m: f'<a href="{relativo(de, m[2], lingua)}">{m[1]}</a>', t)
    return re.sub('\0(\\d+)\0', lambda m: teclas[int(m[1])], t)


def ancora(texto):
    return re.sub(r'[^\w]+', '-', re.sub(r'[*`\[\]]', '', texto).lower()).strip('-')


def corpo_md(texto, de, lingua, especiais):
    """Um Markdown reduzido: títulos, parágrafos, listas, tabelas, avisos, imagens e os blocos `:: nome`."""
    dentro = functools.partial(na_linha, de=de, lingua=lingua)
    saida = []
    for bloco in re.split(r'\n{2,}', re.sub(r'^(## .+)\n', r'\1\n\n', texto.strip(), flags=re.M)):
        linhas = bloco.split('\n')
        if bloco.startswith('## '):
            saida.append(f'<h2 id="{ancora(bloco[3:])}">{dentro(bloco[3:])}</h2>')
        elif bloco.startswith(':: '):
            saida.append(especiais[bloco[3:]]())
        elif bloco.startswith('> '):
            saida.append('<p class="nota">' + dentro(' '.join(x[2:] for x in linhas)) + '</p>')
        elif bloco.startswith('!['):
            alt, nome = re.fullmatch(r'!\[(.+?)\]\(([\w-]+)\)', bloco).groups()
            r = raiz(de, lingua)
            saida.append(f'<a class="captura" href="{r}img/{nome}-{lingua}.webp"><img src="{r}img/{nome}-{lingua}.webp" width="1600" height="1000" alt="{esc(alt)}" loading="lazy"></a>')
        elif bloco.startswith('|'):
            cel = [[dentro(c.strip()) for c in x.strip('|').split('|')] for x in linhas]
            topo = ''.join(f'<th scope="col">{c}</th>' for c in cel[0])
            corpo = ''.join('<tr>' + f'<th scope="row">{c[0]}</th>' + ''.join(f'<td>{x}</td>' for x in c[1:]) + '</tr>\n' for c in cel[2:])
            saida.append(f'<table><thead><tr>{topo}</tr></thead><tbody>\n{corpo}</tbody></table>')
        elif re.match(r'- |\d+\. ', bloco):
            tipo = 'ul' if bloco[0] == '-' else 'ol'
            saida.append(f'<{tipo}>' + ''.join(f'<li>{dentro(re.sub(r"^(- |[0-9]+[.] )", "", x))}</li>' for x in linhas) + f'</{tipo}>')
        else:
            saida.append(f'<p>{dentro(" ".join(linhas))}</p>')
    return '\n'.join(saida)


def formatos(t):
    def marca(v):
        return f'<td{"" if v else " class=nao"}>{t["sim" if v else "nao"]}</td>'
    linhas = '\n'.join(f'<tr><th scope="row">{n}</th>{marca(a)}{marca(b)}</tr>' for n, a, b in FORMATOS)
    return (f'<table><caption>{t["fmt_cap"]}</caption><thead><tr><th scope="col">{t["fmt_formato"]}</th><th scope="col">{t["fmt_abre"]}</th>'
            f'<th scope="col">{t["fmt_salva"]}</th></tr></thead><tbody>\n{linhas}\n</tbody></table>')


def ler_versoes(caminho):
    """As versões publicadas, da mais nova para a mais antiga. Recusa o que não daria para baixar com segurança."""
    versoes = json.loads(caminho.read_text(encoding='utf-8'))
    for v in versoes:
        datetime.date.fromisoformat(v['data'])
        if not re.fullmatch(r'\d+\.\d+\.\d+', v['versao']) or not v['notas']['pt'] or not v['notas']['en'] or not v['arquivos']:
            raise ValueError(f'versão incompleta em versoes.json: {v["versao"]}')
        for a in v['arquivos']:
            if a['sistema'] not in SISTEMAS or not a['url'].startswith('https://') or not re.fullmatch(r'[0-9a-f]{64}', a['sha256']) or a['bytes'] <= 0:
                raise ValueError(f'arquivo inválido em versoes.json: {a["nome"]}')
    numeros = [tuple(map(int, v['versao'].split('.'))) for v in versoes]
    if numeros != sorted(set(numeros), reverse=True):
        raise ValueError('versoes.json precisa ir da versão mais nova para a mais antiga, sem repetir')
    return versoes


def dia(iso, lingua):
    d = datetime.date.fromisoformat(iso)
    meses = {'pt': 'janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro',
             'en': 'January February March April May June July August September October November December'}[lingua].split()
    m = meses[d.month - 1]
    return f'{d.day} de {m} de {d.year}' if lingua == 'pt' else f'{m} {d.day}, {d.year}'


def baixar(t, lingua, versoes):
    if not versoes:
        itens = ''.join(f'<li><h3>{n}</h3><span>{t["v_prep"]}</span><p>{t["v_" + s]}</p></li>' for s, n in SISTEMAS.items())
        return f'<h2 id="versao">{t["v_nada"]}</h2><p>{t["v_nada_p"]}</p><ul class="sistemas">{itens}</ul>'
    nova = versoes[0]

    def arquivo(a):
        mega = f'{a["bytes"] / 1e6:.1f} MB'
        return (f'<li><h3>{SISTEMAS[a["sistema"]]}</h3><p><a class="botao" href="{esc(a["url"])}">{t["v_baixar"].format(s=SISTEMAS[a["sistema"]])}</a></p>'
                f'<p>{esc(a["nome"])}, {mega.replace(".", ",") if lingua == "pt" else mega}</p><p class="codigo">SHA-256: <code>{a["sha256"]}</code></p></li>')
    saida = (f'<h2 id="versao">{t["v_atual"].format(v=nova["versao"])}</h2><p>{t["v_data"].format(d=dia(nova["data"], lingua))}</p>'
             f'<ul class="sistemas">{"".join(map(arquivo, nova["arquivos"]))}</ul>'
             f'<h2 id="mudou">{t["v_novo"]}</h2><ul>{"".join(f"<li>{esc(n)}</li>" for n in nova["notas"][lingua])}</ul>')
    if versoes[1:]:
        linhas = ''.join(f'<tr><th scope="row">{v["versao"]}</th><td>{dia(v["data"], lingua)}</td><td>'
                         + '<br>'.join(f'<a href="{esc(a["url"])}">{SISTEMAS[a["sistema"]]}</a>' for a in v['arquivos']) + '</td></tr>' for v in versoes[1:])
        saida += (f'<h2 id="anteriores">{t["v_antes"]}</h2><table><thead><tr><th scope="col">{t["v_versao"]}</th><th scope="col">{t["v_quando"]}</th>'
                  f'<th scope="col">{t["v_arquivos"]}</th></tr></thead><tbody>{linhas}</tbody></table>')
    return saida


def formulario(t, site):
    aberto = bool(site['envio'])
    e = {k: esc(v) for k, v in t.items() if k.startswith('fb_')}

    def campo(i, rotulo, controle, ajuda):
        return f'<div class="campo"><label for="{i}">{rotulo}</label>{controle}<p id="{i}-h" class="dica" aria-live="polite">{ajuda}</p></div>'
    tipos = ''.join(f'<label class="opcao"><input type="radio" name="kind" value="{k}"{" checked" if k == "problem" else ""}>{e["fb_" + k]}</label>' for k in ('problem', 'idea', 'other'))
    return (('' if aberto else f'<p class="nota">{e["fb_fechado"]}</p>') + f'<noscript><p class="nota">{e["fb_nojs"]}</p></noscript>'
            f'<form class="feedback" novalidate data-envio="{esc(site["envio"])}" data-enviando="{e["fb_sending"]}">'
            f'<fieldset><legend>{e["fb_kind"]}</legend>{tipos}</fieldset>'
            + campo('fb-msg', e['fb_msg'], f'<textarea id="fb-msg" rows="7" maxlength="5000" required aria-describedby="fb-msg-h" data-erro="{e["fb_msg_e"]}"></textarea>', e['fb_msg_h'])
            + f'<fieldset aria-describedby="fb-seen-h"><legend>{e["fb_seen"]}</legend><p id="fb-seen-h" class="dica">{e["fb_seen_h"]}</p><div class="par">'
            f'<div class="campo"><label for="fb-ver">{e["fb_ver"]}</label><input id="fb-ver" maxlength="80" autocomplete="off"></div>'
            f'<div class="campo"><label for="fb-os">{e["fb_os"]}</label><input id="fb-os" maxlength="80" autocomplete="off"></div></div></fieldset>'
            + campo('fb-mail', e['fb_mail'], f'<input id="fb-mail" type="email" maxlength="254" autocomplete="email" aria-describedby="fb-mail-h" data-erro="{e["fb_mail_e"]}">', e['fb_mail_h'])
            + f'<div class="armadilha" aria-hidden="true"><label>{e["fb_vazio"]}<input name="website" tabindex="-1" autocomplete="off"></label></div>'
            f'<p>{e["fb_priv"]}{" " + esc(t["fb_contato"].format(c=site["contato"])) if site["contato"] else ""}</p>'
            f'<p id="fb-falha" class="erro" role="alert" hidden>{e["fb_fail"]}</p>'
            f'<p><button class="botao" type="submit"{"" if aberto else " disabled"}>{e["fb_send"]}</button></p></form>'
            f'<div id="fb-feito" tabindex="-1" role="status" hidden><h2>{e["fb_done"]}</h2><p>{e["fb_done_p"]}</p><p><button class="botao" id="fb-outra" type="button">{e["fb_more"]}</button></p></div>')


def publicacao(pagina, lingua, titulo, resumo, endereco):
    """Sem endereço, a página é uma prévia e fica fora dos buscadores."""
    if not endereco:
        return '<meta name="robots" content="noindex">\n'
    u = {x: f'{endereco}/{endereco_de(pagina, x)}' for x in TEXTOS}
    return (f'<link rel="canonical" href="{u[lingua]}">\n<link rel="alternate" hreflang="pt-BR" href="{u["pt"]}">\n<link rel="alternate" hreflang="en" href="{u["en"]}">\n'
            f'<link rel="alternate" hreflang="x-default" href="{u["en"]}">\n<meta property="og:type" content="website">\n<meta property="og:url" content="{u[lingua]}">\n'
            f'<meta property="og:title" content="{esc(titulo)}">\n<meta property="og:description" content="{esc(resumo)}">\n'
            f'<meta property="og:image" content="{endereco}/img/compartilhar.png">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n'
            f'<meta property="og:image:alt" content="{esc(TEXTOS[lingua]["alt_heroi"])}">\n<meta name="twitter:card" content="summary_large_image">\n')


def moldura(pagina, lingua, titulo, resumo, miolo, endereco, classe='azul', r=None):
    """Cabeçalho, menu e rodapé, iguais em todas as páginas."""
    t = TEXTOS[lingua]
    r = raiz(pagina, lingua) if r is None else r
    outra = 'en' if lingua == 'pt' else 'pt'

    def link(p, x=lingua):
        return (r + endereco_de(p, x)) or './'

    def item(p):
        aqui = ' aria-current="page"' if p == pagina else ' aria-current="true"' if pagina.startswith(p + '/') else ''
        return f'<a href="{link(p)}"{aqui}>{esc(t["m_" + p])}</a>'
    form = pagina == 'feedback'
    csp = "default-src 'none'; img-src 'self'; style-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'" + ("; script-src 'self'; connect-src 'self'" if form else '')
    return f'''<!DOCTYPE html>
<html lang="{t["lingua"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{esc(titulo)}</title>
<meta name="description" content="{esc(resumo)}">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#30638e">
{publicacao(pagina, lingua, titulo, resumo, endereco) if pagina != "404" else '<meta name="robots" content="noindex">'}
<link rel="icon" href="{r}img/icone.svg" type="image/svg+xml">
<link rel="stylesheet" href="{r}estilo.css">
{f'<script src="{r}feedback.js" type="module"></script>' if form else ""}
</head>
<body id="inicio">
<a class="pular" href="#conteudo">{t["pular"]}</a>
<header class="azul"><div class="faixa topo">
<a class="marca" href="{link("inicio")}"><img src="{r}img/icone.svg" alt="" width="36" height="36">Rabisco</a>
<nav aria-label="{t["menu"]}">{"".join(map(item, MENU))}<a href="{link(pagina if pagina in CAMINHOS else "inicio", outra)}" lang="{t["outra_lingua"]}" hreflang="{t["outra_lingua"]}">{t["outra_nome"]}</a></nav>
</div></header>
<main id="conteudo" tabindex="-1">
{miolo}
</main>
<div class="noite"><footer class="faixa"><span class="marca"><img src="{r}img/icone.svg" alt="" width="28" height="28">Rabisco</span><span>{t["rodape"]}</span><a href="#inicio">{t["topo"]}</a></footer></div>
</body>
</html>
'''


def inicio(lingua, endereco):
    t = TEXTOS[lingua]
    prontos = {'arquivo': lingua, 'raiz': raiz('inicio', lingua), 'formatos': formatos(t), **figuras(t), **{f'u_{p}': relativo('inicio', f'/{p}/', lingua) for p in CAMINHOS if p != 'inicio'}}
    prontos['etapas'] = '\n'.join(f'<li><h3>{esc(t[f"et{i}_h"])}</h3><span>{esc(t[f"et{i}_s"])}</span><p>{esc(t[f"et{i}_p"])}</p></li>' for i in range(1, 6))
    modelo = (AQUI / 'inicio.html').read_text(encoding='utf-8')
    resto = re.sub(r'\{\{([\w/-]+)\}\}', lambda m: prontos[m[1]] if m[1] in prontos else esc(t[m[1]]), modelo)
    topo = (f'<div class="azul"><section class="faixa heroi"><div><h1>{esc(t["h1"])}</h1><p class="intro">{esc(t["intro"])}</p>'
            f'<p><a class="botao" href="#recursos">{esc(t["ver"])}</a></p><p class="aviso">{esc(t["aviso"])}</p></div>{heroi(t)}</section></div>')
    return moldura('inicio', lingua, t['titulo'], t['descricao'], topo + resto, endereco)


def pagina_md(pagina, lingua, site, versoes):
    t = TEXTOS[lingua]
    arquivo = AQUI / 'conteudo' / lingua / f'{"ajuda/index" if pagina == "ajuda" else pagina}.md'
    cabeca, _, texto = arquivo.read_text(encoding='utf-8').partition('\n\n')
    titulo, resumo = cabeca.removeprefix('# ').split('\n')

    def guias():
        return '<ul class="guias">' + ''.join(f'<li><a href="{relativo(pagina, f"/{g}/", lingua)}">{esc(t["g_" + g[6:]])}</a><p>{esc(resumo_de(g, lingua))}</p></li>' for g in GUIAS) + '</ul>'
    miolo = corpo_md(texto, pagina, lingua, {'formatos': lambda: formatos(t), 'versoes': lambda: baixar(t, lingua, versoes), 'feedback': lambda: formulario(t, site), 'guias': guias})
    topo = f'<div class="azul"><div class="faixa titulo"><h1>{esc(titulo)}</h1><p class="intro">{esc(resumo)}</p></div></div>'
    if pagina in GUIAS:
        i = GUIAS.index(pagina)
        lista = ''.join(f'<li><a href="{relativo(pagina, f"/{g}/", lingua)}"{" aria-current=page" if g == pagina else ""}>{esc(t["g_" + g[6:]])}</a></li>' for g in GUIAS)
        vizinhos = ''.join(f'<a href="{relativo(pagina, f"/{GUIAS[j]}/", lingua)}"><span>{t[r]}</span>{esc(t["g_" + GUIAS[j][6:]])}</a>' for j, r in ((i - 1, 'anterior'), (i + 1, 'proximo')) if 0 <= j < len(GUIAS))
        miolo = f'<div class="faixa guia"><nav class="indice" aria-label="{t["nesta"]}"><ul>{lista}</ul></nav><article class="texto">{miolo}<div class="vizinhos">{vizinhos}</div></article></div>'
    else:
        miolo = f'<div class="faixa"><div class="texto">{miolo}</div></div>'
    return moldura(pagina, lingua, f'{titulo} | Rabisco' if 'Rabisco' not in titulo else titulo, resumo, topo + miolo, site['endereco'])


def resumo_de(pagina, lingua):
    return (AQUI / 'conteudo' / lingua / f'{pagina}.md').read_text(encoding='utf-8').split('\n')[1]


def perdida():
    """A 404 é servida em qualquer caminho, então os endereços dela partem da raiz do domínio."""
    p, i = TEXTOS['pt'], TEXTOS['en']
    miolo = (f'<div class="faixa"><div class="texto"><h1>{p["e404_t"]}</h1><p>{p["e404_p"]}</p><p><a class="botao" href="/">{p["e404_a"]}</a></p>'
             f'<div lang="en"><h2>{i["e404_t"]}</h2><p>{i["e404_p"]}</p><p><a class="botao" href="/en/">{i["e404_a"]}</a></p></div></div></div>')
    return moldura('404', 'pt', f'{p["e404_t"]} | {i["e404_t"]}', p['e404_p'], miolo, '', r='/')


def montar(saida, site=None, versoes=None):
    site = {'endereco': '', 'envio': '', 'contato': '', **(site or {})}
    site['endereco'] = endereco = site['endereco'].rstrip('/')
    if endereco and not re.fullmatch(r'https://[a-z0-9.-]+', endereco):
        raise ValueError('o endereço precisa ser https e ficar na raiz do domínio')
    if site['envio'] and (not re.fullmatch(r'/[\w/-]+', site['envio']) or not site['contato']):
        raise ValueError('para abrir o envio, use um caminho do próprio site (como /api/feedback) e preencha o contato para pedidos de exclusão')
    saida = pathlib.Path(saida)
    if saida.exists():
        # Só apaga o que este programa montou.
        if any(saida.iterdir()) and not (saida / '.montado').exists():
            raise ValueError(f'{saida} tem arquivos que não são deste programa')
        shutil.rmtree(saida)
    saida.mkdir(parents=True)
    (saida / '.montado').write_text('')
    for nome in COPIAR:
        (shutil.copytree if (AQUI / nome).is_dir() else shutil.copy)(AQUI / nome, saida / nome)
    for lingua in TEXTOS:
        for pagina in CAMINHOS:
            destino = saida / endereco_de(pagina, lingua) / 'index.html'
            destino.parent.mkdir(parents=True, exist_ok=True)
            destino.write_text(inicio(lingua, endereco) if pagina == 'inicio' else pagina_md(pagina, lingua, site, versoes or []), encoding='utf-8')
    (saida / '404.html').write_text(perdida(), encoding='utf-8')
    if endereco:
        urls = ''.join(f'<url><loc>{endereco}/{endereco_de(p, x)}</loc></url>' for p in CAMINHOS for x in TEXTOS)
        (saida / 'robots.txt').write_text(f'User-agent: *\nAllow: /\nSitemap: {endereco}/sitemap.xml\n')
        (saida / 'sitemap.xml').write_text(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>\n')
    else:
        (saida / 'robots.txt').write_text('User-agent: *\nDisallow: /\n')


if __name__ == '__main__':
    p = argparse.ArgumentParser(description='Monta o site estático do Rabisco.')
    p.add_argument('--saida', default=str(AQUI / 'dist'))
    p.add_argument('--abrir', action='store_true', help='depois de montar, serve em http://127.0.0.1:4210')
    a = p.parse_args()
    try:
        montar(a.saida, json.loads((AQUI / 'site.json').read_text(encoding='utf-8')), ler_versoes(AQUI / 'versoes.json'))
    except (ValueError, KeyError) as e:
        sys.exit(f'ERRO: {e}')
    print(f'site montado em {a.saida}')
    if a.abrir:
        print('abra http://127.0.0.1:4210 (Ctrl+C encerra)', flush=True)
        try:
            http.server.ThreadingHTTPServer(('127.0.0.1', 4210), functools.partial(http.server.SimpleHTTPRequestHandler, directory=a.saida)).serve_forever()
        except KeyboardInterrupt:
            pass
