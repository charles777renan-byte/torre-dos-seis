import test from 'node:test';
import assert from 'node:assert/strict';
import { GOLPES, NIVEIS_DO_GOLPE, nivelDoGolpe } from '../src/dados/golpes.js';
import { ESPECIAIS, especiaisDe, especialDe } from '../src/dados/especiais.js';
import { JOGAVEIS } from '../src/dados/herois.js';
import { criarGolpe } from '../src/golpes/index.js';
import { criarEspecial } from '../src/especiais/index.js';
import { Brasas } from '../src/entidades/Brasas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { carregar } from '../src/sistemas/salvamento.js';

/** Cena de mentira: inimigos parados, e cada ferida anotada em "feridas". */
function cena(heroi, inimigos = []) {
  const nada = () => c;
  const vivos = inimigos.map(([x, y, chefe]) => ({ x, y, raio: 6, vivo: true, tipo: { chefe: Boolean(chefe) } }));
  const perto = (x, y, r) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r);
  const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => imagem) });
  const c = {
    estado: criarEstado(heroi), atuais: { dano: 1, area: 1, recarga: 1, efeitos: 1 }, feridas: [], avisos: [], poses: [],
    add: { image: () => imagem }, quadro: (q) => q, perto,
    efeitos: new Proxy({}, { get: (_, k) => (['luz', 'fogo', 'pedacos', 'sombras'].includes(k) ? { explode: nada, emitParticleAt: nada } : nada) }),
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, olhar: 1, invulneravel: 0, get parada() { return !this.dir.x && !this.dir.y; }, mirar(l) { this.olhar = l; }, posar(p) { c.poses.push(p); }, conjurar() {} },
    horda: {
      vivos, maisProximos: (x, y, r, n) => perto(x, y, r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n),
      noCirculo: (x, y, r, fn) => perto(x, y, r + 6).forEach(fn),
      naFaixa: (x1, y1, x2, y2, l, fn) => perto(x1, y1, Math.hypot(x2 - x1, y2 - y1) + 6).filter((e) => (e.x - x1) * (x2 - x1) + (e.y - y1) * (y2 - y1) >= 0).forEach(fn),
      noLeque: (x, y, r, a, abre, fn) => perto(x, y, r + 6).filter((e) => Math.abs(Math.atan2(e.y - y, e.x - x) - a) <= abre).forEach(fn),
    },
    projeteis: { apagarNoCirculo: nada }, mundo: { avisar: (t) => c.avisos.push(t), mensagem: null },
    danificar(e, dano, fonte) { c.feridas.push({ e, dano, fonte }); },
  };
  c.brasas = new Brasas(c);
  return c;
}
const correr = (c, o, t, antes = () => {}) => { for (let i = 0; i < Math.round(t * 60); i++) { antes(); o.avancar(1 / 60, c.atuais); c.brasas.avancar(1 / 60); } };

test('todo herói jogável tem um golpe e uma habilidade só dele, e as outras valem para todos', () => {
  for (const h of JOGAVEIS) {
    assert.ok(GOLPES[h], h);
    const proprias = Object.keys(ESPECIAIS).filter((id) => ESPECIAIS[id].dono === h);
    assert.equal(proprias.length, 1, h);
    assert.equal(especiaisDe(h)[0], proprias[0], 'a própria vem primeiro');
    assert.equal(especiaisDe(h).length, 7, 'a própria, as quatro de sempre e as duas que a Vila ensina');
    assert.equal(especiaisDe(h, {}).length, 5, 'sem moradores, só as de sempre');
    assert.equal(especialDe(h, 'recinto'), 'recinto');
    for (const outro of JOGAVEIS) if (outro !== h) assert.equal(especialDe(outro, proprias[0]), especiaisDe(outro)[0], 'a de um não vai com o outro');
  }
});

test('o golpe evolui com o nível e nunca piora', () => {
  assert.deepEqual([1, 4, 5, 9, 10, 16, 24, 60].map((n) => nivelDoGolpe(n)), [1, 1, 2, 2, 3, 4, 5, 5]);
  for (const g of Object.values(GOLPES)) {
    assert.equal(g.niveis.length, NIVEIS_DO_GOLPE.length + 1);
    assert.equal(g.ganhos.length, NIVEIS_DO_GOLPE.length);
    for (let i = 1; i < g.niveis.length; i++) {
      const [a, b] = [g.niveis[i - 1], g.niveis[i]];
      assert.ok(b.recarga <= a.recarga);
      for (const k of Object.keys(a)) if (k !== 'recarga') [a[k]].flat().forEach((v, n) => assert.ok([b[k]].flat()[n] >= v, `${g.nome} ${i} ${k}`));
    }
  }
});

