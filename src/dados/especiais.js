// Habilidades da barra de espaço. Cada herói leva uma por partida: a própria (com "dono") ou uma das que valem para todos.
// Os ids vêm da primeira versão do jogo e continuam iguais para o progresso salvo valer.
export const ESPECIAL_PADRAO = 'badalada';

export const ESPECIAIS = {
  badalada: {
    nome: 'Pulso Arcano', icone: 'icone_pulsoArcano', classe: 'PulsoArcano', cor: 0xffd35c, recarga: 14, usos: 1,
    resumo: 'Onda que fere, empurra a horda e apaga projéteis.',
    raio: 110, dano: 40, danoPorNivel: 4, empurrao: 260, invulneravel: 0.4, duracao: 0.28,
  },
  recinto: {
    nome: 'Recinto', icone: 'icone_recinto', classe: 'Recinto', cor: 0xff9af4, recarga: 40, usos: 1,
    resumo: 'Cúpula de 5 s. Dentro dela, inimigos lentos e todo golpe seu é crítico.',
    raio: 130, duracao: 5, lentidao: 0.5, lentidaoDoChefe: 0.75,
  },
  pausa: {
    nome: 'Tempo Parado', icone: 'icone_pausa', classe: 'TempoParado', cor: 0xb8c8ff, recarga: 45, usos: 1,
    resumo: 'O mundo para por 3 s, menos você. O dano cai todo de uma vez no fim.',
    duracao: 3, duracaoNoChefe: 1.5,
  },
  contratempo: {
    nome: 'Salto Espelhado', icone: 'icone_contratempo', classe: 'SaltoEspelhado', cor: 0x7ad8ff, recarga: 7, usos: 2,
    resumo: 'Salto instantâneo. A imagem que fica atrai os inimigos e explode após 2 s.',
    distancia: 130, imagem: 2, provoca: 170, invulneravel: 0.3, raio: 48, dano: 40, danoPorNivel: 4,
  },
  // "morador": só pode ser escolhida depois que essa pessoa volta para a Vila.
  sobrecarga: {
    nome: 'Sobrecarga', icone: 'icone_sobrecarga', classe: 'Sobrecarga', cor: 0xb070ff, recarga: 35, usos: 1, morador: 'mirela',
    resumo: 'Por 4 s, suas magias e o seu golpe recarregam em dobro.',
    duracao: 4, vezes: 2,
  },
  contragolpe: {
    nome: 'Contragolpe', icone: 'icone_contragolpe', classe: 'Contragolpe', cor: 0x7ab0ff, recarga: 12, usos: 1, morador: 'nara',
    resumo: 'Por 0,4 s, o golpe que vier não fere e volta em todos por perto.',
    guarda: 0.4, raio: 95, dano: 200, danoPorNivel: 8, empurrao: 300, invulneravel: 0.6,
  },
  cargaChamas: {
    dono: 'asahi', nome: 'Carga em Chamas', icone: 'icone_cargaChamas', classe: 'CargaEmChamas', cor: 0xff7a2c, recarga: 18, usos: 1,
    resumo: 'Atravessa a horda em chamas, sem se ferir. O chão fica aceso, e a chegada explode.',
    distancia: 170, velocidade: 560, largura: 24, dano: 34, danoPorNivel: 4, explosao: 60, explosaoPorNivel: 7, raio: 72, passo: 34, brasa: 2.6, parteDaBrasa: 0.2, invulneravel: 0.35,
  },
  oitoVentos: {
    dono: 'nagi', nome: 'Oito Ventos', icone: 'icone_oitoVentos', classe: 'OitoVentos', cor: 0x6ff0c0, recarga: 17, usos: 1,
    resumo: 'Até 8 chutes, saltando de inimigo em inimigo, sem se ferir. No fim, uma rajada.',
    saltos: 8, alcance: 150, salto: 120, tempo: 0.085, dano: 36, danoPorNivel: 4, respingo: 26, parteDoRespingo: 0.5, raio: 58, invulneravel: 0.5,
  },
  blocoEterno: {
    dono: 'setsu', nome: 'Bloco Eterno', icone: 'icone_blocoEterno', classe: 'BlocoEterno', cor: 0xbfeaff, recarga: 24, usos: 1,
    resumo: 'Você vira um bloco de gelo que desliza, atropela e não se fere. Espaço de novo, e ele estoura.',
    // topo e arranque: a que velocidade desliza e com que pressa obedece. descanso: até o mesmo inimigo ser atropelado outra vez.
    duracao: 2.6, minimo: 0.35, topo: 235, arranque: 5, largura: 23, descanso: 0.7, dano: 22, danoPorNivel: 2.1, empurrao: 240,
    estouro: 46, estouroPorNivel: 4.4, raio: 60, porInimigo: 1.3, contaAte: 20, forcaPorInimigo: 0.035, prende: 1.2, invulneravel: 0.5,
  },
  circuitoFechado: {
    dono: 'rai', nome: 'Circuito Fechado', icone: 'icone_circuito', classe: 'CircuitoFechado', cor: 0xffe14a, recarga: 20, usos: 1,
    resumo: 'Por 4 s, você corre mais e deixa um fio de luz. Cruze o fio: tudo dentro da volta leva a descarga.',
    // passo: de quantos em quantos pixels o fio é anotado. perto e minimo: a que distância ele já se fecha, e quanto fio a volta precisa ter. borda: quem está rente ao fio também leva.
    duracao: 4, corre: 1.4, passo: 6, perto: 9, minimo: 110, area: 900, borda: 14,
    dano: 110, danoPorNivel: 11, prende: 0.8, solto: 0.45, largura: 44, invulneravel: 0.4,
  },
};

/** As que um herói pode levar, com a própria primeiro. Com "moradores", só as que a Vila já ensina; sem isso, todas. */
export const especiaisDe = (heroi, moradores = null) => Object.keys(ESPECIAIS).filter((id) => (!ESPECIAIS[id].dono || ESPECIAIS[id].dono === heroi) && (!moradores || !ESPECIAIS[id].morador || moradores[ESPECIAIS[id].morador]))
  .sort((a, b) => Boolean(ESPECIAIS[b].dono) - Boolean(ESPECIAIS[a].dono));
/** A escolhida, se ele puder levar; senão, a própria. */
export const especialDe = (heroi, id, moradores = null) => (especiaisDe(heroi, moradores).includes(id) ? id : especiaisDe(heroi)[0]);
