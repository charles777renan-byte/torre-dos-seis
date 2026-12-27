// Fonte em pixel própria, com acentos do português.
// Cada letra: linhas separadas por "/". O número é a linha em que começa (0 = topo da maiúscula).
const LETRAS = {
  A: '0 .##./#..#/#..#/####/#..#/#..#/#..#', B: '0 ###./#..#/#..#/###./#..#/#..#/###.',
  C: '0 .##./#..#/#.../#.../#.../#..#/.##.', D: '0 ###./#..#/#..#/#..#/#..#/#..#/###.',
  E: '0 ####/#.../#.../###./#.../#.../####', F: '0 ####/#.../#.../###./#.../#.../#...',
  G: '0 .##./#..#/#.../#.##/#..#/#..#/.###', H: '0 #..#/#..#/#..#/####/#..#/#..#/#..#',
  I: '0 ###/.#./.#./.#./.#./.#./###', J: '0 ..##/...#/...#/...#/...#/#..#/.##.',
  K: '0 #..#/#..#/#.#./##../#.#./#..#/#..#', L: '0 #.../#.../#.../#.../#.../#.../####',
  M: '0 #...#/##.##/#.#.#/#.#.#/#...#/#...#/#...#', N: '0 #...#/##..#/#.#.#/#.#.#/#..##/#...#/#...#',
  O: '0 .##./#..#/#..#/#..#/#..#/#..#/.##.', P: '0 ###./#..#/#..#/###./#.../#.../#...',
  Q: '0 .##./#..#/#..#/#..#/#..#/#.#./.#.#', R: '0 ###./#..#/#..#/###./#.#./#..#/#..#',
  S: '0 .###/#.../#.../.##./...#/...#/###.', T: '0 #####/..#../..#../..#../..#../..#../..#..',
  U: '0 #..#/#..#/#..#/#..#/#..#/#..#/.##.', V: '0 #...#/#...#/#...#/#...#/.#.#./.#.#./..#..',
  W: '0 #...#/#...#/#...#/#.#.#/#.#.#/##.##/#...#', X: '0 #...#/#...#/.#.#./..#../.#.#./#...#/#...#',
  Y: '0 #...#/#...#/.#.#./..#../..#../..#../..#..', Z: '0 ####/...#/..#./.#../#.../#.../####',
  a: '2 .##./...#/.###/#..#/.###', b: '0 #.../#.../###./#..#/#..#/#..#/###.',
  c: '2 .##/#../#../#../.##', d: '0 ...#/...#/.###/#..#/#..#/#..#/.###',
  e: '2 .##./#..#/####/#.../.###', f: '0 .##/#../###/#../#../#../#..',
  g: '2 .###/#..#/#..#/.###/...#/.##.', h: '0 #.../#.../###./#..#/#..#/#..#/#..#',
  i: '0 #/./#/#/#/#/#', j: '0 .#/../.#/.#/.#/.#/.#/#.',
  k: '0 #.../#.../#..#/#.#./##../#.#./#..#', l: '0 #./#./#./#./#./#./.#',
  m: '2 ####./#.#.#/#.#.#/#.#.#/#.#.#', n: '2 ###./#..#/#..#/#..#/#..#',
  o: '2 .##./#..#/#..#/#..#/.##.', p: '2 ###./#..#/#..#/###./#.../#...',
  q: '2 .###/#..#/#..#/.###/...#/...#', r: '2 #.##/##../#.../#.../#...',
  s: '2 .###/#.../.##./...#/###.', t: '0 .#./.#./###/.#./.#./.#./..#',
  u: '2 #..#/#..#/#..#/#..#/.###', v: '2 #...#/#...#/.#.#./.#.#./..#..',
  w: '2 #...#/#.#.#/#.#.#/#.#.#/.#.#.', x: '2 #..#/#..#/.##./#..#/#..#',
  y: '2 #..#/#..#/#..#/.###/...#/.##.', z: '2 ####/..#./.#../#.../####',
  0: '0 .##./#..#/#.##/##.#/#..#/#..#/.##.', 1: '0 .#./##./.#./.#./.#./.#./###',
  2: '0 .##./#..#/...#/..#./.#../#.../####', 3: '0 ###./...#/...#/.##./...#/...#/###.',
  4: '0 #..#/#..#/#..#/####/...#/...#/...#', 5: '0 ####/#.../###./...#/...#/#..#/.##.',
  6: '0 .##./#.../#.../###./#..#/#..#/.##.', 7: '0 ####/...#/...#/..#./..#./.#../.#..',
  8: '0 .##./#..#/#..#/.##./#..#/#..#/.##.', 9: '0 .##./#..#/#..#/.###/...#/...#/.##.',
  '.': '6 #', ',': '6 .#/#.', ':': '2 #/././#', ';': '2 .#/../../.#/#.', '!': '0 #/#/#/#/#/./#',
  '?': '0 .##./#..#/...#/..#./.#../..../.#..', '-': '3 ###', '+': '1 ..#../..#../#####/..#../..#..',
  '/': '0 ..#/..#/.#./.#./.#./#../#..', '%': '0 ##..#/##..#/...#./..#../.#.../#..##/#..##',
  '(': '0 .#/#./#./#./#./#./.#', ')': '0 #./.#/.#/.#/.#/.#/#.',
  '[': '0 ##/#./#./#./#./#./##', ']': '0 ##/.#/.#/.#/.#/.#/##',
  '→': '1 ...#./....#/#####/....#/...#.', '×': '2 #...#/.#.#./..#../.#.#./#...#',
  '·': '3 #', '"': '0 #.#/#.#', "'": '0 #/#', '•': '2 ##/##', '=': '2 ####/..../####',
};

