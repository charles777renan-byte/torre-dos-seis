import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ANDARES, BLOCOS, GELEIRAS_ALTAS } from '../src/dados/andares/index.js';
import { HEROIS, JOGAVEIS } from '../src/dados/herois.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { carregar, cenaPorVer, registrarAndar, registrarDica } from '../src/sistemas/salvamento.js';
import { fotografar, guardarSubida, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { larguraDe } from '../src/arte/fonte.js';
import { quebrar } from '../src/sistemas/mudancas.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Jogo } = await import('../src/cenas/Jogo.js');
const { ACOLHIDA } = await import('../src/cenas/Acolhida.js');
const { andaresVencidos, luzesQueChamam, quemNaoChama, tempoDaVitoria } = await import('../src/cenas/Vitoria.js');

const OITO = ANDARES.length >= 8;
const gaveta = (progresso = null) => { const m = new Map(progresso ? [['acorde.progresso', JSON.stringify(progresso)]] : []); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const ORDEM = ['lua', 'nevasca', 'fendas', 'tempestade', 'degelo', 'lua', 'fendas', 'nevasca', 'lua', 'tempestade'];

/** Só o que a fotografia lê da cena. */
function foto(mudar, escadaria = false) {
  const { conta, ...resto } = mudar;
  const estado = Object.assign(criarEstado(), { tempo: 1500, nivel: 60, vida: 90, poderes: { fogo: 5 }, lumes: 3 }, resto);
  Object.assign(estado.conta, conta);
  return fotografar({
    estado, idEspecial: 'cargaChamas', pecas: [], niveisPendentes: 0, reliquiasPendentes: 0, pecasPendentes: 0, pactosPendentes: 0, energiaExtra: 0, premios: [], achadas: [], oferta: null, melhores: { bloco: true }, tempoDoBloco: 1200,
    chefesVencidos: new Set(), especial: { usos: 0, recarga: 0 }, dons: {}, reliquias: {}, mundo: { calendario: { ordem: ORDEM }, vencido: escadaria, caiu: null }, escadaria: { escolha: 'fonte' },
  });
}
const ler = (ponto) => { const g = gaveta(); guardarSubida({ ponto, agora: { especial: ponto.especial, estado: ponto.estado } }, g); const lida = lerSubida(g).ponto; return { ponto: lida, e: voltarEstado(lida) }; };
/** Como a versão de seis andares guardava: sem o carimbo e sem saber quando o bloco começou. */
function deSeis(mudar, escadaria) { const p = foto(mudar, escadaria); delete p.andares; delete p.estado.blocoDesde; return ler(p); }

// ---------- Subidas guardadas na torre de seis andares ----------

test('subida comum de seis andares: segue igual, com o começo do bloco que dá para saber', () => {
  for (const andar of [1, 2, 3, 4]) assert.equal(deSeis({ andar }).e.blocoDesde, 0, 'nas Ruínas o bloco começou com a subida');
  const seis = deSeis({ andar: 6, tempo: 1700, conta: { ruinasAos: 1300 } }, true);
  assert.deepEqual([seis.e.semFim, seis.e.blocoDesde, seis.ponto.escadaria, seis.ponto.ordem], [false, 1300, { escolha: 'fonte' }, ORDEM.slice(0, OITO ? 6 : 10)], 'parada na escadaria do 6, sobe para o 7');
  assert.equal(deSeis({ andar: 5 }).e.blocoDesde, null, 'ninguém viu cair o guardião do 4');
  assert.equal(deSeis({ andar: 6, comeco: 5 }).e.blocoDesde, 0, 'quem começou no 5 começou o bloco com a subida');
});

test('subida sem fim de seis andares parada num andar que agora existe vira comum, do começo do andar que agora existe', { skip: !OITO }, () => {
  for (const [andar, comeco] of [[7, 1], [8, 1], [7, 5], [8, 5], [9, 1], [10, 5]]) for (const escadaria of [false, true]) {
    const { ponto, e } = deSeis({ andar, comeco, semFim: true, noAndar: 340, tempo: 2300, conta: { ruinasAos: comeco === 1 ? 1300 : 0 } }, escadaria);
    const caso = `andar ${andar}, começo ${comeco}, escadaria ${escadaria}`;
    assert.deepEqual([e.semFim, e.andar, e.comeco, e.nivel], [false, andar, comeco, 60], caso);
    assert.deepEqual(ponto.ordem, ORDEM.slice(0, 6), 'os eventos do 7 em diante são sorteados de novo');
    assert.deepEqual([ponto.melhores, ponto.tempoDoBloco, ponto.escadaria], [null, null, null], caso);
    assert.equal(e.blocoDesde, andar > 8 ? null : comeco === 1 ? 1300 : 0, 'na Forja, ninguém sabe quando o bloco começou');
    if (escadaria) assert.equal(e.noAndar, 0, 'o guardião que caiu ali não era o de agora');
  }
});

test('subida sem fim de seis andares depois do último pronto continua sem fim', () => {
  for (const andar of [ANDARES.length + 1, ANDARES.length + 2]) {
    const { ponto, e } = deSeis({ andar, semFim: true, noAndar: 340 }, true);
    assert.deepEqual([e.semFim, e.andar, ponto.ordem, ponto.escadaria], [true, andar, ORDEM, { escolha: 'fonte' }]);
  }
});

test('ler de novo, guardar de novo e ler outra vez dá sempre o mesmo', () => {
  for (const mudar of [{ andar: 6 }, { andar: 7, semFim: true }, { andar: 9, semFim: true }, { andar: 11, semFim: true }]) {
    const um = deSeis(mudar, true);
    const dois = ler(um.ponto);
    assert.deepEqual([dois.ponto, dois.e], [um.ponto, um.e], JSON.stringify(mudar));
  }
});

test('subida de agora volta como estava, sem fim ou não, com o começo do bloco', () => {
  const n = ANDARES.length;
  for (const mudar of [{ andar: n, tempo: 2600, blocoDesde: 1400 }, { andar: n + 1, semFim: true, blocoDesde: 1400 }, { andar: 6, blocoDesde: null }]) {
    const p = foto(mudar, true);
    assert.equal(p.andares, n);
    const { ponto, e } = ler(p);
    assert.deepEqual([e.semFim, e.blocoDesde, ponto.ordem, ponto.escadaria], [Boolean(mudar.semFim), mudar.blocoDesde, ORDEM, { escolha: 'fonte' }]);
  }
  for (const blocoDesde of [-3, 'x', 9999]) assert.equal(ler(foto({ andar: 6, blocoDesde, conta: { ruinasAos: 1300 } })).e.blocoDesde, 1300, `${blocoDesde} não vale`);
});

test('subida de antes das Geleiras: no 5 e no 6 continua onde estava; no 7 e no 8 o andar recomeça', () => {
  const antiga = (mudar, escadaria) => { const p = foto(mudar, escadaria); for (const k of ['andares', 'blocoDesde', 'comeco', 'lumes']) { delete p[k]; delete p.estado[k]; } return ler(p); };
  const seis = antiga({ andar: 6, semFim: true, tempo: 1700, conta: { ruinasAos: 1300 } }, true);
  assert.deepEqual([seis.e.semFim, seis.e.blocoDesde, seis.ponto.escadaria], [false, 1300, { escolha: 'fonte' }]);
  const oito = antiga({ andar: 8, semFim: true }, true);
  assert.deepEqual([oito.e.semFim, oito.ponto.escadaria], OITO ? [false, null] : [true, { escolha: 'fonte' }]);
});

// ---------- Recorde ----------

/** A cena só com o que registrarSubida, trocarDeAndar e chegarAoTopoDosDegraus tocam. */
function cena(mudar = {}, teste = null) {
  const abertas = [];
  const nada = new Proxy(() => nada, { get: () => nada });
  const estado = Object.assign(criarEstado(), mudar);
  const c = Object.assign(Object.create(Jogo.prototype), {
    estado, teste, treino: null, melhores: null, tempoDoBloco: null, poderes: {}, abertas, guardou: 0,
    mundo: { get andar() { return { ...ANDARES[(estado.andar - 1) % ANDARES.length], numero: estado.andar, volta: Math.floor((estado.andar - 1) / ANDARES.length) }; }, entrarNoAndar() {} },
    scene: { pause() {}, launch: (nome) => abertas.push(nome) }, guardar() { this.guardou++; }, verConquistas() {},
  });
  for (const k of ['santuarios', 'bigorna', 'rastros', 'magmas', 'ossadas', 'especial', 'tracos', 'uniao', 'efeitos']) c[k] = nada;
  return c;
}
/** A gaveta do navegador, só enquanto o teste roda. */
function comGaveta(progresso, fazer) {
  const antes = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  const g = gaveta(progresso);
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: g });
  try { return fazer(g); } finally { if (antes) Object.defineProperty(globalThis, 'localStorage', antes); else delete globalThis.localStorage; }
}
/** Sobe até o último andar pronto, 300 s em cada um, vencendo todos. */
function subir(c) {
  for (;;) {
    c.estado.tempo += 300;
    c.estado.noAndar = 300;
    c.registrarSubida();
    if (c.estado.andar === ANDARES.length) return c;
    c.trocarDeAndar();
  }
}

