import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';
import { semente } from '../arte/pisos.js';
import { registrarDica } from '../sistemas/salvamento.js';
import { ambientar } from '../sistemas/musica.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { opcoes } from '../sistemas/opcoes.js';
import { tocar } from '../sistemas/som.js';
import { texto } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, pano, botao, navegar } from './pecas.js';
import { festa } from './festa.js';
import { TELA, tremorDe } from '../sistemas/tela.js';

export const ACOLHIDA = {
  nome: 'Setsu', linha: 'Quem dormia no gelo',
  paineis: [
    'A luz azul do pergaminho voltou a brilhar forte. No casaco de quem dormia há um nome bordado: Setsu.',
    'Achei um cobertor. Deixa comigo: ninguém dorme no gelo duas vezes.',
  ],
  fim: 'Alguém se mexe debaixo do cobertor.', botao: 'Seguir',
  livre: 'Ela já pode subir com você. Escolha na Preparação.', // depois que ela se levanta
};
const QUEM = 'setsu';

const TRINCAS = [0.35, 0.85]; // o gelo racha duas vezes
const ABRE = 1.35;
const REVELA = 2; // a luz toma a tela e, do outro lado dela, já é a loja
const ETAPAS = [0, 0.45, 1.2, 1.9]; // depois de REVELA, quando entram: o nome, o que se achou, a fala de Kuri e o fim
const PROTECAO = 0.4; // para ninguém pular a tela sem querer
const MEXE = 0.55; // o cobertor se mexe antes de ela sair dele
const LEVANTA = 1; // do primeiro movimento até os pés no tapete
const P = 3; // um ponto do desenho são três da tela, como nos heróis
const PISO = 98; // daqui para baixo, em pontos do desenho
export const GELO = { fundo: 0x070b18, parede: 0x0f1a33, perto: 0x182a4c, neve: 0x35557f, luz: 0xbfe6ff, branco: 0xf2fbff };
export const LOJA = { parede: [0x2e2134, 0x34263c, 0x291d30], junta: 0x1b1322, viga: [0x7a5040, 0x55362f, 0x35222a], piso: [0x4a3238, 0x412b33], pisoJunta: 0x2a1b26, verde: 0x3f9c66, creme: 0xe8dcbc, chama: [0xfff2c8, 0xffc24a, 0xe8782c], linho: [0xf2fbff, 0xece2c6, 0xbfae8e, 0x80705f], xadrez: [0x79c878, 0x4b9669, 0x2c6054], tinta: 0x12142a };
const COLUNA = 322; // onde começam os textos
const DE_PE = { x: 45, y: 114, da: 58, de: 92, pulo: 13 }; // onde ela pisa, em pontos do desenho, e de onde ela sai
const BLOCO = { x: 320, y: 206 }; // o bloco no meio do ninho
const VELA = { x: 54, y: 25 };
const JANELA = { x: 9, y: 14, l: 26, a: 28 };

export const pontos = (g, x, y, l, a, cor, alfa = 1) => ret(g, x * P, y * P, l * P, a * P, cor, alfa);

/** Luz em anéis, com a borda em degraus do tamanho dos pontos do desenho. Cada anel soma um pouco. */
export function brilho(g, x, y, raios, cor, alfa) {
  for (const raio of raios) for (let j = -raio; j < raio; j++) { const m = Math.round(Math.sqrt(raio ** 2 - (j + 0.5) ** 2)); pontos(g, x - m, y + j, m * 2, 1, cor, alfa); }
}

