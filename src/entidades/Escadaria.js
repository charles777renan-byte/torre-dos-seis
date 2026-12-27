import { ESCADARIA } from '../dados/andares/index.js';
import { fonteNaProvacao } from '../sistemas/provacoes.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';

const LONGE = [100, 130, 165, 200, 240, 290];
const PERTO = [70, 85, 100, 120];
const NINHO = { x: 165, y: 70 }; // espaço, a partir do meio, entre a escadaria com os prêmios e o ninho do andar 8

/** Aparece quando o chefe cai: degraus para o próximo andar, com uma fonte e um baú ao lado. */
export class Escadaria {
  constructor(cena) {
    this.cena = cena;
    this.aberta = false;
    this.subindo = 0;
    this.degraus = cena.add.image(0, 0, 'arte', 'escadaria').setDepth(9.4).setVisible(false);
    this.premios = {
      fonte: { sprite: cena.add.image(0, 0, 'arte', 'premio_fonte').setDepth(9.5).setVisible(false), lado: -1, cor: 0x7ae0ff },
      bau: { sprite: cena.add.image(0, 0, 'arte', 'premio_bau').setDepth(9.5).setVisible(false), lado: 1, cor: 0xffd35c },
    };
    this.g = cena.add.graphics().setDepth(3);
    const { width, height } = TELA;
    this.veu = cena.add.rectangle(0, 0, width, height, 0x08091a).setOrigin(0).setScrollFactor(0).setDepth(60).setAlpha(0).setVisible(false);
  }

  /** Abre perto de onde o chefe caiu, sem prender nem ficar longe de quem luta. */
  abrir(x, y) {
    const { jogador } = this.cena;
    const dx = x - jogador.x;
    const dy = y - jogador.y;
    const d = Math.hypot(dx, dy) || 1;
    const longe = Math.max(80, Math.min(130, d));
    this.afasta = ESCADARIA.afasta;
    this.x = Math.round(jogador.x + (dx / d) * longe);
    this.y = Math.round(jogador.y + (dy / d) * longe * 0.8);
    const ninho = this.cena.momentos?.doNinho?.lugar;
    if (ninho) this.sairDeCima(ninho, Math.atan2(dy, dx));
    if (this.cena.mare?.ativa) this.sairDaLava(this.cena.mare, Math.atan2(dy, dx));
    this.aberta = true;
    this.escolha = null;
    this.t = 0;
    this.longe = new Set(); // do que você já esteve longe: o que abre debaixo de você espera
    this.degraus.setPosition(this.x, this.y - 14).setVisible(true);
    for (const p of Object.values(this.premios)) {
      p.x = this.x + p.lado * (this.afasta ?? ESCADARIA.afasta);
      p.y = this.y + 12;
      p.sprite.setPosition(p.x, p.y - 10).setVisible(true).setAlpha(1);
    }
    for (const [id, p] of [['degraus', this], ...Object.entries(this.premios)]) this.pisou(id, p.x - jogador.x, p.y - jogador.y);
    this.cena.efeitos.anim('anel_luz', 6, this.x, this.y, { escala: 2.6, duracao: 0.5, camada: 9 });
    tocar('escadaria', { x: this.x, y: this.y });
  }

