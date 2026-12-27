import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { EXPEDICAO, MORADORES, PRONTOS } from '../src/dados/vila.js';
import { PROVACOES } from '../src/dados/provacoes.js';
import { ANDARES } from '../src/dados/andares/index.js';
import { ELEMENTOS } from '../src/dados/poderes.js';
import { LIMITE_DE_PECAS, MODELOS } from '../src/dados/equipamentos.js';
import { CICLO, EVENTOS } from '../src/dados/eventos.js';
import { chama, estadoDaCasa, levarDaVila, lerVila, pedirMagia, pertenceDoAndar, temNaVila, vilaNova } from '../src/sistemas/vila.js';
import { destinos, estaoFora, mandar, moedasDaExpedicao, receberExpedicao, voltarDaExpedicao, voltaram } from '../src/sistemas/expedicoes.js';
import { PROVACAO_MAXIMA, elitesNaProvacao, escolherProvacao, escolhida, eventoNaProvacao, fonteNaProvacao, lerProvacoes, liberadas, pressaNaProvacao, provacaoDoComeco, vencerProvacao, vidaNaProvacao } from '../src/sistemas/provacoes.js';
import { carregar, mudarProgresso, registrarPartida, registrarProvacao } from '../src/sistemas/salvamento.js';
import { ganhosDaPartida } from '../src/sistemas/equipamentos.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { aplicarCarta, sortearCartas, sortearIniciais } from '../src/sistemas/cartas.js';
import { Calendario } from '../src/sistemas/calendario.js';
import { Degelo } from '../src/eventos/Degelo.js';

import { larguraDe } from '../src/arte/fonte.js';
import { quebrar } from '../src/sistemas/mudancas.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { novaDeOrin } = await import('../src/cenas/Vitoria.js');

const gaveta = () => { let t = null; return { getItem: () => t, setItem: (_, v) => { t = v; }, removeItem: () => { t = null; } }; };
const seis = { berta: 1, otto: 1, lina: 1, nara: 1, mirela: 1, vesna: 1 };
/** Quem venceu os quatro primeiros andares e já tem os moradores pedidos em casa. */
const quem = (moradores, ate = 4) => {
  const g = gaveta();
  mudarProgresso((p) => { for (const a of ANDARES.slice(0, ate)) p.andares[a.id] = 300; p.blocos.ruinas = 1200; Object.assign(p.vila.moradores, moradores); return true; }, g);
  return g;
};
const fila = (...n) => () => (n.length ? n.shift() : 0.99);

// ---------- O Arquimago ----------

test('o Arquimago só se deixa achar com seis moradores, e a casa dele diz isso', () => {
  const v = vilaNova();
  assert.equal(estadoDaCasa(v, 'arquimago'), 'longe');
  v.moradores = { ...seis, aia: 1, orin: 1, haldo: 1 };
  assert.equal(estadoDaCasa(v, 'arquimago'), 'procura');
  assert.equal(pertenceDoAndar(v, 8, 3), 'arquimago');
  delete v.moradores.berta; v.moradores = Object.fromEntries(Object.keys(v.moradores).slice(0, 5).map((id) => [id, 1]));
  assert.notEqual(pertenceDoAndar(v, 8, 3), 'arquimago');
});

test('a magia pedida ao Arquimago vale para quem começa sem magia e volta a ser sorte quando você quer', () => {
  const v = { ...vilaNova(), moradores: { arquimago: 1 } };
  assert.ok(pedirMagia(v, 'raio') && !pedirMagia(v, 'raio') && !pedirMagia(v, 'pedra'));
  assert.equal(levarDaVila(v).primeira, 'raio');
  assert.ok(pedirMagia(v, null));
  assert.equal(levarDaVila(v).primeira, null);
  assert.ok(!pedirMagia(vilaNova(), 'raio'), 'sem o Arquimago, não');
  assert.equal(lerVila({ primeira: 'raio' }).primeira, null);
  assert.equal(lerVila({ moradores: { arquimago: 1 }, primeira: 'constructor' }).primeira, null);
});

