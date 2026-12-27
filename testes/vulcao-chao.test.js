import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { CELULA, COLUNAS as N, MEIOS_DO_VULCAO, RELEVOS, mapaDaLava } from '../src/sistemas/lava.js';
import { LAJE, LAVA, MARE, PASSOS } from '../src/dados/lava.js';
import { Mare } from '../src/entidades/Mare.js';
import { QUADROS_DA_LAJE, camadasDaLava, folhaDaLaje, nomesDaLava } from '../src/arte/lava.js';
import { PISOS } from '../src/arte/pisos.js';

const DT = 1 / 60;
const RESTO = N - 1;
const VIZINHOS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
const { degrau } = mapaDaLava('vulcao');

function cena(lava = 'vulcao') {
  const c = { jogador: { x: 0, y: 0, invulneravel: 0, passaPorCima: false, ferir() { c.feridas++; this.invulneravel = 0.5; return true; } }, feridas: 0, horda: { vivos: [] }, mundo: { avisar() {} }, danificar(e, d) { e.vida -= d; } };
  c.mare = new Mare(c);
  c.mare.vestirAndar = () => {};
  c.mare.entrarNoAndar({ lava });
  c.correr = (t, faz) => { for (let i = 0; i < Math.round(t / DT); i++) { c.mare.avancar(DT); faz?.(); } };
  return c;
}
/** Distância a pé, em px, de cada célula até a primeira que "chega", sem entrar em "fechada". */
function caminhos(chega, fechada = () => false) {
  const d = new Float64Array(N * N).fill(Infinity); const fila = [];
  degrau.forEach((k, i) => { if (chega(k)) { d[i] = 0; fila.push(i); } });
  for (let q = 0; q < fila.length; q++) {
    const o = fila[q]; const x = o % N; const y = (o - x) / N;
    for (const [a, b, p] of VIZINHOS) { const k = ((y + b) & RESTO) * N + ((x + a) & RESTO); if (fechada(degrau[k])) continue; const v = d[o] + p * CELULA; if (v < d[k] - 0.01) { d[k] = v; fila.push(k); } }
  }
  return d;
}
/** As ilhas com a lava até "alto": o tamanho e a maior roda que cabe em cada uma. */
function ilhas(alto) {
  const beira = caminhos((k) => k <= alto); const visto = new Uint8Array(N * N); const l = [];
  for (let i = 0; i < visto.length; i++) {
    if (visto[i] || degrau[i] <= alto) continue;
    const pilha = [i]; visto[i] = 1; let area = 0; let roda = 0;
    while (pilha.length) { const o = pilha.pop(); area++; roda = Math.max(roda, beira[o]); const x = o % N; const y = (o - x) / N; for (const [a, b] of VIZINHOS.slice(0, 4)) { const k = ((y + b) & RESTO) * N + ((x + a) & RESTO); if (!visto[k] && degrau[k] > alto) { visto[k] = 1; pilha.push(k); } } }
    l.push({ area: area * CELULA * CELULA, roda });
  }
  return l;
}
const seca = (alto) => degrau.reduce((s, k) => s + (k > alto), 0) / degrau.length;

test('na cheia sobra perto de um terço do chão, e na maré maior, perto de um quinto', () => {
  assert.ok(Math.abs(seca(PASSOS) - 1 / 3) < 0.03, seca(PASSOS)); assert.ok(seca(PASSOS + 1) > 0.17 && seca(PASSOS + 1) < 0.23, seca(PASSOS + 1));
  assert.ok(seca(0) > 0.6, 'na baixa, dois terços do andar são seus');
});

test('do pior ponto dá para chegar ao seco a pé, na cheia comum e na maior', () => {
  for (const [alto, aviso] of [[PASSOS, 1.5], [PASSOS + 1, 3]]) {
    const d = caminhos((k) => k > alto, (k) => k === 0); let pior = 0;
    degrau.forEach((k, i) => { if (k > 0 && k <= alto) { assert.ok(d[i] < Infinity, 'preso'); pior = Math.max(pior, d[i]); } });
    assert.ok(0.3 + pior / 81 < aviso, `${alto}: ${(0.3 + pior / 81).toFixed(2)} s de ${aviso}`);
  }
});

