// Equipamentos: ficam com o jogador entre as partidas. Regras em sistemas/equipamentos.js.
export const ESPACOS = { cajado: 'Cajado', manto: 'Manto', luvas: 'Luvas' };

/**
 * Do mais simples ao mais raro. forca multiplica os ganhos; preco, os preços; venda são moedas.
 * Do Épico em diante a peça tem efeito próprio; no Lendário, a segunda parte; no Mítico, ela vive.
 * Único e Secreto são feitos à mão: não saem no sorteio, na forja nem na venda.
 */
export const RARIDADES = [
  { id: 'comum', nome: 'Comum', cor: 0xb4bacb, forca: 1, preco: 1, venda: 5 },
  { id: 'incomum', nome: 'Incomum', cor: 0x7ae07c, forca: 1.15, preco: 1, venda: 12, extra: true },
  { id: 'raro', nome: 'Raro', cor: 0x6ab8ff, forca: 1.3, preco: 0.5, venda: 30, extra: true },
  { id: 'epico', nome: 'Épico', cor: 0xc08aff, forca: 1.45, preco: 0.5, venda: 75, extra: true },
  { id: 'lendario', nome: 'Lendário', cor: 0xffc23c, forca: 1.6, preco: 0, venda: 200, extra: true },
  { id: 'mitico', nome: 'Mítico', cor: 0xff5a64, forca: 1.8, preco: 0, venda: 500, extra: true },
  { id: 'unico', nome: 'Único', cor: 0x3fe8d8, forca: 1.45, preco: 0, venda: 0 },
  { id: 'secreto', nome: 'Secreto', cor: 0xf0e4ff, forca: 1.45, preco: 0, venda: 0 },
];
export const RARO = 2;
export const EPICO = 3;
export const LENDARIO = 4;
export const MITICO = 5;
export const UNICO = 6;
export const SECRETO = 7;
/** Até onde o sorteio e a forja chegam. */
export const RARIDADE_MAXIMA = MITICO;
/**
 * Míticas de nascença: modelos que só existem em Mítico, um de cada. Do andar "andar" em diante, um guardião pode trazer uma no lugar de uma
 * das três peças. "chance" é por bloco da torre; depois de "protegida" guardiões sem nenhuma, a seguinte é certa.
 */
export const NASCIDAS_MITICAS = { andar: 5, chance: [0, 0.1, 0.16, 0.22, 0.28], protegida: 6 };
/** Peça viva: cada chefe vencido na partida a deixa mais forte. */
export const VIVA = { porChefe: 0.1, maximo: 0.5 };
/** Depois de tantas ofertas de chefe sem nada Épico ou melhor, a próxima traz um. */
export const SORTE_PROTEGIDA = 8;

export const NIVEL_MAX_PECA = 10;
export const POR_NIVEL = 0.04; // cada nível deixa o ganho 4% mais forte
export const CUSTO_DO_NIVEL = 10; // moedas vezes o nível atual
export const PECAS_DA_FORJA = 2;
export const LIMITE_DE_PECAS = 120;

/** Chance de cada raridade, do Comum ao Mítico, por bloco da torre. */
export const CHANCES = [
  [60, 30, 9, 1, 0, 0],
  [35, 38, 20, 6, 1, 0],
  [15, 33, 32, 15, 5, 0],
  [5, 20, 35, 27, 12, 1],
  [0, 10, 30, 35, 20, 5],
];

/** Atributo a mais, sorteado do Incomum em diante. */
export const EXTRAS = { vidaMax: 6, area: 0.03, recarga: -0.03, critico: 0.02, coleta: 0.1, velocidade: 0.02 };

/**
 * ganha e paga: [o quê, quanto]. elementos vale só para as magias da lista; "outros", para as demais.
 * Uma lista no lugar do número dá o valor de cada raridade, para o que é contado em unidades.
 * bloco: a partir de que bloco da torre a peça aparece nos chefes e na loja. Sem ele, desde o primeiro andar.
 */