  /** Os degraus e os prêmios não cobrem o ninho: giram em volta de você até o lugar livre mais perto. */
  sairDeCima(ninho, angulo) {
    const { jogador } = this.cena;
    for (let i = 1; i <= 16 && Math.abs(this.x - ninho.x) < NINHO.x && Math.abs(this.y - ninho.y) < NINHO.y; i++) {
      const a = angulo + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 8);
      this.x = Math.round(jogador.x + Math.cos(a) * 130);
      this.y = Math.round(jogador.y + Math.sin(a) * 130 * 0.8);
    }
  }

  /** Na Forja, os degraus e os prêmios ficam onde a lava nunca chega: giram em volta de você, cada vez mais longe, até caberem. */
  sairDaLava(mare, angulo) {
    const { jogador } = this.cena;
    const cabe = (x, y, a = this.afasta) => [[0, 0], [0, -26], [-22, 4], [22, 4], [-a, 12], [a, 12], [-a - 16, 12], [a + 16, 12]].every(([i, j]) => mare.seco(x + i, y + j));
    const livre = (x, y) => cabe(x, y) && !mare.lavaNoCaminho(jogador.x, jogador.y, x, y);
    this.afasta = ESCADARIA.afasta;
    if (livre(this.x, this.y)) return;
    // Primeiro, onde se chega sem passar por lava nenhuma; se não houver, onde só couber.
    // Numa ilha pequena os prêmios se apertam, para tudo caber sem ficar debaixo de você.
    for (const [serve, afasta, voltas] of [[livre, ESCADARIA.afasta, LONGE], [livre, ESCADARIA.apertada, PERTO], [cabe, ESCADARIA.afasta, LONGE], [cabe, ESCADARIA.apertada, PERTO]]) for (const longe of voltas) {
      this.afasta = afasta;
      for (let i = 0; i <= 24; i++) {
        const g = angulo + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 12);
        const x = Math.round(jogador.x + Math.cos(g) * longe);
        const y = Math.round(jogador.y + Math.sin(g) * longe * 0.8);
        if (serve(x, y)) { this.x = x; this.y = y; return; }
      }
    }
    const p = mare.ilhaPerto(jogador.x, jogador.y) ?? mare.secoPerto(this.x, this.y, 260, 24, true); // sem lugar para os três, os degraus, que é o que importa
    if (p) { this.x = Math.round(p.x); this.y = Math.round(p.y); }
  }

  get falta() { return Math.max(0, ESCADARIA.tempo - this.t); }

  avancar(dt) {
    if (this.subindo > 0) { this.passar(dt); return; }
    if (!this.aberta) return;
    this.t += dt;
    const { x, y } = this.cena.jogador;
    if (!this.escolha) for (const [id, p] of Object.entries(this.premios)) if (this.pisou(id, p.x - x, p.y - y)) { this.receber(id); break; }
    const nosDegraus = this.pisou('degraus', this.x - x, this.y - y) && this.t > ESCADARIA.abre;
    if (nosDegraus || this.t >= ESCADARIA.tempo) this.subir();
  }

  /** Chegou ali andando? Na Forja pode não haver outro lugar seco, e eles abrem onde você está: aí só valem depois que você sair e voltar. */
  pisou(id, dx, dy) {
    const perto = Math.hypot(dx, dy) < ESCADARIA.raio;
    if (!perto) this.longe.add(id);
    return perto && this.longe.has(id);
  }

  receber(id) {
    const { cena } = this;
    this.escolha = id;
    const p = this.premios[id];
    if (id === 'fonte') { cena.estado.conta.fontes++; cena.curar(ESCADARIA.cura * fonteNaProvacao(cena.estado), true); }
    else cena.estado.sorteios += ESCADARIA.sorteios;
    cena.mundo.avisar(id === 'fonte' ? 'Fonte' : 'Baú', id === 'fonte' ? `Você recupera ${Math.round(ESCADARIA.cura * fonteNaProvacao(cena.estado) * 100)}% da vida` : '+1 troca de cartas', p.cor, 2.4);
    cena.efeitos.anim('anel_luz', 6, p.x, p.y, { escala: 1.6, duracao: 0.4, camada: 13 });
    cena.efeitos.luz.explode(16, p.x, p.y);
    tocar(id === 'fonte' ? 'fonte' : 'bau');
    cena.guardar();
  }

  /** Quem sobe sem escolher não perde o prêmio: a torre decide pela vida que falta. */
  subir() {
    const { cena } = this;
    if (!this.escolha) this.receber(cena.estado.vida < cena.atributos.vidaMax * ESCADARIA.curaSozinha ? 'fonte' : 'bau');
    cena.pratos?.naEscadaria?.();
    this.aberta = false;
    this.subindo = ESCADARIA.escuro;
    this.trocou = false;
    this.veu.setVisible(true);
    tocar('subida');
  }

  passar(dt) {
    const { cena } = this;
    cena.jogador.invulneravel = Math.max(cena.jogador.invulneravel, 0.3);
    this.subindo -= dt;
    if (!this.trocou && this.subindo <= ESCADARIA.escuro / 2) {
      this.trocou = true;
      this.esconder();
      cena.chegarAoTopoDosDegraus();
    }
    if (this.subindo <= 0) this.veu.setVisible(false);
  }

  esconder() {
    this.degraus.setVisible(false);
    for (const p of Object.values(this.premios)) p.sprite.setVisible(false);
  }

  desenhar(tempo) {
    const g = this.g.clear();
    if (this.subindo > 0) {
      const meio = ESCADARIA.escuro / 2;
      // Em degraus, para combinar com o pixel.
      this.veu.setAlpha(Math.ceil((1 - Math.abs(this.subindo - meio) / meio) * 6) / 6);
    }
    if (!this.aberta) return;
    const pulsa = 0.55 + 0.35 * Math.sin(tempo * 5);
    g.lineStyle(2, 0xfff2b0, this.t > ESCADARIA.abre ? pulsa : 0.2).strokeEllipse(this.x, this.y, 52, 30);
    for (const [id, p] of Object.entries(this.premios)) {
      const morto = this.escolha !== null;
      p.sprite.setAlpha(morto ? (this.escolha === id ? 0.75 : 0.3) : 1);
      if (morto) continue;
      g.fillStyle(p.cor, 0.12).fillEllipse(p.x, p.y, 42, 26);
      g.lineStyle(1, p.cor, 0.5 + pulsa * 0.5).strokeEllipse(p.x, p.y, 42, 26);
    }
  }
}