test('sem ninguém perto, o golpe espera; com alguém, sai sozinho', () => {
  for (const h of JOGAVEIS) {
    const longe = cena(h, [[300, 0]]);
    correr(longe, criarGolpe(longe), 5);
    assert.equal(longe.feridas.length, 0, h);
    const perto = cena(h, [[24, 0]]);
    correr(perto, criarGolpe(perto), 4);
    assert.ok(perto.feridas.length >= 2 && perto.feridas.every((f) => f.fonte === `golpe_${h}`), h);
  }
});

test('Asahi: a terceira cajadada bate mais forte e deixa fogo que continua ferindo', () => {
  const c = cena('asahi', [[24, 0]]);
  const g = criarGolpe(c);
  correr(c, g, 1.2);
  const fortes = c.feridas.map((f) => f.dano);
  assert.ok(fortes[2] > fortes[0] * 1.5, `${fortes}`);
  assert.ok(c.brasas.lista.some((b) => b.t > 0));
  const n = c.feridas.length;
  for (let i = 0; i < 60; i++) c.brasas.avancar(1 / 60);
  assert.ok(c.feridas.length > n);
});

test('Nagi chuta mais vezes correndo do que parado, e em toda a volta', () => {
  const conta = (dir) => { const c = cena('nagi', [[20, 0], [-20, 0]]); c.jogador.dir = dir; correr(c, criarGolpe(c), 12); return c; };
  const [parado, correndo] = [conta({ x: 0, y: 0 }), conta({ x: 1, y: 0 })];
  assert.ok(correndo.feridas.length > parado.feridas.length * 1.2, `${correndo.feridas.length} e ${parado.feridas.length}`);
  assert.equal(new Set(parado.feridas.map((f) => f.e)).size, 2);
});

test('Carga em Chamas atravessa a horda, fere cada um uma vez no caminho, explode no fim e deixa rastro', () => {
  const c = cena('asahi', [[60, 0], [110, 5], [60, 120]]);
  c.jogador.dir = { x: 1, y: 0 };
  const e = criarEspecial(c, 'cargaChamas');
  assert.ok(e.usar());
  correr(c, e, 0.2);
  assert.ok(c.jogador.invulneravel > 0, 'ninguém a fere no meio');
  correr(c, e, 0.6);
  assert.ok(Math.abs(c.jogador.x - e.dados.distancia) < 12, `parou em ${c.jogador.x}`);
  assert.ok(!c.feridas.some((f) => f.e === c.horda.vivos[2]));
  assert.ok(c.brasas.lista.filter((b) => b.t > 0).length >= 3);
  assert.equal(e.usar(), false, 'está recarregando');
});

test('Oito Ventos acerta até oito, um de cada vez, e não se gasta sem ninguém por perto', () => {
  const doze = Array.from({ length: 12 }, (_, i) => [30 + i * 25, (i % 2) * 30]);
  const c = cena('nagi', doze);
  const e = criarEspecial(c, 'oitoVentos');
  e.usar();
  correr(c, e, 0.2);
  assert.ok(c.jogador.invulneravel > 0);
  correr(c, e, 1.5);
  const saltos = c.feridas.filter((f) => f.dano >= e.dados.dano);
  assert.equal(new Set(c.feridas.map((f) => f.e)).size >= 8, true);
  assert.ok(saltos.length >= 8);
  assert.ok(!e.correndo, 'terminou');
  const so = cena('nagi', [[50, 0, true]]);
  const d = criarEspecial(so, 'oitoVentos');
  d.usar(); correr(so, d, 2);
  assert.ok(so.feridas.length >= 8, 'num chefe sozinho, bate as oito nele');
  const vazio = cena('nagi', [[400, 0]]);
  const f = criarEspecial(vazio, 'oitoVentos');
  assert.equal(f.usar(), false);
  assert.equal(f.usos, 1);
});

test('o alvo que cai no meio dos saltos não prende ninguém', () => {
  const c = cena('nagi', [[40, 0], [80, 0]]);
  const e = criarEspecial(c, 'oitoVentos');
  e.usar();
  correr(c, e, 0.05);
  for (const i of c.horda.vivos) i.vivo = false;
  correr(c, e, 1);
  assert.ok(!e.correndo && Number.isFinite(c.jogador.x));
});

test('quem salvou a habilidade de um herói e troca para outro fica com a do novo', () => {
  const salvo = (x) => ({ getItem: () => JSON.stringify({ versao: 1, ...x }), setItem() {} });
  assert.equal(carregar(salvo({ especial: 'cargaChamas' })).especial, 'cargaChamas');
  assert.equal(carregar(salvo({ especial: 'cargaChamas', heroi: 'nagi', herois: { nagi: 1 } })).especial, 'oitoVentos');
  assert.equal(carregar(salvo({ especial: 'pausa', heroi: 'nagi', herois: { nagi: 1 } })).especial, 'pausa');
});