test('para quem já tem magia, a pedida vem com certeza na primeira escolha, e só nela', () => {
  const e = Object.assign(criarEstado(), { poderes: { vento: 1 }, prometida: 'luz' });
  const temLuz = (cartas) => cartas.filter((c) => c.tipo === 'poder' && c.id === 'luz').length;
  for (let i = 0; i < 40; i++) { const c = sortearCartas(e); assert.equal(c.length, 3); assert.equal(temLuz(c), 1); }
  aplicarCarta(e, { tipo: 'amuleto', id: Object.keys(e.amuletos)[0] ?? 'ima', nivel: 1 });
  assert.equal(e.prometida, null);
  assert.ok(Array.from({ length: 60 }, () => temLuz(sortearCartas(e))).includes(0));
  for (let i = 0; i < 20; i++) { const c = sortearIniciais(Math.random, { fogo: 2 }, 'luz'); assert.equal(c[0].id, 'luz'); assert.equal(new Set(c.map((x) => x.id)).size, 3); }
  assert.ok(sortearIniciais(Math.random, { luz: 1 }, 'luz').every((c) => c.id !== 'luz'));
});

// ---------- As Provações ----------

test('são cinco Provações, e nenhuma regra vale sem ser escolhida', () => {
  assert.equal(PROVACOES.length, 5);
  const e = criarEstado();
  assert.deepEqual([vidaNaProvacao(e), pressaNaProvacao(e), fonteNaProvacao(e), eventoNaProvacao(e, 60)], [1, 1, 1, 60]);
  for (const a of ANDARES) assert.deepEqual(elitesNaProvacao(e, a.elites), [...a.elites].sort((x, y) => x - y));
});

test('as regras se somam: a 5 traz as outras quatro', () => {
  const vale = (provacao) => { const e = { provacao }; return [vidaNaProvacao(e), elitesNaProvacao(e, [60]).length, eventoNaProvacao(e, 60), fonteNaProvacao(e), pressaNaProvacao(e)]; };
  assert.deepEqual(vale(1), [1.1, 1, 60, 1, 1]);
  assert.deepEqual(vale(2), [1.1, 4, 60, 1, 1]);
  assert.deepEqual(vale(3), [1.1, 4, 80, 1, 1]);
  assert.deepEqual(vale(4), [1.1, 4, 80, 0.5, 1]);
  assert.deepEqual(vale(5), [1.1, 4, 80, 0.5, 1.1]);
});

test('os elites de Orin não colam nos do andar', () => {
  for (const a of ANDARES) {
    const t = elitesNaProvacao({ provacao: 2 }, a.elites);
    assert.ok(t.length > a.elites.length, a.id);
    for (const o of a.elites) assert.ok(t.includes(o));
    for (const n of t.filter((x) => !a.elites.includes(x))) assert.ok(a.elites.every((o) => Math.abs(o - n) >= 15), `${a.id} ${n}`);
  }
});

test('o primeiro bloco vencido abre a Provação 1, e vencer nela abre a seguinte, bloco a bloco', () => {
  const g = quem({ orin: 1 });
  let p = carregar(g);
  assert.deepEqual([liberadas(p, 'ruinas'), liberadas(p, 'geleiras')], [1, 0]);
  assert.ok(!escolherProvacao(p, 'ruinas', 2) && !escolherProvacao(p, 'geleiras', 1));
  mudarProgresso((q) => escolherProvacao(q, 'ruinas', 1), g);
  p = carregar(g);
  assert.deepEqual([provacaoDoComeco(p, 1), provacaoDoComeco(p, 5)], [1, 0]);
  assert.ok(registrarProvacao('ruinas', 1, g) && !registrarProvacao('ruinas', 1, g));
  p = carregar(g);
  assert.deepEqual([liberadas(p, 'ruinas'), liberadas(p, 'geleiras'), escolhida(p, 'ruinas')], [2, 0, 1]);
  for (let n = 2; n <= 5; n++) vencerProvacao(p, 'ruinas', n);
  assert.equal(liberadas(p, 'ruinas'), PROVACAO_MAXIMA);
  assert.ok(escolherProvacao(p, 'ruinas', 0) && provacaoDoComeco(p, 1) === 0);
  assert.equal(liberadas(carregar(quem({})), 'ruinas'), 0, 'sem Orin, não há Provação');
});

