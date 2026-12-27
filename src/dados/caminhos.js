// Caminhos: no nível 3, cada magia vira uma de duas versões, até o fim da partida.
// vezes, soma e troca: mudam os números de cada nível; numa lista, um valor para cada item. O resto é lido pela classe da magia.
// rotulos: nomes que mudam nas cartas; null esconde um número que o caminho deixou sem uso.
// danos: quais partes da lista de dano o caminho ainda usa. resumo: o que muda, para a escolha. texto: a magia inteira como ela fica, no lugar do resumo dela.
export const NIVEL_DO_CAMINHO = 3;

export const CAMINHOS = {
  fogo: {
    rastro: {
      nome: 'Rastro', icone: 'icone_rastro', cor: 0xff7a2c,
      resumo: 'A onda deixa o chão em chamas por onde passa, durante 2 segundos.', texto: 'Três golpes em sequência; a onda do terceiro deixa o chão em chamas. Acertar todos aumenta o dano.',
      brasa: { passo: 26, raio: 17, tempo: 2, parte: 0.12 },
    },
    folego: {
      nome: 'Fôlego Fundo', icone: 'icone_folego', cor: 0xffd35c,
      resumo: 'O fôlego vai até 8 em vez de 5, e dura 5 segundos sem acertar.', texto: 'Três golpes em sequência. Acertar todos aumenta o dano, até 8 vezes seguidas.',
      folegoMaximo: 8, tempoFolego: 5,
    },
  },
  gelo: {
    geada: {
      nome: 'Geada Larga', icone: 'icone_geadaLarga', cor: 0xdff8ff, vezes: { raio: 1.4, duracao: 0.8, dano: [1, 1.4] },
      resumo: 'Quando o selo rompe, o gelo alcança 40% mais longe e fere mais, mas derrete antes.', texto: 'Cada acerto racha o selo. Ao romper, congela uma área grande, por menos tempo.',
    },
    fio: {
      nome: 'Fio Nu', icone: 'icone_fio', cor: 0x8fd8ff,
      resumo: 'O selo não congela mais: ele solta a lâmina, que corta três vezes mais rápido por 4 segundos.', texto: 'Cada acerto racha o selo. Ao romper, a lâmina corta três vezes mais rápido por 4 segundos, sem congelar.',
      danos: [0], vezes: { dano: [1.15, 1] }, rotulos: { raio: null, duracao: null },
      tempo: 4, pressa: 3,
    },
  },
  raio: {
    corrente: {
      nome: 'Corrente', icone: 'icone_corrente', cor: 0x9fdcff,
      resumo: 'No fim, a imagem volta pelo mesmo caminho e acerta de novo quem ficou para trás, com metade do dano.', texto: 'Uma imagem elétrica salta entre inimigos, paralisa, solta faíscas e volta, acertando de novo quem ficou para trás.',
      volta: 0.5,
    },
    descarga: {
      nome: 'Descarga', icone: 'icone_descarga', cor: 0xffe14a, vezes: { alvos: 0.5, dano: 2.5 },
      resumo: 'Metade dos alvos, com 2,5 vezes o dano em cada um.', texto: 'Uma imagem elétrica salta entre poucos inimigos, com golpes pesados que paralisam e soltam faíscas.',
    },
  },
  vento: {
    redemoinho: {
      nome: 'Redemoinho', icone: 'icone_redemoinho', cor: 0x6ff0c0,
      resumo: 'Enquanto gira, a esfera puxa para dentro quem está por perto.', texto: 'Clones levam esferas que prendem o alvo, puxam quem está perto, trituram e estouram.',
      puxa: 74, forca: 120,
    },
    rajada: {
      nome: 'Rajada', icone: 'icone_rajada', cor: 0xc8ffe8, vezes: { dano: 5 }, rotulos: { dano: ['Travessia'] },
      resumo: 'A esfera não para em um alvo: atravessa a horda em linha reta e estoura no fim.', texto: 'Clones lançam esferas que atravessam a horda em linha reta e estouram no fim.',
      alcance: 210, velocidade: 290,
    },
  },
  sombra: {
    multidao: {
      nome: 'Multidão', icone: 'icone_multidao', cor: 0xb070ff, soma: { soldados: 3 }, vezes: { dano: [1, 0.7], abates: 0.5 },
      resumo: 'Mais 3 soldados, que se erguem na metade dos abates, com 30% menos força.', texto: 'Uma adaga fere, e muitos inimigos abatidos se erguem do seu lado, cada um mais fraco.',
    },
    campeao: {
      nome: 'Campeão', icone: 'icone_campeao', cor: 0xe0b0ff, troca: { soldados: 1 }, vezes: { dano: [1, 1.6] }, rotulos: { soldados: null, abates: ['Cresce a cada', ' abates'], duracao: ['Dura', ' s'] },
      resumo: 'Um único soldado gigante, que fere também quem está junto do alvo e cresce a cada inimigo que se ergueria.', texto: 'Uma adaga fere, e um só soldado gigante luta do seu lado. Ele atrai a horda e cresce com os abates.',
      porte: 8, cresce: 0.15, raio: 24, juntos: 3, parte: 0.4, tamanho: 1.5, estica: 0.12, provoca: 120,
    },
  },
  luz: {
    prece: {
      nome: 'Prece', icone: 'icone_prece', cor: 0xfff6c8,
      resumo: 'Um disparo carregado sem você se mover cura 1 de vida.', texto: 'Feixe que atravessa tudo. Sem você se mover, carrega duas vezes mais rápido e cura 1 de vida.',
      cura: 1, parte: 0.6,
    },
    alvorada: {
      nome: 'Alvorada', icone: 'icone_alvorada', cor: 0xffd35c,
      resumo: 'O feixe varre um quarto de volta, em vez de ficar num lugar só.', texto: 'Feixe que varre um quarto de volta e atravessa tudo. Sem você se mover, carrega duas vezes mais rápido.',
      giro: Math.PI / 2, pulsos: 8, duracao: 0.9,
    },
  },
  terra: {
    bastiao: {
      nome: 'Bastião', icone: 'icone_bastiao', cor: 0x9d9ac8, danos: [0, 1], soma: { blocos: 2 }, vezes: { dano: [1.4, 1, 1] },
      resumo: 'Mais 2 rochas, mais pesadas, que não rolam na horda: ficam girando até segurar um golpe.', texto: 'Rochas giram e seguram golpes, sem nunca rolar na horda. A que se quebra vira espinhos.',
    },
    avalanche: {
      nome: 'Avalanche', icone: 'icone_avalanche', cor: 0xb4c85a, danos: [0, 2], vezes: { recarga: 0.8 }, rotulos: { aguenta: null },
      resumo: 'As rochas não seguram golpes. Nascem mais rápido e, completas, rolam todas juntas na horda.', texto: 'Rochas giram e ferem quem encosta, mas não seguram golpes. Completas, rolam todas juntas na horda.',
      leque: 0.34,
    },
  },
  agua: {
    ressaca: {
      nome: 'Ressaca', icone: 'icone_ressaca', cor: 0x5a94ff,
      resumo: 'Na volta, a onda puxa o dobro e fere 50% mais.', texto: 'A onda empurra a horda e volta com força, trazendo todos juntos. Quem é pego nas duas fica encharcado.',
      puxa: 2, volta: 1.5,
    },
    nascente: {
      nome: 'Nascente', icone: 'icone_nascente', cor: 0x9fdcff, vezes: { largura: 0.74, dano: 0.72 }, rotulos: { largura: ['Alcance', ' px'] },
      resumo: 'A onda nasce em você e sai para todos os lados, um pouco mais curta e mais fraca.', texto: 'A onda sai de você para todos os lados e volta. Quem é pego nas duas fica encharcado.',
      roda: true,
    },
  },
  sangue: {
    banquete: {
      nome: 'Banquete', icone: 'icone_banquete', cor: 0xff6a8c, vezes: { cura: 2 },
      resumo: 'As gotas curam o dobro. O dano fica sempre em +50%, com muita ou com pouca vida.', texto: 'Cada disparo custa 1 de vida, atravessa tudo e causa 50% a mais de dano. Os mortos deixam gotas que curam o dobro.',
      furiaFixa: 0.5,
    },
    voto: {
      nome: 'Voto de Sangue', icone: 'icone_votoDeSangue', cor: 0xc8323c, soma: { estacas: 2 }, vezes: { dano: 0.6 },
      resumo: 'Cada disparo solta 2 estacas a mais e custa 3 de vida em vez de 1. Cada estaca é 40% mais fraca.', texto: 'Cada disparo custa 3 de vida e atravessa tudo. Quanto menos vida, mais forte. Os mortos deixam gotas que curam.',
      custo: 3,
    },
  },
  tempo: {
    meiaNoite: {
      nome: 'Meia-Noite', icone: 'icone_meiaNoite', cor: 0x8a9cd8, vezes: { volta: 2 }, troca: { repete: 90 },
      resumo: 'A volta demora o dobro, mas repete 90% do dano.', texto: 'Um relógio lento gira em volta de você. A cada volta, ele repete quase todo o dano que os outros poderes fizeram ali dentro.',
    },
    pressa: {
      nome: 'Pressa Antiga', icone: 'icone_pressaAntiga', cor: 0xc4d0e8,
      resumo: 'Cada volta com alguém dentro acelera todos os seus poderes em 3%, até 15%.', texto: 'Um relógio gira em volta de você e repete parte do dano dos outros poderes. Cada volta acelera todos eles, até 15%.',
      passo: 0.03, maximo: 5, dura: 8,
    },
  },
};
