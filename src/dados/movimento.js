// Esquiva de Asahi. Tempos em segundos, distâncias em pixels.
export const ESQUIVA = {
  distancia: 60, duracao: 0.18, recarga: 3, invulneravel: 0.24,
  // Por um Fio: o golpe chegou durante a esquiva.
  fio: {
    contato: 0.09, // corpo a corpo com inimigo comum só conta no comecinho da esquiva
    intervalo: 5, lento: 0.5, ritmo: 0.4, dano: 0.25, duracao: 3,
  },
};
