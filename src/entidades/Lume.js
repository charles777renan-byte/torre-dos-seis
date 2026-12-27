import { LUME } from '../dados/rupturas.js';
import { tocar } from '../sistemas/som.js';

const LUZES = 4;
const ATRASO = 0.06; // entre uma luz e a próxima; a última chega no fim do voo
const VIAGEM = LUME.voo - ATRASO * (LUZES - 1);
const CURVA = [30, -34, 48, -18]; // quanto cada uma se afasta da linha reta, para um lado ou para o outro
const TAMANHO = [2, 1, 1, 1]; // a primeira é a luz do guardião; as outras vão atrás dela
const RASTRO = 0.04; // segundos entre uma fagulha e outra
const ABRACO = 0.45; // quanto a luz ainda brilha em volta de quem a recebeu

/** A luz do guardião que passa para o herói. Só mostra: quem soma o Lume é sistemas/rupturas.js. Não para a luta nem prende o controle. */
export class Lume {
  constructor(cena) {
    this.cena = cena;
    this.t = -1; // menor que zero: nada no ar
    this.chegou = false;
    this.semRastro = 0;
    this.halo = cena.add.image(0, 0, 'halo').setDepth(19.5).setTint(LUME.faixa.cor).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    this.luzes = Array.from({ length: LUZES }, (_, i) => cena.add.image(0, 0, 'arte', `lume_${i}`).setDepth(21).setVisible(false));
  }

  /** Sai do corpo do guardião, em (x, y). */
  nascer(x, y) {
    this.x = x;
    this.y = y - 14; // do peito, e não dos pés
    this.t = 0;
    this.chegou = false;
    this.semRastro = 0;
    this.cena.efeitos.anim('anel_luz', 6, x, this.y, { escala: 1.1, duracao: 0.35, camada: 19 });
  }

  avancar(dt) {
    if (this.t < 0) return;
    this.t += dt;
    this.semRastro -= dt;
    if (!this.chegou && this.t >= LUME.voo) this.chegar();
    if (this.t >= LUME.voo + ABRACO) this.limpar();
  }

  /** O herói anda durante o voo: a curva termina sempre onde ele está. */
  desenhar(tempo) {
    if (this.t < 0) return;
    const { jogador, efeitos } = this.cena;
    if (this.chegou) {
      const p = (this.t - LUME.voo) / ABRACO;
      this.halo.setPosition(Math.round(jogador.x), Math.round(jogador.y - 8)).setScale(1.4 + p * 1.6).setAlpha(0.9 * (1 - p)).setVisible(true);
      return;
    }
    const dx = jogador.x - this.x;
    const dy = jogador.y - 8 - this.y;
    const l = Math.hypot(dx, dy) || 1;
    const solta = this.semRastro <= 0;
    if (solta) this.semRastro = RASTRO;
    for (let i = 0; i < LUZES; i++) {
      const luz = this.luzes[i];
      const p = Math.max(0, Math.min(1, (this.t - i * ATRASO) / VIAGEM));
      if (p <= 0 || p >= 1) { luz.setVisible(false); if (!i) this.halo.setVisible(false); continue; }
      const anda = p * p * (3 - 2 * p) * 0.5 + p * p * 0.5; // sai devagar do corpo e chega depressa
      const lado = Math.sin(anda * Math.PI) * CURVA[i];
      const x = Math.round(this.x + dx * anda - (dy / l) * lado);
      const y = Math.round(this.y + dy * anda + (dx / l) * lado - Math.sin(p * Math.PI) * 12);
      luz.setFrame(`lume_${(Math.floor(tempo * 14) + i) % LUZES}`).setPosition(x, y).setScale(TAMANHO[i]).setVisible(true);
      if (!i) this.halo.setPosition(x, y).setScale(1.4).setAlpha(0.75).setVisible(true);
      if (solta) efeitos.luz.explode(i ? 1 : 2, x, y);
    }
  }

  chegar() {
    const { jogador, efeitos } = this.cena;
    this.chegou = true;
    for (const luz of this.luzes) luz.setVisible(false);
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 1.6, duracao: 0.45, camada: 19 });
    efeitos.luz.explode(18, jogador.x, jogador.y - 8);
    tocar('lume');
  }

  limpar() {
    this.t = -1;
    this.halo.setVisible(false);
    for (const luz of this.luzes) luz.setVisible(false);
  }
}