export const MODELOS = {
  forja: { espaco: 'cajado', nome: 'Cajado da Forja', icone: 'peca_forja', cor: 0xff9a4c, elementos: ['fogo', 'raio'], ganha: [['elementos', 0.12]], paga: [['outros', -0.03]] },
  raiz: { espaco: 'cajado', nome: 'Cajado de Raiz', icone: 'peca_raiz', cor: 0x9ad07a, elementos: ['terra', 'agua'], ganha: [['elementos', 0.12]], paga: [['outros', -0.03]] },
  crepusculo: { espaco: 'cajado', nome: 'Cajado do Crepúsculo', icone: 'peca_crepusculo', cor: 0xc89aff, elementos: ['sombra', 'luz'], ganha: [['elementos', 0.12]], paga: [['outros', -0.03]] },
  inverno: { espaco: 'cajado', nome: 'Cajado do Inverno', icone: 'peca_inverno', cor: 0x9fdcff, elementos: ['gelo', 'vento'], ganha: [['elementos', 0.12]], paga: [['outros', -0.03]] },
  juramento: { espaco: 'cajado', nome: 'Cajado do Juramento', icone: 'peca_juramento', cor: 0xd88aa0, elementos: ['sangue', 'tempo'], ganha: [['elementos', 0.12]], paga: [['outros', -0.03]] },
  penas: { espaco: 'manto', nome: 'Manto de Penas', icone: 'peca_penas', cor: 0xe8f2ff, ganha: [['esquiva', -0.6]], paga: [['vidaMax', -8]] },
  viagem: { espaco: 'manto', nome: 'Manto de Viagem', icone: 'peca_viagem', cor: 0xd9a868, ganha: [['velocidade', 0.06]], paga: [['dano', -0.08]] },
  musgo: { espaco: 'manto', nome: 'Manto de Musgo', icone: 'peca_musgo', cor: 0x86b25c, ganha: [['regenera', 0.3]], paga: [['velocidade', -0.05]] },
  brasas: { espaco: 'manto', nome: 'Manto de Brasas', icone: 'peca_brasas', cor: 0xff7a5a, ganha: [['defesa', -0.04]], paga: [['area', -0.05]] },
  nevisco: { espaco: 'manto', bloco: 2, nome: 'Manto de Nevisco', icone: 'peca_nevisco', cor: 0xbfeaff, ganha: [['longe', 0.15]], paga: [['defesa', 0.03]] },
  ferreiro: { espaco: 'luvas', nome: 'Luvas de Ferreiro', icone: 'peca_ferreiro', cor: 0xc98a5a, ganha: [['sorteios', [1, 1, 2, 2, 3, 3]], ['dano', 0.03]], paga: [['banimentos', [-1, -1, 0, 0, 0, 0]]] },
  escriba: { espaco: 'luvas', nome: 'Luvas de Escriba', icone: 'peca_escriba', cor: 0x8fb8ff, ganha: [['banimentos', [1, 1, 2, 2, 3, 3]], ['area', 0.03]], paga: [['sorteios', [-1, -1, 0, 0, 0, 0]]] },
  aprendiz: { espaco: 'luvas', nome: 'Luvas de Aprendiz', icone: 'peca_aprendiz', cor: 0x6ff0c0, ganha: [['mana', 0.05]], paga: [['coleta', -0.2]] },
  colecionadora: { espaco: 'luvas', nome: 'Luvas de Colecionadora', icone: 'peca_colecionadora', cor: 0xffd35c, ganha: [['reliquias', 0.06]], paga: [['espacosDeReliquia', [-1, -1, 0, 0, 0, 0]]] },
  anzol: { espaco: 'luvas', bloco: 2, nome: 'Luvas de Anzol', icone: 'peca_anzol', cor: 0x5fc8d8, ganha: [['coleta', 0.2]], paga: [['area', -0.04]] },
  pavio: { espaco: 'cajado', bloco: 3, nome: 'Cajado de Pavio', icone: 'peca_pavio', cor: 0xffb24a, ganha: [['dano', 0.06]], paga: [['coleta', -0.06]] },
  fuligem: { espaco: 'manto', bloco: 3, nome: 'Manto de Fuligem', icone: 'peca_fuligem', cor: 0xb08a80, ganha: [['defesa', -0.05]], paga: [['velocidade', -0.03]] },
};

