import { tocar } from '../sistemas/som.js';

const MAXIMO = 12; // de pé ao mesmo tempo; o mais velho derrete
const RAIO = 18;
const DURA = 12;
const LONGE_DE_VOCE = 30;
const ENTRE = 50; // mais perto que isto, dois blocos fechariam a passagem
const CORPO = 5; // o seu, igual ao dos perigos
const EMPURRA = 360; // px/s: rápido o bastante para segurar quem corre, sem dar um salto
const DE_LADO = 55; // px/s que o bloco faz você escorregar quando bate bem de frente
const TRINCA = 2; // segundos finais
const SOBE = 0.22;
const QUEBRA = 0.3;
const ABRE = 0.2; // a cratera
const FECHA = 0.5;
const BASE = 15; // o pé do bloco fica abaixo do ponto que segura

/**
 * O que ocupa lugar no chão: blocos de gelo, crateras do Rei Gigante e paredes compridas com passagens.
 * Seguram você e a horda, mas nunca prendem, não ferem e deixam passar magias e projéteis.
 */
export class Barreiras {
  constructor(cena) {
    this.cena = cena;
    // Alguns a mais que o limite, para os que ainda estão se partindo.
    this.blocos = Array.from({ length: MAXIMO + 8 }, () => ({
      x: 0, y: 0, vivo: false, nasceu: 0, ate: 0, caiu: -1, inteiro: false, raio: RAIO, cratera: false,
      acesa: false, racha: false, // da cratera: serve de abrigo, ou vai prender o pé do Rei
      sprite: cena.add.image(0, 0, 'arte', 'bloco_0').setOrigin(0.5, 1).setVisible(false),
    }));
    this.segmentos = Array.from({ length: 3 }, () => {
      const s = { vivo: false, x: 0, y: 0, ux: 1, uy: 0, comprimento: 0, meiaLargura: 0, vaos: [], meia: 0, ate: 0, retirar: () => { s.vivo = false; } };
      return s;
    });
    this.quantos = 0; // de pé, contando as crateras
    this.crateras = 0;
    // Tudo o que é usado por quadro nasce aqui, uma vez.
    this.ponto = { x: 0, y: 0 };
    this.achado = { bloco: null, t: 0 };
    this.atual = null;
    this.passo = 0;
    this.tirarDoBloco = (e) => this.segurar(e, false);
    this.tirarDoSegmento = (e) => this.segurar(e, true);
  }

  /** Ergue um bloco. Devolve null em cima de você ou colado em outro. */
  erguer(x, y) {
    const { jogador, estado } = this.cena;
    if (Math.hypot(x - jogador.x, y - jogador.y) < LONGE_DE_VOCE) return null;
    let velho = null;
    let livre = null;
    for (const b of this.blocos) {
      if (!b.vivo) { if (!livre || b.caiu < livre.caiu) livre = b; continue; }
      if (Math.hypot(x - b.x, y - b.y) < ENTRE) return null;
      if (!b.cratera && (!velho || b.nasceu < velho.nasceu)) velho = b;
    }
    if (this.quantos - this.crateras >= MAXIMO) this.derreter(velho, false);
    return this.ocupar(livre, x, y, RAIO, DURA, false);
  }

  ocupar(b, x, y, raio, dura, cratera) {
    const { tempo } = this.cena.estado;
    Object.assign(b, { x, y, raio, cratera, vivo: true, nasceu: tempo, ate: tempo + dura, caiu: -1, acesa: false, racha: false });
    b.sprite.setOrigin(0.5, cratera ? 0.5 : 1).setScale(1).setAlpha(1);
    this.quantos++;
    if (cratera) this.crateras++;
    return b;
  }

  /** Um buraco com a borda em pé. Nasce mesmo com você em cima: a borda empurra para fora. Devolve null perto demais de outro. Com "maximo" abertos, o mais velho se fecha. */
  cratera(x, y, { raio, dura, entre, maximo }) {
    let velho = null;
    let livre = null;
    for (const b of this.blocos) {
      if (!b.vivo) { if (!livre || b.caiu < livre.caiu) livre = b; continue; }
      if (Math.hypot(x - b.x, y - b.y) < entre) return null;
      // A que abriga você, ou que vai prender o pé, não dá lugar a nenhuma outra.
      if (b.cratera && !b.acesa && !b.racha && (!velho || b.nasceu < velho.nasceu)) velho = b;
    }
    if (this.crateras >= maximo) { if (!velho) return null; this.derreter(velho, false); }
    if (!(livre ??= velho)) return null;
    this.cena.efeitos.fagulhas('gelo', 7, x, y, 90);
    tocar('crateraAbre', livre);
    return this.ocupar(livre, x, y, raio, dura, true);
  }

