import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;

/** Fogo + Raio: cortes instantâneos em alvos distantes. Fôlego cheio dobra a sequência. */
export class DancaDoTrovao extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.folego = 0;
    this.semAcerto = 0;
    this.falta = 0;
    this.t = 0;
    this.perdeu = false;
  }

  medidor() { return this.folego / this.dados.folegoMaximo; }

  avancar(dt, n, atributos) {
    const { dados } = this;
    const { jogador, horda } = this.cena;
    this.espera -= dt;
    this.semAcerto += dt;
    if (this.semAcerto > dados.tempoFolego) this.folego = 0;
    if (!this.falta && this.espera <= 0 && horda.maisProximos(jogador.x, jogador.y, dados.alcance, 1).length) {
      const cheio = this.folego >= dados.folegoMaximo;
      this.falta = n.cortes * (cheio ? 2 : 1);
      if (cheio) { this.folego = -1; this.provar(1); } // esta sequência já devolve 1
      this.perdeu = false;
      this.t = 0;
      this.espera = dados.recarga * atributos.recarga;
    }
    if (!this.falta) return;
    this.t -= dt;
    while (this.falta && this.t <= 0) { this.t += dados.intervalo; this.cortar(n, atributos); }
  }

  cortar(n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.falta--;
    const perto = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 26);
    if (perto.length) {
      const chefe = perto.find((e) => e.tipo.chefe);
      const e = chefe && Math.random() < 0.4 ? chefe : perto[Math.floor(Math.random() * perto.length)];
      const { x, y } = e;
      const raio = n.raio * atributos.area;
      const angulo = Math.random() * Math.PI * 2;
      const torto = (Math.random() - 0.5) * 0.5;
      efeitos.anim('brasa_raio', 5, x + Math.sin(torto) * 52, y - Math.cos(torto) * 52, { angulo: torto, duracao: 0.24, camada: nitida, eco: false });
      efeitos.anim('brasa_corte', 6, x, y, { escala: raio / 30, angulo, duracao: 0.34, camada: nitida });
      efeitos.imagem(x - Math.cos(angulo) * 12, y - Math.sin(angulo) * 12, 0xffc23c, { quadro: 'corte_1', espelhar: Math.cos(angulo) < 0, duracao: 0.16 });
      horda.noCirculo(x, y, raio, (q) => {
        horda.prender(q, dados.trava);
        cena.danificar(q, n.dano * atributos.dano, 'dancaTrovao', x, y, 50);
      });
      jogador.posar('corte_1', 0.08);
      this.semAcerto = 0;
      tocar('dancaTrovao');
    } else this.perdeu = true;
    if (!this.falta && !this.perdeu) this.folego = Math.min(dados.folegoMaximo, this.folego + 1);
    this.folego = Math.max(0, this.folego);
  }
}
