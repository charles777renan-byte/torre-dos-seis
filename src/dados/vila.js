import { EPICO } from './equipamentos.js';

// A Vila da Torre: quem volta, o que cada um perdeu lá dentro e o que traz. O desenho completo está em docs/vila.md.

/** Até que parte da Vila já dá para jogar. Quem é de uma parte adiante aparece com a casa fechada. */
export const PARTE = 3;

/** O objeto perdido, na luta. Ele espera você até o fim do andar. */
export const PERTENCE = {
  aos: 90, // segundo do andar em que ele surge
  perto: 430, longe: 470,
  raio: 22, cor: 0xfff0c8, // clara, para não se confundir com o Baú Selado
  cerco: { cerco: 6, cercoPorMinuto: 0.6, cercoMaximo: 16, distancia: 190 }, // quem o pega é cercado, mas pouco
  aviso: 3.4,
};

/**
 * "andares": onde o objeto aparece. "pede": quantos são. "custo": a reforma. "nela": como o pedido fala da pessoa.
 * "abre" é a tela da casa; "ensina", a habilidade que ela libera; "mostra", os pactos ou as relíquias que passam a sair.
 * "espera" é quantos já precisam morar na vila antes de o pedido dela aparecer. "varios": são duas pessoas. "ate": o nome depois de "ir até".
 * "pedido" é dito pela casa ainda em ruínas; "volta", quando a pessoa chega; "aberta", com ela em casa.
 */
export const MORADORES = {
  berta: {
    nome: 'Berta', papel: 'Taverneira', cor: 0xe89a54, parte: 1, custo: 100,
    andares: [1, 2], pede: 2, icone: 'icone_caneca', objeto: 'Caneca de Berta', pedido: 'Ache as canecas dela na torre',
    traz: 'Um prato quente antes de cada subida. Você escolhe entre três, e um deles segura um golpe fatal.',
    volta: 'O fogão acendeu! O Ensopado Forte já vai com você na próxima subida.', acao: 'Escolher o prato', abre: 'Taverna',
  },
  otto: {
    nome: 'Otto', papel: 'Ferreiro', cor: 0xe8743c, parte: 1, custo: 150,
    andares: [2, 3], pede: 2, icone: 'icone_marteloDeOtto', objeto: 'Martelo de Otto', pedido: 'Ache os martelos dele na torre',
    traz: 'Duas relíquias novas nos baús. E a forja mostra o atributo extra antes de você gastar.',
    volta: 'A forja está acesa! A Vela Invertida e a Moeda de Duas Faces já podem sair dos baús.', acao: 'Melhorar peças', abre: 'Oficina',
  },
  lina: {
    nome: 'Lina', papel: 'Costureira', cor: 0xb48cf0, parte: 1, custo: 150,
    andares: [3, 4], pede: 2, icone: 'icone_novelo', objeto: 'Novelo de Lina', pedido: 'Ache os novelos dela na torre',
    traz: 'Três trajes guardados para cada herói. Peças, habilidade e skin trocam juntas, com um toque.',
    volta: 'O ateliê abriu! Guarde um traje aqui e troque com um toque na Preparação.', acao: 'Cuidar dos trajes', abre: 'Trajes',
  },
  nara: {
    nome: 'Nara', papel: 'Capitã da guarda', cor: 0x7ab0ff, parte: 2, custo: 300,
    andares: [1, 3, 4], pede: 3, icone: 'icone_medalhaDeNara', objeto: 'Medalha de Nara', pedido: 'Ache as medalhas dela na torre',
    traz: 'A habilidade Contragolpe: erga a guarda na hora certa, e o golpe volta em quem estiver por perto.',
    volta: 'A guarda voltou! Contragolpe já pode ser a sua habilidade.', ensina: 'contragolpe',
  },
  mirela: {
    nome: 'Mirela', papel: 'Maga', cor: 0xb070ff, parte: 2, custo: 250,
    andares: [2, 3, 4], pede: 3, icone: 'icone_paginaDeMirela', objeto: 'Página de Mirela', pedido: 'Ache as páginas dela na torre',
    traz: 'A habilidade Sobrecarga: por alguns segundos, todas as suas magias correm em dobro.',
    volta: 'O observatório abriu! Sobrecarga já pode ser a sua habilidade.', ensina: 'sobrecarga',
  },
  vesna: {
    nome: 'Vesna', papel: 'Cartomante', cor: 0x9af07a, parte: 2, custo: 350,
    andares: [4, 5, 6], pede: 3, icone: 'icone_cartaDeVesna', objeto: 'Carta de Vesna', pedido: 'Ache as cartas dela na torre',
    traz: 'Dois pactos novos no Altar Proibido. Um estica o Despertar, e o outro põe uma caça atrás de você.',
    volta: 'As cartas falam de novo! Transe e Promessa já podem sair no Altar Proibido.', mostra: ['pacto', ['transe', 'promessa'], 'Já podem sair no altar'],
  },
  haldo: {
    nome: 'Haldo', papel: 'Colecionador', cor: 0x6fe8d0, parte: 2, custo: 350,
    andares: [5, 6, 7], pede: 3, icone: 'icone_estatuetaDeHaldo', objeto: 'Estatueta de Haldo', pedido: 'Ache as estatuetas dele na torre',
    traz: 'Duas relíquias novas nos baús. Uma repete o dano das fusões, e a outra festeja cada nível.',
    volta: 'A coleção reabriu! O Espelho Rachado e a Estrela de Bolso já podem sair dos baús.', mostra: ['reliquia', ['espelho', 'estrela'], 'Já podem sair dos baús'],
  },
  aia: {
    nome: 'Aia e Eni', papel: 'Exploradoras', cor: 0xb4c85a, parte: 3, custo: 400, varios: true,
    andares: [5, 6, 7], pede: 3, icone: 'icone_mapaDeAia', objeto: 'Mapa de Aia e Eni', pedido: 'Ache os mapas delas na torre',
    traz: 'As irmãs exploram um andar que você já venceu enquanto você sobe. Voltam com moedas e, às vezes, algo a mais.',
    volta: 'As irmãs voltaram! Escolha um andar, e elas saem junto com a sua próxima subida.', acao: 'Mandar explorar', abre: 'Expedicao',
  },
  orin: {
    nome: 'Orin', papel: 'Relojoeiro', cor: 0xffc88a, parte: 3, custo: 450,
    andares: [6, 7, 8], pede: 3, icone: 'icone_engrenagemDeOrin', objeto: 'Engrenagem de Orin', pedido: 'Ache as engrenagens dele na torre',
    traz: 'As Provações: regras a mais que deixam a torre mais difícil. Cada uma rende 10% a mais de moedas.',
    volta: 'O relógio voltou a andar! A Provação 1 já espera por você.', acao: 'Escolher a Provação', abre: 'Provacoes',
  },
  arquimago: {
    nome: 'O Arquimago', ate: 'o Arquimago', papel: 'Mestre das magias', cor: 0x8fb8ff, parte: 3, custo: 700, espera: 6,
    andares: [4, 7, 8], pede: 3, icone: 'icone_lenteDoArquimago', objeto: 'Lente do Arquimago', pedido: 'Ache as lentes dele na torre',
    traz: 'A primeira magia da subida deixa de ser sorte: você escolhe qual das dez responde.',
    volta: 'O observatório abriu os olhos! Diga a ele que magia deve responder primeiro.', acao: 'Escolher a magia', abre: 'PrimeiraMagia',
  },
};