  /** A cratera aberta mais perto deste ponto, ou null. */
  crateraPerto(x, y, alcance = Infinity) {
    let melhor = null;
    let menor = alcance;
    if (this.crateras) for (const b of this.blocos) if (b.vivo && b.cratera) { const d = Math.hypot(x - b.x, y - b.y); if (d <= menor) { menor = d; melhor = b; } }
    return melhor;
  }

  /** Tira o bloco do caminho: partido em pedaços ou só derretido. */
  derreter(bloco, quebra = true) {
    if (!bloco?.vivo) return;
    bloco.vivo = false;
    bloco.caiu = this.cena.estado.tempo;
    bloco.inteiro = !quebra;
    this.quantos--;
    if (bloco.cratera) this.crateras--;
    if (!quebra) { if (bloco.cratera) tocar('crateraFecha', bloco); return; }
    this.cena.efeitos.fagulhas('gelo', 8, bloco.x, bloco.y, 100);
    tocar('blocoQuebra', bloco);
  }

  /** Este bloco não some antes de tantos segundos: algo que a tela já mostrou conta com ele. */
  manter(bloco, tempo) { bloco.ate = Math.max(bloco.ate, this.cena.estado.tempo + tempo); }

  /**
   * Parede de (x, y) a (x2, y2). "vaos" são as distâncias, desde o começo, do meio de cada passagem, com "meia" para cada lado.
   * Quem pede desenha a parede e chama retirar() quando ela some.
   */
  segmento({ x, y, x2, y2, largura, vaos = [], meia = 0, tempo }) {
    const s = this.segmentos.find((o) => !o.vivo) ?? this.segmentos[0];
    const d = Math.hypot(x2 - x, y2 - y) || 1;
    return Object.assign(s, { vivo: true, x, y, ux: (x2 - x) / d, uy: (y2 - y) / d, comprimento: d, meiaLargura: largura / 2, vaos, meia, ate: this.cena.estado.tempo + tempo });
  }

  limpar() {
    for (const b of this.blocos) { b.vivo = false; b.caiu = -1; b.sprite.setVisible(false); }
    for (const s of this.segmentos) s.vivo = false;
    this.quantos = 0;
    this.crateras = 0;
  }

  /** Primeiro bloco que uma faixa encontra, e em que parte dela (0 a 1) o encontro acontece. O mesmo objeto é reaproveitado. */
  blocoNaLinha(x, y, x2, y2, largura) {
    if (!this.quantos) return null;
    const d = Math.hypot(x2 - x, y2 - y) || 1;
    const ux = (x2 - x) / d;
    const uy = (y2 - y) / d;
    this.achado.bloco = null;
    this.achado.t = 1;
    for (const b of this.blocos) {
      if (!b.vivo) continue;
      const alcance = largura / 2 + b.raio;
      const frente = (b.x - x) * ux + (b.y - y) * uy;
      const lado = Math.abs((b.y - y) * ux - (b.x - x) * uy);
      if (frente <= 0 || lado >= alcance) continue;
      let t = (frente - Math.sqrt(alcance * alcance - lado * lado)) / d;
      // Já encostado: só conta se estiver na frente. Raspar de lado não segura.
      if (t < 0) { if (frente < lado) continue; t = 0; }
      if (t > this.achado.t) continue;
      this.achado.bloco = b;
      this.achado.t = t;
    }
    return this.achado.bloco ? this.achado : null;
  }

  // Quem fica de fora

  /** Leva p para fora do bloco. Devolve true se ele estava dentro. */
  foraDoBloco(b, p, corpo) {
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const d = Math.hypot(dx, dy);
    const limite = b.raio + corpo;
    if (d >= limite) return false;
    if (d < 0.01) p.y = b.y + limite;
    else { p.x = b.x + (dx / d) * limite; p.y = b.y + (dy / d) * limite; }
    return true;
  }

