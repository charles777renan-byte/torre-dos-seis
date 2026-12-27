// A arte do Colosso Sete: poses, encaixes, o corpo sem qualquer combinação de peças, as peças soltas e o coração.
import test from 'node:test';
import assert from 'node:assert/strict';
import { quadrosDoColosso, camadasDoColosso, colossoEm, CorpoDoColosso, ENCAIXES, GESTOS_DAS_PECAS, MEDIDAS_DO_COLOSSO as M, PECAS_DO_COLOSSO } from '../src/arte/colosso.js';
import { PALETA } from '../src/arte/paleta.js';
import { FAMILIAS, montarFolha, familiaDe } from '../src/arte/folhas.js';
import { nomesDaPose } from '../src/arte/chefes.js';

const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);
const cheio = (c) => c !== undefined && c !== '.' && c !== '_';
const POSES = { anda: 8, martelada_aviso: 3, martelada: 3, rebites_aviso: 3, rebites: 3, morsa_aviso: 3, morsa: 3, giro2_aviso: 3, giro2: 8, vapor_aviso: 3, vapor: 3, abala: 2, morte: 5 };
const camadas = camadasDoColosso(); const desenhos = quadrosDoColosso(); const tudo = { ...camadas, ...desenhos };
const SOLTAS = PECAS_DO_COLOSSO.filter((p) => p !== 'coracao');

/** O corpo com estas peças faltando, montado como o jogo monta. */
function corpo(quadro, faltam) {
  const m = Array.from({ length: M.altura }, () => Array(M.largura).fill('.')); const usadas = [];
  for (const c of ENCAIXES[quadro].camadas) {
    if (c.peca && (c.falta !== faltam.has(c.peca) || faltam.size < c.desde || faltam.size > c.ate)) continue;
    usadas.push(c); camadas[c.quadro].forEach((l, y) => l.forEach((q, x) => { if (q !== '.' && m[c.y + y]?.[c.x + x] !== undefined && (q !== '_' || m[c.y + y][c.x + x] === '.')) m[c.y + y][c.x + x] = q; }));
  }
  return { m, usadas };
}
/** Quantos pontos cheios se ligam ao maior pedaço, e quantos há. */
function ligados(m) {
  const visto = new Set(); let maior = 0; let total = 0; const L = m[0].length;
  m.forEach((l, y) => l.forEach((c, x) => {
    if (!cheio(c)) return; total++; if (visto.has(y * L + x)) return;
    let n = 0; const fila = [y * L + x]; visto.add(fila[0]);
    while (fila.length) { const i = fila.pop(); n++; const [b, a] = [Math.floor(i / L), i % L]; for (const [u, v] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1], [a + 1, b + 1], [a - 1, b - 1], [a + 1, b - 1], [a - 1, b + 1]]) if (cheio(m[v]?.[u]) && !visto.has(v * L + u)) { visto.add(v * L + u); fila.push(v * L + u); } }
    maior = Math.max(maior, n);
  }));
  return [maior, total];
}

test('o corpo e as peças têm os nomes que o jogo procura, na ordem e na mesma medida', () => {
  let total = 0;
  const confere = (pose, n, l, a) => { const nomes = serie(`colosso_${pose}_`, n); assert.deepEqual(nomesDaPose('colosso', pose), nomes, pose); for (const q of nomes) assert.deepEqual([desenhos[q][0].length, desenhos[q].length], [l, a], q); total += n; };
  for (const [pose, n] of Object.entries(POSES)) confere(pose, n, M.largura, M.altura);
  assert.deepEqual(Object.keys(GESTOS_DAS_PECAS).sort(), [...SOLTAS].sort());
  for (const [peca, gestos] of Object.entries(GESTOS_DAS_PECAS)) for (const [g, n] of Object.entries(gestos)) confere(`s_${peca}${g && `_${g}`}`, n, M.solta, M.solta);
  confere('coracao_corre', 6, M.solta, M.solta); confere('coracao_cansa', 2, M.solta, M.solta); confere('coracao_quebra', 4, M.solta, M.solta); confere('racha', 2, 24, 24);
  assert.equal(Object.keys(desenhos).length, total, 'nada sobra sem uso');
});

test('só cores da paleta, nenhum rosa nem vermelho de herói, e nenhum quadro repetido', () => {
  const vistos = new Map();
  for (const [n, m] of Object.entries(tudo)) {
    for (const c of new Set(m.flat())) { assert.ok(c === '.' || PALETA[c], `${n}: ${c}`); assert.ok(!'456qrRpM'.includes(c), `${n} tem ${c}`); }
    const s = m.map((l) => l.join('')).join('\n'); assert.ok(!vistos.has(s), `${n} é igual a ${vistos.get(s)}`); vistos.set(s, n);
  }
});

test('nada fica cortado pela borda do quadro, nem nas camadas', () => {
  for (const [n, m] of Object.entries(tudo)) {
    const conta = [m[0], m[m.length - 1], m.map((l) => l[0]), m.map((l) => l[l.length - 1])].map((l) => l.filter((c) => cheio(c) && c !== 'K').length);
    assert.ok(Math.max(...conta) <= 1, `${n}: ${conta}`);
  }
});

test('todo quadro do corpo tem encaixe, e montar as camadas dá o mesmo desenho', () => {
  const doCorpo = Object.keys(desenhos).filter((n) => !/colosso_(s|coracao|racha)_|colosso_morte_[1-4]/.test(n));
  assert.deepEqual(Object.keys(ENCAIXES).sort(), doCorpo.sort());
  for (const n of doCorpo) { for (const c of ENCAIXES[n].camadas) assert.ok(camadas[c.quadro], c.quadro); assert.deepEqual(corpo(n, new Set()).m, desenhos[n], n); }
});