test('o recorde de um bloco conta só o tempo dele, venha você do 1 ou do 5', { skip: !OITO }, () => {
  const naForja = (BLOCOS.forja.ate - 8) * 300;
  for (const [comeco, blocos] of [[1, { ruinas: 1200, geleiras: 1200, forja: naForja }], [5, { geleiras: 1200, forja: naForja }], [9, { forja: naForja }]]) comGaveta(null, () => {
    const c = subir(cena({ andar: comeco, comeco }));
    const p = carregar();
    assert.deepEqual(p.blocos, blocos, `do ${comeco}`);
    assert.deepEqual([c.estado.blocoDesde, c.tempoDoBloco, c.melhores], [(9 - comeco) * 300, naForja, { andar: true, bloco: true }]);
    assert.deepEqual(p.herois, comeco === 1 ? { nagi: 1, setsu: 1 } : comeco === 5 ? { setsu: 1 } : {}, 'cada bloco solta quem estava preso no topo dele');
  });
});

test('sem saber quando o bloco começou, ele conta como vencido e nenhum recorde muda', () => {
  const g = gaveta();
  assert.deepEqual(registrarAndar('lago', 300, 'geleiras', null, g), { andar: true, bloco: false });
  assert.deepEqual(carregar(g).blocos, { geleiras: 0 });
  assert.deepEqual(registrarAndar('lago', 300, 'geleiras', 1500, g), { andar: false, bloco: true }, 'o 0 não é um tempo a bater');
  assert.deepEqual(registrarAndar('lago', 300, 'geleiras', null, g), { andar: false, bloco: false });
  assert.deepEqual(carregar(g).blocos, { geleiras: 1500 });
  if (OITO) comGaveta(null, () => { cena({ andar: 8, tempo: 2600, noAndar: 300, blocoDesde: null }).registrarSubida(); assert.deepEqual([carregar().blocos, carregar().andares], [{ geleiras: 0 }, { ninho: 300 }]); });
});

