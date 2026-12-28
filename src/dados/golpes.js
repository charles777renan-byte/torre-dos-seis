// O golpe corpo a corpo de cada herói. Sai sozinho quando há alguém perto, não ocupa espaço de magia e evolui com o nível.
/** Níveis do herói em que o golpe sobe de grau. */
export const NIVEIS_DO_GOLPE = [5, 10, 16, 24];
export const GRAU_MAXIMO = NIVEIS_DO_GOLPE.length + 1;
/** Quanto cada nível do herói soma ao dano do golpe, além do grau. */
export const DANO_POR_NIVEL = 0.05;

/** O grau neste nível. "adiante" são os graus que o conjunto de peças adianta. */
export const nivelDoGolpe = (nivel, adiante = 0) => Math.min(GRAU_MAXIMO, 1 + adiante + NIVEIS_DO_GOLPE.filter((n) => nivel >= n).length);

/** Os níveis em que o golpe ainda sobe, com os graus que ele já tem adiantados. */
export const niveisQueSobem = (adiante = 0) => NIVEIS_DO_GOLPE.slice(0, NIVEIS_DO_GOLPE.length - adiante);

/** Em que nível do herói o golpe sobe outra vez, ou null no último grau. */
export const proximoGrau = (nivel, adiante = 0) => niveisQueSobem(adiante).find((n) => n > nivel) ?? null;

// "ganhos" diz o que muda ao chegar em cada grau, do segundo em diante.
export const GOLPES = {
  asahi: {
    id: 'golpe_asahi', nome: 'Cajadada em Brasa', icone: 'icone_golpeAsahi', cor: 0xffc23c, classe: 'Cajadada',
    resumo: 'Três cajadadas. A última bate no chão e deixa fogo.',
    ganhos: ['Bate mais longe', 'Vem mais depressa', 'O fogo cobre mais chão', 'A batida racha tudo em volta'],
    // dano: ida, volta, batida
    niveis: [
      { dano: [11, 11, 24], recarga: 2.2, alcance: 50, raio: 32, brasa: 2 },
      { dano: [13, 13, 28], recarga: 2.2, alcance: 56, raio: 36, brasa: 2.4 },
      { dano: [16, 16, 34], recarga: 2, alcance: 58, raio: 40, brasa: 2.8 },
      { dano: [19, 19, 42], recarga: 2, alcance: 62, raio: 47, brasa: 3.4 },
      { dano: [24, 24, 54], recarga: 1.8, alcance: 68, raio: 56, brasa: 4 },
    ],
    abertura: 1.15, intervalo: 0.24, demora: 0.1, adiante: 26, parteDaBrasa: 0.22, empurrao: 35, empurraoForte: 110,
  },
  nagi: {
    id: 'golpe_nagi', nome: 'Chute Ventania', icone: 'icone_golpeNagi', cor: 0x6ff0c0, classe: 'Ventania',
    resumo: 'Chutes giratórios em volta. Correndo, eles vêm mais depressa.',
    ganhos: ['Alcança mais longe', 'Um chute a mais', 'Vem mais depressa', 'Quatro chutes seguidos'],
    niveis: [
      { dano: 10, recarga: 1.7, raio: 38, chutes: 2 },
      { dano: 12, recarga: 1.7, raio: 45, chutes: 2 },
      { dano: 14, recarga: 1.7, raio: 48, chutes: 3 },
      { dano: 17, recarga: 1.35, raio: 53, chutes: 3 },
      { dano: 20, recarga: 1.2, raio: 60, chutes: 4 },
    ],
    intervalo: 0.15, correndo: 1.5, adiante: 8, empurrao: 90,
  },
  setsu: {
    id: 'golpe_setsu', nome: 'Martelo de Geada', icone: 'icone_golpeSetsu', cor: 0x8fd8ff, corNoLento: 0x4fe4ff, corComum: 0xc8d2e4, classe: 'MarteloDeGeada',
    resumo: 'Uma martelada pesada. Dói mais em quem já está lento.',
    ganhos: ['Bate mais longe', 'Vem mais depressa', 'Pontas de gelo brotam à frente', 'Duas marteladas seguidas'],
    niveis: [
      { dano: 27, recarga: 2.3, raio: 38, marteladas: 1, pontas: 0 },
      { dano: 33, recarga: 2.3, raio: 45, marteladas: 1, pontas: 0 },
      { dano: 41, recarga: 2, raio: 48, marteladas: 1, pontas: 0 },
      { dano: 52, recarga: 2, raio: 52, marteladas: 1, pontas: 3 },
      { dano: 64, recarga: 1.8, raio: 58, marteladas: 2, pontas: 3 },
    ],
    // noLento: quanto dói a mais em quem está lento ou preso. ponta: raio, passo entre elas e parte do dano da martelada.
    intervalo: 0.42, demora: 0.13, adiante: 28, noLento: 0.4, empurrao: 120, ponta: { raio: 20, passo: 26, parte: 0.5 },
  },
  rai: {
    id: 'golpe_rai', nome: 'Par de Faíscas', icone: 'icone_golpeRai', cor: 0xffe14a, classe: 'ParDeFaiscas',
    resumo: 'Três estocadas rápidas. Se a primeira for crítica, uma faísca salta.',
    ganhos: ['Alcança mais longe', 'A faísca salta para mais um', 'Vem mais depressa', 'Cinco estocadas, e a última atravessa'],
    niveis: [
      { dano: 9, recarga: 1.3, alcance: 54, estocadas: 3, saltos: 2 },
      { dano: 11, recarga: 1.3, alcance: 68, estocadas: 3, saltos: 2 },
      { dano: 13, recarga: 1.3, alcance: 70, estocadas: 3, saltos: 3 },
      { dano: 16, recarga: 1.05, alcance: 74, estocadas: 3, saltos: 3 },
      { dano: 18, recarga: 1.05, alcance: 80, estocadas: 5, saltos: 3, atravessa: true },
    ],
    // salto: até onde a faísca pula e que parte do dano crítico ela leva. fim: quanto a última do quinto grau vai mais longe e fere mais.
    intervalo: 0.1, largura: 30, empurrao: 50, salto: { alcance: 95, parte: 0.8 }, fim: { alcance: 1.7, dano: 1.5 },
  },
};

/** Pelo nome com que o dano é contado: 'golpe_asahi' → os dados do golpe. */
export const GOLPE_DA_FONTE = Object.fromEntries(Object.values(GOLPES).map((g) => [g.id, g]));
