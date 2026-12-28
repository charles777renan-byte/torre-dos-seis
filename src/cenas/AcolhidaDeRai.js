import { semente } from '../arte/pisos.js';
import { PRESAS_DE_RAI } from '../arte/rai.js';
import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';
import { carregar, registrarDica } from '../sistemas/salvamento.js';
import { ambientar } from '../sistemas/musica.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { opcoes } from '../sistemas/opcoes.js';
import { tocar } from '../sistemas/som.js';
import { TELA, tremorDe } from '../sistemas/tela.js';
import { texto } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, fundoDaCor, pano, botao, navegar } from './pecas.js';
import { festa } from './festa.js';
import { Acolhida, LOJA, pontos, brilho } from './Acolhida.js';

export const ACOLHIDA_DE_RAI = {
  nome: 'Rai', linha: 'A bateria do ovo',
  escuro: ['Quem apagou a luz?', 'Ah. Fui eu.'],
  falas: [
    { quem: 'kuri', texto: 'Trouxe um cobertor. Depois de tudo isso, você precisa dormir.' },
    { quem: 'rai', texto: 'Já vou! É que eu consertava fliperama, e a sua caixa registradora tem um fio solto. Tinha um. Agora são três.' },
    { quem: 'rai', texto: 'Pronto! Ela soma, dá o troco e agora tem fase bônus.' },
    { quem: 'kuri', texto: 'Dormiu em pé. Acabou a bateria.' },
  ],
  fim: 'Espera. Uma faísca correu pelo cabelo dele.', botao: 'Seguir',
  livre: 'Ele já pode subir com você. Escolha na Preparação.', // depois que ele acorda
};

// Tudo é função do relógio da cena (this.t), em segundos: pular é só adiantar o relógio.
const PUXA = 0.9; // antes de cada cabo se soltar, ele estica e estala
export const CABOS = [1.2, 1.9, 2.4]; // cada soltura leva dois cabos e uma parte da luz da Forja
const CAI = CABOS[2] + 0.12;
const POUSA = CAI + 0.3;
const PERGUNTA = 3.2; const RESPONDE = 4.6; // no escuro
export const REVELA = 6.3; // do outro lado do escuro já é a loja
const NOME = REVELA + 0.5;
/** Quando entra cada fala, e no fim a última linha com o botão. A mais comprida fica mais tempo. */
export const FALAS_EM = [1.1, 4.6, 9.6, 13.2].map((q) => REVELA + q);
export const FIM = REVELA + 15.4;
const PROTECAO = 0.4; // o clique duplo não atravessa duas etapas
const RELIGA = 0.7; // o cobertor treme antes de a faísca pegar
const LEVANTA = 1.15; // do primeiro tremor até os pés no chão da loja
const DE_PE = { x: 42, y: 108, pulo: 16 }; // onde ele pisa ao sair de cima do caixote
const COLUNA = 322;
const LIGA = FALAS_EM[2] - 0.45; // a caixa registradora acorda pouco antes de ele dizer "Pronto!"
const DORME = FALAS_EM[3] - 0.7;
const COBRE = FALAS_EM[3] + 0.5; const VOO = 0.55; // o cobertor sai do balcão e cai nas costas dele

const P = 3; // um ponto do desenho são três da tela, como nos heróis
const PISO = 84; // onde a parede da loja acaba, em pontos do desenho
const MEIO = 107;
const FORJA = { fundo: 0x0b0810, longe: 0x17111d, perto: 0x211926, junta: 0x120d17, ferro: 0x3a3144, luz: 0x55485f, brasa: [0xffd766, 0xf0601c, 0x8a2a1c], casca: [0x3b2f45, 0x271e2f, 0x15101a] };
const COR = HEROIS.rai.cor;
const FAISCA = [0xffffff, 0xfff3a0, COR];
const METAL = [0x17111d, 0xb4622f, 0xe89a54]; // contorno, corpo e luz
const FIO = [0x1b1322, 0x3a2b32, 0x6a5636]; // os da loja, mais finos
const PRESO = { x: MEIO, y: 69 }; // o meio do quadro dele nos cabos; solto, ele cai QUEDA pontos
const QUEDA = 8;
const [PULSOS, OMBROS, CINTURA] = [PRESAS_DE_RAI.pulsos, PRESAS_DE_RAI.ombros, PRESAS_DE_RAI.cintura];
/** Os seis cabos, dois por soltura: de onde vêm, onde prendem nele (a partir do meio do quadro) e quanto pendem. Os pulsos são os últimos: é por eles que ele está pendurado. */
const FIOS = [
  { de: [18, -2], em: CINTURA[0], cai: 20, solta: 0 }, { de: [197, -2], em: CINTURA[1], cai: 21, solta: 0 },
  { de: [58, -2], em: OMBROS[0], cai: 9, solta: 1 }, { de: [156, -2], em: OMBROS[1], cai: 10, solta: 1 },
  { de: [88, -2], em: PULSOS[0], cai: 2, solta: 2 }, { de: [125, -2], em: PULSOS[1], cai: 2, solta: 2 },
];
const OLHO = [3, -9]; const FAGULHA = [12, -8]; // no quadro em que ele acorda, a partir do meio
const TAMPO = 64; // o balcão de Kuri
const REGISTRO = { x: 101, y: TAMPO - 19 }; // a caixa registradora
const RAI = { x: 87, y: 82 }; // onde ele pisa: em cima de um caixote, senão não alcança
const AO_LADO = { x: RAI.x, y: RAI.y - 8 }; // Kuri dá a volta no balcão para ver. O desenho acaba na cintura, e o caixote cobre dali para baixo
const KURI = 152;
const DOBRADO = { x: 128, y: TAMPO - 6 }; // o cobertor, antes de voar
const LAMPADAS = [0xffd766, 0xff9a4a, 0x7cf08c, 0xfff2c8]; // sem rosa, que é do perigo
const N_LAMPADAS = 13;
const INVASOR = [['.x.x.', 'xxxxx', 'x.x.x', '.x.x.'], ['.x.x.', 'xxxxx', 'x.x.x', 'x...x']];
const PAINEL = { x: 20, y: 286, l: 600, a: 62 };