/** Peças de um herói só: "dono" diz quem veste. Cajado muda o golpe, manto muda o Despertar, luvas mudam a esquiva. */
Object.assign(MODELOS, {
  amanhecer: { dono: 'asahi', espaco: 'cajado', nome: 'Cajado do Amanhecer', icone: 'peca_amanhecer', cor: 0xffcf5a, ganha: [['batidas', [1, 1, 1, 1, 1, 1]], ['golpe', 0.2]], paga: [['velocidade', -0.03]] },
  aveSolar: { dono: 'asahi', espaco: 'manto', nome: 'Manto da Ave Solar', icone: 'peca_aveSolar', cor: 0xffa24a, ganha: [['despertar', 2]], paga: [['defesa', 0.02]] },
  rasteiras: { dono: 'asahi', espaco: 'luvas', nome: 'Luvas Rasteiras', icone: 'peca_rasteiras', cor: 0xff8a4a, ganha: [['fogoNoChao', 0.4]], paga: [['coleta', -0.15]] },
  veleiro: { dono: 'nagi', espaco: 'cajado', nome: 'Cajado Veleiro', icone: 'peca_veleiro', cor: 0x6ff0c0, ganha: [['batidas', [1, 1, 1, 1, 1, 1]], ['golpe', 0.2]], paga: [['coleta', -0.15]] },
  vendaval: { dono: 'nagi', espaco: 'manto', nome: 'Manto do Vendaval', icone: 'peca_vendaval', cor: 0x8ff0d0, ganha: [['despertar', 2]], paga: [['vidaMax', -4]] },
  mensageiro: { dono: 'nagi', espaco: 'luvas', nome: 'Luvas do Mensageiro', icone: 'peca_mensageiro', cor: 0xe8c890, ganha: [['longe', 0.2]], paga: [['banimentos', [-1, -1, 0, 0, 0, 0]]] },
  quebraGelo: { dono: 'setsu', espaco: 'cajado', nome: 'Cajado Quebra-Gelo', icone: 'peca_quebraGelo', cor: 0xa8e4ff, ganha: [['batidas', [1, 1, 1, 1, 1, 1]], ['golpe', 0.1]], paga: [['coleta', -0.15]] },
  giganteBranco: { dono: 'setsu', espaco: 'manto', nome: 'Manto do Gigante Branco', icone: 'peca_giganteBranco', cor: 0xdff2ff, ganha: [['despertar', 2]], paga: [['velocidade', -0.02]] },
  bolaDeNeve: { dono: 'setsu', espaco: 'luvas', nome: 'Luvas de Boneco de Neve', icone: 'peca_bolaDeNeve', cor: 0xf2fbff, ganha: [['frio', 0.4]], paga: [['banimentos', [-1, -1, 0, 0, 0, 0]]] },
  paraRaios: { dono: 'rai', espaco: 'cajado', nome: 'Cajado Para-Raios', icone: 'peca_paraRaios', cor: 0xffe14a, ganha: [['batidas', [1, 1, 1, 1, 1, 1]], ['golpe', 0.1]], paga: [['area', -0.08]] },
  bobinas: { dono: 'rai', espaco: 'manto', nome: 'Manto de Bobinas', icone: 'peca_bobinas', cor: 0xe89a54, ganha: [['despertar', 2]], paga: [['vidaMax', -5]] },
  cobre: { dono: 'rai', espaco: 'luvas', nome: 'Luvas de Cobre', icone: 'peca_cobre', cor: 0xffd09a, ganha: [['embalo', 0.2]], paga: [['banimentos', [-1, -1, 0, 0, 0, 0]]] },
});

