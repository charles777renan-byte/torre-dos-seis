import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

/** Akari: o espaço estica perto de você. A horda e os projéteis perguntam a "ritmoEm" quanto ainda andam. */
export class DistanciaInfinita extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.tique = 0;
    this.freio = 0;
    this.raio = 1;
    this.dentro = 0;
    this.aneis = this.imagem('limite', 0, 7.5);
    this.abrir = dados.final.recarga / 2; // segundos até o espaço se abrir, na forma final
  }

  medidor() { return this.final ? Math.max(0, Math.min(1, 1 - this.abrir / this.dados.final.recarga)) : null; }

  /** De 1, na borda, até o freio inteiro, encostado. */
  ritmoEm(distancia) {
    if (distancia >= this.raio) return 1;
    return 1 - this.freio * Math.min(1, (1 - distancia / this.raio) * 1.3);
  }

  agir(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.raio = n.raio * atributos.area;
    this.freio = n.freio / 100;
    if (this.final && (this.abrir -= dt) <= 0) this.expandir(n, atributos);
    if ((this.tique -= dt) > 0) return;
    this.tique += dados.ritmo * atributos.recarga;
    this.dentro = 0;
    const { x, y } = jogador;
    horda.noCirculo(x, y, this.raio - 6, (e) => {
      this.dentro++;
      const perto = 1 - Math.min(1, Math.hypot(e.x - x, e.y - y) / this.raio);
      cena.danificar(e, n.dano * (0.6 + 1.2 * perto) * atributos.dano, 'distancia', x, y, 0);
    });
    if (this.dentro > 4) tocar('distancia');
  }

  /** Tudo em volta para no lugar. Com pouca gente por perto, espera juntar mais. */
  expandir(n, atributos) {
    const { cena } = this;
    const { x, y } = cena.jogador;
    const { recarga, minimo, abre, trava, vezes } = this.dados.final;
    const raio = this.raio * abre;
    const dentro = cena.horda.maisProximos(x, y, raio, 60).filter((e) => !e.intocavel);
    if (dentro.length < minimo && !dentro.some((e) => e.tipo.chefe)) { this.abrir = 0.3; return; }
    this.abrir = recarga * atributos.recarga;
    for (const e of dentro) {
      cena.horda.prender(e, trava);
      cena.danificar(e, n.dano * vezes * atributos.dano, 'distancia', x, y, 0);
    }
    cena.efeitos.anim('ceu_abre', 8, x, y, { escala: raio / 100, duracao: 0.6, camada: 7.6 });
    cena.efeitos.tremer(3, 260);
    tocar('ceuAbre');
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    // Quieta com a volta vazia; clara quando segura alguém.
    this.aneis.setVisible(true).setPosition(Math.round(x), Math.round(y + 3)).setScale(this.raio / 64).setFrame(Math.floor(tempo * (this.dentro ? 8 : 3)) % 6).setAlpha(this.dentro ? 0.75 : 0.35);
  }
}
