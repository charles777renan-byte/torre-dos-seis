// O contraste da luta: separa você e os inimigos do resto quando a tela enche.
export const MODOS_DE_CONTRASTE = [
  { nome: 'Desligado', recado: 'Contraste desligado' },
  { nome: 'Automático', recado: 'Contraste automático: age quando a tela enche' },
  { nome: 'Forte', recado: 'Contraste forte: vale o tempo todo' },
  { nome: 'Vivo', recado: 'Contraste vivo: as magias passam por baixo da horda' },
];

export const CONTRASTE = {
  // Enchimento da tela: cada inimigo à vista conta 1, e cada magia por cima deles, "magia".
  comeca: 14, cheia: 40, magia: 0.7,
  sobe: 1.6, desce: 0.7, // quanto muda por segundo: entra depressa e sai devagar, sem piscar
  // As magias entre estas camadas passam por cima da horda. Todas juntas viram uma só, com esta força no máximo da tela cheia.
  de: 11.7, ate: 17, camada: 12.9, magias: 0.5, magiasForte: 0.35,
  // No Vivo elas mudam de lugar, e não de cor: por baixo da horda, com o claro inteiro e o miolo um pouco mais leve. "entra" e "sai" longe um do outro, para não ficar trocando.
  vivo: { camada: 9.3, entra: 0.35, sai: 0.12, miolo: 0.62, claro: 0.13 },
  nitida: 11.6, // logo acima da horda e fora da camada: para formas finas e poucas, que não tampam ninguém e sumiriam se clareassem
  fundo: 9.6, // logo abaixo da horda e também fora da camada: para formas grandes, que ficam com a cor inteira sem tampar ninguém
  veu: { cor: 0x0b0e1c, camada: 0.95, sempre: 0.2, cheia: 0.42, forte: 0.55 }, // acalma o chão, os enfeites e as marcas
  linha: { heroi: 0xfff6dc, chefe: 0xffe2a8, sempre: 0.45 },
  aperto: 0.5, numeros: 14, // daí em diante, só críticos, chefes, elites e você têm números, e poucos por vez
  recado: 1.8,
};
