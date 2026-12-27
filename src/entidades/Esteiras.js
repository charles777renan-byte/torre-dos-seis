import { ESTEIRA } from '../dados/esteiras.js';
import { DESVIO, ESTEIRAS, RELEVOS, ateLinha } from '../sistemas/lava.js';
import { BEIRA, TELA } from '../sistemas/tela.js';
import { tocar } from '../sistemas/som.js';
import { ALTO_DA_ESTEIRA, prepararEsteiras } from '../arte/esteiras.js';

const PES = 6; // de quem joga
const CHAO = -8.55; // por cima do piso e por baixo da lava, que nunca passa por cima dela
const { em: [PRIMEIRA], cada: CADA, meia: MEIA } = ESTEIRAS;
const LIGA = 0.35; // segundos para pegar velocidade depois de virar
const PISCA = 9; // vezes por segundo que as setas acendem no aviso

/**
 * As esteiras da Oficina. Existe sempre; no andar sem elas, não faz nada.
 * Onde duas se cruzam, uma entrega para a outra: quem fica parado dá a volta num quadrado de 256 px, como num carrossel.
 */
export class Esteiras {
  constructor(cena) {
    this.cena = cena;
    this.ativa = false;
    this.ox = 0; // onde o mapa do andar começa no mundo
    this.oy = 0;
    this.resposta = { ux: 0, uy: 0, v: 0 };
    this.parar();
    this.folhas = null;
    this.deitadas = [];
    this.emPe = [];
    this.cantos = [];
  }

  parar() {
    this.lado = 1; // -1 quando corre ao contrário
    this.forca = 1; // de 0 a 1: quanto da velocidade ela tem agora
    this.aviso = 0; // segundos até virar
    this.virada = 0; // segundos que ainda corre ao contrário
    this.andou = 0; // o desenho corre com ela
    this.relogio = 0;
  }

  /** Depois da Mare, que diz onde o mapa começa. */
  entrarNoAndar() {
    const { mare } = this.cena;
    this.ativa = Boolean(RELEVOS[mare?.tipo]?.reveza);
    this.parar();
    if (this.ativa) { this.ox = mare.ox; this.oy = mare.oy; this.folhas = prepararEsteiras(this.cena); }
    for (const l of [this.emPe, this.deitadas, this.cantos]) for (const s of l) s.setVisible(false);
  }

  /** A esteira neste ponto do chão, ou null: para onde ela leva e a quantos px/s. Devolve sempre o mesmo objeto: use antes de perguntar de novo. */
  em(x, y) {
    if (!this.ativa) return null;
    const px = x - this.ox;
    const py = y - this.oy;
    const u = ateLinha(px, PRIMEIRA, DESVIO);
    const v = ateLinha(py, PRIMEIRA, DESVIO);
    const emPe = Math.abs(u) < MEIA;
    const deitada = Math.abs(v) < MEIA;
    if (!emPe && !deitada) return null;
    const a = emPe && Math.abs(ateLinha(px, PRIMEIRA, CADA)) >= MEIA ? -1 : 1; // para que lado corre a que está em pé
    const b = deitada && Math.abs(ateLinha(py, PRIMEIRA, CADA)) >= MEIA ? -1 : 1;
    const r = this.resposta;
    // No cruzamento, a diagonal diz quem manda: quem vem pelo meio de uma sai pelo meio da outra.
    if (emPe && (!deitada || a * (a === b ? u + v : u - v) < 0)) { r.ux = 0; r.uy = a * this.lado; } else { r.ux = b * this.lado; r.uy = 0; }
    r.v = ESTEIRA.v * this.forca;
    return r;
  }

  /** O ponto do meio da esteira mais perto, e para onde ela leva: { x, y, ux, uy, d }. Null no andar sem esteiras. É um objeto novo: não chame por quadro para a horda toda. */
  perto(x, y) {
    if (!this.ativa) return null;
    const u = ateLinha(x - this.ox, PRIMEIRA, DESVIO);
    const v = ateLinha(y - this.oy, PRIMEIRA, DESVIO);
    const p = Math.abs(u) <= Math.abs(v) ? { x: x - u, y, ux: 0, uy: 0, d: Math.abs(u) } : { x, y: y - v, ux: 0, uy: 0, d: Math.abs(v) };
    const e = this.em(p.x, p.y);
    p.ux = e.ux;
    p.uy = e.uy;
    return p;
  }

  /** Leva qualquer coisa solta com x e y. Devolve true se havia esteira embaixo dela. */
  levar(o, dt, limite = Infinity) {
    const p = this.em(o.x, o.y);
    if (!p) return false;
    const passo = Math.min(p.v, limite) * dt;
    o.x += p.ux * passo;
    o.y += p.uy * passo;
    return true;
  }

  /** Todas correm ao contrário por um tempo. Antes elas perdem força, com as setas piscando; no fim, voltam do mesmo jeito. */
  virar(tempo) {
    if (!this.ativa || this.cena.mundo?.vencido) return;
    this.virada = Math.max(this.virada, tempo);
    if (this.lado > 0 && this.aviso <= 0) this.avisar();
  }

  avisar() { this.aviso = ESTEIRA.aviso; tocar('esteiraVira'); }

