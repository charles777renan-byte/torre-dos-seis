import { SONS, LUGARES, MAXIMO_DE_SONS, VOLUME_GERAL } from '../dados/sons.js';
import { TAXA, fabricarEco } from '../som/oficina.js';
import { opcoes, mudarOpcao } from './opcoes.js';

let mesa = null; // criada no primeiro toque do jogador, como os navegadores exigem
const banco = new Map(); // nome → variações prontas
const ultimos = new Map(); // nome → { t, cansaco, k }
let vozes = [];
let sequencia = { n: 0, t: 0 }; // cristais seguidos sobem de tom
const ouvinte = { x: 0, y: 0 };

/** Guarda uma variação que a oficina terminou. */
export function guardarSom(nome, canais) {
  const b = new AudioBuffer({ length: canais[0].length, numberOfChannels: canais.length, sampleRate: TAXA });
  canais.forEach((c, i) => b.copyToChannel(c, i));
  if (!banco.has(nome)) banco.set(nome, []);
  banco.get(nome).push(b);
}

export const sonsProntos = () => banco;

/** Monta a mesa de som em qualquer contexto, inclusive um que grava em memória para testes. */
export function montarMesa(ctx) {
  const limite = ctx.createDynamicsCompressor();
  limite.threshold.value = -14;
  limite.ratio.value = 8;
  limite.attack.value = 0.004;
  limite.release.value = 0.18;
  const geral = ctx.createGain();
  geral.gain.value = VOLUME_GERAL;
  // Teto suave: até 0,6 passa igual; acima disso dobra e nunca chega a 1.
  const entrada = ctx.createGain();
  entrada.gain.value = 0.25;
  const teto = ctx.createWaveShaper();
  teto.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = (i / 2048 - 1) * 4;
    const m = Math.abs(x);
    return m <= 0.6 ? x : Math.sign(x) * (0.6 + 0.36 * Math.tanh((m - 0.6) / 0.36));
  });
  limite.connect(geral).connect(entrada).connect(teto).connect(ctx.destination);
  const efeitos = ctx.createGain();
  efeitos.connect(limite);
  const abafador = ctx.createBiquadFilter();
  abafador.type = 'lowpass';
  abafador.frequency.value = 16000;
  const musica = ctx.createGain();
  const recuo = ctx.createGain(); // a música abre espaço para os golpes grandes
  musica.connect(abafador).connect(recuo).connect(limite);
  // O eco do lugar: cada som manda para cá a parte que ecoa.
  const eco = ctx.createConvolver();
  eco.normalize = false;
  const retorno = ctx.createBiquadFilter(); // sem os graves, senão as pancadas viram um ronco contínuo
  retorno.type = 'highpass';
  retorno.frequency.value = 320;
  eco.connect(retorno).connect(efeitos);
  const ruido = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const dados = ruido.getChannelData(0);
  for (let i = 0; i < dados.length; i++) dados[i] = Math.random() * 2 - 1;
  const m = { ctx, geral, efeitos, musica, abafador, ruido, recuo, eco, ecos: {}, recuando: { ate: 0, quanto: 0 } };
  porEco(m, 'masmorra');
  return m;
}

/** Troca o eco pelo do andar em que Asahi está. */
export function porEco(m, id) {
  const lugar = LUGARES[id] ? id : 'masmorra';
  if (m.lugar === lugar) return;
  m.lugar = lugar;
  m.ecos[lugar] ??= (() => {
    const canais = fabricarEco(LUGARES[lugar]);
    const b = new AudioBuffer({ length: canais[0].length, numberOfChannels: 2, sampleRate: m.ctx.sampleRate });
    canais.forEach((c, i) => b.copyToChannel(c, i));
    return b;
  })();
  m.eco.buffer = m.ecos[lugar];
}

