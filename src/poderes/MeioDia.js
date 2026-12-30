import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';

const { nitida, fundo } = CONTRASTE;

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
    this.g = this.risco(nitida);
    this.leque = this.risco(fundo);
    this.relogioDeSol = this.imagem('relogio_sol', 0, 3.5);
    this.sombra = this.risco(3.6);
    const { width, height } = TELA;
    this.veu = cena.add.rectangle(0, 0, width, height, 0xfff4c8, 1).setOrigin(0).setScrollFactor(0).setDepth(16.5).setVisible(false);
    this.imagens.push(this.veu);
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
      this.clarao = 0.7;
      efeitos.tremer(4, 260);
      efeitos.luz.explode(40, jogador.x, jogador.y);
      tocar('meioDia');
      let pegos = 0;
      for (const e of horda.vivos) {
        if (e.vivo && Math.abs(e.x - jogador.x) < 330 && Math.abs(e.y - jogador.y) < 195 && ++pegos) cena.danificar(e, n.clarao * atributos.dano, 'meioDia', jogador.x, jogador.y, 90);
      }
      this.provar(pegos);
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

  /** O relógio de sol aos seus pés, e o leque de luz que atravessa a tela ao meio-dia. */
  tracarSol(tempo, sx, sy) {
    const { jogador } = this.cena;
    const [x, y] = [Math.round(jogador.x), Math.round(jogador.y) + 7];
    this.relogioDeSol.setVisible(true).setPosition(x, y).setAlpha(0.55 + this.altura * 0.45);
    // A sombra foge do sol: comprida de manhã e à tarde, curta ao meio-dia.
    const a = this.hora * Math.PI;
    const l = 24 + (1 - this.altura) * 40;
    const [px, py] = [x + Math.cos(a) * l, y + (0.3 + Math.sin(a) * 0.5) * l * 0.7];
    this.sombra.clear().setVisible(true).fillStyle(0x120c1c, 0.8).fillTriangle(x - 4, y, x + 4, y, px, py);
    const g = this.leque.clear().setVisible(this.clarao > 0);
    if (this.clarao <= 0) return;
    const f = Math.min(1, this.clarao / 0.45);
    for (let i = 0; i < 16; i++) {
      const b = (i / 16) * Math.PI * 2 + tempo * 0.5;
      const meia = (i % 2 ? 0.045 : 0.1) * f;
      g.fillStyle(i % 2 ? 0xfff6d0 : 0xffc850, 1).fillTriangle(sx, sy, sx + Math.cos(b - meia) * 520, sy + Math.sin(b - meia) * 520, sx + Math.cos(b + meia) * 520, sy + Math.sin(b + meia) * 520);
    }
  }

  desenhar(tempo) {
    const { x, y } = this.lugar;
    this.sol.setVisible(true).setFrame(Math.floor(tempo * 5) % 2).setPosition(Math.round(x), Math.round(y)).setScale(0.6 + this.altura * 0.6);
    this.veu.setVisible(this.clarao > 0).setAlpha(Math.min(0.42, this.clarao * 0.8));
    this.tracarSol(tempo, x, y);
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
