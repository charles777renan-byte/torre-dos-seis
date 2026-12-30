import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { EFEITOS } from '../dados/equipamentos.js';
import { fita } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Bosque Faminto desperto: uma árvore só, com boca. As raízes buscam a comida, e farta ela atira frutos. */
export class MaeDaMata extends forma(Poder, 'bosque') {
  constructor(cena, dados) {
    super(cena, dados);
    this.chao = this.risco(9.55);
    this.arvore = this.imagem('mae_da_mata', 0, 9.7).setOrigin(0.5, 0.86);
    this.raizes = Array.from({ length: this.forma.raizes + EFEITOS.tear.vinhas }, () => ({ e: null, t: 0, x: 0, y: 0 }));
    this.frutos = Array.from({ length: 10 }, () => ({ sprite: this.imagem('fruto_mata', 0, 21), t: -1 }));
    Object.assign(this, { x: null, y: 0, nasce: 0, fica: 0, busca: 0, golpe: 0, morde: 0, fome: 0 });
  }

  medidor() { return Math.min(1, this.fome / this.forma.farta); }

  aoAbater(e) { if (this.x !== null && Math.hypot(e.x - this.x, e.y - this.y) < this.forma.alcance * 1.1) this.fome++; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    this.nasce = Math.max(0, this.nasce - dt);
    this.morde -= dt;
    this.mudar(dt);
    if (this.x === null) return;
    const alcance = f.alcance * atributos.area;
    if ((this.busca -= dt) <= 0) { this.busca = f.ritmo * atributos.recarga; this.buscar(alcance, n, atributos); }
    for (const r of this.raizes) {
      if (r.t <= 0) continue;
      r.t -= dt;
      if (!r.e?.vivo || r.e.serie !== r.serie) { r.t = Math.min(r.t, 0.12); continue; }
      [r.x, r.y] = [r.e.x, r.e.y];
      cena.horda.puxar(r.e, this.x, this.y, f.puxao, dt);
    }
    if ((this.golpe -= dt) <= 0) {
      this.golpe = f.mastiga * atributos.recarga;
      let comeu = false;
      cena.horda.noCirculo(this.x, this.y, f.boca * atributos.area, (e) => { comeu = true; cena.horda.prender(e, this.dados.trava); this.ferir(e, n.dano * f.mordida, atributos, this.x, this.y); });
      if (comeu) { this.morde = 0.22; tocar('bosqueMorde', this); }
    }
    if (this.fome >= f.farta) this.frutificar();
    for (const q of this.frutos) if (q.t >= 0) this.cair(q, dt, n, atributos);
  }

  /** Mergulha e brota onde há mais gente, nunca em cima de você. */
  mudar(dt) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    if ((this.fica -= dt) > 0) return;
    const alvo = horda.maisDenso(jogador.x, jogador.y, 190, 60);
    if (!alvo) return;
    if (this.x !== null && Math.hypot(alvo.x - this.x, alvo.y - this.y) < f.alcance * 0.7 && Math.hypot(jogador.x - this.x, jogador.y - this.y) < 260) { this.fica = 0.6; return; }
    const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    const d = Math.max(f.longe, Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y));
    if (this.x !== null) cena.efeitos.pedacos.explode(10, this.x, this.y);
    Object.assign(this, { x: jogador.x + Math.cos(a) * d, y: jogador.y + Math.sin(a) * d, nasce: 0.4, fica: f.fica, busca: 0.2, golpe: 0.35 });
    for (const r of this.raizes) r.t = 0;
    cena.efeitos.pedacos.explode(14, this.x, this.y);
    cena.efeitos.tremer(2, 140);
    tocar('bosque', this);
  }

  buscar(alcance, n, atributos) {
    const { cena, forma: f } = this;
    const quantas = f.raizes + (cena.estado.equipamento.efeitos.tear ? EFEITOS.tear.vinhas : 0);
    const alvos = cena.horda.maisProximos(this.x, this.y, alcance, quantas * 2).sort((a, b) => b.vida - a.vida);
    this.raizes.forEach((r, i) => {
      const e = i < quantas ? alvos[i] : null;
      if (!e) return;
      Object.assign(r, { e, serie: e.serie, t: 0.55, x: e.x, y: e.y });
      cena.horda.tontear(e, 0.5);
      this.ferir(e, n.dano, atributos, this.x, this.y);
    });
  }

  frutificar() {
    const { cena, forma: f } = this;
    const alvos = cena.horda.maisProximos(this.x, this.y, 220, 30);
    if (!alvos.length) return;
    this.fome = 0;
    for (const q of this.frutos.slice(0, f.frutos)) {
      const a = alvos[Math.floor(Math.random() * alvos.length)];
      Object.assign(q, { t: 0, x: this.x, y: this.y - 46, x2: a.x, y2: a.y });
      q.sprite.setVisible(true);
    }
    tocar('bosque', this);
  }

  cair(q, dt, n, atributos) {
    const { cena, forma: f } = this;
    if ((q.t += dt / 0.6) < 1) return;
    q.t = -1;
    q.sprite.setVisible(false);
    const raio = f.raioFruto * atributos.area;
    cena.efeitos.anim('fruto_estoura', 6, q.x2, q.y2, { escala: raio / 40, duracao: 0.4, camada: CONTRASTE.nitida, eco: false });
    cena.horda.noCirculo(q.x2, q.y2, raio, (e) => { cena.horda.prender(e, this.dados.trava * 2); this.ferir(e, n.dano * f.parteFruto, atributos, q.x2, q.y2); });
  }

  desenhar(tempo) {
    const g = this.chao.clear().setVisible(this.x !== null);
    if (this.x === null) return;
    const [x, y] = [Math.round(this.x), Math.round(this.y)];
    for (const [i, r] of this.raizes.entries()) {
      if (r.t <= 0) continue;
      const d = Math.hypot(r.x - x, r.y - y) || 1;
      const partes = Math.max(3, Math.round(d / 6));
      const pontos = [];
      for (let k = 0; k <= partes; k++) {
        const u = k / partes;
        const lado = Math.sin(u * 9 + i * 2 + tempo * 6) * 7 * Math.sin(u * Math.PI);
        pontos.push(x + (r.x - x) * u - ((r.y - y) / d) * lado, y + (r.y - y) * u + ((r.x - x) / d) * lado);
      }
      fita(g, pontos, 6 * Math.min(1, r.t / 0.12), [[1, 0x1c2418], [0.7, 0x5a3c28], [0.32, 0x9ad060]]);
    }
    const { jogador } = this.cena;
    const tampa = Math.abs(jogador.x - x) < 58 && jogador.y < y && jogador.y > y - 110; // você atrás da copa
    const quadro = this.nasce > 0 ? Math.min(1, Math.floor((0.4 - this.nasce) / 0.2)) : this.morde > 0 ? 4 : 2 + (Math.floor(tempo * 3) % 2);
    this.arvore.setVisible(true).setFrame(quadro).setPosition(x, y + 8).setScale(1 + 0.12 * this.medidor()).setDepth(y > jogador.y ? 20.3 : 9.7).setAlpha(tampa ? 0.5 : 1);
    for (const q of this.frutos) if (q.t >= 0) q.sprite.setFrame(Math.floor(tempo * 10) % 2).setPosition(Math.round(q.x + (q.x2 - q.x) * q.t), Math.round(q.y + (q.y2 - q.y) * q.t - Math.sin(q.t * Math.PI) * 50));
  }
}