/** Toca uma camada da música no instante "quando". Devolve a hora em que termina. */
export function camada(m, c, quando, destino, afinar = 1, reforco = 1) {
  const { ctx } = m;
  const t = quando + (c.q ?? 0);
  const fim = t + c.d;
  const volume = ctx.createGain();
  volume.gain.setValueAtTime(0.0001, t);
  volume.gain.exponentialRampToValueAtTime(Math.max(0.0002, c.v * reforco), t + (c.a ?? 0.005));
  volume.gain.exponentialRampToValueAtTime(0.0001, fim);
  volume.connect(destino);
  if (c.n) {
    const fonte = ctx.createBufferSource();
    fonte.buffer = m.ruido;
    fonte.loop = true;
    const filtro = ctx.createBiquadFilter();
    filtro.type = c.n;
    filtro.Q.value = c.r ?? 1;
    filtro.frequency.setValueAtTime(c.f, t);
    if (c.f2) filtro.frequency.exponentialRampToValueAtTime(c.f2, fim);
    fonte.connect(filtro).connect(volume);
    fonte.start(t, Math.random());
    fonte.stop(fim + 0.02);
  } else {
    const onda = ctx.createOscillator();
    onda.type = c.o;
    onda.frequency.setValueAtTime(c.f * afinar, t);
    if (c.f2) onda.frequency.exponentialRampToValueAtTime(c.f2 * afinar, fim);
    onda.connect(volume);
    onda.start(t);
    onda.stop(fim + 0.02);
  }
  return fim;
}

/** Posição de quem ouve. Tudo o que tem lugar no mundo soa em relação a ela. */
export function ouvir(x, y) { ouvinte.x = x; ouvinte.y = y; }

/** Lado (-1 a 1), força e distância de um som em x, y. */
export function lugarDoSom(x, y, o = ouvinte) {
  const dx = x - o.x;
  const longe = Math.min(1, Math.hypot(dx, y - o.y) / 380);
  return { lado: Math.max(-1, Math.min(1, dx / 320)) * 0.75, forca: 1 - 0.5 * longe, longe };
}

/** Toca uma variação pronta. Separado do relógio e do banco para poder ser gravado e medido. */
export function tocarVoz(m, receita, som, { quando, afinar = 1, v = 1, lado = 0, longe = 0 }) {
  const fonte = m.ctx.createBufferSource();
  fonte.buffer = som;
  fonte.playbackRate.value = afinar;
  const volume = m.ctx.createGain();
  volume.gain.value = v;
  let saida = fonte.connect(volume);
  if (lado) {
    const p = m.ctx.createStereoPanner();
    p.pan.value = lado;
    saida = saida.connect(p);
  }
  saida.connect(m.efeitos);
  const quantoEco = (receita.eco ?? 0) * (1 + longe);
  if (quantoEco) {
    const envio = m.ctx.createGain();
    envio.gain.value = quantoEco * 0.55;
    saida.connect(envio).connect(m.eco);
  }
  fonte.start(quando);
  if (receita.abaixa) recuarMusica(m, receita.abaixa, quando, receita.d);
  return quando + som.duration / afinar;
}

/** A música baixa na hora do golpe e volta aos poucos. Um recuo menor não desfaz um maior. */
function recuarMusica(m, quanto, quando, dura) {
  const r = m.recuando;
  if (quando < r.ate && quanto < r.quanto) return;
  m.recuando = { quanto, ate: quando + dura * 0.6 };
  const g = m.recuo.gain;
  g.cancelScheduledValues(quando);
  g.setTargetAtTime(1 - quanto * 0.75, quando, 0.025);
  g.setTargetAtTime(1, quando + dura * 0.6, 0.35);
}

/** Um som que se repete sem parar cansa: cada repetição rápida soa mais baixa, até um piso. */
export function cansar(antes, passou) {
  const cansaco = antes * Math.exp(-passou / 0.7);
  return { cansaco: cansaco + 1, volume: Math.max(0.45, 1 / (1 + 0.16 * cansaco)) };
}

/**
 * Toca um som pelo nome. Com x e y, ele vem daquele ponto do mapa. "par" são os elementos de uma fusão.
 * lado, atraso, v e tom (1 é a altura normal) ajustam um toque só.
 */
