import test from 'node:test';
import assert from 'node:assert/strict';
import { SONS, NOTAS, LUGARES, variacoes } from '../src/dados/sons.js';
import { fabricar, fabricarEco, sonoridade, TAXA, ALVO } from '../src/som/oficina.js';
import { listaDeTrabalho } from '../src/som/lista.js';
import { lugarDoSom, cansar } from '../src/sistemas/som.js';

test('todo som sai limpo, no volume pedido e sem estourar', () => {
  for (const [nome, r] of Object.entries(SONS)) {
    const canais = fabricar(r, 1);
    let pico = 0;
    for (const c of canais) for (const x of c) { assert.ok(Number.isFinite(x), nome); pico = Math.max(pico, Math.abs(x)); }
    assert.ok(pico > 0.004 && pico < 0.99, `${nome}: pico ${pico}`);
    assert.ok(Math.abs(sonoridade(canais) / (ALVO * r.v) - 1) < 0.15, `${nome}: volume fora do pedido`);
    if (!r.volta) assert.ok(Math.abs(canais[0].at(-1)) < 0.001, `${nome}: termina cortado`);
  }
});

test('variações diferem entre si, e a mesma semente repete o som', () => {
  const a = fabricar(SONS.acerto, 1)[0];
  const b = fabricar(SONS.acerto, 2)[0];
  assert.deepEqual(a, fabricar(SONS.acerto, 1)[0]);
  assert.ok(a.some((x, i) => Math.abs(x - (b[i] ?? 0)) > 0.02));
});

test('os sons mais repetidos têm mais variações, e os das telas ficam prontos primeiro', () => {
  for (const id of ['acerto', 'abate_slime', 'abate_goblin', 'enguias']) assert.ok(variacoes(SONS[id]) >= 5, id);
  const lista = listaDeTrabalho();
  assert.equal(lista[0][0], 'menu');
  assert.equal(new Set(lista.map(String)).size, lista.length);
  assert.equal(lista.length, Object.values(SONS).reduce((s, r) => s + variacoes(r), 0));
});

test('o fundo de cada lugar gira sem emenda', () => {
  for (const [nome, r] of Object.entries(SONS)) {
    if (!r.volta) continue;
    for (const c of fabricar(r, 1)) {
      let passo = 0;
      for (let i = 1; i < 4000; i++) passo = Math.max(passo, Math.abs(c[i] - c[i - 1]));
      assert.ok(Math.abs(c[0] - c.at(-1)) <= passo * 1.6, nome);
      assert.equal(c.length, r.d * TAXA);
    }
  }
});

test('o som vem do lado certo e enfraquece de longe', () => {
  const o = { x: 100, y: 0 };
  assert.ok(lugarDoSom(-60, 0, o).lado < 0);
  assert.ok(lugarDoSom(260, 0, o).lado > 0);
  assert.equal(lugarDoSom(100, 0, o).forca, 1);
  assert.ok(lugarDoSom(400, 100, o).forca < lugarDoSom(150, 0, o).forca);
});

test('repetição rápida cansa até um piso, e o descanso devolve a força', () => {
  let c = 0;
  let v = 1;
  for (let i = 0; i < 40; i++) ({ cansaco: c, volume: v } = cansar(c, 0.06));
  assert.equal(v, 0.45);
  assert.ok(cansar(c, 4).volume > 0.95);
});

test('cada lugar tem um eco finito, e a masmorra ecoa mais que a floresta', () => {
  for (const l of Object.values(LUGARES)) for (const c of fabricarEco(l)) assert.ok(c.every(Number.isFinite));
  assert.ok(LUGARES.masmorra.cauda > LUGARES.floresta.cauda);
});

test('os sons do bloco 1: o que mais repete varia, é curto e discreto', () => {
  for (const id of ['abate_esqueleto', 'abate_estilhaco', 'ossosCaem', 'ossosVoltam', 'passo_cripta', 'passo_espelhos']) {
    const r = SONS[id];
    assert.ok(variacoes(r) >= 4 && r.v <= 0.24 && r.d <= 0.6 && r.gira >= 0.1, id);
  }
  for (const id of ['chao_cripta', 'chao_espelhos']) assert.ok(SONS[id].volta && SONS[id].v <= 0.06, id);
  assert.ok(SONS.espelhoQuebra.forte && SONS.resgate.d <= 2);
});

test('o Reflexo tem um som para cada magia que pode copiar, e nenhum soa igual ao outro', () => {
  const feitos = Object.keys(NOTAS).map((e) => { assert.ok(SONS[`chefe_${e}`], e); return fabricar(SONS[`chefe_${e}`], 1)[0]; });
  feitos.forEach((a, i) => feitos.slice(i + 1).forEach((b) => assert.ok(a.some((x, k) => Math.abs(x - (b[k] ?? 0)) > 0.05))));
});

test('a cripta ecoa por mais tempo e mais escuro; o salão responde depressa e brilhante', () => {
  const chiado = (l) => { const c = fabricarEco(l)[0]; let d = 0; let t = 0; for (let i = 1; i < c.length; i++) { d += (c[i] - c[i - 1]) ** 2; t += c[i] ** 2; } return d / t; };
  assert.ok(LUGARES.cripta.cauda > LUGARES.masmorra.cauda && LUGARES.espelhos.cauda < LUGARES.floresta.cauda);
  assert.ok(chiado(LUGARES.cripta) < chiado(LUGARES.masmorra) && chiado(LUGARES.espelhos) > chiado(LUGARES.masmorra) * 1.5);
  assert.ok(LUGARES.espelhos.paredes.length > LUGARES.masmorra.paredes.length);
});

test('os sons de Setsu existem; o martelo e o bloco que atropela tocam sem parar, então variam, são curtos e não chiam', () => {
  const NOVOS = ['marteloGelo', 'fendaAbre', 'pontaQuebra', 'blocoFecha', 'blocoAtropela', 'blocoEstoura', 'blocoMenor', 'bolaRola', 'bolaEstoura', 'giganteErgue', 'giganteSoco', 'giganteCai'];
  for (const id of NOVOS) {
    assert.ok(SONS[id], id);
    const [c] = fabricar(SONS[id], 1);
    let pico = 0; let comeco = 0;
    c.forEach((x, i) => { pico = Math.max(pico, Math.abs(x)); if (i < TAXA * 0.14) comeco = Math.max(comeco, Math.abs(x)); });
    assert.ok(comeco > pico * 0.2, `${id}: demora a começar`);
  }
  const { marteloGelo: m, blocoAtropela: b } = SONS;
  assert.ok(variacoes(m) >= 6 && m.v <= 0.4 && m.d <= 0.7 && m.gira > 0);
  assert.ok(variacoes(b) >= 6 && b.v <= 0.2 && b.d <= 0.15 && b.cada >= 0.05 && b.gira >= 0.1);
  // Quanto o som muda de um ponto para o outro cresce com o agudo.
  const chiado = (id) => { const [c] = fabricar(SONS[id], 1); let d = 0; let t = 0; for (let i = 1; i < c.length; i++) { d += (c[i] - c[i - 1]) ** 2; t += c[i] ** 2; } return d / t; };
  for (const id of ['marteloGelo', 'blocoAtropela']) assert.ok(chiado(id) < chiado('chute') / 4, `${id}: agudo demais`);
  for (const id of ['blocoEstoura', 'giganteErgue', 'giganteCai']) assert.ok(SONS[id].forte && SONS[id].abaixa > 0, id);
});
