import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { SONS, LUGARES, variacoes } from '../src/dados/sons.js';
import { DA_FORJA } from '../src/dados/sonsDaForja.js';
import { MUSICA } from '../src/dados/musica.js';
import { CHEFES } from '../src/dados/chefes.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { ALVO, fabricar, fabricarEco, sonoridade, TAXA } from '../src/som/oficina.js';
import { agendarPasso } from '../src/sistemas/musica.js';
import { borbulhar } from '../src/sistemas/som.js';

// Os nomes combinados com quem faz a maré, os inimigos, os chefes e a Bigorna.
const COMBINADOS = ['mareAvisa', 'mareSobe', 'mareDesce', 'queimaNaLava', 'temperaFaisca', 'temperaAcende', 'koboldCava', 'koboldSalta', 'pavioAcende', 'barrilChuta', 'barrilExplode', 'vagoneteApita', 'vagonetePassa',
  'salamandraRastro', 'magmaParte', 'pocaChia', 'vermeEngole', 'vermeEngasga', 'vermeRacha', 'chefe_mergulho2', 'chefe_boca', 'chefe_cuspe', 'chefe_anel', 'titaCresce', 'titaEncolhe', 'titaBebe', 'chefe_punho', 'chefe_palmada', 'chefe_bebe', 'chefe_explode', 'bigornaSurge', 'bigornaBate'];
const LUGAR = ['minas', 'rio'].flatMap((id) => [`passo_${id}`, `chao_${id}`, `detalhe_${id}`]);
const NOVOS = Object.keys(DA_FORJA);
const pico = (c) => c.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
const forca = (c, de, ate) => { let s = 0; let n = 0; for (let i = Math.floor(de * TAXA); i < ate * TAXA; i++, n++) s += (c[i] ?? 0) ** 2; return s / n; };

