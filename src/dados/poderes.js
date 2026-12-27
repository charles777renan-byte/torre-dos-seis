// Cada item de "niveis" descreve o poder inteiro naquele nível.
// "rotulos" diz como cada número aparece nas cartas ao comparar níveis.
/** Abaixo desta parte da vida, as magias de Sangue saem de graça. */
export const PISO_DO_SANGUE = 0.25;

export const PODERES = {
  fogo: {
    nome: 'Dança das Brasas', elemento: 'Fogo', cor: 0xff9a3c, icone: 'icone_fogo', classe: 'DancaDasBrasas',
    resumo: 'Três golpes em sequência. Acertar todos aumenta o dano.',
    rotulos: { dano: ['Dano'], recarga: ['Ritmo', ' s'], alcance: ['Alcance', ' px'], raio: ['Explosão', ' px'] },
    // dano: arco, giro, onda
    niveis: [
      { dano: [10, 8, 16], recarga: 1.8, alcance: 60, raio: 28 },
      { dano: [13, 10, 21], recarga: 1.8, alcance: 60, raio: 28 },
      { dano: [13, 10, 21], recarga: 1.8, alcance: 72, raio: 34 },
      { dano: [17, 13, 28], recarga: 1.8, alcance: 72, raio: 34 },
      { dano: [20, 16, 34], recarga: 1.4, alcance: 80, raio: 40 },
    ],
    distanciaOnda: 140, folegoMaximo: 5, bonusFolego: 0.1, tempoFolego: 3,
  },
  gelo: {
    nome: 'Lâmina Contida', elemento: 'Gelo', cor: 0x8fd8ff, icone: 'icone_gelo', classe: 'LaminaContida',
    resumo: 'Cada acerto racha o selo. Ao romper, congela tudo em volta.',
    rotulos: { dano: ['Dano'], recarga: ['Ritmo', ' s'], selo: ['Selo', ' acertos'], raio: ['Gelo', ' px'], duracao: ['Congela', ' s'] },
    // dano: corte, estilhaço
    niveis: [
      { dano: [10, 16], recarga: 0.85, alcance: 64, selo: 26, raio: 80, duracao: 1.6 },
      { dano: [13, 20], recarga: 0.85, alcance: 64, selo: 26, raio: 80, duracao: 1.6 },
      { dano: [13, 20], recarga: 0.85, alcance: 70, selo: 21, raio: 100, duracao: 2 },
      { dano: [17, 26], recarga: 0.85, alcance: 70, selo: 21, raio: 100, duracao: 2 },
      { dano: [20, 30], recarga: 0.65, alcance: 76, selo: 16, raio: 120, duracao: 2.4 },
    ],
    raioEstilhaco: 34, rachaduraNoChefe: 4, estouroNoChefe: 5,
  },
  raio: {
    nome: 'Passo Relâmpago', elemento: 'Raio', cor: 0xffe14a, icone: 'icone_raio', classe: 'PassoRelampago',
    resumo: 'Uma imagem elétrica salta entre inimigos, paralisa e solta faíscas.',
    rotulos: { dano: ['Dano'], recarga: ['Ritmo', ' s'], alvos: ['Alvos'], trava: ['Paralisa', ' s'] },
    niveis: [
      { dano: 11, recarga: 1.5, alvos: 5, trava: 0.4 },
      { dano: 14, recarga: 1.5, alvos: 5, trava: 0.4 },
      { dano: 14, recarga: 1.5, alvos: 7, trava: 0.55 },
      { dano: 18, recarga: 1.5, alvos: 7, trava: 0.55 },
      { dano: 21, recarga: 1.2, alvos: 10, trava: 0.7 },
    ],
    // Cada salto solta faíscas em quem está colado no alvo.
    alcance: 170, salto: 95, faisca: 30, forcaDaFaisca: 0.5, velocidadePorSalto: 0.02, tempoVelocidade: 2, velocidadeMaxima: 0.2,
  },
  vento: {
    nome: 'Sopro Gêmeo', elemento: 'Vento', cor: 0x6ff0c0, icone: 'icone_vento', classe: 'EspiralGemea',
    resumo: 'Clones levam esferas que prendem, trituram e estouram o alvo.',
    rotulos: { dano: ['Giro'], estouro: ['Estouro'], recarga: ['Ritmo', ' s'], clones: ['Clones'] },
    niveis: [
      { dano: 5, estouro: 16, recarga: 1.6, clones: 1 },
      { dano: 6, estouro: 21, recarga: 1.6, clones: 1 },
      { dano: 6, estouro: 21, recarga: 1.6, clones: 2 },
      { dano: 8, estouro: 27, recarga: 1.6, clones: 2 },
      { dano: 9, estouro: 32, recarga: 1.3, clones: 3 },
    ],
    alcance: 190, preparo: 0.35, raioGiro: 18, raioEstouro: 36,
  },
  sombra: {
    nome: 'Séquito', elemento: 'Sombra', cor: 0xb070ff, icone: 'icone_sombra', classe: 'Sequito',
    resumo: 'Uma adaga fere, e os inimigos abatidos se erguem do seu lado.',
    rotulos: { dano: ['Dano'], recarga: ['Ritmo', ' s'], abates: ['Ergue a cada', ' abates'], soldados: ['Soldados'], duracao: ['Duram', ' s'] },
    // dano: adaga, soldado
    niveis: [
      { dano: [11, 8], recarga: 0.9, abates: 10, soldados: 2, duracao: 18 },
      { dano: [14, 11], recarga: 0.9, abates: 10, soldados: 2, duracao: 18 },
      { dano: [14, 11], recarga: 0.9, abates: 8, soldados: 4, duracao: 22 },
      { dano: [18, 14], recarga: 0.9, abates: 8, soldados: 4, duracao: 22 },
      { dano: [21, 17], recarga: 0.7, abates: 6, soldados: 6, duracao: 26 },
    ],
    alcance: 130, ritmoSoldado: 1, velocidadeSoldado: 105, forcaDoCapitao: 3,
  },
  luz: {
    nome: 'Aurora Crescente', elemento: 'Luz', cor: 0xfff0b0, icone: 'icone_luz', classe: 'OndaConcentrada',
    resumo: 'Feixe que atravessa tudo. Sem você se mover, carrega duas vezes mais rápido.',
    rotulos: { dano: ['Dano por pulso'], recarga: ['Carga', ' s'], largura: ['Largura', ' px'] },
    niveis: [
      { dano: 9, recarga: 1.6, largura: 16 },
      { dano: 11, recarga: 1.6, largura: 16 },
      { dano: 11, recarga: 1.6, largura: 21 },
      { dano: 14, recarga: 1.6, largura: 21 },
      { dano: 16, recarga: 1.3, largura: 26 },
    ],
    alcance: 260, pulsos: 5, duracao: 0.7, raioRecuo: 42,
  },
  terra: {
    noChefe: 2.2, nome: 'Guarda de Pedra', elemento: 'Terra', cor: 0xb4c85a, icone: 'icone_terra', classe: 'GuardaDePedra',
    resumo: 'Rochas giram e seguram golpes. A que se quebra vira espinhos; com todas inteiras, uma rola na horda.',
    rotulos: { dano: ['Dano'], recarga: ['Nova rocha', ' s'], blocos: ['Rochas'], aguenta: ['Segura', ' de dano'] },
    // dano: toque, espinhos, rocha rolando
    niveis: [
      { dano: [9, 22, 27], recarga: 3.6, blocos: 2, aguenta: 14 },
      { dano: [11, 28, 34], recarga: 3.6, blocos: 2, aguenta: 18 },
      { dano: [11, 28, 34], recarga: 3, blocos: 3, aguenta: 22 },
      { dano: [14, 37, 45], recarga: 3, blocos: 3, aguenta: 26 },
      { dano: [17, 44, 54], recarga: 2.4, blocos: 4, aguenta: 32 },
    ],
    orbita: 36, giro: 2.7, raioToque: 10, imunidade: 0.45, raioEspinhos: 54, raioRocha: 17, velocidadeRocha: 215, vidaRocha: 1.4, alcance: 220,
  },
  agua: {
    noChefe: 3.4, nome: 'Maré Viva', elemento: 'Água', cor: 0x5a94ff, icone: 'icone_agua', classe: 'MareViva',
    resumo: 'A onda empurra a horda e volta trazendo todos juntos. Quem é pego nas duas fica encharcado.',
    rotulos: { dano: ['Dano'], recarga: ['Ritmo', ' s'], largura: ['Largura', ' px'], molha: ['Encharcado leva', '% a mais'] },
    niveis: [
      { dano: 11, recarga: 2.6, largura: 90, molha: 20 },
      { dano: 14, recarga: 2.6, largura: 90, molha: 20 },
      { dano: 14, recarga: 2.4, largura: 115, molha: 25 },
      { dano: 18, recarga: 2.4, largura: 115, molha: 25 },
      { dano: 22, recarga: 2, largura: 140, molha: 30 },
    ],
    alcance: 125, inicio: 16, ida: 0.5, volta: 0.55, espessura: 14, tempoMolhado: 3,
  },
  sangue: {
    noChefe: 2.2, nome: 'Lança Carmesim', elemento: 'Sangue', cor: 0xe0607c, icone: 'icone_sangue', classe: 'LancaCarmesim',
    resumo: 'Cada disparo custa 1 de vida e atravessa tudo. Quanto menos vida, mais forte. Os mortos deixam gotas que curam.',
    rotulos: { dano: ['Dano por estaca'], recarga: ['Ritmo', ' s'], estacas: ['Estacas'], cura: ['Gota cura'] },
    niveis: [
      { dano: 14, recarga: 1.1, estacas: 1, cura: 1 },
      { dano: 18, recarga: 1.1, estacas: 1, cura: 1 },
      { dano: 18, recarga: 1, estacas: 2, cura: 1 },
      { dano: 22, recarga: 1, estacas: 2, cura: 2 },
      { dano: 26, recarga: 0.8, estacas: 3, cura: 2 },
    ],
    // "furia" é quanto o dano cresce com a vida em um quarto ou menos.
    custo: 1, furia: 1, alcance: 215, velocidade: 380, raio: 7, leque: 0.2, vidaDaGota: 9, entreGotas: 0.9, ima: 1.2,
  },
  tempo: {
    noChefe: 4, nome: 'Relógio Partido', elemento: 'Tempo', cor: 0xc4d0e8, icone: 'icone_tempo', classe: 'RelogioPartido',
    resumo: 'Um relógio gira em volta de você. A cada volta, ele repete parte do dano que os outros poderes fizeram ali dentro.',
    rotulos: { dano: ['Ponteiro'], repete: ['Repete', '% do dano'], volta: ['Volta', ' s'], raio: ['Relógio', ' px'] },
    niveis: [
      { dano: 13, repete: 25, volta: 3.6, raio: 90 },
      { dano: 17, repete: 28, volta: 3.6, raio: 90 },
      { dano: 17, repete: 32, volta: 3.2, raio: 104 },
      { dano: 21, repete: 36, volta: 3.2, raio: 104 },
      { dano: 24, repete: 40, volta: 2.8, raio: 118 },
    ],
  },
};

export const ELEMENTOS = Object.keys(PODERES);
