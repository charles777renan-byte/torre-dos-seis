import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;
const BRACO = 0.52; // segundos de um tentáculo na tela

/** Sombra + Água: tentáculos agarram e afundam de vez quem está quase sem vida. */
export class Abismo extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.pocas = [0, 1, 2].map(() => ({ sprite: this.imagem('poca_escura', 0, 3.7), olho: this.imagem('olho_abissal', 0, 3.8), t: 0, x: 0, y: 0 }));
    this.tentaculos = Array.from({ length: 24 }, () => ({ sprite: this.imagem('tentaculo_abissal', 0, nitida), t: 0 }));
    this.nivel = dados.niveis[0];
  }

  medidor() { return this.pocas.filter((p) => p.t > 0).length / this.nivel.pocas; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    this.espera -= dt;
    const vaga = this.pocas.slice(0, n.pocas).find((p) => p.t <= 0);
    if (this.espera <= 0 && vaga) {
      // Cada poça procura gente longe das outras.
      const lugar = [horda.maisDenso(jogador.x, jogador.y, dados.alcance), ...horda.maisProximos(jogador.x, jogador.y, dados.alcance, 12).reverse()]
        .find((e) => e && this.pocas.every((p) => p.t <= 0 || Math.hypot(p.x - e.x, p.y - e.y) > dados.raio * 1.6));
      if (lugar) {
        this.espera = dados.recarga * atributos.recarga;
        Object.assign(vaga, { x: lugar.x, y: lugar.y, t: dados.dura, golpe: 0.25, nasce: 0.25, idade: 0 });
        vaga.sprite.setVisible(true);
        vaga.olho.setVisible(true);
        tocar('abismo', { x: lugar.x, y: lugar.y });
      }
    }
    for (const p of this.pocas) if (p.t > 0) this.agarrar(p, dt, n, atributos);
    for (const t of this.tentaculos) if (t.t > 0 && (t.t -= dt) <= 0) t.sprite.setVisible(false);
  }

  agarrar(p, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    const raio = dados.raio * atributos.area;
    p.t -= dt;
    p.idade += dt;
    p.nasce = Math.max(0, p.nasce - dt);
    if (p.t <= 0) { p.sprite.setVisible(false); p.olho.setVisible(false); return; }
    horda.noCirculo(p.x, p.y, raio * 1.3, (e) => horda.puxar(e, p.x, p.y, dados.puxao, dt));
    if ((p.golpe -= dt) > 0) return;
    p.golpe = dados.ritmo * atributos.recarga;
    const dentro = [];
    horda.noCirculo(p.x, p.y, raio, (e) => { horda.molhar(e, dados.tempoMolhado, dados.molha / 100); dentro.push(e); });
    // Primeiro os mais fracos: são eles que o abismo leva.
    dentro.sort((a, b) => a.vida / a.vidaMax - b.vida / b.vidaMax);
    for (const e of dentro.slice(0, dados.tentaculos)) {
      const t = this.tentaculos.find((q) => q.t <= 0);
      if (t) {
        const vira = Math.random() < 0.5;
        Object.assign(t, { t: BRACO, x: e.x, y: e.y });
        t.sprite.setVisible(true).setFlipX(vira).setOrigin(vira ? 0.62 : 0.38, 0.93).setScale(0.62 + ((e.serie ?? 0) % 3) * 0.1); // o pé não fica no meio do desenho
      }
      const afunda = !e.tipo.chefe && !e.escudo && e.vida / e.vidaMax * 100 < n.afunda;
      horda.prender(e, dados.trava);
      cena.danificar(e, afunda ? e.vida * 2 + 1 : n.dano * atributos.dano, 'abismo', p.x, p.y, 0);
      if (e.vivo) continue;
      if (afunda) this.provar(1);
      p.t = Math.min(dados.dura, p.t + dados.porAfogado);
      cena.efeitos.anim('respingo', 5, e.x, e.y, { duracao: 0.25, camada: 12 });
    }
    if (dentro.length) tocar('abismoPega', { x: p.x, y: p.y });
  }

  desenhar(tempo) {
    for (const p of this.pocas) {
      if (p.t <= 0) continue;
      const f = Math.min(1, (0.25 - p.nasce) / 0.25, p.t / 0.3);
      p.sprite.setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(p.x), Math.round(p.y)).setScale((this.dados.raio / 42) * (this.areaMinha ?? this.cena.atuais.area) * f);
      // Abre, olha para os lados e fecha antes de a poça secar.
      const olha = p.t < 0.3 ? Math.floor(p.t * 10) : p.idade < 0.6 ? Math.floor((p.idade - 0.25) * 9) : 3 + (Math.floor(tempo * 1.4 + p.x) % 3 + 3) % 3;
      p.olho.setFrame(Math.max(0, Math.min(5, olha))).setPosition(Math.round(p.x), Math.round(p.y)).setScale(this.areaMinha ?? this.cena.atuais.area);
    }
    for (const t of this.tentaculos) if (t.t > 0) t.sprite.setFrame(Math.min(6, Math.floor((1 - t.t / BRACO) * 7))).setPosition(Math.round(t.x), Math.round(t.y + 8));
  }
}