/** Um cabo entre dois pontos do desenho, que pende "cai" no meio. */
function cabo(g, x0, y0, x1, y1, cai, cores = METAL) {
  const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) + cai);
  const fino = cores === FIO ? 1 : 0;
  for (let c = fino; c < 3; c++) for (let i = 0; i <= n; i++) { const [x, y] = noCabo(x0, y0, x1, y1, cai, i / n); const l = [4, 2, 1][c]; pontos(g, x - (c ? 0 : 1), y - (c ? 0 : 1), l, l, cores[c]); }
}
const noCabo = (x0, y0, x1, y1, cai, k) => [Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * cai)];

/** Um estalo: miolo branco e pernas amarelas que mudam a cada instante. */
function estalo(g, x, y, t, tamanho = 3) {
  const n = Math.floor(t * 14);
  pontos(g, x, y, 1, 1, FAISCA[0]);
  for (let i = 0; i < 5; i++) { const a = i * 1.26 + n * 1.9; const d = tamanho * (0.5 + ((n * 7 + i * 3) % 5) / 8); pontos(g, x + Math.cos(a) * d, y + Math.sin(a) * d, 1, 1, FAISCA[1 + (i % 2)]); }
}

/**
 * A Fênix caiu de vez, e quem era a bateria do ovo se solta. Sem ele a Forja fica no escuro; na loja de Kuri, ele conserta o que não pediram e dorme em pé.
 * Abre uma vez só, depois da escadaria do andar 12 e antes da Vitória, ou ao apertar Subir no início.
 * No fim ele acorda, salta do caixote e se apresenta: já pode subir. Quem viu a cena quando ela ainda acabava com ele dormindo volta direto para essa hora.
 */
export class AcolhidaDeRai extends Acolhida {
  constructor() { super('AcolhidaDeRai'); }

