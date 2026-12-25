// O que o formulário manda, conferido de novo antes de virar um e-mail de texto puro (SPEC-041, no repositório platform).
export interface Carta {
  assunto: string;
  texto: string;
  responder?: string;
}

const TIPOS = new Map<unknown, string>([['problem', 'Problema'], ['idea', 'Ideia'], ['other', 'Outra coisa']]);
const EMAIL = /^[^\s@<>,;:"()[\]\\]+@[^\s@<>,;:"()[\]\\]+\.[^\s@<>,;:"()[\]\\]+$/;

/** A carta a entregar; 'robo' se a armadilha veio preenchida; nulo se algo não confere. */
export function carta(corpo: unknown): Carta | 'robo' | null {
  if (typeof corpo !== 'object' || corpo === null) return null;
  const v = corpo as Record<string, unknown>;
  const campo = (nome: string, max: number): string | null => {
    const x = v[nome] ?? '';
    return typeof x === 'string' && x.length <= max ? x.trim() : null;
  };
  const linha = (nome: string, max: number) => campo(nome, max)?.replace(/[\p{Cc}\u2028\u2029]+/gu, ' ') ?? null;
  if (campo('website', 1000) !== '') return 'robo';
  const tipo = TIPOS.get(v.kind);
  const mensagem = campo('message', 5000);
  const versao = linha('version', 80);
  const sistema = linha('system', 80);
  const lingua = linha('lang', 10);
  const email = campo('email', 254);
  if (!tipo || !mensagem || versao === null || sistema === null || lingua === null || email === null) return null;
  if (email && !EMAIL.test(email)) return null;
  return {
    assunto: `[Rabisco] ${tipo}${versao && ` (${versao})`}`,
    texto: [
      mensagem,
      '',
      '--',
      `Versão: ${versao || 'não informada'}`,
      `Sistema: ${sistema || 'não informado'}`,
      `Idioma: ${lingua || 'não informado'}`,
      `Resposta para: ${email || 'não pediu resposta'}`,
    ].join('\n'),
    ...(email && { responder: email }),
  };
}

const resposta = (status: number) => new Response(null, { status, headers: { 'Cache-Control': 'no-store' } });

/** Só confirma depois que o correio aceitou a carta. */
export async function receber(pedido: Request, entregar: (c: Carta) => Promise<unknown>): Promise<Response> {
  if (pedido.method !== 'POST') return resposta(405);
  // Só JSON: um formulário de outro site não consegue mandar este tipo sem a permissão que não damos.
  if (!pedido.headers.get('content-type')?.startsWith('application/json')) return resposta(415);
  const bruto = await pedido.text();
  if (bruto.length > 40_000) return resposta(413);
  let corpo: unknown;
  try {
    corpo = JSON.parse(bruto);
  } catch {
    return resposta(400);
  }
  const c = carta(corpo);
  if (c === 'robo') return resposta(204);
  if (!c) return resposta(400);
  try {
    await entregar(c);
    return resposta(204);
  } catch (e) {
    // O registro não leva a mensagem nem endereços.
    console.error('feedback não entregue:', (e as { code?: string }).code ?? 'erro');
    return resposta(502);
  }
}
