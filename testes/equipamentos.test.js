import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELOS, RARIDADES, RARIDADE_MAXIMA, CHANCES, ESPACOS, NIVEL_MAX_PECA, INICIAIS, LIMITE_DE_PECAS } from '../src/dados/equipamentos.js';
import * as q from '../src/sistemas/equipamentos.js';
import { carregar, mudarColecao, registrarPartida } from '../src/sistemas/salvamento.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { cheia, guardarReliquia } from '../src/sistemas/reliquias.js';
import { HEROIS } from '../src/dados/herois.js';
import { ESQUIVA } from '../src/dados/movimento.js';
import { ELEMENTOS } from '../src/dados/poderes.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';

const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const caixa = (v = null) => ({ v, getItem() { return this.v; }, setItem(_, x) { this.v = x; } });
const peca = (modelo, raridade = 0, nivel = 1, extra = null) => ({ n: 1, modelo, raridade, nivel, extra });
const cheio = (raridade, quantas) => { const p = q.colecaoInicial(); for (let i = 0; i < quantas; i++) q.novaPeca(p, 'raiz', raridade); return p; };

test('dezessete modelos para todos: seis cajados, cinco deles com as dez magias, seis mantos e cinco luvas', () => {
  for (const [e, n] of [['cajado', 6], ['manto', 6], ['luvas', 5]]) assert.equal(Object.values(MODELOS).filter((m) => m.espaco === e && !m.fixa && !m.dono).length, n, e);
  assert.deepEqual(Object.values(MODELOS).flatMap((m) => m.elementos ?? []).sort(), [...ELEMENTOS].sort());
  assert.deepEqual(INICIAIS.map((id) => MODELOS[id].espaco), Object.keys(ESPACOS));
  for (const t of CHANCES) assert.equal(t.reduce((a, b) => a + b), 100);
});

test('toda peça, em toda raridade e nível, tem texto e melhora ao subir', () => {
  for (const id of Object.keys(MODELOS).filter((m) => !MODELOS[m].fixa)) {
    for (let r = 0; r <= RARIDADE_MAXIMA; r++) {
      const extra = r ? 'area' : null;
      const d = q.descreverPeca(peca(id, r, 1, extra));
      assert.ok(d.linhas.length >= (r ? 2 : 1) && ![...d.linhas, d.preco].some((l) => /undefined|NaN/.test(l)), id);
      const soma = (nivel) => q.valoresDaPeca(peca(id, r, nivel, extra)).ganha.reduce((s, [, v]) => s + Math.abs(v), 0);
      for (let n = 2; n <= NIVEL_MAX_PECA; n++) assert.ok(soma(n) > soma(n - 1), `${id} nível ${n}`);
    }
    const pago = (r) => q.valoresDaPeca(peca(id, r)).paga.reduce((s, [, v]) => s + Math.abs(v), 0);
    assert.ok(pago(2) <= pago(1) / 2, `${id}: o Raro paga metade`);
  }
  assert.equal(q.descreverPeca(peca('forja')).linhas[0], '+12% de dano com Fogo e Raio');
  assert.equal(q.descreverPeca(peca('penas')).preco, '-8 de vida máxima');
});

test('cajado: magia, fusão dos dois elementos, de um só e de nenhum', () => {
  const b = q.bonusDe([peca('forja')]);
  perto(q.forcaDoEquipamento(b, 'fogo'), 1.12);
  perto(q.forcaDoEquipamento(b, 'agua'), 0.97);
  perto(q.forcaDoEquipamento(b, 'dancaTrovao'), 1.12); // Fogo + Raio
  perto(q.forcaDoEquipamento(b, 'choque'), 1.06); // Fogo + Gelo
  perto(q.forcaDoEquipamento(b, 'glaciar'), 0.97); // Gelo + Terra
  perto(q.forcaDoEquipamento(b, 'badalada'), 1);
  perto(q.forcaDoEquipamento(null, 'fogo'), 1);
});

test('as peças chegam aos atributos, e sem peças nada muda', () => {
  const e = criarEstado();
  const antes = calcularAtributos(e);
  e.equipamento = q.bonusDe([]);
  assert.deepEqual(calcularAtributos(e), antes);
  e.equipamento = q.bonusDe([peca('penas'), peca('ferreiro')]);
  const a = calcularAtributos(e);
  assert.equal(a.vidaMax, HEROIS.asahi.vida - 8);
  perto(a.dano, 1.03);
  perto(a.esquiva, ESQUIVA.recarga - 0.6);
  e.equipamento = q.bonusDe([peca('penas', 2, 10, 'recarga')]);
  assert.ok(calcularAtributos(e).esquiva > 1, 'a esquiva nunca fica livre');
  e.equipamento = q.bonusDe([peca('colecionadora')]);
  for (const id of Object.keys(RELIQUIAS).slice(0, 3)) guardarReliquia(e, id);
  assert.ok(cheia(e), 'a Colecionadora comum carrega três');
  e.equipamento = q.bonusDe([peca('colecionadora', 2)]);
  assert.ok(!cheia(e));
});

