// Heranças: o que o caminho de uma magia deixa na fusão que nasce dela. Uma fusão tem dois pais, então leva até duas.
// curto: ao lado da escolha, depois de "Na fusão:". texto: a frase inteira, para a Pausa e o Grimório.
// Listas têm um valor para cada nível da fusão. O resto dos números é lido por sistemas/herancas.js e entidades/Herancas.js.
export const HERANCAS = {
  rastro: { curto: 'acertos acendem o chão', texto: 'os acertos deixam o chão em chamas.', chamas: { ritmo: 0.6, raio: 20, tempo: 2, dano: [5, 7, 10] } },
  folego: { curto: '15% mais dano', texto: 'causa 15% mais dano.', dano: 1.15 },
  geada: { curto: '25% mais dano em presos', texto: 'causa 25% mais dano em quem está preso, lento ou atordoado.', preso: 1.25 },
  fio: { curto: 'mais 12% de crítico', texto: 'ganha mais 12% de chance de crítico.', critico: 0.12 },
  corrente: { curto: 'raios saltam para os vizinhos', texto: 'um em cada cinco acertos salta para um vizinho.', salto: { chance: 0.2, alcance: 90, parte: 0.8 } },
  descarga: { curto: '40% a mais em elites e chefes', texto: 'causa 40% mais dano em elites e chefes.', forte: 1.4 },
  redemoinho: { curto: 'acertos juntam a horda', texto: 'os acertos puxam quem está perto do alvo.', puxao: { ritmo: 0.3, raio: 70, forca: 90 } },
  rajada: { curto: 'recarrega 15% mais rápido', texto: 'recarrega 15% mais rápido.', recarga: 0.85 },
  multidao: { curto: 'abatidos se erguem por você', texto: 'a cada 8 abates dela, um soldado se ergue por 10 segundos.', soldados: { abates: 8, quantos: 6, duracao: 10, dano: [36, 50, 70], provoca: 40 } },
  campeao: { curto: 'fere mais quem está inteiro', texto: 'causa até 35% mais dano, quanto mais vida o alvo ainda tem.', cheio: 0.35 },
  prece: { curto: 'acertos curam você', texto: 'os acertos curam 1 de vida, no máximo a cada 3 segundos.', cura: { ritmo: 3 } },
  alvorada: { curto: '20% mais área', texto: 'alcança uma área 20% maior.', area: 1.2 },
  bastiao: { curto: 'você sofre 8% menos dano', texto: 'você sofre 8% menos dano.', guarda: 0.92 },
  avalanche: { curto: 'rochas caem nos alvos', texto: 'a cada 2 segundos, um acerto faz uma rocha cair no alvo, que fere e atordoa em volta.', rocha: { ritmo: 2, raio: 38, dano: [28, 40, 56], tonto: 0.5 } },
  ressaca: { curto: 'encharca com mais força', texto: 'encharca com mais força: o alvo sofre 30% mais dano de tudo.', molha: { tempo: 2.5, forca: 0.3 } },
  nascente: { curto: 'abatidos jorram água', texto: 'um em cada quatro abates dela jorra água, que fere e encharca em volta.', jorro: { abates: 4, raio: 36, dano: [11, 16, 22], tempo: 2.5, forca: 0.15 } },
  banquete: { curto: 'abates dela curam você', texto: 'a cada 15 abates dela, cura 1 de vida.', banquete: 15 },
  voto: { curto: 'mais dano com pouca vida', texto: 'causa até 30% mais dano quando você está com pouca vida.', ferida: 0.3 },
  meiaNoite: { curto: 'dano em dobro a cada 8 s', texto: 'a cada 8 segundos, causa o dobro de dano por 1 segundo.', hora: { ritmo: 8, dura: 1, vezes: 2 } },
  pressa: { curto: 'recarrega 12% mais rápido', texto: 'recarrega 12% mais rápido.', recarga: 0.88 },
};