test('Provações estragadas no salvamento viram nenhuma', () => {
  for (const x of [undefined, 3, [], { venceu: { ruinas: 9, geleiras: -1, pedra: 2 }, escolhe: 'x' }]) assert.deepEqual(lerProvacoes(x), { venceu: {}, escolhe: {} });
});

test('cada nível rende 10% a mais de moedas', () => {
  const e = Object.assign(criarEstado(), { tempo: 1200 });
  const sem = ganhosDaPartida(e);
  for (const n of [1, 3, 5]) {
    const g = ganhosDaPartida({ ...e, provacao: n });
    assert.equal(g.provacao, Math.floor(sem.total * n * 0.1 + 1e-9));
    assert.equal(g.total, sem.total + g.provacao);
  }
  assert.equal(ganhosDaPartida({ ...e, provacao: 'x' }).provacao, 0);
});

test('com o evento de 80 s, o calendário e o Degelo aguentam até o fim', () => {
  const c = new Calendario();
  c.proximoAndar();
  const fase = (t) => c.em(CICLO.inicio + t)?.fase;
  assert.deepEqual([fase(59), fase(61)], ['ativo', 'saida']);
  c.duracao = 80;
  assert.deepEqual([fase(61), fase(79), fase(81)], ['ativo', 'ativo', 'saida']);
  const ondas = (duracao) => {
    let n = 0;
    const d = new Degelo({ chao: {}, mundo: { calendario: { duracao } } }, EVENTOS.degelo);
    Object.assign(d, { rachar() { n++; }, molhar() {}, congelar() {} });
    d.cena.chao = { inundar() {}, acalmar() {} };
    d.ativar();
    for (let t = 0; t < duracao; t += 0.1) d.avancar(0.1);
    return n;
  };
  assert.deepEqual([ondas(60), ondas(80)], [4, 5]);
});

// ---------- As expedições ----------

test('Aia e Eni só vão aonde você já venceu, e voltam quando uma subida de verdade acaba', () => {
  const g = quem({ aia: 1 });
  let p = carregar(g);
  assert.deepEqual(destinos(p), [1, 2, 3, 4]);
  assert.ok(!mandar(p, 5) && !mandar(p, 0) && !mandar(carregar(quem({})), 1));
  assert.ok(mandar(p, 1) && !mandar(p, 1) && mandar(p, 3), 'dá para mudar de ideia');
  mudarProgresso((q) => mandar(q, 3), g);
  const subida = (tempo) => registrarPartida(Object.assign(criarEstado(), { tempo, heroi: 'asahi' }), 'badalada', g);
  assert.equal(subida(60).irmas, 0);
  assert.ok(estaoFora(carregar(g).vila));
  assert.equal(subida(EXPEDICAO.minimo).irmas, 3);
  p = carregar(g);
  assert.ok(voltaram(p.vila) && chama(p, 'aia') && temNaVila(p) && !mandar(p, 1));
  assert.equal(subida(300).irmas, 0);
});

