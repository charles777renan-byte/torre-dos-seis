// O peso dos golpes: clarão no acerto, marcas no chão e pedaços de quem cai. Nada aqui muda regra ou dano.
import { PODERES } from './poderes.js';
import { FUSOES } from './fusoes.js';
import { TECNICAS } from './tecnicas.js';
import { ESPECIAIS } from './especiais.js';
import { HEROIS } from './herois.js';

export const ACERTO = {
  porQuadro: 6, // clarões novos por quadro; o resto da horda só pisca
  entre: 0.16, // segundos entre dois clarões no mesmo inimigo
  minimo: 0.05, // dano menor que esta parte da vida cheia é queimadura ou veneno, e não clareia
  amassa: 0.11, // por quanto tempo o corpo cede
  // O corpo acende: um branco curto, e depois a cor do elemento por cima, com o rosto à vista. Com a tela cheia, o branco é raro: contínuo, ele apagaria a horda.
  branco: 0.05, brancoEntre: 0.3, brancos: 10, // quanto dura, o descanso de cada inimigo e quantos cabem juntos
  cor: 0.14, corEntre: 0.2, forca: 0.75, // a cor pulsa: entre um golpe e outro, o desenho volta por um instante
};

/** Muita gente caindo no mesmo instante pesa: o jogo prende a respiração por um momento. */
export const BAQUE = { quedas: 9, para: 40, entre: 2.2 };

/** Do mais claro ao mais escuro: "tom" é a cor do estalo de quem cai; "fagulhas", o que voa. */
export const TONS = {
  fogo: { tom: 0xffc27a, fagulhas: [0xfff6c8, 0xffc23c, 0xff7a2c] },
  gelo: { tom: 0xbfeaff, fagulhas: [0xffffff, 0xdff8ff, 0x8fd8ff] },
  raio: { tom: 0xfff07a, fagulhas: [0xffffff, 0xfff9b8, 0xffe14a] },
  vento: { tom: 0xb4ffdf, fagulhas: [0xffffff, 0xc8ffe8, 0x6ff0c0] },
  sombra: { tom: 0xbf90ff, fagulhas: [0xd8b8ff, 0xb070ff, 0x6a34b8] },
  luz: { tom: 0xfff4c0, fagulhas: [0xffffff, 0xfff2b0, 0xffd35c] },
  terra: { tom: 0xd2d6a4, fagulhas: [0xbdb8b4, 0x8b8791, 0x86b25c] },
  agua: { tom: 0x9cc6ff, fagulhas: [0xeaf6ff, 0x9ad0ff, 0x5a94ff] },
  sangue: { tom: 0xcc5a70, fagulhas: [0xcc3c58, 0x941a3c, 0x5c1030] },
  tempo: { tom: 0xd4def4, fagulhas: [0xf2f6ff, 0xc4d0e8, 0x98a4c0] },
};

/** A cor que acende por cima do corpo ferido: o tom mais fechado, porque um tom claro lavaria o rosto. Terra, sombra e sangue já são escuros e usam o do meio. */
const ESCUROS = ['terra', 'sombra', 'sangue'];
export const corDoCorpo = (elemento) => TONS[elemento].fagulhas[ESCUROS.includes(elemento) ? 1 : 2];

/** Quem cai num mesmo quadro além de "cheio", ou com a tela já coberta de restos, só estala: ninguém veria cada fim. */
export const RESTOS = { total: 260, cheio: 14, apertado: 130, largura: 350, altura: 210, estalo: 0.12, empurrao: 160, elite: 1.2 };

/**
 * Cada elemento acaba com um inimigo do seu jeito, usando o próprio desenho dele. Assim, inimigo novo já nasce com os dez fins.
 * Cada passo é o corpo inteiro, ou "partes" (colunas e linhas em que ele se divide), ou "faixas" que somem uma a uma.
 * tinta: uma cor ou várias em sequência. modo: "cheio" cobre o desenho, "luz" clareia por cima e "tinge" só muda a cor.
 * afunda: desce pelo chão, com os pés sumindo primeiro. largura e altura: até onde o corpo estica. pes: estica sem sair do chão. empurra: quanto do golpe ele leva junto.
 */
