# Site do Rabisco

O site do produto, em português (`/`) e inglês (`/en/`): apresentação com amostras para experimentar, o que é e a história, funcionalidades, ajuda com tutorial, versões para baixar e feedback. Feito com [Astro](https://astro.build) e React; as páginas saem prontas em HTML. Precisa do Node 24.

```bash
npm ci
npm run dev      # mostra em http://localhost:4210 e atualiza ao salvar
npm test         # confere links, línguas, versões, formulário e segurança
npm run build    # confere os tipos e monta em dist/
```

| Para mudar | Edite |
|---|---|
| Uma página ou guia da ajuda | `src/content/paginas/pt/` e `en/` (texto simples; os mesmos blocos nas duas línguas) |
| Textos da página inicial, dos menus e do formulário | `src/textos.ts` |
| A página inicial | `src/components/Inicio.astro`, a história em `Historia.astro` e o tucano em `src/tucano.ts` |
| As amostras de pincel, vetor e camadas | `src/components/Oficina.tsx` |
| As releases e o andamento | `src/andamento.ts` (e a data `ATUALIZADO`) |
| As versões para baixar | `versoes.json` |
| Endereço do site, envio do feedback e contato | `site.json` |
| O visual e o movimento | `src/estilos/` |

## Branches e publicação

| Branch | Para quê |
|---|---|
| `develop` | O trabalho do dia a dia: textos, visual, testes. Não vai ao ar |
| `main` | O que está em <https://rabiscostudio.netlify.app>. O Netlify publica a cada mudança nela |

Para publicar, leve a `develop` à `main` por um pull request. O Netlify roda os testes antes de montar; se um falhar, o site no ar continua como estava. A configuração, com os cabeçalhos de segurança, está em `netlify.toml`.

## Publicar uma versão do Rabisco

Acrescente a versão no começo de `versoes.json`. A mais nova ganha os botões; as outras vão para "Versões anteriores".

```json
[{
  "versao": "1.0.0",
  "data": "2027-01-15",
  "notas": { "pt": ["Primeira versão."], "en": ["First version."] },
  "arquivos": [{ "sistema": "linux", "nome": "rabisco-1.0.0-linux-x86_64.tar.gz", "url": "https://…", "bytes": 52300000, "sha256": "…" }]
}]
```

`sistema` é `windows`, `macos` ou `linux`. A montagem recusa endereço sem `https`, SHA-256 incompleto e versões fora de ordem.

## Feedback

O aplicativo abre `/feedback/#v=1.0.0&os=Windows%2011&lang=pt` (ou `/en/feedback/…`). O que vem depois do `#` não chega ao site antes de a pessoa enviar (SPEC-041, no repositório `platform`).

`netlify/functions/feedback.ts` recebe em `/api/feedback`, confere tudo de novo (`netlify/feedback.ts`) e entrega a mensagem, em texto puro, na caixa de e-mail. São no máximo 5 envios por minuto de cada endereço de rede. No painel do Netlify, em **Environment variables**, ficam:

| Variável | O que é |
|---|---|
| `FEEDBACK_EMAIL` | A caixa do Gmail que recebe |
| `FEEDBACK_SENHA` | Uma senha de app dessa conta, nunca a senha da conta |

Nenhuma das duas entra no repositório, que é público. Sem elas, a página diz "Não foi enviado" e mantém o texto. Com `"envio": ""` em `site.json`, o formulário fica fechado, com aviso e um link para as Issues deste repositório. `"contato"` é opcional: um e-mail **público** para pedidos de exclusão; sem ele, o pedido é feito pelo próprio formulário.

As mensagens precisam ser apagadas da caixa em até 12 meses. Isso é feito à mão: no Gmail, busque `subject:"[Rabisco]" older_than:1y`.

O pedido é um `POST` em JSON com `kind` (`problem`, `idea` ou `other`), `message`, `version`, `system`, `email`, `lang` e `website`. Este último é a armadilha para robôs: se vier preenchido, descarte. Quem recebe precisa conferir tudo de novo e tratar a mensagem como texto, nunca como HTML. Resposta 2xx confirma; qualquer outra mostra "Não foi enviado" e mantém o texto.

## Regras

- Só descreve o que o produto faz ou o que está no plano, sem datas prometidas.
- As imagens `public/img/editor-*` e `public/img/passo-*` são capturas do aplicativo de verdade. Quando uma tela ou um atalho mudar, atualize a captura e o guia.
- Nada de terceiros: sem rastreadores, fontes ou scripts de fora. As fontes são Gabarito e Noto Sans, servidas pelo próprio site (SIL OFL 1.1, em `public/licencas/`).
- Todo movimento respeita quem pediu menos movimento no sistema, e a página funciona inteira sem ele.
- Nada de atributo `style` no HTML: a política de segurança das páginas bloqueia.

## Falta

Ícone definitivo e, antes de abrir o feedback, a caixa de e-mail, o programa que recebe as mensagens e a revisão do texto de privacidade.

## Apoio

Se o Rabisco te ajudou, [me paga um café no Ko-fi](https://ko-fi.com/dudapbrt) ☕

Desenvolvido por [Duda P. Brito](https://dudabrito.netlify.app/)
