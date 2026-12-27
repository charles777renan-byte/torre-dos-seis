// A lava da Forja. Tempos em segundos, distâncias em pixels: tudo que se ajusta na maré e na Têmpera mora aqui.
export const MARE = { baixa: 12, aviso: 2.5, sobe: 1, cheia: 7, desce: 3 };
/** A Oficina não tem maré. Um jogo de canais fica cheio por "baixa" segundos, o outro avisa e, enquanto ele enche, o primeiro esvazia. */
export const REVEZA = { ...MARE, baixa: 9 };
/** dano: em você, ao pisar e a cada "cada" segundos. horda: parte da vida que cada maré tira de quem ela pega (elite leva metade; chefe, nada). canal: o mesmo na Oficina, para quem entra num canal já cheio; quem é pego pela troca leva "horda". */
export const LAVA = { dano: 6, cada: 0.5, horda: 0.35, elite: 0.5, canal: 0.1 };
/** Cada faísca enche em "enche" segundos correndo a menos de "perto" da beira. Longe dela por "esfria" segundos, elas se apagam uma a uma. */
export const TEMPERA = { faiscas: 3, enche: 0.8, perto: 36, dano: 0.2, dura: 5, esfria: 2 };
/** Quem aparece na tela de fim quando a lava leva você. */
export const CAUSA_DA_LAVA = { nome: 'Lava', artigo: 'a' };
/** Em quantos degraus ela sobe: cada um é um desenho pronto. */
export const PASSOS = 4;
export const BURACO = { maximo: 160, abre: 0.5, fecha: 0.6 }; // o chão seco que o Titã abre ao beber
/** O chão seguro que uma pedra deixa ao cair: até "quantos" ao mesmo tempo. "avisa": segundos de sinal antes de afundar. "brasa": quanto ele leva para esfriar. */
export const LAJE = { quantos: 12, maximo: 96, abre: 0.15, avisa: 1.5, brasa: 0.6, afunda: 0.45 };
export const COR_DA_LAVA = 0xffb02e;
