// Dicas da primeira partida. Cada uma aparece uma vez só, quando a situação acontece.
export const DICAS = {
  mover: 'WASD ou setas para andar. Os ataques saem sozinhos',
  energia: 'Junte os cristais de mana: eles enchem a barra do alto e dão cartas',
  esquiva: 'Q ou J: esquiva. No último instante, o tempo desacelera',
  especial: 'Muita gente em volta? Aperte Espaço',
  idaEVolta: 'Logo depois da Carga em Chamas, Espaço de novo volta pelo rastro',
  rotaMarcada: 'Quem você cruzou leva os primeiros chutes de Oito Ventos. Aperte Espaço',
  blocoEterno: 'As setas empurram o bloco. Espaço de novo estoura na hora',
  circuitoFechado: 'Corra em volta da horda e cruze o seu próprio fio',
  santuario: 'Siga a seta na borda: há um baú ou uma fonte por perto',
  altar: 'Um Altar Proibido surgiu: ele oferece poder, mas cobra um preço',
  pertence: 'Alguém da Vila perdeu algo por aqui. Siga a seta branca e encoste',
  frenesi: 'Abates seguidos sobem o Frenesi e rendem mais mana',
  despertar: 'Despertar pronto! Aperte E',
  fundir: 'Dois poderes no máximo: a próxima escolha traz a fusão deles',
  contraste: 'Tela cheia: as magias ficam mais leves. A tecla C muda o contraste',
  // Geleiras
  gelo: 'No gelo você corre mais. Para frear, aperte o lado contrário',
  disparada: 'Rastro azul aceso: atropele até três inimigos sem se ferir',
  peixe: 'O peixe cai e fica preso. Bata enquanto ele se debate',
  ondina: 'A Ondina puxa você e a horda. Chegue perto para calar o canto',
  patada: 'Passe entre os blocos. O Urso não cabe',
  mergulho: 'Atraia a Serpente para uma ilha: ela encalha',
  guarda: 'Depois do avanço, o escudo dele cai. É a sua vez',
  abrigo: 'Fique atrás do buraco aceso em azul',
  buraco: 'Se ele pisar num buraco que já existe, o pé afunda',
  filhote: 'Volte por cima do sopro e atropele o Filhote',
  fio: 'Corte o fio: se o Cultista cai, quem ele cura congela',
  leque: 'No gelo dele, o Dragão não se firma. Bata nele com o rastro azul aceso',
  olho: 'No olho não venta. Fique perto do Dragão',
  // Forja
  mare: 'A lava sobe até o contorno rosa. Saia dele antes',
  tempera: 'Correr rente à lava acende a Têmpera: seus golpes ferem mais',
  tita: 'Bata sem parar: ele encolhe',
  boca: 'Leve um barril até a boca aberta',
  colosso: 'O lado em que você bate escolhe a peça que vai cair',
  peca: 'Quebre a peça solta para recuperar vida, ou viva com ela',
  esteiras: 'As esteiras levam você, a horda e os cristais',
  ovo: 'Quebre o ovo em dez segundos. As pedras azuis levam até ele',
  // Estas aparecem na tela de cartas.
  alvo: 'Duas magias suas se fundem. Aperte F para seguir',
  banir: 'Uma carta atrapalha? B tira ela até o fim da subida',
  caminho: 'A magia chegou ao nível 3: o caminho vale até o fim da subida',
  pacto: 'O pacto vale até o fim da subida. Recusar não custa nada',
  emblema: 'Leia também o preço, em vermelho: ele vale até o fim da partida',
  romper: 'Rompa uma magia no nível máximo. Cada Ruptura só acontece uma vez por subida',
};
export const DURACAO_DA_DICA = 5;
/** Falam do golpe que está no ar: passam na frente das outras. Quem saiu antes de "lida" segundos volta à fila. */
export const URGENTES = ['abrigo', 'olho', 'mare', 'ovo', 'colosso', 'peca'];
export const LIDA = 4;