export const FINS = {
  // Vira carvão e sobe em cinzas.
  fogo: [
    { dura: 0.1, tinta: [0xfff0b0, 0xff8a2c], modo: 'cheio', firme: true },
    { partes: [4, 4], espera: 0.08, dura: 0.65, forca: 20, sobe: 44, cai: -40, giro: 3, encolhe: 0.15, empurra: 0.25, tinta: [0xff7a2c, 0x7a2a14, 0x2a1618, 0x1a1016], modo: 'cheio' },
  ],
  // Fica de vidro e se parte.
  gelo: [
    { dura: 0.09, tinta: 0xdff8ff, modo: 'cheio', firme: true },
    { partes: [3, 3], espera: 0.08, dura: 0.55, forca: 95, sobe: 90, giro: 14, empurra: 0.6, tinta: 0x5aa8d8, modo: 'luz' },
  ],
  // Pisca em negativo e racha ao meio.
  raio: [
    { dura: 0.16, tinta: [0xffffff, 0x18102c, 0xfff07a], modo: 'cheio', firme: true },
    { partes: [2, 1], espera: 0.15, dura: 0.32, forca: 150, sobe: 40, giro: 5, empurra: 0.4, tinta: [0xfff07a, 0x4a4030, 0x241c28], modo: 'cheio' },
  ],
  // É levado, girando.
  vento: [{ dura: 0.6, leva: [240, 170], sobe: 130, cai: 260, giro: 22, largura: 0.25, altura: 0.25, freio: 1.2 }],
  // O chão o engole.
  sombra: [{ dura: 0.42, tinta: [0xb070ff, 0x4a2488, 0x2a1450, 0x160c2c], modo: 'cheio', afunda: true, largura: 1.15, firme: true, camada: 9.5 }],
  // Afina e sobe num fio.
  luz: [{ dura: 0.34, tinta: [0xffffff, 0xfff4c0, 0xffd35c], modo: 'cheio', largura: 0.06, altura: 2.6, pes: true, firme: true, camada: 11.5 }],
  // É esmagado.
  terra: [
    { dura: 0.3, tinta: [0xffffff, 0x8b8791, 0x5d5a6b], modo: 'tinge', largura: 1.7, altura: 0.12, pes: true, ritmo: 'baque' },
    { partes: [3, 2], espera: 0.05, dura: 0.45, forca: 60, sobe: 80, giro: 9, encolhe: 0.4, empurra: 0.4, tinta: 0x9a948c, modo: 'tinge' },
  ],
  // Derrete numa poça.
  agua: [{ dura: 0.45, tinta: [0xeaf6ff, 0x5a94ff, 0x2c58c0], modo: 'cheio', largura: 1.5, altura: 0.1, pes: true, ritmo: 'freia', firme: true }],
  // Escurece e se desfaz em gotas. Vinho, longe do rosa dos avisos.
  sangue: [
    { dura: 0.1, tinta: 0x941a3c, modo: 'cheio', firme: true },
    { partes: [3, 3], espera: 0.08, dura: 0.45, forca: 60, sobe: 60, cai: 420, giro: 9, encolhe: 0.25, empurra: 0.5, tinta: [0x941a3c, 0x741436, 0x4a0c26], modo: 'cheio' },
  ],
  // Para, perde a cor e se apaga em faixas.
  tempo: [
    { dura: 0.22, tinta: 0x98a4c0, modo: 'cheio', firme: true },
    { faixas: 4, espera: 0.21, dura: 0.12, entre: 0.05, desliza: 60, tinta: 0xd4def4, modo: 'cheio' },
  ],
};