/** Efeito próprio de cada modelo: "texto" vale do Épico em diante e "segunda", do Lendário. O dano cresce com o nível de Asahi. */
export const EFEITOS = {
  forja: { nome: 'Martelada', texto: 'A cada 25 abates, o próximo golpe explode', segunda: 'A explosão também queima', abates: 25, raio: 48, dano: 40, danoPorNivel: 4, empurrao: 120, queima: 3, parteDaQueima: 0.25 },
  raiz: { nome: 'Garras da Terra', texto: 'Acertos podem prender o inimigo por 0,5 s', segunda: 'Quem está preso leva +15% de dano', chance: 0.08, prende: 0.5, descanso: 3, dano: 0.15 },
  crepusculo: { nome: 'Último Clarão', texto: 'Aliados que somem soltam um clarão que fere', segunda: 'O clarão recupera 1 de vida', raio: 46, dano: 28, danoPorNivel: 2.6, empurrao: 90, cura: 1 },
  inverno: { nome: 'Avalanche', texto: 'Empurrar um inimigo contra outro fere os dois', segunda: 'Os dois ficam lentos por 1 s', dano: 8, danoPorNivel: 0.8, descanso: 0.6, lento: 1, impulso: 45, porQuadro: 8 },
  juramento: { nome: 'Palavra Dada', texto: 'Perder vida, até por magia, dá +15% de dano por 4 s', segunda: 'Enquanto dura, você recupera 1 de vida a cada 2 s', dano: 0.15, dura: 4, cura: 0.5 },
  penas: { nome: 'Lufada', texto: 'A esquiva deixa uma lufada que empurra a horda', segunda: 'Você guarda uma esquiva a mais', raio: 72, dano: 14, danoPorNivel: 1.2, empurrao: 330 },
  viagem: { nome: 'Embalo', texto: 'Correr 4 s seguidos dá +15% de dano', segunda: 'O bônus dura 2 s depois de parar', corrida: 4, dano: 0.15, resto: 2 },
  musgo: { nome: 'Casca Viva', texto: '2 s sem se mover, e você ganha um escudo contra 1 golpe. Volta em 10 s', segunda: 'O escudo, ao quebrar, prende quem está em volta', parada: 2, descanso: 10, invulneravel: 0.8, raio: 80, prende: 1.5 },
  brasas: { nome: 'Revide', texto: 'Levar um golpe solta uma onda de fogo', segunda: 'A onda também devolve a esquiva', raio: 78, dano: 60, danoPorNivel: 5, empurrao: 170 },
  ferreiro: { nome: 'Mão Certa', texto: 'Trocar as cartas sempre mostra uma do seu alvo', segunda: 'A primeira troca de cada andar é grátis', fixo: true },
  escriba: { nome: 'Tinta Fresca', texto: 'Banir uma carta rende uma troca de cartas', segunda: 'A carta banida vira mana', mana: 0.15, fixo: true },
  aprendiz: { nome: 'Lição Adiantada', texto: 'Seu primeiro poder começa no nível 2', segunda: 'Você começa com dois poderes', fixo: true },
  colecionadora: { nome: 'Cofre Aberto', texto: 'Você começa com uma relíquia', segunda: 'Começa com duas', fixo: true },
  nevisco: { nome: 'Pista', texto: 'A esquiva deixa uma pista de gelo por 3 s. Nela você dispara e atropela', segunda: 'Cada inimigo atropelado adianta a esquiva em 0,3 s', largura: 36, comprimento: 160, dura: 3, adianta: 0.3 },
  anzol: { nome: 'Fisgada', texto: 'A cada 8 s, puxa até 6 inimigos para um ponto à sua frente', segunda: 'Os fisgados levam +15% de dano por 3 s. Chefes não vêm, mas levam +8%', espera: 8, alcance: 160, quantos: 6, minimo: 3, frente: 60, puxa: 260, dura: 0.6, chefe: 220, fragil: 0.15, tempo: 3, noChefe: 0.08 },
  pavio: { nome: 'Pavio Curto', texto: 'A cada 40 abates, o próximo inimigo a cair explode como um Barril', segunda: 'A explosão acende até três vizinhos', abates: 40, raio: 56, dano: 46, danoPorNivel: 4.6, daVida: 0.35, empurrao: 130, vizinhos: 3, alcanca: 1.8, pavio: 0.55, entre: 0.14, menor: 0.65 },
  fuligem: { nome: 'Casca Quente', texto: 'Levar um golpe deixa uma poça de lava por 4 s, que só fere a horda', segunda: 'Ficar perto da poça recupera 1 de vida por segundo', dura: 4, raio: 44, ritmo: 0.4, dano: 13, danoPorNivel: 1.2, perto: 24, cura: 1 },
  amanhecer: { nome: 'Lâmina do Amanhecer', texto: 'A cada 70 acertos do golpe, abre uma lâmina de fogo enorme por 6 s', segunda: 'Ao fechar, a lâmina cai e racha o chão à sua frente', acertos: 70, dura: 6, alcance: 1.5, abertura: 1.6, comprimento: 190, largura: 44, dano: 90, danoPorNivel: 9, empurrao: 160 },
  aveSolar: { nome: 'Asas Abertas', texto: 'Despertar ou vencer elite abre asas que queimam os lados. Volta em 12 s', segunda: 'Ao fim do Despertar, chovem penas em brasa e você não perde o fôlego', dura: 4, espera: 12, ritmo: 0.9, raio: 85, abertura: 0.9, dano: 44, danoPorNivel: 4.4, empurrao: 120, penas: 10, alcance: 220, raioDaPena: 24, danoDaPena: 50, danoDaPenaPorNivel: 5 },
  rasteiras: { nome: 'Fogo em Fila', texto: 'Esquivar acende uma fila: seu fogo no chão explode, um depois do outro', segunda: 'Esquivar por cima do seu fogo devolve a esquiva. Volta em 6 s', fogos: 8, alcance: 260, intervalo: 0.07, raio: 36, dano: 36, danoPorNivel: 3.6, empurrao: 90, porInimigo: 2, perto: 14, descanso: 6 },
  veleiro: { nome: 'Vela Aberta', texto: 'Correr perto de inimigos enche a vela. Cheia, você surfa chutando por 5 s', segunda: 'Ao descer, o cajado atropela quem está na frente', corrida: 800, perto: 75, dura: 5, velocidade: 0.2, intervalo: 0.2, parte: [0.67, 0.67, 0.81, 0.95, 1.14], empurrao: 90, comprimento: 240, largura: 30, rapidez: 520, dano: 120, danoPorNivel: 12, empurraoSolto: 160 },
  vendaval: { nome: 'Dragão de Vento', texto: 'Despertar ou vencer elite faz do seu caminho um dragão. Volta em 12 s', segunda: 'Dê uma volta em um grupo, e o dragão esmaga quem ficou dentro', dura: 5, espera: 12, partes: 24, espaco: 16, fita: 5, cresce: 60, raio: 13, ritmo: 0.1, descanso: 0.5, dano: 32, danoPorNivel: 3.2, empurrao: 20, perto: 28, quase: 60, minimo: 9, area: 3000, esperaDaVolta: 2, raioMaximo: 80, danoDaVolta: 160, danoDaVoltaPorNivel: 16, puxao: 4 },
  mensageiro: { nome: 'Entrega Expressa', texto: 'Quem você atravessa na esquiva ganha um selo, que estoura 1 s depois', segunda: 'Estourar 4 selos de uma vez devolve uma esquiva. Volta em 6 s', largura: 38, selados: 20, pavio: 1, risco: 0.35, dano: 80, danoPorNivel: 8, paraDevolver: 4, espera: 6 },
  quebraGelo: { nome: 'Fenda Branca', texto: 'A cada 30 acertos em inimigos lentos, o martelo abre uma fenda de gelo', segunda: 'As pontas ficam 4 s de pé e estouram com o martelo', acertos: 30, pontas: 7, passo: 28, intervalo: 0.045, raio: 30, dano: 110, danoPorNivel: 11, empurrao: 60, prende: 0.8, dura: 4, toca: 20, lento: 0.6, estoura: 42, parte: 0.7 },
  giganteBranco: { nome: 'Costas Largas', texto: 'Despertar ou vencer elite ergue um gigante que esmurra. Volta em 12 s', segunda: 'Ao ir embora, o gigante cai para a frente e congela quem ficar embaixo', dura: 5, espera: 12, ritmo: 0.72, queda: 0.22, alcance: 125, raio: 48, dano: 20, danoPorNivel: 1.9, empurrao: 130, comprimento: 170, largura: 84, tomba: 0.3, danoDaQueda: 140, danoDaQuedaPorNivel: 13, prende: 2 },
  bolaDeNeve: { nome: 'Bola de Neve', texto: 'A esquiva empurra uma bola de neve, que cresce e estoura no fim', segunda: 'Pegar 8 ou mais de uma vez devolve a esquiva. Volta em 6 s', rapidez: 250, comprimento: 270, raio: 13, cresce: 1.5, maximo: 36, toque: 13, toquePorNivel: 1.2, dano: 30, danoPorNivel: 2.7, porInimigo: 0.07, contaAte: 15, alem: 22, empurrao: 170, leva: 0.9, paraDevolver: 8, esperaDaVolta: 6 },
  paraRaios: { nome: 'Raio Chamado', texto: 'A cada 6 golpes do Embalo, um raio cai no mais forte da tela', segunda: 'A haste do raio fica 4 s, ligada a você por corrente', criticos: 6, dano: 260, danoPorNivel: 26, raio: 40, parteEmVolta: 0.5, dura: 4, ritmo: 0.3, largura: 18, choque: 12, choquePorNivel: 1.2, alcance: 260 },
  bobinas: { nome: 'Bobina Acesa', texto: 'Despertar ou vencer elite liga bobinas, que ferem os 4 mais próximos', segunda: 'Ao desligar, elas soltam um anel de choque em volta de você', dura: 5, espera: 12, ritmo: 0.5, alvos: 4, alcance: 130, dano: 17, danoPorNivel: 1.7, anel: 105, danoDoAnel: 110, danoDoAnelPorNivel: 11, tonteia: 1.2, empurrao: 160 },
  cobre: { nome: 'Fio Solto', texto: 'A esquiva deixa um fio esticado por 3 s, e quem cruza leva choque', segunda: 'O fio dura 6 s. Dois que se tocam prendem quem está entre eles', dura: 3, duraMais: 6, largura: 14, descanso: 0.5, dano: 22, danoPorNivel: 2.2, tonteia: 0.6, toca: 16, prende: 1.6, fios: 4 },
  coracao: { nome: 'Muralha Viva', texto: 'Sem se mover, você recebe 30% menos dano, e cada golpe solta um tremor em volta. O Golem Tumular nasce já crescido', protege: 0.3, raio: 84, dano: 70, danoPorNivel: 6, empurrao: 200, almas: 1 },
  tear: { nome: 'Fios Ligados', texto: 'Até 5 inimigos feridos ficam ligados: 15% do dano de um passa para os outros. O Bosque Faminto ganha +2 vinhas', ligados: 5, passa: 0.15, ritmo: 0.2, alcance: 260, vinhas: 2 },
  quinta: { nome: 'Quinta Ponta', texto: 'Você ganha um quinto espaço de poder', fixo: true },
  veu: { nome: 'Última Hora', texto: 'Uma vez por partida, a morte não é o fim: você volta com metade da vida', vida: 0.5, raio: 170, dano: 120, danoPorNivel: 8, empurrao: 420, invulneravel: 2.5, fixo: true },
  estelar: { nome: 'Constelação', texto: 'A cada 8 abates, uma estrela nasce onde o inimigo caiu. Com 6, elas se ligam e queimam quem está dentro do desenho', segunda: 'Uma estrela cadente cai em cada ponta do desenho', abates: 8, estrelas: 6, entre: 0.45, vao: 46, alcance: 210, solta: 400, liga: 0.5, some: 0.45, folga: 12, dano: 95, danoPorNivel: 9.5, empurrao: 0, raioDaCadente: 34, parteDaCadente: 0.6, intervalo: 0.08 },
  desmedido: { nome: 'Grande Demais', texto: 'Com 80 abates, você dobra de tamanho por 6 s: os comuns não ferem você, e cada passo treme o chão. Volta em 12 s', segunda: 'Ao encolher, você cai com tudo e joga a horda longe', abates: 80, dura: 6, espera: 12, vezes: 2, passo: 38, raio: 58, dano: 55, danoPorNivel: 5, empurrao: 120, raioDaQueda: 125, parteDaQueda: 3, empurraoDaQueda: 420 },
  dado: { nome: 'Sorte Lançada', texto: 'A cada 12 s, um dado rola: vento, gelo, mana, cura ou fúria. No 6, tudo de uma vez', segunda: 'Rolam dois dados. Se derem igual, os dois valem em dobro', espera: 12, rola: 0.75, mostra: 1.1, raio: 125, dano: 70, danoPorNivel: 6.5, empurrao: 420, prende: 1.1, mana: 0.1, cura: 3, furia: 0.25, dura: 5 },
  prodigio: { nome: 'Salto de Nível', texto: 'Cada nível que você sobe puxa toda a mana do chão e solta uma onda que joga a horda longe', segunda: 'A onda também fere quem está em volta', raio: 135, dano: 60, danoPorNivel: 6, empurrao: 380 },
  ninho: { nome: 'Berço de Cinzas', texto: 'Se um golpe deixa você com menos de 30% da vida, você vira um ovo por 2 s. Nada fere o ovo, e ele choca em fogo e cura 20%. Volta em 60 s, ou em 40 s com a Brasa Eterna', fusao: 'brasaEterna', esperaCurta: 40, limite: 0.3, dura: 2, cura: 0.2, espera: 60, raio: 120, dano: 150, danoPorNivel: 13, empurrao: 320, queima: 3, parteDaQueima: 0.15, invulneravel: 0.8 },
  outroLado: { nome: 'Linha do Espelho', texto: 'A cada 12 s, um espelho fica no chão por 6 s. Seu reflexo anda do outro lado dele, e a luz entre vocês dois corta a horda. Com o Prisma, ele fica 9 s', fusao: 'prisma', duraMais: 9, espera: 12, dura: 6, frente: 52, maximo: 170, quebra: 260, largura: 14, ritmo: 0.2, dano: 24, danoPorNivel: 2.2, lento: 0.5 },
  goela: { nome: 'Fome de Pedra', texto: 'A cada 12 s, uma goela sai do chão sob o maior grupo, engole até 10 comuns e fere o resto. Com a Boca do Vazio, cabem 16', fusao: 'vazio', cabemMais: 16, espera: 12, alcance: 210, minimo: 3, aviso: 0.65, dura: 1.15, raio: 50, puxa: 90, quantos: 10, dano: 220, danoPorNivel: 20, empurrao: 0 },
  milNomes: { nome: 'Nome Emprestado', texto: 'A cada 20 s, uma magia que você não tem luta do seu lado por 9 s', espera: 20, dura: 9, nivel: 3, sobe: 15, fixo: true },
  horaParada: { nome: 'Hora Parada', texto: 'Sem se mover, a torre anda a 40% da velocidade, e suas magias recarregam como sempre. Dura 3 s e volta enquanto você corre', ritmo: 0.4, dura: 3, enche: 8, depois: 0.12, minimo: 0.8, fixo: true },
  outraMao: { nome: 'Duas Escolhas', texto: 'A cada 4 cartas de nível que você escolhe, uma das que recusou vem junto', cada: 4, fixo: true },
  avesso: { nome: 'Pelo Avesso', texto: 'Sua primeira fusão da partida não gasta as duas magias', fixo: true },
};

