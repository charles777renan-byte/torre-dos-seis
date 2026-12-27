import { INIMIGOS } from '../src/dados/inimigos.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { criarEstado } from '../src/sistemas/estado.js';
import { sortearTracos, aplicarCarta, descreverCarta } from '../src/sistemas/cartas.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { tracosDevidos, aprenderTraco, avancarTracos, contarAbate, contarCristais, contarGolpe, soltarGolpeUnico, desviou } from '../src/sistemas/tracos.js';
import { TRACOS } from '../src/dados/tracos.js';
import { ESPECIAIS } from '../src/dados/especiais.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { SONS, NOTAS, LUGARES } from '../src/dados/sons.js';
import { ANDARES } from '../src/dados/andares/index.js';
import { MUSICA } from '../src/dados/musica.js';
import { frequencia, perigoDaPartida } from '../src/sistemas/musica.js';
import { lerOpcoes, mudarOpcao, opcoes } from '../src/sistemas/opcoes.js';
import { carregar, registrarPartida, escolherEspecial } from '../src/sistemas/salvamento.js';

const caixa = (v = null) => ({ v, getItem() { return this.v; }, setItem(_, x) { this.v = x; } });

test('traços vêm nos níveis 10, 20 e 30, sem repetir', () => {
  const e = criarEstado();
  e.nivel = 9;
  assert.equal(tracosDevidos(e), 0);
  e.nivel = 45;
  for (let i = 3; i > 0; i--) {
    assert.equal(tracosDevidos(e), i);
    const cartas = sortearTracos(e);
    assert.equal(new Set(cartas.map((c) => c.id)).size, 3);
    for (const c of cartas) { assert.ok(!e.tracos[c.id]); assert.ok(descreverCarta(c).linhas[0]); }
    aplicarCarta(e, cartas[0]);
  }
  assert.equal(tracosDevidos(e), 0);
});

test('Teimosia: só abaixo de 25%, com intervalo e até 5 vezes', () => {
  const e = criarEstado();
  aprenderTraco(e, 'teimosia');
  e.vida = 30;
  assert.equal(contarGolpe(e, 100), false);
  e.vida = 20;
  assert.equal(contarGolpe(e, 100), true);
  assert.equal(contarGolpe(e, 100), false, 'espera o intervalo');
  for (let i = 0; i < 9; i++) { avancarTracos(e.tracos, 31); contarGolpe(e, 100); }
  assert.equal(e.tracos.teimosia.vezes, 5);
  assert.ok(Math.abs(calcularAtributos(e).dano - 1.4) < 1e-9);
});

test('Golpe Final: libera a cada 120 abates e gasta a conta', () => {
  const e = criarEstado();
  aprenderTraco(e, 'golpeUnico');
  for (let i = 0; i < 119; i++) contarAbate(e.tracos);
  assert.equal(soltarGolpeUnico(e.tracos, 40), 0);
  contarAbate(e.tracos);
  assert.equal(soltarGolpeUnico(e.tracos, 40), 600);
  assert.equal(soltarGolpeUnico(e.tracos, 40), 0);
});

test('Corpo que Refaz recomeça a contar a cada golpe', () => {
  const e = criarEstado();
  aprenderTraco(e, 'refaz');
  assert.deepEqual(avancarTracos(e.tracos, 3.9), []);
  assert.deepEqual(avancarTracos(e.tracos, 0.2), ['refaz']);
  contarGolpe(e, 100);
  assert.deepEqual(avancarTracos(e.tracos, 1), []);
});

test('Chamado: as três missões podem ser cumpridas ou perdidas', () => {
  for (const [i, tipo] of Object.keys(TRACOS.chamado.missoes).entries()) {
    const e = criarEstado();
    aprenderTraco(e, 'chamado');
    assert.deepEqual(avancarTracos(e.tracos, 6, () => (i + 0.5) / 3), ['missao']);
    const m = e.tracos.chamado.missao;
    assert.equal(m.tipo, tipo);
    if (tipo === 'intacta') { contarAbate(e.tracos); contarGolpe(e, 100); assert.equal(m.feito, 0, 'levar dano zera'); }
    for (let k = 0; k < m.meta; k++) { contarAbate(e.tracos); contarCristais(e.tracos, 1); }
    assert.deepEqual(avancarTracos(e.tracos, 0.1), ['cumprida']);
    avancarTracos(e.tracos, 61, () => 0);
    assert.deepEqual(avancarTracos(e.tracos, 99), ['perdida']);
  }
});

test('Olhar Desperto só desvia com o traço', () => {
  const e = criarEstado();
  assert.equal(desviou(e.tracos, () => 0), false);
  aprenderTraco(e, 'olhar');
  assert.equal(desviou(e.tracos, () => 0.14), true);
  assert.equal(desviou(e.tracos, () => 0.16), false);
});

