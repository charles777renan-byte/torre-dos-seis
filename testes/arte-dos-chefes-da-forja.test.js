// A arte do Verme das Minas e do Titã de Magma: poses, medidas, pontos e o que fica no chão.
import test from 'node:test';
import assert from 'node:assert/strict';
import { quadrosDoVerme, vermeEm, MEDIDAS_DO_VERME } from '../src/arte/verme.js';
import { quadrosDoTita, titaEm, MEDIDAS_DO_TITA } from '../src/arte/tita.js';
import { PALETA } from '../src/arte/paleta.js';
import { FAMILIAS, montarFolha, familiaDe } from '../src/arte/folhas.js';
import { nomesDaPose } from '../src/arte/chefes.js';

const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);
const cheio = (c) => c !== undefined && c !== '.' && c !== '_';
const DO_TITA = { anda: 8, punho_aviso: 2, punho: 3, palmada_aviso: 2, palmada: 3, bebe_aviso: 2, bebe: 4, explode_aviso: 4, explode: 3, encolhido: 3, morte: 5 };
const POSES = {
  verme: { anda: 8, mergulho2_aviso: 5, mergulho2: 5, boca_aviso: 3, boca: 4, cuspe_aviso: 3, cuspe: 3, anel_aviso: 3, anel: 3, engasgado: 4, morte: 5 },
  tita: { ...DO_TITA, ...Object.fromEntries(Object.entries(DO_TITA).map(([p, n]) => [`grande_${p}`, n])) },
};
const PECAS = { ...Object.fromEntries([...serie('verme_gomo_', 3), 'verme_gomo_sombra'].map((n) => [n, [44, 44]])), ...Object.fromEntries(serie('verme_buraco_', 3).map((n) => [n, [96, 52]])), ...Object.fromEntries(serie('verme_racha_', 4).map((n) => [n, [40, 28]])), ...Object.fromEntries(serie('verme_pedra_', 4).map((n) => [n, [30, 30]])), verme_rabo: [64, 44], verme_cabeca: [72, 44] };
const desenhos = { ...quadrosDoVerme(), ...quadrosDoTita() };
const TELA = { verme: MEDIDAS_DO_VERME, tita: MEDIDAS_DO_TITA };

test('as poses têm os nomes que o jogo procura, na ordem da animação e todas na mesma medida', () => {
  let total = Object.keys(PECAS).length;
  for (const [id, poses] of Object.entries(POSES)) for (const [pose, n] of Object.entries(poses)) {
    assert.deepEqual(nomesDaPose(id, pose), serie(`${id}_${pose}_`, n), `${id} ${pose}`); total += n;
    for (const q of serie(`${id}_${pose}_`, n)) assert.deepEqual([desenhos[q][0].length, desenhos[q].length], [TELA[id].largura, TELA[id].altura], q);
  }
  for (const [n, t] of Object.entries(PECAS)) assert.deepEqual([desenhos[n][0].length, desenhos[n].length], t, n);
  assert.equal(Object.keys(desenhos).length, total, 'nada sobra sem uso');
});

test('só cores da paleta, nenhum rosa nem vermelho de herói, e nenhum quadro repetido', () => {
  const vistos = new Map();
  for (const [n, m] of Object.entries(desenhos)) {
    for (const c of new Set(m.flat())) { assert.ok(c === '.' || PALETA[c], `${n}: ${c}`); assert.ok(!'456qrRpM'.includes(c), `${n} tem ${c}`); }
    const s = m.map((l) => l.join('')).join('\n'); assert.ok(!vistos.has(s), `${n} é igual a ${vistos.get(s)}`); vistos.set(s, n);
  }
});

test('nada fica cortado pela borda do quadro', () => {
  const corpo = (c) => cheio(c) && c !== 'K';
  for (const [n, m] of Object.entries(desenhos)) {
    const conta = [m[0], m[m.length - 1], m.map((l) => l[0]), m.map((l) => l[l.length - 1])].map((l) => l.filter(corpo).length);
    assert.ok(Math.max(...conta) <= (/buraco|racha/.test(n) ? 4 : 1), `${n}: ${conta}`); // as rachas do chão podem chegar até a borda
  }
});

test('o buraco e os pés não saem do lugar, e a sombra está no chão', () => {
  const [bx, by] = [120, 78 + MEDIDAS_DO_VERME.buraco[1]];
  for (const n of Object.keys(desenhos).filter((k) => /^verme_(anda|mergulho2|boca|cuspe|anel|engasgado|morte)_/.test(k))) for (const x of [bx - 26, bx, bx + 26]) assert.ok(cheio(desenhos[n][by + 6 - Math.abs(x - bx) / 10 | 0][x]), `${n}: sem beira em ${x}`);
  for (const id of ['tita_anda_', 'tita_grande_anda_']) {
    const pe = serie(id, 8).map((n) => desenhos[n].findLastIndex((l) => l.some(cheio))); assert.ok(Math.max(...pe) - Math.min(...pe) <= 1, `${id}: ${pe}`);
    for (const n of serie(id, 8)) assert.ok(desenhos[n].flat().includes('_'), n);
  }
});

test('os pontos da boca, da mão e do peito caem em cima do desenho', () => {
  const perto = (n, [x, y], r = 5) => { const m = desenhos[n]; const [cx, cy] = [m[0].length / 2 + x, m.length / 2 + y]; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (cheio(m[Math.round(cy + j)]?.[Math.round(cx + i)])) return true; return false; };
  for (const n of Object.keys(desenhos)) {
    if (n.startsWith('verme_')) { const p = vermeEm(n); assert.equal(p, vermeEm(n)); if (p) assert.ok(perto(n, [p.x, p.y]), n); else assert.ok(PECAS[n] || /aviso_4|morte_4/.test(n), n); continue; }
    const p = titaEm(n); assert.equal(p, titaEm(n)); if (/morte_[2-4]/.test(n)) { assert.equal(p, null); continue; }
    for (const q of ['punho', 'peito', 'boca']) assert.ok(perto(n, p[q]), `${n} ${q}`);
  }
  assert.equal(vermeEm(undefined) ?? null, null); assert.equal(titaEm(undefined) ?? null, null);
});

test('os gomos emendam: no passo combinado, a fila não abre fresta', () => {
  for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
    const [m, o] = [desenhos[`verme_gomo_${a}`], desenhos[`verme_gomo_${b}`]]; const p = MEDIDAS_DO_VERME.passoDoGomo;
    for (let y = 12; y < 32; y++) for (let x = 22; x < 22 + p; x++) assert.ok(cheio(m[y][x]) || cheio(o[y][x - p]), `${a} e ${b} em ${x},${y}`);
  }
});

test('cada chefe é uma família do operário e cabe na folha dela', () => {
  for (const id of ['verme', 'tita']) { assert.ok(FAMILIAS[id]); assert.equal(familiaDe(`${id}_anda_0`), id); assert.ok(montarFolha(id).altura <= 2048); }
});
