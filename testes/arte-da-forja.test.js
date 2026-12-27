// A arte da Forja, andares 9 e 10: bichos, vagonete, enfeites, ícones e as texturas soltas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { montarDesenhos, montarPrincipais } from '../src/arte/desenhos.js';
import { familiaDe } from '../src/arte/folhas.js';
import { quadrosDasMinas, quadrosDoRio } from '../src/arte/forja.js';
import { ENFEITES_DO_ANDAR } from '../src/arte/enfeites.js';
import { gerarEfeitosDaForja, pontosDaForja, receberEfeitosDaForja } from '../src/arte/efeitosDaForja.js';
import { visual } from '../src/dados/visual.js';

const desenhos = montarDesenhos();
const bichos = { ...quadrosDasMinas(), ...quadrosDoRio() };
const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);
const medida = (n) => { assert.ok(desenhos[n], `falta ${n}`); return [desenhos[n][0].length, desenhos[n].length]; };
const cheio = (c) => c !== undefined && c !== '.' && c !== '_';
/** tela, pé, visual() e poses com nome, como na lista do topo de forja.js */
const FICHA = {
  kobold: { tela: [56, 60], pe: 53, v: [8, 3], poses: { cava: 4, salta: 4, tonto: 3, montinho: 6 } },
  barril: { tela: [52, 54], pe: 47, v: [8, 0], poses: { aceso_0: 4, aceso_1: 4, aceso_2: 4, aceso_3: 4, rola: 4 } },
  salamandra: { tela: [64, 46], pe: 39, v: [8, 0], poses: { fogo: 8 } },
  magma: { tela: [48, 48], pe: 42, v: [8, 3], poses: { parte: 4 } },
  magminha: { tela: [32, 32], pe: 27, v: [6, 0], poses: {} },
};
const SOLTAS = { barril_explode: [128, 128, 7], bigorna: [64, 64, 9], bigorna_anel: [96, 72, 6], tempera_faisca: [13, 13, 4], tempera_pes: [48, 24, 4], pavio_aceso: [15, 19, 4], poca_fuligem: [98, 98, 4], centelha_estoura: [80, 80, 6] };

test('cada bicho tem todos os quadros da ficha e das poses, na tela combinada e com a versão de elite', () => {
  for (const [id, { tela, v, poses }] of Object.entries(FICHA)) {
    const { quadros, ataque, morte, sombra } = visual(id, ...v);
    for (const n of [...quadros, ...ataque, ...morte]) { assert.deepEqual(medida(n), tela, n); assert.deepEqual(medida(`${n}_e`), tela, `${n}_e`); }
    for (const n of sombra) assert.deepEqual(medida(n), tela, n);
    for (const [pose, quantos] of Object.entries(poses)) for (const n of serie(`${id}_${pose}_`, quantos)) { const t = pose === 'parte' ? [72, 48] : tela; assert.deepEqual(medida(n), t, n); assert.deepEqual(medida(`${n}_e`), t, `${n}_e`); }
  }
  for (const n of serie('vagonete_', 4)) assert.deepEqual(medida(n), [72, 54], n);
  for (const n of serie('kobold_cova_', 4)) assert.deepEqual(medida(n), [56, 60], n);
});

test('todo quadro dos bichos está na folha do seu andar, e nenhum é igual a outro', () => {
  const vistos = new Map();
  for (const [n, m] of Object.entries(bichos)) {
    assert.equal(familiaDe(n), /^(kobold|barril|vagonete)_/.test(n) || ENFEITES_DO_ANDAR.minas.includes(n.slice(5)) ? 'minas' : 'rio', n);
    const c = m.map((l) => l.join('')).join('\n'); assert.ok(!vistos.has(c), `${n} é igual a ${vistos.get(c)}`); vistos.set(c, n);
  }
});

test('o pé fica na linha certa, e nada é cortado pela borda', () => {
  for (const [id, { pe }] of Object.entries(FICHA)) {
    const chao = serie(`${id}_`, FICHA[id].v[0]).map((n) => desenhos[n].findLastIndex((l) => l.some((c) => cheio(c) && c !== 'K')));
    assert.ok(chao.every((y) => y <= pe + 1), `${id}: ${chao}`); assert.ok(Math.max(...chao) >= pe - 2, `${id}: ${chao}`);
    if (id === 'kobold' || id === 'barril') assert.ok(Math.max(...chao) - Math.min(...chao) <= 1, `${id} não pode flutuar: ${chao}`);
  }
  for (const [n, m] of Object.entries(bichos)) {
    if (/_e$|_m\d$/.test(n)) continue; const corpo = (c) => cheio(c) && c !== 'K';
    assert.ok(![m[0], m.at(-1), m.map((l) => l[0]), m.map((l) => l.at(-1))].some((beira) => beira.some(corpo)), `${n} encosta na borda`);
  }
});