export function tocar(nome, { x, y, par, lado = 0, atraso = 0, v = 1, tom = 1 } = {}) {
  if (!mesa || !opcoes.som || !opcoes.efeitos || mesa.ctx.state !== 'running') return;
  const receita = SONS[nome];
  const prontos = banco.get(nome);
  if (!receita || !prontos) return; // a oficina ainda não chegou nele
  const agora = mesa.ctx.currentTime;
  const antes = ultimos.get(nome) ?? { t: -9, cansaco: 0, k: 0 };
  if (agora - antes.t < (receita.cada ?? 0.05)) return;
  vozes = vozes.filter((f) => f > agora);
  if (vozes.length >= MAXIMO_DE_SONS && !receita.forte) return;
  const { cansaco, volume } = cansar(antes.cansaco, agora - antes.t);
  // Nunca a mesma variação duas vezes seguidas.
  const k = prontos.length > 1 ? (antes.k + 1 + Math.floor(Math.random() * (prontos.length - 1))) % prontos.length : 0;
  ultimos.set(nome, { t: agora, cansaco, k });
  const gira = receita.gira ?? 0.04;
  let afinar = tom * (1 + (Math.random() * 2 - 1) * gira);
  if (nome === 'energia') {
    sequencia = { n: agora - sequencia.t < 0.5 ? Math.min(9, sequencia.n + 1) : 0, t: agora };
    afinar = [0.5, 0.5625, 0.625, 0.75, 0.8333, 1, 1.125, 1.25, 1.5, 1.6667][sequencia.n];
  }
  let longe = 0;
  let forca = v * (receita.forte ? 1 : volume) * (1 + (Math.random() - 0.5) * gira * 3);
  if (x !== undefined) { const l = lugarDoSom(x, y); lado = l.lado; longe = l.longe; if (!receita.forte) forca *= l.forca; }
  vozes.push(tocarVoz(mesa, receita, prontos[k], { quando: agora + 0.002 + atraso, afinar, v: forca, lado, longe }));
  if (par) {
    // Cada elemento vem de um lado; na união, as duas notas soam juntas.
    const parte = nome === 'fusao' ? 'elemento' : 'juncao';
    par.forEach((e, i) => tocar(`${parte}_${e}`, { lado: i ? 0.6 : -0.6, atraso: nome === 'fusao' ? i * 0.09 : 0 }));
  }
  if (nome === 'ferido') abafar(0.35);
}

/** Som de fundo do lugar, contínuo. Trocar de nome cruza um com o outro. */
export function fundo(nome, volume = 1) {
  if (!mesa) return;
  const agora = mesa.ctx.currentTime;
  const atual = mesa.fundo;
  if (atual?.nome === nome) { atual.volume.gain.setTargetAtTime(volume, agora, 0.4); return; }
  const som = banco.get(nome)?.[0];
  if (nome && !som) return;
  if (atual) { atual.volume.gain.setTargetAtTime(0, agora, 0.6); atual.fonte.stop(agora + 4); }
  mesa.fundo = null;
  if (!nome) return;
  const fonte = mesa.ctx.createBufferSource();
  fonte.buffer = som;
  fonte.loop = true;
  const g = mesa.ctx.createGain();
  g.gain.value = 0;
  g.gain.setTargetAtTime(volume, agora, 0.8);
  fonte.connect(g).connect(mesa.efeitos);
  fonte.start(agora, Math.random() * som.duration);
  mesa.fundo = { nome, fonte, volume: g };
}

/** As bolhas da lava, por cima do fundo do andar. forca: 0 cala e solta a voz, 1 é a maré cheia. Não conta no limite de sons. */
export function borbulhar(forca, m = mesa, som = banco.get('borbulha_lava')?.[0]) {
  if (!m) return;
  const agora = m.ctx.currentTime;
  let b = m.borbulha;
  if (!forca) {
    if (b) { b.volume.gain.setTargetAtTime(0, agora, 0.4); b.fonte.stop(agora + 3); m.borbulha = null; }
    return;
  }
  if (!b) {
    if (!som) return;
    const fonte = m.ctx.createBufferSource();
    fonte.buffer = som;
    fonte.loop = true;
    const volume = m.ctx.createGain();
    volume.gain.value = 0;
    fonte.connect(volume).connect(m.efeitos);
    fonte.start(agora);
    b = m.borbulha = { fonte, volume, forca: 0 };
  }
  if (Math.abs(forca - b.forca) < 0.01) return;
  b.forca = forca;
  b.volume.gain.setTargetAtTime(forca, agora, 0.25);
}

/** Fecha o filtro da música por um instante: Asahi foi ferida. */
function abafar(tempo) {
  const f = mesa.abafador.frequency;
  const agora = mesa.ctx.currentTime;
  const alvo = mesa.alvoDoFiltro ?? 16000; // não o valor atual: dois golpes seguidos deixariam a música abafada
  f.cancelScheduledValues(agora);
  f.setValueAtTime(500, agora);
  f.exponentialRampToValueAtTime(Math.max(600, alvo), agora + tempo);
}

