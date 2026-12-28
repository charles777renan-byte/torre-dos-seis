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
    prova: { texto: 'Estoure 5 congelados com um só giro de fogo.', curto: 'num só giro', meta: 5, melhor: true },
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
    prova: { texto: 'Derrube 3 elites com os pilares.', curto: 'elites', meta: 3 },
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
    prova: { texto: 'Perca e recupere, somando, 100 de vida.', curto: 'de vida', meta: 100 },
    resumo: 'As lanças ficam fincadas onde caem e queimam quem passa. Com 12 de pé, todas voltam para você, cortando a horda.',
    forca: 1.5, noChefe: 0.55, velas: 12, dura: 9, raioVela: 30, ritmoVela: 0.5, parteVela: 0.22, volta: 520, parteVolta: 0.8,
  },
  trono: {
    nome: 'Jardim do Rei', cor: 0xe0b060,
    prova: { texto: 'Derrube 30 inimigos com os espinhos sem sair do lugar.', curto: 'sem sair do lugar', meta: 30, melhor: true },
    resumo: 'Quando você se levanta, os espinhos ficam: viram um jardim que luta sozinho por 9 s. Cabem dois jardins, além do trono.',
    forca: 2.6, noChefe: 0.45, jardins: 2, dura: 9, minimo: 1, parte: 0.8, cresce: 0.6, assento: 1.6,
  },
  rio: {
    nome: 'Dois Rios', cor: 0xf0d890,
    prova: { texto: 'Faça 20 inimigos darem meia volta no rio.', curto: 'meias voltas', meta: 20 },
    resumo: 'Um segundo rio, dourado, corre ao contrário por fora. A cada 5 s os dois transbordam e jogam longe quem carregavam.',
    forca: 1.55, noChefe: 0.9, fora: 42, parte: 0.9, transborda: 5, jato: 3, porVolta: 0.8, arremesso: 260,
  },

  // Parte 2
  magma: {
    nome: 'Caldeira Viva', cor: 0xffb02e,
    prova: { texto: 'Derrube 18 inimigos perto de um só vulcão.', curto: 'num só vulcão', meta: 18, melhor: true },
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
    forca: 1.4, noChefe: 0.55, bracos: 6, placas: 5, comeco: 40, passo: 27, largura: 0.55, recarga: 1.1, espera: 1.2, raio: 80, fim: 1.6,
  },
  cerca: {
    nome: 'Teia Polar', cor: 0x9fe0ff,
    prova: { texto: 'Prenda 16 inimigos com uma só cerca.', curto: 'numa só cerca', meta: 16, melhor: true },
    resumo: 'As lâminas ficam no chão e se ligam umas às outras. Com dez de pé, a teia inteira descarrega de uma vez.',
    forca: 1.1, noChefe: 1, nos: 10, ritmo: 0.5, liga: 130, solta: 230, carga: 0.8, imunidade: 0.8, folga: 22, descarga: 2.4,
  },
  adiado: {
    nome: 'Último Trovão', cor: 0xffe88a,
    prova: { texto: 'Derrube 12 inimigos com uma só leva de raios.', curto: 'numa só leva', meta: 12, melhor: true },
    resumo: 'Um orbe guarda parte de todo dano da luta. A cada 3 s ele cai no mais forte e se ramifica por até 14 inimigos.',
    forca: 4.6, noChefe: 0.2, carga: 3, avisa: 0.6, guarda: 0.45, principal: 3, galhos: 14, pulo: 95, alcance: 170, raio: 56,
  },
  exercito: {
    nome: 'Carga dos Séculos', cor: 0xc8c0ff,
    prova: { texto: 'Erga 24 mortos de uma vez.', curto: 'de uma vez', meta: 24, melhor: true },
    resumo: 'Os mortos voltam a cavalo: a cada 3,5 s, duas fileiras saem de você para lados opostos. Mais mortos, fileiras mais largas.',
    forca: 3.2, noChefe: 4.2, cada: 3.5, minimo: 4, maximo: 8, porMortes: 4, velocidade: 340, dura: 0.85, raio: 20, vao: 32, parte: 1, arremesso: 200,
  },
  eclipse: {
    nome: 'Eclipse Total', cor: 0xffd890,
    prova: { texto: 'Acerte 16 inimigos com um só clarão.', curto: 'num só clarão', meta: 16, melhor: true },
    resumo: 'O sol e a lua se separam: ela arrasta a horda, ele queima. Quando um cobre o outro, um clarão enorme varre tudo.',
    forca: 1.9, noChefe: 0.6, longe: 92, ciclo: 2.6, giro: 1.5, abre: 0.85, raioSol: 36, sol: 1.6, clarao: 1.15,
  },
  revoada: {
    nome: 'Ave da Alvorada', cor: 0xfff0b0,
    prova: { texto: 'Recupere 40 de vida com as aves.', curto: 'de vida', meta: 40 },
    resumo: 'As aves viram uma só, enorme. Ela cruza a horda de ponta a ponta, deixa cair penas acesas e cura mais rápido.',
    forca: 1.75, noChefe: 2.3, velocidade: 300, curva: 5, asa: 40, garra: 2.6, intervalo: 0.45, cadaPena: 0.11, pena: 0.9, raioPena: 26, curaPorSegundo: 4,
  },
  foices: {
    nome: 'Luas Ceifadoras', cor: 0xff8a70,
    prova: { texto: 'Pegue 200 foices na volta.', curto: 'foices', meta: 200 },
    resumo: 'Três luas de lâmina rondam você, abrindo e fechando, e crescem a cada corte. A cada 15 mortes, ceifam a tela.',
    forca: 0.75, noChefe: 3.4, luas: 3, giro: 3.6, dentro: 42, fora: 100, longe: 180, respira: 1.4, raio: 24, maximo: 1.7, esfria: 5, intervalo: 0.35, mortos: 15, duraCeifa: 1.1, ceifa: 2,
  },
  furia: {
    nome: 'Inferno Rubro', cor: 0xff7a40,
    prova: { texto: 'Tenha 10 inimigos em chamas ao mesmo tempo.', curto: 'em chamas', meta: 10, melhor: true },
    resumo: 'Cada labareda solta duas ondas, e até cinco com pouca vida. Quem cai em chamas explode e passa o fogo adiante.',
    forca: 1.4, noChefe: 1, ondas: 2, aMais: 3, entre: 0.16, parte: 0.75, raioEstouro: 36, parteEstouro: 0.8, estouros: 3,
  },

  // Parte 3
  farol: {
    nome: 'Costa em Chamas', cor: 0xffc850,
    prova: { texto: 'Gire os feixes na velocidade máxima por 15 s, somando tudo.', curto: 'no giro máximo', meta: 15, sufixo: ' s' },
    resumo: 'Três faróis de pedra se erguem em volta de você e varrem o chão. A cada 5 s os três miram no mais forte, e ele explode.',
    forca: 2, noChefe: 0.72, giro: 2.3, giroParada: 5, alcance: 165, largura: 26, intervalo: 0.24, longe: 112, solta: 230, cada: 5, mira: 1.1, raio: 78, fim: 4,
  },
  geiser: {
    nome: 'Fenda Fervente', cor: 0x9af4e8,
    prova: { texto: 'Tenha 12 inimigos no ar ao mesmo tempo.', curto: 'no ar', meta: 12, melhor: true },
    resumo: 'O chão racha para dois lados. Cada jato joga a horda para o jato seguinte, e no último todos desabam juntos.',
    forca: 2.7, noChefe: 0.3, recarga: 2.3, aviso: 0.35, jatos: 6, comeco: 46, passo: 44, pulo: 0.34, raio: 40, carrega: 26, parteDoAr: 0.7, raioFim: 78, fim: 1.6, porCaido: 0.05,
  },
  glaciar: {
    nome: 'Garganta Branca', cor: 0xe4f8ff,
    prova: { texto: 'Esmague 10 inimigos com um só cerco.', curto: 'num só cerco', meta: 10, melhor: true },
    resumo: 'Dois paredões de gelo correm um contra o outro com a horda no meio. Fechados, viram uma serra que depois estoura.',
    forca: 2.3, noChefe: 0.3, alcance: 200, blocos: 6, vao: 36, abre: 140, fim: 12, fecha: 0.85, fica: 0.6, recarga: 0.45, raioFim: 46, estouro: 0.6,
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
    forca: 1.8, noChefe: 0.8, raio: 27, porPreso: 0.8, lota: 24, segura: 3.2, velocidade: 120, puxaAte: 1.9, puxao: 90, ritmo: 0.4, aperta: 0.4, raioFim: 90, fim: 2.2, arremesso: 135, bala: 1.1, descanso: 0.7,
  },
  batimento: {
    nome: 'Linha da Vida', cor: 0xff6a5a,
    prova: { texto: 'Dê 30 batidas com menos de 80% da vida.', curto: 'batidas', meta: 30 },
    resumo: 'Cada batida vira um traço de raio que cruza a tela e salta em quem está no caminho. Com pouca vida, são dois traços.',
    forca: 1.5, noChefe: 0.75, alcance: 235, longe: 330, corre: 0.34, alvos: 14, vao: 13, faisca: 30, parte: 0.5, segunda: 0.35,
  },
  moncao: {
    nome: 'Céu Fechado', cor: 0x9ab8f0,
    prova: { texto: 'Tenha 14 inimigos debaixo da nuvem de uma vez.', curto: 'debaixo dela', meta: 14, melhor: true },
    resumo: 'A nuvem vira três, cada uma atrás de um grupo. A cada 5 s elas se juntam, e desaba uma tromba de água.',
    forca: 1.6, noChefe: 0.58, tamanho: 0.9, gotas: 0.7, velocidade: 115, corre: 330, cada: 5, raioTromba: 84, tromba: 6, porMolhado: 0.04,
  },
  retrocesso: {
    nome: 'Eterno Retorno', cor: 0xb8f0e4,
    prova: { texto: 'Faça 20 inimigos desandarem de uma vez.', curto: 'de uma vez', meta: 20, melhor: true },
    resumo: 'Um círculo do tempo gira à sua volta. Quem entra nele volta por onde veio, e o vulto que fica no lugar estoura.',
    forca: 0.9, noChefe: 0.68, raio: 84, porSegundo: 14, outraVez: 1.8, parte: 1, doChefe: 1.2, pavio: 0.45, raioEco: 38, eco: 0.4,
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
};
