import test from 'node:test';
import assert from 'node:assert/strict';
import { MISSOES, PREMIO, PRIMEIRAS, POR_SUBIDA } from '../src/dados/missoes.js';
import { CONQUISTAS } from '../src/dados/conquistas.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { contarGuardiao } from '../src/sistemas/conta.js';
import { comecarLuta } from '../src/sistemas/feitos.js';
import { conferirMissoes, lerMissoes, levarMissoes, missoesDe, moedasDasMissoes, trocarMissoes, voltarMissoes } from '../src/sistemas/missoes.js';
import { carregar, registrarPartida } from '../src/sistemas/salvamento.js';
import { encerrarPendente, guardarSubida, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { ganhosDaPartida } from '../src/sistemas/equipamentos.js';
import { quebrar } from '../src/sistemas/mudancas.js';
import { larguraDe } from '../src/arte/fonte.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };

const gaveta = (dados = {}) => { const m = new Map(Object.entries(dados)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const com = (progresso) => gaveta({ 'acorde.progresso': JSON.stringify({ versao: 1, ...progresso }) });
const todas = Object.values(MISSOES);
const subida = (ids, mais = {}) => Object.assign(criarEstado(), { id: 77, tempo: 600, missoes: levarMissoes(ids) }, mais);

test('são 30 missões, 15 de fusão e 15 de estilo, cada uma com nome e pedido próprios, e nenhuma está cumprida no começo', async () => {
  assert.deepEqual(['fusao', 'estilo'].map((g) => todas.filter((m) => m.grupo === g).length), [15, 15]);
  assert.equal(new Set(todas.map((m) => m.nome)).size, 30);
  assert.equal(new Set(todas.map((m) => m.texto)).size, 30);
  const { montarDesenhos } = await import('../src/arte/desenhos.js');
  const d = montarDesenhos();
  const doGanho = new Set(Object.values(CONQUISTAS).map((c) => c.nome));
  for (const m of todas) {
    assert.ok(d[m.icone], `${m.id}: ${m.icone}`);
    assert.ok(!doGanho.has(m.nome), `${m.nome} já é uma conquista`);
    assert.doesNotMatch(m.nome + m.texto, /[—…]|\.\.\./);
    assert.ok(!(Number(m.conta(criarEstado())) >= m.total), m.id);
  }
});

test('os textos cabem no pergaminho grande e no da luta', async () => {
  const grande = await import('../src/cenas/Missoes.js');
  const daLuta = await import('../src/cenas/avisoDaGuilda.js');
  for (const m of todas) {
    for (const l of [grande.LARGURA_DO_PEDIDO, daLuta.LARGURA_DO_PEDIDO]) assert.ok(quebrar(m.texto, l).length <= 2, m.texto);
    assert.ok(larguraDe(m.nome) <= daLuta.LARGURA_DO_PEDIDO - 16, m.nome);
  }
});

test('cada pergaminho traz uma de fusão e duas de estilo, sem repetir o anterior, e as 30 aparecem', () => {
  const p = carregar(com({}));
  const vistas = new Set(p.missoes.ids);
  for (let i = 0; i < 600; i++) {
    const antes = p.missoes.ids;
    trocarMissoes(p);
    const { ids } = p.missoes;
    assert.equal(new Set([...ids, ...antes]).size, POR_SUBIDA * 2);
    assert.deepEqual(ids.map((id) => MISSOES[id].grupo), ['fusao', 'estilo', 'estilo']);
    for (const id of ids) vistas.add(id);
  }
  assert.equal(vistas.size, 30);
  // Com o Grimório quase cheio, ninguém pede uma fusão inédita.
  const quase = carregar(com({ fusoes: Object.fromEntries(Object.keys(FUSOES).slice(3).map((id) => [id, 1])) }));
  for (let i = 0; i < 300; i++) { trocarMissoes(quase); assert.ok(!quase.missoes.ids.includes('inedita')); }
});

test('quem já jogava, ou tem o pergaminho estragado, recebe as três primeiras', () => {
  for (const ruim of [undefined, null, 3, { ids: 'x' }, { ids: ['abates'] }, { ids: ['abates', 'abates', 'nivel'] }, { ids: ['toString', 'abates', 'nivel'] }]) assert.deepEqual(lerMissoes(ruim), { ids: PRIMEIRAS });
  assert.deepEqual(carregar(com({ missoes: { ids: ['abates', 'nivel', 'baus'] } })).missoes.ids, ['abates', 'nivel', 'baus']);
});

test('a missão que saiu fica cumprida, mesmo que a conta desça depois, e sai uma vez só', () => {
  const e = subida(['duasMisturas', 'abates', 'guardioes']);
  const [a, b] = Object.keys(FUSOES);
  e.poderes = { [a]: 1 };
  assert.deepEqual(conferirMissoes(e), []);
  assert.deepEqual(missoesDe(e).map((m) => m.feito), [1, 0, 0]);
  e.poderes[b] = 1;
  assert.deepEqual(conferirMissoes(e), ['duasMisturas']);
  e.poderes = {};
  assert.deepEqual(conferirMissoes(e), []);
  assert.deepEqual(missoesDe(e).map((m) => [m.cumprida, m.feito]), [[true, 2], [false, 0], [false, 0]]);
});

test('guardião vencido sem levar golpe dele conta, e com golpe não', () => {
  const e = subida(['com_fogo', 'guardiaoIntacto', 'abates']);
  comecarLuta(e); e.feitos.golpesDoChefe = 1; contarGuardiao(e, 'golem', 40);
  assert.deepEqual(conferirMissoes(e), []);
  for (const quem of ['aranha', 'lich']) { comecarLuta(e); contarGuardiao(e, quem, 40); }
  assert.deepEqual(conferirMissoes(e), []);
  comecarLuta(e); contarGuardiao(e, 'reflexo', 40);
  assert.deepEqual(conferirMissoes(e), ['guardiaoIntacto']);
});

test('o prêmio é pago uma vez, fora das porcentagens, e o pergaminho troca', () => {
  const g = com({ missoes: { ids: ['com_fogo', 'abates', 'guardioes'] }, loja: { melhorias: { bolso: 3 } } });
  const e = subida(['com_fogo', 'abates', 'guardioes'], { abates: 11000, pactos: { fome: 1 }, provacao: 2 });
  conferirMissoes(e);
  assert.equal(moedasDasMissoes(e), PREMIO);
  const sem = ganhosDaPartida({ ...e, missoes: levarMissoes() }, 0, 0.3).total;
  assert.equal(ganhosDaPartida(e, 0, 0.3).total, sem + PREMIO);
  const r = registrarPartida(e, 'badalada', g);
  assert.equal(r.ganhos.missoes, PREMIO);
  const depois = carregar(g);
  assert.ok(depois.missoes.ids.every((id) => !e.missoes.ids.includes(id)));
  // Outra aba encerra a mesma subida: nem paga outra vez, nem troca o pergaminho de novo.
  assert.equal(registrarPartida(e, 'badalada', g).moedas, 0);
  assert.deepEqual(carregar(g).missoes, depois.missoes);
});

test('uma subida curta e sem missão cumprida não troca o pergaminho; com uma cumprida, troca', () => {
  const ids = ['com_fogo', 'abates', 'guardioes'];
  const g = com({ missoes: { ids } });
  registrarPartida(subida(ids, { tempo: 60 }), 'badalada', g);
  assert.deepEqual(carregar(g).missoes.ids, ids);
  const e = subida(ids, { id: 78, tempo: 60, abates: 11000 });
  conferirMissoes(e);
  registrarPartida(e, 'badalada', g);
  assert.notDeepEqual(carregar(g).missoes.ids, ids);
});

test('a subida guardada lembra das missões, e a de antes delas segue sem nenhuma', () => {
  const ids = ['com_fogo', 'abates', 'guardioes'];
  const e = subida(ids);
  assert.deepEqual(voltarEstado({ estado: JSON.parse(JSON.stringify(e)), pecas: [] }).missoes, { ids, feitas: [] });
  const velha = JSON.parse(JSON.stringify(e)); delete velha.missoes;
  assert.deepEqual(voltarEstado({ estado: velha, pecas: [] }).missoes, { ids: [], feitas: [] });
  assert.deepEqual(missoesDe(voltarEstado({ estado: velha, pecas: [] })), []);
  assert.deepEqual(voltarMissoes({ ids, feitas: ['nivel', 'abates', 'abates', 'x'] }), { ids, feitas: ['abates'] });
  assert.equal(moedasDasMissoes({}), 0);
});

test('fechar a página no meio não perde a missão cumprida', () => {
  const ids = ['com_fogo', 'abates', 'guardioes'];
  const g = com({ missoes: { ids } });
  const e = subida(ids, { abates: 11000 });
  conferirMissoes(e);
  guardarSubida({ ponto: null, agora: { estado: e, especial: 'badalada' } }, g);
  assert.deepEqual(lerSubida(g).agora.estado.missoes.feitas, ['abates']);
  assert.equal(encerrarPendente(g).ganhos.missoes, PREMIO);
});

test('na tela de fim as moedas cabem em seis linhas e somam o total', async () => {
  const { linhasDosGanhos } = await import('../src/cenas/Fim.js');
  const cheio = { tempo: 100, guardioes: 90, bloco: 50, novidades: 30, bolso: 80, pactos: 20, provacao: 25, missoes: 45 };
  const soma = (g) => linhasDosGanhos(g).reduce((s, [, v]) => s + v, 0);
  for (let bits = 0; bits < 256; bits++) {
    const g = Object.fromEntries(Object.entries(cheio).map(([k, v], i) => [k, bits & (1 << i) ? v : 0]));
    assert.ok(linhasDosGanhos(g).length <= 6);
    assert.equal(soma(g), Object.values(g).reduce((s, v) => s + v, 0));
    if (g.missoes) assert.ok(linhasDosGanhos(g).some(([n, v]) => n === 'Missões' && v === 45));
  }
});
