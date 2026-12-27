import test from 'node:test';
import assert from 'node:assert/strict';
import { montarDesenhos, letrasDesconhecidas } from '../src/arte/desenhos.js';
import { familiaDe } from '../src/arte/folhas.js';
import { PALETA } from '../src/arte/paleta.js';
import { PISOS, prepararPisos } from '../src/arte/pisos.js';
import { ENFEITES_DO_ANDAR } from '../src/arte/enfeites.js';
import { prepararGelo } from '../src/arte/gelo.js';
import { gerarEfeitosDeGelo } from '../src/arte/efeitosDeGelo.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { pinheiroEm } from '../src/arte/urso.js';
import { mascaraDoGelo } from '../src/sistemas/gelo.js';

const desenhos = montarDesenhos();
const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);
const medida = (nome) => { assert.ok(desenhos[nome], `falta ${nome}`); return [desenhos[nome][0].length, desenhos[nome].length]; };

/** Texturas de mentira: guardam os pixels para o teste olhar. */
function cenaDeMentira() {
  const feitas = {}; let criadas = 0;
  return { feitas, get criadas() { return criadas; }, textures: { exists: (k) => k in feitas, createCanvas(k, l, a) {
    criadas++; const d = new Uint8ClampedArray(l * a * 4); feitas[k] = { l, a, d, quadros: 0 };
    return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (im) => d.set(im.data) }), add() { feitas[k].quadros++; }, refresh() {} };
  } } };
}
const luz = ([r, g, b]) => { const c = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * c(r) + 0.7152 * c(g) + 0.0722 * c(b); };
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const rgb = (c) => (typeof c === 'number' ? [c >> 16, (c >> 8) & 255, c & 255] : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));

test('os quatro inimigos têm todos os quadros, do tamanho combinado', () => {
  const tipos = { slimeGlacial: [[42, 36], 3], lobo: [[64, 48], 4], peixe: [[56, 40], 4], ondina: [[50, 60], 4] };
  for (const [id, [tela, ataques]] of Object.entries(tipos)) {
    for (const n of [...serie(`${id}_`, 8), ...serie(`${id}_a`, ataques), ...serie(`${id}_m`, 4)]) { assert.deepEqual(medida(n), tela, n); assert.deepEqual(medida(`${n}_e`), tela, `${n}_e`); }
    for (const n of serie(`${id}_s`, 4)) assert.deepEqual(medida(n), tela, n);
  }
});

test('o pé de cada inimigo fica na linha do chão da ficha', () => {
  const chao = { slimeGlacial: 33, lobo: 45, peixe: 36, ondina: 54 };
  for (const [id, linha] of Object.entries(chao)) {
    const pes = serie(`${id}_`, 8).map((n) => desenhos[n].findLastIndex((l) => l.some((c) => c !== '.' && c !== '_')));
    assert.ok(Math.abs(Math.max(...pes) - linha) <= 3, `${id}: ${Math.max(...pes)}`);
  }
});

test('os chefes têm todas as poses e as peças soltas', () => {
  const urso = { anda: 8, morte: 5, patada_aviso: 2, patada: 3, investida_aviso: 2, investida: 4, teto_aviso: 2, teto: 3, caido: 2 };
  const serpente = { anda: 8, morte: 5, travessia_aviso: 2, travessia: 2, jatos_aviso: 2, jatos: 3, aperto_aviso: 2, aperto: 2, mergulho_aviso: 2, mergulho: 2, encalhada: 2 };
  for (const [id, poses, tela] of [['urso', urso, [188, 154]], ['serpente', serpente, [150, 140]]]) for (const [pose, n] of Object.entries(poses)) {
    assert.deepEqual(nomesDaPose(id, pose), serie(`${id}_${pose}_`, n));
    for (const q of serie(`${id}_${pose}_`, n)) assert.deepEqual(medida(q), tela, q);
  }
  // Ataques que usam a pose de outro
  assert.deepEqual(nomesDaPose('urso', 'muro'), nomesDaPose('urso', 'patada'));
  assert.deepEqual(nomesDaPose('urso', 'rugido_aviso'), nomesDaPose('urso', 'teto_aviso'));
  assert.deepEqual(nomesDaPose('serpente', 'cruz_aviso'), nomesDaPose('serpente', 'travessia_aviso'));
  for (const n of serie('urso_pinheiro_', 3)) assert.deepEqual(medida(n), [44, 52]);
  for (const n of [...serie('serpente_corpo_', 3), 'serpente_rabo']) assert.deepEqual(medida(n), [40, 40]);
});