// ---------- A passagem e a cena de Setsu ----------

test('a escadaria do 6 leva ao 7, e a do 8 abre a cena uma vez só', () => {
  const noTopo = (andar, progresso, mudar = {}, teste = null) => comGaveta(progresso, () => { const c = cena({ andar, comeco: 5, ...mudar }, teste); c.chegarAoTopoDosDegraus(); return [c.abertas[0] ?? 'segue', c.estado.andar]; });
  const base = { versao: 1, dicas: {} };
  if (OITO) assert.deepEqual(noTopo(6, base), ['segue', 7]);
  const comSetsu = { herois: { setsu: 1 }, blocos: { geleiras: 1300 } }; // quem chega aos degraus do 8 já soltou Setsu ao vencer o chefe
  assert.deepEqual(noTopo(8, { ...base, ...comSetsu }), ['Acolhida', 8]);
  assert.deepEqual(noTopo(8, { versao: 1, ...comSetsu, dicas: { resgate_setsu: 1, bloco_setsu: 1 } }), ['Vitoria', 8], 'quem já viu vai direto');
  assert.deepEqual(noTopo(8, { versao: 1, ...comSetsu, dicas: { bloco_setsu: 1 } }), ['Acolhida', 8], 'quem só a viu dormindo vê a cena nova');
  assert.deepEqual(noTopo(8, { ...base, ...comSetsu }, {}, {}), ['Vitoria', 8], 'a sala de testes não conta história');
  assert.deepEqual(noTopo(8, { ...base, ...comSetsu }, { semFim: true }), ['segue', 9]);
  assert.deepEqual(noTopo(4, base, { comeco: 1 }), ['Vitoria', 4]);
  const g = gaveta(base);
  registrarDica('bloco_setsu', g);
  assert.equal(carregar(g).dicas.bloco_setsu, 1, 'a marca sobrevive ao carregar');
});

