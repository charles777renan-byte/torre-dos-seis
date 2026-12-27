import { fereEm, fimDoPerigo } from './perigo.js';
import { lavaDaqui, quandoSobe } from './saidaSeca.js';

const PASSO = 0.05; // segundos entre duas olhadas
const RUMOS = 8; // os do teclado
const PARA = [0.3, 0.6, 0.95, 1.4, 99]; // por quanto tempo se corre antes de parar
const PES = 6;

/**
 * Quem joga consegue escapar de todos os perigos avisados correndo para um lado só, sem esquiva, com a esteira levando?
 * Conta o passo de quem anda mais devagar e o tempo de reação, em que o corpo segue para onde já ia. Só responde sim quando tem certeza.
 */
export function saidaNaEsteira({ x, y, dir }, perigos, mare = null, esteiras = null, { v = 81, reacao = 0.3 } = {}) {
  const sobe = quandoSobe(mare);
  const naLava = !mare?.ativa || lavaDaqui(mare, x, y, 0, sobe); // quem já está nela escolheu queimar: só os golpes contam
  let fim = 0;
  for (const p of perigos) if (p.dano > 0 || p.fraca) fim = Math.max(fim, fimDoPerigo(p) - p.t);
  const fere = (px, py, t) => {
    if (!naLava && lavaDaqui(mare, px, py, t, sobe)) return true;
    for (const p of perigos) {
      if (!(p.dano > 0 || p.fraca)) continue;
      const { dano } = p;
      if (p.fraca) p.dano = 1; // a faixa de quem corre só avisa, mas é ali que o corpo passa
      const pega = fereEm(p, p.t + t, px, py, 6);
      p.dano = dano;
      if (pega) return true;
    }
    return false;
  };
  for (let i = 0; i <= RUMOS; i++) {
    const a = (i / RUMOS) * Math.PI * 2;
    for (const para of i ? PARA : [0]) {
      let px = x;
      let py = y;
      let t = 0;
      for (; t <= fim + PASSO; t += PASSO) {
        if (fere(px, py, t)) break;
        const [dx, dy] = t < reacao ? [dir?.x ?? 0, dir?.y ?? 0] : i && t < reacao + para ? [Math.cos(a), Math.sin(a)] : [0, 0];
        const e = esteiras?.em(px, py + PES);
        px += (dx * v + (e ? e.ux * e.v : 0)) * PASSO;
        py += (dy * v + (e ? e.uy * e.v : 0)) * PASSO;
      }
      if (t > fim) return true;
    }
  }
  return false;
}
