import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { linha } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Gêiser desperto: o chão racha em duas fendas opostas, e cada jato joga a horda para o jato seguinte. */
export class FendaFervente extends forma(Poder, 'geiser') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.fendas = [];
    this.chao = this.risco(3.7);
  }

  medidor() { return this.fendas.length ? 1 : Math.max(0, Math.min(1, 1 - this.espera / this.forma.recarga)); }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    if ((this.espera -= dt) <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, 220, 55);
      if (alvo) { this.espera = f.recarga * atributos.recarga; this.rachar(alvo); }
    }
    for (const q of this.fendas) {
      this.carregar(q, dt);
      if ((q.t -= dt) > 0) continue;
      if (q.i >= q.pontos.length) { q.apaga -= dt; continue; }
      this.jorrar(q, n, atributos);
      q.t = f.pulo;
      q.i++;
    }
    if (this.fendas.some((q) => q.apaga <= 0)) this.fendas = this.fendas.filter((q) => q.apaga > 0);
  }

  rachar(alvo) {
    const { cena, forma: f } = this;
    const { jogador } = cena;
    const mira = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    const longe = Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y);
    const comeco = f.comeco + ((((longe - f.comeco) % f.passo) + f.passo) % f.passo); // assim um dos jatos sai bem embaixo do alvo
    for (const a of [mira, mira + Math.PI]) {
      const pontos = Array.from({ length: f.jatos }, (_, i) => {
        if (alvo.tipo.chefe) return { x: alvo.x + Math.cos(i * 2.4 + a) * 16, y: alvo.y + Math.sin(i * 2.4 + a) * 12 }; // contra um chefe, a fenda se enrola embaixo dele
        const d = comeco + i * f.passo;
        const torto = Math.sin(i * 2.3 + a) * 9;
        return { x: jogador.x + Math.cos(a) * d - Math.sin(a) * torto, y: jogador.y + Math.sin(a) * d + Math.cos(a) * torto };
      });
      this.fendas.push({ a, pontos, i: 0, t: f.aviso, no: [], apaga: 0.5 });
    }
    cena.efeitos.tremer(2, 160);
    tocar('terraQuebra');
  }

  /** Quem está no ar vai de um jato ao outro no tempo exato de a água subir de novo. */
  carregar(q, dt) {
    for (let i = q.no.length - 1; i >= 0; i--) {
      const v = q.no[i];
      const { e } = v;
      if (!e.vivo || e.serie !== v.serie) { q.no.splice(i, 1); continue; }
      v.t = Math.min(1, v.t + dt / this.forma.pulo);
      e.x = v.x + (v.x2 - v.x) * v.t;
      e.y = v.y + (v.y2 - v.y) * v.t;
      e.altura = Math.sin(v.t * Math.PI) * v.alto;
    }
  }

  jorrar(q, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos } = cena;
    const p = q.pontos[q.i];
    const ultimo = q.i === q.pontos.length - 1;
    const escala = Math.min(1.35, atributos.area) * (ultimo ? 1.35 : 1);
    efeitos.anim('fenda_jato', 7, p.x, p.y - 66 * escala, { duracao: 0.6, camada: fundo, escala, eco: false });
    tocar('geiser', p);
    const raio = f.raio * atributos.area;
    const jaNoAr = new Set(q.no.map((v) => v.e));
    horda.noCirculo(p.x, p.y, raio, (e) => {
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      this.ferir(e, jaNoAr.has(e) ? n.queda * f.parteDoAr : n.dano, atributos, p.x, p.y, 0);
      if (!ultimo && e.vivo && !jaNoAr.has(e) && q.no.length < f.carrega && horda.suspender(e)) q.no.push({ e, serie: e.serie });
    });
    if (ultimo) { this.desabar(q, p, n, atributos); return; }
    const alem = q.pontos[q.i + 1];
    for (const v of q.no) {
      const s = Math.random() * 6.28;
      const r = Math.random() * raio * 0.7;
      Object.assign(v, { t: 0, x: v.e.x, y: v.e.y, x2: alem.x + Math.cos(s) * r, y2: alem.y + Math.sin(s) * r, alto: dados.altura * (0.8 + Math.random() * 0.6) });
    }
  }

  /** No último jato todos caem juntos: quanto mais gente vinha no ar, mais forte a queda. */
  desabar(q, p, n, atributos) {
    const { cena, forma: f } = this;
    const { horda, efeitos } = cena;
    const forca = 1 + f.porCaido * q.no.length;
    for (const v of q.no) if (v.e.vivo && v.e.serie === v.serie) horda.soltar(v.e);
    q.no.length = 0;
    const raio = f.raioFim * atributos.area;
    efeitos.anim('fenda_fim', 7, p.x, p.y, { escala: raio / 78, duracao: 0.55, camada: nitida, eco: false });
    efeitos.tremer(3, 200);
    horda.noCirculo(p.x, p.y, raio, (e) => { horda.tontear(e, 0.8); this.ferir(e, n.queda * f.fim * forca, atributos, p.x - Math.cos(q.a) * 60, p.y - Math.sin(q.a) * 60, 120); });
  }

  desenhar(tempo) {
    const g = this.chao.clear().setVisible(this.fendas.length > 0);
    for (const q of this.fendas) {
      const some = Math.min(1, q.apaga / 0.5);
      const pontos = [];
      const ate = q.i === 0 ? Math.ceil((1 - Math.max(0, q.t) / this.forma.aviso) * q.pontos.length) : q.pontos.length;
      for (let i = 0; i < ate; i++) {
        const p = q.pontos[i];
        const l = i % 2 ? 6 : -6;
        pontos.push(p.x - Math.cos(q.a) * 17 - Math.sin(q.a) * l, p.y - Math.sin(q.a) * 17 + Math.cos(q.a) * l, p.x, p.y);
      }
      if (pontos.length < 4) continue;
      linha(g, pontos, 15 * some, 0x1c1420);
      linha(g, pontos, 9 * some, 0xc8501c);
      linha(g, pontos, 4 * some, Math.floor(tempo * 10) % 2 ? 0xffe08a : 0xc8fffa);
      for (const [i, p] of q.pontos.slice(0, ate).entries()) if (i >= q.i) g.fillStyle(0xc8fffa, 1).fillCircle(p.x + Math.sin(tempo * 13 + i) * 5, p.y - ((tempo * 40 + i * 7) % 16), 2);
    }
  }

  destruir() {
    for (const q of this.fendas) for (const v of q.no) if (v.e.serie === v.serie) this.cena.horda.soltar(v.e);
    super.destruir();
  }
}
