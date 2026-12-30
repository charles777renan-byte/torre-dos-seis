import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Abismo desperto: um kraken sobe no meio da horda. Os braços batem no chão um a um e levam quem está quase sem vida. */
export class Kraken extends forma(Poder, 'abismo') {
  constructor(cena, dados) {
    super(cena, dados);
    this.agua = this.imagem('poca_escura', 0, 3.7);
    this.bracos = Array.from({ length: 8 }, () => ({ sprite: this.imagem('kraken_braco', 0, nitida).setOrigin(0.03, 0.5), t: -1, a: 0, bateu: false, vira: false }));
    this.cabeca = this.imagem('kraken_cabeca', 0, nitida + 0.02).setOrigin(0.5, 0.8);
    this.poca = { x: cena.jogador.x, y: cena.jogador.y, t: 0 };
    this.pocas = [this.poca]; // a marca da fusão pergunta por elas
    Object.assign(this, { fase: 'fundo', t: 0.2, golpe: 0, dentro: 0, cresce: 0 });
  }

  medidor() { return this.fase === 'fora' ? Math.max(0, Math.min(1, this.poca.t / this.forma.mora)) : 0; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f, poca: p } = this;
    const { jogador, horda } = cena;
    this.cresce = Math.max(0, Math.min(1, this.cresce + (this.fase === 'fora' ? dt : -dt) / 0.25));
    this.longo = f.longo * Math.min(1.35, atributos.area);
    for (const b of this.bracos) if (b.t >= 0) this.bater(b, dt, n, atributos);
    if (this.fase === 'fundo') {
      if ((this.t -= dt) > 0) return;
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, 70);
      if (!alvo) return;
      Object.assign(p, { x: alvo.x, y: alvo.y, t: f.mora });
      Object.assign(this, { fase: 'fora', golpe: 0.3 });
      cena.efeitos.anim('kraken_sobe', 6, p.x, p.y, { duracao: 0.4, camada: 9, eco: false });
      cena.efeitos.tremer(3, 260);
      tocar('abismo', p);
      return;
    }
    p.t -= dt;
    let perto = 0;
    horda.noCirculo(p.x, p.y, f.puxaAte, (e) => { perto++; horda.puxar(e, p.x, p.y, f.puxao, dt); });
    if ((this.golpe -= dt) <= 0) {
      this.golpe = f.cada * atributos.recarga;
      const alvos = horda.maisProximos(p.x, p.y, this.longo + 12, 24);
      const b = this.bracos.find((q) => q.t < 0);
      if (alvos.length && b) {
        const e = alvos[Math.floor(Math.random() * alvos.length)];
        Object.assign(b, { t: 0, a: Math.atan2(e.y - p.y, e.x - p.x), bateu: false, vira: !b.vira });
        b.sprite.setVisible(true);
      }
    }
    // Sem comida, ou se você foi embora, ele mergulha e sobe noutro lugar.
    const longe = Math.hypot(jogador.x - p.x, jogador.y - p.y) > dados.alcance + 40;
    if (p.t <= 0 || longe || (!perto && p.t < f.mora - 0.6)) { this.fase = 'fundo'; this.t = f.mergulha * atributos.recarga; p.t = 0; }
  }

  bater(b, dt, n, atributos) {
    const { cena, dados, forma: f, poca: p } = this;
    const { horda, efeitos } = cena;
    b.t += dt;
    if (b.t >= f.bate + f.some) { b.t = -1; b.sprite.setVisible(false); return; }
    if (b.bateu || b.t < f.bate) return;
    b.bateu = true;
    const [x2, y2] = [p.x + Math.cos(b.a) * this.longo, p.y + Math.sin(b.a) * this.longo];
    const pegos = [];
    horda.naFaixa(p.x, p.y, x2, y2, f.largura * atributos.area, (e) => pegos.push(e));
    for (const e of pegos) {
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      horda.prender(e, dados.trava);
      const afunda = !e.tipo.chefe && !e.escudo && (e.vida / e.vidaMax) * 100 < n.afunda;
      if (afunda) cena.danificar(e, e.vida * 2 + 1, 'abismo', p.x, p.y, 0);
      else this.ferir(e, n.dano, atributos, p.x, p.y, 0);
      if (!e.vivo) p.t = Math.min(f.mora, p.t + dados.porAfogado * 0.5);
    }
    for (const k of [0.5, 0.92]) efeitos.anim('kraken_sobe', 6, p.x + (x2 - p.x) * k, p.y + (y2 - p.y) * k, { escala: 0.36, duracao: 0.3, camada: nitida, eco: false });
    efeitos.tremer(1.6, 70);
    if ((this.dentro = (this.dentro + 1) % 2)) tocar('abismoPega', { x: x2, y: y2 });
  }

  desenhar(tempo) {
    const { forma: f, poca: p, cresce } = this;
    const ha = cresce > 0;
    const [x, y] = [Math.round(p.x), Math.round(p.y)];
    this.agua.setVisible(ha).setFrame(Math.floor(tempo * 6) % 4).setPosition(x, y).setScale(1.7 * cresce);
    this.cabeca.setVisible(ha);
    if (ha) this.cabeca.setFrame(Math.floor(tempo * 2.2) % 7 === 0 ? 2 : Math.floor(tempo * 3) % 2).setPosition(x, y + 20 + Math.round((1 - cresce) * 30 + Math.sin(tempo * 3) * 2)).setScale(1, Math.max(0.1, cresce)).setFlipX(this.cena.jogador.x < x)
      .setAlpha(Math.hypot(x - this.cena.jogador.x, y - 18 - this.cena.jogador.y) < 46 ? 0.6 : 1);
    for (const b of this.bracos) {
      if (b.t < 0) continue;
      const quadro = b.t < f.bate ? Math.min(2, Math.floor((b.t / f.bate) * 3)) : 3 + Math.min(1, Math.floor(((b.t - f.bate) / f.some) * 2));
      b.sprite.setFrame(quadro).setPosition(x, y).setRotation(b.a).setFlipY(b.vira).setScale(this.longo / 132).setAlpha(quadro === 4 ? 0.75 : 1);
    }
  }
}
