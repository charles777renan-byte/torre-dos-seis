import { Poder } from './Poder.js';
import { distanciaAoSegmento } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

/** Gelo + Raio: a imagem elétrica finca lâminas ligadas por arcos que ferem e congelam. */
export class CercaSupercondutora extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.pilares = Array.from({ length: 6 }, () => ({ sprite: this.imagem('arte', 'pilar', 10.8).setOrigin(0.5, 0.85), x: 0, y: 0 }));
    this.usados = 0;
    this.fincados = 0;
    this.vida = 0;
    this.t = 0;
    this.faisca = 0;
    this.presos = new Set(); // quem esta cerca já pegou
  }

  medidor() { return Math.max(0, Math.min(1, 1 - this.espera / this.dados.recarga)); }

  avancar(dt, n, atributos) {
    const { jogador, horda } = this.cena;
    this.espera -= dt;
    if (this.vida <= 0 && this.espera <= 0 && horda.maisProximos(jogador.x, jogador.y, this.dados.alcance, 1).length) {
      this.escolherPontos(n, atributos);
      this.espera = this.dados.recarga * atributos.recarga;
      this.vida = n.duracao;
      this.fincados = 0;
      this.presos.clear();
      this.t = 0;
      this.anterior = { x: jogador.x, y: jogador.y };
    }
    if (this.vida <= 0) return;
    if (this.fincados < this.usados) {
      this.t -= dt;
      if (this.t <= 0) { this.t = 0.06; this.fincar(); }
      return;
    }
    this.vida -= dt;
    this.eletrificar(dt, n, atributos);
    if (this.vida <= 0) this.recolher();
  }

  /** Escolhe inimigos espaçados e ordena em volta do centro, para a cerca fechar. */
  escolherPontos(n, atributos) {
    const { jogador, horda } = this.cena;
    const alcance = this.dados.alcance * Math.min(1.3, atributos.area);
    const pontos = [];
    const longe = (p) => pontos.every((q) => Math.hypot(p.x - q.x, p.y - q.y) >= this.dados.distancia);
    const perto = horda.maisProximos(jogador.x, jogador.y, alcance, 60);
    for (let i = perto.length - 1; i >= 0 && pontos.length < n.laminas; i -= 1 + Math.floor(Math.random() * 2)) {
      if (longe(perto[i])) pontos.push({ x: perto[i].x, y: perto[i].y });
    }
    for (let i = 0; pontos.length < n.laminas; i++) {
      const a = Math.random() * Math.PI * 2;
      const p = { x: jogador.x + Math.cos(a) * 95, y: jogador.y + Math.sin(a) * 80 };
      if (longe(p) || i > 20) pontos.push(p);
    }
    const cx = pontos.reduce((s, p) => s + p.x, 0) / pontos.length;
    const cy = pontos.reduce((s, p) => s + p.y, 0) / pontos.length;
    pontos.sort((a, b) => Math.atan2(a.y - cy, a.x - cx) - Math.atan2(b.y - cy, b.x - cx));
    this.usados = pontos.length;
    pontos.forEach((p, i) => Object.assign(this.pilares[i], p));
  }

  fincar() {
    const { efeitos } = this.cena;
    const p = this.pilares[this.fincados++];
    efeitos.raio(this.anterior.x, this.anterior.y, p.x, p.y, 0x8fd8ff, 0.2);
    efeitos.imagem(p.x, p.y, 0x9ff4ff, { quadro: 'corte_1', espelhar: p.x < this.anterior.x });
    efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: 0.3, duracao: 0.3, camada: 9 });
    p.sprite.setVisible(true).setPosition(Math.round(p.x), Math.round(p.y + 6));
    this.anterior = p;
    tocar('cerca', { x: p.x, y: p.y });
  }

  eletrificar(dt, n, atributos) {
    const { cena, dados } = this;
    const agora = cena.estado.tempo;
    this.faisca -= dt;
    const mostrar = this.faisca <= 0;
    if (mostrar) this.faisca = 0.07;
    for (let i = 0; i < this.usados; i++) {
      const a = this.pilares[i];
      const b = this.pilares[(i + 1) % this.usados];
      if (mostrar) cena.efeitos.raio(a.x, a.y - 4, b.x, b.y - 4, 0x5ac8ff, 0.1);
      for (const e of cena.horda.vivos) {
        if (!e.vivo || e.cercaAte > agora || distanciaAoSegmento(e.x, e.y, a.x, a.y, b.x, b.y) > 4 + e.raio) continue;
        e.cercaAte = agora + dados.imunidade;
        const dano = n.dano * atributos.dano;
        this.provar(this.presos.add(e.serie).size);
        cena.horda.prender(e, dados.trava, dano * 0.5, 'cerca');
        cena.danificar(e, dano, 'cerca', a.x, a.y, 0);
      }
    }
  }

  recolher() {
    for (let i = 0; i < this.usados; i++) {
      this.pilares[i].sprite.setVisible(false);
      this.cena.efeitos.luz.explode(4, this.pilares[i].x, this.pilares[i].y);
    }
  }
}
