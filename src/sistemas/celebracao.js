import { CELEBRACAO } from '../dados/impacto.js';
import { opcoes } from './opcoes.js';
import { tocar } from './som.js';
import { TELA } from './tela.js';

const TAU = Math.PI * 2;
const PES = 8; // do meio do herói ao chão
const DEITADA = 0.75; // a onda corre pelo chão, visto de cima e de lado
const suave = (f) => f * f * (3 - 2 * f);

/**
 * A subida de nível: uma coluna de luz no herói, e só então as cartas. O nível que traz técnica, emblema, traço ou caminho
 * ganha também uma onda e mana girando. É só desenho: o mundo espera parado, e ninguém é ferido nem empurrado.
 */
export class Celebracao {
  constructor(cena) {
    this.cena = cena;
    const { chao, frente } = CELEBRACAO.camadas;
    this.chao = cena.add.graphics().setDepth(chao);
    this.frente = cena.add.graphics().setDepth(frente);
    this.t = -1;
    this.marcante = false;
    this.ultima = -Infinity; // em tempo de partida
  }

  get ativo() { return this.t >= 0; }

  /** Níveis muito juntos mostram a coluna uma vez só. A queda do guardião já foi a festa dela. */
  get cabe() {
    const { estado, desfecho } = this.cena;
    return !this.ativo && estado.tempo - Math.max(this.ultima, desfecho?.terminou ?? -Infinity) >= CELEBRACAO.descanso;
  }

  comecar(marcante) {
    const { jogador, efeitos, estado } = this.cena;
    this.t = 0;
    this.marcante = marcante;
    this.ultima = estado.tempo;
    efeitos.luz.explode(marcante ? 34 : 20, jogador.x, jogador.y);
    tocar('nivel');
  }

  get fim() { return this.marcante ? CELEBRACAO.marcante : CELEBRACAO.comum; }

  avancar(dt) {
    this.t += dt;
    this.cena.efeitos.avancar(dt);
    if (this.t < this.fim) return;
    this.limpar();
    this.cena.abrirCartas(false, true);
  }

  limpar() {
    this.t = -1;
    this.chao.clear();
    this.frente.clear();
  }

  desenhar() {
    if (!this.ativo) return;
    const { chao: c, frente: g, t, cena: { jogador } } = this;
    const f = Math.min(1, t / this.fim);
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y) + PES;
    c.clear();
    g.clear();
    this.desenharColuna(c, g, x, y, f);
    if (this.marcante) this.desenharFesta(c, g, x, y, f);
  }

  /** Ela desce depressa, abre e fecha estreitando: some cortada, e não desbotada. */
  desenharColuna(c, g, x, y, f) {
    const { luz } = CELEBRACAO;
    const forca = opcoes.claroes ? 1 : 0.5;
    const l = Math.round(24 * Math.sin(Math.PI * Math.min(1, 0.15 + f * 0.85)));
    const alto = Math.round(TELA.height * suave(Math.min(1, f * 2.4)));
    for (const [k, cor, alfa] of [[1.5, luz.cor, 0.3], [1, luz.clara, 0.55], [0.5, luz.branca, 0.8]]) {
      const meia = Math.round(l * k);
      c.fillStyle(cor, alfa * forca).fillRect(x - meia, y - alto, meia * 2, alto);
    }
    c.fillStyle(luz.cor, 0.55 * forca).fillEllipse(x, y, l * 4.2, l * 1.5);
    g.fillStyle(luz.branca, 1);
    for (let i = 0; i < 9; i++) { // riscos que sobem pela coluna
      const u = (i * 0.37 + this.t * 2.2) % 1;
      g.fillRect(Math.round(x + Math.sin(i * 2.4) * l * 1.3), Math.round(y - u * 160), 2, 5);
    }
  }

  desenharFesta(c, g, x, y, f) {
    const { luz, mana, raio } = CELEBRACAO;
    const r = suave(Math.min(1, f / 0.8)) * raio;
    const k = 1 - f;
    c.lineStyle(Math.round(2 + 10 * k), luz.cor, 0.75).strokeEllipse(x, y, r * 2, r * 2 * DEITADA);
    c.lineStyle(Math.round(1 + 4 * k), luz.branca, 1).strokeEllipse(x, y, r * 2 + 3, r * 2 * DEITADA + 3);
    const perto = 1 - suave(Math.min(1, f * 1.3));
    if (perto <= 0) return;
    for (let i = 0; i < mana.quantos; i++) { // a mana gira e entra nele
      const a = (i / mana.quantos) * TAU + f * 7;
      const d = (70 + (i % 3) * 16) * perto;
      const px = Math.round(x + Math.cos(a) * d);
      const py = Math.round(y - 14 + Math.sin(a) * d * DEITADA);
      g.fillStyle(luz.branca, 1).fillRect(px - 1, py - 3, 3, 7).fillStyle(mana.cor, 1).fillRect(px - 2, py - 2, 5, 5).fillStyle(luz.branca, 1).fillRect(px - 1, py - 1, 1, 2);
    }
  }
}