/** Peças feitas à mão: um só exemplar de cada. "pede" é a condição escrita; "enigma", o que o Grimório mostra dos Secretos. */
Object.assign(MODELOS, {
  coracao: { fixa: UNICO, espaco: 'manto', nome: 'Coração do Golem', icone: 'peca_coracao', chefe: 'golem', pede: 'Vença o Golem de Cerco levando no máximo 1 golpe dele', historia: 'Ainda bate, e ainda guarda a porta', ganha: [['vidaMax', 15]], paga: [] },
  tear: { fixa: UNICO, espaco: 'luvas', nome: 'Tear da Rainha', icone: 'peca_tear', chefe: 'aranha', pede: 'Vença a Rainha Aranha sem deixar nenhum casulo se abrir', historia: 'Os fios lembram de cada presa', ganha: [['area', 0.04]], paga: [] },
  quinta: { fixa: SECRETO, espaco: 'cajado', nome: 'Cajado da Quinta Ponta', icone: 'peca_quinta', enigma: 'Quatro lugares pedem companhia. Chegue ao guardião com um só ocupado, vença, e um quinto se revela', ganha: [['dano', 0.04]], paga: [] },
  veu: { fixa: SECRETO, espaco: 'manto', nome: 'Véu da Última Hora', icone: 'peca_veu', enigma: 'Só veste o frio quem já o sentiu de perto. Vença o guardião quando faltar quase nada de você', ganha: [['velocidade', 0.04]], paga: [] },
  avesso: { fixa: SECRETO, espaco: 'luvas', nome: 'Luvas do Avesso', icone: 'peca_avesso', enigma: 'Aceite o que a torre der. Não peça outra coisa, não recuse nada, até o segundo guardião cair', ganha: [['area', 0.04]], paga: [] },
});

