// A arte da Fênix Negra, do ovo e de Rai: poses, medidas, cores, pontos e o que tem de se ver no chão escuro do vulcão.
import test from 'node:test';
import assert from 'node:assert/strict';
import { quadrosDaFenix, fenixEm, MEDIDAS_DA_FENIX } from '../src/arte/fenix.js';
import { quadrosDeRai, PRESAS_DE_RAI } from '../src/arte/rai.js';
import { PALETA } from '../src/arte/paleta.js';
import { montarFolha, familiaDe } from '../src/arte/folhas.js';
import { nomesDaPose } from '../src/arte/chefes.js';

const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);
const cheio = (c) => c !== undefined && c !== '.' && c !== '_';
const AVE = { anda: 8, rasante2_aviso: 2, rasante2: 3, penas_aviso: 2, penas: 3, mergulho3_aviso: 2, mergulho3: 3, grito_aviso: 2, grito: 3, presa: 3 };
const POSES = { ...AVE, nasce: 4, morte: 5, ovo: 4, ovo_0: 4, ovo_1: 4, ovo_2: 4, ovo_3: 4 };
const PECAS = { pena: [4, 26, 26], fincada: [2, 20, 30], fogo: [4, 30, 34], fogo_nasce: [2, 30, 34], fogo_some: [2, 30, 34], sombra: [2, 120, 26] };
const fenix = quadrosDaFenix(); const rai = quadrosDeRai();
const { largura, altura, pes } = MEDIDAS_DA_FENIX;
const chao = altura / 2 + pes[1];
const texto = (m) => m.map((l) => l.join('')).join('\n');
const cor = (c) => [1, 3, 5].map((i) => parseInt(PALETA[c].slice(i, i + 2), 16));
const claro = (c) => { const [r, g, b] = cor(c); return (r * 3 + g * 6 + b) / 10; };

/** Só o que é do resgate: as poses de luta são conferidas com as dos outros heróis. */
const resgate = Object.fromEntries(Object.entries(rai).filter(([n]) => /^rai_(preso|acorda|retrato)/.test(n)));

test('as poses têm os nomes que o jogo procura, na ordem da animação e todas na mesma medida', () => {
  let total = 0;
  for (const [pose, n] of Object.entries(POSES)) {
    assert.deepEqual(nomesDaPose('fenix', pose), serie(`fenix_${pose}_`, n), pose); total += n;
    for (const q of serie(`fenix_${pose}_`, n)) assert.deepEqual([fenix[q][0].length, fenix[q].length], [largura, altura], q);
  }
  for (const [peca, [n, l, a]] of Object.entries(PECAS)) for (const q of serie(`fenix_${peca}_`, n)) { total++; assert.deepEqual([fenix[q][0].length, fenix[q].length], [l, a], q); }
  assert.equal(Object.keys(fenix).length, total, 'nada sobra sem uso');
});

test('só cores da paleta, nenhum rosa nem vermelho de herói na Fênix, e nenhum quadro repetido', () => {
  const vistos = new Map();
  for (const [n, m] of Object.entries({ ...fenix, ...resgate })) {
    for (const c of new Set(m.flat())) { assert.ok(c === '.' || PALETA[c], `${n}: ${c}`); assert.ok(!'456M'.includes(c), `${n} tem rosa`); if (n.startsWith('fenix')) assert.ok(!'qrRp'.includes(c), `${n} tem ${c}`); }
    if (/^fenix_ovo_\d$/.test(n)) { assert.equal(m, fenix[`${n}_0`]); continue; } // o mesmo desenho, com o nome curto
    const s = texto(m); assert.ok(!vistos.has(s), `${n} é igual a ${vistos.get(s)}`); vistos.set(s, n);
  }
});

test('nada fica cortado pela borda do quadro', () => {
  for (const [n, m] of Object.entries({ ...fenix, ...rai })) {
    if (/sombra|retrato/.test(n)) continue;
    const conta = [m[0], m[m.length - 1], m.map((l) => l[0]), m.map((l) => l[l.length - 1])].map((l) => l.filter((c) => cheio(c) && c !== 'K').length);
    assert.ok(Math.max(...conta) === 0, `${n}: ${conta}`);
  }
});

