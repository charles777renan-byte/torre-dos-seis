import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;
const TAU = Math.PI * 2;
const LANTERNA = 56; // a altura da luz na torre
const viraPara = (a, b, passo) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + Math.max(-passo, Math.min(passo, d)); };

/** Farol Solar desperto: três torres fincadas em volta de você. Cada uma varre o chão, e de tempos em tempos as três miram o mesmo inimigo. */
export class CostaEmChamas extends forma(Poder, 'farol') {
  constructor(cena, dados) {
    super(cena, dados);
    this.luzes = this.risco(fundo);
    this.torres = [0, 1, 2].map((i) => ({ sprite: this.imagem('torre_farol', 0, 10.9).setOrigin(0.5, 0.93), x: null, y: 0, a: i * 2.1, l: 0, nasce: 0 }));
    this.giro = dados.giro;
    this.espera = this.forma.cada;
    this.alvo = null; // { x, y, e, serie, t }
    this.canto = 0;
  }

  medidor() { return this.alvo ? 1 : Math.min(1, 1 - this.espera / this.forma.cada); }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    if (this.marcas.size > 300) this.marcas.clear();
    const quer = jogador.parada ? f.giroParada : f.giro;
    this.giro += Math.max(-dados.aceleracao * dt, Math.min(dados.aceleracao * dt, quer - this.giro));
    for (const [i, t] of this.torres.entries()) {
      t.nasce = Math.max(0, t.nasce - dt);
      if (t.x === null || Math.hypot(t.x - jogador.x, t.y - jogador.y) > f.solta) this.fincar(t, i);
    }
    if (this.alvo) this.mirar(dt, n, atributos);
    else if ((this.espera -= dt / atributos.recarga) <= 0) this.escolher();
    const comprimento = f.alcance * atributos.area;
    for (const t of this.torres) {
      if (t.nasce > 0) { t.l = 0; continue; }
      if (this.alvo) {
        t.a = viraPara(t.a, Math.atan2(this.alvo.y - t.y, this.alvo.x - t.x), 9 * dt);
        t.l = Math.hypot(this.alvo.x - t.x, this.alvo.y - t.y) + 20;
      } else {
        t.a += (this.giro / Math.max(0.4, atributos.recarga)) * dt;
        t.l = Math.min(comprimento, t.l + 700 * dt);
      }
      horda.naFaixa(t.x, t.y - 8, t.x + Math.cos(t.a) * t.l, t.y + Math.sin(t.a) * t.l, f.largura * atributos.area, (e) => {
        if (!this.pode(e, f.intervalo)) return;
        horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano * f.forca, 'farol');
        this.ferir(e, n.dano, atributos, jogador.x, jogador.y, 40);
      });
    }
    if ((this.canto -= this.giro * dt) <= 0) { this.canto = Math.PI; tocar('farol'); }
  }

  fincar(t, i) {
    const { jogador, efeitos } = this.cena;
    if (t.x !== null) efeitos.pedacos.explode(8, t.x, t.y);
    const a = (i / 3) * TAU - Math.PI / 2;
    Object.assign(t, { x: jogador.x + Math.cos(a) * this.forma.longe, y: jogador.y + Math.sin(a) * this.forma.longe * 0.8, nasce: 0.35, l: 0 });
    efeitos.pedacos.explode(8, t.x, t.y);
    tocar('obelisco', t);
  }

  /** O mais forte por perto; entre iguais, o do meio do grupo maior. */
  escolher() {
    const { jogador, horda } = this.cena;
    const e = horda.maisProximos(jogador.x, jogador.y, 230, 80).find((q) => q.tipo.chefe || q.elite) ?? horda.maisDenso(jogador.x, jogador.y, 210, 60);
    if (!e) return;
    this.alvo = { e, serie: e.serie, x: e.x, y: e.y, t: this.forma.mira };
    tocar('meioDia');
  }

  mirar(dt, n, atributos) {
    const { cena, forma: f, alvo: m } = this;
    if (m.e.vivo && m.e.serie === m.serie) { m.x = m.e.x; m.y = m.e.y; }
    if ((m.t -= dt) > 0) return;
    const raio = f.raio * atributos.area;
    cena.efeitos.anim('costa_fim', 7, m.x, m.y, { escala: raio / 78, duracao: 0.5, camada: nitida, eco: false });
    cena.efeitos.tremer(3, 200);
    tocar('eclipseLuz', m);
    cena.horda.noCirculo(m.x, m.y, raio, (e) => this.ferir(e, n.dano * f.fim, atributos, m.x, m.y, 60));
    this.alvo = null;
    this.espera = f.cada;
  }

  desenhar(tempo) {
    const g = this.luzes.clear().setVisible(true);
    const { jogador } = this.cena;
    for (const t of this.torres) {
      if (t.x === null) continue;
      const sobe = 1 - t.nasce / 0.35;
      t.sprite.setVisible(true).setFrame(Math.floor(tempo * 8) % 3).setPosition(Math.round(t.x), Math.round(t.y) + Math.round((1 - sobe) * 30)).setScale(1, 0.4 + 0.6 * sobe).setDepth(t.y > jogador.y ? 20.3 : 10.9);
      if (t.l < 10) continue;
      const [sx, sy] = [t.x, t.y - LANTERNA];
      const [px, py] = [t.x + Math.cos(t.a) * t.l, t.y + Math.sin(t.a) * t.l];
      const d = Math.hypot(px - sx, py - sy) || 1;
      const [nx, ny] = [-(py - sy) / d, (px - sx) / d];
      const treme = 1 + Math.sin(tempo * 30 + t.x) * 0.06;
      for (const [meia, cor] of this.alvo ? [[17, 0xff7a2c], [11, 0xffd35c], [5, 0xffffff]] : [[21, 0xe88a24], [15, 0xffc850], [6, 0xfff6c8]]) {
        const m = meia * treme;
        g.fillStyle(cor, 1).fillTriangle(sx, sy, px + nx * m, py + ny * m, px - nx * m, py - ny * m).fillEllipse(px, py, m * 2, m * 1.5);
      }
    }
  }
}
