import { COR } from '../arte/paleta.js';
import { opcoes } from './opcoes.js';
import { tremorDe } from './tela.js';
import { danoEmNumero } from './numeros.js';
import { CONTRASTE } from '../dados/contraste.js';
import { Impacto } from './impacto.js';
import { Restos } from './restos.js';
import { BAQUE, MARCA_DA_ANIMACAO } from '../dados/impacto.js';

const CORTE_MINIMO = 84;
const AFINA = 0.1; // segundos que um corte leva para sumir

const MAX_NUMEROS = 60;
const NUMEROS_POR_QUADRO = 9; // com a horda inteira ferida de uma vez, mais do que isso tampa a cena
const JANELA_SOMA = 0.4; // golpes seguidos viram um número que cresce
const ECO = { escala: 1.16, alfa: 0.36, demora: 1.35, camada: 4.6, luz: true }; // o reflexo no chão das magias no último nível

/** Números de dano, explosões, partículas, tremor e pausa de impacto. */
export class Efeitos {
  constructor(cena) {
    this.cena = cena;
    this.congelado = 0;
    this.relogio = 0;
    this.apice = false; // o poder da vez está no último nível
    this.apertado = false; // a tela está cheia, e o contraste pediu menos enfeite
    this.ultimoPeso = -9;
    this.impacto = new Impacto(cena);
    this.restos = new Restos(cena);

    this.numeros = Array.from({ length: MAX_NUMEROS }, () => ({
      texto: cena.add.bitmapText(0, 0, 'fonteContorno', '').setDepth(30).setVisible(false).setOrigin(0.5),
      vida: 0, x: 0, y: 0, valor: 0, critico: false, dono: null,
    }));
    this.proximoNumero = 0;
    this.numerosNovos = 0;

    this.explosoes = Array.from({ length: 32 }, () => ({
      sprite: cena.add.image(0, 0, 'explosao', 0).setDepth(12).setVisible(false), t: -1,
    }));
    this.proximaExplosao = 0;
    this.anims = Array.from({ length: 100 }, () => ({ sprite: cena.add.image(0, 0, 'explosao', 0).setVisible(false), t: -1 }));
    this.proximaAnim = 0;
    this.raios = [];
    this.cortes = [];
    this.fio = cena.add.graphics().setDepth(CONTRASTE.nitida);
    this.traco = cena.add.graphics().setDepth(15);
    this.imagens = Array.from({ length: 40 }, () => ({ sprite: cena.add.image(0, 0, cena.folha, cena.quadro('corre_1')).setVisible(false).setDepth(14), vida: 0 }));
    this.proximaImagem = 0;
    this.quedas = Array.from({ length: 80 }, () => ({ sprite: cena.add.image(0, 0, 'arte', 'slime_m0').setVisible(false).setDepth(9.6), t: -1, quadros: null, duracao: 1, x: 0, y: 0, vx: 0, vy: 0, salto: 0 }));
    this.proximaQueda = 0;
    this.onda = { sprite: cena.add.image(0, 0, 'onda', 0).setDepth(13).setVisible(false), t: -1 };

    // 170 + 120 + 60 + 50 = limite de 400 partículas
    const base = { emitting: false, frame: 'ponto' };
    this.fogo = cena.add.particles(0, 0, 'arte', {
      ...base, maxAliveParticles: 170, lifespan: { min: 180, max: 420 }, speed: { min: 20, max: 90 },
      scale: { start: 1, end: 0.5 }, tint: [0xffc23c, 0xff7a2c, 0xc8322c],
    }).setDepth(11.9);
    this.pedacos = cena.add.particles(0, 0, 'arte', {
      ...base, maxAliveParticles: 120, lifespan: { min: 220, max: 480 }, speed: { min: 30, max: 110 },
      scale: { start: 1.5, end: 0.5 }, tint: [0x9d9ac8, 0x6f6a9c, 0x6fe8d0],
    }).setDepth(9);
    this.luz = cena.add.particles(0, 0, 'arte', {
      ...base, frame: 'faisca', maxAliveParticles: 60, lifespan: { min: 300, max: 700 }, speed: { min: 40, max: 130 },
      tint: [0xfff2b0, 0xffd35c, 0xffffff],
    }).setDepth(21);
    this.sombras = cena.add.particles(0, 0, 'arte', {
      ...base, maxAliveParticles: 50, lifespan: { min: 300, max: 600 }, speed: { min: 15, max: 60 }, gravityY: -120,
      scale: { start: 2, end: 0.5 }, tint: [0xb070ff, 0x6a34b8, 0xff9af4],
    }).setDepth(12);
  }