test('a ave não some no chão do vulcão: a beira dela é brasa, osso ou penugem clara', () => {
  const fundo = claro('թ'); // a rocha mais escura do andar 12
  for (const q of [...Object.entries(AVE).flatMap(([p, n]) => serie(`fenix_${p}_`, n)), ...serie('fenix_pena_', 4), ...serie('fenix_fincada_', 2), ...serie('fenix_fogo_', 4), ...serie('fenix_ovo_', 4), 'fenix_morte_0']) {
    const m = fenix[q]; let beira = 0; let acesa = 0;
    // O que se vê logo depois do contorno, em cada ponta de linha
    for (const l of m) for (const lado of [l, [...l].reverse()]) { const i = lado.findIndex((c) => cheio(c) && c !== 'K'); if (i < 0) continue; beira++; if (claro(lado[i]) > fundo + 25) acesa++; }
    assert.ok(acesa / beira > 0.8, `${q}: ${Math.round((acesa / beira) * 100)}% da beira aparece`);
  }
});

test('cada ataque tem a sua silhueta: nem o aviso nem o golpe se confundem com o voo ou com outro ataque', () => {
  const chaves = ['rasante2_aviso', 'rasante2', 'penas_aviso', 'penas', 'mergulho3_aviso', 'mergulho3', 'grito_aviso', 'grito', 'presa'];
  const forma = (n) => fenix[`fenix_${n}`].flat().map(cheio);
  const igual = (a, b) => { let e = 0; let ou = 0; for (let i = 0; i < a.length; i++) { if (a[i] && b[i]) e++; if (a[i] || b[i]) ou++; } return e / ou; };
  const formas = chaves.map((c) => forma(`${c}_1`)); const voo = serie('anda_', 8).map(forma);
  chaves.forEach((c, i) => {
    // As pontas da asa que abre passam pela pose do voo: ali quem conta são as penas soltas no ar
    if (c !== 'penas') voo.forEach((v, q) => assert.ok(igual(formas[i], v) < 0.72, `${c} e anda_${q}: ${igual(formas[i], v).toFixed(2)}`));
    for (let j = 0; j < i; j++) assert.ok(igual(formas[i], formas[j]) < 0.72, `${c} e ${chaves[j]}: ${igual(formas[i], formas[j]).toFixed(2)}`);
  });
});

test('o voo tem peso: as asas vão do alto até abaixo do peito, e o corpo sobe quando elas empurram', () => {
  const ponta = (n) => { const m = fenix[n]; const col = m.map((l) => l.findIndex(cheio)); const x = Math.min(...col.filter((v) => v >= 0)); return col.indexOf(x); };
  const alto = ponta('fenix_anda_0'); const baixo = ponta('fenix_anda_5'); assert.ok(baixo - alto > 35, `${alto} a ${baixo}`);
  const peito = serie('fenix_anda_', 8).map((n) => fenixEm(n).peito[1]); assert.ok(Math.max(...peito) - Math.min(...peito) >= 8, String(peito));
  assert.ok(peito.indexOf(Math.min(...peito)) > peito.indexOf(Math.max(...peito)), 'desce antes, sobe depois do empurrão');
});

test('o ovo racha em quatro passos, pulsa em cada um e não sai do ninho', () => {
  const quente = (m) => m.flat().filter((c) => c === 'ա' || c === 'բ').length;
  const trincas = [0, 1, 2, 3].map((t) => quente(fenix[`fenix_ovo_${t}_0`])); for (let i = 1; i < 4; i++) assert.ok(trincas[i] > trincas[i - 1] + 25, String(trincas));
  for (let t = 0; t < 4; t++) { assert.ok(quente(fenix[`fenix_ovo_${t}_2`]) > quente(fenix[`fenix_ovo_${t}_0`]) + 40, `trinca ${t} não pulsa`); for (const q of serie(`fenix_ovo_${t}_`, 4)) assert.ok(cheio(fenix[q][chao + 2][largura / 2]) && !cheio(fenix[q][chao + 8][largura / 2]), q); }
});

