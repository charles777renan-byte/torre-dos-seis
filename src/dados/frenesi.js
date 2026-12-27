// Frenesi: abates seguidos sobem de grau. Perde "queda" + "quedaPorPonto" × pontos a cada segundo.
export const FRENESI = {
  queda: 1, quedaPorPonto: 0.04, maximo: 400,
  folga: 0.85, // só desce de grau abaixo de 85% do que ele exige, para não ficar piscando
  graus: [
    { nome: 'Aquecido', pontos: 25, energia: 0.1, cor: 0x8fd8ff },
    { nome: 'Veloz', pontos: 75, energia: 0.2, cor: 0x6ff0c0 },
    { nome: 'Feroz', pontos: 150, energia: 0.3, cor: 0xffd35c },
    { nome: 'Lendário', pontos: 280, energia: 0.4, cor: 0xff7a94 },
  ],
};