test('todo som da Forja existe com o nome combinado, e nada no jogo toca um nome sem receita', () => {
  for (const id of [...COMBINADOS, ...LUGAR, 'passo_quente', 'borbulha_lava']) assert.ok(DA_FORJA[id], id);
  for (const id of ['kobold', 'barril', 'salamandra', 'magma', 'magminha']) assert.ok(SONS[`abate_${INIMIGOS[id]?.som ?? id}`], id);
  for (const id of ['verme', 'tita']) {
    const { pouso, queda, passada, ataques } = CHEFES[id];
    for (const som of [pouso, queda, passada.som]) assert.ok(DA_FORJA[som], `${id}: ${som}`);
    for (const a of ataques) if (a.id !== 'salva' && a.id !== 'socos') assert.ok(SONS[`chefe_${a.id}`], a.id); // a salva é o cuspe duas vezes, e os socos, o punho três
  }
  const faltam = [];
  for (const a of readdirSync('src', { recursive: true })) {
    if (!a.endsWith('.js')) continue;
    for (const [, id] of readFileSync(`src/${a}`, 'utf8').matchAll(/\btocar\('([A-Za-z_0-9]+)'/g)) if (!SONS[id]) faltam.push(`${id} em ${a}`);
  }
  assert.deepEqual(faltam, []);
});

test('os sons saem no volume pedido, sem estourar e sem buraco no começo', () => {
  for (const id of NOVOS) for (let k = 1; k <= Math.min(3, variacoes(SONS[id])); k++) {
    const r = SONS[id];
    const canais = fabricar(r, k);
    const p = Math.max(...canais.map(pico));
    assert.ok(p > 0.004 && p < 0.99, `${id}: pico ${p}`);
    assert.ok(Math.abs(sonoridade(canais) / (ALVO * r.v) - 1) < 0.15, `${id}: volume fora do pedido`);
    if (r.volta) continue;
    assert.ok(pico(canais[0].slice(0, TAXA * 0.14)) > p * 0.04, `${id}: demora a começar`);
    assert.ok(canais[0].length > r.d * TAXA * 0.2, `${id}: quase tudo é vazio`);
  }
});

test('o que é muito é baixinho, curto e varia', () => {
  for (const id of ['abate_kobold', 'abate_magma', 'abate_magminha', 'magmaParte', 'koboldCava', 'passo_minas', 'passo_rio', 'passo_quente']) {
    const r = SONS[id];
    assert.ok(variacoes(r) >= 5 && r.v <= 0.22 && r.d <= 0.45 && r.mono && !r.forte && r.gira >= 0.1, id);
  }
  assert.ok(SONS.abate_kobold.v < SONS.abate_goblin.v && SONS.abate_magma.v < SONS.abate_slime.v && SONS.abate_magminha.v < SONS.abate_magma.v);
  for (const id of ['chao_minas', 'chao_rio']) assert.ok(SONS[id].volta && SONS[id].v <= 0.065, id);
});

test('o que decide nunca é cortado e abre espaço na música', () => {
  for (const id of ['mareAvisa', 'mareSobe', 'temperaAcende', 'barrilExplode', 'vagoneteApita', 'vermeEngole', 'vermeEngasga', 'titaEncolhe', 'titaBebe', 'bigornaSurge', 'bigornaBate']) assert.ok(SONS[id].forte && SONS[id].abaixa > 0, id);
  // O aviso volta a cada 25 s: manda na mistura, mas fica bem abaixo de um chefe.
  assert.ok(SONS.mareAvisa.v > SONS.mareSobe.v && SONS.mareSobe.v > SONS.mareDesce.v && SONS.mareAvisa.v <= 0.6 && variacoes(SONS.mareAvisa) > 1);
  assert.ok(SONS.vermeEngasga.v >= 0.85);
});

test('a bigorna bate e cala: nada de metal que fica vibrando', () => {
  for (const [id, bate] of [['bigornaBate', 0], ['bigornaSurge', 0.86]]) for (let k = 1; k <= variacoes(SONS[id]); k++) {
    const [c] = fabricar(SONS[id], k);
    assert.ok(forca(c, bate + 0.25, bate + 0.4) < forca(c, bate, bate + 0.08) * 0.01, `${id} ${k}`);
  }
});

test('a voz de cada golpe dos dois guardiões acaba perto da hora em que ele cai', () => {
  for (const id of ['verme', 'tita']) for (const { id: ataque } of CHEFES[id].ataques) {
    if (ataque === 'salva' || ataque === 'socos') continue;
    const { aviso } = CHEFES[id][ataque];
    const dura = fabricar(SONS[`chefe_${ataque}`], 1)[0].length / TAXA;
    assert.ok(dura > aviso * 0.75 && dura < aviso + 0.95, `${ataque}: ${dura.toFixed(2)} s para um aviso de ${aviso}`);
  }
});

test('o eco das Minas volta logo e escuro; o do Rio, tarde', () => {
  const { minas, rio, gruta } = LUGARES;
  for (const l of [minas, rio]) for (const c of fabricarEco(l)) assert.ok(c.every(Number.isFinite));
  assert.ok(minas.cauda < rio.cauda && minas.paredes[0][0] < rio.paredes[0][0] && minas.brilho < gruta.brilho && rio.brilho < gruta.brilho);
});

test('as bolhas usam uma voz só, que cresce com a maré e some fora da Forja', () => {
  let vozes = 0;
  const alvos = [];
  let parou = 0;
  const no = { connect: (o) => o };
  const m = { efeitos: no, ctx: { currentTime: 0,
    createBufferSource: () => { vozes++; return { ...no, start() {}, stop() { parou++; } }; },
    createGain: () => ({ ...no, gain: { value: 0, setTargetAtTime: (v) => alvos.push(v) } }) } };
  borbulhar(0, m, {});
  assert.equal(vozes, 0, 'sem lava, nenhuma voz');
  for (const f of [0.2, 0.2, 0.6, 1]) borbulhar(f, m, {});
  assert.equal(vozes, 1);
  assert.deepEqual(alvos, [0.2, 0.6, 1]);
  borbulhar(0, m, {});
  borbulhar(0, m, {});
  assert.equal(parou, 1);
  assert.equal(alvos.at(-1), 0);
});

/** O que a trilha agenda em quatro compassos: [forma, altura, hora]. */
function toques(c) {
  const lista = [];
  const no = () => new Proxy({}, { get: (_, k) => (k === 'connect' ? (o) => o : k === 'gain' || k === 'frequency' || k === 'Q' ? { setValueAtTime(v) { lista.push(v); }, exponentialRampToValueAtTime() {} } : () => {}), set: () => true });
  const ctx = { createGain: no, createBiquadFilter: no, createOscillator: no, createBufferSource: no };
  for (let i = 0; i < 64; i++) agendarPasso({ ctx, musica: {}, ruido: null }, i, i * 0.1, 0.1, c);
  return lista;
}

test('a Forja tem a sua batida, ainda mais pesada com o guardião, e só dentro dela', () => {
  for (const andar of ['minas', 'rio']) {
    const l = MUSICA.lugares[andar];
    for (const d of [l.quando, l.contra.quando, l.chefe.quando, ...l.baixo, l.bumbo, l.caixa, l.chimbal]) assert.equal(d.length, 16);
    const mais = (c) => toques({ ...c, andar }).length - toques(c).length;
    assert.ok(mais({ perigo: 0.5 }) > toques({ perigo: 0.5, andar: 'forte' }).length - toques({ perigo: 0.5 }).length, 'mais rítmica que o Forte');
    assert.ok(mais({ perigo: 0.5, chefe: true }) > mais({ perigo: 0.5 }), 'com o guardião, bate mais');
    assert.equal(toques({ perigo: 0.05, andar }).length, toques({ perigo: 0.05 }).length, 'com a sala vazia, só a harpa');
    assert.deepEqual(toques({ perigo: 0, andar, cena: 'titulo' }), toques({ perigo: 0, cena: 'titulo' }), 'no título, a trilha de sempre');
    // Nada de nota aguda que fique: todo toque de bigorna é curto e grave.
    for (const t of [...l.toques, ...l.contra.toques, ...l.chefe.toques]) assert.ok(t.f <= 900 && (t.o !== 'triangle' || t.d <= 0.08));
  }
});