  foraDoSegmento(s, p, corpo) {
    const rx = p.x - s.x;
    const ry = p.y - s.y;
    let c = rx * s.ux + ry * s.uy;
    let l = ry * s.ux - rx * s.uy;
    const limite = s.meiaLargura + corpo;
    if (c <= -limite || c >= s.comprimento + limite || Math.abs(l) >= limite) return false;
    const preso = Math.max(0, Math.min(s.comprimento, c));
    if (preso !== c) { // as pontas são redondas
      const d = Math.hypot(c - preso, l);
      if (d >= limite) return false;
      c = preso + ((c - preso) / d) * limite;
      l = (l / d) * limite;
    } else {
      let beira = Infinity;
      let volta = c;
      for (const v of s.vaos) {
        const passou = Math.abs(c - v) - s.meia;
        if (passou < 0) return false;
        if (passou < beira) { beira = passou; volta = v + Math.sign(c - v) * s.meia; }
      }
      // Quem raspa na beira da passagem volta para ela, em vez de ser jogado para um dos lados.
      if (beira < limite - Math.abs(l)) c = volta;
      else l = l < 0 ? -limite : limite;
    }
    p.x = s.x + s.ux * c - s.uy * l;
    p.y = s.y + s.uy * c + s.ux * l;
    return true;
  }

  /** Leva p para fora de tudo, em duas passadas. Devolve true se tocou em algo. */
  desviar(p, corpo = CORPO) {
    let tocou = false;
    for (let vez = 0; vez < 2; vez++) {
      if (this.quantos) for (const b of this.blocos) if (b.vivo && this.foraDoBloco(b, p, corpo)) tocou = true;
      for (const s of this.segmentos) if (s.vivo && this.foraDoSegmento(s, p, corpo)) tocou = true;
    }
    return tocou;
  }

  /** Um corpo cabe neste ponto? */
  cabe(x, y, corpo = CORPO) {
    for (const b of this.blocos) if (b.vivo && Math.hypot(x - b.x, y - b.y) < b.raio + corpo - 0.5) return false;
    const { ponto } = this;
    const { x: antesX, y: antesY } = ponto;
    let livre = true;
    for (const s of this.segmentos) {
      ponto.x = x;
      ponto.y = y;
      if (s.vivo && this.foraDoSegmento(s, ponto, corpo - 0.5)) { livre = false; break; }
    }
    ponto.x = antesX;
    ponto.y = antesY;
    return livre;
  }

  /** Acontece mesmo no Tempo Parado, mas aí só você se move. */
  avancar(dt, parado = false) {
    const { tempo } = this.cena.estado;
    let paredes = 0;
    for (const s of this.segmentos) if (s.vivo && (s.vivo = tempo < s.ate)) paredes++;
    if (this.quantos) for (const b of this.blocos) if (b.vivo && tempo >= b.ate) this.derreter(b, false);
    if (!paredes && !this.quantos) return;
    this.segurarVoce(dt);
    if (parado) return;
    const { horda } = this.cena;
    this.passo = EMPURRA * dt;
    if (this.quantos) for (const b of this.blocos) if (b.vivo) { this.atual = b; horda.noCirculo(b.x, b.y, b.raio, this.tirarDoBloco); }
    for (const s of this.segmentos) {
      if (!s.vivo) continue;
      this.atual = s;
      horda.naFaixa(s.x, s.y, s.x + s.ux * s.comprimento, s.y + s.uy * s.comprimento, s.meiaLargura * 2, this.tirarDoSegmento);
    }
  }

  /** Encostar faz deslizar de lado. Espremido entre duas coisas, você passa: melhor atravessar do que ficar preso. */
  segurarVoce(dt) {
    const { jogador: j } = this.cena;
    if (j.passaPorCima ?? j.esquivando > 0) return;
    const p = this.ponto;
    p.x = j.x;
    p.y = j.y;
    if (!this.desviar(p) || !this.cabe(p.x, p.y)) return;
    const dx = p.x - j.x;
    const dy = p.y - j.y;
    const d = Math.hypot(dx, dy);
    if (d < 0.001) return;
    const nx = dx / d;
    const ny = dy / d;
    const anda = Math.min(d, EMPURRA * dt);
    j.x += nx * anda;
    j.y += ny * anda;
    // No gelo, o que ia contra a parede se perde; o resto continua de lado.
    const contra = j.vx * nx + j.vy * ny;
    if (contra < 0) { j.vx -= contra * nx; j.vy -= contra * ny; }
    const frente = j.dir.x * nx + j.dir.y * ny;
    if (frente > -0.9 || !this.quantos) return;
    const lado = (j.dir.y * nx - j.dir.x * ny < 0 ? -1 : 1) * DE_LADO * dt;
    p.x = j.x - ny * lado;
    p.y = j.y + nx * lado;
    for (const s of this.segmentos) if (s.vivo && this.foraDoSegmento(s, p, CORPO)) return; // numa parede reta não há para onde escorregar
    j.x = p.x;
    j.y = p.y;
  }

