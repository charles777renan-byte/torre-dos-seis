// Os andares da Forja no jogo e nas telas: o ritmo, o começo direto no 9 e os salvamentos de quando a torre tinha 6 e 8 andares. O que é só do 11 e do 12 está em torre-de-12.test.js.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANDARES, BLOCOS, blocoCompleto, cartasDoComeco } from '../src/dados/andares/index.js';
import { FORJA } from '../src/dados/andares/forja.js';
import { MARE } from '../src/dados/lava.js';
import { AGENDA, CHEFES } from '../src/dados/chefes.js';
import { CICLO } from '../src/dados/eventos.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { carregar, conferirConquistas, escolherComeco, registrarAndar } from '../src/sistemas/salvamento.js';
import { lerSubida, voltarEstado, fotografar } from '../src/sistemas/subida.js';
import { andaresDoMapa, andarDeInicio, blocoAberto, blocoMaisAlto } from '../src/sistemas/mapa.js';
import { liberadas, provacaoDoComeco } from '../src/sistemas/provacoes.js';
import { destinos, estaoFora, mandar, moedasDaExpedicao } from '../src/sistemas/expedicoes.js';
import { andarDe, corpoDoAndar, curvaDaHorda, vidaDoGuardiao } from '../src/sistemas/torre.js';
import { larguraDe } from '../src/arte/fonte.js';
import { quebrar } from '../src/sistemas/mudancas.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { deOndeSobe, linhaDosComecos } = await import('../src/cenas/Preparo.js');
const { blocoAcima } = await import('../src/cenas/Vitoria.js');
const { deQuaisBlocos } = await import('../src/cenas/Mapa.js');

