import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { lembrar } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { fundo } = CONTRASTE;
const ANEIS = 15; // as placas da cauda, da mais grossa à ponta
const PASSO = 0.37; // de uma placa à outra: a cauda dá quase a volta toda

/** Tempestade de Areia desperta: um verme nada por baixo do chão, suga o maior grupo para um ponto e sobe de boca aberta. A cauda fica em volta do herói: atordoa quem chega e apara um golpe. */
export class VermeDasDunas extends forma(Poder, 'areia') {
  constructor(cena, dados) {
    super(cena, dados);
    this.montes = Array.from({ length: 6 }, () => this.imagem('duna_monte', 0, 3.9));
    this.poco = this.imagem('duna_poco', 0, 3.8);
    this.verme = this.imagem('verme_dunas', 0, fundo).setOrigin(0.5, 0.9);
    this.cauda = Array.from({ length: ANEIS }, () => this.imagem('verme_cauda', 0, 3.7));
    this.rastro = [];
    Object.assign(this, { x: null, y: 0, fase: 'nada', t: 0, tique: 0, busca: 0, alvo: null, forca: 0.4, vira: false, volta: 0, chicote: 0, refaz: 0 });
  }

  velocidade() { return this.forma.ajuda; }

  medidor() { return this.fase === 'nada' ? this.forca : 1; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    // Correr ainda o alimenta: ele nada mais rápido atrás de quem corre.
    this.forca = Math.max(0, Math.min(1, this.forca + (jogador.parada ? -dt / dados.esvaziar : dt / dados.encher)));
    if (this.x === null) { this.x = jogador.x; this.y = jogador.y + 20; }
    this.t -= dt;
    const raio = f.raio * atributos.area;
    this.raio = raio;
    this.guardar(dt, n, atributos);
    if (this.fase === 'nada') { this.nadar(dt); return; }
    if (this.fase === 'suga') {
      horda.noCirculo(this.x, this.y, raio * 1.7, (e) => horda.puxar(e, this.x, this.y, f.suga, dt));
      if (this.t > 0) return;
      Object.assign(this, { fase: 'morde', t: f.fica, tique: f.ritmo });
      cena.efeitos.anim('duna_estoura', 6, this.x, this.y, { escala: raio / 62, duracao: 0.42, camada: 9, eco: false });
      cena.efeitos.pedacos.explode(14, this.x, this.y);
      cena.efeitos.tremer(4.5, 260);
      tocar('desaba', this);
      horda.noCirculo(this.x, this.y, raio, (e) => { horda.tontear(e, n.tonteia); this.ferir(e, n.dano * f.sobe, atributos, this.x, this.y, 0); });
      return;
    }
    if (this.fase === 'morde') {
      horda.noCirculo(this.x, this.y, raio * 1.3, (e) => horda.puxar(e, this.x, this.y, f.suga * 0.5, dt));
      if ((this.tique -= dt) <= 0) { this.tique = f.ritmo * atributos.recarga; horda.noCirculo(this.x, this.y, raio * 0.9, (e) => this.ferir(e, n.dano * f.mastiga, atributos, this.x, this.y, 0)); }
      if (this.t > 0) return;
      Object.assign(this, { fase: 'nada', t: f.descanso * atributos.recarga, alvo: null, busca: 0 });
      this.rastro.length = 0;
      tocar('areia');
    }
  }

  /** A cauda inteira apara o golpe e se desfaz na areia. Quase todo dano vem de longe, marcado no chão: só atordoar quem chega não protegia. */
  amortecer(dano) {
    if (this.refaz > 0 || !(this.cerca > 0) || dano <= 0) return dano;
    const { efeitos, jogador: { x, y } } = this.cena;
    this.refaz = this.forma.refaz;
    efeitos.anim('duna_estoura', 6, x, y + 6, { escala: this.cerca / 66, duracao: 0.4, camada: 9, eco: false });
    efeitos.pedacos.explode(12, x, y);
    tocar('escudoQuebra');
    return 0;
  }

