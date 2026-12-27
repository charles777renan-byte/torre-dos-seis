import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';
import { semente } from '../arte/pisos.js';
import { porApresentar, registrarDica } from '../sistemas/salvamento.js';
import { ambientar } from '../sistemas/musica.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { opcoes } from '../sistemas/opcoes.js';
import { tocar } from '../sistemas/som.js';
import { texto } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, pano, botao, navegar } from './pecas.js';
import { festa } from './festa.js';
import { TELA, tremorDe } from '../sistemas/tela.js';

const BATIDAS = [0.3, 0.62]; // alguém bate do outro lado
const QUEBRA = 0.95;
const PASSO = 0.95; // quanto dura a saída do espelho
const REVELA = QUEBRA + PASSO;
const PROTECAO = 0.6; // para ninguém pular a tela sem querer
const VIDRO = { fundo: 0x1a2c4a, escuro: 0x2c4c70, sombra: 0x47789c, meio: 0x7aaecb, claro: 0xb4dcec, luz: 0xf2fbff };
const ESTANHO = [0xdfe4f0, 0xb4bacb, 0x7c839b, 0x4c5169]; // a moldura do Reflexo, da luz para a sombra
const VAO = { x: 70, y: 48, l: 108, a: 236 }; // o vidro, por dentro da moldura; o alto é um arco
const ARCO = VAO.l / 2;
const CENTRO = VAO.x + ARCO;
const GOLPE = { x: 122, y: 178 }; // onde o vidro se parte
const PISO = 296;
const COLUNA = 322; // onde começam os textos

/** Distância até a borda do vidro: negativa por dentro, positiva na moldura. */
function daBorda(x, y) {
  const alto = VAO.y + ARCO;
  if (y < alto) return Math.hypot(x - CENTRO, y - alto) - ARCO;
  return Math.max(Math.abs(x - CENTRO) - ARCO, y - VAO.y - VAO.a);
}

/** Onde o raio que sai do golpe encontra a borda do vidro. */
function naBorda(a) {
  let t = 0;
  while (daBorda(GOLPE.x + Math.cos(a) * t, GOLPE.y + Math.sin(a) * t) < 0) t++;
  return { x: GOLPE.x + Math.cos(a) * t, y: GOLPE.y + Math.sin(a) * t };
}

/** O vidro em cacos: os do meio voam, os da beirada ficam presos na moldura. */
function partirVidro() {
  const r = semente(41);
  const cantos = [0, 1].map((i) => Math.atan2(VAO.y + VAO.a - GOLPE.y, VAO.x + VAO.l * i - GOLPE.x));
  const angulos = [...cantos, ...Array.from({ length: 14 }, (_, i) => -Math.PI + (i + 0.2 + r() * 0.6) * (Math.PI / 7))].sort((a, b) => a - b);
  const borda = angulos.map(naBorda);
  const meio = borda.map((b) => { const k = 0.66 + r() * 0.26; return { x: GOLPE.x + (b.x - GOLPE.x) * k, y: GOLPE.y + (b.y - GOLPE.y) * k }; });
  const tons = [VIDRO.meio, VIDRO.sombra, VIDRO.claro, VIDRO.sombra, VIDRO.escuro];
  const soltos = [];
  const presos = [];
  angulos.forEach((_, i) => {
    const j = (i + 1) % angulos.length;
    presos.push({ pontos: [meio[i], borda[i], borda[j], meio[j]], cor: tons[(i * 3) % 5] });
    const q = 0.45 + r() * 0.2;
    const corte = [meio[i], meio[j]].map((m) => ({ x: GOLPE.x + (m.x - GOLPE.x) * q, y: GOLPE.y + (m.y - GOLPE.y) * q }));
    for (const pontos of [[GOLPE, ...corte], [corte[0], meio[i], meio[j]], [corte[0], meio[j], corte[1]]]) soltos.push({ pontos, cor: tons[(i * 2 + soltos.length) % 5] });
  });
  for (const c of soltos) {
    c.x = c.pontos.reduce((s, p) => s + p.x, 0) / 3;
    c.y = c.pontos.reduce((s, p) => s + p.y, 0) / 3;
    c.forma = c.pontos.map((p) => ({ x: p.x - c.x, y: p.y - c.y }));
    Object.assign(c, { vx: (c.x - GOLPE.x) * 2.4 + 30 + r() * 130, vy: (c.y - GOLPE.y) * 1.6 - 60 - r() * 120, giro: (r() - 0.5) * 14, a: 0, chao: PISO + 4 + r() * 50, ate: 230 + r() * 80, parado: false });
  }
  return { soltos, presos };
}

