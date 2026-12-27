import test from 'node:test';
import assert from 'node:assert/strict';
import { criarEstado } from '../src/sistemas/estado.js';
import { aprenderEmblema } from '../src/sistemas/emblemas.js';
import { aplicarCarta, valoresAtuais } from '../src/sistemas/cartas.js';
import { alvoAtual, marcarAlvo, caminho, textoDoCaminho, fusoesPossiveis, destinosDaCarta, levaAoAlvo, gastaDoAlvo, revelada } from '../src/sistemas/plano.js';
import { Dicas } from '../src/sistemas/dicas.js';
import { PODERES } from '../src/dados/poderes.js';
import { FUSOES } from '../src/dados/fusoes.js';

const com = (poderes) => Object.assign(criarEstado(), { poderes });
const carta = (id, nivel = 1) => ({ tipo: 'poder', id, nivel });

test('a build da captura do jogador tinha seis fusões à vista', () => {
  const e = com({ terra: 3, gelo: 2, luz: 1, raio: 1 });
  aprenderEmblema(e, 'forjador');
  const lista = fusoesPossiveis(e);
  assert.deepEqual(lista.map((c) => c.id).sort(), ['cerca', 'ferro', 'glaciar', 'obelisco', 'prisma', 'sentenca']);
  assert.equal(lista[0].id, 'glaciar', 'a mais perto vem primeiro');
  assert.equal(textoDoCaminho(lista[0]), 'Gelo 2/4 + Terra 3/4');
});

test('com espaço livre entram as de um elemento só; sem espaço, não', () => {
  const e = com({ fogo: 5 });
  assert.equal(fusoesPossiveis(e).length, 9);
  e.poderes = { fogo: 5, gelo: 1, tornado: 1, magma: 1 };
  assert.deepEqual(fusoesPossiveis(e).map((c) => c.id), ['choque']);
});

test('alvo: marca, solta, vem primeiro e some quando é feito ou banido', () => {
  const e = com({ fogo: 2, gelo: 2, raio: 1 });
  assert.equal(alvoAtual(e), null);
  assert.equal(marcarAlvo(e, 'cerca'), 'cerca');
  assert.equal(fusoesPossiveis(e)[0].id, 'cerca');
  assert.equal(marcarAlvo(e, 'cerca'), null);
  marcarAlvo(e, 'choque');
  e.poderes.fogo = 5; e.poderes.gelo = 5;
  assert.equal(caminho(e, 'choque').falta, 0);
  aplicarCarta(e, { tipo: 'fusao', id: 'choque', nivel: 1 });
  assert.equal(alvoAtual(e), null);
  assert.equal(marcarAlvo(e, 'choque'), null, 'não dá para perseguir o que já foi feito');
  marcarAlvo(e, 'enguias');
  assert.equal(marcarAlvo(e, 'choque'), 'enguias', 'escolher uma já feita não solta o alvo');
  e.banidas.push('poder:agua');
  assert.equal(alvoAtual(e), null, 'sem o elemento, a fusão não sai');
});

test('cartas mostram o destino, o alvo e o que atrapalha', () => {
  const e = com({ fogo: 1, raio: 4 });
  assert.deepEqual(destinosDaCarta(carta('gelo'), e).map((d) => d.id), ['cerca', 'choque']);
  assert.deepEqual(destinosDaCarta({ tipo: 'amuleto', id: 'ima', nivel: 1 }, e), []);
  marcarAlvo(e, 'choque');
  assert.equal(destinosDaCarta(carta('gelo'), e)[0].id, 'choque');
  assert.ok(levaAoAlvo(carta('gelo'), e));
  assert.ok(!levaAoAlvo(carta('vento'), e));
  assert.ok(levaAoAlvo({ tipo: 'fusao', id: 'choque' }, e));
  assert.equal(gastaDoAlvo({ tipo: 'fusao', id: 'tornado' }, e), 'fogo');
  assert.equal(gastaDoAlvo({ tipo: 'fusao', id: 'enguias' }, e), null);
});

test('o Grimório revela fusões de quem você já tem', () => {
  const e = com({ terra: 1 });
  assert.ok(revelada('magma', {}, e));
  assert.ok(!revelada('tornado', {}, e));
  assert.ok(revelada('tornado', { tornado: 1 }, null));
  assert.ok(!revelada('magma', {}, null), 'no menu, sem partida, continua a pista');
});

test('a ficha tem valores para todo poder em todo nível', () => {
  for (const [id, p] of Object.entries({ ...PODERES, ...FUSOES })) p.niveis.forEach((_, i) => {
    const t = valoresAtuais(id, i + 1);
    assert.ok(t.length > 3 && !t.includes('undefined'), `${id}: ${t}`);
  });
});

test('dica de tela parada sai uma vez só', () => {
  const g = { v: null, getItem() { return this.v; }, setItem(_, x) { this.v = x; } };
  assert.ok(new Dicas(g).umaVez('banir'));
  assert.equal(new Dicas(g).umaVez('banir'), '');
});
