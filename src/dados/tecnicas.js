// Técnicas: o segundo tipo de poder. Têm espaço próprio, não se fundem e crescem sozinhas com o nível do herói.
// dono: de quem é. Nas mãos dele, ela já começa no nível 2.   magia: o elemento, para eventos e equipamentos.
// final: a forma que ela toma no último nível, com a magia do mesmo elemento no máximo. A magia continua com você.
export const NIVEIS_DE_TECNICA = [3, 15]; // em que nível do herói cada uma é escolhida
export const NIVEL_MAX_TECNICA = 5;
export const PASSO_DA_TECNICA = 4; // níveis do herói para ela subir um
export const NIVEL_DO_DONO = 2;

export const TECNICAS = {
  estopim: {
    dono: 'asahi', magia: 'fogo', nome: 'Estopim', elemento: 'Fogo', cor: 0xff8a3c, icone: 'icone_estopim', classe: 'Estopim',
    resumo: 'Correr junta faíscas. Quando você para, tudo em volta explode.',
    rotulos: { dano: ['Explosão'], raio: ['Raio', ' px'], corrida: ['Enche em', ' px'] },
    niveis: [
      { dano: 60, raio: 70, corrida: 240 },
      { dano: 74, raio: 75, corrida: 230 },
      { dano: 92, raio: 81, corrida: 215 },
      { dano: 112, raio: 88, corrida: 200 },
      { dano: 140, raio: 97, corrida: 180 },
    ],
    minimo: 0.3, empurra: 200, brasa: { tempo: 1.6, parte: 0.08 },
    final: { nome: 'Rastro de Pólvora', resumo: 'O caminho por onde você correu explode junto.', passo: 26, pontos: 9, raio: 38, parte: 0.5, intervalo: 0.05 },
  },
  elastico: {
    dono: 'nagi', magia: 'vento', nome: 'Chute Elástico', elemento: 'Vento', cor: 0x7cf0c8, icone: 'icone_elastico', classe: 'ChuteElastico',
    resumo: 'Um chute que estica até longe e volta. Bate na ida e na volta.',
    rotulos: { dano: ['Ida/volta'], recarga: ['Ritmo', ' s'], alcance: ['Alcance', ' px'] },
    niveis: [
      { dano: [16, 12], recarga: 2.4, alcance: 150 },
      { dano: [20, 15], recarga: 2.3, alcance: 160 },
      { dano: [24, 19], recarga: 2.2, alcance: 175 },
      { dano: [29, 23], recarga: 2.1, alcance: 190 },
      { dano: [36, 29], recarga: 1.9, alcance: 210 },
    ],
    raio: 15, ida: 0.2, espera: 0.05, volta: 0.24, empurra: 220,
    final: { nome: 'Chuva de Chutes', resumo: 'Sai uma rajada de cinco chutes, cada um para um lado da horda.', chutes: 5, intervalo: 0.09, parte: 0.42, abertura: 0.4 },
  },
  lascas: {
    dono: 'setsu', magia: 'gelo', nome: 'Mil Lascas', elemento: 'Gelo', cor: 0xa8e0ff, icone: 'icone_lascas', classe: 'MilLascas',
    resumo: 'Uma nuvem de lascas segue seus passos. Se você para, ela gira em volta.',
    rotulos: { dano: ['Corte'], raio: ['Raio', ' px'], lascas: ['Lascas'] },
    niveis: [
      { dano: 7, raio: 38, lascas: 16 },
      { dano: 9, raio: 41, lascas: 19 },
      { dano: 11, raio: 45, lascas: 22 },
      { dano: 14, raio: 49, lascas: 25 },
      { dano: 18, raio: 55, lascas: 28 },
    ],
    ritmo: 0.36, atraso: 0.45, inclina: 45, abre: 1.3,
    final: { nome: 'Nevasca de Lascas', resumo: 'Uma segunda nuvem sai à caça do maior grupo de inimigos.', alcance: 190, velocidade: 170, parte: 0.75 },
  },
  moeda: {
    dono: 'rai', magia: 'raio', nome: 'Tiro de Moeda', elemento: 'Raio', cor: 0xffe14a, icone: 'icone_moedaRaio', classe: 'TiroDeMoeda',
    resumo: 'Uma moeda sobe, cai e vira um raio que atravessa a tela inteira.',
    rotulos: { dano: ['Dano'], recarga: ['Ritmo', ' s'], largura: ['Largura', ' px'] },
    niveis: [
      { dano: 48, recarga: 5.4, largura: 16 },
      { dano: 60, recarga: 5.2, largura: 18 },
      { dano: 74, recarga: 4.9, largura: 20 },
      { dano: 90, recarga: 4.6, largura: 23 },
      { dano: 112, recarga: 4.1, largura: 27 },
    ],
    alcance: 360, preparo: 0.55, trava: 0.5, noChefe: 1.3,
    final: { nome: 'Três Moedas', resumo: 'A moeda se parte no ar, e saem três raios.', raios: 3, parte: 0.45, abertura: 0.45 },
  },
  caderno: {
    dono: 'yoru', magia: 'sombra', nome: 'Caderno de Nomes', elemento: 'Sombra', cor: 0xb884ff, icone: 'icone_caderno', classe: 'CadernoDeNomes',
    resumo: 'Escreve o nome dos mais fortes. No fim da conta, eles caem.',
    rotulos: { nomes: ['Nomes'], prazo: ['Conta', ' s'], dano: ['Queda'], chefe: ['Chefes perdem', '%'] },
    niveis: [
      { nomes: 1, prazo: 10, dano: 26, chefe: 3 },
      { nomes: 1, prazo: 9, dano: 34, chefe: 3 },
      { nomes: 2, prazo: 9, dano: 42, chefe: 3.5 },
      { nomes: 2, prazo: 8, dano: 52, chefe: 4 },
      { nomes: 3, prazo: 7, dano: 64, chefe: 4 },
    ],
    descanso: 2, alcance: 300, raio: 46,
    final: { nome: 'Caderno Aberto', resumo: 'Quando um nome é cobrado, os quatro inimigos mais perto dele também são riscados.', quantos: 4, alcance: 110, vezes: 2 },
  },
  distancia: {
    dono: 'akari', magia: 'luz', nome: 'Distância Infinita', elemento: 'Luz', cor: 0xffeeb0, icone: 'icone_distancia', classe: 'DistanciaInfinita',
    resumo: 'Quanto mais perto de você, mais lento o inimigo. Quem insiste se fere.',
    rotulos: { raio: ['Raio', ' px'], freio: ['Freia até', '%'], dano: ['Dano'] },
    niveis: [
      { raio: 62, freio: 35, dano: 5 },
      { raio: 68, freio: 40, dano: 6 },
      { raio: 75, freio: 46, dano: 8 },
      { raio: 83, freio: 52, dano: 10 },
      { raio: 94, freio: 60, dano: 13 },
    ],
    ritmo: 0.7,
    final: { nome: 'Céu Sem Fim', resumo: 'De tempos em tempos o espaço se abre, e tudo em volta para.', recarga: 10, minimo: 5, abre: 1.7, trava: 1.8, vezes: 5 },
  },
  // Guarda a força crua do golpe, antes das defesas. "vezes" é quanto cada ponto guardado vale na volta.
  devolucao: {
    dono: 'asahi', magia: 'fogo', nome: 'Devolução', elemento: 'Fogo', cor: 0xffb04a, icone: 'icone_devolucao', classe: 'Devolucao',
    resumo: 'Guarda a força dos golpes que você leva ou esquiva e devolve em dobro, numa onda de fogo.',
    rotulos: { dano: ['Onda'], vezes: ['Devolve', '×'], raio: ['Raio', ' px'] },
    niveis: [
      { dano: 80, vezes: 2, raio: 78 },
      { dano: 100, vezes: 2, raio: 84 },
      { dano: 122, vezes: 2.5, raio: 91 },
      { dano: 150, vezes: 2.5, raio: 99 },
      { dano: 190, vezes: 3, raio: 110 },
    ],
    demora: 0.35, espera: 1.2, empurra: 260,
    final: { nome: 'Troco de Fogo', resumo: 'A onda sai três vezes, cada uma mais longe, e apaga projéteis.', ondas: 3, intervalo: 0.17, cresce: 0.35, parte: 0.6 },
  },
  // "cargas" são os empurrões guardados; os projéteis voltam sempre, sem gastar nenhum.
  contrario: {
    dono: 'nagi', magia: 'vento', nome: 'Vento Contrário', elemento: 'Vento', cor: 0x9cf5d6, icone: 'icone_contrario', classe: 'VentoContrario',
    resumo: 'Projéteis que chegam perto voltam para quem atirou. Quem encosta é jogado longe.',
    rotulos: { dano: ['Devolve'], cargas: ['Empurrões'], recarga: ['Refaz em', ' s'], raio: ['Raio', ' px'] },
    niveis: [
      { dano: 36, cargas: 2, recarga: 1.7, raio: 28 },
      { dano: 45, cargas: 3, recarga: 1.6, raio: 30 },
      { dano: 56, cargas: 3, recarga: 1.4, raio: 32 },
      { dano: 70, cargas: 4, recarga: 1.3, raio: 35 },
      { dano: 90, cargas: 5, recarga: 1.1, raio: 39 },
    ],
    empurra: 430, porInimigo: 0.9, noProjetil: 2, pressa: 2.2,
    final: { nome: 'Olho do Furacão', resumo: 'Cada projétil volta como três, e quem é jogado longe derruba os outros no caminho.', leque: 0.35, voo: 0.4, raio: 14, parte: 0.6 },
  },
  voto: {
    dono: 'setsu', magia: 'gelo', nome: 'Voto de Gelo', elemento: 'Gelo', cor: 0x9fd4ff, icone: 'icone_voto', classe: 'VotoDeGelo',
    resumo: 'Sem esquivar, seu dano cresce. Esquivar quebra o voto e solta tudo num gelo em volta.',
    rotulos: { reforco: ['Dano', '%'], enche: ['Cresce em', ' s'], dano: ['Gelo'], raio: ['Raio', ' px'] },
    niveis: [
      { reforco: 12, enche: 15, dano: 110, raio: 76, trava: 1.2 },
      { reforco: 15, enche: 14, dano: 140, raio: 82, trava: 1.4 },
      { reforco: 18, enche: 13, dano: 176, raio: 89, trava: 1.6 },
      { reforco: 21, enche: 12, dano: 216, raio: 97, trava: 1.8 },
      { reforco: 25, enche: 11, dano: 270, raio: 107, trava: 2 },
    ],
    minimo: 0.2,
    final: { nome: 'Voto Eterno', resumo: 'Esquivar solta o gelo, mas metade do voto fica com você.', fica: 0.5 },
  },
  // A esquiva só salta para uma adaga que esteja na direção dela, entre "perto" e "longe".
  adagas: {
    dono: 'rai', magia: 'raio', nome: 'Adagas-Farol', elemento: 'Raio', cor: 0xffe98a, icone: 'icone_adagas', classe: 'AdagasFarol',
    resumo: 'Adagas ficam no chão. Esquive na direção de uma e surja ao lado dela, com um raio no caminho.',
    rotulos: { dano: ['Adaga'], salto: ['Salto'], adagas: ['No chão'], recarga: ['Ritmo', ' s'] },
    niveis: [
      { dano: 24, salto: 60, adagas: 2, recarga: 3.4 },
      { dano: 30, salto: 76, adagas: 2, recarga: 3.2 },
      { dano: 38, salto: 94, adagas: 3, recarga: 3 },
      { dano: 46, salto: 118, adagas: 3, recarga: 2.8 },
      { dano: 60, salto: 150, adagas: 4, recarga: 2.5 },
    ],
    voo: 0.18, alcance: 140, minimo: 70, passa: 26, dura: 10, abertura: 0.7, perto: 34, longe: 230, largura: 26, raio: 46, trava: 0.5, invulneravel: 0.35,
    final: { nome: 'Constelação de Adagas', resumo: 'No salto, um raio liga todas as adagas, e cada uma explode.', parte: 0.7 },
  },
  // Cada tipo de inimigo dá um destes poderes. Os números com nível estão em "niveis".
  devorar: {
    dono: 'yoru', magia: 'sombra', nome: 'Devorar', elemento: 'Sombra', cor: 0xa070ff, icone: 'icone_devorar', classe: 'Devorar',
    resumo: 'Engole o inimigo mais perto e usa o poder dele por um tempo. Elites e chefes só levam a mordida.',
    rotulos: { dano: ['Mordida'], forca: ['Poder'], dura: ['Dura', ' s'], recarga: ['Fome', ' s'] },
    niveis: [
      { dano: 44, forca: 13, dura: 8, recarga: 13 },
      { dano: 56, forca: 17, dura: 9, recarga: 13 },
      { dano: 70, forca: 21, dura: 10, recarga: 12.5 },
      { dano: 86, forca: 27, dura: 11, recarga: 12 },
      { dano: 108, forca: 35, dura: 12, recarga: 11.5 },
    ],
    alcance: 90, raio: 40, noForte: 2.5,
    poderes: {
      gosma: { nome: 'Gosma', texto: 'recupera vida', de: ['slime', 'slimeGlacial', 'casulo', 'cultista', 'magma', 'magminha'], cura: 0.009 },
      asas: { nome: 'Asas', texto: 'mais velocidade', de: ['morcego', 'aranhinha', 'filhote'], velocidade: 0.25 },
      couraca: { nome: 'Couraça', texto: 'menos dano', de: ['orc', 'ossuario', 'cavaleiro', 'escudeiro', 'prensa', 'cinza'], defesa: 0.35 },
      disparo: { nome: 'Disparo', texto: 'atira sozinho', de: ['xama', 'esqueleto', 'estilhaco', 'ondina', 'arremessador', 'barril', 'torreta', 'centelha'], ritmo: 0.55, velocidade: 210, alcance: 170 },
      investida: { nome: 'Investida', texto: 'correr atropela', de: ['javali', 'goblin', 'lobo', 'peixe', 'salamandra', 'kobold', 'automato'], ritmo: 0.22, raio: 24, empurra: 190 },
    },
    final: { nome: 'Fome Sem Fim', resumo: 'Engole dois de uma vez e guarda dois poderes.', presas: 2 },
  },
  arsenal: {
    dono: 'akari', magia: 'luz', nome: 'Arsenal Celeste', elemento: 'Luz', cor: 0xffe08a, icone: 'icone_arsenal', classe: 'ArsenalCeleste',
    resumo: 'Portais lançam armas na horda. Cada elemento diferente das suas magias abre mais um.',
    rotulos: { dano: ['Arma'], armas: ['Portais', ' + 1 por elemento'], recarga: ['Ritmo', ' s'] },
    niveis: [
      { dano: 10, armas: 2, recarga: 4.4 },
      { dano: 12, armas: 2, recarga: 4.2 },
      { dano: 15, armas: 3, recarga: 4 },
      { dano: 18, armas: 3, recarga: 3.8 },
      { dano: 23, armas: 4, recarga: 3.4 },
    ],
    abre: 0.3, voo: 0.2, entre: 0.06, alcance: 190, raio: 17, empurra: 60,
    final: { nome: 'Arsenal Completo', resumo: 'As armas ficam cravadas no chão e explodem em luz.', espera: 0.45, raio: 32, parte: 0.7 },
  },
};
