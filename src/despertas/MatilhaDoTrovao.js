import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { lembrar, linha } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Passo do Trovão desperto: três lobos de raio atravessam a horda em bote após bote. Juntos, uivam e o céu cai. */
export class MatilhaDoTrovao extends forma(Poder, 'passoTrovao') {
  constructor(cena, dados) {
    super(cena, dados);
    this.riscos = this.risco(fundo);
    this.lobos = Array.from({ length: this.forma.lobos }, (_, i) => ({ sprite: this.imagem('lobo_raio', 0, nitida).setOrigin(0.5, 0.8), i, x: null, y: 0, a: 0, resta: 0, rastro: [], marcas: new Map() }));
    Object.assign(this, { falta: this.forma.cada, uiva: 0, cai: 0, som: 0 });
  }

  velocidade() { return this.forma.ajuda; }

  medidor() { return Math.max(0, Math.min(1, 1 - this.falta / this.forma.cada)); }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    this.som -= dt;
    for (const l of this.lobos) if (l.x === null) Object.assign(l, { x: jogador.x + (l.i - 1) * 26, y: jogador.y + 12 });
    if (this.uiva > 0) {
      this.uiva -= dt;
      if ((this.cai -= dt) <= 0 && this.uiva > 0.04) { this.cai = f.uivo / f.raios; for (const l of this.lobos) this.chamar(l, n, atributos); }
      return;
    }
    if ((this.falta -= dt / atributos.recarga) <= 0 && horda.maisProximos(jogador.x, jogador.y, 200, 1).length) {
      Object.assign(this, { falta: f.cada, uiva: f.uivo, cai: 0.12 });
      tocar('uivo');
      return;
    }
    const veloz = f.velocidade * (jogador.parada ? 1 : f.correndo);
    for (const l of this.lobos) this.correr(l, veloz, dt, n, atributos);
  }

  correr(l, veloz, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    if (l.resta <= 0) {
      const perto = horda.maisProximos(jogador.x, jogador.y, f.longe, 36);
      const e = perto.length ? perto[Math.floor(Math.random() * perto.length)] : null;
      const b = this.relogio * 2 + (l.i / f.lobos) * Math.PI * 2;
      const [x, y] = e ? [e.x, e.y] : [jogador.x + Math.cos(b) * 46, jogador.y + Math.sin(b) * 34];
      l.a = Math.atan2(y - l.y, x - l.x);
      l.resta = Math.hypot(x - l.x, y - l.y) + (e ? f.passa : 0);
    }
    const passo = Math.min(l.resta, veloz * (Math.hypot(jogador.x - l.x, jogador.y - l.y) > 260 ? 2.5 : 1) * dt);
    l.x += Math.cos(l.a) * passo;
    l.y += Math.sin(l.a) * passo;
    l.resta -= Math.max(passo, 0.5);
    if (l.marcas.size > 200) l.marcas.clear();
    let mordeu = false;
    horda.noCirculo(l.x, l.y, f.raio * atributos.area, (e) => {
      if ((l.marcas.get(e.serie) ?? 0) > this.relogio) return;
      l.marcas.set(e.serie, this.relogio + f.intervalo);
      mordeu = true;
      horda.prender(e, dados.trava * 0.7);
      this.ferir(e, n.dano, atributos, l.x, l.y, 30);
    });
    if (mordeu && this.som <= 0) { this.som = 0.18; tocar('passoTrovao', l); cena.efeitos.anim('lobo_morde', 5, l.x + Math.cos(l.a) * 14, l.y - 6, { angulo: l.a, duracao: 0.24, camada: nitida, eco: false }); }
  }

  /** Um raio do céu em alguém perto de cada lobo. */
  chamar(l, n, atributos) {
    const { cena, forma: f } = this;
    const { horda, efeitos } = cena;
    const perto = horda.maisProximos(l.x, l.y, 120, 10);
    const e = perto[Math.floor(Math.random() * perto.length)];
    if (!e) return;
    const raio = f.raioDoRaio * atributos.area;
    const { x, y } = e;
    efeitos.raio(x + 14, y - 190, x, y, 0xb8f04a, 0.2, 3, true);
    efeitos.anim('estouro_passo', 6, x, y, { escala: raio / 44, duracao: 0.34, camada: nitida, eco: false });
    horda.noCirculo(x, y, raio, (q) => this.ferir(q, n.estouro, atributos, x, y, 60));
    efeitos.tremer(2, 90);
  }

  desenhar(tempo) {
    const g = this.riscos.clear().setVisible(true);
    const uiva = this.uiva > 0;
    for (const l of this.lobos) {
      if (l.x === null) continue;
      const [x, y] = [Math.round(l.x), Math.round(l.y)];
      if (uiva) l.rastro.length = Math.max(0, l.rastro.length - 4);
      else lembrar(l.rastro, x, y - 8, 14);
      // A cauda de cada um é um raio partido.
      const p = [];
      for (let i = 0; i < l.rastro.length; i += 4) { const s = (i / 4) % 2 ? 4 : -4; p.push(l.rastro[i] - Math.sin(l.a) * s, l.rastro[i + 1] + Math.cos(l.a) * s); }
      if (p.length > 3) { linha(g, p, 5, 0x5a8a14); linha(g, p, 3, 0xc8ff4a); linha(g, p, 1, 0xffffff); }
      l.sprite.setVisible(true).setFrame(uiva ? 4 : Math.floor(tempo * 16 + l.i * 1.3) % 4).setPosition(x, y + 4).setFlipX(uiva ? l.i === 2 : Math.cos(l.a) < 0);
    }
  }
}
