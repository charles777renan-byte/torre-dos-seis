import test from 'node:test';
import assert from 'node:assert/strict';
import { ANDARES, BLOCOS } from '../src/dados/andares/index.js';
import { HEROIS } from '../src/dados/herois.js';
import { CHEFES } from '../src/dados/chefes.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { carregar, registrarAndar, libertar } from '../src/sistemas/salvamento.js';
import { andaresDoMapa, andarEmFoco, descansa, melhorSubida, ondeEsta } from '../src/sistemas/mapa.js';
import { larguraDe } from '../src/arte/fonte.js';
import { quebrar } from '../src/sistemas/mudancas.js';

const gaveta = (inicio = null) => { let v = inicio && JSON.stringify(inicio); return { getItem: () => v, setItem: (_, x) => { v = x; } }; };
const estados = (mapa) => mapa.map((a) => a.estado[0]).join('');
const N = ANDARES.length;
/** "inicio" são os primeiros andares; os outros prontos estão fechados, e os que não existem, na névoa. */
const desde = (inicio) => inicio.padEnd(N, 'f').padEnd(20, 'n');

test('o mapa tem os 20 andares, de baixo para cima, com o bloco e o herói certos', () => {
  const mapa = andaresDoMapa(carregar(gaveta()));
  assert.deepEqual(mapa.map((a) => a.numero), Array.from({ length: 20 }, (_, i) => i + 1));
  for (const a of mapa) assert.ok(a.numero >= BLOCOS[a.bloco].de && a.numero <= BLOCOS[a.bloco].ate);
  assert.deepEqual(mapa.filter((a) => a.heroi).map((a) => [a.numero, a.heroi]), Object.entries(HEROIS).filter(([, h]) => h.andar).map(([id, h]) => [h.andar, id]));
  for (const a of mapa.slice(0, ANDARES.length)) {
    assert.ok(a.nome && a.texto && CHEFES[a.chefe] && a.inimigos.length);
    for (const id of a.inimigos) assert.ok(INIMIGOS[id], id);
  }
  for (const a of mapa.slice(ANDARES.length)) assert.deepEqual([a.id, a.nome, a.chefe, a.inimigos, a.tempo], [null, null, null, [], null]);
});

test('sem progresso, o andar 1 é o próximo, e tudo que não existe fica na névoa', () => {
  const mapa = andaresDoMapa(carregar(gaveta()));
  assert.equal(estados(mapa), desde('p'));
  assert.equal(andarEmFoco(mapa).numero, 1);
  assert.deepEqual(andaresDoMapa(), mapa, 'nem o progresso faltando quebra');
});

test('cada vitória acende um andar e passa o "próximo" adiante', () => {
  const g = gaveta();
  ANDARES.forEach((a, i) => {
    registrarAndar(a.id, 200 + i, i === 3 ? 'ruinas' : null, 1290, g);
    const mapa = andaresDoMapa(carregar(g));
    assert.equal(mapa[i].tempo, 200 + i);
    assert.equal(mapa.filter((q) => q.estado === 'proximo').length, i < ANDARES.length - 1 ? 1 : 0);
    assert.equal(andarEmFoco(mapa).numero, Math.min(i + 2, ANDARES.length));
  });
  const salvo = carregar(g);
  assert.equal(estados(andaresDoMapa(salvo)), desde('v'.repeat(N)), 'com tudo vencido, nada pulsa');
  assert.equal(melhorSubida(salvo), 1290);
  assert.equal(andaresDoMapa(salvo)[3].livre, false);
  libertar('nagi', g);
  assert.deepEqual(andaresDoMapa(carregar(g)).filter((a) => a.livre).map((a) => a.heroi), ['nagi']);
});

test('progresso antigo: vencido sem tempo, e um buraco no meio conta como vencido', () => {
  const antigo = andaresDoMapa(carregar(gaveta({ versao: 1, recordes: { andar: 3 } })));
  assert.equal(estados(antigo), desde('vvp'));
  assert.deepEqual(antigo.slice(0, 3).map((a) => a.tempo), [0, 0, null]);
  const furado = andaresDoMapa(carregar(gaveta({ versao: 1, andares: { cripta: 250 } })));
  assert.equal(estados(furado), desde('vvvp'));
  assert.deepEqual(furado.slice(0, 4).map((a) => a.tempo), [0, 0, 250, null]);
  assert.equal(melhorSubida(carregar(gaveta())), 0);
});

test('vencer as Geleiras solta Setsu; quem já foi achado e ainda não joga descansa com Kuri', () => {
  const g = gaveta();
  assert.deepEqual([carregar(g).herois.setsu, descansa(carregar(g), 'setsu')], [undefined, false]);
  assert.equal(ondeEsta(carregar(g), 'setsu'), 'Ainda preso em algum lugar da torre.');
  registrarAndar('lago', 300, 'geleiras', null, g);
  const p = carregar(g);
  assert.deepEqual([p.herois.setsu, descansa(p, 'setsu')], [1, false], 'livre, e não mais na cama');
  // A regra segue valendo para quem chegar antes de ter corpo: aqui, Setsu como era.
  const { vida } = HEROIS.setsu;
  try {
    delete HEROIS.setsu.vida;
    assert.ok(descansa(p, 'setsu'));
    assert.equal(ondeEsta(p, 'setsu'), 'Setsu descansa com Kuri.');
  } finally { HEROIS.setsu.vida = vida; }
  for (const id of ['nagi', 'rai', undefined]) assert.equal(ondeEsta(p, id), 'Ainda preso em algum lugar da torre.', String(id));
  registrarAndar('espelhos', 300, 'ruinas', 1300, g);
  assert.equal(descansa(carregar(g), 'nagi'), false, 'quem já joga não descansa');
  assert.ok(larguraDe('Setsu descansa com Kuri') <= 136, 'ao lado do quadro da ficha');
});

test('os nomes cabem na ficha e ao lado da torre', () => {
  for (const nome of [...ANDARES.map((a) => a.nome), ...Object.values(BLOCOS).map((b) => b.nome)]) assert.ok(larguraDe(nome, 2) <= 190, nome); // a ficha tem 210; o mais comprido fica no meio, com folga dos dois lados
  // O texto da ficha tem três linhas, com ou sem o andar vencido.
  for (const a of ANDARES) for (const t of [a.texto, a.textoLivre, a.depois].filter(Boolean)) { assert.ok(quebrar(`${t}.`, 182).length <= 3, t); assert.ok(!/[—…]|\.\./.test(t), t); }
  for (const a of ANDARES) assert.ok(larguraDe(a.nome) <= 104, a.nome);
});