const salvo = (n) => JSON.parse(readFileSync(new URL(`./salvos/torre-de-${n}-andares.json`, import.meta.url), 'utf8'));
const gaveta = (progresso = null, subida = null) => { const m = new Map(); if (progresso) m.set('acorde.progresso', JSON.stringify(progresso)); if (subida) m.set('torre.subida', JSON.stringify(subida)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const N = ANDARES.length;

// ---------- O ritmo ----------

test('a Forja tem os andares 9 a 12, todos com lava, e está completa', () => {
  assert.deepEqual(FORJA.map((a) => [a.id, a.massa, a.chefe, a.lava]), [['minas', 'kobold', 'verme', 'minas'], ['rio', 'magma', 'tita', 'rio'], ['oficina', 'automato', 'colosso', 'oficina'], ['vulcao', 'centelha', 'fenix', 'vulcao']]);
  assert.deepEqual([N, blocoCompleto('ruinas'), blocoCompleto('geleiras'), blocoCompleto('forja')], [12, true, true, true]);
  assert.deepEqual(FORJA.map((a) => Boolean(a.convergencia)), [false, false, false, true], 'a convergência fica para o último do bloco');
  assert.deepEqual([1, 5, 9].map(cartasDoComeco), [0, 2, 4]);
});

test('nenhuma cena marcada cai na primeira cheia, nem em cima de outra, nem do evento que chega', () => {
  const sobe = MARE.baixa + MARE.aviso;
  const secou = sobe + MARE.sobe + MARE.cheia;
  for (const a of FORJA) {
    const cenas = a.momentos.filter((m) => m.tipo !== 'quietude' && m.tipo !== 'faixa');
    for (const m of cenas) assert.ok(m.em < sobe || m.em >= secou, `${a.id}: ${m.tipo} aos ${m.em} s`);
    // Cenas, elites e formações: pelo menos oito segundos entre uma coisa e outra.
    const horas = [...cenas.map((m) => m.em), ...a.elites, ...a.formacoes.map((f) => f.em)].sort((x, y) => x - y);
    horas.slice(1).forEach((t, i) => assert.ok(t - horas[i] >= 8, `${a.id}: ${horas[i]} s e ${t} s`));
    for (const t of horas) assert.ok(Math.abs(t - (CICLO.inicio - CICLO.aviso)) >= 8, `${a.id}: ${t} s em cima do aviso do evento`);
    for (const t of horas) assert.ok(Math.abs(t - 90) >= 10, `${a.id}: ${t} s em cima da Bigorna`);
    const quieto = a.momentos.at(-1);
    assert.deepEqual([quieto.tipo, quieto.em], ['quietude', 280]);
    assert.ok(horas.at(-1) <= quieto.em - 14 && curvaDaHorda(a, 285) <= 0.4 && curvaDaHorda(a, AGENDA.chega) === 1);
  }
});

test('a horda respira nas lições e aperta entre elas, perto da média dos andares de baixo', () => {
  const media = (a) => Array.from({ length: 300 }, (_, t) => curvaDaHorda(a, t)).reduce((s, v) => s + v, 0) / 300;
  for (const a of FORJA) {
    assert.ok(media(a) > 0.95 && media(a) < 1.12, `${a.id}: ${media(a).toFixed(2)}`);
    for (const m of a.momentos.filter((q) => q.tipo === 'solo' || q.tipo === 'montinhos' || q.tipo === 'trem' || q.em === 70)) assert.ok(curvaDaHorda(a, m.em) <= 0.8, `${a.id}: ${m.tipo}`);
  }
});

test('os guardiões da Forja aguentam mais do que os de baixo, venha você do 1 ou do 9', () => {
  const vida = (andar, comeco) => { const { chefe } = andarDe(andar); return CHEFES[chefe].vida * vidaDoGuardiao(chefe, { andar, comeco }); };
  let antes = 0;
  for (let n = 1; n <= N; n++) { assert.ok(vida(n, 1) > antes, `andar ${n}`); antes = vida(n, 1); }
  assert.ok(vida(9, 9) > vida(5, 5) && vida(10, 9) > vida(6, 5) && vida(10, 9) > vida(9, 9));
  for (const a of FORJA) assert.ok(corpoDoAndar(a) >= 1);
});

// ---------- Começar no 9 ----------

test('a Forja abre para quem venceu o andar 8, e a subida lembra o começo no 9', () => {
  const g = gaveta();
  for (const a of ANDARES.slice(0, 7)) registrarAndar(a.id, 300, null, 0, g);
  escolherComeco(9, g);
  assert.deepEqual([blocoAberto(carregar(g), 'forja'), carregar(g).comeco], [false, 1]);
  registrarAndar('ninho', 300, 'geleiras', 1300, g);
  escolherComeco(9, g);
  const p = carregar(g);
  assert.deepEqual([blocoAberto(p, 'forja'), p.comeco, andarDeInicio(p, 9), blocoMaisAlto(p)], [true, 9, 9, 3]);
  assert.equal(blocoAberto(p, 'reino'), false);
  assert.deepEqual(destinos(p), [1, 2, 3, 4, 5, 6, 7, 8]);
  registrarAndar('minas', 300, null, 0, g); registrarAndar('rio', 300, null, 700, g);
  const fim = carregar(g);
  assert.equal(fim.blocos.forja, undefined, 'até o 10, ela não conta como vencida');
  assert.deepEqual(andaresDoMapa(fim).slice(8, 13).map((a) => a.estado), ['vencido', 'vencido', 'proximo', 'fechado', 'nevoa']);
  fim.vila.moradores.aia = 1;
  assert.ok(mandar(fim, 10) && moedasDaExpedicao(10) > moedasDaExpedicao(8));
  fim.vila.moradores.orin = 1;
  assert.deepEqual([liberadas(fim, 'geleiras'), liberadas(fim, 'forja'), provacaoDoComeco(fim, 9)], [1, 0, 0]);
});

test('"Começar em" mostra três blocos pelo nome e cabe cinco, sem sair do vão entre os painéis', () => {
  const ids = Object.keys(BLOCOS);
  for (let n = 2; n <= ids.length; n++) {
    const { inicio, itens } = linhaDosComecos(ids.slice(0, n));
    assert.equal(itens.length, n);
    assert.ok(inicio >= 212 && itens.at(-1).x + itens.at(-1).l <= 428, `${n} blocos`);
    itens.forEach((q, i) => { assert.ok(larguraDe(q.nome) <= q.l - 6 && q.l >= 26, q.nome); if (i) assert.ok(q.x >= itens[i - 1].x + itens[i - 1].l + 2); });
    if (n <= 3) assert.deepEqual(itens.map((q) => q.nome), ids.slice(0, n).map((id) => BLOCOS[id].nome));
  }
  assert.match(deOndeSobe(5), /andar 5.*duas cartas/);
  assert.match(deOndeSobe(9), /andar 9.*quatro cartas/);
  assert.equal(deQuaisBlocos(['ruinas']), 'Cada subida começa no andar 1');
  assert.equal(deQuaisBlocos(['ruinas', 'geleiras', 'forja']), 'Suba das Ruínas, das Geleiras ou da Forja');
});

test('do 8 se sobe para a Forja; depois do 12, só a subida sem fim, sem prometer o que não existe', () => {
  assert.deepEqual([blocoAcima(4), blocoAcima(8), blocoAcima(10), blocoAcima(12)], ['geleiras', 'forja', null, null]);
  const t = readFileSync(new URL('../src/cenas/Vitoria.js', import.meta.url), 'utf8');
  for (const [, frase] of t.matchAll(/(?:linha|sobre|parar): '([^']+)'/g)) assert.equal(quebrar(frase, 600).length, 1, frase);
  assert.ok(larguraDe('Subir para a Forja') * 2 <= 214);
  for (const f of ['Vitoria', 'Preparo', 'Treino', 'Provacoes', 'Expedicao']) assert.doesNotMatch(readFileSync(new URL(`../src/cenas/${f}.js`, import.meta.url), 'utf8').replace(/\/\/.*$|\/\*[^]*?\*\//gm, ''), /Reino Morto|Cidade dos Céus|Yoru|Akari|em breve/i, f);
});

// ---------- Salvamentos de versões antigas, escritos pelo código delas ----------

for (const n of [6, 8]) test(`o progresso da torre de ${n} andares abre inteiro, e nada se perde`, () => {
  const { progresso } = salvo(n);
  const g = gaveta(progresso);
  const p = carregar(g);
  assert.deepEqual([p.andares, p.blocos, p.recordes, p.herois], [progresso.andares, progresso.blocos, progresso.recordes, progresso.herois]);
  assert.deepEqual([p.colecao.moedas, p.colecao.pecas, p.vida, p.comeco], [progresso.colecao.moedas, progresso.colecao.pecas, progresso.vida, 5]);
  assert.equal(blocoAberto(p, 'forja'), n === 8);
  assert.equal(andaresDoMapa(p).find((a) => a.estado === 'proximo').numero, n + 1);
  // As conquistas dos guardiões que tinham ficado sem chegam para quem já os venceu.
  const novas = conferirConquistas(null, false, g);
  const caidos = ['urso', 'serpente', 'gigante', 'dragao'].slice(0, n - 4);
  assert.deepEqual(novas.filter((id) => ['urso', 'serpente', 'gigante', 'dragao', 'verme', 'tita'].includes(id)), caidos);
  if (n < 8) return;
  assert.deepEqual(p.vila.provacoes, { venceu: { ruinas: 3, geleiras: 3 }, escolhe: { ruinas: 2, geleiras: 4 } });
  assert.deepEqual([liberadas(p, 'ruinas'), liberadas(p, 'geleiras'), liberadas(p, 'forja'), provacaoDoComeco(p, 5), provacaoDoComeco(p, 9)], [4, 4, 0, 4, 0]);
  assert.ok(p.vila.expedicao.andar === 8 && !estaoFora(p.vila));
});

for (const n of [6, 8]) test(`toda subida guardada na torre de ${n} andares continua de onde parou`, () => {
  const { subidas } = salvo(n);
  assert.equal(Object.keys(subidas).length, 20);
  for (const [caso, guardada] of Object.entries(subidas)) {
    const era = guardada.ponto.estado;
    const { ponto, agora } = lerSubida(gaveta(null, guardada));
    assert.ok(ponto && agora, caso);
    const e = voltarEstado(ponto);
    for (const k of ['andar', 'nivel', 'vida', 'poderes', 'abates', 'tempo', 'chefes', 'comeco', 'heroi', 'lumes', 'vencidos']) assert.deepEqual(e[k], era[k], `${caso}: ${k}`);
    // Onde a torre dava a volta sem fim agora há um andar de verdade: a subida volta a ter um fim. Acima do último, segue sem fim.
    const novo = era.andar > n && era.andar <= N;
    assert.equal(e.semFim, novo ? false : Boolean(era.semFim), caso);
    assert.deepEqual(ponto.escadaria, novo ? null : guardada.ponto.escadaria, `${caso}: o guardião que caiu ali não era o de agora`);
    if (novo) assert.equal(e.noAndar, 0, caso);
    // Os eventos dos andares que ela já viu ficam; os dos andares novos se sorteiam de novo.
    assert.deepEqual(ponto.ordem, guardada.ponto.ordem.slice(0, novo ? n : Math.max(n, era.andar)), caso);
    assert.equal(ponto.andares, N, caso);
    const bloco = Object.values(BLOCOS).find((b) => b.de <= e.andar && e.andar <= b.ate);
    if (bloco) assert.ok(e.blocoDesde === null || (e.blocoDesde >= 0 && e.blocoDesde <= e.tempo), caso);
    // Ler e guardar de novo não muda mais nada.
    assert.deepEqual(lerSubida(gaveta(null, { versao: 1, ponto, agora })).ponto, ponto, caso);
  }
});

test('a subida parada na escadaria do 8 sobe para a Forja com tudo, e o carimbo novo é o da torre de agora', () => {
  const { ponto } = lerSubida(gaveta(null, salvo(8).subidas['do 1, no 8, na escadaria']));
  const e = voltarEstado(ponto);
  assert.deepEqual([e.andar, e.semFim, blocoAcima(e.andar), ponto.escadaria], [8, false, 'forja', { escolha: 'bau' }]);
  const foto = fotografar({ estado: criarEstado(), idEspecial: 'badalada', especial: {}, pecas: [], premios: [], achadas: [], chefesVencidos: new Set(), dons: {}, reliquias: {}, escadaria: {}, mundo: { calendario: { ordem: [] } } });
  assert.equal(foto.andares, N);
});