/** A queda do guardião, em segundos e pixels. As camadas ficam acima do contraste (17), que desbotaria tudo, e abaixo dos avisos (18) e do herói (20). */
export const DESFECHO = {
  estouro: 0.75, fim: 1.75, pula: 0.35, // quando ele estoura, quando as cartas abrem e desde quando dá para pular
  folego: 0.8, // sem dano depois dela: quem parou dentro da lava tem tempo de sair
  noite: 0x0a0a18, escuro: 0.72,
  onda: 470, some: 420, // a onda que leva a horda: pixels por segundo, e onde o desenho dela acaba
  luz: { cor: 0xffd35c, clara: 0xfff6dc, branca: 0xffffff },
  cacos: { partes: [6, 6], dura: 1, forca: 190, sobe: 150, cai: 330, giro: 12, empurra: 0 },
  premio: { quantos: 26, dura: 0.95, sobe: 190, cai: 520 }, // só enfeite: a mana de verdade já vem sozinha
  folga: { x: 150, y: 60 }, vai: 0.22, volta: 0.4, // até onde ele pode cair sem a tela sair do lugar
  camadas: { veu: 17.1, raios: 17.2, corpo: 17.3, cacos: 17.4, premio: 17.5, frente: 17.6 },
};

/** A subida de nível, em segundos e pixels. Curta, porque acontece dezenas de vezes por partida. */
export const CELEBRACAO = {
  comum: 0.45, marcante: 0.65, // o marcante traz técnica, emblema, traço ou caminho
  descanso: 2, // segundos de partida: antes disso, as cartas abrem direto
  luz: { cor: 0xffd35c, clara: 0xffe9a8, branca: 0xffffff },
  mana: { cor: 0x6fe8f0, quantos: 14 }, raio: 125,
  camadas: { chao: 17.05, frente: 17.65 }, // acima da horda e do contraste, atrás dos avisos (18) e do herói (20)
};

/** O que não vem de um poder nem de um herói. */
const OUTRAS = { golpeUnico: ['luz'], erupcao: ['terra'], clarao: ['sombra'], sombraFiel: ['sombra'], exagero: ['fogo'], barril: ['fogo'], peca_pavio: ['fogo'], peca_fuligem: ['fogo'], peca_ninho: ['fogo'], peca_goela: ['terra'], peca_paraRaios: ['raio'], peca_bobinas: ['raio'], peca_cobre: ['raio'], peca_desmedido: ['terra'], peca_estelar: ['luz'], peca_outroLado: ['luz'], peca_dado: ['vento'], peca_prodigio: ['luz'], centelha: ['fogo'], torreta: ['fogo'] };

const vistos = new Map();
/** Os elementos de uma fonte de dano. Uma fusão tem dois, e os clarões dela se alternam. */
export function elementosDaFonte(fonte) {
  let e = vistos.get(fonte);
  if (!e) {
    const dono = ESPECIAIS[fonte]?.dono ?? (fonte.startsWith('golpe_') ? fonte.slice(6) : null);
    e = PODERES[fonte] ? [fonte] : FUSOES[fonte]?.par ?? (TECNICAS[fonte] ? [TECNICAS[fonte].magia] : HEROIS[dono] ? [HEROIS[dono].elemento] : OUTRAS[fonte] ?? ['luz']);
    vistos.set(fonte, e);
  }
  return e;
}

/** Quantos segundos cada marca fica no chão. */
export const MARCAS = { fogo: 5, gelo: 4, raio: 3.5, vento: 1.8, sombra: 4, luz: 2.2, terra: 6, agua: 3.5, sangue: 4.5, tempo: 2.5 };

/** Elementos cuja marca pode ser grande: eles têm um segundo desenho, de raio 60. */
export const MARCAS_GRANDES = ['fogo', 'gelo', 'terra', 'vento', 'sombra', 'agua'];

