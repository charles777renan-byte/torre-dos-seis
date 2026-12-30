import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;
const TAU = Math.PI * 2;

/** Rosa de Rubi desperta: as pétalas dançam em oito à sua volta. Fartas de cortes, cada uma escolhe um inimigo, crava e congela. */
export class ValsaDeRubi extends forma(Poder, 'rosa') {
  constructor(cena, dados) {
    super(cena, dados);
    this.salao = this.imagem('valsa_chao', 0, 3.6);
    this.petalas = Array.from({ length: this.forma.petalas }, (_, i) => ({ sprite: this.imagem('petala_rubi', 0, nitida), i, x: 0, y: 0, a: 0 }));
    Object.assign(this, { fase: 'danca', t: 0, passo: 0, cortes: 0, som: 0, entra: 0, vira: 0 });
  }

  medidor() { return this.fase === 'danca' ? Math.min(1, this.cortes / this.forma.cortes) : 1; }

  /** O lugar de cada pétala no oito. */
  lugar(p) {
    const { forma: f } = this;
    const { x, y } = this.cena.jogador;
    const u = this.passo + (p.i / f.petalas) * TAU;
    const [a, b] = [Math.cos(u) * f.largo * this.escala, Math.sin(u * 2) * f.alto * this.escala];
    return [x + a * Math.cos(this.vira) - b * Math.sin(this.vira), y + a * Math.sin(this.vira) + b * Math.cos(this.vira)];
  }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { horda } = cena;
    this.relogio += dt;
    this.t -= dt;
    this.som -= dt;
    this.escala = Math.min(1.35, atributos.area);
    this.vira += f.roda * dt; // o salão gira devagar: nenhum canto fica de fora
    this.passo += (f.giro * dt) / Math.max(0.5, atributos.recarga);
    if (this.marcas.size > 300) this.marcas.clear();
    if (this.fase === 'danca') {
      this.entra = Math.min(1, this.entra + dt / f.volta);
      const raio = f.raio * atributos.area;
      for (const p of this.petalas) {
        const [x, y] = this.lugar(p);
        p.a = Math.atan2(y - p.y, x - p.x);
        p.x += (x - p.x) * (this.entra < 1 ? Math.min(1, dt * 10) : 1);
        p.y += (y - p.y) * (this.entra < 1 ? Math.min(1, dt * 10) : 1);
        horda.noCirculo(p.x, p.y, raio, (e) => {
          if (e.intocavel || !this.pode(e, f.intervalo)) return;
          this.cortes += e.tipo.chefe ? 3 : 1;
          this.ferir(e, n.dano, atributos, p.x, p.y, 25);
          if (this.som <= 0) { this.som = 0.2; tocar('petalas', p); }
        });
      }
      if (horda.maisProximos(cena.jogador.x, cena.jogador.y, f.alcance, 1).length) this.cortes += f.sozinha * dt;
      if (this.cortes >= f.cortes) this.mirar();
    } else if (this.fase === 'mira') {
      for (const p of this.petalas) if (p.alvo?.vivo) p.a = Math.atan2(p.alvo.y - p.y, p.alvo.x - p.x);
      if (this.t <= 0) { this.fase = 'voa'; this.t = f.voa; for (const p of this.petalas) { p.x0 = p.x; p.y0 = p.y; } tocar('rosa'); }
    } else if (this.fase === 'voa') {
      const k = Math.min(1, 1 - this.t / f.voa);
      for (const p of this.petalas) {
        if (p.alvo?.vivo && p.alvo.serie === p.serie) { p.x2 = p.alvo.x; p.y2 = p.alvo.y; }
        p.x = p.x0 + (p.x2 - p.x0) * k;
        p.y = p.y0 + (p.y2 - p.y0) * k;
      }
      if (this.t <= 0) this.cravar(n, atributos);
    }
  }

  mirar() {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    const alvos = horda.maisProximos(jogador.x, jogador.y, f.alcance, f.petalas);
    this.cortes = 0;
    if (!alvos.length) return;
    this.petalas.forEach((p, i) => { const e = alvos[i % alvos.length]; Object.assign(p, { alvo: e, serie: e.serie, x2: e.x, y2: e.y }); });
    this.fase = 'mira';
    this.t = f.mira;
  }

  cravar(n, atributos) {
    const { cena, forma: f } = this;
    const { horda, efeitos } = cena;
    const raio = f.estouro * atributos.area;
    const pancadas = new Map();
    const onde = new Set();
    for (const p of this.petalas) {
      const casa = `${Math.round(p.x2 / 18)},${Math.round(p.y2 / 18)}`;
      if (!onde.has(casa) && onde.size < 16) efeitos.anim('rubi_crava', 6, p.x2, p.y2 - 4, { escala: raio / 28, duracao: 0.4, camada: nitida, eco: false });
      onde.add(casa);
      horda.noCirculo(p.x2, p.y2, raio, (e) => pancadas.set(e, Math.min(4, (pancadas.get(e) ?? 0) + 1)));
      p.alvo = null;
    }
    for (const [e, v] of pancadas) {
      if (e.intocavel) continue;
      horda.prender(e, n.congela, n.dano * 0.5 * atributos.dano, 'rosa');
      this.ferir(e, n.dano * f.parte * (0.6 + 0.4 * v), atributos, cena.jogador.x, cena.jogador.y, 30);
    }
    cena.curarPontos(f.cura * this.dados.cura);
    efeitos.tremer(3, 160);
    tocar('petalas');
    Object.assign(this, { fase: 'danca', entra: 0 });
  }

  desenhar(tempo) {
    if (!this.escala) return;
    const { x, y } = this.cena.jogador;
    this.salao.setVisible(true).setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(x), Math.round(y)).setRotation(this.vira).setScale(this.escala).setAlpha(this.fase === 'danca' ? 0.75 : 0.35);
    const treme = this.fase === 'mira' ? 1 : 0;
    for (const p of this.petalas) {
      const frente = this.fase === 'danca' && Math.hypot(p.x - x, p.y - y) < 24;
      p.sprite.setVisible(true).setFrame(this.fase === 'danca' ? Math.floor(tempo * 8 + p.i * 0.7) % 3 : 3).setPosition(Math.round(p.x) + (treme ? (Math.floor(tempo * 30 + p.i) % 3) - 1 : 0), Math.round(p.y)).setRotation(p.a).setAlpha(frente ? 0.45 : 1).setDepth(p.y < y ? fundo : nitida);
    }
  }
}
