// A loja de Kuri: o que ela vende, por quanto e com que chance.

export const LOJA = {
  pecas: 4, // lugares na vitrine, antes das melhorias
  lugaresMaximos: 6,
  subidaMinima: 120, // segundos: uma subida mais curta que isto não troca a vitrine
  precos: [25, 60, 150, 400, 1000, 2500], // do Comum ao Mítico
  desconto: 0.3, // uma peça de cada vitrine nova
  renovar: 30, // dobra a cada vez, até a próxima subida
};

/** Chance de cada raridade na vitrine, do Comum ao Mítico, pelo bloco mais alto que você já alcançou. Melhor que a dos chefes, porque aqui se paga. */
export const CHANCES_DA_LOJA = [
  [30, 38, 24, 7, 1, 0],
  [15, 34, 34, 14, 3, 0],
  [5, 24, 38, 24, 8, 1],
  [0, 14, 36, 33, 15, 2],
  [0, 5, 30, 38, 22, 5],
];

/**
 * Melhorias que ficam para sempre. Dão conforto e escolha, nunca dano nem vida.
 * precos: o de cada nível. valor: o que cada nível soma. texto(n): o que o nível n dá.
 */
export const MELHORIAS = {
  bolso: { nome: 'Bolso Fundo', fala: 'Costura dupla. Moeda nenhuma escapa.', icone: 'icone_bolso', cor: 0xffd35c, precos: [250, 500, 900], valor: 0.1, texto: (n) => `Cada subida rende +${n * 10}% de moedas` },
  baralho: { nome: 'Cartas na Manga', fala: 'Uma carta a mais na manga nunca fez mal.', icone: 'icone_baralho', cor: 0x8fb8ff, precos: [200, 600], valor: 1, texto: (n) => `Você começa a subida com +${n} ${n > 1 ? 'trocas' : 'troca'} de cartas` },
  tesoura: { nome: 'Tesoura de Kuri', fala: 'Não gostou da carta? Corte fora.', icone: 'icone_tesoura', cor: 0xff9a8a, precos: [150, 450], valor: 1, texto: (n) => `Você começa a subida com +${n} ${n > 1 ? 'banimentos' : 'banimento'}` },
  pagina: { nome: 'Página Aberta', fala: 'O livro abre onde você quiser. Uma vez.', icone: 'icone_pagina', cor: 0xc89aff, precos: [500], valor: 1, texto: () => 'Na primeira escolha de cada subida, troque as cartas quantas vezes quiser, sem gastar' },
  prateleira: { nome: 'Prateleira Nova', fala: 'Quanto mais espaço, mais bagunça boa.', icone: 'icone_prateleira', cor: 0xd9a868, precos: [250, 600], valor: 1, texto: (n) => `A loja mostra +${n} ${n > 1 ? 'peças' : 'peça'} por vez` },
  faro: { nome: 'Faro de Raposa', fala: 'Eu sinto o cheiro de coisa rara de longe.', icone: 'icone_faro', cor: 0x86d8a0, precos: [350, 900], valor: 2, texto: (n) => `O Épico garantido dos chefes chega ${n * 2} escolhas antes` },
};

/** O que Kuri diz. */
export const FALAS = {
  primeira: 'Oi! Eu sou Kuri. Junto o que a torre deixa cair e vendo para quem sobe. Depois de cada subida, chegam peças novas.',
  novas: ['Que bom ver você de pé! Chegou coisa nova.', 'Voltou! Enquanto você subia, juntei tudo isto.', 'Vitrine nova! Pode olhar à vontade.'],
  oi: ['Entra, entra! Tudo aqui veio lá de cima.', 'A torre deixa cair, eu junto. É um bom acordo.', 'Ainda são as mesmas de antes. Depois da sua próxima subida, chegam outras.'],
  comRai: ['Rai passou aqui e consertou a balança. Ela não estava quebrada.', 'O troco sai certo desde que Rai mexeu na caixa. A musiquinha é por conta dela.', 'Se a caixa pedir uma ficha, aperte o botão verde. Foi ideia de Rai.'], // depois que ele foi solto, junto com as de sempre
  ensaio: 'Aqui é de mentira, então gaste à vontade! Nada disso fica no seu progresso.',
  melhorias: 'Estas saem da minha oficina. Você compra uma vez, e elas valem para sempre.',
  raridade: ['Simples, mas segura o tranco.', 'Um tiquinho melhor que o de sempre.', 'Achei esta atrás de uma parede falsa.', 'Ela zumbe de noite. Acho que quer companhia.', 'Quase fiquei com ela para mim.', 'Não pergunte como consegui. Nem eu sei direito.'],
  guardada: 'Separei para você. Ela fica aqui até você levar.',
  vendida: 'Esta já é sua. Cuide bem dela!',
  saiu: 'Esta você já levou. Depois da próxima subida, o lugar dela ganha outra.',
  guardou: 'Combinado! Esta não sai da vitrine. Só consigo segurar uma por vez.',
  soltou: 'Tudo bem, ela volta para a vitrine.',
  comprou: ['Negócio fechado!', 'Boa escolha! Vai brilhar lá em cima.'],
  melhorou: 'Prontinho! Já vale na próxima subida.',
  prateleira: 'Mais espaço! Olha o que já coube nela.',
  completa: 'Esta já está completa. Caprichei!',
  renovou: 'Olha só o que estava no fundo da mochila!',
  mudou: 'Espera, a vitrine mudou enquanto você olhava. Confira de novo.',
  cheia: 'Sua coleção está cheia. Venda ou forje algo em Melhorar peças, no Arsenal, e volte aqui.',
  vestiu: 'Ficou ótimo em você!',
  naoVeste: (nome) => `Só ${nome} pode vestir esta.`,
  faltam: (n) => `${n > 1 ? `Faltam ${n} moedas` : 'Falta 1 moeda'}. Eu espero, sem pressa.`,
};
