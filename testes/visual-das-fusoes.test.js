import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FUSOES } from '../src/dados/fusoes.js';
import { CONTRASTE } from '../src/dados/contraste.js';
import { REFEITAS, prepararFusao } from '../src/arte/efeitosDeFusaoRefeita.js';
import { fita, lembrar, ziguezague } from '../src/poderes/tracos.js';

/** Pinta as folhas de uma fusão e guarda os pontos de cada uma. */
function pintar(id) {
  const feitas = {};
  const textures = { createCanvas(k, l, a) { assert.ok(!(k in feitas), k); const f = feitas[k] = { l, a, n: 0 }; return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (i) => { f.px = i.data; } }), add() { f.n++; }, refresh() {} }; } };
  const cena = { textures };
  prepararFusao(cena, id);
  prepararFusao(cena, id); // a segunda vez não pinta de novo: createCanvas reclamaria
  return feitas;
}
const FOLHAS = Object.fromEntries(REFEITAS.map((id) => [id, pintar(id)]));
const codigo = (id) => readFileSync(new URL(`../src/poderes/${FUSOES[id].classe}.js`, import.meta.url), 'utf8');

test('são 24 fusões refeitas, e cada desenho é de uma só', () => {
  assert.equal(REFEITAS.length, 24);
  const donos = new Map();
  for (const id of REFEITAS) {
    assert.ok(FUSOES[id], id);
    for (const nome of Object.keys(FOLHAS[id])) { assert.ok(!donos.has(nome), `${nome}: ${donos.get(nome)} e ${id}`); donos.set(nome, id); }
  }
  for (const [nome, dono] of donos) for (const id of Object.keys(FUSOES)) assert.equal(codigo(id).includes(`'${nome}'`), id === dono, `${nome} em ${id}`);
});

test('nenhum quadro nasce vazio, nem corta o desenho na borda dos lados', () => {
  for (const id of REFEITAS) for (const [nome, { l, a, n, px }] of Object.entries(FOLHAS[id])) {
    const larg = l / n;
    for (let q = 0; q < n; q++) {
      let pontos = 0;
      let lados = 0;
      for (let y = 0; y < a; y++) for (let x = 0; x < larg; x++) if (px[(y * l + q * larg + x) * 4 + 3]) { pontos++; if (x === 0 || x === larg - 1) lados++; }
      assert.ok(pontos > 3, `${nome} ${q}: ${pontos} pontos`);
      if (nome !== 'crista_rubra') assert.ok(lados < 10, `${nome} ${q}: ${lados} pontos na borda`);
    }
  }
});

test('o rosa continua só dos avisos de perigo', () => {
  for (const id of REFEITAS) for (const [nome, { px }] of Object.entries(FOLHAS[id])) for (let i = 0; i < px.length; i += 4) {
    if (!px[i + 3]) continue;
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    assert.ok(!(r > 220 && g < 175 && b > g + 25 && b > 110 && b < r - 20), `${nome}: ${r},${g},${b}`);
  }
});

test('as formas novas ficam fora da camada que o contraste apaga', () => {
  assert.ok(CONTRASTE.nitida < CONTRASTE.de && CONTRASTE.nitida > 11, 'acima da horda');
  assert.ok(CONTRASTE.fundo < 10 && CONTRASTE.fundo > 9.4, 'abaixo da horda e acima das sombras');
  for (const id of REFEITAS) assert.match(codigo(id), /nitida|fundo/, id);
});

test('os traços não usam a sorte do jogo e afinam até a ponta', () => {
  const sorte = Math.random;
  Math.random = () => assert.fail('desenho não pode gastar sorte');
  try {
    const quadros = [];
    const g = new Proxy({ fillRect: (...r) => quadros.push(r) }, { get: (o, k) => o[k] ?? (() => g) });
    ziguezague(g, 0, 0, 80, 10, 0xffffff, 1.3, 2);
    fita(g, [0, 0, 5, 0, 10, 0, 15, 0], 6, [[1, 1]]);
    assert.ok(quadros.at(-1)[2] > quadros[0][2]);
  } finally { Math.random = sorte; }
  const rastro = [];
  for (let i = 0; i < 9; i++) lembrar(rastro, i, 0, 4);
  lembrar(rastro, 8, 0, 4);
  assert.deepEqual(rastro, [8, 0, 7, 0, 6, 0, 5, 0]);
});
