import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';

/** Luz + Tempo: um dia inteiro em 12 segundos. Ao meio-dia, a tela toda clareia. */
export class MeioDia extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.hora = 0.12; // 0 nasce, 0,5 meio-dia, 1 se põe
    this.golpe = 0.3;
    this.clareou = false;
    this.sol = this.imagem('sol', 0, 19.6);
    this.clarao = 0;
    this.raios = [];
    this.g = cena.add.graphics().setDepth(14.8);
    const { width, height } = TELA;
    this.veu = cena.add.rectangle(0, 0, width, height, 0xfff4c8, 1).setOrigin(0).setScrollFactor(0).setDepth(16.5).setVisible(false);
    this.imagens.push(this.veu, this.g);
  }

  /** Quanto o sol está alto: 0 no horizonte, 1 ao meio-dia. */
  get altura() { return Math.sin(this.hora * Math.PI); }

  medidor() { return this.altura; }

  get lugar() { return { x: this.cena.jogador.x - Math.cos(this.hora * Math.PI) * 120, y: this.cena.jogador.y - 34 - this.altura * 88 }; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.hora += dt / (dados.dia * atributos.recarga);
    this.clarao = Math.max(0, this.clarao - dt);
    for (const r of this.raios) r.t -= dt;
    this.raios = this.raios.filter((r) => r.t > 0);
    if (this.hora >= 0.5 && !this.clareou) {
      this.clareou = true;
      this.clarao = 0.4;
      efeitos.tremer(4, 260);
      efeitos.luz.explode(40, jogador.x, jogador.y);
      tocar('meioDia');
      for (const e of horda.vivos) {
        if (e.vivo && Math.abs(e.x - jogador.x) < 330 && Math.abs(e.y - jogador.y) < 195) cena.danificar(e, n.clarao * atributos.dano, 'meioDia', jogador.x, jogador.y, 90);
      }
    }
    if (this.hora >= 1) { this.hora -= 1; this.clareou = false; }
    if ((this.golpe -= dt) > 0) return;
    this.golpe = dados.ritmo * atributos.recarga;
    const alto = this.altura;
    const raio = (dados.raioMenor + (dados.raioMaior - dados.raioMenor) * alto) * atributos.area;
    const dano = n.dano * (dados.fraco + (1 - dados.fraco) * alto * 1.5) * atributos.dano;
    const perto = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 24);
    const { x, y } = this.lugar;
    for (let i = 0; i < n.feixes && perto.length; i++) {
      const alvo = i ? perto[Math.floor(Math.random() * perto.length)] : horda.maisDenso(jogador.x, jogador.y, dados.alcance, raio) ?? perto[0];
      this.raios.push({ x1: x, y1: y, x2: alvo.x, y2: alvo.y, larg: 3 + alto * 6, t: 0.18 });
      efeitos.anim('anel_luz', 6, alvo.x, alvo.y, { escala: raio / 47, duracao: 0.22, camada: 12.6 });
      efeitos.luz.explode(2, alvo.x, alvo.y);
      const { x: ax, y: ay } = alvo;
      horda.noCirculo(ax, ay, raio, (e) => cena.danificar(e, dano, 'meioDia', ax, ay, 30));
    }
    if (perto.length) tocar('feixe');
  }

  desenhar(tempo) {
    const { x, y } = this.lugar;
    this.sol.setVisible(true).setFrame(Math.floor(tempo * 5) % 2).setPosition(Math.round(x), Math.round(y)).setScale(0.6 + this.altura * 0.6);
    this.veu.setVisible(this.clarao > 0).setAlpha(Math.min(0.75, this.clarao * 1.9));
    const g = this.g.clear();
    for (const r of this.raios) {
      const dx = r.x2 - r.x1; const dy = r.y2 - r.y1;
      const d = Math.hypot(dx, dy) || 1;
      for (const [k, cor] of [[1, 0xffc850], [0.55, 0xfff6d0]]) {
        const nx = (-dy / d) * r.larg * k; const ny = (dx / d) * r.larg * k;
        g.fillStyle(cor, 0.85).fillTriangle(r.x1, r.y1, r.x2 + nx, r.y2 + ny, r.x2 - nx, r.y2 - ny);
      }
    }
  }
}
