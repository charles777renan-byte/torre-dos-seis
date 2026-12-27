import { Especial } from './Especial.js';
import { ELEMENTOS, PODERES } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';
import { tocar } from '../sistemas/som.js';

const VOLTA = 2.4; // radianos por segundo: a roda gira depressa, como as magias

/** Mirela ensina: por alguns segundos, as magias e o golpe recarregam em dobro. Uma roda no chão mostra os elementos que estão correndo. */
export class Sobrecarga extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.falta = 0;
    this.roda = cena.add.graphics().setDepth(8.6);
    this.cores = [];
  }

  /** Por quanto a recarga anda. O jogo multiplica isto pela Ampulheta e pelas magias de Tempo. */
  get pressa() { return this.falta > 0 ? this.dados.vezes : 1; }

  get emUso() { return Math.max(0, this.falta / this.dados.duracao); }

  pode() { return this.falta <= 0; }

  ativar() {
    const { cena, dados } = this;
    const { jogador, efeitos, estado } = cena;
    this.falta = dados.duracao;
    const meus = Object.keys(estado.poderes).flatMap((id) => (PODERES[id] ? [id] : FUSOES[id]?.par ?? []));
    this.cores = [...new Set(meus.length ? meus : ELEMENTOS.slice(0, 1))].map((id) => PODERES[id].cor);
    jogador.conjurar(0.2);
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 1.8, duracao: 0.35, camada: 19 });
    efeitos.luz.explode(18, jogador.x, jogador.y);
    tocar('sobrecarga');
  }

  avancar(dt) {
    super.avancar(dt);
    if (this.falta <= 0) return;
    this.falta = Math.max(0, this.falta - dt);
    if (!this.falta) tocar('sobrecargaFim');
  }

  aoTrocarDeAndar() { this.falta = 0; }

  destruir() { this.roda.destroy(); }

  desenhar(tempo) {
    const g = this.roda.clear();
    if (this.falta <= 0) return;
    // Pisca no último meio segundo, para o fim não pegar ninguém de surpresa.
    if (this.falta < 0.5 && Math.floor(tempo * 14) % 2) return;
    const { x, y } = this.cena.jogador;
    const cx = Math.round(x);
    const cy = Math.round(y) + 9;
    const nasce = Math.min(1, (this.dados.duracao - this.falta) / 0.2);
    const r = 30 * nasce;
    const ponto = (a, raio) => [cx + Math.cos(a) * raio, cy + Math.sin(a) * raio * 0.5];
    g.lineStyle(2, this.dados.cor, 0.9).strokeEllipse(cx, cy, r * 2, r);
    g.lineStyle(1, 0xffffff, 0.55).strokeEllipse(cx, cy, r * 1.46, r * 0.73);
    for (let i = 0; i < 12; i++) {
      const a = tempo * VOLTA + (i / 12) * Math.PI * 2;
      const [x1, y1] = ponto(a, r * 0.76);
      const [x2, y2] = ponto(a, r * (i % 3 ? 0.88 : 0.98));
      g.lineStyle(1, i % 3 ? this.dados.cor : 0xffffff, 0.9).lineBetween(Math.round(x1), Math.round(y1), Math.round(x2), Math.round(y2));
    }
    this.cores.forEach((cor, i) => {
      const [px, py] = ponto(-tempo * VOLTA * 1.5 + (i / this.cores.length) * Math.PI * 2, r + 5);
      const [qx, qy] = [Math.round(px), Math.round(py) - 3];
      g.fillStyle(0x12142a).fillRect(qx - 3, qy - 2, 7, 5).fillRect(qx - 2, qy - 3, 5, 7);
      g.fillStyle(cor).fillRect(qx - 2, qy - 1, 5, 3).fillRect(qx - 1, qy - 2, 3, 5);
      g.fillStyle(0xffffff).fillRect(qx - 1, qy - 1, 1, 1);
    });
  }
}
