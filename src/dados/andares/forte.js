// Andar 7. luta: false tira o inimigo da horda enquanto o guardião está em cena. Os outros campos estão explicados em geleiras.js.
export const FORTE = {
  id: 'forte', nome: 'Forte dos Gigantes', texto: 'Os degraus daqui foram feitos para pernas maiores que as suas',
  massa: 'goblin', chefe: 'gigante', gelo: 'fossos', eventos: ['lua', 'tempestade', 'fendas'], elites: [98, 266],
  formacoes: [{ em: 88, tipo: 'cerco' }],
  horda: [[0, 0.9], [20, 0.7], [42, 1.2], [65, 0.75], [84, 1.3], [110, 0.75], [126, 1.3], [146, 0.9], [160, 1.25], [246, 1.45], [264, 1.3], [280, 0.4], [300, 1]],
  inimigos: { goblin: { peso: 2 }, orc: { peso: 0.9 }, escudeiro: { peso: 1.7, entra: 0.7 }, arremessador: { peso: 0.45, entra: 1.4, luta: false } },
  momentos: [
    { em: 4, tipo: 'veio', forma: 'trilho' },
    { em: 20, tipo: 'solo', id: 'escudeiro', faixa: true },
    { em: 65, tipo: 'solo', id: 'arremessador', faixa: true },
    { em: 84, tipo: 'veio', forma: 'trilho' },
    { em: 110, tipo: 'fileira', quantos: 9 },
    { em: 146, tipo: 'passos', vezes: 2, intervalo: 6 },
    { em: 242, tipo: 'veio', forma: 'trilho' },
    { em: 246, tipo: 'muralha', quantos: 4, dura: 16 },
    { em: 280, tipo: 'quietude', ronco: 'passos', poeira: true },
  ],
};
