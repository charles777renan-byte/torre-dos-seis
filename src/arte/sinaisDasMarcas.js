// O sinal em cima de quem está marcado: o desenho diz o tipo de efeito, e a cor, que a cena pinta, diz a fusão.
import { folha } from './efeitosDePoder.js';

const DESENHOS = [
  ['...#...', '.......', '#..#..#', '..###..', '#..#..#', '.......', '...#...'], // espalha
  ['.####..', '#....#.', '#.##..#', '#.#.#.#', '#...#.#', '.###..#', '.....#.'], // perde o rumo
  ['#.....#', '.#...#.', '..#.#..', '...#...', '..#.#..', '.#...#.', '#.....#'], // o golpe falha
  ['...#...', '..##...', '.##....', '..###..', '....##.', '...##..', '...#...'], // racha
];

export function gerarSinaisDasMarcas(cena) {
  if (cena.textures.exists('sinal_marca')) return;
  folha(cena, 'sinal_marca', 4, 11, 11, (q, dx, dy) => {
    const [x, y] = [Math.floor(dx + 5.5), Math.floor(dy + 5.5)];
    if (DESENHOS[q][y - 2]?.[x - 2] === '#') return '#ffffff';
    for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (DESENHOS[q][y - 2 + j]?.[x - 2 + i] === '#') return '#1a1420';
    return null;
  });
}
