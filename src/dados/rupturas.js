// O que faz a build crescer depois do teto, do andar 5 em diante: a Ruptura (escolha), o Lume (prêmio do guardião) e o Brilho (nível sem carta).

/** Quando a Ruptura entra na mão de cartas e o que a segura. */
export const REGRA = {
  andar: 5, nivel: 30, // herói neste nível, já com o último traço
  maximo: 3,
  alto: 7, maximoNoAlto: 4, // deste andar em diante cada uma sobe mais um nível: quem vem de longe ainda tem o que escolher
  parteDoDano: 0.4, magias: 3, // com 3 magias ou mais, quem passa desta parte do dano espera a vez
};

const porcento = (v) => `${Math.round(v * 100)}%`;
const mais = (v) => `+${porcento(v)}`;
const segundos = (v) => `${v} s`;

/**
 * "valores" tem um número por nível; o quarto só do andar 7 em diante. "rotulo", "mostra" e "sufixo" formam a linha "antes → depois"; "texto" é a frase da carta.
 * "fora" são as magias em que ela não teria efeito, ou teria um efeito estranho.
 */
export const RUPTURAS = {
  mare: {
    nome: 'Maré Alta', icone: 'icone_rupMare', cor: 0x5fb8ff, valores: [0.15, 0.22, 0.3, 0.37],
    rotulo: 'Área', mostra: mais, texto: (v) => `Alcança uma área ${porcento(v)} maior.`,
    fora: ['glaciar', 'bando', 'exercito', 'martirio', 'sombra', 'pira', 'arcoIris', 'cerca', 'legiao'], // já têm limite de área ou quase não a usam
  },
  estouro: {
    nome: 'Estouro', icone: 'icone_rupEstouro', cor: 0xffa24a, valores: [0.1, 0.14, 0.18, 0.22], raio: 40, vizinhos: 6, empurrao: 60, contido: { abismo: 0.55 }, // o Abismo já junta a horda: a mesma explosão renderia o triplo
    rotulo: 'Explosão', mostra: porcento, sufixo: ' da vida de quem caiu', texto: () => 'Quem ela derruba explode e fere até 6 vizinhos.',
    fora: [],
  },
  arremate: {
    nome: 'Arremate', icone: 'icone_rupArremate', cor: 0xc39aff, valores: [0.3, 0.4, 0.5, 0.68], vezes: 3,
    rotulo: 'Vale abaixo de', mostra: porcento, sufixo: ' da vida', texto: (v) => `Fere o triplo quem está com menos de ${porcento(v)} da vida.`,
    fora: ['tempo'], // quase todo o dano dela é repetição do que já passou
  },
  insistencia: {
    nome: 'Insistência', icone: 'icone_rupInsistencia', cor: 0xf2dc6a, valores: [0.4, 0.6, 0.8, 1.3], porAcerto: 0.08, esquece: 4,
    rotulo: 'Limite', mostra: mais, texto: (v) => `Cada acerto no mesmo alvo fere 8% mais, até ${porcento(v)}.`,
    fora: ['tempo', 'instante'], // batem de novo tarde demais para a conta não zerar
  },
  galope: {
    nome: 'Galope', icone: 'icone_rupGalope', cor: 0xa8e06a, valores: [3, 4, 5, 7], ritmo: 12, // de início a início
    rotulo: 'Dura', mostra: segundos, texto: (v) => `A cada 12 s, ataca duas vezes mais rápido por ${v} s.`,
    fora: ['cerca', 'tempo', 'exercito', 'passoTrovao', 'retrocesso'], // seguem o relógio da partida, os seus passos ou os da horda: correr duas vezes não rende
  },
  trinca: {
    nome: 'Trinca', icone: 'icone_rupTrinca', cor: 0x9fe8f0, valores: [0.15, 0.22, 0.3, 0.45], tempo: 3,
    rotulo: 'Dano das outras', mostra: mais, texto: (v) => `Quem ela acerta leva ${porcento(v)} mais das outras magias por 3 s.`,
    fora: [],
  },
  anteparo: {
    nome: 'Anteparo', icone: 'icone_rupAnteparo', cor: 0xc4d2e6, valores: [20, 16, 12, 9],
    rotulo: 'Volta em', mostra: segundos, texto: (v) => `A cada ${v} s, segura um golpe inteiro por você.`,
    fora: [],
  },
  sede: {
    nome: 'Sede', icone: 'icone_rupSede', cor: 0x4fd8b4, valores: [0.02, 0.03, 0.04, 0.05], ritmo: 4,
    rotulo: 'Cura', mostra: porcento, sufixo: ' da sua vida', texto: (v) => `Os acertos dela curam ${porcento(v)} da sua vida, a cada 4 s.`,
    fora: [],
  },
};

/** A luz do guardião: um por andar, do 4º guardião da subida em diante. "voo" é quanto ela leva até o herói. */
export const LUME = {
  posicao: 4, dano: 0.2, vida: 0.15, voo: 0.8,
  faixa: { titulo: 'Lume', texto: 'A luz do guardião agora é sua: +20% de dano e +15% de vida', cor: 0xfff2c8, dura: 3 },
};

/** O que um nível dá quando não há mais carta de verdade. Avisos em menos de "junta" segundos somam em um só. */
export const BRILHO = {
  nome: 'Brilho', icone: 'icone_brilho', cor: 0x8fdcff, texto: 'Um pouco de dano, de vida máxima e cura 5%.',
  dano: 0.02, vidaMax: 3, cura: 0.05, junta: 3, recado: 1.5,
  escolha: 3, // do andar REGRA.alto em diante, o primeiro de cada andar e depois um a cada tantos vêm com um prêmio pequeno para escolher
};