/** A cama depois que ela se levanta: a almofada com a marca da cabeça e o cobertor jogado para os pés. (x0, y0) é o canto do desenho dela dormindo. */
function camaVazia(g, x0, y0) {
  const chao = 37;
  const cores = new Map();
  const pinta = (x, y, cor) => cores.set(x + y * 100, cor);
  const [branco, claro, meio, escuro] = LOJA.linho;
  const almofada = (x, y) => { const k = Math.max(0, Math.min(1, (x - 48) / 18)); const r = 6 - k * 0.6; const [dx, dy] = [x - 48 - k * 18, y - 30 - k]; return Math.hypot(dx, dy) > r ? null : dy / r; };
  const alto = (x) => { const k = (x - 3) / 36; return k < 0 || k > 1 ? Infinity : chao - (5 + Math.sin(Math.min(1, k * 2.2) * Math.PI * 0.5) * 9 - k * k * 5 + Math.sin(k * 9) * 1.5); };
  for (let y = 18; y <= chao; y++) {
    for (let x = 2; x < 72; x++) {
      const v = almofada(x + 0.5, y + 0.5);
      if (v !== null) pinta(x, y, v < -0.45 && x > 47 && x < 65 ? branco : v < 0.2 ? claro : v < 0.65 ? meio : escuro);
      if (y >= 34 && x >= 36 && x < 56) pinta(x, y, y < 36 ? claro : meio); // a beira do lençol
      if (y >= 29 && y < 31 && x >= 53 && x < 62 - (y - 29) * 2) pinta(x, y, meio); // onde estava a cabeça
      const a = alto(x);
      if (y < a) continue;
      const casa = (Math.floor(x / 6) + Math.floor((y + x * 0.2) / 6)) % 2 ? 0 : 1; // xadrez
      pinta(x, y, y > chao - 3 ? (x % 2 ? claro : branco) : LOJA.xadrez[Math.min(2, casa + (y < a + 3 ? 0 : 1))]);
    }
  }
  // A beira virada do cobertor
  for (let k = 0; k <= 11; k++) for (let d = 0; d < 3; d++) pinta(27 + k + d, 24 + k, d < 2 ? branco : meio);
  for (const c of [...cores.keys()]) for (const d of [-1, 1, -100, 100]) if (!cores.has(c + d)) cores.set(c + d, LOJA.tinta);
  for (const [c, cor] of cores) pontos(g, x0 + (c % 100), y0 + Math.floor(c / 100), 1, 1, cor);
}

/** Quem dormia no gelo é acolhido e, depois de dormir, se levanta e se apresenta. Abre uma vez só, depois da escadaria do andar 8 e antes da Vitória, ou ao apertar Subir no início. */
export class Acolhida extends Phaser.Scene {
  constructor(chave = 'Acolhida') { super(chave); }

