import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Fogo + Água: jatos arremessam inimigos, que caem em cima dos outros. */
export class Geiser extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.jatos = []; // { x, y, t }
    this.voando = []; // { e, serie, x, y, vx, vy, t }
    this.bolhas = Array.from({ length: 6 }, () => this.imagem('bolhas', 0, 4));
  }

  medidor() { return Math.max(0, Math.min(1, 1 - this.espera / this.dados.recarga)); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if (this.espera <= 0) {
      const perto = horda.maisProximos(jogador.x, jogador.y, dados.alcance * Math.min(1.3, atributos.area), 50);
      if (perto.length) {
        this.espera = dados.recarga * atributos.recarga;
        const pontos = [];
        for (let k = 0; k < 40 && pontos.length < n.jatos && perto.length; k++) {
          const e = perto.splice(Math.floor(Math.random() * perto.length), 1)[0];
          if (pontos.every((p) => Math.hypot(p.x - e.x, p.y - e.y) > dados.espaco)) pontos.push({ x: e.x, y: e.y, chefe: Boolean(e.tipo.chefe), t: dados.aviso + pontos.length * 0.06 });
        }
        // Contra um alvo só, como um chefe, todos os jatos saem embaixo dele.
        for (let k = 1; pontos.length === k && k < n.jatos && pontos[0].chefe; k++) pontos.push({ ...pontos[0], t: dados.aviso + k * 0.16 });
        this.jatos.push(...pontos);
      }
    }
    for (let i = this.jatos.length - 1; i >= 0; i--) {
      if ((this.jatos[i].t -= dt) > 0) continue;
      this.jorrar(this.jatos.splice(i, 1)[0], n, atributos);
    }
    this.cair(dt, n, atributos);
  }

  jorrar({ x, y }, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    const subir = [];
    efeitos.anim('jato', 7, x, y - 40, { duracao: 0.5, camada: 13, escala: Math.min(1.3, atributos.area) });
    tocar('geiser', { x, y });
    horda.noCirculo(x, y, dados.raioJato * atributos.area, (e) => {
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      cena.danificar(e, n.dano * atributos.dano, 'geiser', x, y, 0);
      if (e.vivo && subir.length < dados.porJato && horda.suspender(e)) subir.push(e);
    });
    for (const e of subir) {
      const a = Math.random() * Math.PI * 2;
      const v = (14 + Math.random() * 26) / dados.voo;
      this.voando.push({ e, serie: e.serie, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, alto: dados.altura * (0.75 + Math.random() * 0.5) * (1 - e.firmeza * 0.5) });
    }
  }

  cair(dt, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    for (let i = this.voando.length - 1; i >= 0; i--) {
      const v = this.voando[i];
      const { e } = v;
      if (!e.vivo || e.serie !== v.serie) { this.voando.splice(i, 1); continue; }
      v.t += dt;
      const f = Math.min(1, v.t / dados.voo);
      e.x += v.vx * dt;
      e.y += v.vy * dt;
      e.altura = Math.sin(f * Math.PI) * v.alto;
      if (f < 1) continue;
      this.voando.splice(i, 1);
      horda.soltar(e);
      efeitos.anim('respingo', 5, e.x, e.y + 2, { duracao: 0.22, camada: 9 });
      horda.noCirculo(e.x, e.y, dados.raioQueda * atributos.area, (q) => {
        horda.tontear(q, 0.5);
        cena.danificar(q, n.queda * atributos.dano, 'geiser', e.x, e.y, 40);
      });
    }
  }

  desenhar(tempo) {
    this.bolhas.forEach((b, i) => {
      const j = this.jatos[i];
      b.setVisible(Boolean(j));
      if (j) b.setFrame(Math.floor(tempo * 14) % 3).setPosition(Math.round(j.x), Math.round(j.y));
    });
  }

  destruir() {
    for (const v of this.voando) if (v.e.serie === v.serie) this.cena.horda.soltar(v.e);
    super.destruir();
  }
}