  create({ jogo, volta = 'Vitoria' }) {
    Object.assign(this, { jogo, volta, t: 0, livre: PROTECAO, pronto: Infinity, naLoja: false, falando: -1, feitos: 0, pagina: [], fagulhas: [], moedas: [], acordouEm: null, dePe: false, comeco: 0 });
    if (carregar().dicas.bloco_rai) this.t = this.comeco = FIM - 1.4;
    for (const id of ['bloco_rai', 'resgate_rai']) registrarDica(id); // já ao abrir: fechar a página no meio não a repete
    if (jogo) ambientar({ abafada: true });
    this.cameras.main.setBackgroundColor(FORJA.fundo); // no tremor, a borda não mostra o jogo parado atrás
    this.r = semente(412);
    this.forja();
    this.veu = this.add.rectangle(0, 0, TELA.width, TELA.height, 0x07050b, 1).setOrigin(0).setDepth(50);
    this.dica = texto(this, PAINEL.x + PAINEL.l - 12, PAINEL.y + 44, 'Enter: adiantar     Esc: pular', { origem: 1, contorno: true, cor: PEDRA.fraco }).setDepth(60);
    const apertar = () => {
      if (this.t >= this.pronto) { tocar('confirmar'); if (this.dePe) this.seguir(); else this.acordar(); return; }
      if (this.acordouEm !== null) { if (!this.dePe && this.t > this.acordouEm + PROTECAO) this.acordouEm = Math.min(this.acordouEm, this.t - LEVANTA); return; }
      this.adiantar(this.t < REVELA ? FALAS_EM[0] : [...FALAS_EM, FIM].find((q) => q > this.t));
    };
    aoTeclar(this, { Enter: apertar, NumpadEnter: apertar, Space: apertar, Escape: () => this.adiantar(FIM) });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, apertar);
  }

  /** Leva o relógio até o começo de uma etapa. O toque seguinte só vale um instante depois. */
  adiantar(ate) {
    if (!(ate > this.t) || this.t < this.livre || this.acordouEm !== null) return;
    this.t = ate;
    this.livre = ate + PROTECAO;
  }

  /** O que acontece uma vez só, na ordem: [quando, fazer]. Quem pula passa por tudo, mas só ouve o que é daquele instante. */
  get marcos() {
    return this.roteiro ??= [
      ...CABOS.map((q, i) => [q, () => { if (!i) this.soar(q, 'raiCabos'); if (this.t < REVELA) { this.tremer(0.003 + i * 0.001); for (const f of FIOS) if (f.solta === i) this.soltar(PRESO.x + f.em[0], PRESO.y + f.em[1], 9); } }]),
      [POUSA, () => this.soar(POUSA, 'impacto')],
      [RESPONDE - 0.46, () => this.soar(RESPONDE - 0.46, 'raiAcorda')], // ele tenta duas vezes, e a faísca pega na hora em que a luz volta
      [REVELA, () => this.loja()],
      [NOME, () => this.nomear()],
      ...ACOLHIDA_DE_RAI.falas.map((_, i) => [FALAS_EM[i], () => this.dizer(i)]),
      [LIGA, () => { this.soar(LIGA, 'casaAcende'); this.soar(LIGA, 'moeda'); if (this.t < DORME) this.pagar(); }],
      [COBRE, () => this.soar(COBRE, 'esquiva')],
      [FIM, () => this.encerrar()],
    ].sort((a, b) => a[0] - b[0]);
  }

  soar(quando, som) { if (this.t - quando < 0.2) tocar(som); }
  tremer(forca) { if (opcoes.tremor) this.cameras.main.shake(140, tremorDe(forca)); }

  // ---------- A Forja se apaga ----------

  forja() {
    const { r } = this;
    const [L, A] = [Math.ceil(TELA.width / P), TELA.height / P];
    const g = this.add.graphics();
    pontos(g, 0, 0, L, A, FORJA.fundo);
    // Blocos de basalto, mais claros perto do ovo
    for (let y = 0, j = 0; y < 96; y += 8, j++) for (let x = -(j % 2) * 9; x < L; x += 18) {
      pontos(g, x, y, 17, 7, Math.abs(x + 9 - MEIO) < 62 ? FORJA.perto : FORJA.longe);
      if (r() < 0.4) pontos(g, x + 2 + r() * 10, y + 2 + r() * 3, 3 + r() * 4, 1, FORJA.junta);
    }
    // Canos que descem dos dois lados
    for (const [x, l] of [[4, 7], [14, 4], [192, 4], [200, 7]]) {
      pontos(g, x, 0, l, 96, FORJA.ferro); pontos(g, x + 1, 0, 1, 96, FORJA.luz); pontos(g, x + l - 1, 0, 1, 96, FORJA.junta);
      for (const y of [18, 52, 80]) { pontos(g, x - 1, y, l + 2, 4, FORJA.ferro); pontos(g, x - 1, y, l + 2, 1, FORJA.luz); pontos(g, x - 1, y + 4, l + 2, 1, FORJA.junta); }
    }
    // O chão
    for (let x = 0; x < L; x++) { const y = 95 + Math.round(Math.sin(x / 9) + Math.abs(x - MEIO) * 0.03); pontos(g, x, y, 1, A, FORJA.casca[1]); pontos(g, x, y, 1, 1, FORJA.luz); }
    for (let i = 0; i < 26; i++) pontos(g, r() * L, 100 + r() * 18, 4 + r() * 12, 1, FORJA.junta);
    this.apagados = this.add.graphics();
    // Três partes da luz, uma para cada soltura: as lâmpadas do teto, as duas fornalhas e o próprio ovo.
    this.luzes = [this.lampadasDaForja(), this.fornalhas(), this.brasaDoOvo()];
    const fundo = this.add.graphics();
    this.casca(fundo, true);
    this.fios = this.add.graphics().setDepth(2);
    this.quem = this.add.image(PRESO.x * P, PRESO.y * P, 'arte', 'rai_preso_0').setScale(P).setDepth(3);
    this.frente = this.add.graphics().setDepth(4);
    this.casca(this.frente, false);
    this.noAr = this.add.graphics().setDepth(5);
    this.escuro = this.add.rectangle(0, 0, TELA.width, TELA.height, 0x07050b, 0).setOrigin(0).setDepth(6);
    this.clarinho = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(7).setAlpha(0);
    brilho(this.clarinho, MEIO + FAGULHA[0], PRESO.y + QUEDA + FAGULHA[1], [6, 12, 20, 30], COR, 0.12);
    this.olhos = this.add.graphics().setDepth(7);
    this.dito = texto(this, TELA.width / 2, 96, '', { origem: 0.5, escala: 2, contorno: true, cor: PEDRA.texto }).setDepth(8);
    this.daForja = [g, this.apagados, ...this.luzes, fundo, this.fios, this.quem, this.frente, this.noAr, this.escuro, this.clarinho, this.olhos, this.dito];
  }

  /** Lâmpadas de gaiola penduradas no teto. O bocal fica quando a luz vai embora. */
  lampadasDaForja() {
    const luz = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    for (const x of [38, 78, 136, 176]) {
      const g = this.apagados;
      pontos(g, x, 0, 1, 14, FORJA.junta); pontos(g, x - 2, 14, 5, 2, FORJA.ferro); pontos(g, x - 2, 16, 5, 5, 0x3a2b2a); pontos(g, x - 1, 21, 3, 1, FORJA.ferro);
      pontos(luz, x - 2, 16, 5, 5, 0xffb84a); pontos(luz, x - 1, 17, 3, 3, 0xfff0a0);
      brilho(luz, x, 18, [7, 13, 21], 0xff9a3a, 0.13);
    }
    return luz;
  }

  fornalhas() {
    const luz = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    for (const x of [46, 168]) {
      const g = this.apagados;
      for (let j = -11; j < 11; j++) { const m = Math.round(Math.sqrt(121 - (j + 0.5) ** 2)); pontos(g, x - m - 2, 72 + j, m * 2 + 4, 1, FORJA.ferro); pontos(g, x - m, 72 + j, m * 2, 1, 0x241318); }
      for (const [raio, cor] of [[10, 0x8a2a14], [7, 0x7a4416], [4, 0x7a6a30]]) for (let j = -raio; j < raio; j++) { const m = Math.round(Math.sqrt(raio ** 2 - (j + 0.5) ** 2)); pontos(luz, x - m, 74 + j * 0.8, m * 2, 1, cor); }
      brilho(luz, x, 73, [16, 25, 36], 0xf0601c, 0.1);
    }
    return luz;
  }

  brasaDoOvo() {
    const luz = this.add.graphics().setBlendMode(Phaser.BlendModes.ADD);
    brilho(luz, MEIO, 80, [18, 27, 38, 50], 0xf0701c, 0.13);
    return luz;
  }

  /** O ovo partido em volta dele: a metade de trás, alta e em pontas, e a da frente, que cobre os pés. */
  casca(g, atras) {
    const [escura, meia, funda] = FORJA.casca;
    for (let x = -31; x <= 31; x++) {
      const k = x / 31;
      const base = 98 - Math.round((1 - Math.sqrt(1 - k * k)) * 34);
      const dente = Math.abs((((x + 40) % 11) - 5.5) / 5.5);
      const topo = atras ? 52 + Math.round(k * k * 6 + dente * 8) : 91 - Math.round(k ** 4 * 20) + Math.round(dente * 4);
      if (topo >= base) continue;
      pontos(g, MEIO + x, topo, 1, base - topo, atras ? funda : x < -8 ? escura : x < 16 ? meia : funda);
      pontos(g, MEIO + x, topo, 1, atras ? 2 : 1, FORJA.brasa[atras ? 2 : 1]); // a beira ainda quente
      if (atras && (x + 33) % 13 === 0) for (let j = 2; j < 11 + Math.abs(x) % 4; j++) pontos(g, MEIO + x + (j >> 2) % 2, topo + j, 1, 1, FORJA.brasa[2]); // rachas por dentro
      if (!atras && (x * 7 + 230) % 13 < 2) pontos(g, MEIO + x, topo + 3, 1, Math.max(0, base - topo - 7), FORJA.brasa[2]);
    }
  }

  avancarForja(dt) {
    const { t } = this;
    const soltos = CABOS.filter((q) => t >= q).length;
    // A luz pisca quando um cabo sai e volta mais fraca. Sem clarões, ela só abaixa, devagar.
    this.luzes.forEach((luz, i) => {
      const desde = t - CABOS[i];
      const pulso = 0.9 + 0.1 * Math.sin(t * 5 + i);
      const some = opcoes.claroes ? (desde < 0.09 ? 0.15 : desde < 0.22 ? 0.75 : 0) : Math.max(0, 1 - desde / 0.4);
      luz.setAlpha(desde < 0 ? pulso * (1 - soltos * 0.12) : some);
    });
    const treme = CABOS.some((q) => t > q - 0.22 && t < q) ? Math.round(Math.sin(t * 60)) : 0;
    const k = Math.max(0, Math.min(1, (t - CAI) / (POUSA - CAI)));
    const y = PRESO.y + Math.round(QUEDA * k * k);
    const acorda = t - POUSA;
    this.quem.setFrame(acorda < 0 ? `rai_preso_${Math.floor(t / 0.35) % 3}` : `rai_acorda_${t >= RESPONDE ? 3 : t >= PERGUNTA - 0.3 ? 2 : acorda > 0.3 ? 1 : 0}`).setPosition((PRESO.x + treme) * P, y * P);
    // Os cabos: a força dele corre para fora; solto, cada um chicoteia e fica pendurado, com a ponta estalando.
    const g = this.fios.clear();
    for (const f of FIOS) {
      const [x0, y0] = f.de;
      const quando = CABOS[f.solta];
      const [x1, y1] = [PRESO.x + f.em[0] + treme, y + f.em[1]];
      if (t < quando) {
        const puxa = Math.max(0, (t - quando + PUXA) / PUXA);
        cabo(g, x0, y0, x1, y1, f.cai * (1 - puxa * 0.6));
        for (let i = 0; i < 2; i++) { const [px, py] = noCabo(x0, y0, x1, y1, f.cai * (1 - puxa * 0.6), 1 - ((t * 0.9 + i / 2 + f.solta * 0.17) % 1)); pontos(g, px, py, 2, 2, FAISCA[1]); }
        if (puxa > 0.5) estalo(g, x1, y1, t, 2);
        continue;
      }
      const s = t - quando;
      const lado = Math.sign(x0 - MEIO);
      const giro = Math.exp(-s * 1.7) * Math.cos(s * 6.5);
      const comprido = Math.min(62, Math.hypot(x1 - x0, y1 - y0) * 0.8);
      const [px, py] = [x0 - lado * comprido * 0.75 * giro, y0 + comprido * Math.sqrt(1 - (0.75 * giro) ** 2)];
      cabo(g, x0, y0, px, py, -3 * giro);
      if (s < 1.4) estalo(g, px, py, t + f.de[0], 3 - s * 1.5);
    }
    this.voar(this.noAr.clear(), dt);
    // Sem ele, a Forja fica no escuro: só os olhos, até ele estalar os dedos.
    const apaga = Math.max(0, Math.min(1, (t - CABOS[2] - 0.2) / 0.5));
    const acende = t < RESPONDE ? 0 : Math.min(1, (t - RESPONDE) / 0.25);
    this.escuro.setFillStyle(0x07050b, 0.18 * soltos * (1 - apaga) + (0.97 - 0.42 * acende) * apaga);
    this.clarinho.setAlpha(acende * (opcoes.claroes ? [0.88, 1, 0.8][Math.floor(t * 5) % 3] : 0.9));
    const o = this.olhos.clear();
    // Um olho só, dourado. Ele pisca, e nada muda.
    if (t > PERGUNTA - 0.3 && !acende && !(t > PERGUNTA + 0.8 && t < PERGUNTA + 0.95)) { pontos(o, MEIO + OLHO[0], y + OLHO[1], 1, 2, 0xffffff); pontos(o, MEIO + OLHO[0] + 1, y + OLHO[1], 1, 2, COR); }
    if (acende) estalo(o, MEIO + FAGULHA[0], y + FAGULHA[1], t, 3);
    this.dito.setText(t >= RESPONDE ? ACOLHIDA_DE_RAI.escuro[1] : t >= PERGUNTA ? ACOLHIDA_DE_RAI.escuro[0] : '');
  }

  /** Fagulhas que saltam de um ponto do desenho. */
  soltar(x, y, n) { for (let i = 0; i < n; i++) { const a = this.r() * Math.PI * 2; const v = 18 + this.r() * 46; this.fagulhas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 22, vida: 0.35 + this.r() * 0.5, cor: FAISCA[i % 3] }); } }

  voar(g, dt) {
    for (const f of this.fagulhas) {
      f.vida -= dt; f.vy += 130 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.vida > 0) pontos(g, f.x, f.y, 1, 1, f.cor);
    }
    this.fagulhas = this.fagulhas.filter((f) => f.vida > 0);
  }

  // ---------- A loja de Kuri ----------

  /** A mesma loja, vista do balcão: a parede, a janela e a vela são as da noite em que Setsu chegou. */
  loja() {
    this.naLoja = true;
    for (const o of this.daForja) o.destroy();
    this.fagulhas = [];
    this.cameras.main.setBackgroundColor(LOJA.junta);
    const g = this.add.graphics();
    this.parede(g, PISO);
    this.janela(g);
    this.neve = this.add.graphics();
    this.flocos = Array.from({ length: 14 }, () => ({ x: this.r() * 26, y: this.r() * 28, v: 5 + this.r() * 6 }));
    this.vela(g);
    this.prateleira(g);
    this.varal = this.add.graphics().setDepth(1);
    this.kuri = this.add.image(KURI * P, (TAMPO - 8) * P, 'arte', 'kuri_pena_0').setScale(P).setFlipX(true).setDepth(2);
    this.balcao(this.add.graphics().setDepth(3));
    this.maquina = this.add.graphics().setDepth(4);
    this.caixote(this.add.graphics().setDepth(4));
    this.quem = this.add.image(RAI.x * P, (RAI.y - 13) * P, 'arte', 'raiCena_conserta_0').setScale(P).setDepth(5);
    this.coberta = this.add.graphics().setDepth(6);
    this.noAr = this.add.graphics().setDepth(6);
    this.penumbra = this.add.rectangle(0, 0, TELA.width, TELA.height, 0x0c0a1c, 0).setOrigin(0).setDepth(7);
  }

  balcao(g) {
    const l = Math.ceil(TELA.width / P) - 98;
    pontos(g, 98, TAMPO, l, 28, LOJA.junta);
    pontos(g, 99, TAMPO + 3, l, 24, LOJA.viga[1]);
    for (let x = 99, i = 0; x < 214; x += 14, i++) { pontos(g, x, TAMPO + 3, 1, 24, LOJA.viga[2]); pontos(g, x + 3, TAMPO + 7, 9, 15, LOJA.viga[2]); pontos(g, x + 4, TAMPO + 8, 8, 14, i % 2 ? LOJA.viga[1] : 0x5c3b33); }
    pontos(g, 96, TAMPO, l + 2, 3, LOJA.viga[0]);
    pontos(g, 96, TAMPO, l + 2, 1, 0x96644e);
    pontos(g, 96, TAMPO + 3, l + 2, 1, LOJA.viga[2]);
    pontos(g, 98, TAMPO + 27, l, 1, LOJA.junta);
    // Uma caneca de sopa, que ninguém bebeu
    const [x, y] = this.caneca = [178, TAMPO - 6];
    pontos(g, x - 1, y - 1, 9, 7, LOJA.junta); pontos(g, x, y, 7, 6, LOJA.creme); pontos(g, x + 5, y + 1, 2, 5, 0xb8a888); pontos(g, x + 1, y, 5, 1, 0x9a5a34); pontos(g, x + 8, y + 1, 2, 4, LOJA.junta); pontos(g, x + 7, y + 2, 1, 2, LOJA.creme);
  }

  caixote(g) {
    const [x, y, l, a] = [RAI.x - 13, RAI.y, 25, 10];
    pontos(g, x - 1, y - 1, l + 2, a + 2, LOJA.junta);
    pontos(g, x, y, l, a, LOJA.viga[1]);
    pontos(g, x, y, l, 2, LOJA.viga[0]);
    pontos(g, x, y + 6, l, 1, LOJA.viga[2]);
    for (const cx of [x + 1, x + l - 3]) { pontos(g, cx, y + 2, 2, a - 2, LOJA.viga[0]); pontos(g, cx, y + 4, 1, 1, LOJA.junta); }
  }

  /** O varal de lâmpadas que ele puxou da caixa registradora até o fim da loja. */
  varalDeLuz(g, ligado) {
    const de = [REGISTRO.x + 2, REGISTRO.y + 2];
    cabo(g, de[0], de[1], 96, 16, -4, FIO);
    let antes = null;
    for (let i = 0; i < N_LAMPADAS; i++) {
      const x = 40 + i * 14;
      const y = 15 + Math.round(Math.abs(Math.sin((i / 4) * Math.PI)) * 4);
      if (antes) for (let k = 0; k <= 14; k++) pontos(g, antes[0] + k, antes[1] + ((y - antes[1]) * k) / 14, 1, 1, FIO[1]);
      antes = [x, y];
    }
    for (let i = 0; i < N_LAMPADAS; i++) {
      const x = 40 + i * 14;
      const y = 16 + Math.round(Math.abs(Math.sin((i / 4) * Math.PI)) * 4);
      const cor = LAMPADAS[i % 4];
      // As lâmpadas se acendem em fila e depois correm como letreiro de fliperama. Sem clarões, ficam acesas e quietas.
      const acesa = ligado > i * 0.05;
      const forte = acesa && (!opcoes.claroes || Math.floor(ligado * 3) % 4 === i % 4);
      pontos(g, x - 1, y, 3, 1, LOJA.junta);
      pontos(g, x - 1, y + 1, 3, 4, acesa ? cor : 0x4a4048);
      if (acesa) { pontos(g, x, y + 2, 1, 2, 0xffffff); brilho(g, x, y + 3, forte ? [4, 7] : [4], cor, 0.12); }
    }
  }

  /** A caixa registradora: aberta por trás e com os fios para fora; ligada, a telinha vira jogo e a gaveta salta. */
  registradora(g, ligado) {
    const { x, y } = REGISTRO;
    const treme = ligado < 0 && this.t < LIGA ? Math.floor(this.t * 6) % 2 : 0;
    pontos(g, x - 1, y + 6, 24, 13, LOJA.junta);
    pontos(g, x + 3, y - 2, 18, 9, LOJA.junta);
    pontos(g, x, y + 7, 22, 11, 0x3f7a5c); pontos(g, x, y + 7, 22, 1, 0x79c878); pontos(g, x, y + 16, 22, 2, 0x2c5644);
    pontos(g, x + 4, y - 1, 16, 8, 0xb88a3c); pontos(g, x + 4, y - 1, 16, 1, 0xf0d080);
    pontos(g, x + 6, y + 1, 12, 6, 0x14121f);
    for (let i = 0; i < 6; i++) pontos(g, x + 8 + (i % 3) * 4, y + 9 + Math.floor(i / 3) * 3, 2, 2, i === 4 && ligado > 0 ? 0xffd766 : LOJA.creme);
    // A tampa de trás no tampo, e os fios
    if (this.t < LIGA) {
      pontos(g, x, y + 8, 5, 8, 0x14121f);
      for (const [i, cor] of [[0, 0xffd766], [1, 0xff9a4a], [2, 0x7cf08c]]) { pontos(g, x - 2 - i, y + 9 + i * 2 + treme, 4 + i, 1, cor); pontos(g, x - 2 - i, y + 9 + i * 2, 1, 5 - i, cor); }
    }
    if (ligado < 0) return;
    // Fase bônus: um bichinho marcha, e um tiro sobe
    const n = Math.floor(ligado * 2.5);
    const passo = [0, 1, 2, 3, 4, 3, 2, 1][n % 8];
    INVASOR[n % 2].forEach((l, j) => [...l].forEach((c, i) => { if (c === 'x') pontos(g, x + 7 + passo + i, y + 1 + j, 1, 1, 0x7cf08c); }));
    pontos(g, x + 10, y + 6 - (Math.floor(ligado * 8) % 5), 1, 1, 0xfff2c8);
    brilho(g, x + 12, y + 3, [8, 13], 0x7cf08c, 0.08);
    // A gaveta, cheia de moedas
    const sai = Math.min(4, Math.round(ligado * 24));
    pontos(g, x + 1, y + 14, 20, 3 + sai, LOJA.junta); pontos(g, x + 2, y + 14 + sai, 18, 3, 0x4f9470); pontos(g, x + 2, y + 13 + sai, 18, 1, 0xffd35c); pontos(g, x + 9, y + 15 + sai, 4, 1, 0xf0d080);
  }

  /** Moedas que saltam da gaveta e somem atrás do balcão. */
  pagar() { this.soltar(REGISTRO.x + 11, REGISTRO.y + 14, 16); }

  /** O cobertor de xadrez: dobrado no tampo e, depois, aberto no ar até as costas de Rai. */
  cobertor(g, k) {
    const [claro, , escuro] = LOJA.xadrez;
    if (k <= 0) {
      const { x, y } = DOBRADO;
      pontos(g, x - 1, y - 1, 16, 7, LOJA.tinta);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 14; i++) pontos(g, x + i, y + j, 1, 1, j % 3 === 2 ? escuro : LOJA.xadrez[(Math.floor(i / 3) + Math.floor(j / 3)) % 2]);
      pontos(g, x, y, 14, 1, claro);
      return;
    }
    if (k >= 1) return; // daqui em diante ele está no desenho de Rai
    const x = DOBRADO.x + (RAI.x + 2 - DOBRADO.x) * k;
    const y = DOBRADO.y + (RAI.y - 26 - DOBRADO.y) * k - Math.sin(k * Math.PI) * 26;
    for (let j = 0; j < 13; j++) {
      const onda = Math.round(Math.sin(k * 9 + j * 0.6) * 2);
      const m = 9 + Math.round(Math.sin(k * Math.PI) * 4) - Math.floor(j / 6);
      pontos(g, x - m - 1 + onda, y + j, m * 2 + 2, 1, LOJA.tinta);
      if (j && j < 12) for (let i = -m; i < m; i++) pontos(g, x + i + onda, y + j, 1, 1, j > 10 ? LOJA.creme : LOJA.xadrez[(Math.floor((i + 20) / 4) + Math.floor(j / 4)) % 2 ? 0 : 1]);
    }
  }

  avancarLoja(dt) {
    const { t } = this;
    const ligado = t - LIGA;
    const n = Math.floor(t / 0.17);
    this.nevar(dt);
    // A vela
    const treme = Math.floor(t * 8) % 3;
    for (const luz of this.calor) luz.setAlpha([0.94, 1, 0.88][treme]);
    const c = this.chama.clear();
    pontos(c, 53, 24, 3, 3, LOJA.chama[2]); pontos(c, 53 + (treme === 1 ? 1 : 0), 22, 2, 3, LOJA.chama[1]); pontos(c, 54, 25, 1, 2, LOJA.chama[0]);
    this.varalDeLuz(this.varal.clear(), ligado);
    this.registradora(this.maquina.clear(), ligado);
    // Kuri: sem jeito com o cobertor na mão, sorri quando a loja acende e quando ele enfim dorme
    const sorri = (ligado > 0.2 && ligado < 2.4) || (t > COBRE + VOO && t < COBRE + VOO + 1.6);
    this.kuri.setFrame(this.dePe && t < this.acordouEm + LEVANTA + 2 ? `kuri_sorri_${Math.floor(t / 0.16) % 4}` : t < FALAS_EM[1] ? `kuri_pena_${Math.floor(t / 0.4) % 2}` : sorri ? `kuri_sorri_${Math.floor(t / 0.16) % 4}` : n % 23 === 7 ? 'kuri_pisca_0' : n % 31 < 2 ? 'kuri_orelha_0' : `kuri_parada_${n % 6}`);
    // Rai não para quieto: conserta, comemora e se apaga de uma vez
    const coberto = t >= COBRE + VOO;
    if (this.acordouEm !== null) this.levantar(t - this.acordouEm);
    else this.quem.setFrame(t < LIGA ? `raiCena_conserta_${Math.floor(t / 0.13) % 4}` : t < DORME ? `raiCena_pronto_${Math.floor(ligado / 0.15) % 4}` : `raiCena_${coberto ? 'coberto' : 'dorme'}_${Math.floor(t / 1.2) % 2}`);
    this.cobertor(this.coberta.clear(), (t - COBRE) / VOO);
    const f = this.noAr.clear();
    if (t < LIGA && Math.floor(t * 2.3) % 3 !== 1) estalo(f, REGISTRO.x + 1, REGISTRO.y + 12, t, 3);
    if (t > DORME + 0.8 && this.acordouEm === null) this.sonho(f, t);
    this.voar(f, dt);
    // Antes de a máquina ligar, a loja é meia-luz. Com clarões, a luz pega na segunda tentativa.
    const luz = ligado < 0 ? 0 : !opcoes.claroes ? Math.min(1, ligado / 0.7) : ligado < 0.08 ? 0.8 : ligado < 0.2 ? 0.1 : 1;
    this.penumbra.setFillStyle(0x0c0a1c, 0.38 * (1 - luz));
  }

  /** Um "z" que sobe devagar. */
  sonho(g, t) {
    for (let i = 0; i < 2; i++) {
      const q = (t * 0.4 + i / 2) % 1;
      const [x, y] = [RAI.x - 2 - q * 9 + Math.round(Math.sin(q * 6)), RAI.y - 36 - q * 15];
      for (const [dx, dy, l] of [[0, 0, 4], [2, 1, 1], [1, 2, 1], [0, 3, 4]]) pontos(g, x + dx, y + dy, l, 1, PEDRA.texto, 1 - q);
    }
  }

  // ---------- O que se conta ----------

  nomear() {
    this.soar(NOME, 'resgate');
    const x = 500;
    const nome = texto(this, x + 14, 73, ACOLHIDA_DE_RAI.nome, { escala: 4, contorno: true, cor: PEDRA.texto }).setDepth(10);
    const g = this.add.graphics().setDepth(9);
    pano(g, x, 76, nome.width + 34, 42);
    this.placa = [g, nome, texto(this, 628, 125, ACOLHIDA_DE_RAI.linha, { origem: 1, contorno: true, cor: PEDRA.ouro }).setDepth(10)];
  }

  /** Uma fala por vez, no painel de baixo, com o rosto de quem fala. */
  dizer(i) {
    this.falando = i;
    for (const o of this.pagina) o.destroy();
    const fala = ACOLHIDA_DE_RAI.falas[i];
    const deRai = fala.quem === 'rai';
    const cor = deRai ? COR : 0x7cf08c;
    const { x, y, l, a } = PAINEL;
    const g = this.add.graphics().setDepth(10);
    painelDePedra(this, g, x, y, l, a);
    vaga(g, x + 7, y + 7, 48, cor, fundoDaCor(cor));
    // Só o rosto: o retrato dele, ou um recorte do quadro de Kuri.
    const rosto = deRai ? this.add.image(x + 8, y + 8, 'arte', 'rai_retrato').setOrigin(0) : this.add.image(x + 8 - 28 * 2, y + 8 - 12 * 2, 'arte', 'kuri_parada_0').setOrigin(0).setScale(2).setCrop(28, 12, 23, 23);
    this.pagina = [g, rosto.setDepth(11), texto(this, x + 66, y + 8, deRai ? 'Rai' : 'Kuri', { cor }).setDepth(11), texto(this, x + 66, y + 24, fala.texto, { largura: 520, cor: PEDRA.texto }).setDepth(11)];
    if (i && this.t - FALAS_EM[i] < 0.2) tocar('menu');
  }

  encerrar() {
    this.dica.setVisible(false);
    this.pagina.push(texto(this, PAINEL.x + 66, PAINEL.y + 40, ACOLHIDA_DE_RAI.fim, { cor: PEDRA.ouro }).setDepth(12));
    const b = botao(this, PAINEL.x + PAINEL.l - 156, PAINEL.y + 14, 144, { a: 32, escala: 2, tecla: 'Enter', nome: ACOLHIDA_DE_RAI.botao, tom: 'azul' }); // o mesmo botão acorda Rai e, depois, sai da tela
    for (const o of b.partes) o.setDepth(12);
    navegar(this, [b]);
    this.pronto = this.t + PROTECAO;
  }

  // ---------- Ele acorda ----------

  acordar() {
    this.acordouEm = this.t;
    this.pronto = Infinity;
    for (const o of this.pagina) o.destroy();
    this.pagina = [];
    tocar('raiAcorda');
  }

  /** "q" conta desde o primeiro tremor: a faísca pega, o cobertor voa e ele salta do caixote com as adagas na mão. */
  levantar(q) {
    if (this.dePe) { this.quem.setFrame(`rai_parada_${Math.floor(this.t / 0.13) % 6}`); return; }
    if (q < RELIGA) { this.quem.setFrame(`raiCena_coberto_${Math.floor(q / 0.1) % 2}`).setX((RAI.x + [0, 1, 0, -1][Math.floor(q / 0.05) % 4]) * P); return; }
    if (!this.saltou) { this.saltou = true; this.soltar(RAI.x, RAI.y - 30, 26); this.quem.setDepth(6).setFlipX(true); tocar('embaloPronto'); tocar('esquiva'); }
    const k = Math.min(1, (q - RELIGA) / (LEVANTA - RELIGA));
    const [x, y] = [RAI.x + (DE_PE.x - RAI.x) * k, RAI.y + (DE_PE.y - RAI.y) * k - Math.sin(k * Math.PI) * DE_PE.pulo];
    this.quem.setFrame(k < 1 ? `rai_corre_${Math.floor(k * 4) * 2}` : 'rai_parada_0').setPosition(Math.round(x) * P, (Math.round(y) - 13) * P);
    if (k >= 1) this.apresentar();
  }

  /** O momento de festa: quem ele é, o que diz e o que muda ao subir com ele. */
  apresentar() {
    this.dePe = true;
    this.pronto = this.t + PROTECAO;
    for (const o of this.placa) o.destroy();
    this.quem.setFlipX(false);
    const h = HEROIS.rai;
    const padrao = HEROIS[HEROI_PADRAO];
    this.kuri.setPosition(AO_LADO.x * P, AO_LADO.y * P).setDepth(3.5);
    const chao = this.add.graphics().setDepth(5.5);
    for (const [m, dy] of [[12, -2], [14, -1], [12, 0]]) pontos(chao, DE_PE.x - m, DE_PE.y + dy, m * 2, 1, LOJA.junta, 0.45);
    brilho(this.add.graphics().setBlendMode(Phaser.BlendModes.ADD).setDepth(5.6), DE_PE.x, DE_PE.y - 20, [22, 30, 39], h.cor, 0.06);
    festa(this, DE_PE.x * P, (DE_PE.y - 20) * P, [h.cor, FAISCA[1]], { forca: 0.1, cristais: 26 });
    tocar('resgate');
    // O balcão escurece para o lado dos textos.
    const sombra = this.add.graphics().setDepth(8);
    for (let i = 0; i < 12; i++) ret(sombra, 292 + i * 6, 0, i < 11 ? 6 : TELA.width, TELA.height, 0x0c0a16, 0.1 + i * 0.06);
    const x = COLUNA;
    const g = this.add.graphics().setDepth(10);
    const t = (...dados) => texto(this, ...dados).setDepth(10);
    const nome = t(x + 14, 27, ACOLHIDA_DE_RAI.nome, { escala: 4, contorno: true, cor: PEDRA.texto });
    pano(g, x, 30, nome.width + 34, 42);
    t(x + 14, 81, h.titulo, { contorno: true, cor: PEDRA.ouro });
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
    t(x + 150, 253, ACOLHIDA_DE_RAI.livre, { origem: 0.5, contorno: true, cor: PEDRA.texto });
  }

  update(_, delta) {
    const dt = Math.min(delta, 50) / 1000;
    this.t += dt;
    const { t } = this;
    while (this.feitos < this.marcos.length && t >= this.marcos[this.feitos][0]) this.marcos[this.feitos++][1]();
    if (this.naLoja) this.avancarLoja(dt); else this.avancarForja(dt);
    // A passagem é pelo escuro: ele já está nela quando a luz acaba.
    this.veu.setFillStyle(0x07050b, Math.max(0, Math.min(1, t < REVELA ? Math.max(1 - t / 0.5, (t - REVELA + 0.4) / 0.35) : 1 - (t - Math.max(REVELA, this.comeco)) / 0.6)));
  }
}