test('nenhuma ilha é armadilha: na cheia, em volta de cada meio, cabe uma roda de 100 px; na maior, uma de 78', () => {
  assert.equal(ilhas(PASSOS).length, 1, 'na cheia comum, as pontes ligam as seis');
  for (const i of ilhas(PASSOS)) assert.ok(i.roda >= 100);
  const maior = ilhas(PASSOS + 1); assert.equal(maior.length, 6); for (const i of maior) assert.ok(i.roda >= 78 && i.area > 28000, JSON.stringify(i));
  const beira = caminhos((k) => k <= PASSOS); for (const [x, y] of MEIOS_DO_VULCAO.lugares) assert.ok(beira[(y / CELULA | 0) * N + (x / CELULA | 0)] >= MEIOS_DO_VULCAO.raio, `${x}, ${y}`);
});

test('na baixa dá para ir de qualquer ilha a qualquer outra, por mais de um caminho', () => {
  const ir = ([x, y], sem = null) => { const vis = new Uint8Array(N * N); const p = [(y >> 2) * N + (x >> 2)]; vis[p[0]] = 1; while (p.length) { const o = p.pop(); const cx = o % N; const cy = (o - cx) / N; for (const [a, b] of VIZINHOS.slice(0, 4)) { const k = ((cy + b) & RESTO) * N + ((cx + a) & RESTO); if (vis[k] || degrau[k] === 0 || sem?.(k)) continue; vis[k] = 1; p.push(k); } } return vis; };
  const { lugares, raio } = MEIOS_DO_VULCAO;
  for (let q = 0; q < lugares.length; q++) { // com uma ilha inteira fechada, as outras cinco ainda se alcançam
    const [fx, fy] = lugares[q]; const perto = (a, b) => Math.abs(((a - b + 1536) % 1024) - 512);
    const fecha = (k) => Math.hypot(perto((k % N) * 4, fx), perto((k >> 8) * 4, fy)) < raio + 30;
    const resto = lugares.filter((_, i) => i !== q); const vis = ir(resto[0], fecha);
    for (const [x, y] of resto) assert.ok(vis[(y >> 2) * N + (x >> 2)], `sem a ilha ${q}, não se chega a ${x}, ${y}`);
  }
});

test('ilhaPerto dá o meio da ilha mais perto, também depois da emenda do mapa', () => {
  const { mare } = cena(); const a = mare.ilhaPerto(5, 5); assert.ok(Math.hypot(a.x, a.y) < 3); assert.equal(a.raio, 100);
  const b = mare.ilhaPerto(1024 * 3 + 5, -2048); assert.ok(Math.hypot(b.x - 3072, b.y + 2048) < 3); assert.ok(mare.seco(b.x, b.y));
  assert.equal(cena('rio').mare.ilhaPerto(0, 0), null);
});

test('o chão seguro: seca na hora, vale para tudo que pergunta, e acaba', () => {
  const c = cena(); const { mare } = c; mare.forcar('cheia'); c.correr(5); mare.segurar(99);
  let p = null; for (let i = 0; i < 4000 && !p; i++) { const q = { x: (i * 37) % 1024, y: (i * 91) % 1024 }; if (mare.emLava(q.x, q.y) && mare.beira(q.x, q.y) > 56) p = q; }
  assert.ok(mare.secar(p.x, p.y, 34, 4)); c.correr(LAJE.abre + 0.05);
  assert.ok(!mare.emLava(p.x, p.y) && !mare.emLava(p.x + 32, p.y) && mare.emLava(p.x + 36, p.y));
  assert.ok(mare.vaiAlagar(p.x, p.y), 'ela acaba: quem pergunta pelo futuro ouve que alaga');
  assert.ok(Math.abs(mare.beira(p.x, p.y) - 34) < 1 && Math.abs(mare.beira(p.x + 44, p.y) - 10) < 1);
  const s = mare.secoPerto(p.x + 50, p.y, 200, 6); assert.ok(Math.hypot(s.x - p.x, s.y - p.y) <= 28 && !mare.emLava(s.x, s.y));
  assert.ok(mare.seco((s.f = mare.secoPerto(p.x + 50, p.y, 300, 6, true)).x, s.f.y), 'o que nasce para ficar não nasce numa laje');
  Object.assign(c.jogador, { x: p.x, y: p.y - 6 }); c.correr(3); assert.equal(c.feridas, 0);
  c.correr(1.2); assert.ok(mare.emLava(p.x, p.y)); assert.ok(c.feridas > 0); assert.ok(LAVA.dano > 0);
});

test('até doze lajes; a décima terceira toma o lugar da que ia acabar antes; andar novo as tira', () => {
  const c = cena(); const { mare } = c;
  for (let i = 0; i < 13; i++) mare.secar(i * 200, 0, 30, 5 + i);
  c.correr(0.3); assert.equal(mare.lajes.filter((l) => l.r > 0).length, LAJE.quantos); assert.ok(!mare.lajeEm(0, 0) && mare.lajeEm(2400, 0));
  mare.entrarNoAndar({ lava: 'rio' }); assert.ok(!mare.temLaje && !mare.lajeEm(2400, 0));
  mare.entrarNoAndar({}); assert.equal(mare.secar(0, 0, 30, 5), false, 'sem lava, não há o que secar');
});

