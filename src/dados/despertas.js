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
    forca: 3.5, noChefe: 0.55, recarga: 1.15, nuvens: 7, raioNuvem: 42, duraNuvem: 2.4, ritmoNuvem: 0.4, parteNuvem: 0.35,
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
    forca: 6, noChefe: 0.62, dura: 3.4, recarga: 0.6, velocidade: 270, ritmo: 0.2, parte: 0.42, raio: 1.05, fim: 2.2, raioDoFim: 104, visita: 0.35,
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
};