test('o passo é liso: nenhum quadro muda muito mais que os outros', () => {
  const muda = (a, b) => { let k = 0; desenhos[a].forEach((l, y) => l.forEach((c, x) => { k += c !== desenhos[b][y][x]; })); return k; };
  for (const [prefixo, n] of [['kobold_', 8], ['kobold_montinho_', 6], ['barril_', 8], ['salamandra_', 8], ['salamandra_fogo_', 8], ['magma_', 8], ['magminha_', 6]]) {
    const d = serie(prefixo, n).map((q, i) => muda(q, `${prefixo}${(i + 1) % n}`)); const media = d.reduce((a, b) => a + b) / n;
    assert.ok(Math.max(...d) < media * 1.7, `${prefixo}: ${d}`); assert.ok(Math.min(...d) > 20, `${prefixo} parado: ${d}`);
  }
});

test('nem rosa nem vermelho na arte da Forja, e o Séquito é só roxo', () => {
  const novos = { ...bichos, ...Object.fromEntries([...ENFEITES_DO_ANDAR.minas, ...ENFEITES_DO_ANDAR.rio].map((e) => [`chao_${e}`, desenhos[`chao_${e}`]])), icone_bigorna: desenhos.icone_bigorna, icone_tempera: desenhos.icone_tempera };
  for (const [n, m] of Object.entries(novos)) for (const l of m) for (const c of l) {
    if (/_s\d$/.test(n)) assert.ok('.KPUZMwX'.includes(c), `${n} ficou com a cor ${c}`); else assert.ok(!'M456qrR'.includes(c), `${n} tem ${c}`);
  }
});

test('os ícones estão na folha principal, os enfeites na do andar, e cada andar tem oito só dele', () => {
  const principais = montarPrincipais();
  for (const id of ['minas', 'rio']) {
    assert.equal(ENFEITES_DO_ANDAR[id].length, 8); const outros = new Set(Object.entries(ENFEITES_DO_ANDAR).filter(([k]) => k !== id).flatMap(([, e]) => e));
    for (const e of ENFEITES_DO_ANDAR[id]) { assert.equal(familiaDe(`chao_${e}`), id, e); assert.ok(desenhos[`chao_${e}`] && !principais[`chao_${e}`], e); assert.ok(!outros.has(e), `${e} é de outro andar`); }
  }
  for (const n of ['icone_bigorna', 'icone_tempera']) { assert.deepEqual(medida(n), [18, 18]); assert.ok(principais[n]); }
});

/** Texturas de mentira: guardam os pontos e os quadros. */
function cenaDeMentira() {
  const feitas = {};
  return { feitas, textures: { exists: (k) => k in feitas, createCanvas(k, l, a) { assert.ok(!(k in feitas), k); const f = feitas[k] = { l, a, px: null, quadros: 0 }; return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (i) => { f.px = i.data; } }), add() { f.quadros++; }, refresh() {} }; } } };
}

test('as texturas soltas têm as medidas da lista, com ou sem o operário, e nascem uma vez só', () => {
  const cena = cenaDeMentira(); gerarEfeitosDaForja(cena); gerarEfeitosDaForja(cena);
  assert.deepEqual(Object.keys(cena.feitas).sort(), Object.keys(SOLTAS).sort());
  for (const [k, [l, a, n]] of Object.entries(SOLTAS)) assert.deepEqual([cena.feitas[k].l, cena.feitas[k].a, cena.feitas[k].quadros], [l * n, a, n], k);
  receberEfeitosDaForja(pontosDaForja()); const outra = cenaDeMentira(); gerarEfeitosDaForja(outra);
  for (const k of Object.keys(SOLTAS)) assert.deepEqual(outra.feitas[k].px, cena.feitas[k].px, k);
});

test('a explosão mostra o raio 52', () => {
  const cena = cenaDeMentira(); gerarEfeitosDaForja(cena);
  const longe = (k, q, cx, cy) => { const [l, a] = SOLTAS[k]; const f = cena.feitas[k]; let r = 0; for (let y = 0; y < a; y++) for (let x = 0; x < l; x++) if (f.px[(y * f.l + q * l + x) * 4 + 3]) r = Math.max(r, Math.hypot(x + 0.5 - cx, y + 0.5 - cy)); return r; };
  assert.ok(Math.abs(longe('barril_explode', 2, 64, 64) - 52) < 1);
});
