// Dificuldade ao longo do tempo. "m" nas fórmulas é o tempo em minutos.
export const RITMO = {
  surgimentoInicial: 1.2, // inimigos por segundo no começo
  surgimentoPorMinuto: 0.55,
  surgimentoQuadratico: 0.08,
  surgimentoMaximo: 14,
  // Entre os minutos 4 e 10 a subida é mais lenta, com o maior alívio no minuto 7.
  alivio: { de: 4, ate: 10, forca: 0.25 },
  vidaLinear: 0.15,
  vidaQuadratica: 0.022,
  danoPorMinuto: 0.03,
  // Do andar 3 em diante, o dano cresce mais depressa. Depois do minuto 22 ele alivia: a vida de quem sobe não cresce tanto quanto a força.
  danoNoAlto: { de: 10, porMinuto: 0.22, alivia: 22, menos: 0.1 },
  // Fúria da Torre, só na subida sem fim: começa estes minutos depois do último andar pronto, e cada minuto aperta mais.
  furia: 5,
  vidaNaFuria: 1.15, // multiplica a cada minuto
  danoNaFuria: 0.35, // soma a cada minuto
  pressaNaFuria: 0.045,
  pressaMaxima: 1.6,
  corpo: 38, // do quinto andar da subida em diante, a vida média de quem surge é levada até aqui
  guardiaoNoAlto: { setimo: 1.4, oitavo: 1.8, depois: 1.5 }, // quanto a mais aguenta o sétimo guardião de uma subida, o oitavo, que fecha o bloco, e os seguintes
  danoAcima: 1.15, // do quinto andar da subida em diante, tudo que fere você bate mais forte
  danoDireto: 1.35, // o mesmo, para quem começa num bloco mais alto
  vidaDireta: 1.45, // começar num bloco mais alto: a dificuldade recomeça, mas a horda e os guardiões aguentam mais
};