  avancar(dt) {
    if (!this.ativa) return;
    this.relogio += dt;
    this.mudar(dt);
    this.andou += ESTEIRA.v * this.forca * this.lado * dt;
    if (!(this.forca > 0)) return;
    const { jogador, horda, energia } = this.cena;
    const p = this.em(jogador.x, jogador.y + PES);
    if (p) { jogador.arrastar(p.ux * p.v, p.uy * p.v); this.cena.dicas?.mostrar('esteiras'); }
    for (const e of horda.vivos) {
      if (!e.vivo || e.tipo.chefe || e.tipo.voa || e.suspenso || e.intocavel || !(e.velocidade > 0)) continue;
      this.levar(e, dt, e.preso > 0 ? Infinity : e.velocidade * ESTEIRA.freio);
    }
    const [longeX, longeY] = ESTEIRA.cristais;
    for (const c of energia.ativos) {
      if (c.vel) continue; // já voa até você
      const dx = c.x - jogador.x;
      const dy = c.y - jogador.y;
      const q = this.em(c.x, c.y);
      if (!q || (Math.abs(dx) > longeX && dx * q.ux > 0) || (Math.abs(dy) > longeY && dy * q.uy > 0)) continue;
      c.x += q.ux * q.v * dt;
      c.y += q.uy * q.v * dt;
    }
  }

  mudar(dt) {
    if (this.cena.mundo?.vencido) { this.aviso = 0; this.forca = Math.max(0, this.forca - dt); return; } // o guardião caiu: a oficina para
    if (this.aviso > 0) {
      this.aviso -= dt;
      this.forca = Math.max(0, this.aviso / ESTEIRA.aviso);
      if (this.aviso <= 0) this.lado = -this.lado;
      return;
    }
    this.forca = Math.min(1, this.forca + dt / LIGA);
    if (this.lado < 0 && (this.virada -= dt) <= 0) this.avisar();
  }

  // --- Desenho: uma faixa por esteira à vista, e só a imagem corre dentro dela

  desenhar({ scrollX, scrollY }) {
    if (!this.ativa || !this.folhas) return;
    const mx = Math.round(scrollX - this.ox);
    const my = Math.round(scrollY - this.oy);
    const { width, height } = TELA;
    const acesa = this.aviso > 0 && Math.floor(this.relogio * PISCA) % 2 ? 1 : 0;
    const anda = Math.round(this.andou);
    const primeiraX = Math.ceil((mx - BEIRA - MEIA - PRIMEIRA) / DESVIO);
    const primeiraY = Math.ceil((my - BEIRA - MEIA - PRIMEIRA) / DESVIO);
    let [n, m, c] = [0, 0, 0];
    for (let i = primeiraX; ; i++, n++) {
      const x = PRIMEIRA + i * DESVIO - mx;
      if (x > width + BEIRA + MEIA) break;
      const lado = i & 1 ? -1 : 1;
      const s = this.emPe[n] ??= this.faixa(ALTO_DA_ESTEIRA, height + BEIRA * 2, CHAO);
      this.por(s, this.folhas.emPe[lado * this.lado > 0 ? 0 : 1][acesa]).setPosition(x - ALTO_DA_ESTEIRA / 2, -BEIRA).setTilePosition(0, my - BEIRA - lado * anda);
    }
    for (let j = primeiraY; ; j++, m++) {
      const y = PRIMEIRA + j * DESVIO - my;
      if (y > height + BEIRA + MEIA) break;
      const lado = j & 1 ? -1 : 1;
      const s = this.deitadas[m] ??= this.faixa(width + BEIRA * 2, ALTO_DA_ESTEIRA, CHAO - 0.01);
      this.por(s, this.folhas.deitada[lado * this.lado > 0 ? 0 : 1][acesa]).setPosition(-BEIRA, y - ALTO_DA_ESTEIRA / 2).setTilePosition(mx - BEIRA - lado * anda, 0);
      for (let i = 0; i < n; i++, c++) {
        const canto = this.cantos[c] ??= this.cena.add.image(0, 0, this.folhas.canto[0]).setScrollFactor(0).setDepth(CHAO + 0.01);
        const k = primeiraX + i;
        const vira = ((k & 1) === (j & 1) ? 0 : 1) + (j & 1 ? 2 : 0); // qual dos quatro cantos do carrossel
        this.por(canto, this.folhas.canto[vira * 2 + (this.lado > 0 ? 0 : 1)]).setPosition(PRIMEIRA + k * DESVIO - mx, y);
      }
    }
    for (; n < this.emPe.length; n++) this.emPe[n].setVisible(false);
    for (; m < this.deitadas.length; m++) this.deitadas[m].setVisible(false);
    for (; c < this.cantos.length; c++) this.cantos[c].setVisible(false);
  }

  faixa(l, a, camada) { return this.cena.add.tileSprite(0, 0, l, a, this.folhas.emPe[0][0]).setOrigin(0).setScrollFactor(0).setDepth(camada); }

  por(s, chave) {
    if (s.texture.key !== chave) s.setTexture(chave);
    return s.setVisible(true).setTint(this.cena.mare.cor); // o clima do evento passa por ela como pelo chão
  }
}