  numero(alvo, valor, critico, cor) {
    if (!opcoes.numeros) return;
    const atual = alvo.numero;
    let n;
    if (atual && atual.dono === alvo && atual.vida > 0 && this.relogio - atual.nasceu < JANELA_SOMA) {
      n = atual;
      n.valor += valor;
      n.critico ||= critico;
    } else {
      if (this.apertado && alvo.tipo && !alvo.tipo.chefe && !alvo.elite && (!critico || this.numeros.filter((q) => q.vida > 0).length >= CONTRASTE.numeros)) return;
      if (!critico && !alvo.tipo?.chefe && !alvo.elite && this.numerosNovos >= NUMEROS_POR_QUADRO) return;
      this.numerosNovos++;
      n = this.numeros[this.proximoNumero];
      this.proximoNumero = (this.proximoNumero + 1) % MAX_NUMEROS;
      Object.assign(n, { valor, critico, dono: alvo, x: alvo.x + (Math.random() - 0.5) * 8, y: alvo.y - 12, nasceu: this.relogio });
      alvo.numero = n;
    }
    n.vida = 0.55;
    const fonte = n.critico ? 'fonteContorno2' : 'fonteContorno';
    if (n.texto.font !== fonte) n.texto.setFont(fonte);
    n.texto.setText(danoEmNumero(n.valor)).setTint(n.critico ? COR.ouro : cor).setVisible(true);
  }

  explosao(x, y, raio, treme = true) {
    const e = this.explosoes[this.proximaExplosao];
    this.proximaExplosao = (this.proximaExplosao + 1) % this.explosoes.length;
    e.t = 0;
    e.sprite.setPosition(Math.round(x), Math.round(y)).setScale(raio / 32).setAngle(Math.floor(Math.random() * 4) * 90).setFrame(0).setVisible(true);
    this.fogo.explode(6, x, y);
    this.impacto.marcar('fogo', x, y, raio * 0.8);
    if (treme) this.tremer(1.5, 90);
  }

  /** Toca uma animação de textura inteira. "seguir" prende o efeito a um objeto com x e y. */
  anim(textura, quadros, x, y, dados = {}) {
    const { escala = 1, duracao = 0.26, camada = 12, eco = true, marca = true } = dados;
    // No último nível, a mesma forma acende o chão por baixo de todos, maior e mais lenta.
    if (this.apice && eco && !this.apertado && camada < 18) this.soltarAnim(textura, quadros, x, y, { ...dados, ...ECO, escala: escala * ECO.escala, duracao: duracao * ECO.demora });
    this.soltarAnim(textura, quadros, x, y, dados);
    const desenho = marca && camada < 18 && MARCA_DA_ANIMACAO[textura];
    if (desenho) this.impacto.marcar(desenho[0], x, y, desenho[1] * escala);
  }

  soltarAnim(textura, quadros, x, y, { escala = 1, angulo = 0, duracao = 0.26, camada = 12, espelhar = false, inverter = false, seguir = null, alfa = 1, luz = false, de = 0 }) {
    const a = this.anims[this.proximaAnim];
    this.proximaAnim = (this.proximaAnim + 1) % this.anims.length;
    Object.assign(a, { t: (de / quadros) * duracao, quadros, duracao, seguir }); // "de": o quadro em que começa
    a.sprite.setTexture(textura, de).setPosition(Math.round(x), Math.round(y)).setScale(escala).setRotation(angulo)
      .setFlip(inverter, espelhar).setDepth(camada).setAlpha(alfa).setBlendMode(luz ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL).setVisible(true);
  }

  /** Um golpe entrou: clarão, corpo que cede e a cor do elemento. */
  acertar(e, valor, fonte, ox, oy, critico) { this.impacto.acertar(e, valor, fonte, ox, oy, critico); }

  quebrar(e) { this.impacto.quebrar(e); }

  /** Alguém da horda foi vencido: o último elemento que o feriu decide como ele acaba. */
  fim(e, fonte) { this.restos.cair(e, fonte); }

  limpar() { this.impacto.limpar(); this.restos.limpar(); }

  marcar(elemento, x, y, raio) { this.impacto.marcar(elemento, x, y, raio); }

  fagulhas(elemento, n, x, y, forca) { this.impacto.fagulhas(elemento, n, x, y, forca); }

  coice(angulo, pixels) { this.impacto.coice(angulo, pixels); }

