import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 5; // arcos na tela, um por empurrão guardado
const ATRITO = 7; // o mesmo que freia quem é empurrado, na horda

/** Nagi: o vento em volta devolve o que chega. Projéteis voltam sempre; cada inimigo jogado longe gasta um empurrão. */
export class VentoContrario extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.cargas = this.n.cargas;
    this.refaz = this.n.recarga;
    this.raio = this.n.raio;
    this.jogados = []; // na forma final, corpos que ainda voam e derrubam os outros
    this.arcos = Array.from({ length: MAXIMO }, () => this.imagem('vento_guarda', 0, 19.2));
  }

  medidor() { return Math.min(1, this.cargas / this.n.cargas); }

  aoTrocarDeAndar() { this.jogados.length = 0; }

  agir(dt, n, atributos) {
    const { cena, dados } = this;
    const { x, y } = cena.jogador;
    this.raio = n.raio * atributos.area;
    if (this.cargas < n.cargas && (this.refaz -= dt) <= 0) { this.cargas++; this.refaz = n.recarga * atributos.recarga; }
    for (const p of [...cena.projeteis.ativos]) if (!p.nosso && Math.hypot(p.x - x, p.y - y) < this.raio + 4) this.devolver(p, n, atributos);
    if (this.cargas > 0) cena.horda.noCirculo(x, y, this.raio - 8, (e) => {
      if (this.cargas <= 0 || e.intocavel || !this.pode(e, dados.porInimigo)) return;
      this.cargas--;
      this.jogar(e, n, atributos);
    });
    if (this.jogados.length) this.voar(dt);
  }

  devolver(p, n, atributos) {
    const { projeteis, efeitos } = this.cena;
    const { dados } = this;
    const dano = n.dano * dados.noProjetil * atributos.dano;
    if (this.final) for (const lado of [-1, 1]) {
      const q = projeteis.disparar(p.x, p.y, Math.atan2(p.vy, p.vx), Math.hypot(p.vx, p.vy), 0, p.causa);
      if (q) projeteis.devolver(q, dano * dados.final.parte, dados.pressa, lado * dados.final.leque);
    }
    projeteis.devolver(p, dano, dados.pressa);
    efeitos.anim('contravento', 5, p.x, p.y, { angulo: Math.atan2(p.vy, p.vx), duracao: 0.24, camada: 19.4 });
    tocar('contravento', p);
  }

  jogar(e, n, atributos) {
    const { cena, dados } = this;
    const { x, y } = cena.jogador;
    const a = Math.atan2(e.y - y, e.x - x);
    const dano = n.dano * atributos.dano;
    if (this.final && !e.tipo.chefe) this.jogados.push({ x: e.x, y: e.y, vx: Math.cos(a) * dados.empurra, vy: Math.sin(a) * dados.empurra, t: dados.final.voo, dano: dano * dados.final.parte, feridos: new Set([e.serie]) });
    cena.danificar(e, dano, 'contrario', x, y, dados.empurra);
    cena.efeitos.anim('contravento', 5, x + Math.cos(a) * this.raio * 0.8, y + Math.sin(a) * this.raio * 0.8, { angulo: a, escala: 1.3, duracao: 0.26, camada: 19.4 });
    tocar('contrario', e);
  }

  /** O corpo jogado segue o mesmo caminho, vivo ou não, e bate em quem estiver nele. */
  voar(dt) {
    const { cena, dados } = this;
    for (const j of this.jogados) {
      j.t -= dt;
      j.x += j.vx * dt;
      j.y += j.vy * dt;
      j.vx *= Math.exp(-ATRITO * dt);
      j.vy *= Math.exp(-ATRITO * dt);
      cena.horda.noCirculo(j.x, j.y, dados.final.raio, (o) => {
        if (j.feridos.has(o.serie)) return;
        j.feridos.add(o.serie);
        cena.danificar(o, j.dano, 'contrario', j.x - j.vx, j.y - j.vy, 160);
      });
    }
    this.jogados = this.jogados.filter((j) => j.t > 0);
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    this.arcos.forEach((arco, i) => {
      arco.setVisible(i < this.cargas);
      if (i >= this.cargas) return;
      const a = tempo * 3.4 + (i * Math.PI * 2) / Math.max(1, this.cargas);
      arco.setPosition(Math.round(x + Math.cos(a) * this.raio * 0.72), Math.round(y - 2 + Math.sin(a) * this.raio * 0.62)).setRotation(a).setFrame(Math.floor(tempo * 10 + i) % 4).setAlpha(this.final ? 1 : 0.8);
    });
  }
}