export function aplicarVolumes() {
  if (!mesa) return;
  const agora = mesa.ctx.currentTime;
  mesa.geral.gain.setTargetAtTime(opcoes.som ? VOLUME_GERAL : 0, agora, 0.02);
  mesa.efeitos.gain.setTargetAtTime((opcoes.efeitos / 10) ** 1.5, agora, 0.02);
  mesa.musica.gain.setTargetAtTime((opcoes.musica / 10) ** 1.5, agora, 0.02);
}

export const mesaAtual = () => mesa;

export function alternarSom() {
  mudarOpcao('som', !opcoes.som);
  aplicarVolumes();
}

function acordar() {
  const Contexto = window.AudioContext ?? window.webkitAudioContext;
  if (!Contexto) return;
  mesa ??= montarMesa(new Contexto());
  if (mesa.ctx.state !== 'running' && !document.hidden) mesa.ctx.resume();
  aplicarVolumes();
}

/** Põe a oficina para trabalhar fora do caminho do jogo. Sem essa tarefa separada, fabrica aos poucos aqui mesmo. */
function abrirOficina() {
  const aqui = async () => {
    const [{ fabricar }, { listaDeTrabalho }] = await Promise.all([import('../som/oficina.js'), import('../som/lista.js')]);
    for (const [nome, k] of listaDeTrabalho()) {
      if ((banco.get(nome)?.length ?? 0) > k) continue;
      guardarSom(nome, fabricar(SONS[nome], k + 1));
      await new Promise((r) => { setTimeout(r, 12); });
    }
  };
  try {
    const operario = new Worker(new URL('../som/operario.js', import.meta.url), { type: 'module' });
    operario.onmessage = ({ data }) => guardarSom(data.nome, data.canais);
    operario.onerror = aqui;
  } catch { aqui(); }
}

if (globalThis.window?.addEventListener) {
  if (window.AudioBuffer) abrirOficina();
  window.addEventListener('keydown', (e) => {
    acordar();
    if (e.code === 'KeyM' && !e.repeat) alternarSom();
  });
  window.addEventListener('pointerdown', acordar);
  document.addEventListener('visibilitychange', () => {
    if (!mesa) return;
    if (document.hidden) mesa.ctx.suspend(); else mesa.ctx.resume();
  });
}

/** Como a raspada contínua do gelo afina e engrossa com a velocidade. forca: 0 parado, 1 no topo. */
const DESLIZE = { deRitmo: 0.8, ateRitmo: 1.3, volume: 0.5, suave: 0.027, cala: 0.05, esquece: 0.25, folga: 0.05 };

/** Muda a voz contínua do gelo nesta mesa. Separado do banco para poder ser gravado e medido. Uma voz só, criada no primeiro uso. */
export function deslizarEm(m, som, forca, agora = m.ctx.currentTime) {
  const alvo = Math.max(0, Math.min(1, forca || 0));
  let d = m.desliza;
  if (!d) {
    if (!alvo || !som) return;
    const fonte = m.ctx.createBufferSource();
    fonte.buffer = som;
    fonte.loop = true;
    const volume = m.ctx.createGain();
    volume.gain.value = 0;
    fonte.connect(volume).connect(m.efeitos);
    fonte.start(agora);
    d = m.desliza = { fonte, volume, forca: 0, t: -9 };
  }
  // O jogo chama a cada quadro: só agenda quando faz diferença.
  if (alvo === d.forca && (!alvo || agora - d.t < DESLIZE.folga * 2)) return;
  if (alvo && agora - d.t < DESLIZE.folga && Math.abs(alvo - d.forca) < 0.15) return;
  const g = d.volume.gain;
  g.cancelScheduledValues(agora);
  g.setTargetAtTime(alvo * DESLIZE.volume, agora, alvo ? DESLIZE.suave : DESLIZE.cala);
  // Pausa, cartas ou fim da luta: ninguém chama mais, e a voz se cala sozinha.
  if (alvo) {
    g.setTargetAtTime(0, agora + DESLIZE.esquece, DESLIZE.cala);
    d.fonte.playbackRate.setTargetAtTime(DESLIZE.deRitmo + (DESLIZE.ateRitmo - DESLIZE.deRitmo) * alvo, agora, DESLIZE.suave);
  }
  d.forca = alvo;
  d.t = agora;
}

/** O pé escorregando no gelo. Não conta no limite de sons. Chame a cada quadro; 0 cala. */
export function deslizar(forca) {
  if (!mesa || mesa.ctx.state !== 'running') return;
  deslizarEm(mesa, banco.get('desliza_gelo')?.[0], opcoes.som && opcoes.efeitos ? forca : 0);
}