  /** Segura o jogo por um instante num golpe pesado e diz se segurou. Raro de propósito: seguido, pareceria travamento. */
  peso(ms) {
    if (this.relogio - this.ultimoPeso < BAQUE.entre) return false;
    this.ultimoPeso = this.relogio;
    this.congelar(ms);
    return true;
  }

  /** A queda desenhada quadro a quadro: chefes, montes de ossos e quem some sem ser vencido. Voa para o lado do golpe; "parado" o deixa no lugar. */
  queda(e, parado = false) {
    const { morte } = e.visual;
    if (!morte.length) return;
    const q = this.quedas[this.proximaQueda];
    this.proximaQueda = (this.proximaQueda + 1) % this.quedas.length;
    const { sprite: s } = e;
    const impulso = parado || e.tipo.chefe ? 0 : Math.hypot(e.kx, e.ky);
    const f = Math.min(1.1, 210 / (impulso || 1));
    Object.assign(q, { t: 0, quadros: morte, duracao: e.tipo.chefe ? 1.1 : e.elite ? 0.45 : 0.32, x: s.x, y: s.y, vx: impulso ? e.kx * f : 0, vy: impulso ? e.ky * f : 0, salto: Math.min(11, impulso * 0.07) });
    q.sprite.setFrame(morte[0]).setPosition(s.x, s.y).setFlipX(s.flipX).setScale(e.escala).setTint(e.gelo ? 0x9fdcff : 0xffffff).setVisible(true);
  }

  /** Raio em zigue-zague entre dois pontos. "grossura" conta os pixels de cor de cada lado do miolo. "nitido": o contraste não o apaga. */
  raio(x1, y1, x2, y2, cor = 0xffe14a, duracao = 0.16, grossura = 1, nitido = false) {
    if (this.raios.length < 60) this.raios.push({ x1, y1, x2, y2, cor, vida: duracao, grossura, nitido });
  }

  /** Corte reto e claro de um ponto ao outro, fino nas pontas. Fica inteiro e some afinando, no fim da vida. */
  corte(x1, y1, x2, y2, cor = 0xffd23c, duracao = 0.2, meia = 4) {
    if (this.cortes.length < 40) this.cortes.push({ x1, y1, x2, y2, cor, vida: duracao, meia });
  }

  desenharCorte({ x1, y1, x2, y2, cor, vida, meia }) {
    const d = Math.hypot(x2 - x1, y2 - y1) || 1;
    const [ux, uy] = [(x2 - x1) / d, (y2 - y1) / d];
    const largo = meia * Math.min(1, vida / AFINA);
    const [mx, my] = [x1 + (x2 - x1) * 0.6, y1 + (y2 - y1) * 0.6]; // mais largo perto de quem levou
    for (const [k, tinta] of [[1, cor], [0.5, 0xffffff]]) {
      const l = Math.max(0.8, largo * k);
      const sobra = Math.max(7, (CORTE_MINIMO - d) / 2) * (0.6 + 0.4 * k); // as pontas passam do alvo: entre vizinhos colados, ele ainda se lê como um corte
      const [ax, ay, bx, by] = [x1 - ux * sobra, y1 - uy * sobra, x2 + ux * sobra, y2 + uy * sobra];
      this.fio.fillStyle(tinta, 1).fillTriangle(ax, ay, mx - uy * l, my + ux * l, mx + uy * l, my - ux * l).fillTriangle(bx, by, mx - uy * l, my + ux * l, mx + uy * l, my - ux * l);
    }
  }

  /** Imagem residual do herói em uma cor só. "quadro" é a pose, sem o nome dele. */
  imagem(x, y, cor, { quadro = 'corre_1', espelhar = false, duracao = 0.22, alfa = 0.8 } = {}) {
    const i = this.imagens[this.proximaImagem];
    this.proximaImagem = (this.proximaImagem + 1) % this.imagens.length;
    i.vida = duracao;
    i.sprite.setFrame(this.cena.quadro(quadro)).setPosition(Math.round(x), Math.round(y) - 6).setFlipX(espelhar).setTint(cor)
      .setTintMode(Phaser.TintModes.FILL).setAlpha(alfa).setVisible(true);
  }

