import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;
const MEIA_TELA = 350;

/** Maré Rubra desperta: um mar à sua volta, com três tubarões caçando nele. Cheio de abates, um gigante cruza a tela saltando. */
export class MarDeTubaroes extends forma(Poder, 'mareRubra') {
  constructor(cena, dados) {
    super(cena, dados);
    this.mar = this.imagem('mar_rubro', 0, 3.7).setAlpha(0.82);
    this.tubaroes = Array.from({ length: this.forma.tubaroes }, (_, i) => ({ sprite: this.imagem('tubarao_rubro', 0, nitida), i, x: null, y: 0, salto: -1, espera: 0.4 + i * 0.3, vira: false }));
    this.gigante = this.imagem('megalodonte', 0, fundo);
    this.nivel = dados.niveis[0];
    Object.assign(this, { cheia: 0, golpe: 0.3, varrendo: false, passa: null, raio: 60 });
  }

  medidor() { return Math.max(0, Math.min(1, this.cheia)); }

  aoAbater(e) { if (!this.varrendo && !this.cena.herancas?.agindo) this.cheia += (e.elite ? this.dados.elite : 1) / this.nivel.abates; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    this.relogio += dt;
    this.cheia += (dados.sozinha * dt) / (n.abates * atributos.recarga);
    this.raio = f.raio * Math.min(1.4, atributos.area);
    if ((this.golpe -= dt) <= 0) {
      this.golpe = dados.ritmo * atributos.recarga;
      horda.noCirculo(jogador.x, jogador.y, this.raio, (e) => { horda.molhar(e, 1, dados.molha / 100); this.ferir(e, n.poca, atributos, jogador.x, jogador.y, 0); });
    }
    for (const t of this.tubaroes) this.cacar(t, dt, n, atributos);
    if (this.cheia >= 1 && !this.passa && horda.maisProximos(jogador.x, jogador.y, 300, 1).length) this.chamar();
    if (this.passa) this.cruzar(this.passa, dt, n, atributos);
  }

  cacar(t, dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    if (t.salto >= 0) {
      t.salto += dt / f.salto;
      if (t.e.vivo && t.e.serie === t.serie) { t.x2 = t.e.x; t.y2 = t.e.y; }
      const k = Math.min(1, t.salto);
      t.x = t.x1 + (t.x2 - t.x1) * k;
      t.y = t.y1 + (t.y2 - t.y1) * k;
      if (k < 1) return;
      const raio = f.raioMordida * atributos.area;
      efeitos.anim('mordida_rubra', 6, t.x, t.y - 4, { escala: raio / 34, duracao: 0.32, camada: nitida, eco: false, inverter: t.vira });
      horda.noCirculo(t.x, t.y, raio, (e) => { horda.prender(e, 0.3); this.ferir(e, n.dano * f.mordida, atributos, t.x, t.y, 0); });
      tocar('devorar', t);
      Object.assign(t, { salto: -1, espera: f.cada * atributos.recarga });
      return;
    }
    // Entre um bote e outro, só a barbatana, dando voltas no mar.
    const a = this.relogio * 1.6 + (t.i / f.tubaroes) * Math.PI * 2;
    const [x, y] = [jogador.x + Math.cos(a) * this.raio * 0.72, jogador.y + Math.sin(a) * this.raio * 0.6];
    if (t.x === null) { t.x = x; t.y = y; }
    const ox = t.x;
    t.x += (x - t.x) * Math.min(1, dt * 5);
    t.y += (y - t.y) * Math.min(1, dt * 5);
    if (Math.abs(t.x - ox) > 0.05) t.vira = t.x < ox;
    if ((t.espera -= dt) > 0) return;
    const perto = horda.maisProximos(t.x, t.y, 130, 12);
    const e = perto[Math.floor(Math.random() * perto.length)];
    if (!e) { t.espera = 0.2; return; }
    Object.assign(t, { salto: 0, e, serie: e.serie, x1: t.x, y1: t.y, x2: e.x, y2: e.y, vira: e.x < t.x });
    efeitos.anim('respingo', 5, t.x, t.y, { duracao: 0.25, camada: 12 });
  }

  /** Atravessa a tela pela linha em que há mais gente. */
  chamar() {
    const { jogador, horda, efeitos } = this.cena;
    const alvo = horda.maisDenso(jogador.x, jogador.y, 220, 70) ?? jogador;
    this.cheia = 0;
    this.passa = { s: Math.random() < 0.5 ? -1 : 1, x: jogador.x, y: alvo.y, t: 0, feridos: new Set() };
    efeitos.tremer(3, 700);
    tocar('mareRubra');
  }

  cruzar(o, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos } = cena;
    const antes = o.x + o.s * MEIA_TELA * (o.t * 2 - 1);
    o.t += dt / f.cruza;
    const cx = o.x + o.s * MEIA_TELA * (o.t * 2 - 1);
    this.varrendo = true;
    horda.naFaixa(antes, o.y, cx, o.y, f.meia * 2 * atributos.area, (e) => {
      if (o.feridos.has(e.serie)) return;
      o.feridos.add(e.serie);
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      this.ferir(e, n.dano * 1.6, atributos, cx - o.s * 20, o.y, dados.empurrao);
    });
    this.varrendo = false;
    // Cada vez que cai na água, levanta uma coroa.
    const volta = Math.floor(o.t * 3);
    if (volta !== o.volta) { o.volta = volta; efeitos.anim('mega_agua', 6, cx, o.y + 14, { escala: atributos.area, duracao: 0.42, camada: 9, eco: false }); efeitos.tremer(4, 140); }
    if (o.t >= 1) { this.passa = null; this.gigante.setVisible(false); }
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    this.mar.setVisible(true).setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(x), Math.round(y) + 4).setScale(this.raio / 105);
    for (const t of this.tubaroes) {
      if (t.x === null) continue;
      const pula = t.salto >= 0;
      const k = Math.min(1, Math.max(0, t.salto));
      t.sprite.setVisible(true).setFrame(pula ? 2 + Math.min(2, Math.floor(k * 3)) : Math.floor(tempo * 6 + t.i) % 2).setFlipX(t.vira).setRotation(pula ? (t.vira ? -1 : 1) * (k - 0.5) * 1.5 : 0)
        .setPosition(Math.round(t.x), Math.round(t.y - (pula ? Math.sin(k * Math.PI) * 26 : 0)));
    }
    const o = this.passa;
    this.gigante.setVisible(Boolean(o));
    if (!o) return;
    const f = (o.t * 3) % 1;
    this.gigante.setFrame(f < 0.4 ? 0 : 1).setFlipX(o.s < 0).setRotation(o.s * (f - 0.5) * 1.1).setPosition(Math.round(o.x + o.s * MEIA_TELA * (o.t * 2 - 1)), Math.round(o.y - Math.sin(f * Math.PI) * 44));
  }
}
