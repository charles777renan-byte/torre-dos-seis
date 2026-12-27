import test from 'node:test';
import assert from 'node:assert/strict';
import { BORDA, QUADROS, animada, folhaDaCasa, pontoDaCasa } from '../src/arte/raridades.js';
import { RARIDADES } from '../src/dados/equipamentos.js';

const TODAS = RARIDADES.map((_, i) => i);
const LADOS = [42, 44, 46, 47, 50, 52, 58, 64]; // os tamanhos usados nas telas
const desenho = (r, l, t = 0) => { const p = []; for (let y = -BORDA; y < l + BORDA; y++) for (let x = -BORDA; x < l + BORDA; x++) p.push(pontoDaCasa(r, x, y, l, t)); return p; };
const diferentes = (a, b) => a.filter((c, i) => String(c) !== String(b[i])).length;

test('cada raridade tem uma casa que se reconhece sem a cor: a silhueta e a joia mudam', () => {
  const claro = (c) => (c ? (Math.max(...c) > 120 ? 2 : 1) : 0);
  const formas = TODAS.map((r) => desenho(r, 47).map(claro));
  for (const a of TODAS) for (const b of TODAS) if (a < b) assert.ok(diferentes(formas[a], formas[b]) > 60, `${RARIDADES[a].nome} e ${RARIDADES[b].nome}`);
});

test('o meio é sempre fundo escuro, para a peça aparecer, e a cor nunca sai do intervalo', () => {
  for (const r of TODAS) for (const l of LADOS) for (const t of [0, 0.35, 0.8]) {
    const cores = desenho(r, l, t).filter(Boolean);
    assert.ok(cores.every((c) => c.length === 3 && c.every((v) => Number.isInteger(v) && v >= 0 && v <= 255)), `${r} ${l}`);
    let luz = 0; let n = 0;
    for (let y = 8; y < l - 12; y++) for (let x = 8; x < l - 8; x++) { const c = pontoDaCasa(r, x, y, l, t); assert.ok(c, `buraco em ${r} ${l} ${x},${y}`); luz += (c[0] + c[1] + c[2]) / 3; n++; }
    assert.ok(luz / n < 95, `fundo claro demais em ${r} ${l}: ${luz / n}`);
  }
});

test('a peça cabe dentro da moldura: a faixa de metal não entra no quadrado do ícone', () => {
  const metal = { 42: 3, 46: 5, 47: 5, 50: 5, 64: 5 };
  for (const r of TODAS.slice(0, 6)) for (const [l, g] of Object.entries(metal)) {
    const y = Math.floor(l / 4);
    const perto = pontoDaCasa(r, g, y, +l, 0);
    assert.ok(Math.max(...perto) < 200, `${r} ${l}`);
  }
});

test('do Épico para cima a casa se mexe e fecha a volta; as três primeiras ficam paradas', () => {
  assert.deepEqual(TODAS.map(animada), [false, false, false, true, true, true, true, true]);
  for (const r of TODAS) {
    const [a, b] = [desenho(r, 47, 0), desenho(r, 47, 0.4)];
    if (animada(r)) { assert.ok(diferentes(a, b) > 40, String(r)); assert.ok(diferentes(a, desenho(r, 47, 1)) < 30, `emenda da ${r}`); }
    else assert.equal(diferentes(a, b), 0);
  }
});

test('a textura é feita uma vez por raridade e tamanho', () => {
  const feitas = new Map(); const anims = [];
  const cena = { textures: { exists: (k) => feitas.has(k), createCanvas: (k, l, a) => { const t = { l, a, n: 0, add() { t.n++; }, refresh() {}, getContext: () => ({ createImageData: (x, y) => ({ data: new Uint8ClampedArray(x * y * 4) }), putImageData() {} }) }; feitas.set(k, t); return t; } }, anims: { create: (d) => anims.push(d.key) } };
  for (const r of [0, 4, 0, 4]) folhaDaCasa(cena, r, 47);
  assert.deepEqual([...feitas].map(([k, t]) => [k, t.l, t.n]), [['casa_0_47', 59, 1], ['casa_4_47', 59 * QUADROS, QUADROS]]);
  assert.deepEqual(anims, ['casa_4_47']);
});
