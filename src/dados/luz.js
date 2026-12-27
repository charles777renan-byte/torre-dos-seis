// A luz de cada andar. Só desenho: nenhuma regra da luta passa por aqui.
export const LUZ = {
  camada: 0.9, // logo acima do chão: marcas, mana, inimigos e avisos ficam por cima do escuro
  corpos: 17.4, parteDosCorpos: 0.3, // o escuro passa bem mais fraco sobre a horda, e sempre por baixo dos sinais de perigo (17.5 em diante)
  claro: 70, some: 215, // pixels: até onde a luz é inteira, e em quantos ela acaba
  folga: 130, // quando a tela não está centrada em você, a luz acompanha até aqui
  halo: { camada: 0.97, forca: 0.27 }, // acima do véu do contraste, que o apagaria
  sombra: { camada: 9.4, forca: 0.42, maximo: 320, parte: 0.72, abaixo: 5 }, // parte: do corpo, sem contar arma nem rabo. abaixo: quem voa a deixa pelo menos tantos pixels além do próprio raio
  aceso: { camada: 0.98, maximo: 24, forca: 0.42, escala: 0.7 },
};

/** borda: a cor em que a cena mergulha longe de você. halo: a cor da luz em volta. */
export const LUZ_DO_ANDAR = {
  masmorra: { borda: 0x585496, halo: 0xffb060 },
  floresta: { borda: 0x426876, halo: 0xffc878 },
  cripta: { borda: 0x545c80, halo: 0xffd090 },
  espelhos: { borda: 0x685890, halo: 0xe0c8ff },
  gruta: { borda: 0x607cb0, halo: 0xffd0a0 },
  lago: { borda: 0x5c80a8, halo: 0xffd8b0 },
  forte: { borda: 0x68789c, halo: 0xffc890 },
  ninho: { borda: 0x606ca4, halo: 0xffd0a8 },
  minas: { borda: 0x744a54, halo: 0xff9040 },
  rio: { borda: 0x7c4c4c, halo: 0xff8838 },
  oficina: { borda: 0x6c5c58, halo: 0xffb460 },
  vulcao: { borda: 0x704458, halo: 0xff8038 },
};

/** Enfeites que têm luz própria. */
export const ACESOS = {
  braseiro: 0xffa040, velas: 0xffc070, cogumelos: 0x40e8d0, lampiao: 0xffb050, cristaisDaMina: 0x60a8ff, pedraComBrasa: 0xff8030, lavaEscorrida: 0xff7028,
};

/** Enfeites rentes ao chão: não fazem sombra. */
export const DEITADOS = new Set(['grade', 'cacos', 'bolhas', 'peixesParados', 'ossadaNoGelo', 'teia', 'flores', 'ossos', 'penaNegra', 'escamaCravada']);