/** As que nascem Míticas, as Únicas dos guardiões de cima e mais três Secretas. O que elas fazem mora em entidades/PecasMiticas, PecasUnicas e PecasSecretas. */
Object.assign(MODELOS, {
  estelar: { fixa: MITICO, espaco: 'cajado', nome: 'Cajado Estelar', icone: 'peca_estelar', cor: 0xb9c4ff, ganha: [['dano', 0.03]], paga: [] },
  desmedido: { fixa: MITICO, espaco: 'manto', nome: 'Manto Desmedido', icone: 'peca_desmedido', cor: 0xe0a860, ganha: [['vidaMax', 8]], paga: [] },
  dado: { fixa: MITICO, espaco: 'luvas', nome: 'Luvas da Sorte', icone: 'peca_dado', cor: 0xffe27a, ganha: [['critico', 0.02]], paga: [] },
  prodigio: { fixa: MITICO, espaco: 'manto', nome: 'Manto do Prodígio', icone: 'peca_prodigio', cor: 0x6ff0c0, ganha: [['mana', 0.25]], paga: [] },
  goela: { fixa: UNICO, espaco: 'cajado', nome: 'Cajado da Goela', icone: 'peca_goela', chefe: 'verme', pede: 'Vença o Verme das Minas fazendo ele engolir um Barril Vivo e levando no máximo 3 golpes dele', historia: 'A fome dele não coube debaixo da terra', ganha: [['dano', 0.04]], paga: [] },
  ninho: { fixa: UNICO, espaco: 'manto', nome: 'Manto do Ninho', icone: 'peca_ninho', chefe: 'fenix', pede: 'Vença a Fênix Negra quebrando o ovo antes que ele choque', historia: 'O ovo quebrou, mas a cinza ainda está quente', ganha: [['vidaMax', 10]], paga: [] },
  outroLado: { fixa: UNICO, espaco: 'luvas', nome: 'Luvas do Outro Lado', icone: 'peca_outroLado', chefe: 'reflexo', pede: 'Vença o Reflexo esquivando no máximo 3 vezes durante a luta', historia: 'Ele aprendeu a andar olhando para você', ganha: [['area', 0.04]], paga: [] },
  milNomes: { fixa: SECRETO, espaco: 'cajado', nome: 'Cajado de Mil Nomes', icone: 'peca_milNomes', enigma: 'Dois nomes viram um, e algo se perde. Leve todos inteiros até o terceiro guardião cair', ganha: [['dano', 0.04]], paga: [] },
  horaParada: { fixa: SECRETO, espaco: 'manto', nome: 'Manto da Hora Parada', icone: 'peca_horaParada', enigma: 'Só quem nunca descansa aprende a fazer o resto descansar. Um andar inteiro, do primeiro passo ao último golpe', ganha: [['velocidade', 0.04]], paga: [] },
  outraMao: { fixa: SECRETO, espaco: 'luvas', nome: 'Luvas da Outra Mão', icone: 'peca_outraMao', enigma: 'Nada do que a torre oferece serve? Diga isso a ela muitas vezes, dos dois jeitos que você conhece, e vença mesmo assim', ganha: [['area', 0.04]], paga: [] },
});

