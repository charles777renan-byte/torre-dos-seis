// Os seis heróis, na ordem dos blocos em que foram presos. Quem não tem "vida" ainda não chegou ao jogo.
// magia: com que poder ele começa. null: três são sorteadas. andar: onde está preso.
export const HEROIS = {
  asahi: {
    nome: 'Asahi', titulo: 'Feiticeira do cachecol', cor: 0xff9a3c, elemento: 'fogo', magia: null, artigo: 'a',
    vida: 100, velocidade: 90, esquivas: 1,
    sobre: 'O Fogo foi a primeira magia a responder. Começa com uma de três sorteadas.',
    dom: { id: 'faisca', nome: 'Faísca Teimosa', texto: 'A primeira fusão da partida já nasce no nível 2.' },
  },
  nagi: {
    nome: 'Nagi', titulo: 'Mensageiro do vento', cor: 0x6ff0c0, elemento: 'vento', magia: 'vento', artigo: 'o', andar: 4,
    vida: 80, velocidade: 99, esquivas: 2,
    sobre: 'Entregava encomendas de bicicleta. Começa sempre com Vento.',
    dom: { id: 'passos', nome: 'Dois Passos', texto: 'Guarda 2 esquivas em vez de 1.' },
    fala: 'Dez voltas nesta sala e nenhuma porta. Obrigado por quebrar a parede. Agora me deixa correr na frente.',
  },
  setsu: {
    nome: 'Setsu', titulo: 'Escultora do inverno', cor: 0x8fd8ff, elemento: 'gelo', magia: 'gelo', artigo: 'a', andar: 8,
    vida: 130, velocidade: 81, esquivas: 1, passada: 5.4, // passos mais curtos que os dos outros
    sobre: 'Esculpia gelo para festas. Começa sempre com Gelo.',
    dom: { id: 'abraco', nome: 'Abraço Frio', texto: 'Quem encosta em você fica 55% mais lento por 1,5 s.' },
    fala: 'Dormi dentro da minha própria obra. Que vergonha. Agora o gelo trabalha para mim.',
  },
  rai: {
    nome: 'Rai', titulo: 'Ladino do Trovão', cor: 0xffe14a, elemento: 'raio', magia: 'raio', artigo: 'o', andar: 12,
    vida: 90, velocidade: 104, esquivas: 1,
    sobre: 'Consertava máquinas de fliperama. Começa sempre com Raio.',
    dom: { id: 'embalo', nome: 'Embalo Elétrico', texto: 'A cada 300 px de corrida, o golpe seguinte é crítico.' },
    fala: 'Eu fui a bateria de um ovo. De um ovo! Bora subir logo, antes que alguém me ligue na tomada outra vez.',
  },
  yoru: { nome: 'Yoru', cor: 0xb070ff, elemento: 'sombra', andar: 16 },
  akari: { nome: 'Akari', cor: 0xfff2a0, elemento: 'luz', andar: 20 },
};

export const HEROI_PADRAO = 'asahi';
export const NIVEL_DA_FAISCA = 2; // em que nível nasce a primeira fusão de Asahi
/** O Abraço Frio de Setsu: por quanto tempo quem encosta fica lento e a que distância já conta como encostar. */
export const ABRACO = { lento: 1.5, folga: 9 };

/** O Embalo Elétrico de Rai: quantos pixels de corrida acendem o próximo golpe. */
export const EMBALO = 300;

/** Só os que já dá para escolher. */
export const JOGAVEIS = Object.keys(HEROIS).filter((id) => HEROIS[id].vida);
