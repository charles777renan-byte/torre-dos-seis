import { fereEm, fimDoPerigo } from './perigo.js';
import { MARE } from '../dados/lava.js';

const PES = 6; // a lava queima pelos pés, um pouco abaixo do meio do corpo
const PASSO = 0.1; // segundos entre duas olhadas nas linhas retas
const RUMOS = 16;
const PARADAS = [22, 44, 70, 105, 1000]; // a que distância quem corre em linha reta pode parar
const CELULA = 10; // da procura larga: mais fina que o anel mais fino
const RAIO = 24;
const LADO = RAIO * 2 + 1;
const LADOS = [0, 1, -1, LADO, -LADO];
let [agora, depois] = [new Uint8Array(LADO * LADO), new Uint8Array(LADO * LADO)];

/** Daqui a quantos segundos a lava começa a subir. Zero: já está subindo, cheia ou descendo. */
export function quandoSobe(mare) {
  if (!mare?.ativa) return Infinity;
  return mare.fase === 'baixa' ? mare.resta + MARE.aviso : mare.fase === 'aviso' ? mare.resta : 0;
}

/** Vai haver lava sob os pés em (x, y) daqui a "daqui" segundos? Na dúvida, sim. */
export const lavaDaqui = (mare, x, y, daqui, sobe = quandoSobe(mare)) => Boolean(mare?.ativa) && (mare.emLava(x, y + PES) || (daqui >= sobe && mare.vaiAlagar(x, y + PES)));

/**
 * Quem está em (x, y) consegue escapar de todos os perigos já avisados, a pé, sem esquiva e sem pisar na lava?
 * Conta o passo de quem anda mais devagar e o tempo de reação. Só responde sim quando tem certeza.
 */
export function saidaSeca({ x, y }, perigos, mare, { v = 81, reacao = 0.3 } = {}) {
  const lista = perigos.filter((p) => p.dano > 0 || p.fraca);
  const fim = Math.max(0, ...lista.map((p) => fimDoPerigo(p) - p.t));
  const sobe = quandoSobe(mare);
  const ignora = !mare?.ativa || lavaDaqui(mare, x, y, 0, sobe); // quem já está na lava escolheu queimar: só os golpes contam
  const livre = (px, py, t) => {
    if (!ignora && lavaDaqui(mare, px, py, t, sobe)) return false;
    for (const p of lista) if (p.fraca ? fereEm({ ...p, dano: 1 }, p.t + t, px, py) : fereEm(p, p.t + t, px, py)) return false;
    return true;
  };
  return emLinha(x, y, fim, v, reacao, livre) || procurar(x, y, fim, v, reacao, livre);
}

function emLinha(x, y, fim, v, reacao, livre) {
  for (let i = 0; i <= RUMOS; i++) {
    const dx = i ? Math.cos((i / RUMOS) * Math.PI * 2) : 0;
    const dy = i ? Math.sin((i / RUMOS) * Math.PI * 2) : 0;
    for (const para of i ? PARADAS : [0]) {
      let bom = true;
      for (let t = 0; t < fim + PASSO && bom; t += PASSO) {
        const d = Math.min(para, v * Math.max(0, t - reacao));
        bom = livre(x + dx * d, y + dy * d, t);
      }
      if (bom) return true;
    }
  }
  return false;
}

/** Onde cada passo só anda para os lados, todos os lugares em que ainda dá para estar. */
function procurar(x, y, fim, v, reacao, livre) {
  const dt = CELULA / v;
  agora.fill(0);
  agora[RAIO * LADO + RAIO] = 1;
  for (let t = 0; t < fim; t += dt) {
    depois.fill(0);
    let vivos = 0;
    for (let c = 0; c < agora.length; c++) {
      if (!agora[c]) continue;
      const cx = x + ((c % LADO) - RAIO) * CELULA;
      const cy = y + (Math.floor(c / LADO) - RAIO) * CELULA;
      for (let k = 0; k < (t < reacao ? 1 : 5); k++) {
        const n = c + LADOS[k];
        if (n < 0 || n >= agora.length || depois[n] || Math.abs((n % LADO) - (c % LADO)) > 1) continue;
        const nx = x + ((n % LADO) - RAIO) * CELULA;
        const ny = y + (Math.floor(n / LADO) - RAIO) * CELULA;
        if (!livre((cx + nx) / 2, (cy + ny) / 2, t + dt / 2) || !livre(nx, ny, t + dt)) continue;
        depois[n] = 1;
        vivos++;
      }
    }
    if (!vivos) return false;
    [agora, depois] = [depois, agora];
  }
  return true;
}
