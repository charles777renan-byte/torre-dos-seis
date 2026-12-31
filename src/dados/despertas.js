// As formas despertas das fusões. Uma fusão no nível máximo ganha uma prova; quem cumpre acorda a forma até o fim da subida.
// prova.meta com "melhor" vale num momento só (o recorde); sem ele, soma ao longo da subida.
// forca e noChefe pesam os golpes da forma, por cima dos números do nível 3 da fusão. O resto é de cada uma.
/** O instante em que a forma acorda: cura uma parte da vida e joga a horda para longe. */
export const AO_DESPERTAR = { cura: 0.3, raio: 170, empurrao: 320, tonto: 1.5 };

export const DESPERTAS = {
  tornado: {
    nome: 'Coração do Incêndio', cor: 0x7ac8ff,
    prova: { texto: 'Mantenha um tornado no tamanho máximo por 12 s, somando tudo.', curto: 'no tamanho máximo', meta: 12, sufixo: ' s' },
    resumo: 'Os tornados viram um só, azul de tão quente. Ele leva quem pega no giro e cospe todos em chamas a cada 3 s.',
    forca: 2.3, noChefe: 1, raio: 1.5, velocidade: 95, giro: 3.6, cospe: 3, jato: 3.5, arremesso: 300, longe: 84,
  },
  choque: {
    nome: 'Solstício', cor: 0xffe0b0,
    prova: { texto: 'Estoure 3 congelados com um só giro de fogo.', curto: 'num só giro', meta: 3, melhor: true },
    resumo: 'Gelo e fogo batem juntos, um de cada lado, e trocam de lado a cada golpe. O vapor fica no ar e cozinha quem passa.',
    forca: 4.6, noChefe: 0.3, recarga: 1.15, nuvens: 7, raioNuvem: 42, duraNuvem: 2.4, ritmoNuvem: 0.4, parteNuvem: 0.35,
  },
  enguias: {
    nome: 'Leviatã', cor: 0x6ad0ff,
    prova: { texto: 'Mantenha 8 filhotes de enguia vivos por 20 s, somando tudo.', curto: 'com 8 filhotes', meta: 20, sufixo: ' s' },
    resumo: 'As enguias se juntam numa serpente enorme. O corpo inteiro fere, e cada mordida solta raios em quem está encharcado.',
    forca: 5.8, noChefe: 1, velocidade: 230, curva: 6, mordida: 22, corpo: 52, meia: 18, intervalo: 0.38, arcos: 4, alcanceDoArco: 110, parteDoArco: 0.6,
  },
  sentenca: {
    nome: 'Juízo Final', cor: 0xfff4b0,
    prova: { texto: 'Derrube 2 elites com os pilares.', curto: 'elites', meta: 2 },
    resumo: 'Um pilar enorme desce e caminha do mais forte ao próximo. No fim, explode em cruz. Se você não se move quando ele desce, vêm dois.',
    forca: 7, noChefe: 0.42, dura: 3.4, recarga: 0.6, velocidade: 270, ritmo: 0.2, parte: 0.42, raio: 1.05, fim: 2.2, raioDoFim: 104, visita: 0.35,
  },
  vazio: {
    nome: 'Horizonte Final', cor: 0xb890ff,
    prova: { texto: 'Feche um buraco com 20 mortos dentro dele.', curto: 'mortos num só', meta: 20, melhor: true },
    resumo: 'O buraco não fecha mais: anda atrás da horda e engole de vez quem está quase sem vida. A cada 25 mortos, implode e renasce.',
    forca: 1.35, noChefe: 1, velocidade: 60, engole: 0.25, mortos: 25, maximo: 6, renasce: 0.9, longe: 78,
  },
  tumular: {
    nome: 'Rei dos Túmulos', cor: 0x9af0c0,
    prova: { texto: 'Junte 450 abates com o mesmo golem de pé.', curto: 'com o mesmo golem', meta: 450, melhor: true },
    resumo: 'O golem ganha coroa. Cada soco levanta uma fila de lápides, e quando ele cai se ergue logo, com metade do tamanho que tinha.',
    forca: 1.95, noChefe: 0.22, lapides: 7, passo: 25, entre: 0.06, raioLapide: 24, parte: 0.9, volta: 0.8, guarda: 0.5,
  },
  instante: {
    nome: 'Hora Partida', cor: 0xd8f0ff,
    prova: { texto: 'Prenda 20 inimigos de uma vez no círculo.', curto: 'presos juntos', meta: 20, melhor: true },
    resumo: 'Quando o tempo volta, o círculo se parte: três menores abrem no meio da horda, e cada um solta o seu golpe.',
    forca: 2.1, noChefe: 0.75, partes: 3, menor: 0.74, dura: 0.9, parte: 0.45, alcance: 190, espaco: 60,
  },
  martirio: {
    nome: 'Cem Velas', cor: 0xffe0a0,
    prova: { texto: 'Perca e recupere, somando, 200 de vida. A cura que sobra também conta.', curto: 'de vida', meta: 200 },
    resumo: 'As lanças ficam fincadas onde caem e queimam quem passa. Com 12 de pé, todas voltam para você, cortando a horda.',
    forca: 1.5, noChefe: 0.55, velas: 12, dura: 9, raioVela: 30, ritmoVela: 0.5, parteVela: 0.22, volta: 520, parteVolta: 0.8,
  },
  trono: {
    nome: 'Jardim do Rei', cor: 0xe0b060,
    prova: { texto: 'Derrube 24 inimigos com os espinhos sem sair do lugar.', curto: 'sem sair do lugar', meta: 24, melhor: true },
    resumo: 'Quando você se levanta, os espinhos ficam: viram um jardim que luta sozinho por 9 s. Cabem dois jardins, além do trono.',
    forca: 2.6, noChefe: 0.45, jardins: 2, dura: 9, minimo: 1, parte: 0.8, cresce: 0.6, assento: 1.6,
  },
  rio: {
    nome: 'Dois Rios', cor: 0xf0d890,
    prova: { texto: 'Faça o rio levar 60 inimigos por um quarto de volta.', curto: 'levados', meta: 60 },
    resumo: 'Um segundo rio, dourado, corre ao contrário por fora. A cada 5 s os dois transbordam e jogam longe quem carregavam.',
    forca: 1.55, noChefe: 0.9, fora: 42, parte: 0.9, transborda: 5, jato: 3, porVolta: 0.8, arremesso: 260,
  },

  // Parte 2
  magma: {
    nome: 'Caldeira Viva', cor: 0xffb02e,
    prova: { texto: 'Derrube 14 inimigos perto de um só vulcão.', curto: 'num só vulcão', meta: 14, melhor: true },
    resumo: 'O vulcão não apaga mais. Cinco rios de lava correm dele atrás da horda, e a cada 14 mortos por perto ele explode.',
    forca: 3, noChefe: 1.2, rios: 5, duraRio: 2.6, comprimento: 135, corre: 190, meia: 11, ritmo: 0.35, parte: 0.5, segue: 170, mortos: 14, raio: 110, explode: 2.6,
  },
  bosque: {
    nome: 'Mãe da Mata', cor: 0xb8e070,
    prova: { texto: 'Mantenha 12 vinhas de pé por 60 s, somando tudo.', curto: 'com 12 vinhas', meta: 60, sufixo: ' s' },
    resumo: 'As vinhas viram uma árvore com boca. As raízes buscam os mais fortes e os arrastam até ela. Farta, ela atira frutos.',
    forca: 1.5, noChefe: 0.45, raizes: 8, alcance: 125, longe: 84, fica: 2.6, ritmo: 0.7, puxao: 150, boca: 44, mordida: 1.5, mastiga: 0.45, farta: 12, frutos: 6, raioFruto: 38, parteFruto: 1.6,
  },
  marCongelado: {
    nome: 'Inverno Inteiro', cor: 0xdff8ff,
    prova: { texto: 'Quebre o gelo 25 vezes encostando numa ponta.', curto: 'toques', meta: 25 },
    resumo: 'O gelo corre para seis lados e vira um floco do tamanho da tela. Encoste numa ponta: ele se quebra de fora para dentro.',
    forca: 1.7, noChefe: 0.55, bracos: 6, placas: 5, comeco: 40, passo: 27, largura: 0.55, recarga: 1.1, espera: 1.2, raio: 80, fim: 1.6,
  },
  cerca: {
    nome: 'Teia Polar', cor: 0x9fe0ff,
    prova: { texto: 'Prenda 16 inimigos com uma só cerca.', curto: 'numa só cerca', meta: 16, melhor: true },
    resumo: 'As lâminas ficam no chão e se ligam umas às outras. Com dez de pé, a teia inteira descarrega de uma vez.',
    forca: 1.35, noChefe: 1, nos: 10, ritmo: 0.5, liga: 130, solta: 230, carga: 0.8, imunidade: 0.8, folga: 22, descarga: 2.4,
  },
  adiado: {
    nome: 'Último Trovão', cor: 0xffe88a,
    prova: { texto: 'Derrube 12 inimigos com uma só leva de raios.', curto: 'numa só leva', meta: 12, melhor: true },
    resumo: 'Um orbe guarda parte de todo dano da luta. A cada 3 s ele cai no mais forte e se ramifica por até 14 inimigos.',
    forca: 5.6, noChefe: 0.17, carga: 3, avisa: 0.6, guarda: 0.45, principal: 3, galhos: 14, pulo: 95, alcance: 170, raio: 56,
  },
  exercito: {
    nome: 'Carga dos Séculos', cor: 0xc8c0ff,
    prova: { texto: 'Erga 24 mortos de uma vez.', curto: 'de uma vez', meta: 24, melhor: true },
    resumo: 'Os mortos voltam a cavalo: a cada 3,5 s, duas fileiras saem de você para lados opostos. Mais mortos, fileiras mais largas.',
    forca: 4, noChefe: 5, cada: 3.5, minimo: 4, maximo: 8, porMortes: 4, velocidade: 340, dura: 0.85, raio: 20, vao: 32, parte: 1, arremesso: 200,
  },
  eclipse: {
    nome: 'Eclipse Total', cor: 0xffd890,
    prova: { texto: 'Acerte 13 inimigos com um só clarão.', curto: 'num só clarão', meta: 13, melhor: true },
    resumo: 'O sol e a lua se separam: ela arrasta a horda, ele queima. Quando um cobre o outro, um clarão enorme varre tudo.',
    forca: 1.9, noChefe: 0.6, longe: 92, ciclo: 2.6, giro: 1.5, abre: 0.85, raioSol: 36, sol: 1.6, clarao: 1.15,
  },
  revoada: {
    nome: 'Ave da Alvorada', cor: 0xfff0b0,
    prova: { texto: 'Faça as aves trazerem 600 de vida, mesmo com a sua cheia.', curto: 'de vida', meta: 600 },
    resumo: 'As aves viram uma só, enorme. Ela cruza a horda de ponta a ponta, deixa cair penas acesas e cura mais rápido.',
    forca: 1.75, noChefe: 2.3, velocidade: 300, curva: 5, asa: 40, garra: 2.6, intervalo: 0.45, cadaPena: 0.11, pena: 0.9, raioPena: 26, curaPorSegundo: 4,
  },
  foices: {
    nome: 'Luas Ceifadoras', cor: 0xff8a70,
    prova: { texto: 'Pegue 400 foices na volta.', curto: 'foices', meta: 400 },
    resumo: 'Três luas de lâmina rondam você, abrindo e fechando, e crescem a cada corte. A cada 15 mortes, ceifam a tela.',
    forca: 1.3, noChefe: 2.8, luas: 3, giro: 3.6, dentro: 42, fora: 100, longe: 180, respira: 1.4, raio: 24, maximo: 1.7, esfria: 5, intervalo: 0.35, mortos: 15, duraCeifa: 1.1, ceifa: 2,
  },
  furia: {
    nome: 'Inferno Rubro', cor: 0xff7a40,
    prova: { texto: 'Deixe 30 inimigos em chamas, somando tudo.', curto: 'em chamas', meta: 30 },
    resumo: 'Cada labareda solta duas ondas, e até cinco com pouca vida. Quem cai em chamas explode e passa o fogo adiante.',
    forca: 1.4, noChefe: 1, ondas: 2, aMais: 3, entre: 0.16, parte: 0.75, raioEstouro: 36, parteEstouro: 0.8, estouros: 3,
  },

  // Parte 3
  farol: {
    nome: 'Costa em Chamas', cor: 0xffc850,
    prova: { texto: 'Gire os feixes na velocidade máxima por 8 s, somando tudo.', curto: 'no giro máximo', meta: 8, sufixo: ' s' },
    resumo: 'Três faróis de pedra se erguem em volta de você e varrem o chão. A cada 5 s os três miram no mais forte, e ele explode.',
    forca: 2, noChefe: 0.72, giro: 2.3, giroParada: 5, alcance: 165, largura: 26, intervalo: 0.24, longe: 112, solta: 230, cada: 5, mira: 1.1, raio: 78, fim: 4,
  },
  geiser: {
    nome: 'Fenda Fervente', cor: 0x9af4e8,
    prova: { texto: 'Tenha 10 inimigos no ar ao mesmo tempo.', curto: 'no ar', meta: 10, melhor: true },
    resumo: 'O chão racha para dois lados. Cada jato joga a horda para o jato seguinte, e no último todos desabam juntos.',
    forca: 2.7, noChefe: 0.3, recarga: 2.3, aviso: 0.35, jatos: 6, comeco: 46, passo: 44, pulo: 0.34, raio: 40, carrega: 26, parteDoAr: 0.7, raioFim: 78, fim: 1.6, porCaido: 0.05,
  },
  glaciar: {
    nome: 'Garganta Branca', cor: 0xe4f8ff,
    prova: { texto: 'Esmague 8 inimigos com um só cerco.', curto: 'num só cerco', meta: 8, melhor: true },
    resumo: 'Dois paredões de gelo correm um contra o outro com a horda no meio. Fechados, viram uma serra que depois estoura.',
    forca: 1.6, noChefe: 0.36, alcance: 200, blocos: 6, vao: 36, abre: 140, fim: 12, fecha: 0.85, fica: 0.6, recarga: 0.45, raioFim: 46, estouro: 0.6,
  },
  guarda: {
    nome: 'Nau dos Afogados', cor: 0xa8c4ff,
    prova: { texto: 'Congele 120 inimigos com a queda dos guardas.', curto: 'congelados', meta: 120 },
    resumo: 'Os guardas embarcam num navio de gelo que navega por cima da horda. Todos correm atrás dele, e os canhões respondem.',
    forca: 1.6, noChefe: 0.44, provoca: 170, velocidade: 125, curva: 3, casco: 40, intervalo: 0.5, prende: 0.4, proa: 0.8, cada: 1.1, canhoes: 3, alcance: 170, raio: 42, perde: 330,
  },
  ferro: {
    nome: 'Estrela de Ferro', cor: 0xe0e4f4,
    prova: { texto: 'Acerte 8 inimigos com uma só batida.', curto: 'numa só batida', meta: 8, melhor: true },
    resumo: 'Uma esfera de ímã rola pela horda e gruda quem encosta. Cheia, ela inverte os polos e atira todos para os lados.',
    forca: 1.8, noChefe: 1.5, raio: 27, porPreso: 0.8, lota: 24, segura: 3.2, velocidade: 120, puxaAte: 1.9, puxao: 90, ritmo: 0.4, aperta: 0.4, raioFim: 90, fim: 2.2, arremesso: 135, bala: 1.1, descanso: 0.7,
  },
  batimento: {
    nome: 'Linha da Vida', cor: 0xff6a5a,
    prova: { texto: 'Dê 12 batidas sem estar com a vida cheia.', curto: 'batidas', meta: 12 },
    resumo: 'Cada batida vira um traço de raio que cruza a tela e salta em quem está no caminho. Com pouca vida, são dois traços.',
    forca: 1.5, noChefe: 0.75, alcance: 235, longe: 330, corre: 0.34, alvos: 14, vao: 13, faisca: 30, parte: 0.5, segunda: 0.35,
  },
  moncao: {
    nome: 'Céu Fechado', cor: 0x9ab8f0,
    prova: { texto: 'Tenha 10 inimigos debaixo da nuvem de uma vez.', curto: 'debaixo dela', meta: 10, melhor: true },
    resumo: 'A nuvem vira três, cada uma atrás de um grupo. A cada 5 s elas se juntam, e desaba uma tromba de água.',
    forca: 1.6, noChefe: 0.58, tamanho: 0.9, gotas: 0.7, velocidade: 115, corre: 330, cada: 5, raioTromba: 84, tromba: 6, porMolhado: 0.04,
  },
  retrocesso: {
    nome: 'Eterno Retorno', cor: 0xb8f0e4,
    prova: { texto: 'Faça 20 inimigos desandarem de uma vez.', curto: 'de uma vez', meta: 20, melhor: true },
    resumo: 'Um círculo do tempo gira à sua volta. Quem entra nele volta por onde veio, e o vulto que fica no lugar estoura.',
    forca: 1.4, noChefe: 0.68, raio: 84, porSegundo: 14, outraVez: 1.8, parte: 1, doChefe: 1.2, pavio: 0.45, raioEco: 38, eco: 0.4,
  },
  bando: {
    nome: 'Noite sem Fim', cor: 0xd84a4a,
    prova: { texto: 'Mantenha 6 filhotes voando por 45 s, somando tudo.', curto: 'com 6 filhotes', meta: 45, sufixo: ' s' },
    resumo: 'Quem morre mordido vira morcego do seu bando. Com 26, todos mergulham juntos no maior grupo e voltam com vida.',
    forca: 1.1, noChefe: 1.6, lota: 26, velocidade: 205, sozinho: 0.9, dura: 1.5, raio: 74, ritmo: 0.25, mergulho: 1.4, traz: 6,
  },
  meioDia: {
    nome: 'Relógio do Sol', cor: 0xffe07a,
    prova: { texto: 'Acerte 36 inimigos com um só meio-dia.', curto: 'num só meio-dia', meta: 36, melhor: true },
    resumo: 'Um relógio de sol se abre no chão. Cada batida queima uma hora inteira e prende a do outro lado. Às doze, queima tudo.',
    forca: 1.6, noChefe: 2.1, raio: 160, ritmo: 0.34, abre: 0.3, salta: 5, batida: 1.6, prende: 0.5, doze: 1.1, alem: 1.15, solta: 95,
  },

  // Parte 4
  dancaTrovao: {
    nome: 'Mil Cortes', cor: 0xffd070,
    prova: { texto: 'Solte 25 sequências com o fôlego cheio.', curto: 'com fôlego cheio', meta: 25 },
    resumo: 'Você risca o ar de inimigo em inimigo. Num piscar de olhos, todos os riscos cortam juntos. Onde se cruzam, dói mais.',
    forca: 1.8, noChefe: 2.9, riscos: 9, entre: 0.045, pausa: 0.26, some: 0.24, recarga: 1.15, longe: 205, passa: 46, largura: 22, cruzado: 0.45, maximo: 3,
  },
  pira: {
    nome: 'Caveira Errante', cor: 0xc890ff,
    prova: { texto: 'Tenha 18 inimigos com a chama acesa ao mesmo tempo.', curto: 'acesos juntos', meta: 18, melhor: true },
    resumo: 'Um crânio enorme caça a horda e sopra fogo roxo. A cada 18 mortos em chamas ele gargalha, e todos os acesos explodem.',
    forca: 1.3, noChefe: 0.74, velocidade: 125, perto: 62, sopro: 118, abre: 0.5, ritmo: 0.3, parteSopro: 0.9, almas: 18, doChefe: 1, raioEstouro: 40, estouro: 2.4,
  },
  coroa: {
    nome: 'Pião do Inverno', cor: 0xc8f8ff,
    prova: { texto: 'Acerte 14 inimigos com uma só explosão do selo.', curto: 'numa só explosão', meta: 14, melhor: true },
    resumo: 'As lâminas viram um pião de gelo que ricocheteia pela horda. Rachado de tanto bater, ele se parte em doze lanças.',
    forca: 2, noChefe: 0.3, velocidade: 330, raio: 34, intervalo: 0.3, passa: 34, longe: 175, lancas: 12, corre: 420, voo: 0.55, raioLanca: 15, lanca: 0.8, renasce: 0.45,
  },
  prisma: {
    nome: 'Casa dos Espelhos', cor: 0xe8f4ff,
    prova: { texto: 'Acerte 15 inimigos com um só pulso do prisma.', curto: 'num só pulso', meta: 15, melhor: true },
    resumo: 'Seis espelhos giram à sua volta, e o feixe salta de um a outro até fechar uma estrela. Fechada, seis raios saem dela.',
    forca: 2, noChefe: 0.58, raio: 112, salto: 0.09, ritmo: 0.22, brilha: 0.7, recarga: 0.95, giro: 0.45, largura: 20, fora: 150, fim: 2.2, dura: 0.3,
  },
  passoTrovao: {
    nome: 'Matilha do Trovão', cor: 0xd8ff8a,
    prova: { texto: 'Deixe 500 clones pelo caminho.', curto: 'clones', meta: 500 },
    resumo: 'Os clones viram três lobos de raio que atravessam a horda, mais rápidos se você corre. A cada 4 s uivam, e o céu responde.',
    forca: 1.7, noChefe: 0.72, lobos: 3, velocidade: 270, correndo: 1.35, passa: 44, raio: 25, intervalo: 0.32, longe: 180, cada: 4, uivo: 0.5, raios: 3, raioDoRaio: 34, ajuda: 0.1,
  },
  legiao: {
    nome: 'General sem Rosto', cor: 0xc8a0ff,
    prova: { texto: 'Acerte 16 inimigos com uma só troca de lugar.', curto: 'numa só troca', meta: 16, melhor: true },
    resumo: 'Os soldados viram um gigante que some e surge no meio da horda, girando a alabarda. O vulto dele repete o golpe onde estava.',
    forca: 2.2, noChefe: 0.26, recarga: 0.95, adianta: 0.02, minimo: 0.5, raio: 74, avisa: 0.16, vulto: 0.5, parteVulto: 0.6, caminho: 0.5, cada: 7, cerco: 6, longe: 88,
  },
  areia: {
    nome: 'Verme das Dunas', cor: 0xf0d090,
    prova: { texto: 'Mantenha a areia no tamanho máximo por 180 s, somando tudo.', curto: 'no máximo', meta: 180, sufixo: ' s' },
    resumo: 'Um verme enorme caça debaixo da areia, suga o maior grupo e sobe com a boca aberta. A cauda dele dá a volta em você, atordoa quem chega e apara um golpe a cada 18 s.',
    forca: 3.6, noChefe: 0.32, nada: 210, correndo: 120, avisa: 0.35, fica: 0.75, ritmo: 0.22, raio: 72, suga: 200, sobe: 2.2, mastiga: 0.7, descanso: 0.15, ajuda: 0.08, cauda: 76, rodeia: 1.6, chicote: 0.4, raspa: 0.15, refaz: 18,
  },
  obelisco: {
    nome: 'Queda dos Gigantes', cor: 0xffeca0,
    prova: { texto: 'Fique 120 s dentro do círculo, somando tudo.', curto: 'no círculo', meta: 120, sufixo: ' s' },
    resumo: 'Obeliscos gigantes tombam sobre a horda, e da ponta de cada um nasce o próximo. O círculo que protege anda com você.',
    forca: 2.6, noChefe: 0.27, recarga: 1.7, fila: 4, nasce: 0.2, tomba: 0.26, fica: 0.5, longo: 112, largura: 46, ponta: 46, parteDaPonta: 0.7, circulo: 0.6,
  },
  abismo: {
    nome: 'Kraken', cor: 0x9088f0,
    prova: { texto: 'Afunde de vez 100 inimigos.', curto: 'afundados', meta: 100 },
    resumo: 'Das poças sobe um kraken. Os oito braços batem no chão, um depois do outro, e afundam de vez quem está quase sem vida.',
    forca: 1.4, noChefe: 0.9, cada: 0.24, bate: 0.2, some: 0.26, longo: 132, largura: 30, puxao: 55, puxaAte: 140, mora: 4.5, mergulha: 0.4, cabeca: 40, fuga: 95,
  },
  arcoIris: {
    nome: 'Sete Céus', cor: 0xfff0c0,
    prova: { texto: 'Acerte 25 inimigos com um só arco.', curto: 'num só arco', meta: 25, melhor: true },
    resumo: 'Sete anéis se abrem em volta de você, cada cor com o seu efeito. Depois se fecham de uma vez e punem cada efeito.',
    forca: 3, noChefe: 0.77, faixa: 21, comeco: 20, abre: 0.08, dura: 1.7, ritmo: 0.4, fecha: 0.3, recarga: 0.5, curaMaxima: 6,
  },
  rosa: {
    nome: 'Valsa de Rubi', cor: 0xff7a70,
    prova: { texto: 'Faça 120 rosas explodirem.', curto: 'rosas', meta: 120 },
    resumo: 'As pétalas dançam em volta de você, desenhando um oito. Depois de 40 cortes, cada uma voa para um inimigo e o congela.',
    forca: 1.2, noChefe: 2, petalas: 28, giro: 1.7, roda: 0.55, sozinha: 6, largo: 128, alto: 74, raio: 13, intervalo: 0.35, cortes: 40, mira: 0.35, voa: 0.26, alcance: 230, estouro: 28, parte: 1.1, volta: 0.5, cura: 3,
  },
  mareRubra: {
    nome: 'Mar de Tubarões', cor: 0xe85a50,
    prova: { texto: 'Acerte 32 inimigos com uma só maré.', curto: 'numa só maré', meta: 32, melhor: true },
    resumo: 'A maré vira um mar, e três tubarões caçam nele. Quando os abates enchem o mar, um gigante atravessa a tela saltando.',
    forca: 1.1, noChefe: 0.24, raio: 105, tubaroes: 3, cada: 0.7, salto: 0.42, raioMordida: 34, mordida: 0.55, meia: 48, cruza: 0.95,
  },
  brasaEterna: {
    nome: 'Passos do Titã', cor: 0xffa050,
    prova: { texto: 'Acerte 12 inimigos com uma só volta do fogo.', curto: 'numa só volta', meta: 12, melhor: true },
    resumo: 'Um titã invisível pisa na horda, um pé depois do outro. Cada pegada em brasa volta a queimar três vezes, mais forte.',
    forca: 1.8, noChefe: 0.8, cada: 0.62, cai: 0.2, passo: 66, lado: 15, raio: 46, volta: 1, parte: 0.35, longe: 190,
  },
  eraDePedra: {
    nome: 'Olhar da Medusa', cor: 0xb8d8a0,
    prova: { texto: 'Transforme 400 inimigos em estátua.', curto: 'estátuas', meta: 400 },
    resumo: 'A cabeça da Medusa varre a horda com o olhar, e quem ela vê vira pedra. Quando ela fecha os olhos, todos se partem juntos.',
    forca: 2.2, noChefe: 0.52, alcance: 175, abre: 0.42, giro: 2.4, porSegundo: 16, limite: 24, olha: 2.3, fecha: 0.5, ritmo: 0.35, parteOlhar: 0.3, raio: 36, quebra: 0.8,
  },
  divida: {
    nome: 'Balança de Sangue', cor: 0xf07060,
    prova: { texto: 'Cobre a dívida de 20 inimigos de uma vez.', curto: 'de uma vez', meta: 20, melhor: true },
    resumo: 'Correntes marcam quem está por perto e anotam o dano que cada um sofre. A cada 3 s a balança cobra tudo, e um peso cai.',
    forca: 2, noChefe: 0.15, cada: 3, alcance: 135, marcados: 18, porSegundo: 14, anota: 0.35, teto: 2.5, parte: 0.8, raioPeso: 72, peso: 1.6, cai: 0.32, cura: 0.01, paga: 0.4,
  },
};
