// Os eventos do mundo. Tempos em segundos.
export const CICLO = { inicio: 180, duracao: 60, aviso: 8, saida: 3 };
export const CURA_DO_EVENTO = 0.25; // parte da vida máxima ao sobreviver até o fim
export const BONUS_FAVORECIDO = 1.4;
export const BONUS_DUPLO = 1.6; // fusão com os dois elementos favorecidos

export const EVENTOS = {
  lua: {
    nome: 'Lua Vermelha', classe: 'LuaVermelha', favorece: ['sombra', 'fogo', 'sangue'], cor: 0xff7a94,
    texto: 'A horda corre mais e deixa mais mana', enfeites: 0xc88a98,
    velocidade: 1.2, surgimento: 1.3, energia: 1.5,
  },
  nevasca: {
    nome: 'Nevasca', classe: 'Nevasca', favorece: ['gelo', 'vento', 'tempo'], cor: 0xbfe6ff,
    texto: 'Cascas de gelo absorvem o primeiro golpe', enfeites: 0xb8d0ff,
    raioPlaca: 44,
  },
  tempestade: {
    nome: 'Tempestade Elétrica', classe: 'Tempestade', favorece: ['raio', 'vento', 'agua'], cor: 0xffe14a,
    texto: 'Atraia os raios para cima da horda', enfeites: 0x8094c8,
    ritmo: 0.85, aviso: 1, raio: 36, dano: 11, danoNoChefe: 0.015, sobrecarga: 6,
  },
  fendas: {
    nome: 'Fendas', classe: 'Fendas', favorece: ['luz', 'sombra', 'terra'], cor: 0xd8a0ff,
    texto: 'Fique 3 s sobre uma fenda para fechá-la', enfeites: 0xb090e0,
    quantidade: 3, primeiro: 5, ritmo: 12, raio: 34, fechar: 3, energia: 0.4, cura: 0.08, // partes da barra de nível e da vida máxima
  },
  degelo: {
    nome: 'Degelo', classe: 'Degelo', favorece: ['gelo', 'raio', 'agua'], cor: 0x7ad8e8,
    texto: 'Atraia a horda para a água: quem estiver nela congela', enfeites: 0xa8dce8,
    onda: 15, ondas: 4, corre: 1.5, brilha: 12, congela: 13, // segundos dentro de cada onda
    largura: 70, seco: 80, inclinacao: 0.349, // 20 graus para cada lado
    leva: 50, levaHorda: 80, molha: 1, molhado: 0.15,
    prende: 1.6, estilhaco: 0.12, // parte da vida de quem ficou preso
  },
  erupcao: {
    nome: 'Erupção', classe: 'Erupcao', favorece: ['fogo', 'terra', 'luz'], cor: 0xff9a4a,
    texto: 'Onde a pedra cai, o chão fica seguro por 8 s', enfeites: 0xc89a8c,
    semLava: 'Atraia a horda para debaixo das pedras',
    volta: 20, cheia: 6, minimo: 11, // de uma onda de lava à outra, quanto ela fica no alto, e quanto de evento precisa faltar para vir mais uma
    leva: 5, antes: 0.5, entre: 0.5, ritmo: 1.25, // as pedras da frente de cada onda, e as de depois
    aviso: 1.2, raio: 34, dano: 12, seguro: 8, mira: 0.25, perto: 48, longe: 150,
    horda: 1, elite: 0.2, chefe: 0.015, cristais: 2, // partes da vida de quem estiver embaixo
  },
};

export const FORMACOES = { base: 18, porMinuto: 1.2, maximo: 44, marcha: 9, velocidade: 46 };
export const ELITES = { vida: 6, dano: 1.5, energia: 10, tamanho: 1.5 };
