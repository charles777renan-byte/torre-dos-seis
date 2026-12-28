import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

const VOLTA = Math.PI * 2;
const NASCE = 0.35; // segundos até a rosa ficar armada
const PETALAS = 180; // quantas cabem na tela; além disso, nenhuma nova nasce

/**
 * Gelo + Sangue: rosas plantadas no caminho da horda, como minas. Quem pisa faz a rosa explodir em pétalas,
 * e cada pétala que acerta alguém se parte em duas menores, que nunca voltam a ferir quem já foi cortado por ela.
 */
export class RosaDeRubi extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.nivel = dados.niveis[0];
    this.rosas = Array.from({ length: 6 }, () => ({ sprite: this.imagem('rosa', 0, 10.1).setOrigin(0.5, 0.78), chao: this.imagem('rosa_chao', 0, 3.4), t: 0, x: 0, y: 0 }));
    this.petalas = Array.from({ length: PETALAS }, () => ({ sprite: this.imagem('petala', 0, 14), t: 0, feridos: new Set() }));
    this.vaga = 0; // onde começar a procurar uma pétala livre
  }

  medidor() { return this.rosas.filter((r) => r.t > 0).length / this.nivel.rosas; }

  avancar(dt, n, atributos) {
    this.nivel = n;
    if ((this.espera -= dt) <= 0) this.espera = this.plantar(n) ? this.dados.recarga * atributos.recarga : 0.25;
    for (const r of this.rosas) {
      if (r.t <= 0) continue;
      r.t -= dt;
      r.nasce -= dt;
      if (r.t <= 0) { this.recolher(r); continue; } // ninguém pisou: ela murcha
      if (r.nasce > 0 || !this.pisaram(r)) continue;
      this.recolher(r);
      this.provar(1);
      this.explodir(r, n, atributos);
    }
    for (const p of this.petalas) if (p.t > 0) this.voar(p, dt, n, atributos);
  }

  /** No meio do caminho entre você e o lugar mais cheio da horda. Com todas no chão, a mais antiga muda de lugar. */
  plantar(n) {
    const { cena: { jogador, horda }, dados } = this;
    const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, dados.raio);
    if (!alvo) return false;
    const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x) + (Math.random() - 0.5) * dados.desvio;
    const d = Math.min(dados.longe, Math.max(dados.perto, Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y) * 0.6));
    const usadas = this.rosas.slice(0, n.rosas);
    const r = usadas.find((q) => q.t <= 0) ?? usadas.reduce((x, y) => (x.t < y.t ? x : y));
    Object.assign(r, { x: jogador.x + Math.cos(a) * d, y: jogador.y + Math.sin(a) * d, t: dados.dura, nasce: NASCE });
    r.sprite.setVisible(true);
    r.chao.setVisible(true);
    tocar('rosa', r);
    return true;
  }

  pisaram(r) {
    let sim = false;
    this.cena.horda.noCirculo(r.x, r.y, this.dados.toque, (e) => { if (!e.intocavel) sim = true; });
    return sim;
  }

  recolher(r) {
    r.t = 0;
    r.sprite.setVisible(false);
    r.chao.setVisible(false);
  }

  explodir(r, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    const { x, y } = r;
    const raio = dados.raio * atributos.area;
    const frio = n.dano * dados.frio * atributos.dano;
    efeitos.anim('nova_gelo', 7, x, y, { escala: raio / 80, duracao: 0.3 });
    efeitos.anim('flor_sangue', 6, x, y - 4, { escala: raio / 26, duracao: 0.36, camada: 13, eco: false });
    tocar('petalas', r);
    cena.curarPontos(dados.cura);
    horda.noCirculo(x, y, raio, (e) => {
      horda.prender(e, n.congela, frio, 'rosa');
      cena.danificar(e, frio, 'rosa', x, y, 0);
    });
    const giro = Math.random() * VOLTA;
    for (let i = 0; i < n.petalas; i++) this.soltar(x, y - 6, giro + (i / n.petalas) * VOLTA, 0, null);
  }

  /** "vez" conta quantas divisões ela já sofreu: 0 é a pétala inteira. */
  soltar(x, y, angulo, vez, mae) {
    const { petalas, dados } = this;
    let p = null;
    for (let i = 0; i < PETALAS && !p; i++) { const q = petalas[(this.vaga + i) % PETALAS]; if (q.t <= 0) { p = q; this.vaga = (this.vaga + i + 1) % PETALAS; } }
    if (!p) return;
    p.feridos.clear();
    if (mae) for (const serie of mae) p.feridos.add(serie);
    Object.assign(p, { x, y, vez, angulo, vx: Math.cos(angulo) * dados.velocidade, vy: Math.sin(angulo) * dados.velocidade, t: dados.voo * dados.folego ** vez });
    p.sprite.setVisible(true).setRotation(angulo).setFrame(Math.min(3, vez));
  }

  voar(p, dt, n, atributos) {
    const { cena, dados } = this;
    p.t -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.t <= 0) { p.sprite.setVisible(false); return; }
    let alvo = null;
    cena.horda.noCirculo(p.x, p.y, dados.raioPetala * atributos.area, (e) => { if (!alvo && !e.intocavel && !p.feridos.has(e.serie)) alvo = e; });
    if (!alvo) return;
    p.feridos.add(alvo.serie);
    p.t = 0;
    p.sprite.setVisible(false);
    cena.danificar(alvo, n.dano * dados.menor ** p.vez * atributos.dano, 'rosa', p.x - p.vx, p.y - p.vy, 40);
    if (p.vez >= n.vezes) return;
    const torto = (Math.random() - 0.5) * 0.4;
    for (const lado of [-1, 1]) this.soltar(p.x, p.y, p.angulo + torto + lado * dados.abre, p.vez + 1, p.feridos);
  }

  desenhar(tempo) {
    for (const r of this.rosas) {
      if (r.t <= 0) continue;
      const armada = r.nasce <= 0;
      const q = armada ? 3 + (Math.floor(tempo * 3 + Math.abs(r.x)) % 2) : Math.min(2, Math.floor((NASCE - r.nasce) / 0.12));
      const acaba = r.t < 1.5 && Math.floor(tempo * 10) % 2;
      const x = Math.round(r.x);
      const y = Math.round(r.y);
      r.sprite.setFrame(q).setPosition(x, y).setAlpha(acaba ? 0.5 : 1);
      r.chao.setFrame(armada ? 1 + (Math.floor(tempo * 4 + Math.abs(r.x)) % 2) : 0).setPosition(x, y).setAlpha(acaba ? 0.4 : 0.9);
    }
    for (const p of this.petalas) if (p.t > 0) p.sprite.setPosition(Math.round(p.x), Math.round(p.y));
  }
}
