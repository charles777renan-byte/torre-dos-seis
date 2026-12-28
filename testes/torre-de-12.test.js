// A torre com 12 andares: quem parou quando ela tinha 10, os andares 11 e 12 nas telas, e o que vem depois do 12.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANDARES, BLOCOS, blocoCompleto } from '../src/dados/andares/index.js';
import { FORJA } from '../src/dados/andares/forja.js';
import { CHEFES } from '../src/dados/chefes.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { CONQUISTAS, GRUPOS } from '../src/dados/conquistas.js';
import { RELEVOS } from '../src/sistemas/lava.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { carregar, conferirConquistas, escolherComeco, registrarAndar, registrarPartida, registrarProvacao } from '../src/sistemas/salvamento.js';
import { encerrarPendente, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { Mundo } from '../src/sistemas/mundo.js';
import { andarEmFoco, andaresDoMapa, andarDeInicio, blocoAberto, blocoMaisAlto, jaSaiu, melhorSubida } from '../src/sistemas/mapa.js';
import { liberadas, provacaoDoComeco } from '../src/sistemas/provacoes.js';
import { destinos, estaoFora, mandar, voltaram } from '../src/sistemas/expedicoes.js';
import { Calendario } from '../src/sistemas/calendario.js';
import { andarDe, furiaDaTorre } from '../src/sistemas/torre.js';
import { larguraDe } from '../src/arte/fonte.js';
import { quebrar } from '../src/sistemas/mudancas.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { andaresVencidos, blocoAcima, luzesQueChamam, quemNaoChama } = await import('../src/cenas/Vitoria.js');
const { lugarDaPorta } = await import('../src/cenas/Conquistas.js');
const { Jogo } = await import('../src/cenas/Jogo.js');
const { nomeDaCena } = await import('../src/sistemas/treino.js');

const salvo = (n) => JSON.parse(readFileSync(new URL(`./salvos/torre-de-${n}-andares.json`, import.meta.url), 'utf8'));
const gaveta = (progresso = null, subida = null) => { const m = new Map(); if (progresso) m.set('acorde.progresso', JSON.stringify(progresso)); if (subida) m.set('torre.subida', JSON.stringify(subida)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const N = ANDARES.length;

// ---------- Quem parou na torre de 10 andares ----------

test('a torre tem 12 andares, 12 guardiões diferentes, e tudo o que os dois novos citam existe', () => {
  assert.equal(N, 12);
  assert.equal(new Set(ANDARES.map((a) => a.chefe)).size, 12);
  assert.deepEqual(Object.keys(CHEFES), ANDARES.map((a) => a.chefe));
  assert.ok(['ruinas', 'geleiras', 'forja'].every(blocoCompleto) && !blocoCompleto('reino'));
  for (const a of FORJA.slice(2)) {
    assert.ok(RELEVOS[a.lava] && CHEFES[a.chefe] && INIMIGOS[a.massa], a.id);
    for (const id of [...Object.keys(a.inimigos), ...a.momentos.map((m) => m.id).filter(Boolean)]) assert.ok(INIMIGOS[id], id);
    for (const id of a.eventos) assert.ok(EVENTOS[id], id);
    for (const m of a.momentos.filter((q) => q.tipo !== 'quietude')) assert.ok(nomeDaCena(m), m.tipo);
    assert.equal(ANDARES.find((q) => q.id === a.id).chefe, a.chefe, 'nenhuma ligação provisória ficou para trás');
  }
});

test('o progresso da torre de 10 andares abre inteiro: tempos, moedas, heróis, Vila, Provações e conquistas', () => {
  const { progresso } = salvo(10);
  const g = gaveta(progresso);
  const p = carregar(g);
  for (const k of ['andares', 'blocos', 'recordes', 'herois', 'vida', 'vila', 'colecao', 'dicas', 'conquistas', 'comeco', 'especiais']) assert.deepEqual(p[k], progresso[k], k);
  assert.deepEqual([blocoAberto(p, 'forja'), blocoAberto(p, 'reino'), blocoMaisAlto(p), andarDeInicio(p, 9)], [true, false, 3, 9]);
  const mapa = andaresDoMapa(p);
  assert.deepEqual(mapa.slice(8, 13).map((a) => a.estado), ['vencido', 'vencido', 'proximo', 'fechado', 'nevoa']);
  assert.equal(andarEmFoco(mapa).numero, 11);
  assert.ok(voltaram(p.vila) && !estaoFora(p.vila) && p.vila.expedicao.andar === 10);
  assert.deepEqual([liberadas(p, 'geleiras'), liberadas(p, 'forja'), provacaoDoComeco(p, 9)], [4, 0, 0]);
  assert.deepEqual(conferirConquistas(null, false, g).filter((id) => GRUPOS.guardioes.lista[id]), [], 'os guardiões de antes não pagam de novo, e os novos ainda não caíram');
  // Só abrir o jogo e mexer numa coisa não perde nenhuma outra.
  escolherComeco(1, g);
  assert.deepEqual({ ...carregar(g), comeco: 9 }, p);
});

test('toda subida guardada na torre de 10 andares continua de onde parou, com tudo', () => {
  const { subidas } = salvo(10);
  assert.equal(Object.keys(subidas).length, 24);
  for (const [caso, guardada] of Object.entries(subidas)) {
    const era = guardada.ponto.estado;
    assert.equal(guardada.ponto.andares, 10, caso);
    const { ponto, agora } = lerSubida(gaveta(null, guardada));
    assert.ok(ponto && agora, caso);
    const e = voltarEstado(ponto);
    for (const k of ['andar', 'nivel', 'vida', 'poderes', 'abates', 'tempo', 'chefes', 'comeco', 'heroi', 'lumes', 'vencidos', 'rupturas', 'bigornaEm', 'fusoesFeitas', 'blocoDesde']) assert.deepEqual(e[k], era[k], `${caso}: ${k}`);
    // O tempo parado ninguém contava ainda: vale como perdido, para não virar "não parou".
    assert.deepEqual(e.conta, { parado: 9999, elites: 0, cristais: 0, semGolpeDele: 0, ...era.conta }, caso);
    // No 11 e no 12, onde a torre dava a volta, agora há andares de verdade: a subida volta a ter um fim. Do 13 em diante, segue sem fim.
    const novo = era.andar === 11 || era.andar === 12;
    assert.equal(e.semFim, era.andar > 12, caso);
    assert.deepEqual(ponto.escadaria, novo ? null : guardada.ponto.escadaria, `${caso}: o guardião que caiu ali não era o de agora`);
    assert.equal(e.noAndar, novo && guardada.ponto.escadaria ? 0 : novo ? 0 : era.noAndar, caso);
    assert.deepEqual(ponto.ordem, guardada.ponto.ordem.slice(0, novo ? 10 : Math.max(10, era.andar)), caso);
    // O evento do andar novo sai dos que ele aceita.
    if (novo) { const c = new Calendario(); c.ordem = [...ponto.ordem]; assert.ok(ANDARES[era.andar - 1].eventos.includes(c.idDe(era.andar)), caso); }
    if (novo) assert.deepEqual([ponto.melhores, ponto.tempoDoBloco], [null, null], caso);
    assert.equal(ponto.andares, 12, caso);
    assert.deepEqual(lerSubida(gaveta(null, { versao: 1, ponto, agora })).ponto, ponto, `${caso}: ler e guardar de novo não muda mais nada`);
  }
});

test('desistir da subida guardada na torre de 10 andares ainda paga o que ela rendeu', () => {
  const { progresso, subidas } = salvo(10);
  for (const caso of ['do 1, no 11, no meio', 'do 9, no 12, na escadaria', 'do 1, no 22, no meio']) {
    const g = gaveta(progresso, subidas[caso]);
    const antes = carregar(g).colecao.moedas;
    const fim = encerrarPendente(g);
    assert.ok(fim.moedas > 0 && carregar(g).colecao.moedas === antes + fim.moedas, caso);
    assert.equal(lerSubida(g), null);
    assert.deepEqual(carregar(g).andares, progresso.andares, `${caso}: o 11 da volta não vale como o 11 de agora`);
  }
});

test('quem parou na escadaria do 10 sobe para o 11, e não para a tela de vitória', () => {
  const { ponto } = lerSubida(gaveta(null, salvo(10).subidas['do 9, no 10, na escadaria']));
  const estado = voltarEstado(ponto);
  assert.deepEqual([estado.andar, estado.semFim, ponto.escadaria], [10, false, { escolha: 'bau' }]);
  const abertas = [];
  let trocou = 0;
  const jogo = Object.assign(Object.create(Jogo.prototype), { estado, teste: null, scene: { pause() {}, launch: (n) => abertas.push(n) }, verConquistas() {}, trocarDeAndar() { trocou++; } });
  jogo.chegarAoTopoDosDegraus();
  assert.deepEqual([trocou, abertas], [1, []]);
  // No 12 a pessoa decide, e na subida sem fim ninguém pergunta mais.
  Object.assign(estado, { andar: 12 });
  jogo.scene.launch = (n) => abertas.push(n);
  jogo.cenaDoFim = () => 'Vitoria';
  jogo.chegarAoTopoDosDegraus();
  assert.deepEqual([trocou, abertas], [1, ['Vitoria']]);
  estado.semFim = true;
  jogo.chegarAoTopoDosDegraus();
  assert.deepEqual([trocou, abertas.length], [2, 1]);
});

// ---------- Vencer a Forja ----------

test('vencer o 12 fecha a Forja: tempo do bloco, Provações, destinos, conquistas e a luz de Rai', () => {
  const g = gaveta(salvo(10).progresso);
  registrarAndar('oficina', 320, null, 0, g);
  assert.equal(carregar(g).blocos.forja, undefined);
  registrarAndar('vulcao', 330, 'forja', 1300, g);
  const p = carregar(g);
  assert.deepEqual([p.blocos.forja, melhorSubida(p), p.andares.oficina, p.andares.vulcao], [1300, 1300, 320, 330]);
  assert.deepEqual(conferirConquistas(null, false, g).filter((id) => GRUPOS.guardioes.lista[id]).sort(), ['colosso', 'fenix']);
  assert.deepEqual(destinos(p), Array.from({ length: 12 }, (_, i) => i + 1));
  p.vila.expedicao.onde = 'casa';
  assert.ok(mandar(p, 12));
  assert.deepEqual([liberadas(p, 'forja'), provacaoDoComeco(p, 9)], [1, 0]);
  assert.ok(registrarProvacao('forja', 1, g));
  assert.equal(liberadas(carregar(g), 'forja'), 2);
  const mapa = andaresDoMapa(p);
  assert.deepEqual([mapa[11].estado, mapa[12].estado, andarEmFoco(mapa).numero, mapa[11].texto], ['vencido', 'nevoa', 12, ANDARES[11].depois], 'depois do 12, a névoa');
  assert.ok(!mapa.some((a) => a.estado === 'proximo'));
  assert.match(luzesQueChamam(quemNaoChama(p)), /duas luzes/);
});

test('a Vitória da Forja mostra os quatro andares, e acima dela só há a subida sem fim', () => {
  assert.deepEqual(andaresVencidos({ andar: 12 }).map((a) => [a.numero, a.id]), [[9, 'minas'], [10, 'rio'], [11, 'oficina'], [12, 'vulcao']]);
  for (const a of ANDARES) { assert.ok(larguraDe(a.nome) <= 110, a.nome); assert.ok(larguraDe(CHEFES[a.chefe].nome) <= 110, a.chefe); }
  assert.equal(blocoAcima(12), null);
  const treze = andarDe(13);
  assert.deepEqual([treze.id, treze.volta, treze.numero], ['masmorra', 1, 13]);
  assert.equal(furiaDaTorre(Object.assign(criarEstado(), { andar: 13, semFim: true })), 0, 'a Fúria espera cinco minutos depois do último andar pronto');
});

// ---------- As telas ----------

test('a aba Guardiões tem lugar para os 12 de agora e para os 20 da torre inteira', () => {
  for (const quantos of [12, 16, 20]) {
    const casas = Array.from({ length: quantos }, (_, i) => lugarDaPorta(i, quantos));
    casas.forEach((q, i) => {
      assert.ok(q.x >= 16 && q.x + q.l <= 624 && q.y >= 63 && q.y + q.a <= 308, `${quantos}: a ${i + 1}ª sai do painel`);
      assert.ok(q.a >= 45, `${quantos}: a medalha não cabe`);
      for (const o of casas.slice(i + 1)) assert.ok(q.x + q.l < o.x || o.x + o.l < q.x || q.y + q.a < o.y || o.y + o.a < q.y, `${quantos}: ${i}`);
    });
  }
  const { l, a } = lugarDaPorta(0, 12);
  for (const id of Object.keys(GRUPOS.guardioes.lista)) {
    const c = CONQUISTAS[id];
    const linhas = quebrar(c.nome, l - 48).length + quebrar(c.texto, l - 48).length;
    assert.ok(quebrar(c.nome, l - 48).length <= 2 && quebrar(c.texto, l - 48).length <= 2 && 5 + linhas * 11 <= a - 18, `${id}: o pedido encosta no prêmio`);
  }
});

test('os textos novos cabem na faixa e não trazem travessão, reticências nem caixa alta', () => {
  for (const a of FORJA.slice(2)) for (const t of [a.nome, a.curto, a.texto, a.textoLivre, a.depois].filter(Boolean)) {
    assert.ok(!/[—…]|\.\.|[A-ZÀ-Ú]{2}/.test(t), t);
    assert.ok(quebrar(t, 600).length === 1, t);
  }
  for (const id of ['colosso', 'fenix']) { const c = CHEFES[id]; assert.ok(larguraDe(c.nome) <= 78 && quebrar(c.titulo, 78).length <= 2, `${id}: não cabe na ficha do Mapa`); }
  assert.equal(new Set(ANDARES.map((a) => a.texto)).size, N);
});

test('registrar a subida que venceu a Forja soma como as outras', () => {
  const g = gaveta(salvo(10).progresso);
  const antes = carregar(g);
  registrarPartida(Object.assign(criarEstado(), { andar: 12, comeco: 9, tempo: 1400, abates: 9000, nivel: 40, chefes: 4, vencidos: 4 }), 'badalada', g);
  const p = carregar(g);
  assert.deepEqual([p.recordes.andar, p.vida.chefes, p.vida.subidas], [12, antes.vida.chefes + 4, antes.vida.subidas + 1]);
  assert.equal(BLOCOS.forja.ate, 12);
});

test('o texto de chegada muda no andar de quem já saiu, e só nele, também com Rai', () => {
  const p = salvo(10).progresso;
  assert.deepEqual([jaSaiu(p, 'setsu'), jaSaiu(p, 'rai')], [true, false]);
  const chegar = (id, prog, heroi = 'asahi') => {
    const m = Object.assign(Object.create(Mundo.prototype), { andar: ANDARES.find((a) => a.id === id), cena: { estado: { heroi }, jaSaiu: (h) => jaSaiu(prog, h) } });
    return Boolean(m.jaSaiu());
  };
  assert.deepEqual([chegar('ninho', p), chegar('vulcao', p)], [true, false]);
  assert.deepEqual([chegar('vulcao', { ...p, herois: { ...p.herois, rai: 1 } }), chegar('ninho', { herois: {}, blocos: {} }), chegar('ninho', { herois: {}, blocos: {} }, 'setsu')], [true, false, true]);
});