const ACENTOS = { '´': ['.#', '#.'], '`': ['#.', '.#'], '^': ['.#.', '#.#'], '~': ['.#.#', '#.#.'] };
const COMPOSTAS = {
  á: 'a´', à: 'a`', â: 'a^', ã: 'a~', é: 'e´', ê: 'e^', í: 'i´', ó: 'o´', ô: 'o^', õ: 'o~', ú: 'u´',
  Á: 'A´', À: 'A`', Â: 'A^', Ã: 'A~', É: 'E´', Ê: 'E^', Í: 'I´', Ó: 'O´', Ô: 'O^', Õ: 'O~', Ú: 'U´',
};

const TOPO = 3; // espaço reservado aos acentos das maiúsculas
export const ALTURA = 13;

/** Devolve letra → { largura, pontos: [[x, y], ...] }. */
export function montarGlifos() {
  const glifos = { ' ': { largura: 3, pontos: [] } };
  const ler = (letra) => {
    const espaco = LETRAS[letra].indexOf(' ');
    const inicio = Number(LETRAS[letra].slice(0, espaco));
    const desenho = LETRAS[letra].slice(espaco + 1).split('/');
    const pontos = [];
    desenho.forEach((l, y) => [...l].forEach((c, x) => c === '#' && pontos.push([x, y + inicio + TOPO])));
    return { largura: desenho[0].length, pontos };
  };
  for (const letra of Object.keys(LETRAS)) glifos[letra] = ler(letra);
  for (const [letra, [base, acento]] of Object.entries(COMPOSTAS)) {
    const g = ler(base);
    let pontos = g.pontos;
    if (base === 'i') pontos = pontos.filter(([, y]) => y !== TOPO); // tira o pingo
    const des = ACENTOS[acento];
    const largura = Math.max(g.largura, des[0].length);
    const recuo = Math.floor((largura - g.largura) / 2);
    const ax = Math.floor((largura - des[0].length) / 2);
    const ay = base === base.toUpperCase() ? 0 : 2;
    pontos = pontos.map(([x, y]) => [x + recuo, y]);
    des.forEach((l, y) => [...l].forEach((c, x) => c === '#' && pontos.push([x + ax, y + ay])));
    glifos[letra] = { largura, pontos };
  }
  for (const [letra, base] of [['ç', 'c'], ['Ç', 'C']]) {
    const g = ler(base);
    glifos[letra] = { largura: g.largura, pontos: [...g.pontos, [1, TOPO + 7], [0, TOPO + 8]] };
  }
  return glifos;
}

/** Dobra um desenho de 0 e 1 arredondando os degraus, em vez de só esticar os quadrados. */
export function alisar({ l, a, p }) {
  const q = new Uint8Array(l * a * 4);
  const em = (x, y) => (x < 0 || y < 0 || x >= l || y >= a ? 0 : p[y * l + x]);
  for (let y = 0; y < a; y++) {
    for (let x = 0; x < l; x++) {
      const [meio, cima, dir, esq, baixo] = [em(x, y), em(x, y - 1), em(x + 1, y), em(x - 1, y), em(x, y + 1)];
      const i = y * l * 4 + x * 2;
      q[i] = esq === cima && esq !== baixo && cima !== dir ? cima : meio;
      q[i + 1] = cima === dir && cima !== esq && dir !== baixo ? dir : meio;
      q[i + l * 2] = baixo === esq && baixo !== dir && esq !== cima ? esq : meio;
      q[i + l * 2 + 1] = dir === baixo && dir !== cima && baixo !== esq ? dir : meio;
    }
  }
  return { l: l * 2, a: a * 2, p: q };
}

/** Uma letra como mapa de 0 e 1, no tamanho 1, 2 ou 4. */
export function mapaDaLetra(g, escala = 1) {
  let m = { l: g.largura, a: ALTURA, p: new Uint8Array(g.largura * ALTURA) };
  for (const [x, y] of g.pontos) m.p[y * m.l + x] = 1;
  for (let e = 1; e < escala; e *= 2) m = alisar(m);
  return m;
}

const LARGURAS = new Map(Object.entries(montarGlifos()).map(([letra, g]) => [letra, g.largura + 1]));
/** Largura de um texto em pixels, sem precisar desenhar. */
export const larguraDe = (s, escala = 1) => [...s].reduce((w, c) => w + (LARGURAS.get(c) ?? 0), 0) * escala;
