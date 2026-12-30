import { PiraNegra } from '../poderes/PiraNegra.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Fogo-Fátuo desperto: um crânio enorme caça a horda e a acende com o sopro. Farto de almas, gargalha e todos os acesos explodem. */
export class CaveiraErrante extends forma(PiraNegra, 'pira') {
  constructor(cena, dados) {
    super(cena, dados);
    this.bafo = this.imagem('bafo_fatuo', 0, fundo).setOrigin(0, 0.5);
    this.cranio = this.imagem('caveira_fatua', 0, 16.6);
    Object.assign(this, { x: null, y: 0, a: 0, almas: 0, tique: 0, busca: 0, alvo: null, ri: 0, sopra: false });
  }

  medidor() { return Math.min(1, this.almas / this.forma.almas); }

  aoAbater(e) {
    super.aoAbater(e);
    if (e.pira && !this.explodindo) this.almas++;
  }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.limite = n.limite;
    if (this.x === null) { this.x = jogador.x; this.y = jogador.y - 50; }
    this.ri -= dt;
    this.voar(dt);
    const alcance = f.sopro * atributos.area;
    this.sopra = this.ri <= 0 && Boolean(this.alvo?.vivo) && Math.hypot(this.alvo.x - this.x, this.alvo.y - this.y) < alcance + 20;
    if ((this.tique -= dt) <= 0) {
      this.tique = f.ritmo * atributos.recarga;
      if (this.sopra) {
        horda.noLeque(this.x, this.y, alcance, this.a, f.abre, (e) => {
          this.acender(e);
          if (e.tipo.chefe) this.almas += f.doChefe;
          this.ferir(e, n.dano * f.parteSopro, atributos, this.x, this.y, 20);
        });
        if ((this.canto = (this.canto ?? 0) + 1) % 4 === 1) tocar('pira', this);
      }
    }
    for (let i = this.acesos.length - 1; i >= 0; i--) {
      const a = this.acesos[i];
      if (a.e.vivo && (a.t -= dt) <= 0) {
        a.t += dados.ritmo;
        this.ferir(a.e, n.dano * dados.ritmo * (a.e.tipo.chefe ? dados.danoNoChefe : 1), atributos, a.e.x, a.e.y, 0);
      }
      if (!a.e.vivo) { this.acesos[i] = this.acesos[this.acesos.length - 1]; this.acesos.pop(); }
    }
    this.saltar(n, atributos);
    if (this.almas >= f.almas && this.acesos.length) this.gargalhar(n, atributos);
  }

  /** Fica a um sopro de distância do grupo, sempre de frente para ele. */
  voar(dt) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo) { this.busca = 0.6; this.alvo = horda.maisDenso(jogador.x, jogador.y, 210, 50); }
    const a = this.alvo ?? { x: jogador.x, y: jogador.y - 50 };
    const [dx, dy] = [a.x - this.x, a.y - this.y];
    const d = Math.hypot(dx, dy) || 1;
    const longe = Math.hypot(jogador.x - this.x, jogador.y - this.y) > 240;
    const passo = Math.max(-1, Math.min(1, (d - (this.alvo ? f.perto : 4)) / 20)) * f.velocidade * (longe ? 3 : 1) * dt;
    this.x += (dx / d) * passo;
    this.y += (dy / d) * passo;
    if (!this.alvo) return;
    const erro = Math.atan2(Math.sin(Math.atan2(dy, dx) - this.a), Math.cos(Math.atan2(dy, dx) - this.a));
    this.a += Math.max(-5 * dt, Math.min(5 * dt, erro));
  }

  gargalhar(n, atributos) {
    const { cena, forma: f } = this;
    const { horda, efeitos } = cena;
    this.almas = 0;
    this.ri = 0.7;
    const raio = f.raioEstouro * atributos.area;
    const feridos = new Map();
    this.acesos.forEach(({ e }, i) => {
      if (!e.vivo) return;
      if (i < 16) efeitos.anim('fatuo_estoura', 6, e.x, e.y - 6, { escala: raio / 40, duracao: 0.4, camada: nitida, eco: false });
      horda.noCirculo(e.x, e.y, raio, (q) => feridos.set(q, Math.min(2, (feridos.get(q) ?? 0) + 1)));
    });
    this.explodindo = true;
    for (const [e, v] of feridos) this.ferir(e, n.dano * f.estouro * (1 + v) * 0.5, atributos, this.x, this.y, 40);
    this.explodindo = false;
    efeitos.tremer(4, 260);
    tocar('sombraPassa', this);
    tocar('vazio', this);
  }

  desenhar(tempo) {
    super.desenhar(tempo);
    if (this.x === null) return;
    const [x, y] = [Math.round(this.x), Math.round(this.y + Math.sin(tempo * 2.4) * 3)];
    const ri = this.ri > 0;
    const vira = Math.cos(this.a) < 0;
    this.cranio.setVisible(true).setFrame(ri ? 2 + (Math.floor(tempo * 12) % 2) : this.sopra ? 2 : Math.floor(tempo * 8) % 2).setPosition(x, y - 10).setFlipX(vira).setScale(ri ? 1.25 : 1)
      .setAlpha(Math.hypot(x - this.cena.jogador.x, y - this.cena.jogador.y) < 50 ? 0.6 : 1);
    this.bafo.setVisible(this.sopra);
    if (this.sopra) this.bafo.setFrame(Math.floor(tempo * 14) % 4).setPosition(x + (vira ? -8 : 8), y + 8).setRotation(this.a).setFlipY(vira).setScale((this.forma.sopro * (this.areaMinha ?? this.cena.atuais.area ?? 1)) / 118);
  }
}