test('a queda começa pela ave inteira, e do nascer à cinza tudo está no mesmo chão', () => {
  const area = (n) => fenix[n].flat().filter(cheio).length; const voo = area('fenix_anda_3');
  assert.ok(area('fenix_morte_0') > voo * 0.85); assert.ok(fenix.fenix_morte_0.flat().filter((c) => 'БДЖ'.includes(c)).length > 60, 'a máscara de osso aparece');
  for (const n of ['fenix_nasce_0', 'fenix_nasce_1', 'fenix_nasce_2', 'fenix_morte_2', 'fenix_morte_3', 'fenix_morte_4', ...serie('fenix_presa_', 3)]) { const pe = fenix[n].findLastIndex((l) => l.some(cheio)); assert.ok(Math.abs(pe - chao) <= 6, `${n}: ${pe} e ${chao}`); assert.ok(fenix[n].flat().includes('_'), n); }
});

test('os pontos da cabeça, do peito e das garras caem em cima do desenho', () => {
  for (const n of Object.keys(fenix)) {
    const p = fenixEm(n); assert.equal(p, fenixEm(n)); if (!p) { assert.ok(!Object.keys(AVE).some((a) => new RegExp(`^fenix_${a}_\\d$`).test(n)), n); continue; }
    for (const q of ['cabeca', 'peito']) { const [x, y] = [largura / 2 + p[q][0], altura / 2 + p[q][1]]; let achou = false; for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) if (cheio(fenix[n][y + j]?.[x + i])) achou = true; assert.ok(achou, `${n} ${q}`); }
  }
  assert.equal(fenixEm(undefined) ?? null, null);
});

test('Rai tem os quadros do resgate, no mesmo chão, e o rosto e o cachecol aprovados', () => {
  const nomes = [...serie('rai_parada_', 6), 'rai_pisca_0', ...serie('rai_preso_', 3), ...serie('rai_acorda_', 4), 'rai_retrato'];
  assert.deepEqual(nomes.filter((n) => !rai[n]), []);
  for (const n of nomes) { assert.deepEqual([rai[n][0].length, rai[n].length], n === 'rai_retrato' ? [46, 46] : [76, 76], n); assert.ok(rai[n].flat().includes('r'), `${n}: sem o pano vermelho`); }
  const dourado = (n) => rai[n].flat().filter((c) => c === 'C').length; // só a íris usa esta cor
  assert.ok(dourado('rai_parada_0') && dourado('rai_acorda_2') && dourado('rai_acorda_3'), 'olhos abertos');
  assert.ok(dourado('rai_acorda_2') < dourado('rai_acorda_3'), 'abre um olho antes do outro');
  for (const n of [...serie('rai_preso_', 3), 'rai_acorda_0', 'rai_acorda_1']) assert.equal(dourado(n), 0, `${n}: de olhos fechados`);
  const bota = (n) => rai[n].findLastIndex((l) => l.some((c) => 'джл'.includes(c)));
  for (const n of [...serie('rai_parada_', 6), 'rai_acorda_1', 'rai_acorda_2', 'rai_acorda_3']) assert.ok(Math.abs(bota(n) - bota('rai_parada_0')) <= 1, `${n}: ${bota(n)}`);
  for (const n of serie('rai_preso_', 3)) { assert.ok(bota(n) < bota('rai_parada_0'), `${n}: os pés não tocam o chão`); for (const [x, y] of PRESAS_DE_RAI.pulsos) { let achou = false; for (let j = -3; j <= 4; j++) for (let i = -3; i <= 3; i++) if (cheio(rai[n][38 + y + j]?.[38 + x + i])) achou = true; assert.ok(achou, `${n}: cabo em ${x},${y}`); } }
});

test('Fênix e Rai são famílias do operário, cabem na folha e nascem depressa', () => {
  for (const id of ['fenix', 'rai']) { assert.equal(familiaDe(`${id}_anda_0`), id); assert.ok(montarFolha(id).altura <= 2048); }
  // A meta é 0,6 s. Com o computador ocupado o relógio mente, então a régua é o Titã, que já está no jogo e leva cerca de 0,45 s
  const tempo = (id) => { let melhor = Infinity; for (let i = 0; i < 2; i++) { const t = performance.now(); montarFolha(id); melhor = Math.min(melhor, performance.now() - t); } return melhor; };
  const [ave, tita] = [tempo('fenix'), tempo('tita')]; assert.ok(ave < 600 || ave < tita * 1.3, `Fênix ${Math.round(ave)} ms, Titã ${Math.round(tita)} ms`);
});