test('a maré maior: só passa da marca depois de um aviso inteiro, e desligada volta ao comum', () => {
  const c = cena(); const { mare } = c;
  const marca = [...degrau].findIndex((k) => k === PASSOS + 1); const p = { x: mare.ox + (marca % N) * 4 + 2, y: mare.oy + (marca >> 8) * 4 + 2 };
  mare.forcar('cheia', 3); c.correr(2.7); mare.maior(true); // pedida com a comum já subindo
  assert.ok(!mare.vaiAlagar(p.x, p.y)); c.correr(2); assert.equal(mare.nivel, 1, 'a de agora fica na marca que avisou');
  c.correr(7); assert.equal(mare.fase, 'baixa'); assert.ok(mare.vaiAlagar(p.x, p.y) && !mare.seco(p.x, p.y));
  mare.forcar('aviso', 0.5); assert.ok(mare.resta >= 3); c.correr(3 + MARE.sobe * 1.25 + 0.1); assert.equal(mare.passo, PASSOS + 1); assert.ok(mare.emLava(p.x, p.y));
  mare.maior(false); assert.equal(mare.fase, 'desce'); c.correr(1); assert.ok(!mare.emLava(p.x, p.y));
  for (const lava of ['minas', 'rio']) { const o = cena(lava); o.mare.maior(true); o.mare.forcar('cheia'); o.correr(5); assert.equal(o.mare.nivel, 1, `${lava} não tem maré maior`); }
});

test('a pintura bate com a conta nos seis degraus, e a maré maior tem o contorno dela', () => {
  const { niveis, contorno, contornoMaior, leito, brasas } = camadasDaLava('vulcao'); assert.equal(niveis.length, PASSOS + 2);
  for (let k = 0; k < niveis.length; k++) {
    let fora = 0; for (let i = 0; i < N * N; i++) { const c = niveis[k][((i >> 8) * CELULA + 2) * 1024 + (i % N) * CELULA + 2]; if ((c >= 13 && c <= 21) !== degrau[i] <= k) fora++; }
    assert.ok(fora < 4, `${k}: ${fora}`);
  }
  assert.ok(contornoMaior.includes(24) && contorno.includes(24)); for (const l of [leito, brasas, ...niveis]) assert.ok(!l.includes(24) && !l.includes(25) && !l.includes(29), 'rosa só no aviso');
  assert.ok(nomesDaLava('vulcao').contornoMaior && !nomesDaLava('rio').contornoMaior);
  assert.ok(PISOS.vulcao && RELEVOS.vulcao.maior);
});

test('a laje é azul só na beira, nunca rosa, e tem um desenho para cada momento', () => {
  let px = null; const quadros = [];
  const textures = { exists: () => false, createCanvas: (_, l, a) => ({ getContext: () => ({ createImageData: () => ({ data: (px = new Uint8ClampedArray(l * a * 4)) }), putImageData() {} }), refresh() {}, add: (...q) => quadros.push(q) }) };
  folhaDaLaje({ textures }, 34); const lado = 82; assert.equal(quadros.length, Object.keys(QUADROS_DA_LAJE).length);
  const cor = (q, x, y) => { const o = (y * lado * 5 + q * lado + x) * 4; return (px[o] << 16) | (px[o + 1] << 8) | px[o + 2]; };
  let azuis = 0; for (let y = 0; y < lado; y++) for (let x = 0; x < lado * 5; x++) { const c = cor(0, x, y); assert.notEqual(c, 0xff4f9a); if (c === 0x9ff4ff) { azuis++; const d = Math.hypot((x % lado) - 40.5, y - 40.5); assert.ok(d > 28 && d < 37); } }
  assert.ok(azuis > 200);
});

test('as Minas e o Rio saíram iguais, ponto por ponto, aos da parte 1', () => {
  const h = createHash('sha1');
  for (const t of ['minas', 'rio']) { const c = camadasDaLava(t); for (const l of [c.leito, c.brasas, c.contorno, ...c.niveis]) h.update(l); const m = mapaDaLava(t); h.update(m.degrau); m.beiras.forEach((b) => h.update(b)); }
  assert.equal(h.digest('hex'), 'a5ccad89d9adb9a569c361cc89ae9cae38b337dd');
});
