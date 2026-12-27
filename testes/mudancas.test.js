import test from 'node:test';
import assert from 'node:assert/strict';
import { mudancasDaCarta, fichaDeAtributos, fichaCom, emLinhas, quebrar } from '../src/sistemas/mudancas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { aplicarCarta } from '../src/sistemas/cartas.js';
import { bonusDe } from '../src/sistemas/equipamentos.js';
import { larguraDe } from '../src/arte/fonte.js';
import { PODERES } from '../src/dados/poderes.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { AMULETOS, RESERVAS } from '../src/dados/amuletos.js';
import { TRACOS } from '../src/dados/tracos.js';
import { EMBLEMAS } from '../src/dados/emblemas.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';
import { Grade } from '../src/sistemas/grade.js';
import { DICAS } from '../src/dados/dicas.js';
import { MODELOS } from '../src/dados/equipamentos.js';

const TODOS = { ...PODERES, ...FUSOES };
const LINHA = 212; // espaço do texto numa linha de carta

test('todo nível de todo poder mostra só o que mudou, em até três linhas', () => {
  for (const [id, d] of Object.entries(TODOS)) {
    for (let nivel = 2; nivel <= d.niveis.length; nivel++) {
      const m = mudancasDaCarta({ tipo: 'poder', id, nivel }, criarEstado());
      assert.ok(m.length, `${id} ${nivel} não muda nada`);
      for (const q of m) assert.ok(q.antes && q.depois && q.antes !== q.depois, `${id}: ${JSON.stringify(q)}`);
      const linhas = emLinhas(m, LINHA);
      assert.ok(linhas.length <= 3, `${id} ${nivel}: ${linhas.length} linhas`);
      for (const l of linhas) { const f = l.at(-1); assert.ok(f.x + larguraDe(f.t) <= LINHA, `${id} ${nivel} passa da borda`); }
    }
  }
});

test('poder novo e fusão não inventam um antes', () => {
  assert.deepEqual(mudancasDaCarta({ tipo: 'poder', id: 'fogo', nivel: 1 }, criarEstado()), []);
  assert.deepEqual(mudancasDaCarta({ tipo: 'fusao', id: 'furia', nivel: 1 }, criarEstado()), []);
});

test('o amuleto mostra o atributo antes e depois, somando o que já existe', () => {
  const e = criarEstado();
  assert.deepEqual(mudancasDaCarta({ tipo: 'amuleto', id: 'anel', nivel: 1 }, e), [{ nome: 'Dano', antes: '+0%', depois: '+8%' }]);
  e.amuletos.anel = 1;
  assert.deepEqual(mudancasDaCarta({ tipo: 'amuleto', id: 'anel', nivel: 2 }, e), [{ nome: 'Dano', antes: '+8%', depois: '+16%' }]);
  for (const id of Object.keys(AMULETOS)) assert.ok(mudancasDaCarta({ tipo: 'amuleto', id, nivel: 1 }, criarEstado()).length, id);
});

test('a prévia é igual ao que acontece de verdade e não mexe na partida', () => {
  const cartas = [
    ...Object.keys(AMULETOS).map((id) => ({ tipo: 'amuleto', id, nivel: 1 })), ...Object.keys(RESERVAS).map((id) => ({ tipo: 'reserva', id, nivel: 0 })),
    ...Object.keys(EMBLEMAS).map((id) => ({ tipo: 'emblema', id, nivel: 0 })), ...Object.keys(TRACOS).map((id) => ({ tipo: 'traco', id, nivel: 0 })),
    { tipo: 'fusao', id: 'furia', nivel: 1 }, ...Object.keys(RELIQUIAS).map((id) => ({ tipo: 'reliquia', id, nivel: 0 })),
  ];
  for (const carta of cartas) {
    const e = criarEstado();
    e.poderes = { fogo: 5, sangue: 5 };
    e.vida = 40;
    const antes = JSON.stringify(e);
    const previa = fichaCom(carta, e);
    assert.equal(JSON.stringify(e), antes, `${carta.id} mexeu no estado`);
    if (carta.tipo !== 'reliquia') aplicarCarta(e, carta);
    assert.deepEqual(previa, fichaDeAtributos(e), carta.id);
  }
});

test('na ficha, "bom" sobe quando o atributo melhora, mesmo quando o número desce', () => {
  const ver = (e, nome) => fichaDeAtributos(e).find((l) => l.nome === nome);
  const e = criarEstado();
  const rapida = criarEstado();
  rapida.amuletos.pressa = 2;
  assert.ok(ver(rapida, 'Recarga').bom > ver(e, 'Recarga').bom);
  assert.equal(ver(rapida, 'Recarga').texto, '-10%');
  const dura = criarEstado();
  dura.emblemas.muralha = {};
  assert.ok(calcularAtributos(dura).defesa < 1 && ver(dura, 'Dano sofrido').bom > ver(e, 'Dano sofrido').bom);
});

test('os nomes e textos cabem nas linhas', () => {
  for (const t of [TODOS, AMULETOS, RESERVAS, TRACOS, EMBLEMAS, RELIQUIAS]) for (const d of Object.values(t)) assert.ok(larguraDe(d.nome) * 2 <= LINHA, d.nome);
  for (const d of Object.values(TODOS)) assert.ok(quebrar(d.resumo, LINHA).length <= 3, d.nome);
  for (const d of [...Object.values(TRACOS), ...Object.values(RELIQUIAS), ...Object.values(EMBLEMAS)]) assert.ok(quebrar(d.texto, LINHA).length <= 2, d.nome);
  for (const d of Object.values(EMBLEMAS)) assert.ok(larguraDe(d.preco) <= LINHA, d.preco);
  for (const d of Object.values(FUSOES)) {
    assert.ok(larguraDe(d.nome) <= 124, `${d.nome} na coluna da esquerda`);
    assert.ok(larguraDe(d.nome) * 4 + 60 <= 600, `${d.nome} na faixa da fusão`);
    for (const e of d.par) assert.ok(larguraDe(`Novo: ${PODERES[e].elemento}`) + larguraDe(`rumo a ${d.nome}`) <= LINHA, d.nome);
  }
  for (const id of ['alvo', 'banir']) assert.ok(larguraDe(DICAS[id]) <= 284, DICAS[id]);
  for (const d of Object.values(MODELOS)) assert.ok(larguraDe(d.nome) * 2 <= 286, d.nome);
});

test('quebrar respeita a largura e não perde palavras', () => {
  const frase = 'Um relógio gira em volta de você. A cada volta, ele repete parte do dano.';
  const l = quebrar(frase, 120);
  assert.ok(l.every((s) => larguraDe(s) <= 120));
  assert.equal(l.join(' '), frase);
  assert.ok(structuredClone(bonusDe()), 'o equipamento pode ser copiado');
});

test('a grade recém-criada está vazia e pode ser consultada', () => {
  assert.equal(new Grade(32, 10, 10, 50).consultar(100, 100, 60, []), 0);
});
