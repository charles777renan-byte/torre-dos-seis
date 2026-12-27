import { serie } from '../dados/visual.js';
import { tocar } from '../sistemas/som.js';

const ABRINDO = serie('magma_parte_', 4);
const ABRINDO_ELITE = ABRINDO.map((q) => `${q}_e`);
const INCLINA = 0.87; // o quanto a linha em que ele se abre pode sair do deitado: 50 graus

/** O Slime de Magma ao cair: abre-se em dois, deixa uma poça e os pedaços pulam para lados opostos. */
export class Magmas {
  constructor(cena) {
    this.cena = cena;
    this.abrindo = Array.from({ length: 24 }, () => ({ sprite: cena.add.image(0, 0, 'arte', 'slime_0').setDepth(10.4).setVisible(false), t: -1, x: 0, y: 0, giro: 0, quantos: 0, tipo: null, elite: false }));
    this.vez = 0;
    this.noAr = Array.from({ length: 48 }, () => ({ e: null, serie: 0, t: 0, parte: null }));
    this.pulos = 0;
  }

  /** Ele se abre atravessado para quem olha de você: nenhum pedaço pula na sua cara. */
  partir(e) {
    const { cena } = this;
    const { parte } = e.tipo;
    const { jogador, rastros } = cena;
    let giro = Math.atan2(e.y - jogador.y, e.x - jogador.x) + Math.PI / 2;
    giro -= Math.round(giro / Math.PI) * Math.PI; // a linha é a mesma de cabeça para baixo
    giro = Math.max(-INCLINA, Math.min(INCLINA, giro));
    if (rastros && rastros.pocas < parte.juntas) rastros.por(Math.round(e.x), Math.round(e.y + 7), parte.raio, parte.dura, undefined, true);
    tocar('magmaParte', e);
    const a = this.abrindo[this.vez];
    this.vez = (this.vez + 1) % this.abrindo.length;
    if (a.t >= 0) this.soltar(a); // muitos de uma vez: o mais velho solta os pedaços já
    Object.assign(a, { t: 0, x: e.x, y: e.y, giro, quantos: e.elite ? e.tipo.divide.elite : e.tipo.divide.quantos, tipo: e.tipo, elite: e.elite });
    a.sprite.setFrame((e.elite ? ABRINDO_ELITE : ABRINDO)[0]).setPosition(Math.round(e.x), Math.round(e.y - 3 - e.sobe)).setScale(e.escala).setRotation(giro * 0.5).setVisible(true);
  }

  soltar(a) {
    a.t = -1;
    a.sprite.setVisible(false);
    this.cena.nascimentos.push({ x: a.x, y: a.y, id: a.tipo.divide.id, quantos: a.quantos, giro: a.giro, pulo: a.tipo.parte });
  }

  /** Um pedaço acaba de sair: sobe, cai ao lado e, no ar, não fere ninguém. */
  pular(f, angulo, { x, y, pulo: p }) {
    f.x = x + Math.cos(angulo) * p.meio;
    f.y = y + Math.sin(angulo) * p.meio;
    f.kx = Math.cos(angulo) * p.forca;
    f.ky = Math.sin(angulo) * p.forca;
    f.manso = p.pulo;
    for (const v of this.noAr) {
      if (v.e) continue;
      v.e = f;
      v.serie = f.serie;
      v.t = 0;
      v.parte = p;
      this.pulos++;
      return;
    }
  }

  avancar(dt) {
    for (const a of this.abrindo) if (a.t >= 0 && (a.t += dt) >= a.tipo.parte.abre) this.soltar(a);
    if (!this.pulos) return;
    for (const v of this.noAr) {
      const { e, parte } = v;
      if (!e) continue;
      v.t += dt;
      const t = v.t / parte.pulo;
      const vale = e.vivo && e.serie === v.serie && !e.suspenso; // o corpo de quem caiu volta a ser usado por outro inimigo
      if (vale) e.altura = t < 1 ? Math.sin(t * Math.PI) * parte.altura : 0;
      if (!vale || t >= 1) { v.e = null; this.pulos--; }
    }
  }

  limpar() {
    for (const a of this.abrindo) { a.t = -1; a.sprite.setVisible(false); }
    for (const v of this.noAr) { if (v.e?.vivo && v.e.serie === v.serie) v.e.altura = 0; v.e = null; }
    this.pulos = 0;
  }

  desenhar() {
    for (const a of this.abrindo) if (a.t >= 0) a.sprite.setFrame((a.elite ? ABRINDO_ELITE : ABRINDO)[Math.min(3, Math.floor((a.t / a.tipo.parte.abre) * 4))]);
  }
}