/** Um herói sai do espelho partido. Abre uma vez por herói, depois da escadaria ou ao apertar Subir no início. */
export class Resgate extends Phaser.Scene {
  constructor() { super('Resgate'); }

  create({ jogo, volta = 'Vitoria' }) {
    Object.assign(this, { jogo, volta, id: porApresentar(), t: 0, batidas: 0, partido: false, pronto: Infinity });
    if (!this.id) { this.seguir(); return; }
    registrarDica(`resgate_${this.id}`);
    if (jogo) ambientar({ abafada: true });
    this.vidro = partirVidro();
    this.cameras.main.setBackgroundColor(0x0a0c1a); // no tremor, a borda não mostra o jogo parado atrás
    this.sala();
    this.espelho = this.add.graphics().setDepth(1);
    this.moldura = this.add.graphics().setDepth(2.5); // na frente até o herói atravessar
    this.corpo = this.add.image(0, 0, 'arte', `${this.id}_parada_0`).setDepth(2).setTint(VIDRO.fundo).setTintMode(Phaser.TintModes.FILL)
      .setCrop(16, 0, 60, 76); // o que passaria da moldura, do lado de fora, não aparece
    this.cacos = this.add.graphics().setDepth(3);
    this.clarao = this.add.rectangle(0, 0, TELA.width, TELA.height, VIDRO.luz, 0).setOrigin(0).setDepth(50);
    this.pintarMoldura();
    this.pintarEspelho();
    this.andar(0);
    const apertar = () => { if (this.t >= this.pronto) { tocar('confirmar'); this.seguir(); } else if (this.pronto === Infinity && this.t > 0.3) this.t = REVELA; };
    aoTeclar(this, { Enter: apertar, NumpadEnter: apertar, Space: apertar });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, apertar);
  }

  /** O salão no escuro, com os outros espelhos apagados nas paredes. */
  sala() {
    const { width, height } = TELA;
    const g = this.add.graphics();
    ret(g, 0, 0, width, height, 0x0a0c1a);
    ret(g, 0, 40, width, PISO - 40, 0x0e1122);
    ret(g, 0, 150, width, PISO - 150, 0x12162a);
    for (let i = 0; i < 6; i++) {
      const x = 8 + i * 112;
      if (i === 1) continue; // o espelho partido cobre este
      ret(g, x, 70, 60, 200, 0x1a1f36);
      ret(g, x + 4, 74, 52, 192, 0x141b30);
      for (let k = 0; k < 44; k++) ret(g, x + 8 + k, 180 - k * 2, 1, 26, 0x1b2740);
    }
    ret(g, 0, PISO - 8, width, 3, 0x232a44);
    ret(g, 0, PISO - 5, width, height - PISO + 5, 0x10142a);
    // Piso polido: as juntas se abrem para a frente.
    g.lineStyle(1, 0x1e2540);
    for (let i = -10; i <= 10; i++) g.lineBetween(320 + i * 46, PISO - 5, 320 + i * 92, height);
    for (const y of [304, 322, 348]) ret(g, 0, y, width, 1, 0x1e2540);
    // A luz do espelho se derrama no chão e chega até quem olha.
    this.luz = this.add.graphics().setAlpha(0);
    [[0xb4dcec, 0.14, 0], [0xb4dcec, 0.16, 12], [0xf2fbff, 0.2, 26]].forEach(([cor, alfa, d]) => this.luz.fillStyle(cor, alfa).fillPoints([{ x: VAO.x + d / 2, y: PISO }, { x: VAO.x + VAO.l - d / 2, y: PISO }, { x: 330 - d * 2, y: height }, { x: 40 + d * 2, y: height }], true));
  }

  /** A mesma moldura do Reflexo, vista de perto: estanho em arco, com o cristal no alto. Blocos de 3 px, como os do herói. */
  pintarMoldura() {
    const g = this.moldura;
    const bloco = (x, y, cor) => ret(g, x, y, 3, 3, cor);
    for (let y = VAO.y - 24; y < VAO.y + VAO.a + 24; y += 3) {
      for (let x = VAO.x - 24; x < VAO.x + VAO.l + 24; x += 3) {
        const d = daBorda(x + 1.5, y + 1.5);
        if (d < 0 || d >= 18) continue;
        const arco = y < VAO.y + ARCO;
        // De onde vem a luz: de cima e da esquerda.
        const claro = arco ? (-(x - CENTRO) * 0.6 - (y - VAO.y - ARCO) * 0.8) / ARCO : x < CENTRO ? 0.5 : -0.6;
        const tom = d < 3 ? 3 : d < 6 ? 2 : claro > 0.75 ? (d > 11 ? 0 : 1) : claro > 0.1 ? (d > 11 ? 1 : 2) : d > 11 ? 3 : 2;
        const pe = y > VAO.y + VAO.a;
        const junta = arco ? Math.floor((Math.atan2(y - VAO.y - ARCO, x - CENTRO) + 4) * 18) % 7 === 0 : pe ? x > VAO.x && x < VAO.x + VAO.l && (x - VAO.x) % 39 === 0 : (y - VAO.y) % 45 === 0;
        bloco(x, y, d >= 15 ? PEDRA.funda : d < 3 ? VIDRO.escuro : junta ? ESTANHO[3] : ESTANHO[pe && tom === 3 ? 2 : tom]);
      }
    }
    // Volutas quebradas dos dois lados do cristal
    for (const parte of [0, 1, 2]) for (const lado of [-1, 1]) for (let i = 0; i < 14; i++) {
      if (lado > 0 && i > 7 && i < 10) continue; // esta perdeu um pedaço
      const x = CENTRO - 4.5 + lado * (12 + i * 3);
      const y = 27 - Math.round((Math.sin(i / 3.6) * 15) / 3) * 3;
      if (!parte) ret(g, x - 3, y - 3, 15, 15, PEDRA.funda);
      else if (parte === 1) ret(g, x, y, 9, 9, ESTANHO[lado < 0 ? 2 : 3]);
      else ret(g, x, y, 9, 3, ESTANHO[lado < 0 ? 1 : 2]);
    }
    for (let i = -7; i <= 7; i++) {
      const m = (7 - Math.abs(i)) * 1.5;
      ret(g, CENTRO - m - 4, 23 + i * 3, m * 2 + 8, 3, PEDRA.funda);
      if (Math.abs(i) < 7) { ret(g, CENTRO - m, 23 + i * 3, m, 3, i < 0 ? VIDRO.luz : VIDRO.claro); ret(g, CENTRO, 23 + i * 3, m, 3, i < 0 ? VIDRO.meio : VIDRO.sombra); }
    }
  }

  pintarEspelho() {
    const g = this.espelho.clear();
    const tons = this.partido ? [VIDRO.claro, VIDRO.luz] : [VIDRO.sombra, VIDRO.meio];
    for (let y = VAO.y; y < VAO.y + VAO.a; y += 3) {
      const m = Math.sqrt(Math.max(0, ARCO ** 2 - Math.max(0, VAO.y + ARCO - y - 1.5) ** 2));
      ret(g, CENTRO - m, y, m * 2, 3, tons[0]);
      if (m > 12 && y > VAO.y + 9) ret(g, CENTRO - m + 9, y, m * 2 - 18, 3, tons[1]);
    }
    if (!this.partido) return;
    for (const { pontos, cor } of this.vidro.presos) {
      g.fillStyle(cor).fillPoints(pontos, true);
      g.lineStyle(1, VIDRO.luz, 0.9).lineBetween(pontos[0].x, pontos[0].y, pontos[3].x, pontos[3].y);
      g.lineStyle(1, VIDRO.escuro).lineBetween(pontos[0].x, pontos[0].y, pontos[1].x, pontos[1].y);
    }
  }

  /** Enquanto o vidro resiste, as rachaduras que se abrem a cada batida; depois, os cacos no ar e no chão. */
  pintarVidro() {
    const g = this.cacos.clear();
    const { soltos, presos } = this.vidro;
    if (!this.partido) {
      const forca = [0.92, 0.72, 0.5][this.batidas];
      for (const { pontos, cor } of [...presos, ...soltos]) {
        g.fillStyle(cor === VIDRO.claro || cor === VIDRO.meio ? VIDRO.escuro : VIDRO.fundo, forca).fillPoints(pontos, true);
        if (this.batidas) g.lineStyle(1, VIDRO.claro, 0.3 + this.batidas * 0.3).strokePoints(pontos, true);
      }
      return;
    }
    for (const c of soltos) {
      const [co, se] = [Math.cos(c.a), Math.sin(c.a)];
      const achata = c.parado ? 0.35 : 1; // no chão, visto de lado
      const pontos = c.forma.map((p) => ({ x: Math.round(c.x + (p.x * co - p.y * se) * 0.8), y: Math.round(c.y + (p.x * se + p.y * co) * 0.8 * achata) }));
      g.fillStyle(c.cor).fillPoints(pontos, true);
      g.lineStyle(1, VIDRO.luz, 0.8).lineBetween(pontos[0].x, pontos[0].y, pontos[1].x, pontos[1].y);
    }
  }

  /** p vai de 0 a 1: do fundo do espelho até a frente da sala. O tamanho muda em passos inteiros. */
  andar(p) {
    const escala = p < 0.34 ? 3 : p < 0.7 ? 4 : 5;
    const pe = PISO - 14 + p * 42;
    if (p >= 0.34) { this.moldura.setDepth(1); this.corpo.setCrop(); }
    this.corpo.setScale(escala).setPosition(Math.round(GOLPE.x + 2 + p * 98), Math.round(pe - 15 * escala));
  }

  quebrar() {
    this.partido = true;
    this.corpo.clearTint();
    this.corpo.setTintMode(Phaser.TintModes.MULTIPLY);
    this.pintarEspelho();
    tocar('espelhoQuebra');
    if (opcoes.tremor) this.cameras.main.shake(220, tremorDe(0.008));
  }

  voar(dt) {
    for (const c of this.vidro.soltos) {
      if (c.parado) continue;
      c.vy += 620 * dt;
      c.x = Math.min(c.ate, c.x + c.vx * dt); // o lado dos textos fica limpo
      c.y += c.vy * dt;
      c.a += c.giro * dt;
      if (c.y > c.chao) Object.assign(c, { y: c.chao, parado: true });
    }
  }

  /** O momento de festa: quem é, o que diz e o que muda ao subir com ele. */
  revelar() {
    this.pronto = this.t + PROTECAO;
    const h = HEROIS[this.id];
    const padrao = HEROIS[HEROI_PADRAO];
    this.andar(1);
    this.cacos.setDepth(1.5);
    festa(this, GOLPE.x, GOLPE.y, [h.cor, VIDRO.luz], { forca: 0.26, cristais: 40 });
    tocar('resgate');
    const g = this.add.graphics();
    const x = COLUNA;
    const nome = texto(this, x + 14, 17, h.nome, { escala: 4, contorno: true, cor: PEDRA.texto });
    pano(g, x, 20, nome.width + 34, 42);
    texto(this, x + 14, 71, h.titulo, { contorno: true, cor: PEDRA.ouro });
    painelDePedra(this, g, x, 92, 300, 56);
    texto(this, x + 14, 105, h.fala, { largura: 274, cor: PEDRA.texto });
    vaga(g, x, 158, 300, h.cor, PEDRA.ardosia, 42);
    texto(this, x + 12, 163, `Dom: ${h.dom.nome}`, { cor: h.cor });
    texto(this, x + 12, 179, h.dom.texto, { cor: PEDRA.texto });
    [['Vida', 'vida'], ['Velocidade', 'velocidade']].forEach(([rotulo, k], i) => {
      const cx = x + i * 153;
      vaga(g, cx, 208, 147, PEDRA.junta, PEDRA.ardosia, 38);
      texto(this, cx + 12, 212, rotulo, { cor: PEDRA.fraco });
      texto(this, cx + 12, 227, `${padrao.nome}: ${padrao[k]}`, { cor: PEDRA.fraco });
      texto(this, cx + 137, 211, String(h[k]), { escala: 2, origem: 1, cor: h[k] < padrao[k] ? PEDRA.cai : PEDRA.sobe });
    });
    texto(this, x + 150, 256, 'Na Preparação, você escolhe quem sobe.', { origem: 0.5, contorno: true, cor: PEDRA.texto });
    navegar(this, [botao(this, x + 40, 282, 220, { a: 34, escala: 2, tecla: 'Enter', nome: 'Seguir', tom: 'azul' })]);
  }

  seguir() { this.scene.start(this.volta, { jogo: this.jogo }); }

  update(tempo, delta) {
    if (!this.id) return;
    const dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const { t } = this;
    if (!this.partido) {
      const batidas = BATIDAS.filter((b) => t >= b).length;
      if (batidas > this.batidas) tocar('abate_estilhaco');
      this.batidas = batidas;
      const recente = BATIDAS.some((b) => t >= b && t < b + 0.08);
      this.andar(0);
      if (recente) { this.corpo.x += 3; this.corpo.y += 2; }
      if (t >= QUEBRA) this.quebrar();
    }
    const desde = t - QUEBRA;
    if (this.partido) this.voar(dt);
    this.pintarVidro();
    this.luz.setAlpha(this.partido ? Math.min(1, desde * 3) : 0.12 * this.batidas);
    this.clarao.setFillStyle(VIDRO.luz, this.partido && opcoes.claroes ? Math.max(0, 0.7 - desde * 2.2) : 0);
    if (this.pronto < Infinity) { this.corpo.setFrame(`${this.id}_parada_${Math.floor(tempo / 170) % 6}`); return; }
    if (!this.partido) return;
    if (t >= REVELA) { this.revelar(); return; }
    const p = desde / PASSO;
    this.andar(1 - (1 - p) * (1 - p));
    this.corpo.setFrame(`${this.id}_corre_${Math.floor(t * 12) % 8}`);
  }
}