test('o pinheiro fica fincado nas costas em toda pose, e some quando o Urso cai', () => {
  for (const nome of Object.keys(desenhos).filter((n) => /^urso_(?!pinheiro)/.test(n))) {
    const p = pinheiroEm(nome);
    if (/caido/.test(nome) || nome === 'urso_morte_4') { assert.equal(p, null, nome); continue; }
    const m = desenhos[nome]; const x = 94 + p.x; const y = 77 + p.y;
    assert.ok([0, 2, 4, 6].some((k) => (m[y + k]?.[x] ?? '.') !== '.'), `${nome}: pé solto no ar`);
    assert.ok(y > 40 && y < 146, nome);
  }
  assert.equal(pinheiroEm('nada'), null);
  assert.equal(pinheiroEm('urso_anda_0'), pinheiroEm('urso_anda_0')); // o mesmo objeto: nada criado por quadro
});

test('nenhum desenho novo encosta no lado de cima ou fica cortado de lado', () => {
  for (const n of Object.keys(desenhos).filter((k) => /^(slimeGlacial|lobo|peixe|ondina|urso|serpente)_/.test(k) && !/morte|_m\d|corpo|rabo|_e$/.test(k))) {
    const m = desenhos[n]; const firme = (c) => c !== '.' && c !== '_' && c !== 'K';
    const lados = m.filter((l) => firme(l[0]) || firme(l[l.length - 1])).length;
    assert.ok(m[0].filter(firme).length <= 1, `${n} em cima`); assert.ok(lados <= 3, `${n} de lado: ${lados}`);
  }
});

test('as peças do chão e os enfeites existem', () => {
  const tamanhos = { bloco_0: [40, 48], bloco_1: [40, 48], bloco_m0: [40, 48], bloco_m1: [40, 48], bloco_m2: [40, 48], faisca_gelo: [9, 9] };
  for (let i = 0; i < 4; i++) Object.assign(tamanhos, { [`buraco_${i}`]: [44, 28], [`lascas_${i}`]: [34, 22], [`lume_${i}`]: [18, 18] });
  for (const [n, t] of Object.entries(tamanhos)) assert.deepEqual(medida(n), t, n);
  for (const e of ['estalagmite', 'ossadaNoGelo', 'treno', 'mochila', 'bolhas', 'peixesParados', 'remo', 'barco']) medida(`chao_${e}`);
  assert.equal(ENFEITES_DO_ANDAR.gruta.length, 8); assert.equal(ENFEITES_DO_ANDAR.lago.length, 8);
});

test('os bichos das Geleiras vêm em folhas à parte e só usam letras da paleta', () => {
  assert.deepEqual(letrasDesconhecidas(desenhos), []);
  for (const [n, id] of [['lobo_0', 'geleiras'], ['ondina_a0_e', 'geleiras'], ['urso_anda_0', 'urso'], ['serpente_corpo_0', 'serpente']]) assert.equal(familiaDe(n), id);
  for (const n of ['bloco_0', 'buraco_0', 'lascas_0', 'lume_0', 'faisca_gelo']) assert.equal(familiaDe(n), undefined, n); // peças que a cena cria em qualquer andar
});

test('rosa só nos olhos de quem ataca', () => {
  for (const [n, m] of Object.entries(desenhos)) {
    if (!/^(slimeGlacial|lobo|peixe|ondina|urso|serpente|bloco|buraco|lascas|lume|chao_)/.test(n) || /_aviso_|_a\d|(patada|investida|teto|travessia|jatos|aperto|mergulho)_\d/.test(n)) continue;
    assert.ok(!m.some((l) => l.some((c) => '456'.includes(c))), n);
  }
});

test('os inimigos se separam da neve pelo contorno e do gelo pelo corpo', () => {
  const neve = PISOS.gruta.cores.slice(1, 6).map(rgb); const gelo = PISOS.lago.cores.slice(0, 4).map(rgb);
  const media = (l) => [0, 1, 2].map((i) => l.reduce((s, c) => s + c[i], 0) / l.length);
  const [N, G] = [media(neve), media(gelo)]; const K = rgb(PALETA.K);
  assert.ok(contraste(K, N) >= 3, `contorno na neve: ${contraste(K, N)}`);
  for (const id of ['slimeGlacial', 'lobo', 'peixe', 'ondina']) {
    const m = desenhos[`${id}_0`]; let claros = 0; let total = 0;
    for (const l of m) for (const c of l) if (c !== '.' && c !== '_' && c !== 'K') { total++; if (contraste(rgb(PALETA[c]), G) >= 3) claros++; }
    assert.ok(claros / total > 0.5, `${id} no gelo: ${(claros / total).toFixed(2)}`);
  }
});

