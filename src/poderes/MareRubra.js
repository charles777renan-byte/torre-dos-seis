import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const MEIA_TELA = 340;

const { nitida } = CONTRASTE;

/** Água + Sangue: a maré enche com os abates e, cheia, varre a tela. */
export class MareRubra extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.cheia = 0;
    this.golpe = 0.3;
    this.nivel = dados.niveis[0];
    this.poca = this.imagem('poca_mare', 0, 3.7);
    this.onda = null;
    this.muro = Array.from({ length: 5 }, () => this.imagem('mare_rubra', 0, 15.5).setAlpha(0.92));
    this.crista = Array.from({ length: 5 }, () => this.imagem('crista_rubra', 0, nitida));
  }

  medidor() { return Math.min(1, this.cheia); }

  /** Nem a própria onda nem os jorros da Nascente a enchem: senão uma onda chamaria a outra sem parar. */
  aoAbater(e) { if (!this.varrendo && !this.cena.herancas.agindo) this.cheia += (e.elite ? this.dados.elite : 1) / this.nivel.abates; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    // Sem abates, como num duelo, ela sobe devagar.
    this.cheia += (dados.sozinha * dt) / (n.abates * atributos.recarga);
    this.raio = (dados.raioMenor + (dados.raioMaior - dados.raioMenor) * Math.min(1, this.cheia)) * atributos.area;
    if ((this.golpe -= dt) <= 0) {
      this.golpe = dados.ritmo * atributos.recarga;
      horda.noCirculo(jogador.x, jogador.y, this.raio, (e) => {
        horda.molhar(e, 1, dados.molha / 100);
        cena.danificar(e, n.poca * atributos.dano, 'mareRubra', jogador.x, jogador.y, 0);
      });
    }
    if (this.cheia >= 1 && !this.onda && horda.maisProximos(jogador.x, jogador.y, 300, 1).length) this.subir();
    if (this.onda) this.varrer(dt, n, atributos);
  }

  /** Vem do lado em que há mais inimigos. */
  subir() {
    const { jogador, horda, efeitos } = this.cena;
    let lado = 0;
    for (const e of horda.vivos) if (Math.abs(e.x - jogador.x) < 320) lado += Math.sign(e.x - jogador.x);
    this.cheia = 0;
    this.onda = { s: lado > 0 ? -1 : 1, d: -MEIA_TELA, x: jogador.x, y: jogador.y, feridos: new Set() };
    efeitos.tremer(3, 500);
    tocar('mareRubra');
  }

  varrer(dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    const o = this.onda;
    const antes = o.d;
    this.varrendo = true;
    o.d += dados.velocidade * dt;
    for (const e of horda.vivos) {
      if (!e.vivo || Math.abs(e.y - o.y) > 215 || o.feridos.has(e.serie)) continue;
      const u = (e.x - o.x) * o.s;
      if (u < antes - 24 || u > o.d) continue;
      o.feridos.add(e.serie);
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      cena.danificar(e, n.dano * atributos.dano, 'mareRubra', e.x - o.s * 20, e.y, dados.empurrao);
    }
    this.varrendo = false;
    this.provar(o.feridos.size);
    if (o.d > MEIA_TELA) this.onda = null;
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    this.poca.setVisible(this.raio > 0).setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(x), Math.round(y + 3)).setScale((this.raio ?? 0) / 42).setAlpha(0.72);
    const o = this.onda;
    this.muro.forEach((m, i) => {
      m.setVisible(Boolean(o));
      if (o) m.setFrame((Math.floor(tempo * 10) + i) % 4).setFlipX(o.s < 0).setPosition(Math.round(o.x + o.s * (o.d - 24)), Math.round(o.y - 180 + i * 90));
      const c = this.crista[i].setVisible(Boolean(o));
      if (o) c.setFrame(m.frame.name).setFlipX(o.s < 0).setPosition(m.x + o.s * 14, m.y); // a mesma linha da frente do muro
    });
  }
}