  create({ jogo, volta = 'Vitoria' }) {
    Object.assign(this, { jogo, volta, t: 0, trincas: 0, aberto: false, etapa: -1, pronto: Infinity, acordouEm: null, dePe: false, pagina: [] });
    for (const id of ['bloco_setsu', 'resgate_setsu']) registrarDica(id); // já ao abrir: fechar a página no meio não a repete
    if (jogo) ambientar({ abafada: true });
    this.cameras.main.setBackgroundColor(GELO.fundo); // no tremor, a borda não mostra o jogo parado atrás
    this.r = semente(88);
    this.ninho();
    this.clarao = this.add.rectangle(0, 0, TELA.width, TELA.height, GELO.branco, 0).setOrigin(0).setDepth(50);
    const apertar = () => {
      if (this.t >= this.pronto) { tocar('confirmar'); if (this.dePe) this.seguir(); else this.acordar(); return; }
      if (this.t < 0.3 || this.pronto < Infinity) return;
      // Quem tem pressa pula o gelo, depois põe todos os textos na tela e, por fim, põe Setsu de pé. O clique duplo não conta.
      if (this.acordouEm === null) this.t = this.t < REVELA ? REVELA : REVELA + ETAPAS.at(-1);
      else if (this.t > this.acordouEm + PROTECAO) this.acordouEm = this.t - LEVANTA;
    };
    aoTeclar(this, { Enter: apertar, NumpadEnter: apertar, Space: apertar });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, apertar);
  }

  // ---------- O gelo se abre ----------

  /** O fundo do ninho no escuro, com o bloco entre os ovos. Tudo daqui some quando a luz toma a tela. */
  ninho() {
    const g = this.add.graphics();
    const { r } = this;
    const [L, A] = [Math.ceil(TELA.width / P), TELA.height / P];
    pontos(g, 0, 0, L, A, GELO.fundo);
    // Duas paredes de gelo, uma atrás da outra, com o teto em pontas.
    for (const [cor, teto, chao] of [[GELO.parede, 26, 74], [GELO.perto, 9, 88]]) {
      for (let x = 0; x < L; x += 2) {
        const beira = Math.abs(x - L / 2) / (L / 2);
        const ponta = (x % 14 < 6 ? 6 - Math.abs(x % 14 - 3) * 2 : 0) * (0.6 + r());
        pontos(g, x, 0, 2, teto * (0.5 + beira) + r() * 3 + ponta, cor);
        pontos(g, x, chao - beira * 14 - r() * 3, 2, A, cor);
      }
    }
    // O chão de neve, com ondas de vento mais escuras
    for (let x = 0; x < L; x++) { const y = 90 - Math.sin(x / 17) * 2 - Math.abs(x - L / 2) * 0.05; pontos(g, x, y, 1, A, GELO.neve); pontos(g, x, y, 1, 1, 0x7fa8cc); }
    for (let i = 0; i < 22; i++) pontos(g, r() * L, 96 + r() * 22, 6 + r() * 16, 1, 0x2a4668);
    this.raios = this.add.graphics({ x: BLOCO.x, y: BLOCO.y }).setBlendMode(Phaser.BlendModes.ADD).setAlpha(0);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + r() * 0.3;
      this.raios.fillStyle(GELO.luz, i % 2 ? 0.16 : 0.26).fillTriangle(0, 0, Math.cos(a) * 420, Math.sin(a) * 420, Math.cos(a + 0.16) * 420, Math.sin(a + 0.16) * 420);
    }
    this.halo = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    brilho(this.halo, BLOCO.x / P, BLOCO.y / P, [24, 32, 40, 48], GELO.luz, 0.16);
    const ovos = this.add.image(BLOCO.x, 236, 'arte', 'ninho_ovos').setScale(P);
    this.bloco = this.add.image(BLOCO.x, BLOCO.y, 'arte', 'ninho_bloco_0').setScale(P);
    this.lascas = this.add.image(BLOCO.x, BLOCO.y, 'arte', 'ninho_bloco_m0').setScale(P).setVisible(false);
    this.cacos = Array.from({ length: 34 }, (_, i) => {
      const a = r() * Math.PI * 2;
      const v = 130 + r() * 330;
      const forma = [0, 1, 2].map((k) => { const q = a + k * 2.1 + r(); const d = 5 + r() * 12; return [Math.cos(q) * d, Math.sin(q) * d]; });
      return { forma, cor: [GELO.branco, GELO.luz, 0x7fc0f0, 0x4a8cc8][i % 4], x: BLOCO.x + Math.cos(a) * 40, y: BLOCO.y + Math.sin(a) * 60, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 130, giro: (r() - 0.5) * 9 };
    });
    this.voando = this.add.graphics();
    this.vapor = Array.from({ length: 16 }, (_, i) => ({ x: (i - 7.5) * 11, v: 40 + r() * 70, r: 8 + r() * 8, nasce: r() * 0.3 }));
    this.gelado = [g, this.raios, this.halo, ovos, this.bloco, this.lascas, this.voando];
  }

  avancarGelo(dt) {
    const { t } = this;
    const trincas = TRINCAS.filter((q) => t >= q).length;
    if (trincas > this.trincas) {
      this.trincas = trincas;
      this.bloco.setFrame(`ninho_bloco_${trincas}`);
      tocar('ninhoTrinca');
      if (opcoes.tremor) this.cameras.main.shake(120, tremorDe(0.004));
    }
    if (!this.aberto && t >= ABRE) this.abrir();
    const treme = !this.aberto && TRINCAS.some((q) => t >= q && t < q + 0.1);
    this.bloco.setPosition(BLOCO.x + (treme ? P : 0), BLOCO.y);
    // A luz de dentro pulsa e cresce a cada rachadura.
    const forca = this.aberto ? 1 : 0.25 + trincas * 0.25 + 0.06 * Math.sin(t * 7);
    this.halo.setAlpha(Math.min(1, forca));
    this.raios.setAlpha(this.aberto ? 1 : trincas * 0.35).setRotation(t * 0.1);
    if (!this.aberto) return;
    const desde = t - ABRE;
    this.lascas.setVisible(desde < 0.36).setFrame(`ninho_bloco_m${Math.min(2, Math.floor(desde / 0.12))}`);
    const g = this.voando.clear();
    for (const v of this.vapor) {
      const q = desde - v.nasce;
      if (q > 0) brilho(g, (BLOCO.x + v.x * (1 + q * 2)) / P, (BLOCO.y + 70 - v.v * q * 1.8) / P, [Math.round(v.r + q * 14)], GELO.branco, 0.2);
    }
    for (const c of this.cacos) {
      c.vy += 620 * dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      const [co, se] = [Math.cos(c.giro * desde), Math.sin(c.giro * desde)];
      const [a, b, d] = c.forma.map(([x, y]) => ({ x: Math.round(c.x + x * co - y * se), y: Math.round(c.y + x * se + y * co) }));
      g.fillStyle(c.cor).fillTriangle(a.x, a.y, b.x, b.y, d.x, d.y);
      g.lineStyle(1, GELO.branco, 0.9).lineBetween(a.x, a.y, b.x, b.y);
    }
  }

  abrir() {
    this.aberto = true;
    this.bloco.setFrame('ninho_bloco_3');
    tocar('ninhoAbre');
    if (opcoes.tremor) this.cameras.main.shake(260, tremorDe(0.007));
  }

  // ---------- A loja de Kuri ----------

  /** Longe do gelo: tábuas, uma vela, a neve só do lado de fora da janela. */
  loja() {
    for (const o of this.gelado) o.destroy();
    this.gelado = [];
    this.cameras.main.setBackgroundColor(LOJA.junta);
    const g = this.add.graphics();
    this.parede(g);
    this.janela(g);
    this.neve = this.add.graphics();
    this.flocos = Array.from({ length: 14 }, () => ({ x: this.r() * JANELA.l, y: this.r() * JANELA.a, v: 5 + this.r() * 6 }));
    this.prateleira(g);
    this.vela(g);
    // Tapete e estrado
    for (const [meia, alto, cor] of [[50, 9, 0x1d4a36], [48, 8, 0x2c6a4a], [42, 6, LOJA.creme], [40, 5, 0x3a805a], [24, 3, 0x2c6a4a]]) {
      for (let j = -alto; j < alto; j++) { const m = Math.round(Math.sqrt(1 - ((j + 0.5) / alto) ** 2) * meia); pontos(g, 50 - m, PISO + 12 + j, m * 2, 1, cor); }
    }
    this.kuri = this.add.image(0, 0, 'arte', 'kuri_pena_0').setScale(P).setFlipX(true).setDepth(1);
    this.estrado = this.add.graphics().setDepth(2);
    this.cama = this.add.graphics().setDepth(3).setVisible(false);
    this.quem = this.add.image(0, 0, 'arte', 'ninho_setsu_0').setScale(P).setDepth(3);
    this.sombra = this.add.graphics().setDepth(5.4);
    this.caixa = this.add.graphics().setDepth(4);
    this.assentar();
    this.vaporDaCaneca = this.add.graphics().setDepth(5);
    // O quarto escurece para o lado dos textos.
    const sombra = this.add.graphics();
    for (let i = 0; i < 12; i++) ret(sombra, 270 + i * 12, 0, i < 11 ? 12 : TELA.width, TELA.height, 0x0c0a16, 0.06 + i * 0.045);
    this.brasas = Array.from({ length: 10 }, () => ({ x: VELA.x * P + (this.r() - 0.5) * 150, y: 60 + this.r() * 190, f: this.r() * 6 }));
    this.poeira = this.add.graphics().setDepth(6);
  }

  /** "piso": onde a parede acaba, em pontos do desenho. */
  parede(g, piso = PISO) {
    const { r } = this;
    const L = Math.ceil(TELA.width / P);
    pontos(g, 0, 0, L, piso, LOJA.junta);
    for (let x = 0, i = 0; x < L; x += 10, i++) {
      pontos(g, x, 0, 9, piso, LOJA.parede[i % 3]);
      for (let k = 0; k < 5; k++) pontos(g, x + 1 + r() * 7, r() * piso, 1, 4 + r() * 14, LOJA.junta, 0.45); // veios da madeira
    }
    pontos(g, 0, piso - 3, L, 3, LOJA.viga[2]);
    pontos(g, 0, piso - 3, L, 1, LOJA.viga[1]);
    for (let y = piso, i = 0; y < TELA.height / P; y += 6, i++) {
      pontos(g, 0, y, L, 5, LOJA.piso[i % 2]);
      pontos(g, 0, y + 5, L, 1, LOJA.pisoJunta);
      for (let x = (i % 2) * 17 + 4; x < L; x += 34) pontos(g, x, y, 1, 5, LOJA.pisoJunta);
    }
    // O toldo da banca, visto por dentro
    pontos(g, 0, 0, L, 3, LOJA.viga[1]);
    for (let x = 0, i = 0; x < L; x += 8, i++) {
      const cor = i % 2 ? LOJA.creme : LOJA.verde;
      pontos(g, x, 2, 8, 5, cor);
      pontos(g, x + 1, 7, 6, 1, cor);
      pontos(g, x + 2, 8, 4, 1, cor);
      pontos(g, x, 2, 8, 1, 0x100f1c, 0.35);
    }
  }

  janela(g) {
    const { x, y, l, a } = JANELA;
    pontos(g, x - 3, y - 3, l + 6, a + 6, LOJA.viga[2]);
    pontos(g, x - 2, y - 2, l + 4, a + 4, LOJA.viga[1]);
    pontos(g, x - 2, y - 2, l + 4, 1, LOJA.viga[0]);
    pontos(g, x, y, l, a, 0x141a3c);
    pontos(g, x, y + a * 0.45, l, a * 0.55, 0x1f2a56);
    // A torre lá longe, com uma janela acesa.
    pontos(g, x + 17, y + 6, 5, a - 6, 0x0e1230);
    pontos(g, x + 16, y + 5, 7, 2, 0x0e1230);
    pontos(g, x + 19, y + 11, 1, 2, LOJA.chama[1]);
    pontos(g, x, y + a - 4, l, 4, 0x8fb4d8);
    pontos(g, x + 3, y + a - 5, 9, 1, 0x8fb4d8);
  }

  /** A travessa da janela vai por cima da neve que cai. */
  nevar(dt) {
    const { x, y, l, a } = JANELA;
    const g = this.neve.clear();
    for (const f of this.flocos) {
      f.y += f.v * dt;
      if (f.y >= a - 4) f.y = 0;
      const fx = (f.x + Math.sin(f.y / 4 + f.v) * 2 + l) % l;
      pontos(g, x + Math.floor(fx), y + Math.floor(f.y), 1, 1, GELO.branco, 0.85);
    }
    pontos(g, x + l / 2 - 1, y, 2, a, LOJA.viga[1]);
    pontos(g, x, y + a / 2 - 1, l, 2, LOJA.viga[1]);
    pontos(g, x - 4, y + a + 1, l + 8, 2, LOJA.viga[0]);
  }

  prateleira(g) {
    const [x, y] = [70, 32];
    pontos(g, x, y, 34, 2, LOJA.viga[0]);
    pontos(g, x, y + 2, 34, 1, LOJA.viga[2]);
    for (const s of [3, 29]) pontos(g, x + s, y + 3, 2, 3, LOJA.viga[1]);
    // Dois potes, um rolo de pano e livros
    for (const [px, cor, luz] of [[3, 0x4c7fb8, 0x9fd0f0], [10, 0xb88a3c, 0xf0d080]]) {
      pontos(g, x + px, y - 7, 5, 7, cor);
      pontos(g, x + px + 1, y - 6, 1, 4, luz);
      pontos(g, x + px + 1, y - 9, 3, 2, LOJA.viga[1]);
    }
    for (const [px, h, cor] of [[19, 9, 0x5a6ea8], [22, 8, 0x8a7a4c], [25, 10, 0x4a7a5c]]) { pontos(g, x + px, y - h, 3, h, cor); pontos(g, x + px, y - h + 2, 3, 1, LOJA.creme); }
  }

  /** A vela num pires pendurado: é ela que esquenta o quarto. */
  vela(g) {
    const { x, y } = VELA;
    pontos(g, x, 8, 1, y - 8, LOJA.junta);
    pontos(g, x - 5, y + 7, 11, 1, LOJA.viga[0]);
    pontos(g, x - 4, y + 8, 9, 1, LOJA.viga[2]);
    for (const s of [-5, 5]) pontos(g, x + s, y, 1, 7, LOJA.junta);
    pontos(g, x - 5, y - 1, 11, 1, LOJA.junta);
    pontos(g, x - 1, y + 3, 3, 4, LOJA.creme);
    this.calor = [[[10, 16, 23], 0.12, 0], [[36, 52, 70, 90], 0.035, 7]].map(([raios, alfa, camada]) => {
      const luz = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(camada);
      brilho(luz, x, y, raios, 0xffa24a, alfa);
      return luz;
    });
    this.chama = this.add.graphics();
  }

  /** Quem dorme fica no estrado; Kuri, atrás de um caixote que vira mesa de cabeceira. */
  assentar() {
    const chao = PISO + 2;
    this.quem.setPosition(39 * P, (chao - 26) * P);
    camaVazia(this.cama, 3, chao - 46);
    const e = this.estrado;
    for (let i = 0; i < 2; i++) pontos(e, 8 + i * 56, chao - 5, 6, 6, LOJA.viga[2]);
    pontos(e, 2, chao - 8, 74, 4, LOJA.viga[1]);
    pontos(e, 2, chao - 8, 74, 1, LOJA.viga[0]);
    for (let x = 12; x < 74; x += 13) pontos(e, x, chao - 8, 1, 4, LOJA.viga[2]);
    // O desenho de Kuri acaba na cintura (linha 47 de 76): o tampo do caixote cobre dali para baixo.
    const tampo = chao - 20;
    this.kuri.setPosition(83 * P, (tampo - 46 + 38) * P);
    const c = this.caixa;
    pontos(c, 77, tampo, 27, 22, LOJA.junta);
    pontos(c, 78, tampo + 1, 25, 20, LOJA.viga[1]);
    for (const y of [7, 14]) pontos(c, 78, tampo + y, 25, 1, LOJA.viga[2]);
    for (const x of [78, 100]) { pontos(c, x, tampo + 1, 3, 20, LOJA.viga[0]); for (const y of [4, 10, 17]) pontos(c, x + 1, tampo + y, 1, 1, LOJA.junta); }
    pontos(c, 76, tampo - 1, 29, 3, LOJA.junta);
    pontos(c, 77, tampo - 1, 27, 2, LOJA.viga[0]);
    // Uma caneca de sopa
    const [x, y] = this.caneca = [93, tampo - 7];
    pontos(c, x - 1, y - 1, 9, 8, LOJA.junta);
    pontos(c, x, y, 7, 6, LOJA.creme);
    pontos(c, x + 5, y + 1, 2, 5, 0xb8a888);
    pontos(c, x + 1, y, 5, 1, 0x9a5a34);
    pontos(c, x + 8, y + 1, 2, 4, LOJA.junta);
    pontos(c, x + 7, y + 2, 1, 2, LOJA.creme);
  }

  /** O que se mexe na loja: a respiração, a chama, o vapor da caneca e a neve lá fora. */
  avancarLoja(dt) {
    const { t } = this;
    if (this.acordouEm === null) this.quem.setFrame(`ninho_setsu_${Math.floor(t / 1.3) % 2}`);
    else this.levantar(t - this.acordouEm);
    const n = Math.floor(t / 0.17);
    const fala = t - REVELA - ETAPAS[2];
    if (this.dePe) this.kuri.setFrame(t < this.acordouEm + LEVANTA + 2 ? `kuri_sorri_${Math.floor(t / 0.16) % 4}` : n % 23 === 7 ? 'kuri_pisca_0' : `kuri_parada_${n % 6}`);
    else this.kuri.setFrame(fala < -0.5 ? `kuri_pena_${Math.floor(t / 0.4) % 2}` : fala > 0 && fala < 1.4 ? `kuri_sorri_${Math.floor(t / 0.16) % 4}` : n % 23 === 7 ? 'kuri_pisca_0' : n % 31 === 12 ? 'kuri_orelha_0' : `kuri_parada_${n % 6}`);
    this.nevar(dt);
    const treme = Math.floor(t * 8) % 3;
    for (const luz of this.calor) luz.setAlpha([0.94, 1, 0.88][treme]);
    const { x, y } = VELA;
    const g = this.chama.clear();
    pontos(g, x - 1, y - 1, 3, 3, LOJA.chama[2]);
    pontos(g, x - 1 + (treme === 1 ? 1 : 0), y - 3, 2, 3, LOJA.chama[1]);
    pontos(g, x, y - 4 + (treme === 2 ? 1 : 0), 1, 2, LOJA.chama[1]);
    pontos(g, x, y, 1, 2, LOJA.chama[0]);
    const v = this.vaporDaCaneca.clear();
    for (let i = 0; i < 3; i++) {
      const q = (t * 0.45 + i / 3) % 1;
      pontos(v, this.caneca[0] + 2 + i + Math.round(Math.sin(q * 7 + i * 2)), this.caneca[1] - 2 - Math.floor(q * 11), 1, 2, GELO.branco, 0.5 * (1 - q));
    }
    const p = this.poeira.clear();
    if (opcoes.festa) for (const b of this.brasas) ret(p, b.x + Math.sin(t * 0.7 + b.f) * 14, 60 + ((b.y - t * 9) % 190 + 190) % 190, 2, 2, LOJA.chama[1], 0.3 + 0.25 * Math.sin(t * 2 + b.f));
  }

  // ---------- Ela se levanta ----------

  acordar() {
    this.acordouEm = this.t;
    this.pronto = Infinity;
    tocar('passo_floresta');
  }

  /** "q" conta desde que o cobertor se mexeu: ela se vira, salta da cama e pisa no tapete, já com o próprio corpo. */
  levantar(q) {
    if (this.dePe) { this.quem.setFrame(`${QUEM}_parada_${Math.floor(this.t / 0.17) % 6}`); return; }
    if (q < MEXE) { this.quem.setFrame(`ninho_setsu_${Math.floor(q / 0.14) % 2}`).setX((39 + [0, 1, 0, -1][Math.floor(q / 0.07) % 4]) * P); return; }
    if (!this.cama.visible) { this.cama.setVisible(true); this.quem.setDepth(5.5); tocar('esquiva'); }
    const k = Math.min(1, (q - MEXE) / (LEVANTA - MEXE));
    const { x, y, da, de, pulo } = DE_PE;
    // O salto anda em pontos inteiros do desenho. Os pés ficam 15 abaixo do meio do quadro.
    this.quem.setFrame(`${QUEM}_parada_0`).setPosition(Math.round(da + (x - da) * k) * P, (Math.round(de + (y - de) * k - Math.sin(k * Math.PI) * pulo) - 15) * P);
    if (k >= 1) this.apresentar();
  }

  /** O momento de festa: quem ela é, o que diz e o que muda ao subir com ela. */
  apresentar() {
    this.dePe = true;
    this.pronto = this.t + PROTECAO;
    for (const o of this.pagina) o.destroy();
    const h = HEROIS[QUEM];
    const padrao = HEROIS[HEROI_PADRAO];
    for (const [meia, dy] of [[13, -3], [15, -2], [13, -1]]) pontos(this.sombra, DE_PE.x - meia, DE_PE.y + dy, meia * 2, 1, LOJA.junta, 0.45);
    brilho(this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(5.3), DE_PE.x, DE_PE.y - 20, [22, 30, 39], h.cor, 0.07);
    festa(this, DE_PE.x * P, (DE_PE.y - 20) * P, [h.cor, GELO.branco], { forca: 0.1, cristais: 26 });
    tocar('resgate');
    const x = COLUNA;
    const g = this.add.graphics().setDepth(10);
    const t = (...dados) => texto(this, ...dados).setDepth(10);
    this.titulo.setText(h.titulo);
    painelDePedra(this, g, x, 98, 300, 48);
    t(x + 14, 108, h.fala, { largura: 274, cor: PEDRA.texto });
    vaga(g, x, 154, 300, h.cor, PEDRA.ardosia, 42);
    t(x + 12, 159, `Dom: ${h.dom.nome}`, { cor: h.cor });
    t(x + 12, 175, h.dom.texto, { cor: PEDRA.texto });
    [['Vida', 'vida'], ['Velocidade', 'velocidade']].forEach(([rotulo, k], i) => {
      const cx = x + i * 153;
      vaga(g, cx, 202, 147, PEDRA.junta, PEDRA.ardosia, 38);
      t(cx + 12, 206, rotulo, { cor: PEDRA.fraco });
      t(cx + 12, 221, `${padrao.nome}: ${padrao[k]}`, { cor: PEDRA.fraco });
      t(cx + 137, 205, String(h[k]), { escala: 2, origem: 1, cor: h[k] < padrao[k] ? PEDRA.cai : PEDRA.sobe });
    });
    t(x + 150, 253, ACOLHIDA.livre, { origem: 0.5, contorno: true, cor: PEDRA.texto });
  }

  // ---------- O que se conta ----------

  /** Enquanto ela dorme, uma parte por vez: o nome, o que se achou, a fala de Kuri e o fim. Tudo, menos o nome, sai quando ela se levanta. */
  contar(etapa) {
    this.etapa = etapa;
    const x = COLUNA;
    const g = this.add.graphics().setDepth(10);
    const t = (...dados) => { const o = texto(this, ...dados).setDepth(10); if (etapa) this.pagina.push(o); return o; };
    if (etapa) this.pagina.push(g);
    if (etapa === 0) {
      tocar('resgate');
      const nome = t(x + 14, 27, ACOLHIDA.nome, { escala: 4, contorno: true, cor: PEDRA.texto });
      pano(g, x, 30, nome.width + 34, 42);
      this.titulo = t(x + 14, 81, ACOLHIDA.linha, { contorno: true, cor: PEDRA.ouro });
    }
    if (etapa === 1) {
      painelDePedra(this, g, x, 104, 300, 62);
      t(x + 14, 114, ACOLHIDA.paineis[0], { largura: 274, cor: PEDRA.texto });
    }
    if (etapa === 2) {
      painelDePedra(this, g, x, 176, 300, 62);
      // Só o rosto: um recorte do quadro, do canto (28, 12), com 22 pontos de lado.
      vaga(g, x + 12, 184, 46, PEDRA.bronze, 0x2f4a3c);
      this.pagina.push(this.add.image(x + 13 - 28 * 2, 185 - 12 * 2, 'arte', 'kuri_parada_0').setOrigin(0).setScale(2).setDepth(10).setCrop(28, 12, 22, 22));
      t(x + 70, 186, ACOLHIDA.paineis[1], { largura: 216, cor: PEDRA.texto });
    }
    if (etapa === 3) {
      t(x + 150, 253, ACOLHIDA.fim, { origem: 0.5, contorno: true, cor: PEDRA.texto });
      const b = botao(this, x + 40, 282, 220, { a: 34, escala: 2, tecla: 'Enter', nome: ACOLHIDA.botao, tom: 'azul' }); // o mesmo botão acorda Setsu e, depois, sai da tela
      for (const o of b.partes) o.setDepth(10);
      navegar(this, [b]);
      this.pronto = this.t + PROTECAO;
    }
  }

  seguir() { this.scene.start(this.volta, { jogo: this.jogo }); }

  update(_, delta) {
    const dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const { t } = this;
    if (t < REVELA) this.avancarGelo(dt);
    else {
      if (this.etapa < 0) this.loja();
      this.avancarLoja(dt);
      while (this.etapa < ETAPAS.length - 1 && t >= REVELA + ETAPAS[this.etapa + 1]) this.contar(this.etapa + 1);
    }
    // A luz do gelo cobre a troca de lugar. Sem clarões, a passagem é pelo escuro.
    const cobre = t < REVELA ? Math.max(0, (t - ABRE - 0.1) / (REVELA - ABRE - 0.15)) : 1 - (t - REVELA) / 0.7;
    this.clarao.setFillStyle(opcoes.claroes ? GELO.branco : GELO.fundo, Phaser.Math.Clamp(cobre, 0, 1));
  }
}