test('elas sempre trazem moedas, às vezes uma peça até Épica, às vezes algo que falta a alguém', () => {
  assert.deepEqual([moedasDaExpedicao(1), moedasDaExpedicao(8)], [55, 160]);
  const p = carregar(quem({ aia: 1 }));
  const vai = (andar, sorte) => { mandar(p, andar); voltarDaExpedicao(p.vila, 999); return receberExpedicao(p, sorte); };
  const antes = p.colecao.moedas;
  assert.deepEqual(vai(2, fila(0.9, 0.9)), { andar: 2, moedas: 70, peca: null, objeto: null, quantos: 0 });
  assert.equal(p.colecao.moedas, antes + 70);
  assert.equal(receberExpedicao(p), null, 'uma vez só');
  assert.equal(vai(1, fila(0.9, 0, 0)).objeto, 'berta', 'primeiro o que se perdeu naquele andar');
  for (let i = 0; i < 400; i++) {
    const r = vai(1 + (i % 4), Math.random);
    if (r.peca) { assert.ok(r.peca.raridade <= 3 && !MODELOS[r.peca.modelo].fixa); if (p.colecao.pecas.length > LIMITE_DE_PECAS - 2) p.colecao.pecas.length = 10; }
    if (r.objeto) assert.ok(p.vila.objetos[r.objeto] <= MORADORES[r.objeto].pede && r.quantos === p.vila.objetos[r.objeto]);
  }
  assert.ok(PRONTOS.filter((id) => id !== 'aia' && id !== 'arquimago').every((id) => p.vila.objetos[id] === MORADORES[id].pede), 'o que falta acaba vindo');
  assert.equal(p.vila.objetos.arquimago ?? 0, 0, 'o do Arquimago, só com seis em casa');
});

test('com a coleção cheia ou uma expedição estragada, nada trava', () => {
  const p = carregar(quem({ aia: 1 }));
  p.colecao.pecas = Array.from({ length: LIMITE_DE_PECAS }, (_, n) => ({ n: n + 1, modelo: 'raiz', raridade: 0, nivel: 1, extra: null }));
  mandar(p, 1); voltarDaExpedicao(p.vila, 999);
  assert.equal(receberExpedicao(p, () => 0).peca, null);
  assert.equal(p.colecao.pecas.length, LIMITE_DE_PECAS);
  for (const expedicao of [5, [], { andar: 99, onde: 'fora' }, { andar: 1, onde: 'lua' }]) assert.equal(lerVila({ moradores: { aia: 1 }, expedicao }).expedicao, null);
  assert.equal(lerVila({ expedicao: { andar: 1, onde: 'fora' } }).expedicao, null, 'sem elas em casa, não há expedição');
  assert.equal(ELEMENTOS.length, 10);
});

// ---------- Os textos ----------

test('os textos das casas novas cabem no lugar deles', () => {
  const cabe = (t, largura, linhas, onde) => assert.ok(quebrar(t, largura).length <= linhas, `${onde}: ${t}`);
  for (const id of PRONTOS) { cabe(MORADORES[id].traz, 274, 3, id); cabe(MORADORES[id].volta, 274, 3, id); assert.ok(larguraDe(MORADORES[id].pedido) <= 232, id); }
  for (const d of PROVACOES) assert.ok(larguraDe(d.regra) <= 220, d.regra);
  for (const n of [1, 2, 3, 4, 5]) assert.ok(larguraDe(novaDeOrin(n)) <= 600, n);
  // O nome do andar com a Provação, em letra dupla, dentro da tela mais estreita: a do tamanho Grande.
  for (const [i, a] of ANDARES.entries()) assert.ok(larguraDe(`Andar ${i + 1}: ${a.nome}, Provação 5`) * 2 <= 480, a.nome);
  for (const s of readdirSync(new URL('../src/cenas/', import.meta.url)).filter((f) => ['Expedicao.js', 'Provacoes.js', 'PrimeiraMagia.js', 'casaDaVila.js'].includes(f))) {
    const t = readFileSync(new URL(`../src/cenas/${s}`, import.meta.url), 'utf8').replace(/\/\/.*|\/\*[\s\S]*?\*\//g, '');
    assert.ok(!/'[^'\n]*[—…][^'\n]*'/.test(t), s);
  }
});
