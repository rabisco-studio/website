import assert from 'node:assert/strict';
import test from 'node:test';
import { carta, receber } from '../netlify/feedback.ts';

const BOM = { kind: 'problem', message: 'O <b>pincel</b> sumiu', version: '1.0.0', system: 'Windows 11', email: 'ana@exemplo.test', lang: 'pt-BR', website: '' };
const pedido = (corpo, tipo = 'application/json', method = 'POST') =>
  new Request('https://x.test/api/feedback', { method, headers: { 'content-type': tipo }, body: method === 'POST' ? (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)) : undefined });

test('a carta leva o que estava na tela, como texto', () => {
  const c = carta(BOM);
  assert.equal(c.assunto, '[Rabisco] Problema (1.0.0)');
  assert.match(c.texto, /^O <b>pincel<\/b> sumiu\n/);
  assert.match(c.texto, /Sistema: Windows 11/);
  assert.equal(c.responder, 'ana@exemplo.test');
  assert.equal('responder' in carta({ ...BOM, email: '' }), false);
});

test('uma quebra de linha não vira cabeçalho, e o que não confere é recusado', () => {
  assert.ok(!carta({ ...BOM, version: '1\r\nBcc: x@y.test' }).assunto.includes('\n'));
  for (const m of [{ message: ' ' }, { message: 'a'.repeat(5001) }, { kind: 'x' }, { kind: 'toString' }, { email: 'a@b.test, c@d.test' }, { email: 'a@b.test\nBcc: x@y.test' }, { version: 3 }])
    assert.equal(carta({ ...BOM, ...m }), null, JSON.stringify(m).slice(0, 60));
  assert.equal(carta(null), null);
});

test('só confirma o que foi entregue; robôs não chegam à caixa', async () => {
  const cartas = [];
  const guarda = async (c) => cartas.push(c);
  assert.equal((await receber(pedido(BOM), guarda)).status, 204);
  assert.equal(cartas.length, 1);
  assert.equal((await receber(pedido({ ...BOM, website: 'spam' }), guarda)).status, 204);
  assert.equal((await receber(pedido('{'), guarda)).status, 400);
  assert.equal((await receber(pedido(BOM, 'text/plain'), guarda)).status, 415);
  assert.equal((await receber(pedido(null, 'application/json', 'GET'), guarda)).status, 405);
  assert.equal((await receber(pedido('x'.repeat(40_001)), guarda)).status, 413);
  assert.equal(cartas.length, 1);
  const aviso = console.error;
  const registro = [];
  console.error = (...a) => registro.push(a.join(' '));
  assert.equal((await receber(pedido(BOM), async () => { throw new Error(BOM.message); })).status, 502);
  console.error = aviso;
  assert.ok(!registro.join().includes('pincel'));
});