  desenharRaio(r) {
    const { x1, y1, x2, y2, grossura: g } = r;
    const miolo = g * 2 - 1;
    const tela = r.nitido ? this.fio : this.traco;
    const dist = Math.hypot(x2 - x1, y2 - y1);
    const nx = -(y2 - y1) / (dist || 1);
    const ny = (x2 - x1) / (dist || 1);
    const partes = Math.max(2, Math.ceil(dist / 14));
    let ax = x1;
    let ay = y1;
    for (let i = 1; i <= partes; i++) {
      const f = i / partes;
      const desvio = i === partes ? 0 : (Math.random() - 0.5) * 12;
      const bx = x1 + (x2 - x1) * f + nx * desvio;
      const by = y1 + (y2 - y1) * f + ny * desvio;
      const passos = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / 2));
      for (let k = 0; k < passos; k++) {
        const px = Math.round(ax + (bx - ax) * k / passos);
        const py = Math.round(ay + (by - ay) * k / passos);
        tela.fillStyle(r.cor).fillRect(px - g, py - g, g * 2 + 1, g * 2 + 1);
        tela.fillStyle(0xffffff).fillRect(px - g + 1, py - g + 1, miolo, miolo);
      }
      ax = bx;
      ay = by;
    }
  }

  ondaDeMagia(x, y, duracao) {
    this.onda.t = 0;
    this.onda.duracao = duracao;
    this.onda.sprite.setPosition(Math.round(x), Math.round(y)).setFrame(0).setVisible(true);
    this.luz.explode(16, x, y);
    this.tremer(3, 180);
  }

  /** Tremor em pixels. Um novo tremor não soma com o que já acontece. */
  tremer(pixels, ms) {
    if (opcoes.tremor) this.cena.cameras.main.shake(ms, tremorDe(pixels / 640));
  }

  congelar(ms) {
    this.congelado = Math.max(this.congelado, ms / 1000);
  }

  avancar(dt) {
    this.relogio += dt;
    this.numerosNovos = 0;
    this.restos.avancar(dt);
    if (this.impacto.avancar(dt) && this.peso(BAQUE.para)) this.tremer(2, 130);
    for (const n of this.numeros) {
      if (n.vida <= 0) continue;
      n.vida -= dt;
      n.y -= 26 * dt;
      if (n.vida <= 0) n.texto.setVisible(false);
      else n.texto.setPosition(Math.round(n.x), Math.round(n.y));
    }
    for (const e of this.explosoes) {
      if (e.t < 0) continue;
      e.t += dt;
      const q = Math.floor(e.t / 0.045);
      if (q > 6) { e.t = -1; e.sprite.setVisible(false); } else e.sprite.setFrame(q);
    }
    for (const c of this.quedas) {
      if (c.t < 0) continue;
      c.t += dt;
      const q = Math.floor((c.t / c.duracao) * c.quadros.length);
      if (q >= c.quadros.length) { c.t = -1; c.sprite.setVisible(false); continue; }
      c.sprite.setFrame(c.quadros[q]);
      if (!c.salto) continue;
      const freio = Math.exp(-5 * dt);
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vx *= freio;
      c.vy *= freio;
      c.sprite.setPosition(Math.round(c.x), Math.round(c.y - c.salto * Math.sin(Math.PI * Math.min(1, c.t / c.duracao * 1.25))));
    }
    for (const a of this.anims) {
      if (a.t < 0) continue;
      a.t += dt;
      const q = Math.floor((a.t / a.duracao) * a.quadros);
      if (q >= a.quadros) { a.t = -1; a.sprite.setVisible(false); continue; }
      a.sprite.setFrame(q);
      if (a.seguir) a.sprite.setPosition(Math.round(a.seguir.x), Math.round(a.seguir.y));
    }
    for (const i of this.imagens) {
      if (i.vida > 0 && (i.vida -= dt) <= 0) i.sprite.setVisible(false);
    }
    for (let i = this.raios.length - 1; i >= 0; i--) {
      if ((this.raios[i].vida -= dt) <= 0) this.raios.splice(i, 1);
    }
    for (let i = this.cortes.length - 1; i >= 0; i--) if ((this.cortes[i].vida -= dt) <= 0) this.cortes.splice(i, 1);
    if (this.onda.t >= 0) {
      this.onda.t += dt;
      const q = Math.floor((this.onda.t / this.onda.duracao) * 8);
      if (q > 7) { this.onda.t = -1; this.onda.sprite.setVisible(false); } else this.onda.sprite.setFrame(q);
    }
  }

  desenhar() {
    this.impacto.desenhar();
    this.restos.desenhar();
    this.traco.clear();
    this.fio.clear();
    for (const c of this.cortes) this.desenharCorte(c);
    for (const r of this.raios) this.desenharRaio(r);
  }
}