test('nível custa moedas e para no 10', () => {
  const p = q.colecaoInicial();
  const { n } = p.pecas[0];
  assert.ok(!q.subirNivel(p, n));
  p.moedas = 450;
  for (let i = 1; i < NIVEL_MAX_PECA; i++) assert.ok(q.subirNivel(p, n), String(i));
  assert.equal(p.moedas, 0);
  p.moedas = 999;
  assert.ok(!q.subirNivel(p, n));
});

test('forja: gasta duas livres da mesma raridade, sobe a peça e mantém o nível', () => {
  const p = cheio(0, 2);
  const alvo = p.pecas[0];
  alvo.nivel = 4;
  assert.ok(q.forjar(p, alvo.n));
  assert.equal(p.pecas.length, 3, 'as três iniciais ficaram: as equipadas não são gastas');
  assert.deepEqual([alvo.raridade, alvo.nivel, Boolean(alvo.extra)], [1, 4, true]);
  assert.ok(!q.forjar(p, alvo.n), 'faltam peças incomuns');
  const r = cheio(0, 2);
  q.trancar(r, r.pecas[4].n);
  assert.ok(!q.forjar(r, r.pecas[0].n), 'peça trancada não é gasta');
  const topo = cheio(RARIDADE_MAXIMA, 3);
  assert.ok(!q.forjar(topo, topo.pecas[3].n), 'não passa da raridade máxima');
});

test('vender respeita equipada e trancada e devolve metade dos níveis', () => {
  const p = cheio(0, 1);
  assert.equal(q.vender(p, p.pecas[0].n), 0);
  const x = p.pecas[3];
  x.nivel = 3; // custou 30
  assert.equal(q.vender(p, x.n), RARIDADES[0].venda + 15);
  assert.equal(p.pecas.length, 3);
});

test('o chefe oferece três modelos diferentes; as recusadas viram moedas', () => {
  for (let i = 0; i < 200; i++) assert.equal(new Set(q.ofertaDoChefe(1, q.colecaoInicial(), 'nagi').map((x) => x.modelo)).size, 3);
  const conta = [0, 0, 0];
  let s = 0;
  for (let i = 0; i < 1000; i++) conta[q.sortearRaridade(1, () => (s = (s + 0.001) % 1))]++;
  assert.ok(conta[0] > 580 && conta[0] < 620 && conta[2] > 80 && conta[2] < 120, String(conta));
  const p = q.colecaoInicial();
  const oferta = [peca('raiz'), peca('musgo', 1, 1, 'area'), peca('escriba', 2, 1, 'area')];
  assert.equal(q.receber(p, oferta, 2), 5 + 12);
  assert.equal(p.pecas.at(-1).modelo, 'escriba');
  assert.equal(new Set(p.pecas.map((x) => x.n)).size, 4);
  const lotada = cheio(0, LIMITE_DE_PECAS - 3);
  q.receber(lotada, oferta, 2);
  assert.equal(lotada.pecas.length, LIMITE_DE_PECAS);
  assert.equal(lotada.moedas, 5 + 12 + 30);
});

test('progresso antigo ganha as peças iniciais, e dados estragados não travam', () => {
  const g = caixa('{"versao":1,"fusoes":{"tornado":2},"recordes":{"tempo":90}}');
  const p = carregar(g);
  assert.equal(p.fusoes.tornado, 2);
  assert.deepEqual(p.colecao.pecas.map((x) => x.modelo), INICIAIS);
  assert.equal(q.equipadas(p.colecao, 'asahi').length, 3);
  mudarColecao((c) => { c.moedas += 40; return q.subirNivel(c, 1); }, g);
  assert.equal(carregar(g).colecao.moedas, 30);
  assert.equal(carregar(g).fusoes.tornado, 2, 'o resto do progresso fica');
  for (const ruim of [{ pecas: 'x' }, { pecas: [null, { modelo: 'constructor', raridade: 0, nivel: 1, n: 1 }] }, { moedas: -5 }, { pecas: [{ n: 1, modelo: 'raiz', raridade: 99, nivel: 1 }] }]) {
    const c = q.lerColecao(ruim);
    assert.equal(c.pecas.length, 3);
    assert.equal(c.moedas, 0);
  }
  const c = q.lerColecao({ pecas: [{ n: 4, modelo: 'raiz', raridade: 1, nivel: 2, extra: 'hacker' }], equipado: { manto: 4 }, moedas: 7 });
  assert.deepEqual([c.pecas[0].extra, c.equipado, c.moedas], [null, { asahi: {} }, 7]);
});

test('a partida rende moedas por tempo, chefe, novidade e bloco vencido', () => {
  const g = caixa();
  const e = Object.assign(criarEstado(), { tempo: 615, chefes: 2, vencidos: 4, novidades: 1, tracos: { olhar: {} } });
  const r = registrarPartida(e, 'badalada', g);
  assert.deepEqual(r.ganhos, { tempo: 61, guardioes: 50 + 60, bloco: 60, novidades: 10, bolso: 0, pactos: 0, provacao: 0, missoes: 0, dia: 0, total: 241 });
  assert.equal(r.moedas, 241);
  assert.equal(carregar(g).colecao.moedas, r.moedas);
  assert.equal(registrarPartida({ ...e, novidades: 0 }, 'badalada', g).moedas, 231, 'o traço já não é novidade');
});
