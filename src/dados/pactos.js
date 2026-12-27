// Pactos do Altar Proibido: poder com preço, até o fim da subida.
export const LIMITE_DE_PACTOS = 3;
export const MOEDAS_POR_PACTO = 0.1; // parte a mais das moedas da subida, por pacto

export const PACTOS = {
  sangue: {
    nome: 'Sangue Emprestado', icone: 'icone_pactoSangue', cor: 0xe05a78,
    texto: '+30% de dano', preco: '-25 de vida máxima',
    dano: 0.3, vidaMax: -25,
  },
  passo: {
    nome: 'Passo Pesado', icone: 'icone_pactoPasso', cor: 0xd9a868,
    texto: '+40% de área', preco: '-12% de velocidade',
    area: 0.4, velocidade: -0.12,
  },
  pressa: {
    nome: 'Pressa', icone: 'icone_pactoPressa', cor: 0xffc23c,
    texto: '-25% de recarga', preco: 'A horda fica 10% mais rápida',
    recarga: -0.25, horda: 0.1,
  },
  fome: {
    nome: 'Fome', icone: 'icone_pactoFome', cor: 0x4ae0e8,
    texto: 'Os cristais de mana valem +50%', preco: 'Toda cura vale metade',
    mana: 0.5, cura: 0.5,
  },
  olho: {
    nome: 'Olho Fechado', icone: 'icone_pactoOlho', cor: 0xb070ff,
    texto: '+15% de chance de crítico', preco: '-50% de raio de coleta',
    critico: 0.15, coleta: -0.5,
  },
  corda: {
    nome: 'Corda Bamba', icone: 'icone_pactoCorda', cor: 0x6ff0c0,
    texto: 'A esquiva recarrega na metade do tempo', preco: '+25% de dano recebido',
    esquiva: 0.5, defesa: 0.25,
  },
  // "morador": só entra no sorteio do altar depois que essa pessoa volta para a Vila.
  transe: {
    nome: 'Transe', icone: 'icone_pactoTranse', cor: 0xffa8e8, morador: 'vesna',
    texto: 'O Despertar dura 6 s a mais', preco: 'A exaustão depois dele dura o dobro',
    despertar: 6, exaustao: 1,
  },
  promessa: {
    nome: 'Promessa', icone: 'icone_pactoPromessa', cor: 0x9af07a, morador: 'vesna',
    texto: 'Cada caçador que você derruba vale uma carta', preco: 'A cada 2 min, um elite caçador vem atrás de você',
    cacador: { ritmo: 120, juntos: 2, pressa: 1.15, vida: 1.5, dano: 1.3 }, // guardado à parte: um número solto aqui vira bônus de quem aceitou
  },
};