/** Animações que deixam marca: [elemento, raio da marca na escala 1]. */
export const MARCA_DA_ANIMACAO = {
  nova_gelo: ['gelo', 62], voto_quebra: ['gelo', 46],
  martelada_gelo: ['gelo', 36], bloco_estoura: ['gelo', 54], bola_estoura: ['gelo', 34],
  estopim: ['fogo', 40], devolucao: ['fogo', 40], exagero: ['fogo', 74], coluna_fogo: ['fogo', 26], lufada_fogo: ['fogo', 24],
  espinhos: ['terra', 44], racha_chao: ['terra', 38], arma_cai: ['terra', 12], punho: ['terra', 34],
  estouro_trovao: ['raio', 26], estouro_raio: ['raio', 15], farol_salto: ['raio', 28], raio_chamado: ['raio', 30], anel_choque: ['raio', 40],
  estouro_vento: ['vento', 32], jato: ['agua', 24], respingo: ['agua', 13],
  boca_sombra: ['sombra', 26], poco_sombra: ['sombra', 14], implosao: ['sombra', 44], nome_cai: ['sombra', 18], clarao: ['sombra', 20],
  // As fusões refeitas
  brasa_corte: ['fogo', 20], flor_brasa: ['fogo', 40], estouro_passo: ['raio', 30], pouso_legiao: ['raio', 14], relogio_raio: ['raio', 26],
  geiser_boca: ['agua', 24], queda_quente: ['agua', 13], nova_abissal: ['gelo', 62], quebra_tempo: ['gelo', 62], desabe: ['terra', 30],
  arma_estoura: ['luz', 24], flor_sangue: ['sangue', 17],
};

/** As cores do corpo de cada inimigo, para os pedaços que voam quando ele cai. */
export const PEDACOS = {
  slime: [0xc4f2a4, 0x79c878, 0x4b9669], morcego: [0x9d9ac8, 0x6f6a9c, 0x484570], orc: [0xa3b964, 0xb4bacb, 0x7c839b],
  goblin: [0x9cc4c0, 0x62908f, 0x7a5648], xama: [0x9cc4c0, 0xb08a72, 0xece2c6], javali: [0xb08a72, 0x7a5648, 0x4c3436],
  aranhinha: [0xa486c0, 0x67508c, 0x382a58], casulo: [0xf2f0fa, 0xb9bbdc, 0xa486c0],
  esqueleto: [0xf4ecd6, 0xece2c6, 0xbfae8e], ossuario: [0xece2c6, 0xbfae8e, 0x80705f],
  cavaleiro: [0xf2fbff, 0xb4dcec, 0x7aaecb], estilhaco: [0xf2fbff, 0xb4dcec, 0x47789c],
  slimeGlacial: [0xdff8ff, 0x8fd8ff, 0x3a8ad0], lobo: [0xf2f0fa, 0xb9bbdc, 0x5c7288], peixe: [0xb4dcec, 0x47789c, 0xe89a54], ondina: [0xc8ffe8, 0x6ff0c0, 0x8fd8ff],
  urso: [0xb08a72, 0x7a5648, 0xf2f0fa], serpente: [0xb4dcec, 0x7aaecb, 0x4ae0e8],
  escudeiro: [0x9cc4c0, 0x7a5648, 0xb4bacb], arremessador: [0x9cc4c0, 0xb08a72, 0x7c839b],
  filhote: [0xf2f0fa, 0xb9bbdc, 0x5c7288], cultista: [0xece2c6, 0xb08a72, 0x6ff0c0],
  kobold: [0xe29a62, 0xb0623e, 0xd9a868], barril: [0xb08a72, 0x7a5648, 0x7c839b],
  salamandra: [0x695f78, 0xffb02e, 0x474058], magma: [0xffb02e, 0xf0601c, 0x695f78], magminha: [0xffb02e, 0xf0601c, 0xa8321a],
  automato: [0xe6b27a, 0xc98a2c, 0x7c4a36], torreta: [0xb4bacb, 0x7c839b, 0x4c5169], prensa: [0xb4bacb, 0xd9a23c, 0x4c5169], cinza: [0x93859c, 0x474058, 0xffb02e], centelha: [0xfff9b8, 0xffe14a, 0xff7a2c],
  gigante: [0x9cc4c0, 0xb4bacb, 0xf2f0fa], dragao: [0xf2f0fa, 0xb9bbdc, 0x5c7288],
  verme: [0x8b8791, 0x5d5a6b, 0xe0904a], peca: [0xd8964a, 0xb4bacb, 0x7ce8f4],
};
export const PEDACOS_COMUNS = [0xbdb8b4, 0x8b8791, 0x5d5a6b];
