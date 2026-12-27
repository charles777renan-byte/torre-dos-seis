import test from 'node:test';
import assert from 'node:assert/strict';
import { ELEMENTOS } from '../src/dados/poderes.js';
import { FUSOES, fusaoDoPar } from '../src/dados/fusoes.js';
import { UNIAO, GOLPES_DA_UNIAO } from '../src/dados/uniao.js';
import { DESPERTAR } from '../src/dados/despertar.js';
import { uniaoDe, completaUniao } from '../src/sistemas/uniao.js';
import { ativar, despertarNovo } from '../src/sistemas/despertar.js';
import { criarEstado } from '../src/sistemas/estado.js';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
const { Uniao } = await import('../src/entidades/Uniao.js');

const SEIS = ['fogo', 'gelo', 'raio', 'vento', 'sombra', 'luz'];
const tres = (...e) => [0, 2, 4].map((i) => fusaoDoPar(e[i], e[i + 1]));
const estadoCom = (ids) => ({ poderes: Object.fromEntries(ids.map((id) => [id, 1])) });

test('três fusões de seis elementos diferentes abrem a União, e há 3.150 jeitos', () => {
  assert.deepEqual(new Set(uniaoDe(estadoCom(tres(...SEIS)))), new Set(SEIS));
  assert.equal(uniaoDe(estadoCom(tres('fogo', 'gelo', 'raio', 'vento', 'sombra', 'fogo'))), null);
  assert.equal(uniaoDe(estadoCom(tres(...SEIS).slice(0, 2))), null);
  assert.equal(uniaoDe({ poderes: Object.fromEntries(SEIS.map((e) => [e, 5])) }), null, 'magias soltas não contam');
  const ids = Object.keys(FUSOES);
  let n = 0;
  for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) for (let c = b + 1; c < ids.length; c++) if (uniaoDe(estadoCom([ids[a], ids[b], ids[c]]))) n++;
  assert.equal(n, 3150);
});

test('a carta de fusão avisa quando completa os seis', () => {
  const [a, b, c] = tres(...SEIS);
  const e = { poderes: { [a]: 1, [b]: 1, sombra: 5, luz: 5 } };
  assert.equal(completaUniao(e, { tipo: 'fusao', id: c }), true);
  assert.equal(completaUniao({ poderes: { [a]: 1, sombra: 5, luz: 5 } }, { tipo: 'fusao', id: c }), false);
  assert.equal(completaUniao(e, { tipo: 'poder', id: 'terra' }), false);
  assert.ok(e.poderes.sombra, 'perguntar não muda nada');
});

test('o Despertar da União dura 14 s, e o comum continua com 10', () => {
  const dura = (...mais) => { const d = despertarNovo(); d.pontos = d.custo; ativar(d, ...mais); return d.ativo; };
  assert.deepEqual([dura(), dura(0, UNIAO.duracao), dura(2, UNIAO.duracao)], [DESPERTAR.duracao, 14, 16]);
});

/** Horda parada em volta de você, com tudo o que a União pede da cena. */
function cena(quantos = 8) {
  const imagem = new Proxy({}, { get: () => () => imagem });
  const c = { golpes: [], curas: 0, avisos: [], estado: Object.assign(criarEstado(), { nivel: 20 }), atuais: { dano: 1, efeitos: 1 }, jogador: { x: 0, y: 0 }, add: { graphics: () => imagem, image: () => imagem }, efeitos: { anim() {}, tremer() {}, raio() {} }, mundo: { avisar: (...a) => c.avisos.push(a) } };
  const vivos = Array.from({ length: quantos }, (_, i) => ({ serie: i, vivo: true, x: 40 + i * 30, y: 0, raio: 8, vida: 1000, vidaMax: 1000, acumulado: 0, elite: false, lento: 0, tipo: {} }));
  c.horda = { vivos, queimar: (e) => { e.fogo = true; }, prender: (e) => { e.preso = true; }, tontear: (e) => { e.tonto = true; }, molhar: (e) => { e.molhado = true; } };
  c.curarPontos = (n) => { c.curas += n; };
  c.danificar = (e, dano, fonte) => { c.golpes.push({ e, dano, fonte, elemento: c.uniao.tocando }); e.vida -= dano; if (e.vida <= 0) e.vivo = false; };
  c.uniao = new Uniao(c);
  c.andar = (t) => { for (let i = 0; i < Math.round(t * 60); i++) c.uniao.avancar(1 / 60); };
  return c;
}

test('a cada 2 s um elemento fere, uma vez cada, quem está na tela; no fim, os seis juntos', () => {
  const c = cena();
  c.horda.vivos.push({ ...c.horda.vivos[0], serie: 99, x: 900 }); // fora da tela
  for (const e of c.horda.vivos) e.vida = e.vidaMax = 1e6;
  c.uniao.comecar(SEIS);
  c.andar(1.9);
  assert.equal(c.golpes.length, 0);
  c.andar(1);
  assert.deepEqual([c.golpes.length, new Set(c.golpes.map((g) => g.elemento))], [8, new Set(['fogo'])]);
  assert.ok(c.golpes.every((g) => g.fonte === 'uniao' && g.e.serie !== 99));
  c.andar(11);
  assert.deepEqual([...new Set(c.golpes.map((g) => g.elemento))], SEIS, 'um de cada vez, na ordem');
  c.golpes.length = 0;
  c.uniao.terminar();
  c.andar(2);
  assert.equal(c.golpes.length, 48);
  assert.deepEqual(new Set(c.golpes.map((g) => g.elemento)), new Set(SEIS));
  assert.deepEqual([c.uniao.ativa, c.uniao.ondas.length, c.uniao.fila.length], [false, 0, 0]);
  c.golpes.length = 0;
  c.andar(5);
  assert.equal(c.golpes.length, 0, 'acabou de verdade');
});

test('cada elemento deixa a sua marca, e a Sombra derruba só quem é comum e está fraco', () => {
  const soltar = (elemento, preparar = () => {}) => { const c = cena(3); preparar(c); c.uniao.soltar(elemento); c.andar(1.5); return c; };
  assert.deepEqual(Object.keys(GOLPES_DA_UNIAO).sort(), [...ELEMENTOS].sort());
  for (const [elemento, sinal] of [['fogo', 'fogo'], ['gelo', 'preso'], ['terra', 'tonto'], ['agua', 'molhado'], ['tempo', 'lento']]) assert.ok(soltar(elemento).horda.vivos.every((e) => e[sinal]), elemento);
  assert.equal(soltar('luz').curas, GOLPES_DA_UNIAO.luz.cura);
  assert.ok(soltar('sangue').curas > 0);
  const c = soltar('sombra', (q) => { const [a, b, d] = q.horda.vivos; for (const e of [a, b, d]) e.vidaMax = 1e5; a.vida = b.vida = 2e4; d.vida = 9e4; b.elite = true; });
  assert.deepEqual(c.horda.vivos.map((e) => e.vivo), [false, true, true]);
});

test('cair ou trocar de andar não deixa onda para trás', () => {
  const c = cena();
  c.uniao.comecar(SEIS);
  c.andar(2.1);
  c.uniao.limpar();
  assert.deepEqual([c.uniao.ativa, c.uniao.ondas.length], [true, 0]);
  c.uniao.apagar();
  c.golpes.length = 0;
  c.andar(4);
  assert.equal(c.golpes.length, 0);
});