/** Com o que cada peça de herói rende mais: [tipo, id]. Aparece no Grimório. */
export const COMBINA = {
  amanhecer: [['peca', 'viagem'], ['emblema', 'vidro'], ['fusao', 'vazio']],
  aveSolar: [['peca', 'amanhecer'], ['emblema', 'carrasco'], ['emblema', 'sanguessuga']],
  rasteiras: [['tecnica', 'estopim'], ['especial', 'cargaChamas'], ['emblema', 'alquimista']],
  veleiro: [['peca', 'mensageiro'], ['peca', 'viagem'], ['emblema', 'andarilho']],
  vendaval: [['peca', 'veleiro'], ['emblema', 'carrasco'], ['fusao', 'marCongelado']],
  mensageiro: [['peca', 'penas'], ['emblema', 'falcao'], ['especial', 'oitoVentos']],
  quebraGelo: [['peca', 'bolaDeNeve'], ['tecnica', 'voto'], ['fusao', 'marCongelado']],
  giganteBranco: [['peca', 'quebraGelo'], ['emblema', 'carrasco'], ['emblema', 'raiz']],
  bolaDeNeve: [['peca', 'nevisco'], ['especial', 'blocoEterno'], ['fusao', 'marCongelado']],
  paraRaios: [['peca', 'cobre'], ['tecnica', 'moeda'], ['fusao', 'sentenca']],
  bobinas: [['peca', 'paraRaios'], ['emblema', 'carrasco'], ['fusao', 'legiao']],
  cobre: [['especial', 'circuitoFechado'], ['tecnica', 'adagas'], ['peca', 'paraRaios']],
};

