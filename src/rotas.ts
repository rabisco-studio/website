// Endereço de cada página, em português e em inglês. O nome é o do arquivo em src/content/paginas/<língua>/.
import type { Lingua } from './textos';

export const CAMINHOS = {
  inicio: ["/", "/en/"],
  funcionalidades: ["/funcionalidades/", "/en/features/"],
  sobre: ["/sobre/", "/en/about/"],
  andamento: ["/andamento/", "/en/progress/"],
  baixar: ["/baixar/", "/en/download/"],
  feedback: ["/feedback/", "/en/feedback/"],
  ajuda: ["/ajuda/", "/en/help/"],
  "ajuda/primeiro-desenho": ["/ajuda/primeiro-desenho/", "/en/help/first-drawing/"],
  "ajuda/pintar": ["/ajuda/pintar/", "/en/help/painting/"],
  "ajuda/vetor": ["/ajuda/vetor/", "/en/help/vector/"],
  "ajuda/camadas": ["/ajuda/camadas/", "/en/help/layers/"],
  "ajuda/selecao": ["/ajuda/selecao/", "/en/help/selection/"],
  "ajuda/arquivos": ["/ajuda/arquivos/", "/en/help/files/"],
  "ajuda/atalhos": ["/ajuda/atalhos/", "/en/help/shortcuts/"],
  "ajuda/problemas": ["/ajuda/problemas/", "/en/help/problems/"],
} as const;

export type Pagina = keyof typeof CAMINHOS;
export const PAGINAS = Object.keys(CAMINHOS) as Pagina[];
export const GUIAS = PAGINAS.filter((p) => p.startsWith('ajuda/'));
export const MENU: Pagina[] = ['sobre', 'funcionalidades', 'andamento', 'ajuda', 'baixar', 'feedback'];

export const caminho = (pagina: Pagina, lingua: Lingua): string => CAMINHOS[pagina][lingua === 'pt' ? 0 : 1];

/** Do endereço escrito no texto, sempre em português (/ajuda/pintar/, /#situacao), ao da língua da página. */
export function alvo(escrito: string, lingua: Lingua): string {
  const [endereco, ancora] = escrito.split('#');
  const pagina = (endereco.replace(/^\/|\/$/g, '') || 'inicio') as Pagina;
  if (!(pagina in CAMINHOS)) throw new Error(`link para uma página que não existe: ${escrito}`);
  return caminho(pagina, lingua) + (ancora ? `#${ancora}` : '');
}
