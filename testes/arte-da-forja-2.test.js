// A arte dos andares 11 e 12: Autômato, Torreta, Cavaleiro de Cinza, Centelha, a prensa, os cabos e a pedra da Erupção. E os três consertos dos andares 9 e 10.
import test from 'node:test';
import assert from 'node:assert/strict';
import { familiaDe, montarFolha } from '../src/arte/folhas.js';
import { quadrosDaOficina, quadrosDoVulcao } from '../src/arte/forja2.js';
import { quadrosDasMinas, quadrosDoRio } from '../src/arte/forja.js';
import { pintarRastro, QUADROS_DE_FOGO } from '../src/arte/rastros.js';
import { PALETA } from '../src/arte/paleta.js';
import { PEDACOS } from '../src/dados/impacto.js';
import { visual } from '../src/dados/visual.js';

const oficina = quadrosDaOficina(); const vulcao = quadrosDoVulcao(); const tudo = { ...oficina, ...vulcao };
const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);
const medida = (n) => { assert.ok(tudo[n], `falta ${n}`); return [tudo[n][0].length, tudo[n].length]; };
const corpo = (c) => c !== undefined && !'._K'.includes(c);
/** tela, pé, visual() e poses com nome, como na lista do topo de forja2.js */
const FICHA = {
  automato: { tela: [56, 48], pe: 41, v: [8, 0], poses: { frente: 8, costas: 8, vira: 4 } },
  torreta: { tela: [72, 64], pe: 48, v: [4, 0], poses: { carrega: 4, atira: 3, xis: 4, xis_carrega: 4, xis_atira: 3, gira: 3 } },
  cinza: { tela: [76, 72], pe: 66, v: [8, 5], poses: { golpe: 5, quebra: 4, nu: 8, nu_golpe: 5, ...Object.fromEntries([1, 2, 3, 4, 5].flatMap((n) => [[`r${n}`, 8], [`r${n}_golpe`, 5]])) } },
  centelha: { tela: [42, 42], pe: 34, v: [6, 3], poses: { incha: 3 } },
};
const OBJETOS = {
  prensa_: [84, 88, 3], prensa_0_: [84, 88, 4], prensa_1_: [84, 88, 4], prensa_2_: [84, 88, 4], prensa_quebra_: [84, 88, 3], cabo_: [24, 32, 4], cabo_pe_: [40, 32, 4],
  torreta_tiro_: [32, 32, 3], torreta_tirox_: [32, 32, 3], automato_luz_: [56, 48, 8], automato_frente_luz_: [56, 48, 8], automato_vira_luz_: [56, 48, 4],
  pedra_erupcao_cai_: [48, 64, 4], pedra_erupcao_pousa_: [96, 64, 4], pedra_erupcao_laje_: [72, 48, 3],
};

test('cada bicho tem todos os quadros da ficha e das poses, na mesma tela e com a versão de elite', () => {
  for (const [id, { tela, v, poses }] of Object.entries(FICHA)) {
    const { quadros, ataque, morte, sombra } = visual(id, ...v);
    for (const n of [...quadros, ...ataque, ...morte, ...Object.entries(poses).flatMap(([p, q]) => serie(`${id}_${p}_`, q))]) { assert.deepEqual(medida(n), tela, n); assert.deepEqual(medida(`${n}_e`), tela, `${n}_e`); }
    for (const n of sombra) assert.deepEqual(medida(n), tela, n);
    assert.equal(PEDACOS[id]?.length, 3, `${id}: os pedaços que voam`);
  }
  for (const [n, [l, a, q]] of Object.entries(OBJETOS)) for (const k of serie(n, q)) assert.deepEqual(medida(k), [l, a], k);
  medida('prensa_quebrada');
});

test('todo quadro está na folha do seu andar, com cor que existe, e só os apelidos se repetem', () => {
  const vistos = new Map();
  for (const [folha, d] of Object.entries({ oficina, vulcao })) for (const [n, m] of Object.entries(d)) {
    assert.equal(familiaDe(n), folha, n); if (vistos.has(m) || /_luz_|_r\d_golpe_/.test(n)) continue; // o mesmo desenho com dois nomes ocupa um lugar só. No golpe, o braço tapa rebites
    const c = m.map((l) => l.join('')).join('\n'); assert.ok(!vistos.has(c), `${n} é igual a ${vistos.get(c)}`); vistos.set(c, n); vistos.set(m, n);
    for (const l of m) for (const k of l) assert.ok(k === '.' || PALETA[k], `${n}: cor ${k}`);
  }
  for (const id of ['oficina', 'vulcao']) assert.ok(montarFolha(id).altura <= 2048, id);
});

