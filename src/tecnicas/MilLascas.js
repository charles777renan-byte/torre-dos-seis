import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

const AMOSTRA = 0.05;
const MAXIMO = 28;

/** Setsu: a nuvem refaz o caminho de quem luta um instante depois. Com a pessoa parada, ela chega e se abre em volta. Na forma final, outra nuvem sai à caça. */
export class MilLascas extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    const { x, y } = cena.jogador;
    this.rastro = [{ x, y }];
    this.amostra = 0;
    this.tique = 0;
    this.meio = { x, y };
    this.raio = dados.niveis[0].raio;
    this.quantas = dados.niveis[0].lascas;
    this.lascas = Array.from({ length: MAXIMO }, () => this.imagem('lasca', 0, 13.4));
    this.caca = null; // o meio da segunda nuvem
    this.outras = [];
    this.procura = 0;
    this.presa = null;
  }

  agir(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    if ((this.amostra -= dt) <= 0) {
      this.amostra = AMOSTRA;
      this.rastro.push({ x: jogador.x, y: jogador.y });
      while (this.rastro.length > dados.atraso / AMOSTRA) this.rastro.shift();
    }
    const alvo = { ...this.rastro[0] };
    // Correndo, a nuvem se inclina para quem estiver mais perto dela.
    const presa = jogador.parada ? null : horda.maisProximos(alvo.x, alvo.y, this.raio + dados.inclina, 1)[0];
    if (presa) {
      const d = Math.hypot(presa.x - alvo.x, presa.y - alvo.y) || 1;
      const k = Math.min(1, dados.inclina / d);
      alvo.x += (presa.x - alvo.x) * k;
      alvo.y += (presa.y - alvo.y) * k;
    }
    const f = 1 - Math.exp(-14 * dt);
    this.meio.x += (alvo.x - this.meio.x) * f;
    this.meio.y += (alvo.y - this.meio.y) * f;
    const juntas = Math.hypot(this.meio.x - jogador.x, this.meio.y - jogador.y) < 8;
    const raio = n.raio * atributos.area * (juntas ? dados.abre : 1);
    this.raio += (raio - this.raio) * (1 - Math.exp(-6 * dt));
    this.quantas = n.lascas;
    if (this.final) this.cacar(dt, atributos); else this.caca = null;
    if ((this.tique -= dt) > 0) return;
    this.tique += dados.ritmo * atributos.recarga;
    let cortou = false;
    const dano = n.dano * atributos.dano;
    horda.noCirculo(this.meio.x, this.meio.y, this.raio, (e) => { cortou = true; cena.danificar(e, dano, 'lascas', this.meio.x, this.meio.y, 0); });
    if (this.caca) {
      const { x, y } = this.caca;
      horda.noCirculo(x, y, n.raio * atributos.area, (e) => { cortou = true; cena.danificar(e, dano * dados.final.parte, 'lascas', x, y, 0); });
    }
    if (cortou) tocar('lascas', this.meio);
  }

  /** A segunda nuvem persegue o maior grupo e, sem ninguém, volta para perto. */
  cacar(dt, atributos) {
    const { jogador, horda } = this.cena;
    const { alcance, velocidade } = this.dados.final;
    if (!this.outras.length) this.outras = Array.from({ length: MAXIMO }, () => this.imagem('lasca', 0, 13.4));
    this.caca ??= { x: jogador.x, y: jogador.y };
    if ((this.procura -= dt) <= 0) { this.procura = 0.5; const e = horda.maisDenso(jogador.x, jogador.y, alcance * atributos.area); this.presa = e && { e, serie: e.serie }; }
    const alvo = this.presa?.e.vivo && this.presa.e.serie === this.presa.serie ? this.presa.e : jogador;
    const dx = alvo.x - this.caca.x;
    const dy = alvo.y - this.caca.y;
    const d = Math.hypot(dx, dy);
    // Longe demais, ela se refaz ao lado de quem luta, em vez de atravessar a sala.
    if (d > 420) { Object.assign(this.caca, { x: jogador.x, y: jogador.y }); return; }
    const passo = Math.min(d, velocidade * dt);
    if (d > 1) { this.caca.x += (dx / d) * passo; this.caca.y += (dy / d) * passo; }
  }

  desenhar(tempo) {
    this.rodar(this.lascas, this.meio, this.raio, tempo);
    if (this.outras.length) this.rodar(this.outras, this.caca, this.n.raio * this.cena.atuais.area, -tempo * 1.2);
  }

  rodar(lascas, meio, raio, tempo) {
    lascas.forEach((l, i) => {
      const vivo = Boolean(meio) && i < this.quantas;
      l.setVisible(vivo);
      if (!vivo) return;
      const a = i * 2.4 + tempo * (3.2 + (i % 3) * 0.9);
      const r = raio * Math.sqrt((i + 0.5) / this.quantas) * (0.86 + 0.14 * Math.sin(tempo * 6 + i));
      l.setPosition(Math.round(meio.x + Math.cos(a) * r), Math.round(meio.y - 3 + Math.sin(a) * r * 0.85)).setFrame(((Math.floor(a * 1.3) % 8) + 8) % 8);
    });
  }
}
