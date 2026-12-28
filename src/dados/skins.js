// As skins de cada herói. Mudam só a aparência: nenhuma dá dano, vida ou velocidade.
//   preco: quanto custa com Kuri. conquista: de qual conquista ela é o prêmio. Cada skin tem um dos dois.
// O desenho de cada uma está em src/arte/skinsDeAsahi.js, skinsDeNagi.js, skinsDeSetsu.js e skinsDeRai.js, com o mesmo id.
export const SKINS = {
  nevasca: { heroi: 'asahi', nome: 'Gorro de Neve', cor: 0xa9d4ff, preco: 300, texto: 'Gorro de tricô, casaco felpudo e botas de pelo, para quem ouviu falar das Geleiras.', fala: 'Fui eu que fiz o pompom. Levou três dias!' },
  bruxa: { heroi: 'asahi', nome: 'Chapéu de Bruxa', cor: 0xb08aff, preco: 700, texto: 'Aba larga, ponta torta e um vestido da cor da noite. A lua veio presa no cajado.', fala: 'O chapéu é maior por dentro. Já perdi um lanche aí.' },
  cavaleira: { heroi: 'asahi', nome: 'Cavaleira da Brasa', cor: 0xd8e2f4, preco: 1400, texto: 'Armadura de prata, tiara de ouro e o cabelo preso para a batalha.', fala: 'Poli cada placa. Dá para ver a torre inteira nela.' },
  dragoa: { heroi: 'asahi', nome: 'Sangue de Dragão', cor: 0xff6a5a, preco: 2500, texto: 'Chifres, asas curtas e uma cauda de escamas. As asas ainda não voam.', fala: 'Troquei esta com alguém muito grande. Não olhei para cima.' },
  sol: { heroi: 'asahi', nome: 'Sol da Manhã', cor: 0xffdf7a, conquista: 'asahiSol', texto: 'Manto branco e dourado, com um sol inteiro às costas.' },
  chama: { heroi: 'asahi', nome: 'Primeira Chama', cor: 0xff8a3c, conquista: 'asahiFogo', texto: 'O cabelo virou fogo de verdade, e o vestido ainda arde nas pontas.' },
  sombra: { heroi: 'asahi', nome: 'Passo na Sombra', cor: 0xff5a5a, conquista: 'asahiFirme', texto: 'Capuz fundo, rosto coberto e um cachecol duas vezes mais longo, sem um rasgo.' },

  chuva: { heroi: 'nagi', nome: 'Entrega na Chuva', cor: 0xffd84a, preco: 300, texto: 'Capa e chapéu amarelos, botas de borracha e um guarda-chuva que gira.', fala: 'Nunca choveu aqui dentro. Mas vai que chove, né?' },
  corsario: { heroi: 'nagi', nome: 'Corsário do Céu', cor: 0x7a9cff, preco: 700, texto: 'Chapéu de três pontas, casaco azul e o timão de um navio que voava.', fala: 'O navio caiu no telhado da torre. O timão estava inteiro!' },
  alado: { heroi: 'nagi', nome: 'Cavaleiro Alado', cor: 0xc8f4ff, preco: 1400, texto: 'Elmo com asas, armadura leve e uma lança de quatro lâminas.', fala: 'As asas são de enfeite. Eu testei. Duas vezes.' },
  raposa: { heroi: 'nagi', nome: 'Raposa do Vento', cor: 0xe8f6ff, preco: 2500, texto: 'Orelhas atentas, duas caudas brancas e um leque de folha.', fala: 'Não, a gente não é da mesma família. Por que todo mundo pergunta?' },
  rota: { heroi: 'nagi', nome: 'Rota dos Ventos', cor: 0xffc86a, conquista: 'nagiRota', texto: 'Touca de couro, óculos de voo e uma rosa dos ventos de ouro que nunca para.' },
  ventania: { heroi: 'nagi', nome: 'Filho da Ventania', cor: 0x8cffe0, conquista: 'nagiVento', texto: 'O cabelo sobe sozinho, e o vento desenha asas às costas.' },
  expressa: { heroi: 'nagi', nome: 'Entrega Expressa', cor: 0xffe83c, conquista: 'nagiPrazo', texto: 'Roupa preta com listras de raio e um visor que só olha para a frente.' },

  cochilo: { heroi: 'setsu', nome: 'Cochilo', cor: 0xb8c8ff, preco: 300, texto: 'Pijama de nuvens, touca torta e um travesseiro no lugar do martelo.', fala: 'O travesseiro é de pena de grifo. O grifo ainda não sabe.' },
  sorvete: { heroi: 'setsu', nome: 'Sorveteira', cor: 0x9ff0d0, preco: 700, texto: 'Avental listrado, chapéu de papel e um picolé do tamanho de um remo.', fala: 'Sobrou um de limão. Quer dizer, sobrava.' },
  nortista: { heroi: 'setsu', nome: 'Guerreira do Norte', cor: 0xd9b088, preco: 1400, texto: 'Pele nos ombros, elmo de chifres e um martelo de pedra com runas acesas.', fala: 'As runas dizem "este lado para baixo". Ninguém obedece.' },
  geada: { heroi: 'setsu', nome: 'Rainha da Geada', cor: 0xcdeaff, preco: 2500, texto: 'Coroa de pontas, capa longa e um floco inteiro no alto do cetro.', fala: 'A coroa não derrete. Testei do lado do forno.' },
  neve: { heroi: 'setsu', nome: 'Primeira Neve', cor: 0xfff0c0, conquista: 'setsuNeve', texto: 'Quimono branco e dourado, com um grande floco aceso às costas.' },
  cristal: { heroi: 'setsu', nome: 'Coração de Gelo', cor: 0x8ff0ff, conquista: 'setsuGelo', texto: 'O cabelo e as mãos viraram cristal, e a luz passa por eles.' },
  escama: { heroi: 'setsu', nome: 'Guardiã do Ninho', cor: 0xe8eefc, conquista: 'setsuFirme', texto: 'Armadura de escamas brancas, que o Dragão deixou cair, e asas pequenas no elmo.' },

  folga: { heroi: 'rai', nome: 'Dia de Folga', cor: 0x7ad0ff, preco: 300, texto: 'Regata, bermuda, chinelo e um controle em cada mão.', fala: 'Os controles não ligam em nada. Ele aperta mesmo assim.' },
  kart: { heroi: 'rai', nome: 'Piloto de Kart', cor: 0xf2f0fa, preco: 700, texto: 'Macacão xadrez, capacete aberto e duas bandeirinhas de chegada.', fala: 'Só falta o kart. Estou procurando debaixo da escada.' },
  relampagos: { heroi: 'rai', nome: 'Ladrão de Relâmpagos', cor: 0xb8a0ff, preco: 1400, texto: 'Capa curta escura, máscara de couro e raios presos em garrafas.', fala: 'Não abra as garrafas aqui dentro. Falo sério desta vez.' },
  fliperama: { heroi: 'rai', nome: 'Rei do Fliperama', cor: 0xffd35c, preco: 2500, texto: 'Coroa de botões acesos, casaco de luzes e duas alavancas douradas.', fala: 'Aperte os botões da coroa. Um deles toca música!' },
  linhaViva: { heroi: 'rai', nome: 'Linha Viva', cor: 0xffb46a, conquista: 'raiLinha', texto: 'Traje de cobre trançado, com correntes que acendem ao correr.' },
  bobina: { heroi: 'rai', nome: 'Coração de Bobina', cor: 0xfff07a, conquista: 'raiTensao', texto: 'Corpo de vidro escuro, com um raio preso dentro.' },
  aprendiz: { heroi: 'rai', nome: 'Aprendiz da Fênix', cor: 0xff8a3c, conquista: 'raiParar', texto: 'Casaco de penas negras com a beira em brasa.' },
};

/** As skins de um herói: primeiro as da loja, da mais barata à mais cara; depois as de conquista. */
export const skinsDe = (heroi) => Object.keys(SKINS).filter((id) => SKINS[id].heroi === heroi);
export const skinDaConquista = (conquista) => Object.keys(SKINS).find((id) => SKINS[id].conquista === conquista) ?? null;