  guardar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.volta += f.rodeia * dt;
    this.refaz = Math.max(0, this.refaz - dt);
    this.cerca = f.cauda * atributos.area;
    horda.noCirculo(jogador.x, jogador.y, this.cerca, (e) => {
      const [dx, dy] = [e.x - jogador.x, e.y - jogador.y];
      const v = (dados.giro * dt) / (Math.hypot(dx, dy) || 1);
      horda.deslocar(e, -dy * v, dx * v);
    });
    if ((this.chicote -= dt) > 0) return;
    this.chicote = f.chicote * atributos.recarga;
    horda.noCirculo(jogador.x, jogador.y, this.cerca, (e) => { horda.tontear(e, n.tonteia); this.ferir(e, n.dano * f.raspa, atributos, jogador.x, jogador.y, 0); });
  }

  nadar(dt) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo) { this.busca = 0.5; this.alvo = horda.maisDenso(jogador.x, jogador.y, 205, 60); }
    const a = this.alvo ?? { x: jogador.x - 40, y: jogador.y + 20 };
    const [dx, dy] = [a.x - this.x, a.y - this.y];
    const d = Math.hypot(dx, dy) || 1;
    const longe = Math.hypot(jogador.x - this.x, jogador.y - this.y) > 260;
    const passo = Math.min(d, (f.nada + f.correndo * this.forca) * (longe ? 3 : 1) * dt);
    this.x += (dx / d) * passo;
    this.y += (dy / d) * passo;
    if (Math.abs(dx) > 4) this.vira = dx < 0;
    if (!this.alvo || d > 12 || this.t > 0) return;
    Object.assign(this, { fase: 'suga', t: f.avisa });
    tocar('areia');
  }

  desenharCauda(tempo) {
    const { x, y } = this.cena.jogador;
    const inteiras = ANEIS * (1 - this.refaz / this.forma.refaz); // desfeita, ela volta placa por placa
    this.cauda.forEach((s, i) => {
      const a = this.volta - i * PASSO;
      const onda = Math.sin(tempo * 5 - i * 0.9);
      s.setVisible(this.cerca > 0 && i < inteiras).setFrame(i === ANEIS - 1 ? 2 : onda > 0 ? 1 : 0).setRotation(a + Math.PI / 2).setScale(1.15 - i * 0.045).setAlpha(0.95)
        .setPosition(Math.round(x + Math.cos(a) * (this.cerca * 0.9 + onda * 2)), Math.round(y + 6 + Math.sin(a) * (this.cerca * 0.9 + onda * 2)));
    });
  }

  desenhar(tempo) {
    if (this.x === null) return;
    const { forma: f } = this;
    const [x, y] = [Math.round(this.x), Math.round(this.y)];
    this.desenharCauda(tempo);
    const nada = this.fase === 'nada';
    if (nada) lembrar(this.rastro, x, y, 40);
    this.montes.forEach((m, i) => {
      const k = i * 12;
      const ha = nada && k < this.rastro.length;
      m.setVisible(ha);
      if (ha) m.setFrame((Math.floor(tempo * 10) + i) % 3).setPosition(this.rastro[k], this.rastro[k + 1]).setScale(1.25 - i * 0.14).setAlpha(1 - i * 0.13);
    });
    const escala = this.raio / 62;
    this.poco.setVisible(!nada);
    this.verme.setVisible(this.fase === 'morde');
    if (nada) return;
    this.poco.setFrame(Math.floor(tempo * 12) % 4).setPosition(x, y).setScale(escala * (this.fase === 'suga' ? 0.5 + 0.5 * (1 - this.t / f.avisa) : 1));
    if (this.fase !== 'morde') return;
    const k = 1 - this.t / f.fica;
    const quadro = k < 0.12 ? 0 : k < 0.24 ? 1 : k > 0.88 ? 0 : k > 0.76 ? 1 : 2 + (Math.floor(tempo * 9) % 2);
    this.verme.setFrame(quadro).setPosition(x, y + 12).setFlipX(this.vira).setScale(Math.min(1.35, escala)).setAlpha(Math.hypot(x - this.cena.jogador.x, y - 40 - this.cena.jogador.y) < 60 ? 0.6 : 1);
  }
}
