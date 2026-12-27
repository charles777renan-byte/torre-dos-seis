import { MUSICA } from '../dados/musica.js';
import { camada, mesaAtual } from './som.js';
import { opcoes } from './opcoes.js';

const ANTECEDENCIA = 0.25;
const QUIETO = 0.4; // força da trilha antes de um guardião que dorme
export const clima = { cena: null, andar: null, perigo: 0, evento: null, chefe: false, desperta: false, abafada: false, frenesi: 0, quieto: false, mare: null };
let passo = 0;
let proximo = 0;
let suave = 0; // perigo suavizado, para as camadas não piscarem

/** Conta à trilha o que está acontecendo. Só os campos enviados mudam. */
export function ambientar(novo) { Object.assign(clima, novo); }

/** De 0 a 1: cresce com a horda e com o tempo. */
export function perigoDaPartida(inimigos, segundos) {
  return Math.min(1, (inimigos / 130) * 0.6 + (segundos / 900) * 0.55);
}

/** Frequência do grau pedido, contado a partir do centro. */
export function frequencia(grau, centro, oitava = 0) {
  const { escala } = MUSICA;
  const g = grau + centro;
  const volta = Math.floor(g / escala.length);
  return MUSICA.dó * 2 ** ((escala[((g % escala.length) + escala.length) % escala.length]) / 12 + volta + oitava);
}

/** Agenda um passo (semicolcheia) da trilha. Separado do relógio para poder ser gravado e medido. */
export function agendarPasso(m, n, quando, duracao, c) {
  const compasso = Math.floor(n / 16);
  const i = n % 16;
  const centro = MUSICA.centros[c.evento] ?? 0;
  const { camadas } = MUSICA;
  const da = (lista) => lista[compasso % lista.length][i];
  const lugar = MUSICA.lugares[c.andar];
  const jeito = c.cena && c.cena !== 'jogo' ? null : lugar; // fora da torre, a trilha volta ao desenho comum
  const bate = (parte) => (jeito?.[parte] ?? MUSICA[parte])[i] === 'x';
  const nota = (simbolo, oitava) => frequencia(Number(simbolo), centro, oitava);
  const reforco = (c.quieto ? QUIETO : 1) * (jeito?.forca ?? 1); // batida mais cheia não pode virar trilha mais alta
  const toca = (camadaDeSom) => camada(m, camadaDeSom, quando, m.musica, 1, reforco);
  const tocarBaixo = () => {
    const b = da(jeito?.baixo ?? MUSICA.baixo);
    if (b !== '.') { toca({ o: 'triangle', f: nota(b, 0), d: duracao * 3.2, v: 0.2 }); toca({ o: 'sine', f: nota(b, 1), d: duracao * 2, v: 0.06 }); }
  };
  const tocarHarpa = (desenho) => {
    const s = da(desenho);
    if (s === '.') return;
    const f = nota(s, (c.desperta ? 4 : 3) + (jeito?.oitava ?? 0));
    toca({ o: 'triangle', f, d: 0.5, v: 0.06 });
    toca({ o: 'sine', f: f * 2, d: 0.3, v: 0.022 });
  };
  // Alguém dorme logo ali: ficam só a harpa e o baixo, quase sem força.
  if (c.quieto) { tocarHarpa(MUSICA.harpa); tocarBaixo(); return; }

  if (i === 0) {
    // Tapete: duas notas longas por compasso.
    const base = [0, 3, 2, 4][compasso % 4];
    for (const [g, v] of [[base, 0.055], [base + 2, 0.04], [base + 4, 0.028]]) toca({ o: 'triangle', f: frequencia(g, centro, 1), d: duracao * 17, v, a: duracao * 5 });
  }
  tocarHarpa(c.desperta || c.perigo > 0.7 ? MUSICA.harpaCheia : MUSICA.harpa);
  if (c.perigo >= camadas.baixo || c.chefe) tocarBaixo();
  if (lugar?.quando[i] === 'x' && (c.perigo >= camadas.baixo || c.chefe)) lugar.toques.forEach(toca);
  if (jeito?.contra?.quando[i] === 'x' && (c.perigo >= camadas.percussao || c.chefe)) jeito.contra.toques.forEach(toca);
  if (jeito?.chefe?.quando[i] === 'x' && c.chefe) jeito.chefe.toques.forEach(toca);
  if (c.perigo >= camadas.percussao || c.chefe) {
    if (bate('bumbo')) toca({ o: 'sine', f: 120, f2: 42, d: 0.16, v: 0.3 });
    if (bate('caixa')) toca({ n: 'bandpass', f: 1700, d: 0.09, v: 0.1 });
    if (bate('chimbal')) toca({ n: 'highpass', f: 7500, d: 0.03, v: i % 4 ? 0.022 : 0.04 });
  }
  if (c.perigo >= camadas.melodia && compasso % 8 >= 4) {
    const l = da(MUSICA.melodia);
    if (l !== '.') toca({ o: 'square', f: nota(l, 1), d: duracao * 3.4, v: 0.028, a: 0.02 });
  }
  const grau = c.frenesi ?? 0;
  if (grau >= 1 && MUSICA.palmas[i] === 'x') toca({ n: 'bandpass', f: 2400, d: 0.07, v: 0.09 });
  if (grau >= 2) {
    const a = da(MUSICA.arpejo);
    if (a !== '.') toca({ o: 'triangle', f: nota(a, 2), d: duracao * 1.6, v: 0.045 });
  }
  if (grau >= 3 && MUSICA.rufo[i] === 'x') toca({ n: 'highpass', f: 5200, d: 0.05, v: 0.06 });
  if (grau >= 4 && i % 4 === 0) toca({ o: 'sawtooth', f: frequencia([0, 2, 4, 2][(i / 4) % 4], centro, 2), d: duracao * 3.6, v: 0.022, a: 0.02 });
  if (c.chefe) {
    if (MUSICA.tambor[i] === 'x') toca({ o: 'sine', f: i % 8 ? 92 : 74, f2: 50, d: 0.22, v: 0.24 });
    if (i % 8 === 0) toca({ o: 'sawtooth', f: frequencia(0, centro, 0), d: duracao * 7, v: 0.03, a: 0.05 });
  }
}

function andar() {
  const m = mesaAtual();
  if (!m || m.ctx.state !== 'running' || !clima.cena || !opcoes.som || !opcoes.musica) return;
  const agora = m.ctx.currentTime;
  suave += (clima.perigo - suave) * 0.04;
  if (proximo < agora) proximo = agora + 0.05; // voltou de uma pausa do navegador
  const duracao = 60 / (clima.chefe ? MUSICA.bpmChefe : MUSICA.bpm) / 4;
  while (proximo < agora + ANTECEDENCIA) {
    agendarPasso(m, passo++, proximo, duracao, { ...clima, perigo: suave, quieto: clima.quieto && clima.cena === 'jogo' });
    proximo += duracao;
  }
  // Pausa e cartas abafam a música, sem parar.
  const alvo = clima.abafada ? 700 : 16000;
  if (alvo !== m.alvoDoFiltro) { m.alvoDoFiltro = alvo; m.abafador.frequency.setTargetAtTime(alvo, agora, 0.12); }
}

export function ligarMusica() { setInterval(andar, 60); }
