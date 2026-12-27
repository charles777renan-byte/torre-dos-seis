import test from 'node:test';
import assert from 'node:assert/strict';
import { larguraDe } from '../src/arte/fonte.js';
import { HEROIS, JOGAVEIS } from '../src/dados/herois.js';
import { bonusDe } from '../src/sistemas/equipamentos.js';

// O mínimo do Phaser para carregar as telas.
globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { luzesQueChamam } = await import('../src/cenas/Vitoria.js');
const { comecoDe } = await import('../src/cenas/Preparo.js');

/** Quantas linhas um texto ocupa numa largura, quebrando nos espaços. */
function linhas(texto, largura) {
  let n = 1;
  let atual = '';
  for (const p of texto.split(' ')) {
    const junto = atual ? `${atual} ${p}` : p;
    if (larguraDe(junto) > largura) { n++; atual = p; } else atual = junto;
  }
  return n;
}

test('a vitória conta só os heróis que ainda estão presos', () => {
  const todos = Object.fromEntries(Object.keys(HEROIS).filter((id) => id !== 'asahi').map((id) => [id, 1]));
  assert.equal(luzesQueChamam({}), 'No pergaminho, cinco luzes ainda chamam lá de cima.');
  assert.equal(luzesQueChamam({ nagi: 1 }), 'No pergaminho, quatro luzes ainda chamam lá de cima.');
  assert.equal(luzesQueChamam({ ...todos, akari: 0 }), 'No pergaminho, uma luz ainda chama lá de cima.');
  assert.match(luzesQueChamam(todos), /nenhuma luz/);
});

test('a preparação mostra a vida e a velocidade com que a partida começa', () => {
  assert.deepEqual(comecoDe('nagi', bonusDe()), [['Vida', 80], ['Velocidade', 99]]);
  assert.deepEqual(comecoDe('asahi', { ...bonusDe(), vidaMax: -8, velocidade: 0.1 }), [['Vida', 92], ['Velocidade', 99]]);
  assert.equal(comecoDe('nagi', { ...bonusDe(), vidaMax: -90 })[0][1], 20, 'a vida nunca começa abaixo do mínimo da partida');
});

test('os textos de cada herói cabem na preparação e no resgate', () => {
  for (const id of JOGAVEIS) {
    const h = HEROIS[id];
    assert.ok(linhas(h.sobre, 184) <= 2, `frase de ${id}`);
    assert.ok(linhas(h.dom.texto, 276) === 1, `Dom de ${id}`);
    if (h.fala) assert.ok(linhas(h.fala, 274) <= 2, `fala de ${id}`);
  }
});
