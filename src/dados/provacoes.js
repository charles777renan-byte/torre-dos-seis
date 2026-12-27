// As Provações de Orin: regras a mais que você liga antes de subir. Elas se somam: a 3 traz também a 1 e a 2. O desenho está em docs/vila.md.

export const COR_DA_PROVACAO = 0xffc88a;
export const MOEDAS_POR_PROVACAO = 0.1; // parte a mais que cada nível rende

export const PROVACOES = [
  { regra: 'A horda tem 10% mais vida', vida: 1.1 },
  { regra: 'Um elite surge a cada 60 s', elites: [60, 120, 180, 240], folga: 15 }, // os do andar continuam; um perto demais de outro não vem
  { regra: 'Os eventos duram 80 s, e não 60 s', evento: 80 },
  { regra: 'Fontes de Cura curam metade', fonte: 0.5 },
  { regra: 'A horda anda 10% mais rápido', velocidade: 1.1 },
];
