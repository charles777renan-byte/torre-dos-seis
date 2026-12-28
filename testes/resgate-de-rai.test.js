// O resgate de Rai: quando a cena abre, como se pula, o que ela diz e como ele acorda e se apresenta, e o que muda no Mapa e na Vila.
import test from 'node:test';
import assert from 'node:assert/strict';
import { BLOCOS } from '../src/dados/andares/index.js';
import { HEROIS, JOGAVEIS } from '../src/dados/herois.js';
import { FALAS } from '../src/dados/loja.js';
import { MORADORES, NOVAS_DE_RAI } from '../src/dados/vila.js';
import { SONS } from '../src/dados/sons.js';
import { opcoes } from '../src/sistemas/opcoes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { carregar, cenaPorVer, escolherHeroi, registrarAndar, registrarDica } from '../src/sistemas/salvamento.js';
import { descansa } from '../src/sistemas/mapa.js';
import { quebrar } from '../src/sistemas/mudancas.js';
import { larguraDe } from '../src/arte/fonte.js';
import { PALETA } from '../src/arte/paleta.js';
import { familiaDe, montarFolha } from '../src/arte/folhas.js';

const eventos = { Events: {} };
globalThis.Phaser ??= {};
Object.assign(globalThis.Phaser, { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: eventos, Core: eventos, Input: { Events: { POINTER_DOWN: 'pointerdown' } }, Math: { Clamp: (v, a, b) => Math.min(b, Math.max(a, v)), Between: (a) => a, FloatBetween: (a) => a } });
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { AcolhidaDeRai, ACOLHIDA_DE_RAI, CABOS, FALAS_EM, FIM, REVELA } = await import('../src/cenas/AcolhidaDeRai.js');
const { Vila } = await import('../src/cenas/Vila.js');

const gaveta = (inicio = null) => { let v = inicio && JSON.stringify(inicio); return { getItem: () => v, setItem: (_, x) => { v = x; } }; };
const VISTOS = { resgate_nagi: 1, resgate_setsu: 1, bloco_setsu: 1 };
/** Quem acabou de vencer o andar 12. */
const venceu = (mudar = {}) => ({ versao: 1, herois: { nagi: 1, setsu: 1 }, blocos: { ruinas: 1300, geleiras: 1300, forja: 1400 }, dicas: { ...VISTOS }, ...mudar });
const comGaveta = (guarda, fazer) => { const antes = globalThis.localStorage; globalThis.localStorage = guarda; try { return fazer(); } finally { globalThis.localStorage = antes; } };

// ---------- Quando ela abre ----------

test('a cena de Rai abre com a Forja vencida, uma vez só, e depois das de Nagi e Setsu', () => {
  assert.equal(cenaPorVer(gaveta()), null);
  assert.equal(cenaPorVer(gaveta(venceu({ blocos: { ruinas: 1300, geleiras: 1300 } }))), null, 'sem o andar 12, não');
  for (const forja of [1400, 0]) {
    const g = gaveta(venceu({ blocos: { forja } }));
    assert.equal(cenaPorVer(g), 'AcolhidaDeRai', 'vencida sem tempo também conta');
    registrarDica('bloco_rai', g);
    assert.equal(cenaPorVer(g), 'AcolhidaDeRai', 'quem o viu dormir ainda não o viu acordar');
    registrarDica('resgate_rai', g);
    assert.equal(cenaPorVer(g), null);
    assert.equal(carregar(g).dicas.bloco_rai, 1, 'a marca sobrevive ao carregar');
  }
  assert.equal(cenaPorVer(gaveta(venceu({ dicas: {} }))), 'Resgate');
  assert.equal(cenaPorVer(gaveta(venceu({ dicas: { resgate_nagi: 1 } }))), 'Acolhida');
});

test('vencer o último andar da Forja, e só ele, solta Rai, e ele já se escolhe', () => {
  const g = gaveta({ versao: 1, dicas: { ...VISTOS } });
  registrarAndar('oficina', 300, null, 0, g);
  assert.deepEqual([cenaPorVer(g), carregar(g).herois.rai], [null, undefined]);
  registrarAndar('vulcao', 300, 'forja', 1400, g);
  const p = carregar(g);
  assert.deepEqual([cenaPorVer(g), p.herois.rai, descansa(p, 'rai')], ['AcolhidaDeRai', 1, false]);
  assert.ok(JOGAVEIS.includes('rai'));
  escolherHeroi('rai', g);
  assert.deepEqual([carregar(g).heroi, carregar(g).especial], ['rai', 'circuitoFechado']);
  assert.equal(BLOCOS.forja.heroi, 'rai');
});