  segurar(e, parede) {
    if (e.tipo.chefe || e.tipo.voa || e.suspenso) return;
    const p = this.ponto;
    p.x = e.x;
    p.y = e.y;
    const corpo = e.raio * 0.6;
    if (!(parede ? this.foraDoSegmento(this.atual, p, corpo) : this.foraDoBloco(this.atual, p, corpo))) return;
    const dx = p.x - e.x;
    const dy = p.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const anda = Math.min(d, this.passo) / d;
    // Um pouco para o lado também, para a fila não parar bem atrás do bloco.
    const gira = parede ? 0 : (e.serie & 1 ? 0.25 : -0.25);
    e.x += (dx - dy * gira) * anda;
    e.y += (dy + dx * gira) * anda;
  }

  desenhar(tempo) {
    const { jogador } = this.cena;
    for (const b of this.blocos) {
      const s = b.sprite;
      if (!b.vivo && b.caiu < 0) continue;
      if (b.cratera) { this.desenharCratera(b, s, tempo); continue; }
      if (!b.vivo) {
        const f = (tempo - b.caiu) / QUEBRA;
        if (f >= 1 || f < 0) { b.caiu = -1; s.setVisible(false); continue; }
        if (b.inteiro) s.setScale(1, 1 - f).setAlpha(1 - f);
        else s.setFrame(`bloco_m${Math.min(2, Math.floor(f * 3))}`).setScale(1).setAlpha(1);
        continue;
      }
      const idade = tempo - b.nasceu;
      const resta = b.ate - tempo;
      // Sobe passando um pouco da altura e assenta.
      const f = Math.min(1, idade / SOBE);
      const altura = f < 1 ? f * (1.9 - 0.9 * f) * (1 + 0.12 * Math.sin(f * Math.PI)) : 1;
      s.setFrame(resta < TRINCA ? 'bloco_1' : 'bloco_0').setPosition(Math.round(b.x), Math.round(b.y + BASE)).setScale(1, altura)
        .setAlpha(resta < 0.8 && Math.floor(resta * 12) % 2 ? 0.6 : 1).setDepth(9.8 + Math.max(-0.08, Math.min(0.08, (b.y - jogador.y) / 4000))).setVisible(true);
    }
  }

  /** O buraco fica no chão, embaixo de todos: abre num estalo, acende quando serve a você e, no fim, a neve o cobre. */
  desenharCratera(b, s, tempo) {
    if (!b.vivo) {
      const f = (tempo - b.caiu) / FECHA;
      if (f >= 1 || f < 0) { b.caiu = -1; s.setVisible(false); } else s.setFrame('cratera_0').setScale(1 - f * 0.6).setAlpha(1 - f);
      return;
    }
    const f = Math.min(1, (tempo - b.nasceu) / ABRE);
    const resta = b.ate - tempo;
    const treme = b.racha && Math.floor(tempo * 24) % 2 ? 1 : 0;
    // Prestes a prender o pé, alterna o azul com a rachadura: é o que diz "vai ceder".
    const quadro = b.racha ? (Math.floor(tempo * 9) % 3 ? 'cratera_2' : 'cratera_1') : b.acesa ? 'cratera_1' : 'cratera_0';
    const pulsa = b.acesa || b.racha ? 1 + 0.05 * Math.sin(tempo * 9) : 1;
    s.setFrame(quadro).setPosition(Math.round(b.x) + treme, Math.round(b.y)).setScale((f < 1 ? f * (2.2 - 1.2 * f) : 1) * pulsa)
      .setAlpha(resta < TRINCA ? 0.45 + 0.55 * (resta / TRINCA) : 1).setDepth(1).setVisible(true);
  }
}
