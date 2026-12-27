import { serie, visual } from './visual.js';
import { INIMIGOS_DO_FORTE } from './inimigosDoForte.js';
import { INIMIGOS_DO_NINHO } from './inimigosDoNinho.js';
import { INIMIGOS_DO_RIO } from './inimigosDoRio.js';
import { INIMIGOS_DAS_MINAS } from './inimigosDasMinas.js';
import { INIMIGOS_DA_OFICINA } from './inimigosDaOficina.js';
import { INIMIGOS_DO_VULCAO } from './inimigosDoVulcao.js';

export { serie };

export const LIMITE_INIMIGOS = 300;
export const VAGAS_RESERVADAS = 8; // para chefes, elites e casulos entrarem com a tela cheia

// Quem surge em cada andar está em dados/andares. grupo: quantos chegam juntos.
// some: quando fica longe demais, sai da partida em vez de reaparecer à sua frente.
// sobe: pixels que o desenho fica acima do ponto de colisão, para os pés caírem no lugar certo.
// voa: água e blocos de gelo não pegam nele. maximo: quantos podem estar vivos ao mesmo tempo.
// soNoGelo: não entra na mistura dos andares sem fim. semElite: nunca vem como elite.
export const INIMIGOS = {
  slime: {
    nome: 'Slime', artigo: 'um',
    vida: 10, velocidade: 42, dano: 8, energia: 1, raio: 8, firmeza: 0,
    ...visual('slime', 8, 3), ritmo: 11,
  },
  morcego: {
    nome: 'Morcego', artigo: 'um', grupo: 6, atravessa: true, voa: true, sobe: 9,
    vida: 6, velocidade: 68, dano: 5, energia: 1, raio: 6, firmeza: 0,
    ...visual('morcego', 6), ritmo: 18,
  },
  orc: {
    nome: 'Orc Blindado', artigo: 'um',
    vida: 60, velocidade: 28, dano: 14, energia: 4, raio: 12, firmeza: 0.7,
    ...visual('orc', 8, 3), ritmo: 7, sobe: 9,
  },
  // Goblins andam em bando: são a massa da floresta.
  goblin: {
    nome: 'Goblin', artigo: 'um', grupo: 3,
    vida: 11, velocidade: 47, dano: 8, energia: 1, raio: 8, firmeza: 0,
    ...visual('goblin', 8, 3), ritmo: 12, sobe: 8,
  },
  xama: {
    nome: 'Goblin Xamã', artigo: 'um',
    vida: 22, velocidade: 38, dano: 8, energia: 3, raio: 9, firmeza: 0.2,
    ...visual('xama', 8, 3), ritmo: 9, sobe: 8,
    disparo: { distancia: 135, ritmo: 3, velocidade: 72 },
  },
  javali: {
    nome: 'Javali', artigo: 'um',
    vida: 30, velocidade: 45, dano: 10, energia: 3, raio: 10, firmeza: 0.3,
    ...visual('javali', 8, 4), ritmo: 8, sobe: 5,
    investida: { alcance: 125, preparo: 0.6, velocidade: 240, duracao: 0.6, descanso: 1.6 },
  },
  // Só surgem com a Rainha Aranha. O casulo que não for destruído a tempo se abre.
  aranhinha: {
    nome: 'Aranhinha', artigo: 'uma',
    vida: 6, velocidade: 60, dano: 5, energia: 1, raio: 6, firmeza: 0,
    ...visual('aranhinha', 6), ritmo: 18,
  },
  casulo: {
    nome: 'Casulo', artigo: 'um', raro: true,
    vida: 45, velocidade: 0, dano: 6, energia: 4, raio: 10, firmeza: 1,
    ...visual('casulo', 6), sombra: serie('aranhinha_s', 3), ritmo: 6,
    choca: { id: 'aranhinha', quantos: 6, tempo: 6 },
  },
  // remonta: na primeira queda vira um monte de ossos e volta, uma vez só. Ver entidades/Ossadas.js.
  esqueleto: {
    nome: 'Esqueleto', artigo: 'um',
    vida: 16, velocidade: 46, dano: 9, energia: 1, raio: 8, firmeza: 0,
    ...visual('esqueleto', 8, 3), ritmo: 11, sobe: 8,
    remonta: { tempo: 2, vida: 0.5 },
  },
  // divide: o que ele solta ao cair.
  ossuario: {
    nome: 'Ossuário', artigo: 'um',
    vida: 80, velocidade: 34, dano: 12, energia: 5, raio: 12, firmeza: 0.6,
    ...visual('ossuario', 8, 3), ritmo: 7, sobe: 9,
    divide: { id: 'esqueleto', quantos: 3, remontado: true },
  },
  cavaleiro: {
    nome: 'Cavaleiro de Vidro', artigo: 'um',
    vida: 70, velocidade: 40, dano: 14, energia: 5, raio: 11, firmeza: 0.5,
    ...visual('cavaleiro', 8, 3), ritmo: 8, sobe: 9,
    divide: { id: 'estilhaco', quantos: 3 },
  },
  estilhaco: {
    nome: 'Estilhaço', artigo: 'um',
    vida: 8, velocidade: 26, dano: 7, energia: 1, raio: 7, firmeza: 0,
    ...visual('estilhaco', 6), ritmo: 5, sobe: 2, some: true,
  },
  // placa: ao cair na neve, deixa um pedaço de gelo. Matar em fila constrói a sua pista.
  slimeGlacial: {
    nome: 'Slime Glacial', artigo: 'um',
    vida: 12, velocidade: 40, dano: 8, energia: 1, raio: 8, firmeza: 0,
    ...visual('slimeGlacial', 8, 3), ritmo: 9, placa: true,
  },
  // matilha: um persegue e dois fecham os lados. Ver entidades/Alcateias.js.
  lobo: {
    nome: 'Lobo Branco', artigo: 'um', grupo: 3, matilha: true, maximo: 12,
    vida: 26, velocidade: 62, dano: 9, energia: 2, raio: 9, firmeza: 0.1,
    ...visual('lobo', 8, 4), ritmo: 12, sobe: 5,
    pulo: { lado: 125, desvio: 75, corre: 88, reune: 3, ordem: 0.35, preparo: 0.7, largura: 18, velocidade: 230, duracao: 0.5, descanso: 0.8, tombo: 1.6, fragil: 0.25, volta: 3, trios: 2 },
  },
  // buraco: submerso, não existe na horda. Só entra nela ao cair. Ver entidades/Buracos.js.
  peixe: {
    nome: 'Peixe-lança', artigo: 'um', buraco: true, soNoGelo: true, semElite: true, maximo: 8,
    vida: 20, velocidade: 34, dano: 11, energia: 2, raio: 8, firmeza: 0,
    ...visual('peixe', 8, 4), ritmo: 9,
    salto: { racha: 0.5, perto: 70, longe: 120, aviso: 1.1, raio: 20, parte: 0.5, preso: 2, fragil: 0.5, entre: 0.8 },
  },
  // canta: puxa você e a horda para perto. Ver entidades/Cantos.js.
  ondina: {
    nome: 'Ondina', artigo: 'uma', canta: true, maximo: 3,
    vida: 34, velocidade: 30, dano: 8, energia: 5, raio: 10, firmeza: 0.4,
    ...visual('ondina', 8, 4), ritmo: 7, sobe: 8,
    canto: { distancia: 140, canta: 3, descansa: 2.5, alcance: 170, puxa: 22, teto: 34, horda: 120, puxaHorda: 45, para: 26, cala: 45, calada: 3, fragil: 0.25 },
  },
  ...INIMIGOS_DO_FORTE,
  ...INIMIGOS_DO_NINHO,
  ...INIMIGOS_DAS_MINAS,
  ...INIMIGOS_DO_RIO,
  ...INIMIGOS_DA_OFICINA,
  ...INIMIGOS_DO_VULCAO,
};
