import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { lembrar } from './tracos.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;

/** Sombra + Sangue: morcegos caçam, voltam cheios e curam. O que não cabe na vida vira filhote. */
export class BandoNoturno extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.nivel = dados.niveis[0];
    this.folga = dados.curaPorSegundo;
    this.sobra = 0;
    this.morcegos = Array.from({ length: 18 }, (_, i) => ({ sprite: this.imagem('morcego_noturno', 0, nitida), vivo: false, x: 0, y: 0, fase: i * 1.7, rastro: [] }));
    this.gotas = this.risco(nitida - 0.01);
  }

  get filhotes() { return this.morcegos.filter((m) => m.vivo && m.vida < 1e6).length; }

  medidor() { return this.filhotes / this.nivel.extras; }

  /** Cura que não coube, de qualquer origem, alimenta o bando. */
  aoCurar(_entrou, sobrou) { this.sobra = Math.min(6, this.sobra + sobrou); }

  nascer(vida) {
    const m = this.morcegos.find((q) => !q.vivo);
    if (!m) return;
    const { x, y } = this.cena.jogador;
    Object.assign(m, { vivo: true, x: x + (Math.random() - 0.5) * 20, y: y - 10, vx: 0, vy: 0, vida, golpe: Math.random() * 0.3, busca: 0, alvo: null, cheio: 0 });
    m.sprite.setVisible(true).setScale(vida < 1e6 ? 0.7 : 0.9);
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    this.nivel = n;
    this.folga = Math.min(dados.curaPorSegundo * 2, this.folga + dados.curaPorSegundo * dt);
    if (this.morcegos.filter((m) => m.vivo && m.vida > 1e6).length < n.morcegos) this.nascer(1e9);
    if (this.sobra >= dados.porFilhote) {
      this.sobra -= dados.porFilhote;
      if (this.filhotes < n.extras) { this.nascer(dados.vidaDoFilhote * cena.atributos.aliados); tocar('bando'); }
    }
    if (this.filhotes >= 6) this.provar(dt);
    let vaga = 0;
    for (const m of this.morcegos) if (m.vivo) this.cacar(m, dt, n, atributos, vaga++);
  }

  cacar(m, dt, n, atributos, vaga) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    m.fase += dt;
    if ((m.vida -= dt) <= 0) { m.vivo = false; m.sprite.setVisible(false); efeitos.sombras.explode(4, m.x, m.y); return; }
    m.golpe -= dt;
    const volta = m.cheio >= dados.mordidas;
    const longe = Math.hypot(jogador.x - m.x, jogador.y - m.y) > dados.alcance + 50;
    if (!volta && ((m.busca -= dt) <= 0 || !m.alvo?.vivo)) {
      m.busca = 0.5;
      const perto = longe ? [] : horda.maisProximos(m.x, m.y, 120, 6);
      m.alvo = perto[Math.floor(Math.random() * perto.length)] ?? null;
    }
    const a = (vaga / 9) * Math.PI * 2 + m.fase;
    const alvo = volta ? jogador : m.alvo?.vivo ? m.alvo : { x: jogador.x + Math.cos(a) * 34, y: jogador.y - 8 + Math.sin(a) * 22 };
    const dx = alvo.x - m.x + Math.sin(m.fase * 9) * 14;
    const dy = alvo.y - m.y + Math.cos(m.fase * 7) * 12;
    const d = Math.hypot(dx, dy) || 1;
    const v = dados.velocidade * (longe ? 1.7 : 1);
    const vira = Math.min(1, dt * 7);
    m.vx += ((dx / d) * v - m.vx) * vira;
    m.vy += ((dy / d) * v - m.vy) * vira;
    m.x += m.vx * dt;
    m.y += m.vy * dt;
    if (volta) {
      if (Math.hypot(jogador.x - m.x, jogador.y - m.y) > 16) return;
      m.cheio = 0;
      if (this.folga >= 1) { this.folga -= 1; cena.curarPontos(dados.cura); }
      return;
    }
    if (m.golpe > 0) return;
    const presa = m.alvo?.vivo && Math.hypot(m.alvo.x - m.x, m.alvo.y - m.y) < dados.raio + m.alvo.raio ? m.alvo : null;
    if (!presa) return;
    m.golpe = dados.ritmo * atributos.recarga;
    m.cheio++;
    m.busca = 0; // troca de presa a cada mordida
    efeitos.anim('presas', 6, presa.x, presa.y - presa.sobe - 4, { escala: presa.raio > 14 ? 1.1 : 0.7, duracao: 0.3, camada: nitida, eco: false });
    cena.danificar(presa, n.dano * atributos.dano, 'bando', m.x, m.y, 20);
  }

  desenhar(tempo) {
    const g = this.gotas.clear().setVisible(true);
    for (const m of this.morcegos) {
      if (!m.vivo) continue;
      m.sprite.setPosition(Math.round(m.x), Math.round(m.y - 8)).setFrame((Math.floor(tempo * 14 + m.fase) % 4) + (m.cheio >= this.dados.mordidas ? 4 : 0))
        .setFlipX(m.vx < 0).setAlpha(m.vida < 1.5 && Math.floor(tempo * 10) % 2 ? 0.4 : 1);
      // De barriga cheia, ele volta pingando.
      lembrar(m.rastro, m.x, m.y - 6, 16);
      if (m.cheio >= this.dados.mordidas) for (let i = 1; i * 6 < m.rastro.length; i++) g.fillStyle(i % 2 ? 0xe8283c : 0x941a3c, 1).fillRect(Math.round(m.rastro[i * 6]) - 1, Math.round(m.rastro[i * 6 + 1] + i * 2), 3, 4);
    }
  }
}