/** Quem já dá para trazer de volta. */
export const PRONTOS = Object.keys(MORADORES).filter((id) => MORADORES[id].parte <= PARTE);

/** A taverna de Berta. Um prato vale até você trocar. */
export const PRATOS = {
  ensopado: { nome: 'Ensopado Forte', icone: 'icone_ensopado', cor: 0xe89a54, texto: 'Uma vez por subida, um golpe fatal deixa você com 30% da vida.', vida: 0.3, invulneravel: 2, raio: 90, empurrao: 300 },
  torta: { nome: 'Torta de Amora', icone: 'icone_torta', cor: 0xd87ac8, texto: 'Toda escadaria também cura 20% da vida.', cura: 0.2 },
  mingau: { nome: 'Mingau de Cristal', icone: 'icone_mingau', cor: 0x4ae0e8, texto: 'Os cinco primeiros níveis pedem metade da mana.', niveis: 5, parte: 0.5 },
};
export const PRIMEIRO_PRATO = 'ensopado'; // já vem servido quando Berta chega

/** As expedições de Aia e Eni: vão para um andar vencido e voltam quando uma subida sua acaba. */
export const EXPEDICAO = {
  moedas: 55, porAndar: 15, // 55 no andar 1, 160 no 8
  minimo: 120, // segundos que a sua subida precisa durar
  peca: 0.3, melhor: EPICO, // a chance de vir uma peça, e até que raridade
  objeto: 0.2, // a chance de vir algo que alguém da Vila perdeu
};

/** Quantos trajes Lina guarda para cada herói. */
export const TRAJES_POR_HEROI = 3;

/** Enquanto Rai descansa na loja, ele acorda, conserta o que ninguém pediu e dorme outra vez. É o que cada um conta na primeira vez em que você passa pela casa dele. */
export const NOVAS_DE_RAI = {
  kuri: 'Rai acorda, conserta alguma coisa e dorme outra vez. Hoje já foram três, e eu só pedi que descansasse.',
  berta: 'O rapaz da loja comeu três pratos sem sentar. No quarto prato, dormiu com a colher na mão.',
  otto: 'Rai mexeu no meu fole ontem à noite. Agora ele sopra sozinho. Ainda não sei se agradeço.',
  mirela: 'Rai pediu para ver a Sobrecarga de perto. O cabelo dele já era daquele jeito, eu juro.',
  orin: 'Meu relógio adiantou um minuto. Rai diz que o atrasado era eu.',
  arquimago: 'O rapaz da loja perguntou onde fica a tomada do observatório. O que é uma tomada?',
};