test('todo som pedido pelo jogo tem receita', () => {
  const pedidos = new Set(Object.keys(FUSOES).filter((id) => !['tornado', 'legiao', 'vazio'].includes(id)));
  for (const pasta of ['cenas', 'chefes', 'entidades', 'especiais', 'golpes', 'eventos', 'poderes', 'sistemas']) {
    for (const f of readdirSync(`src/${pasta}`)) for (const [, nome] of readFileSync(`src/${pasta}/${f}`, 'utf8').matchAll(/tocar\('([^']+)'/g)) pedidos.add(nome);
  }
  const chefes = readFileSync('src/dados/chefes.js', 'utf8');
  for (const [, id] of chefes.matchAll(/\{ id: '(\w+)'/g)) pedidos.add(`chefe_${id}`);
  for (const nome of pedidos) assert.ok(SONS[nome], nome);
  for (const nome of ['xamaLanca', 'javaliAvisa', ...Object.keys(INIMIGOS).map((id) => `abate_${id}`), ...ANDARES.flatMap((d) => [`passo_${d.id}`, `chao_${d.id}`, `detalhe_${d.id}`])]) assert.ok(SONS[nome], nome);
  for (const id of Object.keys(MUSICA.centros)) if (id !== 'calma') assert.ok(SONS[`chao_${id}`], id);
  for (const e of Object.keys(NOTAS)) assert.ok(SONS[`elemento_${e}`] && SONS[`juncao_${e}`], e);
  for (const { id } of ANDARES) assert.ok(LUGARES[id], id);
});

test('música e poderes usam as mesmas notas', () => {
  const classe = (f) => Math.round(12 * Math.log2(f / 261.6256)) % 12;
  const daEscala = new Set(MUSICA.escala);
  for (const f of Object.values(NOTAS)) assert.ok(daEscala.has((classe(f) + 12) % 12), String(f));
  for (const centro of Object.values(MUSICA.centros)) {
    for (let g = 0; g < 12; g++) assert.ok(daEscala.has(((classe(frequencia(g, centro, 1)) % 12) + 12) % 12), `${g} ${centro}`);
  }
  for (const lista of ['harpa', 'harpaCheia', 'baixo', 'melodia']) for (const d of MUSICA[lista]) assert.equal(d.length, 16, lista);
  for (const d of ['bumbo', 'caixa', 'chimbal', 'tambor']) assert.equal(MUSICA[d].length, 16, d);
  assert.equal(perigoDaPartida(0, 0), 0);
  assert.equal(perigoDaPartida(300, 3000), 1);
});

test('opções resistem a dados estragados e ficam salvas', () => {
  for (const ruim of [null, '{', '7', '{"musica":99,"tremor":"sim"}']) assert.equal(lerOpcoes(caixa(ruim)).musica, 6, String(ruim));
  const g = caixa();
  const antes = opcoes.musica;
  mudarOpcao('musica', 2, g);
  assert.equal(lerOpcoes(g).musica, 2);
  mudarOpcao('musica', antes, g);
});

test('recordes só sobem, e o progresso antigo continua valendo', () => {
  const g = caixa('{"versao":1,"fusoes":{"tornado":2}}');
  assert.deepEqual(carregar(g).recordes, { tempo: 0, abates: 0, nivel: 0, andar: 0 });
  assert.equal(carregar(g).fusoes.tornado, 2);
  const e = Object.assign(criarEstado(), { tempo: 300.7, abates: 500, nivel: 14, andar: 2 });
  aprenderTraco(e, 'olhar');
  assert.deepEqual(registrarPartida(e, 'recinto', g).batidos, ['tempo', 'abates', 'nivel', 'andar']);
  assert.deepEqual(registrarPartida(Object.assign(criarEstado(), { tempo: 200, abates: 900, nivel: 14 }), 'recinto', g).batidos, ['abates']);
  const p = carregar(g);
  assert.deepEqual(p.recordes, { tempo: 300, abates: 900, nivel: 14, andar: 2 });
  assert.deepEqual([p.especiais.recinto, p.tracos.olhar, p.fusoes.tornado], [2, 1, 2]);
  escolherEspecial('pausa', g);
  assert.equal(carregar(g).especial, 'pausa');
  g.v = '{"versao":1,"especial":"constructor","recordes":{"tempo":"x","abates":-4}}';
  assert.equal(carregar(g).especial, 'badalada');
  assert.equal(carregar(g).recordes.tempo, 0);
  assert.equal(Object.values(ESPECIAIS).filter((e) => !e.dono && !e.morador).length, 4);
});
