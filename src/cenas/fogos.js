import { opcoes } from '../sistemas/opcoes.js';
import { ret } from './pecas.js';

const CORES = [0xffd35c, 0x7cf08c, 0xc9a6ff, 0x6fe8d0, 0xffb24a]; // sem rosa nem azul, que na luta querem dizer perigo e abrigo
const SOBE = 0.7; // segundos do chão ao estouro
const DURA = 1.3;
const FAISCAS = 28;

/** Fogos sobre a rua, para quando a vila está completa. Com a festa desligada nas opções, nenhum sobe. */
export class Fogos {
  /** "chao": de que altura eles partem. "topo": [de, até] onde estouram. */
  constructor(cena, { largura, chao, topo }) {
    this.g = cena.add.graphics();
    Object.assign(this, { largura, chao, topo, lista: [], falta: 0.6, muitos: 0 });
  }

  /** Por estes segundos sobe um atrás do outro; depois, um de vez em quando. */
  festejar(segundos) { this.muitos = segundos; this.falta = 0; }

  avancar(dt) {
    const g = this.g.clear();
    if (!opcoes.festa) return;
    this.muitos = Math.max(0, this.muitos - dt);
    if ((this.falta -= dt) <= 0) {
      this.falta = this.muitos ? 0.28 + Math.random() * 0.3 : 3 + Math.random() * 3;
      this.lista.push({ x: 40 + Math.random() * (this.largura - 80), y: this.topo[0] + Math.random() * (this.topo[1] - this.topo[0]), t: 0, cor: CORES[Math.floor(Math.random() * CORES.length)], raio: 30 + Math.random() * 22, giro: Math.random() });
    }
    this.lista = this.lista.filter((f) => (f.t += dt) < SOBE + DURA);
    for (const f of this.lista) {
      if (f.t < SOBE) {
        const k = 1 - (1 - f.t / SOBE) ** 2;
        const y = this.chao + (f.y - this.chao) * k;
        ret(g, f.x, y, 2, 3, 0xfff2c8); ret(g, f.x, y + 4, 1, 5, f.cor, 0.6);
        continue;
      }
      const k = (f.t - SOBE) / DURA;
      const longe = f.raio * (1 - (1 - k) ** 3);
      for (let i = 0; i < FAISCAS; i++) {
        const a = ((i + f.giro) / FAISCAS) * Math.PI * 2;
        const d = longe * (i % 2 ? 1 : 0.6);
        const l = k < 0.7 ? 2 : 1;
        const alfa = k > 0.6 ? (1 - k) / 0.4 : 1;
        const [x, y] = [f.x + Math.cos(a) * d, f.y + Math.sin(a) * d + k * k * 16];
        ret(g, x - Math.cos(a) * 4, y - Math.sin(a) * 4, 1, 1, f.cor, alfa * 0.6); // o rastro
        ret(g, x, y, l, l, k < 0.25 ? 0xffffff : f.cor, alfa);
      }
    }
  }
}
