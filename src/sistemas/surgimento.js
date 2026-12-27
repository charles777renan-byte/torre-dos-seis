import { RITMO } from '../dados/ritmo.js';

// m = minutos de dificuldade; f = minutos de Fúria da Torre. Ver sistemas/torre.js
const alivio = (m) => {
  const { de, ate, forca } = RITMO.alivio;
  return m <= de || m >= ate ? 1 : 1 - forca * Math.sin((Math.PI * (m - de)) / (ate - de));
};
export const surgimentoPorSegundo = (m) => Math.min(RITMO.surgimentoMaximo, (RITMO.surgimentoInicial + RITMO.surgimentoPorMinuto * m + RITMO.surgimentoQuadratico * m * m) * alivio(m));
export const multiplicadorVida = (m, f = 0) => (1 + RITMO.vidaLinear * m + RITMO.vidaQuadratica * m * m) * RITMO.vidaNaFuria ** f;
export const multiplicadorDano = (m, f = 0) => {
  const { de, porMinuto, alivia, menos } = RITMO.danoNoAlto;
  return 1 + RITMO.danoPorMinuto * m + porMinuto * Math.max(0, m - de) - menos * Math.max(0, m - alivia) + RITMO.danoNaFuria * f;
};
export const pressaDaHorda = (f) => Math.min(RITMO.pressaMaxima, 1 + RITMO.pressaNaFuria * f);

/**
 * Ponto logo fora da tela. Com o jogador em movimento, parte dos inimigos
 * surge à frente, para que fugir em linha reta não resolva.
 */
export function pontoDeSurgimento(cx, cy, dx, dy, sorte = Math.random, largura = 640, altura = 360, margem = 28) {
  const mx = largura / 2 + margem;
  const my = altura / 2 + margem;
  const emMovimento = dx !== 0 || dy !== 0;
  const angulo = emMovimento && sorte() < 0.4
    ? Math.atan2(dy, dx) + (sorte() - 0.5) * 1.2
    : sorte() * Math.PI * 2;
  const vx = Math.cos(angulo);
  const vy = Math.sin(angulo);
  const escala = Math.min(mx / Math.max(1e-6, Math.abs(vx)), my / Math.max(1e-6, Math.abs(vy)));
  return { x: cx + vx * escala, y: cy + vy * escala };
}

/** Controla quando surgem inimigos e o que acontece com a tela cheia. */
export class Surgimento {
  constructor() {
    this.acumulado = 0;
    this.reserva = 0;
  }

  /** Devolve a lista de multiplicadores extras de vida, um por inimigo a criar. */
  avancar(dt, minutos, vagas, ritmo = 1) {
    this.acumulado += surgimentoPorSegundo(minutos) * ritmo * dt;
    const novos = [];
    while (this.acumulado >= 1) {
      this.acumulado--;
      if (novos.length < vagas) {
        const extra = Math.min(1, this.reserva);
        this.reserva -= extra;
        novos.push(1 + extra);
      } else {
        this.reserva = Math.min(300, this.reserva + 1);
      }
    }
    return novos;
  }
}
