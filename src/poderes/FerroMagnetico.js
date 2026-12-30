import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;

/** Raio + Terra: marca pares com ferro e lança um contra o outro. */
export class FerroMagnetico extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.pares = Array.from({ length: 12 }, () => ({ vivo: false, marcas: [0, 1].map(() => this.imagem('ima', 0, 21)) }));
    this.campo = this.risco(nitida);
  }

  medidor() { return Math.max(0, Math.min(1, 1 - this.espera / this.dados.recarga)); }

  avancar(dt, n, atributos) {
    this.espera -= dt;
    if (this.espera <= 0 && this.marcar(n, atributos)) this.espera = this.dados.recarga * atributos.recarga;
    for (const p of this.pares) if (p.vivo) this.atrair(p, dt, n, atributos);
  }

  /** Escolhe pares o mais afastados possível. Sozinho, o alvo recebe um ferro lançado por Asahi. */
  marcar(n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    const livres = horda.maisProximos(jogador.x, jogador.y, dados.alcance * Math.min(1.3, atributos.area), 60).filter((e) => !e.suspenso);
    if (!livres.length) return false;
    for (let i = 0; i < n.pares && livres.length; i++) {
      const p = this.pares.find((q) => !q.vivo);
      if (!p) break;
      const a = livres.splice(Math.floor(Math.random() * livres.length), 1)[0];
      let melhor = -1;
      let maior = dados.minimo;
      livres.forEach((e, k) => { const d = Math.hypot(e.x - a.x, e.y - a.y); if (d > maior && d < dados.maximo) { maior = d; melhor = k; } });
      const b = melhor >= 0 ? livres.splice(melhor, 1)[0] : null;
      const de = b ?? jogador;
      Object.assign(p, { vivo: true, a, b, sa: a.serie, sb: b?.serie, t: 0, voa: false, xa: a.x, ya: a.y, xb: de.x, yb: de.y, dist: Math.hypot(de.x - a.x, de.y - a.y) });
    }
    tocar('ferroMarca');
    return true;
  }

  valido(e, serie) { return Boolean(e?.vivo) && e.serie === serie; }

  atrair(p, dt, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    p.t += dt;
    const a = this.valido(p.a, p.sa);
    const b = this.valido(p.b, p.sb);
    if (!p.voa) {
      if (!a) { this.largar(p); return; }
      if (p.t < dados.marca) return;
      p.voa = true;
      p.t = 0;
      Object.assign(p, { xa: p.a.x, ya: p.a.y });
      if (b) Object.assign(p, { xb: p.b.x, yb: p.b.y }); else Object.assign(p, { xb: cena.jogador.x, yb: cena.jogador.y });
      p.soltos = [a && horda.suspender(p.a) ? p.a : null, b && horda.suspender(p.b) ? p.b : null];
      // Quem não sai do lugar, como um chefe, recebe o outro inteiro.
      const fixo = p.a.tipo.chefe || !b ? 0 : p.b.tipo.chefe ? 1 : 0.5;
      p.mx = p.xa + (p.xb - p.xa) * fixo;
      p.my = p.ya + (p.yb - p.ya) * fixo;
      p.dist = Math.hypot(p.xb - p.xa, p.yb - p.ya);
      return;
    }
    const f = Math.min(1, p.t / dados.voo) ** 2;
    const [ea, eb] = p.soltos;
    if (ea && a) { ea.x = p.xa + (p.mx - p.xa) * f; ea.y = p.ya + (p.my - p.ya) * f; }
    if (eb && b) { eb.x = p.xb + (p.mx - p.xb) * f; eb.y = p.yb + (p.my - p.yb) * f; }
    if (f < 1) return;
    this.largar(p);
    const dano = n.dano * (1 + p.dist * dados.porPixel) * atributos.dano;
    efeitos.anim('batida_ferro', 6, p.mx, p.my, { duracao: 0.36, camada: nitida, escala: atributos.area });
    tocar('ferro', { x: p.x, y: p.y });
    let bateu = 0;
    horda.noCirculo(p.mx, p.my, dados.raioBatida * atributos.area, (e) => {
      bateu++;
      horda.prender(e, n.trava);
      cena.danificar(e, e === p.a || e === p.b ? dano : dano * 0.6, 'ferro', p.mx, p.my, 60);
    });
    this.provar(bateu);
  }

  largar(p) {
    for (const [e, s] of [[p.soltos?.[0], p.sa], [p.soltos?.[1], p.sb]]) if (e && e.serie === s) this.cena.horda.soltar(e);
    p.vivo = false;
    p.soltos = null;
    for (const m of p.marcas) m.setVisible(false);
  }

  desenhar(tempo) {
    const g = this.campo.clear().setVisible(true);
    for (const p of this.pares) {
      if (!p.vivo) continue;
      [[p.a, p.sa], [p.b, p.sb]].forEach(([e, s], i) => {
        const vale = this.valido(e, s);
        p.marcas[i].setVisible(vale);
        if (vale) p.marcas[i].setFrame(Math.floor(tempo * 10) % 2).setPosition(Math.round(e.x), Math.round(e.y - e.sobe - e.raio - 14));
      });
      this.tracarCampo(g, p, tempo);
    }
  }

  /** As linhas do ímã: saem de um polo vermelho e chegam num azul, e correm enquanto os dois se atraem. */
  tracarCampo(g, p, tempo) {
    const [a, b] = [this.valido(p.a, p.sa) ? p.a : null, this.valido(p.b, p.sb) ? p.b : null];
    if (!a) return;
    const [bx, by] = b ? [b.x, b.y] : [p.xb, p.yb];
    const d = Math.hypot(bx - a.x, by - a.y);
    if (d < 8) return;
    const [nx, ny] = [-(by - a.y) / d, (bx - a.x) / d];
    const passos = Math.max(6, Math.round(d / 6));
    for (const lado of [-1, 0, 1]) for (let i = 0; i < passos; i++) {
      if ((i + Math.floor(tempo * 22)) % 3 === 0) continue;
      const f = i / passos;
      const abre = Math.sin(f * Math.PI) * Math.min(26, d * 0.3) * lado;
      g.fillStyle(lado ? (f < 0.5 ? 0xff5a4a : 0x6a9aff) : 0xffffff, 1).fillRect(Math.round(a.x + (bx - a.x) * f + nx * abre) - 1, Math.round(a.y - 4 + (by - a.y) * f + ny * abre) - 1, 3, lado ? 3 : 2);
    }
  }

  destruir() {
    for (const p of this.pares) if (p.vivo) this.largar(p);
    super.destruir();
  }
}