test('no alto da escadaria do 12 ela vem antes da Vitória; a sala de testes e a subida sem fim não a abrem', async () => {
  const { Jogo } = await import('../src/cenas/Jogo.js');
  const noTopo = (progresso, mudar = {}, teste = null) => comGaveta(gaveta(progresso), () => {
    const abertas = [];
    const c = Object.assign(Object.create(Jogo.prototype), { estado: Object.assign(criarEstado(), { andar: 12, comeco: 9 }, mudar), teste, scene: { pause() {}, launch: (k) => abertas.push(k) }, verConquistas() {}, trocarDeAndar() { abertas.push('segue'); } });
    c.chegarAoTopoDosDegraus();
    return abertas[0];
  });
  assert.equal(noTopo(venceu()), 'AcolhidaDeRai');
  assert.equal(noTopo(venceu({ dicas: { ...VISTOS, bloco_rai: 1, resgate_rai: 1 } })), 'Vitoria');
  assert.equal(noTopo(venceu(), {}, {}), 'Vitoria');
  assert.equal(noTopo(venceu(), { semFim: true }), 'segue');
});

test('quem já o viu dormir volta direto para a hora em que ele acorda', () => {
  const g = gaveta(venceu({ dicas: { ...VISTOS, bloco_rai: 1 } }));
  const { cena, idas, passar, clicar, vistos } = abrir(g);
  assert.equal(cenaPorVer(g), null);
  passar(2);
  assert.ok(cena.naLoja && vistos().includes(ACOLHIDA_DE_RAI.fim) && cena.t < FIM + 1);
  clicar(); passar(2);
  assert.ok(cena.dePe);
  assert.match(cena.quem.quadro, /^rai_parada_/);
  const h = HEROIS.rai;
  for (const t of [h.titulo, h.fala, `Dom: ${h.dom.nome}`, h.dom.texto, String(h.vida), String(h.velocidade), ACOLHIDA_DE_RAI.livre]) assert.ok(vistos().includes(t), t);
  assert.ok(!vistos().includes(ACOLHIDA_DE_RAI.fim) && !vistos().includes(ACOLHIDA_DE_RAI.linha));
  clicar();
  assert.equal(idas.length, 1);
});

// ---------- A cena ----------

function peca(dados = {}) {
  const guarda = { setText: (o, t) => { o.text = String(t); o.width = larguraDe(o.text); }, setFrame: (o, f) => { o.quadro = f; }, setVisible: (o, v) => { o.visible = v; }, setFillStyle: (o, c, a) => { o.alfa = a; }, setAlpha: (o, a) => { o.alfa = a; }, destroy: (o) => { o.fora = true; }, setPosition: (o, x, y) => { o.x = x; o.y = y; }, fillStyle: (o, c) => { o.cores?.add(c); } };
  const o = { width: 0, height: 13, x: 0, y: 0, visible: true, fora: false, cores: new Set(), ...dados };
  const eu = new Proxy(o, { get: (a, k) => (k in a ? a[k] : k === 'then' ? undefined : (...q) => { guarda[k]?.(a, ...q); return eu; }), set: (a, k, v) => { a[k] = v; return true; } });
  return eu;
}

function abrir(guarda = gaveta(venceu())) {
  const antes = window.addEventListener;
  let teclado = null;
  window.addEventListener = (tipo, f) => { if (tipo === 'keydown') teclado = f; };
  try {
    return comGaveta(guarda, () => {
      const idas = []; const escritos = []; const quadros = new Set(); const pintados = [];
      const cena = Object.create(AcolhidaDeRai.prototype);
      cena.add = new Proxy({}, { get: (_, tipo) => (...a) => {
        const o = peca({ x: a[0], y: a[1] });
        if (tipo === 'bitmapText') escritos.push(o);
        if (tipo === 'image') { o.quadro = a[3]; quadros.add(a[3]); }
        if (tipo === 'graphics') pintados.push(o);
        return o;
      } });
      Object.assign(cena, { scene: { start: (...a) => idas.push(a), isActive: () => true }, events: peca(), time: peca({ now: 0 }), tweens: peca(), cameras: { main: peca() } });
      let clicar = null;
      cena.input = { on: (_, f) => { clicar = f; } };
      cena.create({ jogo: null, volta: 'Preparo' });
      const passar = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { cena.update(0, 1000 / 60); if (!cena.quem.fora) quadros.add(cena.quem.quadro); } };
      return { cena, idas, quadros, pintados, passar, clicar: () => clicar(), tecla: (code) => teclado({ code }), vistos: () => escritos.filter((t) => !t.fora && t.visible).map((t) => t.text.replaceAll('\n', ' ')) };
    });
  } finally { window.addEventListener = antes; }
}

