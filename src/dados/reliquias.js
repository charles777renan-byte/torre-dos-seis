// Itens que mudam regras. Os ids vêm da primeira versão, para o progresso salvo valer.
// Asahi carrega até LIMITE por partida.
export const LIMITE_DE_RELIQUIAS = 4;

export const RELIQUIAS = {
  cinza: {
    nome: 'Cinza Viva', icone: 'icone_cinza', cor: 0xff9a4c, combina: 'Fogo',
    texto: 'Seus golpes de Fogo queimam. Quem morre queimando explode.',
    raio: 28, dano: 10, danoPorNivel: 0.9, queima: 2, parteDaQueima: 0.25,
  },
  geada: {
    nome: 'Frasco de Geada', icone: 'icone_geada', cor: 0x9fdcff, combina: 'Gelo e Raio',
    texto: '+35% de dano em quem está congelado ou paralisado.',
    dano: 0.35,
  },
  sapato: {
    nome: 'Sapato de Vento', icone: 'icone_sapato', cor: 0x6ff0c0, combina: 'quem corre',
    texto: 'Correr solta lâminas de vento à sua frente.',
    passo: 100, dano: 16, danoPorNivel: 1.6, raio: 13, velocidade: 300, vida: 0.75,
  },
  pedra: {
    nome: 'Pedra do Sono', icone: 'icone_pedra', cor: 0xb8c8ff, combina: 'Luz',
    texto: '1,5 s sem se mover cria um escudo contra 1 golpe. Volta em 12 s.',
    parada: 1.5, recarga: 12, invulneravel: 0.8,
  },
  marionete: {
    nome: 'Fio de Marionete', icone: 'icone_marionete', cor: 0xd8b0ff, combina: 'Sombra e Vento',
    texto: 'Soldados, clones e guardas causam +40% de dano.',
    dano: 0.4, fontes: ['sombra', 'vento', 'guarda', 'legiao', 'passoTrovao', 'revoada', 'tumular', 'enguias', 'bando', 'exercito'],
  },
  metronomo: {
    nome: 'Ampulheta Rachada', icone: 'icone_ampulheta', cor: 0xffc88a, combina: 'vários poderes',
    texto: 'A cada 10 s, os poderes recarregam 3× mais rápido por 2 s.',
    intervalo: 10, duracao: 2, vezes: 3,
  },
  colar: {
    nome: 'Colar de Contas', icone: 'icone_colar', cor: 0xff9aa8, combina: 'Frenesi alto',
    texto: 'A cada 50 abates, cura 3 de vida.',
    abates: 50, cura: 3,
  },
  sininho: {
    nome: 'Pena de Grifo', icone: 'icone_pena', cor: 0xffd35c, combina: 'esquiva',
    texto: 'A esquiva solta uma onda que fere e empurra.',
    raio: 60, dano: 25, danoPorNivel: 2, empurrao: 170,
  },
  semente: {
    nome: 'Semente de Pedra', icone: 'icone_semente', cor: 0xb4c85a, combina: 'Terra',
    texto: 'Levar um golpe ergue espinhos de pedra em volta de você.',
    raio: 60, dano: 60, danoPorNivel: 2.4, empurrao: 120,
  },
  concha: {
    nome: 'Concha do Fundo', icone: 'icone_concha', cor: 0x7ab0ff, combina: 'Água',
    texto: 'Quem morre encharcado encharca os vizinhos, que levam +20% de dano.',
    raio: 42, tempo: 2.5, molha: 20,
  },
  calice: {
    nome: 'Cálice Escuro', icone: 'icone_calice', cor: 0xd87a94, combina: 'Sangue',
    texto: 'A cura que não cabe na vida vira escudo, até 20.',
    maximo: 20,
  },
  ponteiro: {
    nome: 'Ponteiro Perdido', icone: 'icone_ponteiro', cor: 0xc4d0e8, combina: 'Tempo',
    texto: 'Uma vez por partida, o golpe fatal volta você 5 s no tempo, com a vida que tinha.',
    volta: 5, amostra: 0.25, minimo: 0.25, invulneravel: 2, raio: 90, empurrao: 300,
  },
  // "morador": só entra no sorteio depois que essa pessoa volta para a Vila.
  vela: {
    nome: 'Vela Invertida', icone: 'icone_vela', cor: 0xb48cff, combina: 'quem luta no limite', morador: 'otto',
    texto: 'Com menos de 40% da vida, suas magias alcançam 30% mais longe.',
    vida: 0.4, area: 0.3,
  },
  duasFaces: {
    nome: 'Moeda de Duas Faces', icone: 'icone_duasFaces', cor: 0xffd35c, combina: 'subidas agressivas', morador: 'otto',
    texto: 'Os elites vêm em dobro. A cada 3 que caem, você ganha uma carta.',
    abates: 3,
  },
  espelho: {
    nome: 'Espelho Rachado', icone: 'icone_espelho', cor: 0xb4dcec, combina: 'fusões', morador: 'haldo',
    texto: '20% do dano das suas fusões cai de novo, meio segundo depois.',
    parte: 0.2, atraso: 0.5,
  },
  estrela: {
    nome: 'Estrela de Bolso', icone: 'icone_estrela', cor: 0xffe27a, combina: 'quem colhe muita mana', morador: 'haldo',
    texto: 'Subir de nível solta uma onda que fere e empurra a horda.',
    raio: 120, dano: 60, danoPorNivel: 2.4, empurrao: 220,
  },
};