/**
 * Vestir peças do mesmo herói. Duas valem em qualquer raridade: o golpe fica um grau à frente e, no último, causa mais dano.
 * Três pedem Raras ou melhores e dão uma segunda parte à habilidade própria ("pede").
 */
export const CONJUNTOS = {
  asahi: {
    nome: 'Sol da Manhã', icone: 'conjunto_asahi', cor: 0xffcf5a, graus: 1, noUltimo: 0.15,
    duas: 'A Cajadada em Brasa fica um grau à frente. No último, causa +15% de dano',
    pede: 'cargaChamas', tres: 'Ida e Volta', texto: 'Use a Carga em Chamas de novo em até 2 s para voltar pelo rastro',
    janela: 2, distancia: 260, parte: 0.5,
  },
  nagi: {
    nome: 'Rota dos Ventos', icone: 'conjunto_nagi', cor: 0x6ff0c0, graus: 1, noUltimo: 0.15,
    duas: 'O Chute Ventania fica um grau à frente. No último, causa +15% de dano',
    pede: 'oitoVentos', tres: 'Rota Marcada', texto: 'Oito Ventos vai primeiro em quem sua esquiva cruzou, com até 3 chutes a mais',
    dura: 6, marcados: 3, alcance: 200, largura: 38,
  },
  setsu: {
    nome: 'Primeira Neve', icone: 'conjunto_setsu', cor: 0xdff2ff, graus: 1, noUltimo: 0.15,
    duas: 'O Martelo de Geada fica um grau à frente. No último, causa +15% de dano',
    pede: 'blocoEterno', tres: 'Três Irmãos', texto: 'Ao estourar, o Bloco Eterno solta 3 blocos menores, que deslizam atrás da horda e estouram',
    blocos: 3, parte: 0.5, rapidez: 190, dura: 1.5, alcance: 200, raio: 42, largura: 12,
  },
  rai: {
    nome: 'Linha Viva', icone: 'conjunto_rai', cor: 0xffd766, graus: 1, noUltimo: 0.15,
    duas: 'O Par de Faíscas fica um grau à frente. No último, causa +15% de dano',
    pede: 'circuitoFechado', tres: 'Volta Dupla', texto: 'O Circuito Fechado pode fechar duas voltas antes de acabar',
    voltas: 2, folego: 2,
  },
};

/** Com o que todo mundo começa. */
export const INICIAIS = ['forja', 'penas', 'ferreiro'];

/**
 * Moedas de uma partida: 1 a cada tantos segundos, "chefe" mais "porAndar" vezes o andar em cada guardião,
 * e um prêmio por novidade e por bloco vencido. Cair no andar 2 rende perto de 110; vencer o bloco 1, perto de 450.
 */
export const MOEDAS = { segundos: 10, chefe: 40, porAndar: 10, novidade: 5, bloco: 60 };