test('sem qualquer combinação de peças, o corpo continua inteiro e tem fios no lugar', () => {
  for (const quadro of ['colosso_anda_1', 'colosso_martelada_0', 'colosso_morsa_1', 'colosso_giro2_3', 'colosso_vapor_1', 'colosso_rebites_0']) for (let b = 1; b < 128; b++) {
    if (quadro !== 'colosso_anda_1' && b % 5) continue; // todas no passo, uma amostra nas outras
    const faltam = new Set(PECAS_DO_COLOSSO.filter((_, i) => b & (1 << i))); const { m, usadas } = corpo(quadro, faltam);
    for (const p of PECAS_DO_COLOSSO) { const c = usadas.filter((u) => u.peca === p); if (p === 'coracao') assert.ok(c.length <= 1); else assert.equal(c.length, 1, `${quadro} ${p}`); for (const u of c) assert.equal(/_sem[A-Z]/.test(u.quadro), faltam.has(p), `${quadro}: ${u.quadro}`); }
    const [maior, total] = ligados(m); assert.ok(maior / total > (quadro.includes('vapor') ? 0.6 : 0.9), `${quadro} sem ${[...faltam]}: ${maior} de ${total}`);
    assert.ok(m.findLastIndex((l) => l.some(cheio)) >= M.altura / 2 + M.pes[1] - 6, `${quadro} sem ${[...faltam]}: não toca o chão`);
  }
});

test('os pés não afundam nem flutuam no passo, e os pontos caem em cima de cada peça', () => {
  const pe = serie('colosso_anda_', 8).map((n) => desenhos[n].findLastIndex((l) => l.some(cheio))); assert.ok(Math.max(...pe) - Math.min(...pe) <= 3, `${pe}`); // o pé de longe pisa dois pontos acima
  for (const n of Object.keys(ENCAIXES)) {
    const p = colossoEm(n); assert.equal(p, colossoEm(n)); assert.deepEqual(Object.keys(p).sort(), [...PECAS_DO_COLOSSO].sort());
    for (const [peca, [x, y]] of Object.entries(p)) { let perto = false; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) perto ||= cheio(desenhos[n][M.altura / 2 + y + j]?.[M.largura / 2 + x + i]); assert.ok(perto, `${n} ${peca}`); }
  }
  assert.equal(colossoEm(undefined), null); assert.equal(colossoEm('colosso_morte_3'), null);
});

test('cada peça solta avisa em laranja, e só no aviso', () => {
  for (const p of SOLTAS) {
    for (const n of serie(`colosso_s_${p}_aviso_`, GESTOS_DAS_PECAS[p].aviso)) { const c = desenhos[n].flat(); assert.ok(c.filter((q) => 'աբ'.includes(q)).length >= 6, n); assert.ok(!c.some((q) => 'Aad'.includes(q)), n); }
    for (const n of serie(`colosso_s_${p}_`, GESTOS_DAS_PECAS[p][''])) assert.ok(desenhos[n].flat().some((q) => 'Aa'.includes(q)), n);
  }
});

test('o corpo remendado só repinta quando algo muda, e sem tela devolve o quadro comum', () => {
  const nada = new Set(); const semMartelo = new Set(['martelo']);
  assert.equal(new CorpoDoColosso({}).montar('colosso_anda_0', semMartelo), 'colosso_anda_0');
  let carimbos = 0; let subiu = 0; const ctx = { clearRect() {}, drawImage() { carimbos++; } };
  globalThis.document = { createElement: () => ({ getContext: () => ctx }) }; const antes = globalThis.Phaser; globalThis.Phaser = { Textures: { TextureSource: class { constructor(_, image) { this.image = image; } update() { subiu++; } } } };
  try {
    const arte = { source: [], frames: {}, add(n, i) { return this.frames[n] = { source: this.source[i], customData: {} }; }, get: (n) => { assert.ok(tudo[n], n); return { source: {}, x: 0, y: 0 }; } };
    const c = new CorpoDoColosso({ textures: { get: () => arte } });
    assert.equal(c.montar('colosso_anda_0', nada), 'colosso_anda_0'); assert.equal(subiu, 0);
    const vivo = c.montar('colosso_anda_0', semMartelo); assert.equal(familiaDe(vivo), 'colosso'); assert.equal(subiu, 1); assert.ok(carimbos <= 14, `${carimbos}`);
    c.montar('colosso_anda_0', semMartelo); assert.equal(subiu, 1);
    assert.equal(c.montar('colosso_anda_1', semMartelo, 'cabeca'), vivo); c.montar('colosso_anda_1', semMartelo, 'ombro'); assert.equal(subiu, 3);
    assert.equal(c.montar('colosso_morte_2', semMartelo), 'colosso_morte_2'); assert.equal(arte.source.length, 1); assert.ok(arte.frames[vivo].customData.sombra > 100, 'o contorno do contraste para antes da sombra');
  } finally { delete globalThis.document; globalThis.Phaser = antes; }
});

test('as duas famílias do Colosso cabem nas folhas do operário', () => {
  for (const [n, id] of [['colosso_anda_0', 'colosso'], ['colosso_s_morsa_0', 'colosso'], ['colosso_p_morsa_0', 'camadasDoColosso']]) { assert.ok(FAMILIAS[id]); assert.equal(familiaDe(n), id); }
  for (const id of ['colosso', 'camadasDoColosso']) assert.ok(montarFolha(id).altura <= 2048, id);
});