test('sem apertar nada ela conta tudo em menos de 25 segundos e então espera', () => {
  const g = gaveta(venceu());
  const { cena, idas, passar, vistos, quadros } = abrir(g);
  assert.equal(cenaPorVer(g), null, 'a marca sai logo ao abrir');
  const lidos = new Set();
  let acabou = 0;
  for (let q = 0; q < 300; q++) { passar(0.1); for (const t of vistos()) lidos.add(t); if (!acabou && cena.pronto < Infinity) acabou = cena.t; }
  assert.ok(acabou >= 15 && acabou <= 25, `${acabou} s`);
  for (const t of [...ACOLHIDA_DE_RAI.escuro, ...ACOLHIDA_DE_RAI.falas.map((f) => f.texto), ACOLHIDA_DE_RAI.nome, ACOLHIDA_DE_RAI.linha, ACOLHIDA_DE_RAI.fim, ACOLHIDA_DE_RAI.botao]) assert.ok(lidos.has(t), t);
  assert.deepEqual(idas, []);
  // Todo quadro pedido existe de verdade.
  const nomes = new Set(['rai', 'raiCena'].flatMap((id) => montarFolha(id).nomes));
  const deRai = [...quadros].filter((n) => /^rai/.test(n));
  assert.ok(deRai.length >= 15);
  for (const n of deRai) assert.ok(nomes.has(n), n);
});

test('cada fala fica na tela o bastante para ser lida', () => {
  const fins = [...FALAS_EM.slice(1), FIM];
  ACOLHIDA_DE_RAI.falas.forEach((f, i) => assert.ok(fins[i] - FALAS_EM[i] >= Math.max(1.8, f.texto.length / 24), `${f.texto}: ${(fins[i] - FALAS_EM[i]).toFixed(1)} s`));
  // Os cabos se soltam um de cada vez: a luz nunca pisca mais de três vezes num segundo.
  for (let i = 0; i < CABOS.length - 1; i++) assert.ok(CABOS[i + 1] - CABOS[i] >= 0.4);
});

test('pular vai por etapas, um clique duplo vale por um, e o último não atravessa a tela', () => {
  const { cena, idas, clicar, passar, vistos } = abrir();
  clicar();
  assert.ok(cena.t < 1, 'o clique da tela anterior não conta');
  passar(0.5);
  clicar(); clicar(); passar(0.05); clicar();
  assert.ok(cena.t >= FALAS_EM[0] && cena.t < FALAS_EM[1], 'a Forja inteira de uma vez, e só ela');
  assert.ok(vistos().includes(ACOLHIDA_DE_RAI.falas[0].texto) && vistos().includes('Rai'));
  for (let i = 1; i < 4; i++) { passar(0.5); clicar(); clicar(); passar(0.05); assert.ok(vistos().includes(ACOLHIDA_DE_RAI.falas[i].texto), `fala ${i}`); assert.ok(!vistos().includes(ACOLHIDA_DE_RAI.falas[i - 1].texto)); }
  passar(0.5); clicar(); passar(0.05); clicar(); clicar();
  assert.deepEqual(idas, [], 'o toque que mostra o fim não sai da tela');
  assert.ok(vistos().includes(ACOLHIDA_DE_RAI.fim));
  passar(0.5); clicar(); clicar(); passar(0.1);
  assert.deepEqual([idas, cena.dePe], [[], false], 'o primeiro toque acorda Rai');
  passar(0.5); clicar(); passar(0.05); clicar();
  assert.deepEqual([idas, cena.dePe], [[], true], 'quem tem pressa já o vê de pé, sem sair da tela');
  passar(0.5); clicar();
  assert.deepEqual(idas, [['Preparo', { jogo: null }]]);
});

test('Esc leva direto ao fim, com Rai já coberto, e não sai da tela', () => {
  const { cena, idas, passar, tecla, vistos } = abrir();
  passar(1);
  tecla('Escape'); passar(0.05); tecla('Escape'); passar(0.6); tecla('Escape');
  assert.ok(vistos().includes(ACOLHIDA_DE_RAI.fim) && !vistos().some((t) => t.startsWith('Enter:')));
  assert.equal(vistos().filter((t) => ACOLHIDA_DE_RAI.falas.some((f) => f.texto === t)).length, 1);
  assert.match(cena.quem.quadro, /^raiCena_coberto_/);
  assert.deepEqual(idas, []);
  tecla('Enter'); passar(2);
  assert.ok(cena.dePe && idas.length === 0);
  tecla('Enter');
  assert.equal(idas.length, 1);
});

