import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;
const ROXO = 0xb070ff;

/** Raio + Sombra: soldados trocam de lugar num piscar e os raios entre eles ferem quem está no meio. */
export class LegiaoVoltaica extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.descanso = 0;
    this.faisca = 0;
    this.usados = 0;
    this.soldados = Array.from({ length: 5 }, () => ({ sprite: this.imagem('arte', 'legiao_0', 11.6), vivo: false, x: 0, y: 0 }));
  }

  medidor() { return Math.max(0, Math.min(1, 1 - this.espera / this.dados.recarga)); }

  aoAbater() { this.espera -= this.dados.adianta; }

  avancar(dt, n, atributos) {
    const { cena } = this;
    const { jogador, efeitos } = cena;
    while (this.usados < n.soldados) {
      const s = this.soldados[this.usados++];
      Object.assign(s, { vivo: true, x: jogador.x, y: jogador.y });
      s.sprite.setVisible(true);
      cena.aliados.push(s);
    }
    this.espera -= dt;
    this.descanso -= dt;
    this.faisca -= dt;
    if (this.faisca <= 0) {
      this.faisca = 0.3;
      const i = Math.floor(Math.random() * this.usados);
      const [a, b] = [this.soldados[i], this.soldados[(i + 1) % this.usados]];
      if (Math.hypot(a.x - b.x, a.y - b.y) < 260) efeitos.raio(a.x, a.y - 4, b.x, b.y - 4, 0x8a5ae0, 0.1, 1, true);
    }
    // Os abates adiantam a troca, mas há um descanso mínimo entre duas.
    if (this.espera <= 0 && this.descanso <= 0) this.trocar(n, atributos);
  }

  /** Destinos: inimigos espaçados perto de Asahi; sem inimigos, uma roda em volta dela. */
  destinos(n, atributos) {
    const { jogador, horda } = this.cena;
    const { alcance, distancia } = this.dados;
    const perto = horda.maisProximos(jogador.x, jogador.y, alcance * Math.min(1.25, atributos.area), 60);
    const pontos = [];
    for (let tentativa = 0; tentativa < 40 && pontos.length < n.soldados && perto.length; tentativa++) {
      const e = perto[Math.floor(Math.random() * perto.length)];
      if (pontos.every((p) => Math.hypot(p.x - e.x, p.y - e.y) >= distancia)) pontos.push({ x: e.x, y: e.y });
    }
    const giro = Math.random() * Math.PI * 2;
    for (let i = pontos.length; i < n.soldados; i++) {
      const a = giro + (i / n.soldados) * Math.PI * 2;
      pontos.push({ x: jogador.x + Math.cos(a) * 62, y: jogador.y + Math.sin(a) * 52 });
    }
    return perto.length ? pontos : null;
  }

  trocar(n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    const novos = this.destinos(n, atributos);
    if (!novos) return;
    this.espera = dados.recarga * atributos.recarga;
    this.descanso = dados.minimo;
    const atingidos = new Set();
    const ligar = (a, b, cor) => {
      efeitos.raio(a.x, a.y - 4, b.x, b.y - 4, cor, 0.22, cor === ROXO ? 2 : 1, true);
      horda.naFaixa(a.x, a.y, b.x, b.y, dados.largura * atributos.area, (e) => atingidos.add(e));
    };
    novos.forEach((p, i) => {
      const s = this.soldados[i];
      efeitos.sombras.explode(3, s.x, s.y);
      ligar(s, p, ROXO);
      efeitos.anim('pouso_legiao', 6, p.x, p.y - 8, { duracao: 0.36, camada: nitida });
      Object.assign(s, p);
      s.bote = 0.15;
    });
    novos.forEach((p, i) => ligar(p, novos[(i + 1) % novos.length], 0xffe14a));
    for (const e of atingidos) {
      horda.prender(e, n.trava);
      cena.danificar(e, n.dano * atributos.dano, 'legiao', e.x, e.y, 0);
    }
    this.provar(atingidos.size);
    tocar('legiao');
  }

  desenhar(tempo) {
    for (let i = 0; i < this.usados; i++) {
      const s = this.soldados[i];
      const flutua = Math.round(Math.sin(tempo * 5 + i) * 1.5);
      const troca = this.descanso > this.dados.minimo - 0.18;
      s.sprite.setFrame(troca ? 'legiao_a' : `legiao_${Math.floor(tempo * 9 + i) % 4}`).setPosition(Math.round(s.x), Math.round(s.y - 13 + flutua)).setFlipX(this.cena.jogador.x < s.x);
    }
  }

  destruir() {
    const { aliados } = this.cena;
    for (const s of this.soldados) if (s.vivo) aliados.splice(aliados.indexOf(s), 1);
    super.destruir();
  }
}
