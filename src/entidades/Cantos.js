import { INIMIGOS } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';

const FOLGA = 14; // ela só anda quando sai desta distância do lugar dela
const RECUA = 0.8;
const AGUA = 0x8fd8ff; // nunca rosa: o canto não fere
const ESPUMA = 0xdff8ff;
const FUNDO = 0x3a8ad0;
const FIOS = 3;
const GOTAS = 11; // por fio
const VOLTA = 24; // pontos da roda que mostra de onde o canto se cala

/** O canto das Ondinas: puxa você e a horda para perto dela, até alguém chegar perto e calar. */
export class Cantos {
  constructor(horda) {
    this.horda = horda;
    this.cantando = []; // quem cantou neste quadro
    this.px = 0; // o puxão somado de todas, em px/s
    this.py = 0;
    this.g = horda.cena.add.graphics().setDepth(8.4);
    this.sujo = false;
    this.dt = 0;
    this.quem = null;
    // Uma função só, criada uma vez: este laço roda com a tela cheia.
    this.trazer = (o) => {
      if (o.elite || o.tipo.chefe || o.tipo.canta || o.suspenso || o.preso > 0 || o.modo === 1 || o.modo === 2) return;
      const { x, y, tipo: { canto } } = this.quem;
      if ((o.x - x) ** 2 + (o.y - y) ** 2 > canto.para ** 2) this.horda.puxar(o, x, y, canto.puxaHorda, this.dt);
    };
  }

  /** O puxão que as Ondinas somaram no quadro passado chega em você de uma vez, para o limite valer sobre o total. */
  avancar(dt) {
    this.dt = dt;
    this.cantando.length = 0;
    const soma = Math.hypot(this.px, this.py);
    if (soma > 0) {
      const { jogador, chao } = this.horda.cena;
      const firme = chao?.em(jogador.x, jogador.y + 6) === 'gelo' ? 1 : 0.5;
      const k = (Math.min(soma, INIMIGOS.ondina.canto.teto) / soma) * firme;
      jogador.arrastar?.(this.px * k, this.py * k);
    }
    this.px = 0;
    this.py = 0;
  }

  /** Cuida de uma Ondina. Devolve quanto ela anda: 1 chega perto, 0 para, negativo recua. */
  mover(e, dt, dist) {
    const c = e.tipo.canto;
    const { cena } = this.horda;
    e.espera -= dt;
    if (e.modo === 4) {
      if (dist < c.cala) { this.calar(e); return 0; }
      if (e.espera <= 0 || e.tonto > 0) { e.modo = 0; e.espera = c.descansa; return 0; }
      if (dist <= c.alcance) {
        this.px += ((e.x - cena.jogador.x) / dist) * c.puxa;
        this.py += ((e.y - cena.jogador.y) / dist) * c.puxa;
      }
      this.cantando.push(e);
      this.quem = e;
      this.horda.noCirculo(e.x, e.y, c.horda, this.trazer);
      return 0;
    }
    if (e.espera <= 0 && dist <= c.alcance && dist > c.cala && e.tonto <= 0) {
      e.modo = 4;
      e.espera = c.canta;
      tocar('ondinaCanta', e);
      cena.dicas?.mostrar('ondina');
      return 0;
    }
    return dist > c.distancia + FOLGA ? 1 : dist < c.distancia - FOLGA ? -RECUA : 0;
  }

  /** Você chegou perto: o canto para e ela fica exposta. */
  calar(e) {
    const c = e.tipo.canto;
    e.modo = 0;
    e.espera = c.calada;
    this.horda.fragilizar(e, c.calada, c.fragil);
    this.horda.cena.efeitos.fagulhas?.('agua', 14, e.x, e.y - 8);
    tocar('ondinaCala', e);
  }

  limpar() { this.cantando.length = 0; this.px = 0; this.py = 0; }

  /** Fios de água que correm de você até ela, e a roda pontilhada de onde o canto se cala. Um Graphics só para todas. */
  desenhar(tempo) {
    const { g } = this;
    if (!this.cantando.length) { if (this.sujo) { g.clear(); this.sujo = false; } return; }
    g.clear();
    this.sujo = true;
    const { jogador } = this.horda.cena;
    for (const e of this.cantando) {
      if (!e.vivo) continue;
      const c = e.tipo.canto;
      const forca = Math.min(1, (c.canta - e.espera) * 3, e.espera * 3);
      this.desenharRoda(g, e, c, tempo, forca);
      if (Math.hypot(e.x - jogador.x, e.y - jogador.y) <= c.alcance) this.desenharFios(g, e, jogador, tempo, forca);
    }
  }

  desenharFios(g, e, jogador, tempo, forca) {
    const x0 = jogador.x;
    const y0 = jogador.y + 7;
    const dx = e.x - x0;
    const dy = e.y + 6 - y0;
    const d = Math.hypot(dx, dy) || 1;
    // Primeiro o fio de água, depois a espuma que corre por cima dele.
    for (let f = 0; f < FIOS; f++) {
      const deLado = (p) => Math.sin(p * 9 - tempo * 3 + f * 2.1) * 4 + (f - 1) * 8 * Math.sin(p * Math.PI);
      g.fillStyle(FUNDO, forca * 0.7);
      for (let k = 0, passos = Math.round(d / 3); k <= passos; k++) {
        const p = k / passos;
        const o = deLado(p);
        g.fillRect(Math.round(x0 + dx * p - (dy / d) * o) - 1, Math.round(y0 + dy * p + (dx / d) * o) - 1, 3, 2);
      }
      for (let i = 0; i < GOTAS; i++) {
        const p = (i / GOTAS + tempo * 0.55 + f * 0.031) % 1; // a gota anda de você até ela
        const o = deLado(p);
        g.fillStyle(i % 3 ? AGUA : ESPUMA, forca * Math.min(1, p * 6, (1 - p) * 6));
        g.fillRect(Math.round(x0 + dx * p - (dy / d) * o) - 2, Math.round(y0 + dy * p + (dx / d) * o) - 1, 4, i % 3 ? 2 : 3);
      }
    }
  }

  desenharRoda(g, e, c, tempo, forca) {
    // Ondas que se fecham nela: mostram que é para lá que tudo vai.
    for (let i = 0; i < 2; i++) {
      const p = 1 - ((tempo * 0.6 + i / 2) % 1);
      g.lineStyle(1, AGUA, forca * 0.7 * (1 - p)).strokeEllipse(e.x, e.y + 6, c.horda * 2 * p, c.horda * 1.5 * p);
    }
    g.fillStyle(ESPUMA, forca);
    for (let i = 0; i < VOLTA; i++) {
      const a = (i / VOLTA) * Math.PI * 2 - tempo * 0.8;
      g.fillRect(Math.round(e.x + Math.cos(a) * c.cala) - 1, Math.round(e.y + Math.sin(a) * c.cala) - 1, i % 2 ? 2 : 3, i % 2 ? 2 : 3);
    }
  }
}
