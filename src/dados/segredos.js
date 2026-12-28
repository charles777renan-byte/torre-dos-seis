// CUIDADO: respostas dos enigmas das peças Secretas. Pare aqui se quiser descobrir jogando.
// Cada função recebe a partida no instante em que um chefe cai: { estado, vidaMax }.
export const SEGREDOS = {
  quinta: ({ estado }) => Object.keys(estado.poderes).length === 1,
  veu: ({ estado, vidaMax }) => estado.vida > 0 && estado.vida <= vidaMax * 0.15,
  milNomes: ({ estado }) => estado.chefes >= 3 && !estado.fusoesFeitas.length,
  horaParada: ({ estado }) => estado.feitos.andou === true && estado.feitos.imovel <= 1,
  outraMao: ({ estado }) => estado.feitos.sorteios >= 3 && estado.feitos.banimentos >= 3,
  avesso: ({ estado }) => estado.chefes >= 2 && !estado.feitos.sorteios && !estado.feitos.banimentos,
};
