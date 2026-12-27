import { serie } from './visual.js';

/**
 * Fênix Negra, guardiã do andar 12 e fim da Forja. Voa, risca o chão de fogo e, quando cai, vira ovo.
 * Quem quebra o ovo a tempo vence; quem não quebra luta de novo com ela, uma vez só.
 */
export const FENIX = {
  nome: 'Fênix Negra', titulo: 'a que Não Termina', artigo: 'a', classe: 'Fenix', chefe: true, manso: true, voa: true,
  fala: 'Ela já caiu muitas vezes. Nenhuma foi a última',
  vida: 150000, velocidade: 74, dano: 13, energia: 120, raio: 26, firmeza: 1, ritmo: 9, descanso: 0.9, distancia: 100, sobe: 30, ceu: 34,
  quadros: serie('fenix_anda_', 8), morte: serie('fenix_morte_', 5), poseLivre: 'penas',
  pouso: 'fenixSurge', queda: 'fenixCai', passada: { som: 'fenixAsa', quadros: 8 }, vozes: { cruz: 'rasante2' }, // o primeiro nome é do Lich
  ataques: [{ id: 'rasante2' }, { id: 'penas' }, { id: 'mergulho3' }, { id: 'grito', vida: 0.35 }, { id: 'cruz', ciclo: 1 }],
  abertura: ['penas', 'rasante2', 'mergulho3'],
  altura: 14, // do voo parado
  // Passa por você, freia do outro lado e solta uma onda de vento com uma brecha.
  rasante2: {
    aviso: 1, largura: 46, passa: 105, ate: 300, dura: 0.45, dano: 16, horda: 0.5,
    onda: { depois: 0.25, r0: 18, velocidade: 150, alcance: 270, espessura: 12, brecha: 0.55, desvio: [0.3, 0.7], dano: 13, sopra: 110 },
  },
  cruz: { aviso: 1, depois: 0.95 }, // da segunda volta: o rasante duas vezes, com os números dele
  // Levas de três penas; a do meio cai em você. "fogo": daqui para baixo, cada pena deixa uma brasa no chão.
  penas: { aviso: 0.95, levas: 3, maisLevas: { vida: 0.65, levas: 4 }, intervalo: 0.55, raio: 19, entre: 50, dano: 13, horda: 0.4, fogo: { vida: 0.65, raio: 9, tempo: 1.7 } },
  // Cai em linha reta, deixa fogo no caminho e fica com o bico preso na pedra: é a sua vez.
  mergulho3: {
    aviso: 1.05, largura: 38, passa: 46, minimo: 90, ate: 230, dura: 0.32, dano: 17, bate: 34, horda: 0.6, sobe: 78,
    fogo: { raio: 11, tempo: 4, passo: 15 }, duplo: { vida: 0.65, depois: 0.75 }, cravada: { tempo: 1.7, fragil: 0.3 },
  },
  // Uma estrela de fogo negro, e outra nos vãos da primeira.
  grito: { aviso: 1.1, pontas: 8, de: 34, ate: 300, largura: 20, ativo: 0.25, depois: 0.85, dano: 14, horda: 0.5 },
  fases: [
    { vida: 0.65, titulo: 'As penas pegaram fogo', texto: 'O chão onde elas caem também queima' },
    { vida: 0.35, titulo: 'Ela está quase caindo', texto: 'Guarde fôlego: a luta não acaba no chão' },
  ],
  pressa: { vida: 0.35, descanso: 0.7 },
  ovo: {
    cai: 1.5, tempo: 10, // segundos até ele poder ser ferido, e quantos você tem
    parte: 0.2, folego: 8, minimo: 0.03, // vida dele: o que você tirou dela em "folego" segundos, em média, até esta parte da vida dela
    trincas: 4, entre: 0.4, // cada quarto da vida é uma trinca, e entre duas passa ao menos isto: o golpe que sobra segue rachando, mas não de uma vez
    longe: [120, 140, 100, 160], alto: [-90, 34], // a que distância de você ele cai, e até onde para cima e para baixo: embaixo a faixa e os botões o cobririam
    chao: 60, pedra: 27, passo: 38, // o chão seco em volta dele e as pedras do caminho
    choque: { raio: 135, horda: 0.5, forca: 260 },
    ultimos: 3, // a contagem muda de cor
  },
  nasce: { tempo: 1.3, raio: 38, dano: 15, vida: 0.4 },
};