test('nenhum rosa, nenhum vermelho dos heróis, e o Séquito é só roxo', () => {
  for (const [n, m] of Object.entries(tudo)) for (const l of m) for (const c of l) {
    if (/_s\d$/.test(n)) assert.ok('.KPUZMwX'.includes(c), `${n} ficou com a cor ${c}`); else assert.ok(!'M456qrR'.includes(c), `${n} tem ${c}`);
  }
});

test('o pé fica na linha certa, e nada é cortado pela borda', () => {
  for (const [id, { pe, v }] of Object.entries(FICHA)) {
    const chao = serie(`${id}_`, v[0]).map((n) => tudo[n].findLastIndex((l) => l.some(corpo))); assert.ok(Math.max(...chao) <= pe + 1 && Math.min(...chao) >= pe - 3, `${id}: ${chao}`);
  }
  for (const n of Object.keys(tudo).filter((k) => /^(automato|torreta|cinza|centelha|prensa|pedra_erupcao)_/.test(k) && !/_(e|m\d|tirox?_\d)$/.test(k))) {
    const m = tudo[n]; assert.ok(![m[0], m.at(-1), m.map((l) => l[0]), m.map((l) => l.at(-1))].some((beira) => beira.some(corpo)), `${n} encosta na borda`);
  }
});

const muda = (d, a, b) => { let k = 0; d[a].forEach((l, y) => l.forEach((c, x) => { k += c !== d[b][y][x]; })); return k; };
test('o passo é liso: nenhum quadro muda muito mais que os outros', () => {
  for (const [p, n] of [['automato_', 8], ['automato_frente_', 8], ['automato_costas_', 8], ['cinza_', 8], ['cinza_nu_', 8], ['centelha_', 6]]) {
    const d = serie(p, n).map((q, i) => muda(tudo, q, `${p}${(i + 1) % n}`)); const media = d.reduce((a, b) => a + b) / n;
    assert.ok(Math.max(...d) < media * 1.7, `${p}: ${d}`); assert.ok(Math.min(...d) > 15, `${p} parado: ${d}`);
  }
});

test('cada acerto acende mais um rebite, e nada mais muda no desenho', () => {
  for (const q of [...serie('', 8), ...serie('golpe_', 5)]) for (let n = 0; n < 5; n++) {
    const [a, b] = [n ? `cinza_r${n}_${q}` : `cinza_${q}`, `cinza_r${n + 1}_${q}`]; const k = muda(tudo, a, b); assert.ok(k <= 13, `${b}: ${k}`);
    if (!q.startsWith('golpe')) assert.ok(k >= 9, `${b}: ${k}`);
  }
});

test('o cabo emenda sem degrau', () => {
  const reto = (n, pega) => { const m = tudo[n]; assert.deepEqual(pega(m, 0).map((c) => c !== '.'), pega(m, 31).map((c) => c !== '.'), n); };
  for (const n of serie('cabo_', 4)) reto(n, (m, y) => m[y]);
});

test('kobold: o rosto e a aba são mais claros que o corpo; salamandra: a cabeça é mais clara que o lombo', () => {
  const luz = (h) => [1, 3, 5].reduce((s, i) => s + parseInt(h.slice(i, i + 2), 16), 0) / 3;
  const media = (m, x0, y0, x1, y1) => { let s = 0; let n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (corpo(m[y][x])) { s += luz(PALETA[m[y][x]]); n++; } return s / n; };
  const k = quadrosDasMinas().kobold_0; const topo = k.findIndex((l) => l.some(corpo)); assert.ok(media(k, 20, topo, 40, 38) > media(k, 5, 38, 40, 54) + 25);
  const s = quadrosDoRio().salamandra_fogo_0; assert.ok(media(s, 45, 20, 58, 34) > media(s, 18, 24, 26, 34) + 15);
});

test('o rastro de fogo tem línguas de beira rosa para passar por cima da horda, uma por círculo no rastro e mais na poça', () => {
  const feitas = {};
  const cena = { textures: { exists: (k) => k in feitas, createCanvas(k, l, a) { const f = feitas[k] = { l, a, px: null }; const ctx = { createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (i) => { f.px = i.data; }, fillRect() {}, set fillStyle(_) {} }; return { getContext: () => ctx, add() {}, refresh() {} }; } } };
  const cheios = (k) => { const { px } = feitas[k]; let n = 0; let rosa = 0; for (let i = 0; i < px.length; i += 4) if (px[i + 3]) { n++; if (px[i] === 255 && px[i + 1] === 79 && px[i + 2] === 154) rosa++; } return [n / QUADROS_DE_FOGO, rosa / QUADROS_DE_FOGO]; };
  const [, , rastro] = pintarRastro(cena, 11); const [, , poca] = pintarRastro(cena, 16); assert.equal(new Set([rastro, poca]).size, 2);
  const [a, ra] = cheios(rastro); const [b, rb] = cheios(poca); assert.ok(ra > 8 && a < 90, `${a} ${ra}`); assert.ok(rb > ra * 3 && b < 400, `${b} ${rb}`);
});
