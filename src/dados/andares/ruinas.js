// Bloco 1: Ruínas. Tempos em segundos no relógio do andar; "entra" em minutos.
// inimigos: peso é a chance relativa de surgir. massa: quem forma cercos e guarda os baús.
export const RUINAS = [
  {
    id: 'masmorra', nome: 'Masmorra', texto: 'A porta some atrás de você. Lá embaixo, algo grande respira',
    massa: 'slime', chefe: 'golem', elites: [240], formacoes: [120],
    inimigos: { slime: { peso: 10 }, morcego: { peso: 3, entra: 1.5 }, orc: { peso: 1.3, entra: 3.5 } },
  },
  {
    id: 'floresta', nome: 'Floresta Interna', texto: 'Uma mata inteira dentro da torre. As trilhas mudam quando ninguém olha',
    massa: 'goblin', chefe: 'aranha', elites: [30, 120, 210], formacoes: [60, 200],
    inimigos: {
      goblin: { peso: 7 }, xama: { peso: 1.2, entra: 0.4 }, javali: { peso: 1, entra: 1.5 },
      slime: { peso: 3 }, morcego: { peso: 0.6 }, orc: { peso: 1.1 },
    },
  },
  {
    id: 'cripta', nome: 'Cripta', texto: 'Os nomes nas lápides estão riscados. Alguém aqui dentro ainda responde por todos',
    massa: 'esqueleto', chefe: 'lich', elites: [30, 110, 200], formacoes: [70, 210],
    inimigos: {
      esqueleto: { peso: 5 }, ossuario: { peso: 0.5, entra: 0.8 },
      goblin: { peso: 2.6 }, xama: { peso: 0.6, entra: 0.4 }, orc: { peso: 0.8 }, morcego: { peso: 0.4 },
    },
  },
  {
    id: 'espelhos', nome: 'Salão dos Espelhos', texto: 'Mil espelhos, e em um deles alguém bate do outro lado',
    massa: 'estilhaco', chefe: 'reflexo', elites: [30, 100, 170, 240], formacoes: [60, 210], convergencia: true,
    inimigos: {
      estilhaco: { peso: 7 }, cavaleiro: { peso: 1.8 },
      esqueleto: { peso: 1.4 }, orc: { peso: 0.8 }, xama: { peso: 0.6 }, javali: { peso: 0.8, entra: 0.5 }, ossuario: { peso: 0.25, entra: 1.5 },
    },
  },
];
