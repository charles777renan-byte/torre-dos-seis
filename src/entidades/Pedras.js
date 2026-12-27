import { tocar } from '../sistemas/som.js';
import { manaDoNivel } from '../sistemas/niveis.js';

const QUANTAS = 14;
const QUEDA = 0.55; // segundos em que ela é vista caindo, no fim do aviso
const ALTO = 250;
const TORTA = 0.34; // vem do alto e da direita
const POEIRA = 0.075; // por quadro
const ENTULHO = 2.6; // onde não há lava, a pedra fica um pouco e some
const LADOS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
const PE = -26; // do meio do quadro da pedra até o chão

/**
 * As pedras da Erupção: cada uma cai na marca de um perigo comum, fere você e a horda e, onde há lava, vira uma laje.
 * O evento e os chefes que o absorvem usam as mesmas.
 */
export class Pedras {
  constructor(cena) {
    this.cena = cena;
    this.lista = Array.from({ length: QUANTAS }, () => ({ p: null, x: 0, y: 0, pousou: -1, laje: false, s: null }));
    this.proxima = 0;
  }

  /** Faz uma pedra cair neste perigo. "seguro": segundos de chão seguro; "horda": parte da vida que tira de cada comum; "cristais": partes da barra de nível. */
  prender(p, dados) {
    let o = this.lista[this.proxima];
    for (const q of this.lista) if (!q.p && q.pousou < 0) { o = q; break; }
    this.proxima = (this.proxima + 1) % QUANTAS;
    Object.assign(o, { p, x: p.x, y: p.y, pousou: -1, laje: false });
    p.aoDisparar = () => this.pousar(o, p, dados);
    return p;
  }

  /** Há uma pedra a caminho a menos de "longe" deste ponto? */
  vem(x, y, longe) {
    for (const { p } of this.lista) if (p && !p.disparou && (p.x - x) ** 2 + (p.y - y) ** 2 < longe * longe) return true;
    return false;
  }

  pousar(o, p, { seguro = 0, horda = 0, elite = 0, chefe = 0, cristais = 0 }) {
    const { cena } = this;
    const { x, y, raio } = p;
    const laje = seguro > 0 && this.alaga(x, y, raio) && cena.mare.secar(x, y, raio, seguro);
    if (o.p === p) Object.assign(o, { p: null, pousou: cena.estado.tempo, laje });
    cena.efeitos.tremer(2, 120);
    cena.efeitos.pedacos?.explode(6, x, y);
    tocar('pedraCai', { x, y });
    if (laje) tocar('pedraEsfria', { x, y, atraso: 0.35 });
    if (horda) {
      cena.horda.noCirculo(x, y, raio, (e) => {
        if (e.tipo.chefe) { if (chefe) cena.danificar(e, e.vidaMax * chefe, 'erupcao', x, y, 0); }
        else cena.danificar(e, e.vidaMax * (e.elite ? elite : horda), 'erupcao', x, y, e.elite ? 60 : 130);
      });
    }
    for (let i = 0; i < cristais; i++) {
      const a = (i / cristais) * Math.PI * 2 + x;
      cena.energia.soltar(x + Math.cos(a) * 9, y + Math.sin(a) * 6, 0.012 * manaDoNivel(cena.estado));
    }
  }

  /** A lava ainda vai chegar aqui? No meio do chão firme uma laje só atrapalharia a vista. */
  alaga(x, y, raio) { const { mare } = this.cena; return Boolean(mare?.ativa) && LADOS.some(([i, j]) => mare.vaiAlagar(x + i * raio * 0.8, y + j * raio * 0.8)); }

  limpar() { for (const o of this.lista) { o.p = null; o.pousou = -1; o.s?.setVisible(false); } }

  desenhar(tempo) {
    for (const o of this.lista) {
      if (o.p) this.desenharQueda(o, tempo);
      else if (o.pousou >= 0) this.desenharPouso(o, tempo - o.pousou);
    }
  }

  desenharQueda(o, tempo) {
    const { p } = o;
    const falta = p.aviso - p.t;
    if (falta < -0.2 || !this.cena.perigos.lista.includes(p)) { o.p = null; o.s?.setVisible(false); return; } // o andar acabou, ou o chefe caiu
    if (falta > QUEDA) { o.s?.setVisible(false); return; }
    const f = Math.max(0, falta / QUEDA);
    const alto = ALTO * (1 - (1 - f) ** 2); // cada vez mais depressa
    o.s ??= this.cena.add.image(0, 0, 'arte', 'pedra_erupcao_cai_0');
    o.s.setFrame(`pedra_erupcao_cai_${Math.floor(tempo * 14) % 4}`).setPosition(Math.round(o.x + alto * TORTA), Math.round(o.y + PE - alto)).setDepth(18.5).setAlpha(1).setVisible(true);
  }

  /** O baque levanta poeira. Onde a lava alcança, quem fica é a laje, que a maré desenha; onde não, é a própria pedra partida. */
  desenharPouso(o, t) {
    const q = Math.floor(t / POEIRA);
    const fim = POEIRA * 4;
    if (t < 0 || t > (o.laje ? fim : ENTULHO)) { o.pousou = -1; o.s?.setVisible(false); return; }
    if (!o.s) return;
    if (q < 4) o.s.setFrame(`pedra_erupcao_pousa_${q}`).setPosition(o.x, o.y - 10).setDepth(9);
    else o.s.setFrame(`pedra_erupcao_laje_${Math.min(2, Math.floor((t - fim) / 0.35))}`).setPosition(o.x, o.y).setDepth(-7.9).setAlpha(Math.min(1, (ENTULHO - t) / 0.6));
  }
}
