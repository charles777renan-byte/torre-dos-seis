import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Monção desperta: a nuvem vira três, cada uma atrás de um grupo. Quando se juntam, desaba uma tromba d'água. */
export class CeuFechado extends forma(Poder, 'moncao') {
  constructor(cena, dados) {
    super(cena, dados);
    this.chuva = this.risco(nitida);
    this.nuvens = [0, 1, 2].map((i) => ({ i, sprite: this.imagem('nuvem_breu', 0, 16.9).setAlpha(0.95), chao: this.imagem('moncao_chao', 0, 3.6), x: null, y: 0, busca: i * 0.2, divida: 0, alvo: null, embaixo: 0 }));
    this.gotas = Array.from({ length: 30 }, () => ({ sprite: this.imagem('gota', 0, nitida).setScale(1.9), t: 0 }));
    Object.assign(this, { falta: this.forma.cada, juntando: null, som: 0, raio: 60 });
  }

  get x() { return this.nuvens?.[0].x ?? null; } // a marca da fusão pergunta onde está a nuvem
  get y() { return this.nuvens?.[0].y ?? 0; }

  medidor() { return this.juntando ? 1 : Math.min(1, 1 - this.falta / this.forma.cada); }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.raio = n.raio * f.tamanho * atributos.area;
    if (this.juntando) {
      const j = this.juntando;
      if (j.e.vivo && j.e.serie === j.serie) { j.x = j.e.x; j.y = j.e.y; }
      j.t -= dt;
      if (j.t <= 0 || this.nuvens.every((v) => Math.hypot(v.x - j.x, v.y - j.y) < 16)) this.desabar(j, n, atributos);
    } else if ((this.falta -= dt / atributos.recarga) <= 0) {
      const e = horda.maisDenso(jogador.x, jogador.y, 220, 70);
      if (e) { this.juntando = { e, serie: e.serie, x: e.x, y: e.y, t: 1 }; tocar('trovao'); }
    }
    for (const v of this.nuvens) this.chover(v, dt, n, atributos);
    for (const g of this.gotas) if (g.t > 0 && (g.t -= dt) <= 0) this.pingar(g, n, atributos);
  }

  chover(v, dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    if (v.x === null) { v.x = jogador.x + (v.i - 1) * 70; v.y = jogador.y - 20; v.sprite.setVisible(true); v.chao.setVisible(true); }
    if (!this.juntando && ((v.busca -= dt) <= 0 || !v.alvo?.vivo)) { v.busca = 0.7; v.alvo = this.grupoLivre(v, jogador, horda); }
    const a = this.juntando ?? v.alvo ?? { x: jogador.x + (v.i - 1) * 70, y: jogador.y };
    const [dx, dy] = [a.x - v.x, a.y - v.y];
    const d = Math.hypot(dx, dy);
    const passo = Math.min(d, (this.juntando || d > 260 ? f.corre : f.velocidade) * dt);
    if (d > 1) { v.x += (dx / d) * passo; v.y += (dy / d) * passo; }
    v.divida += (n.gotas * f.gotas * dt) / atributos.recarga;
    if (v.divida < 1) return;
    const embaixo = [];
    horda.noCirculo(v.x, v.y, this.raio, (e) => embaixo.push(e));
    v.embaixo = embaixo.length;
    for (; v.divida >= 1; v.divida--) {
      const e = embaixo[Math.floor(Math.random() * embaixo.length)];
      const g = this.gotas.find((q) => q.t <= 0);
      if (!e?.vivo || !g) continue;
      Object.assign(g, { t: 0.14, x: e.x, y: e.y });
      g.sprite.setVisible(true);
    }
  }

  /** Cada nuvem prefere quem as outras duas não estão molhando. */
  grupoLivre(v, jogador, horda) {
    const outras = this.nuvens.filter((o) => o !== v && o.alvo?.vivo);
    const perto = horda.maisProximos(jogador.x, jogador.y, 230, 60);
    const livres = perto.filter((e) => outras.every((o) => Math.hypot(o.alvo.x - e.x, o.alvo.y - e.y) > this.raio * 1.3));
    if (!livres.length) return horda.maisDenso(jogador.x, jogador.y, 230, 50);
    let melhor = null;
    let maior = -1;
    for (let k = 0; k < livres.length; k += Math.max(1, Math.floor(livres.length / 8))) {
      let c = 0;
      horda.noCirculo(livres[k].x, livres[k].y, 50, () => { c++; });
      if (c > maior) { maior = c; melhor = livres[k]; }
    }
    return melhor;
  }

  pingar(g, n, atributos) {
    const { cena, dados } = this;
    g.sprite.setVisible(false);
    cena.efeitos.anim('coroa_agua', 5, g.x, g.y, { duracao: 0.28, camada: nitida, eco: false });
    cena.horda.noCirculo(g.x, g.y, dados.respingo * atributos.area, (e) => { cena.horda.molhar(e, dados.tempoMolhado, dados.molha / 100); this.ferir(e, n.dano, atributos, g.x, g.y, 0); });
    if ((this.som -= 1) <= 0) { this.som = 10; tocar('moncao', g); }
  }

  desabar(j, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos } = cena;
    this.juntando = null;
    this.falta = f.cada;
    const raio = f.raioTromba * atributos.area;
    efeitos.anim('tromba', 8, j.x, j.y - 84 * (raio / 84), { escala: raio / 84, duracao: 0.75, camada: CONTRASTE.fundo, eco: false });
    efeitos.anim('tromba_chao', 7, j.x, j.y, { escala: raio / 84, duracao: 0.6, camada: nitida, eco: false });
    efeitos.tremer(4, 260);
    tocar('mareRubra', j);
    let quantos = 0;
    horda.noCirculo(j.x, j.y, raio, () => { quantos++; });
    const dano = n.dano * f.tromba * (1 + f.porMolhado * Math.min(30, quantos));
    horda.noCirculo(j.x, j.y, raio, (e) => { horda.molhar(e, dados.tempoMolhado * 2, dados.molha / 100); horda.tontear(e, 1); this.ferir(e, dano, atributos, j.x, j.y, 0); });
    // E cada nuvem sai para o seu lado.
    for (const v of this.nuvens) { v.alvo = null; v.busca = 0; }
  }

  desenhar(tempo) {
    const g = this.chuva.clear().setVisible(true);
    for (const v of this.nuvens) {
      if (v.x === null) continue;
      const [x, y] = [Math.round(v.x), Math.round(v.y)];
      v.sprite.setFrame(Math.floor(tempo * 5 + v.i * 1.3) % 4).setPosition(x, y - 82 + Math.round(Math.sin(tempo * 1.7 + v.i * 2) * 3)).setScale(this.raio / 64).setFlipX(v.i === 1);
      v.chao.setFrame(Math.floor(tempo * 10 + v.i) % 4).setPosition(x, y).setScale(this.raio / 58);
      for (let i = 0; i < 26; i++) {
        const conta = tempo * 3 + i * 0.137 + v.i * 0.31;
        const cai = conta % 1;
        const a = i * 2.39996 + Math.floor(conta) * 1.7;
        const r = Math.sqrt(((i * 7 + Math.floor(conta) * 5) % 26) / 26) * this.raio;
        const [px, py] = [x + Math.cos(a) * r, y + Math.sin(a) * r];
        const falta = (1 - cai) * 88;
        g.fillStyle(i % 3 ? 0x8fb8f0 : 0xe8f4ff, 1);
        for (let k = 0; k < 4; k++) if (falta + k * 5 < 90) g.fillRect(Math.round(px + (falta + k * 5) * 0.3), Math.round(py - falta - k * 5), i % 3 ? 1 : 2, 5);
      }
    }
    for (const q of this.gotas) if (q.t > 0) q.sprite.setPosition(Math.round(q.x + q.t * 30), Math.round(q.y - q.t * 480));
  }
}