test('sem clarões a luz só abaixa: nenhuma lâmpada volta depois de cair', () => {
  const { claroes } = opcoes;
  try {
    opcoes.claroes = false;
    const { cena, passar } = abrir();
    let antes = null;
    while (cena.t < REVELA - 0.1) {
      passar(1 / 60);
      const agora = cena.luzes.map((l, i) => (cena.t >= CABOS[i] ? l.alfa : 9));
      if (antes) agora.forEach((a, i) => assert.ok(a <= antes[i] + 1e-9, `luz ${i} em ${cena.t.toFixed(2)}`));
      antes = agora;
    }
  } finally { opcoes.claroes = claroes; }
});

test('a cena não usa rosa, que é do perigo', () => {
  const { passar, pintados } = abrir();
  passar(24);
  assert.ok(!pintados.some((g) => g.cores.has(0xff4f9a)));
});

test('os quadros da loja têm família própria e só letras da paleta', () => {
  assert.equal(familiaDe('raiCena_dorme_0'), 'raiCena');
  assert.equal(familiaDe('rai_preso_0'), 'rai');
  assert.ok(montarFolha('raiCena').altura <= 2048);
  return import('../src/arte/raiNaLoja.js').then(({ quadrosDeRaiNaLoja }) => { for (const [n, m] of Object.entries(quadrosDeRaiNaLoja())) for (const l of m) for (const c of l) assert.ok(c === '.' || PALETA[c], `${n}: ${c}`); });
});

test('os textos cabem nos lugares e seguem o jeito de falar do jogo', () => {
  for (const f of ACOLHIDA_DE_RAI.falas) assert.ok(quebrar(f.texto, 520).length <= 2, f.texto);
  assert.ok(quebrar(ACOLHIDA_DE_RAI.falas.at(-1).texto, 520).length === 1, 'a última divide o painel com o fim');
  assert.ok(66 + larguraDe(ACOLHIDA_DE_RAI.fim) < 600 - 160, 'não encosta no botão');
  const todos = [...ACOLHIDA_DE_RAI.escuro, ...ACOLHIDA_DE_RAI.falas.map((f) => f.texto), ACOLHIDA_DE_RAI.linha, ACOLHIDA_DE_RAI.fim, ACOLHIDA_DE_RAI.livre, HEROIS.rai.fala, ...FALAS.comRai, ...Object.values(NOVAS_DE_RAI)];
  for (const t of todos) assert.ok(!/—|–|…|\.\.\.|[A-ZÀ-Ú]{3,}/.test(t), t);
});

// ---------- Mapa e Vila ----------

test('na Vila, cada casa conta a novidade uma vez por visita, só depois que ele foi solto e só com alguém em casa', () => {
  const linhas = Math.max(...Object.values(MORADORES).map((m) => quebrar(m.traz, 274).length));
  for (const [id, t] of Object.entries(NOVAS_DE_RAI)) { assert.ok(id === 'kuri' || MORADORES[id], id); assert.ok(quebrar(t, 274).length <= linhas, t); }
  const visita = (p, id, ouvidas = []) => { const v = Object.create(Vila.prototype); Object.defineProperty(v, 'lote', { value: { id } }); return Object.assign(v, { p, ouvidas }); };
  const p = carregar(gaveta(venceu({ vila: { moradores: { otto: 1 } } })));
  const kuri = visita(p, 'kuri');
  assert.equal(kuri.novidade(), NOVAS_DE_RAI.kuri);
  assert.equal(kuri.novidade(), '');
  assert.equal(visita(p, 'otto').novidade(), NOVAS_DE_RAI.otto);
  assert.equal(visita(p, 'berta').novidade(), '', 'casa vazia não fala');
  assert.equal(visita(p, 'lina').novidade(), '');
  assert.equal(visita(carregar(gaveta(venceu({ blocos: { geleiras: 1300 } }))), 'kuri').novidade(), '');
});

test('os sons que a cena pede existem, e os três estalos dos cabos duram o que a cena dura', () => { assert.ok(SONS.raiCabos.d > CABOS[2] - CABOS[0]); for (const id of ['raiCabos', 'raiAcorda', 'impacto', 'casaAcende', 'moeda', 'esquiva', 'resgate']) assert.ok(SONS[id], id); });