test('os pisos ficam nos tons combinados e fecham a cada 256 px', () => {
  const soma = (c) => rgb(c).reduce((a, b) => a + b, 0);
  for (const [id, de, ate] of [['gruta', 0x3c4660, 0x7886a8], ['lago', 0x16304c, 0x2c587c]]) {
    assert.equal(PISOS[id].cores.length, 9);
    for (const c of PISOS[id].cores) assert.ok(soma(c) >= soma(de) && soma(c) <= soma(ate), `${id} ${c.toString(16)}`);
    const m = PISOS[id].desenho(); assert.equal(m.length, 65536);
    // Na emenda, os vizinhos mudam tanto quanto no meio
    const troca = (a, b) => { let n = 0; for (let y = 0; y < 256; y++) n += m[y * 256 + a] !== m[y * 256 + b]; return n; };
    assert.ok(troca(255, 0) <= Math.max(troca(100, 101), troca(180, 181), troca(40, 41)) + 25, `${id}: emenda à vista`);
  }
  const cena = cenaDeMentira(); prepararPisos(cena, 'gruta');
  assert.ok(cena.feitas.piso_gruta_degelo, 'versão do Degelo');
});

const D = 1024;
const bola = () => { // um trilho em diagonal que atravessa a emenda e uma ilha que cai em cima dela
  const m = new Uint8Array(65536);
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) m[y * 256 + x] = ((x + y) & 255) < 16 ? 1 : 0;
  return m;
};

test('a textura do gelo segue a máscara, com a borda clara só na fronteira, e emenda nos quatro lados', () => {
  for (const [tipo, mascara, alvo] of [['trilhos', mascaraDoGelo('trilhos') ?? bola(), 1], ['ilhas', mascaraDoGelo('ilhas') ?? bola().map((v) => 1 - v), 0]]) {
    const cena = cenaDeMentira();
    assert.equal(prepararGelo(cena, tipo, mascara), `gelo_${tipo}`);
    assert.equal(prepararGelo(cena, tipo, mascara), `gelo_${tipo}`); assert.equal(cena.criadas, 1, 'não refaz');
    const { l, a, d } = cena.feitas[`gelo_${tipo}`]; assert.deepEqual([l, a], [D, D]);
    const cheio = (x, y) => d[(((y & 1023) * D) + (x & 1023)) * 4 + 3] === 255;
    const igual = (x, y) => { for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) if (mascara[((y + j) & 255) * 256 + ((x + i) & 255)] !== mascara[y * 256 + x]) return false; return true; };
    let erros = 0; let bordas = 0;
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      if (!igual(x, y)) continue;
      const dentro = mascara[y * 256 + x] === alvo; const px = x * 4 + 2; const py = y * 4 + 2;
      if (cheio(px, py) !== dentro) erros++;
      if (tipo === 'trilhos' && dentro) { const o = (py * D + px) * 4; if (d[o] > 180) bordas++; } // borda no meio do gelo
    }
    assert.equal(erros, 0, `${tipo}: fora da máscara`); assert.equal(bordas, 0, `${tipo}: borda longe da fronteira`);
    // Emenda: a primeira e a última coluna concordam sobre onde há desenho, fora 1 ou 2 px de contorno
    let vert = 0; let horiz = 0; for (let k = 0; k < D; k++) { vert += cheio(0, k) !== cheio(D - 1, k); horiz += cheio(k, 0) !== cheio(k, D - 1); }
    assert.ok(vert < 40 && horiz < 40, `${tipo}: emenda ${vert} ${horiz}`);
  }
});

test('as texturas soltas têm as medidas combinadas, e as faixas emendam na horizontal', () => {
  const cena = cenaDeMentira(); gerarEfeitosDeGelo(cena);
  const pedido = { pista: [160, 36], faixa_racha: [128, 70], faixa_agua: [128, 70], faixa_brilha: [128, 70], faixa_gelo: [128, 70], ilha_partida: [144, 104], sombra_serpente: [260, 56] };
  for (const [chave, [l, a]] of Object.entries(pedido)) {
    const t = cena.feitas[chave]; assert.ok(t, chave); assert.deepEqual([t.l, t.a], [l, a], chave);
    for (let o = 0; o < t.d.length; o += 4) assert.ok(!(t.d[o] > 200 && t.d[o + 1] < 120 && t.d[o + 2] > 100), `${chave}: rosa`);
    if (!/^faixa_(agua|brilha|gelo)$/.test(chave)) continue;
    const muda = (x, x2) => { let n = 0; for (let y = 0; y < a; y++) for (let c = 0; c < 4; c++) n += Math.abs(t.d[(y * l + x) * 4 + c] - t.d[(y * l + x2) * 4 + c]); return n; };
    const comum = []; for (let x = 0; x < l - 1; x++) comum.push(muda(x, x + 1));
    assert.ok(muda(l - 1, 0) <= Math.max(...comum) * 1.05, `${chave}: emenda à vista`);
  }
});
