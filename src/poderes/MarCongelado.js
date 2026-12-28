import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Gelo + Água: a onda vira uma faixa de gelo. Tocada numa ponta, ela se quebra em cadeia. */
export class MarCongelado extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.onda = this.imagem('onda_agua', 0, 11.8);
    this.placas = Array.from({ length: 8 }, () => this.imagem('placa_mar', 0, 3.8));
    this.faixa = null;
  }

  medidor() { return this.faixa ? 1 : Math.max(0, 1 - this.espera / this.dados.recarga); }

  ponto(f, i) { return { x: f.x + f.c * (this.dados.comeco + i * this.dados.passo), y: f.y + f.s * (this.dados.comeco + i * this.dados.passo) }; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if (!this.faixa && this.espera <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.comeco + dados.passo * n.placas, 50);
      if (!alvo) return;
      this.espera = dados.recarga * atributos.recarga;
      const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
      this.faixa = { x: jogador.x, y: jogador.y, a, c: Math.cos(a), s: Math.sin(a), t: 0, quantas: n.placas, meia: (n.largura * atributos.area) / 2, feitas: 0, ordem: null, bonus: 1 };
      tocar('marCongelado');
    }
    if (this.faixa) this.viver(this.faixa, dt, n, atributos);
  }

  viver(f, dt, n, atributos) {
    const { dados } = this;
    f.t += dt;
    // 1. A onda corre e deixa o gelo atrás dela.
    const chegou = Math.min(f.quantas, Math.floor((f.t / dados.onda) * f.quantas));
    while (f.feitas < chegou) this.congelar(f, f.feitas++, n, atributos);
    if (f.feitas < f.quantas) return;
    // 2. Espera um toque de Asahi numa das pontas ou se quebra sozinha.
    if (!f.ordem) {
      const { jogador } = this.cena;
      const perto = [0, f.quantas - 1].find((i) => { const p = this.ponto(f, i); return Math.hypot(p.x - jogador.x, p.y - jogador.y) < dados.toque; });
      if (perto === undefined && f.t < dados.onda + dados.espera) return;
      f.ordem = Array.from({ length: f.quantas }, (_, i) => (perto ? f.quantas - 1 - i : i));
      f.bonus = perto === undefined ? 1 : dados.bonus;
      f.quebra = 0;
      if (perto !== undefined) { this.cena.efeitos.luz.explode(8, jogador.x, jogador.y); this.provar(1); }
    }
    // 3. A rachadura passa de placa em placa.
    if ((f.quebra -= dt) > 0) return;
    f.quebra = dados.cadeia;
    this.quebrar(f, f.ordem.shift(), n, atributos);
    if (!f.ordem.length) this.faixa = null;
  }

  naPlaca(f, i, fn) {
    const p = this.ponto(f, i);
    const metade = this.dados.passo / 2 + 2;
    this.cena.horda.noCirculo(p.x, p.y, f.meia + metade, (e) => {
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (Math.abs(dx * f.c + dy * f.s) <= metade + e.raio * 0.5 && Math.abs(dy * f.c - dx * f.s) <= f.meia + e.raio) fn(e, p);
    });
  }

  congelar(f, i, n, atributos) {
    const { cena, dados } = this;
    this.naPlaca(f, i, (e, p) => {
      cena.horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      cena.horda.prender(e, dados.espera + dados.onda + 0.3, n.dano * 0.25 * atributos.dano, 'marCongelado');
      cena.danificar(e, n.dano * 0.15 * atributos.dano, 'marCongelado', p.x, p.y, 0);
    });
  }

  quebrar(f, i, n, atributos) {
    const { cena } = this;
    const p = this.ponto(f, i);
    f[`q${i}`] = true;
    cena.efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: (f.meia + 12) / 80, duracao: 0.3, camada: 12 });
    cena.efeitos.tremer(1.5, 80);
    tocar('marQuebra', { x: p.x, y: p.y });
    this.naPlaca(f, i, (e) => cena.danificar(e, n.dano * f.bonus * atributos.dano, 'marCongelado', p.x, p.y, 40));
  }

  desenhar(tempo) {
    const f = this.faixa;
    const correndo = Boolean(f) && f.feitas < f.quantas;
    this.onda.setVisible(correndo);
    if (correndo) {
      const d = this.dados.comeco + (f.t / this.dados.onda) * f.quantas * this.dados.passo;
      this.onda.setFrame(Math.floor(tempo * 14) % 4).setRotation(f.a).setScale(1, (f.meia * 2) / 140).setPosition(Math.round(f.x + f.c * d), Math.round(f.y + f.s * d));
    }
    this.placas.forEach((s, i) => {
      const ha = Boolean(f) && i < f.feitas && !f[`q${i}`];
      s.setVisible(ha);
      if (!ha) return;
      const p = this.ponto(f, i);
      const ponta = !f.ordem && f.feitas === f.quantas && (i === 0 || i === f.quantas - 1);
      s.setFrame(ponta && Math.floor(tempo * 7) % 2 ? 1 : 0).setRotation(f.a).setScale(1, (f.meia * 2) / 66).setPosition(Math.round(p.x), Math.round(p.y));
    });
  }
}
