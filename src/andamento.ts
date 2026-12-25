// O que existe e o que falta em cada release, como está no repositório do aplicativo.
// "pronto" é código escrito e testado; não quer dizer que a release já saiu.
export const ATUALIZADO = '2026-12-24';

export type Estado = 'pronto' | 'fazendo' | 'falta';
interface Texto {
  nome: string;
  estado: string;
  resumo: string;
  detalhe: string;
}
export interface Release {
  id: string;
  pt: Texto;
  en: Texto;
  partes: [Estado, string, string][];
}

export const RELEASES: Release[] = [
  {
    id: 'r1',
    pt: { nome: '1. No seu computador', estado: 'Em testes', resumo: 'O editor completo, sem internet e sem conta.', detalhe: 'É o que você vê nas capturas deste site. O instalador do Linux e o do macOS já passaram nos testes. O Rabisco sai junto para os três sistemas, então o que segura o lançamento é o Windows.' },
    en: { nome: '1. On your computer', estado: 'In testing', resumo: 'The whole editor, with no internet and no account.', detalhe: 'This is what you see in the captures on this site. The Linux and macOS installers have already passed their tests. Rabisco comes out for the three systems together, so what holds the launch is Windows.' },
    partes: [
      ['pronto', 'Pintura com seis pincéis', 'Painting with six brushes'],
      ['pronto', 'Curvas, formas e texto em vetor', 'Vector curves, shapes and text'],
      ['pronto', 'Camadas, grupos, máscaras e mesclagem', 'Layers, groups, masks and blending'],
      ['pronto', 'Seleção e filtros básicos', 'Selection and basic filters'],
      ['pronto', 'Importar e exportar', 'Import and export'],
      ['pronto', 'Gravação contínua e recuperação', 'Continuous saving and recovery'],
      ['pronto', 'Instalador do Linux', 'Linux installer'],
      ['fazendo', 'Instalador do Windows', 'Windows installer'],
      ['pronto', 'Instalador do macOS', 'macOS installer'],
      ['fazendo', 'Enviar feedback pelo aplicativo', 'Sending feedback from the app'],
      ['falta', 'Testes com canetas e placas de vídeo variadas', 'Tests with a range of pens and graphics cards'],
    ],
  },
  {
    id: 'r2',
    pt: { nome: '2. Na nuvem', estado: 'Código quase pronto', resumo: 'Conta opcional, para continuar em outro computador.', detalhe: 'O código está escrito e testado num computador só. Ainda não existe um servidor no ar, e o editor continua funcionando sem conta.' },
    en: { nome: '2. In the cloud', estado: 'Code nearly done', resumo: 'An optional account, to continue on another computer.', detalhe: 'The code is written and tested on a single computer. There is no live server yet, and the editor keeps working without an account.' },
    partes: [
      ['pronto', 'Conta opcional', 'Optional account'],
      ['pronto', 'Documentos e versões na nuvem', 'Documents and versions in the cloud'],
      ['pronto', 'Sincronização entre computadores', 'Sync between computers'],
      ['falta', 'Página para excluir a conta', 'Page to delete the account'],
      ['falta', 'Servidor no ar', 'Live server'],
      ['falta', 'Termos de uso e privacidade', 'Terms of use and privacy'],
    ],
  },
  {
    id: 'r3',
    pt: { nome: '3. Com outras pessoas', estado: 'Código quase pronto', resumo: 'Compartilhar, comentar e desenhar junto.', detalhe: 'Depende do servidor da release anterior para ser testada fora do nosso computador.' },
    en: { nome: '3. With other people', estado: 'Code nearly done', resumo: 'Share, comment and draw together.', detalhe: 'It depends on the server from the previous release to be tested outside our own computer.' },
    partes: [
      ['pronto', 'Compartilhar por convite ou link', 'Sharing by invitation or link'],
      ['pronto', 'Desenhar ao mesmo tempo', 'Drawing at the same time'],
      ['pronto', 'Comentários no desenho', 'Comments on the drawing'],
      ['falta', 'Sair de um documento compartilhado', 'Leaving a shared document'],
      ['falta', 'Testes com servidor real', 'Tests with a real server'],
    ],
  },
  {
    id: 'r4',
    pt: { nome: '4. Em outras telas', estado: 'No papel', resumo: 'Tablets, celulares e navegador.', detalhe: 'O projeto está rascunhado. O código ainda não começou.' },
    en: { nome: '4. On other screens', estado: 'On paper', resumo: 'Tablets, phones and the browser.', detalhe: 'The design is drafted. The code has not started.' },
    partes: [
      ['falta', 'iPad e tablets Android', 'iPad and Android tablets'],
      ['falta', 'Celulares', 'Phones'],
      ['falta', 'Navegador', 'Browser'],
      ['falta', 'Telas que se adaptam a cada tamanho', 'Screens that adapt to each size'],
      ['falta', 'Painéis personalizados', 'Custom panels'],
      ['falta', 'Mais idiomas e acessibilidade ampliada', 'More languages and wider accessibility'],
    ],
  },
  {
    id: 'r5',
    pt: { nome: '5. Mais fundo', estado: 'Em construção', resumo: 'Ferramentas para quem vive de desenhar.', detalhe: 'Uma parte foi adiantada e já está no editor em testes.' },
    en: { nome: '5. Going deeper', estado: 'In progress', resumo: 'Tools for people who draw for a living.', detalhe: 'Part of it came early and is already in the editor being tested.' },
    partes: [
      ['pronto', 'Abrir arquivos PSD', 'Opening PSD files'],
      ['pronto', 'Camadas de ajuste e filtros editáveis', 'Adjustment layers and editable filters'],
      ['pronto', 'Transformar imagem em vetor', 'Turning an image into vectors'],
      ['falta', 'Tipografia avançada', 'Advanced typography'],
      ['falta', 'Editor de pincéis', 'Brush editor'],
      ['falta', 'Plugins', 'Plugins'],
      ['falta', 'Cores para impressão (CMYK)', 'Print colors (CMYK)'],
    ],
  },
];

export const conta = (r: Release, modelo: string): string =>
  modelo.replace('{p}', String(r.partes.filter(([e]) => e === 'pronto').length)).replace('{n}', String(r.partes.length));
