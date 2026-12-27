// Lugares especiais que surgem perto de Asahi e dão motivo para andar.
export const SANTUARIOS = {
  altar: 135, // segundo do andar em que o Altar Proibido surge
  primeiro: 45, ritmo: 60, vida: 45, limite: 2, perto: 300, longe: 480,
  tipos: {
    bau: {
      nome: 'Baú Selado', peso: 3, cor: 0xffd35c, raio: 46, tempo: 6, perda: 0.5, dica: 'Fique no círculo até o selo se partir',
      // A horda reage quando Asahi começa a romper o selo.
      cerco: 8, cercoPorMinuto: 1.4, cercoMaximo: 30, distancia: 190,
    },
    // O Altar não entra no sorteio: vem um por andar, na hora dele, enquanto ainda couber um pacto.
    altar: { nome: 'Altar Proibido', peso: 0, cor: 0x9af07a, raio: 22, dica: 'Toque para ver dois pactos' },
    fonte: { nome: 'Fonte de Cura', peso: 2, cor: 0x7ae0ff, raio: 20, cura: 0.2, dica: 'Toque para se curar' },
  },
};