test('vencer as Geleiras solta Setsu, também em quem as venceu antes de ela ser jogável', () => {
  assert.ok(JOGAVEIS.includes('setsu'));
  const antigo = { versao: 1, herois: { nagi: 1 }, blocos: { ruinas: 1300, geleiras: 0 }, dicas: { resgate_nagi: 1, bloco_setsu: 1 } };
  assert.deepEqual(carregar(gaveta(antigo)).herois, { nagi: 1, setsu: 1 }, 'mesmo sem tempo guardado');
  assert.equal(cenaPorVer(gaveta(antigo)), 'Acolhida');
  assert.deepEqual(carregar(gaveta({ ...antigo, blocos: { ruinas: 1300 } })).herois, { nagi: 1 });
  assert.deepEqual(carregar(gaveta({ ...antigo, blocos: { geleiras: 'x' } })).herois, { nagi: 1 }, 'progresso estragado não solta ninguém');
  // Nagi, que se acha antes, aparece antes.
  assert.equal(cenaPorVer(gaveta({ ...antigo, dicas: {} })), 'Resgate');
  // Ela já chega vestida, com a roupa de Asahi, e dá para escolher.
  const { equipado } = carregar(gaveta(antigo)).colecao;
  assert.deepEqual(equipado.setsu, equipado.asahi);
});

test('os textos da cena cabem nos lugares deles', () => {
  assert.ok(quebrar(ACOLHIDA.paineis[0], 274).length <= 3);
  assert.ok(quebrar(ACOLHIDA.paineis[1], 216).length <= 3, 'ao lado do rosto de Kuri');
  assert.ok(larguraDe(ACOLHIDA.fim) <= 300);
});

// ---------- Vitória ----------

test('a Vitória mostra os andares do bloco que caiu, com o tempo dele', () => {
  assert.deepEqual(andaresVencidos({ andar: 4 }).map((a) => a.numero), [1, 2, 3, 4]);
  const fim = andaresVencidos({ andar: ANDARES.length });
  assert.deepEqual(fim.map((a) => a.id), ['minas', 'rio', 'oficina', 'vulcao'], 'só os da Forja, mesmo para quem veio do 1');
  assert.deepEqual(andaresVencidos({ andar: 8 }).map((a) => a.id), ['gruta', 'lago', ...GELEIRAS_ALTAS.map((a) => a.id)]);
  assert.ok(fim.length <= 4);
  assert.deepEqual(tempoDaVitoria({ andar: 8, tempo: 2600 }, 1200, false), ['Geleiras em', 1200]);
  assert.deepEqual(tempoDaVitoria({ andar: 8, tempo: 2600 }, 1200, true), ['Melhor subida:', 1200]);
  assert.deepEqual(tempoDaVitoria({ andar: 8, tempo: 2600 }, null, false), ['Subida em', 2600], 'sem saber o do bloco, vale o da subida');
  assert.deepEqual(tempoDaVitoria({ andar: 4, tempo: 1300 }, 1299, false), ['Subida em', 1299]);
});

test('depois que o bloco cai, Setsu não chama mais do pergaminho', () => {
  const p = { herois: { nagi: 1 }, blocos: { ruinas: 1300 } };
  assert.match(luzesQueChamam(quemNaoChama(p)), /quatro luzes/);
  p.herois.setsu = 1;
  assert.match(luzesQueChamam(quemNaoChama(p)), /três luzes/);
  // Rai ainda não sobe, mas já foi achado: a luz dele também para de chamar.
  p.blocos.forja = 0;
  assert.match(luzesQueChamam(quemNaoChama(p)), /duas luzes/);
  assert.equal(HEROIS.setsu.andar, BLOCOS.geleiras.ate);
});
