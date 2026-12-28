import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';

const PRATA = 0xb8b4ff;

const { nitida, fundo } = CONTRASTE;

/** Sombra + Tempo: os mortos dos últimos segundos voltam, por pouco tempo, do lado de Asahi. */
export class ExercitoDeOntem extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = dados.comeca;
    this.recarga = dados.niveis[0].recarga;
    this.falta = 0;
    this.mortos = [];
    this.ultimo = { x: 0, y: 0, quadros: INIMIGOS.slime.sombra, elite: false, sobe: 0 }; // quem caiu por último, para completar as fileiras em um duelo
    this.soldados = Array.from({ length: 26 }, (_, i) => ({ sprite: this.imagem('arte', 'slime_s0', 11.6).setTint(PRATA), vivo: false, x: 0, y: 0, vaga: i }));
    this.bandeiras = Array.from({ length: 7 }, () => this.imagem('estandarte', 0, nitida).setOrigin(0.27, 0.95));
  }

  medidor() { return this.falta > 0 ? this.falta / (this.dados.dura * this.cena.atributos.aliados) : Math.max(0, 1 - this.espera / this.recarga); }

  aoAbater(e) {
    if (!e.tipo.sombra) return;
    const m = { x: e.x, y: e.y, quadros: e.tipo.sombra, elite: e.elite, sobe: e.sobe, quando: this.cena.estado.tempo };
    this.ultimo = m;
    this.mortos.push(m);
    if (this.mortos.length > 60) this.mortos.shift();
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    this.recarga = n.recarga * atributos.recarga;
    if (this.falta > 0) {
      this.falta -= dt;
      for (const s of this.soldados) if (s.vivo) this.lutar(s, dt, n, atributos);
      if (this.falta <= 0) this.dispensar();
      return;
    }
    if ((this.espera -= dt) > 0 || !cena.horda.maisProximos(cena.jogador.x, cena.jogador.y, 220, 1).length) return;
    this.erguer(n);
  }

  erguer(n) {
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    const agora = cena.estado.tempo;
    // Os elites voltam primeiro; se poucos morreram, os últimos a cair voltam repetidos.
    const lista = this.mortos.filter((m) => agora - m.quando <= dados.memoria).sort((a, b) => b.elite - a.elite).slice(0, n.soldados);
    this.provar(lista.length);
    while (lista.length < dados.minimo) {
      const a = Math.random() * 6.28;
      lista.push({ ...this.ultimo, elite: false, x: jogador.x + Math.cos(a) * 40, y: jogador.y + Math.sin(a) * 34 });
    }
    this.mortos.length = 0;
    this.espera = this.recarga;
    this.falta = dados.dura * cena.atributos.aliados;
    lista.forEach((m, i) => {
      const s = this.soldados[i];
      Object.assign(s, { vivo: true, x: m.x, y: m.y, quadros: m.quadros, elite: m.elite, sobe: m.sobe, nasce: 0.4, golpe: Math.random() * 0.4, busca: 0, alvo: null, bote: 0, fase: Math.random() * 6, provoca: 45 });
      s.sprite.setFrame(m.quadros[0]).setScale(m.elite ? 1.5 : 1).setVisible(true);
      cena.aliados.push(s);
      efeitos.anim('ergue_ontem', 7, s.x, s.y - 28, { duracao: 0.6, camada: fundo, eco: false });
    });
    efeitos.anim('portao_ontem', 7, jogador.x, jogador.y + 6, { escala: 1.25, duracao: 1, camada: 4.2, eco: false });
    efeitos.sombras.explode(24, jogador.x, jogador.y);
    efeitos.tremer(2, 240);
    tocar('exercito');
  }

  lutar(s, dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    s.fase += dt * 9;
    if (s.nasce > 0) { s.nasce -= dt; return; }
    s.golpe -= dt;
    if (s.bote > 0) s.bote -= dt;
    if ((s.busca -= dt) <= 0 || !s.alvo?.vivo) {
      s.busca = 0.35;
      const perto = horda.maisProximos(s.x, s.y, 170, 3);
      s.alvo = perto[s.vaga % (perto.length || 1)] ?? null;
    }
    const a = (s.vaga / 26) * 6.28;
    const tx = s.alvo ? s.alvo.x : jogador.x + Math.cos(a) * 44;
    const ty = s.alvo ? s.alvo.y : jogador.y + Math.sin(a) * 34;
    const dx = tx - s.x;
    const dy = ty - s.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > (s.alvo ? s.alvo.raio + 9 : 4)) {
      const passo = Math.min(d, dados.velocidade * dt);
      s.x += (dx / d) * passo;
      s.y += (dy / d) * passo;
      s.sprite.setFlipX(dx < 0);
    } else if (s.alvo && s.golpe <= 0) {
      s.golpe = dados.ritmo * atributos.recarga;
      s.bote = 0.12;
      cena.efeitos.anim('corte_ontem', 5, s.alvo.x, s.alvo.y - 4, { angulo: Math.atan2(dy, dx), duracao: 0.22, camada: nitida, eco: false });
      cena.danificar(s.alvo, n.dano * (s.elite ? dados.forcaDoElite : 1) * atributos.dano, 'exercito', s.x, s.y, 60);
    }
  }

  dispensar() {
    const { cena } = this;
    this.falta = 0;
    for (const s of this.soldados) {
      if (!s.vivo) continue;
      s.vivo = false;
      s.sprite.setVisible(false);
      cena.aliados.splice(cena.aliados.indexOf(s), 1);
      cena.efeitos.sombras.explode(2, s.x, s.y);
    }
  }

  desenhar(tempo) {
    const acaba = this.falta < 1 && Math.floor(tempo * 12) % 2;
    for (const s of this.soldados) {
      if (!s.vivo) continue;
      const sobe = s.nasce > 0 ? s.nasce / 0.4 : 0;
      const salto = s.bote > 0 ? 3 : Math.abs(Math.round(Math.sin(s.fase) * 1.4));
      s.sprite.setFrame(s.quadros[Math.floor(s.fase * 0.8) % s.quadros.length]).setPosition(Math.round(s.x), Math.round(s.y - 3 - s.sobe - salto + sobe * 10)).setAlpha(acaba ? 0.35 : 0.9 - sobe * 0.6);
    }
    // Um em cada quatro leva a bandeira.
    this.bandeiras.forEach((b, i) => {
      const s = this.soldados[i * 4];
      b.setVisible(Boolean(s?.vivo) && s.nasce <= 0 && !acaba);
      if (b.visible) b.setFrame(Math.floor(tempo * 7 + i) % 2).setPosition(Math.round(s.sprite.x + (s.sprite.flipX ? 7 : -7)), Math.round(s.y + 3));
    });
  }

  destruir() { this.dispensar(); super.destruir(); }
}
