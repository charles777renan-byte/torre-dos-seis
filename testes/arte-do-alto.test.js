// A arte do Forte dos Gigantes e do Ninho do Dragão, e as folhas que chegam depois da abertura.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { montarDesenhos, montarPrincipais } from '../src/arte/desenhos.js';
import { FAMILIAS, montarFolha, familiaDe } from '../src/arte/folhas.js';
import { familiasDoAndar, ligar, garantir, nomesDe } from '../src/arte/sobDemanda.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { coroaEm } from '../src/arte/gigante.js';
import { PISOS, prepararPisos, receberPiso } from '../src/arte/pisos.js';
import { pontosDoGelo, prepararGelo, receberGelo } from '../src/arte/gelo.js';
import { mascaraDoGelo } from '../src/sistemas/gelo.js';
import { ENFEITES_DO_ANDAR } from '../src/arte/enfeites.js';
import { gerarEfeitosDeSopro } from '../src/arte/efeitosDeSopro.js';
import { ANDARES, GELEIRAS_ALTAS } from '../src/dados/andares/index.js';

const desenhos = montarDesenhos();
const serie = (nome, n) => Array.from({ length: n }, (_, i) => `${nome}${i}`);
const medida = (nome) => { assert.ok(desenhos[nome], `falta ${nome}`); return [desenhos[nome][0].length, desenhos[nome].length]; };
const cheio = (c) => c !== undefined && c !== '.' && c !== '_';
const BICHOS = { escudeiro: [[66, 62], 7], arremessador: [[74, 66], 4], filhote: [[56, 48], 7], cultista: [[58, 60], 4] };
const POSES = {
  gigante: { anda: 8, morte: 5, pisao_aviso: 2, pisao: 3, onda_aviso: 2, onda: 3, varrida_aviso: 2, varrida: 4, pedra_aviso: 2, pedra: 3, atolado: 2 },
  dragao: { anda: 8, morte: 5, patina: 4, sopro_aviso: 2, sopro: 3, rasante_aviso: 2, rasante: 4, chuva_aviso: 2, chuva: 3, escorregado: 2 },
};
const PECAS = {
  ...Object.fromEntries(['f', 'l', 'c', 'm'].flatMap((v) => serie(`broquel_${v}`, 3)).map((n) => [n, null])),
  coroa_0: null, coroa_1: null, muralha_0: null, muralha_1: null, muralha_p: null, rocha_0: null, rocha_1: null, rocha_m0: null, rocha_m1: null, rocha_m2: null,
  bota_0: [56, 120], bota_1: [56, 120], cratera_0: [60, 44], cratera_1: [60, 44], cratera_2: [60, 44], pedra_0: [48, 48], pedra_1: [48, 48], pedra_2: [48, 48], pedra_3: [48, 48],
  escama_0: [16, 26], escama_1: [16, 26], ninho_ovos: [150, 70], ninho_setsu_0: [72, 40], ninho_setsu_1: [72, 40],
  ...Object.fromEntries([...serie('ninho_bloco_', 4), ...serie('ninho_bloco_m', 3)].map((n) => [n, [44, 56]])), icone_gigantes: [18, 18], icone_sopro: [18, 18],
};
const novos = Object.keys(desenhos).filter((n) => n in PECAS || /^(escudeiro|arremessador|filhote|cultista|gigante|dragao)_/.test(n));

/** Texturas de mentira: guardam os pixels para o teste olhar. */
function cenaDeMentira() {
  const feitas = {};
  return { feitas, textures: { exists: (k) => k in feitas, createCanvas(k, l, a) {
    const d = new Uint8ClampedArray(l * a * 4); feitas[k] = { l, a, d, quadros: 0 };
    return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (im) => d.set(im.data) }), add() { feitas[k].quadros++; }, refresh() {} };
  } } };
}

test('os quatro inimigos têm todos os quadros, com o contorno de elite, do tamanho combinado', () => {
  for (const [id, [tela, ataques]] of Object.entries(BICHOS)) {
    for (const n of [...serie(`${id}_`, 8), ...serie(`${id}_a`, ataques), ...serie(`${id}_m`, 4)]) { assert.deepEqual(medida(n), tela, n); assert.deepEqual(medida(`${n}_e`), tela, `${n}_e`); }
    for (const n of serie(`${id}_s`, 4)) assert.deepEqual(medida(n), tela, n);
  }
});

test('os dois chefes têm todas as poses, e as peças têm as medidas que as cenas usam', () => {
  for (const [id, tela] of [['gigante', [200, 186]], ['dragao', [200, 150]]]) for (const [pose, n] of Object.entries(POSES[id])) {
    assert.deepEqual(nomesDaPose(id, pose), serie(`${id}_${pose}_`, n));
    for (const q of serie(`${id}_${pose}_`, n)) assert.deepEqual(medida(q), tela, q);
  }
  const principais = montarPrincipais();
  for (const [n, t] of Object.entries(PECAS)) { assert.ok(principais[n], `${n} tem de estar na folha principal`); if (t) assert.deepEqual(medida(n), t, n); }
});

test('nenhum quadro é emprestado: cada desenho novo é diferente de todos os outros', () => {
  const vistos = new Map();
  for (const [n, m] of Object.entries(desenhos)) {
    const c = m.map((l) => [...l].join('')).join('\n');
    if (novos.includes(n)) assert.ok(!vistos.has(c), `${n} é igual a ${vistos.get(c)}`);
    vistos.set(c, n);
  }
  assert.ok(!readdirSync('src/arte').includes('provisorios.js'));
});

test('nada fica cortado pela borda do quadro', () => {
  for (const n of novos.filter((k) => !/^(muralha|icone)_|_e$|_m\d$|_morte_/.test(k))) {
    const m = desenhos[n]; const corpo = (c) => cheio(c) && c !== 'K';
    const conta = [m[0].filter(corpo).length, m.filter((l) => corpo(l[0])).length, m.filter((l) => corpo(l[l.length - 1])).length];
    // O jato que sai da boca pode passar da borda; o corpo, não
    assert.ok(conta[0] <= 1 && conta[1] <= 2 && conta[2] <= (/^(filhote_a[23]|dragao_sopro)/.test(n) ? 6 : 2), `${n}: ${conta}`);
  }
});

test('quem anda tem o pé sempre na mesma linha', () => {
  for (const id of ['escudeiro', 'arremessador', 'cultista', 'gigante_anda', 'dragao_anda']) {
    const pes = serie(`${id}_`, 8).map((n) => desenhos[n].findLastIndex((l) => l.some(cheio)));
    assert.ok(Math.max(...pes) - Math.min(...pes) <= 3, `${id}: ${pes}`);
  }
});

test('rosa só em quem ataca, e pouco: olho ou barriga; vermelho só no pano de quem dormia', () => {
  for (const n of [...novos, ...new Set(GELEIRAS_ALTAS.flatMap((a) => ENFEITES_DO_ANDAR[a.id].map((e) => `chao_${e}`)))]) {
    const letras = desenhos[n].flatMap((l) => [...l]); const rosa = letras.filter((c) => '456'.includes(c)).length; const total = letras.filter(cheio).length;
    if (rosa) { assert.ok(/_a\d|_(pisao|onda|varrida|pedra|sopro|rasante|chuva)(_aviso)?_\d/.test(n), `${n} tem rosa sem atacar`); assert.ok(rosa / total < 0.12, `${n}: ${rosa} de ${total}`); }
    if (!/^ninho_(bloco_[0-2]|setsu)/.test(n)) assert.ok(!letras.some((c) => 'qrR'.includes(c)), `${n} tem vermelho`);
  }
  assert.ok(desenhos.ninho_bloco_0.some((l) => l.includes('r')) && !desenhos.ninho_bloco_3.some((l) => l.includes('r')), 'aberto, o bloco está vazio');
});

test('a coroa fica na cabeça em toda pose e cai com o Rei', () => {
  let com = 0;
  for (const n of Object.keys(desenhos).filter((k) => k.startsWith('gigante_'))) {
    const c = coroaEm(n);
    assert.equal(c, coroaEm(n), 'o mesmo objeto: nada criado por quadro');
    if (/morte_[234]/.test(n)) { assert.equal(c, null, n); continue; }
    com++;
    const [x, y] = [Math.round(100 + c.x), Math.round(93 + c.y)];
    const perto = []; for (let j = -16; j <= 16; j++) for (let i = -16; i <= 16; i++) perto.push(desenhos[n][y + j]?.[x + i]);
    assert.ok(perto.some(cheio), `${n}: coroa solta no ar em ${x},${y}`);
  }
  assert.ok(com > 25); assert.equal(coroaEm('nada') ?? null, null);
});

test('a estrada emenda nela mesma, as fatias fecham o leque, e o gelo do sopro nunca é rosa', () => {
  const cena = cenaDeMentira(); gerarEfeitosDeSopro(cena);
  const pedido = { estrada: [160, 48, 1], fatia_gelo: [642, 60, 3], olho_nevasca: [248, 248, 1], sombra_dragao: [200, 150, 1], sombra_pe: [80, 60, 1] };
  for (const [chave, [l, a, quadros]] of Object.entries(pedido)) {
    const t = cena.feitas[chave]; assert.ok(t, chave); assert.deepEqual([t.l, t.a, t.quadros], [l, a, quadros], chave);
    for (let o = 0; o < t.d.length; o += 4) assert.ok(!(t.d[o + 3] && t.d[o] > 200 && t.d[o + 1] < 120), `${chave}: rosa ou vermelho`);
  }
  // O meio vai de 24 a 136 e se repete: a coluna 135 tem de combinar com a 24 tanto quanto duas vizinhas quaisquer
  const { d, l } = cena.feitas.estrada; const muda = (x, x2) => { let n = 0; for (let y = 0; y < 48; y++) for (let c = 0; c < 4; c++) n += Math.abs(d[(y * l + x) * 4 + c] - d[(y * l + x2) * 4 + c]); return n; };
  const comum = []; for (let x = 24; x < 135; x++) comum.push(muda(x, x + 1));
  assert.ok(muda(135, 24) <= Math.max(...comum) * 1.05, 'emenda à vista');
  // Fatias: 15 graus cheios a partir do canto, sem fresta entre uma e a seguinte
  const f = cena.feitas.fatia_gelo; const tem = (q, r, g) => f.d[((30 + Math.floor(Math.sin(g) * r)) * f.l + q * 214 + Math.floor(Math.cos(g) * r)) * 4 + 3] > 0;
  for (const q of [0, 1, 2]) for (const r of [60, 120, 200]) for (const g of [-0.125, 0, 0.125]) assert.ok(tem(q, r, g), `fatia ${q} em ${r}, ${g}`);
  assert.ok(!tem(0, 200, 0.147) && !tem(0, 213, 0));
});

test('o Forte e o Ninho têm chão e enfeites só deles, e o chão fecha a cada 256 px', () => {
  const outros = new Set(Object.entries(ENFEITES_DO_ANDAR).filter(([id]) => !GELEIRAS_ALTAS.some((a) => a.id === id)).flatMap(([, e]) => e));
  for (const { id } of GELEIRAS_ALTAS) {
    assert.equal(Object.values(PISOS).filter((p) => p.desenho === PISOS[id].desenho).length, 1, id); assert.equal(PISOS[id].cores.length, 9);
    assert.equal(ENFEITES_DO_ANDAR[id].length, 8);
    for (const e of ENFEITES_DO_ANDAR[id]) { medida(`chao_${e}`); assert.ok(!outros.has(e), `${e} é de outro andar`); }
    const m = PISOS[id].desenho(); assert.equal(m.length, 65536); assert.deepEqual(m, PISOS[id].desenho(), 'sempre o mesmo desenho');
    const lado = (passo, outro) => { const troca = (a, b) => { let n = 0; for (let k = 0; k < 256; k++) n += m[k * outro + a * passo] !== m[k * outro + b * passo]; return n; }; const comum = []; for (let k = 0; k < 255; k++) comum.push(troca(k, k + 1)); return [troca(255, 0), Math.max(...comum)]; };
    for (const [emenda, pior] of [lado(1, 256), lado(256, 1)]) assert.ok(emenda <= pior, `${id}: emenda à vista (${emenda} contra ${pior})`);
    const cena = cenaDeMentira(); prepararPisos(cena, id);
    for (const evento of ['', '_lua', '_nevasca', '_tempestade', '_fendas', '_degelo']) assert.ok(cena.feitas[`piso_${id}${evento}`], evento);
    const [r, g, b, a] = cena.feitas[`piso_${id}`].d; const c = PISOS[id].cores[m[0]]; assert.deepEqual([r, g, b, a], [c >> 16, (c >> 8) & 255, c & 255, 255]);
  }
});

test('todo andar sabe de que famílias precisa', () => {
  for (const a of [...ANDARES, ...GELEIRAS_ALTAS]) {
    const ids = familiasDoAndar(a);
    assert.ok(ids.includes(familiaDe(`${a.chefe}_`)), `${a.id}: falta o guardião`);
    for (const id of Object.keys(a.inimigos ?? {})) { const f = familiaDe(`${id}_0`); assert.ok(!f || ids.includes(f), `${a.id}: falta ${f}`); }
  }
  const [forte, ninho] = GELEIRAS_ALTAS.map(familiasDoAndar);
  assert.ok(forte.includes('forte') && forte.includes('gigante') && ninho.includes('ninho') && ninho.includes('dragao'));
});

test('a folha guarda os nomes na ordem dos desenhos: é a ordem da animação', () => {
  for (const id of ['gigante', 'dragao']) assert.deepEqual(montarFolha(id).nomes, Object.keys(FAMILIAS[id].fazer()));
});

test('o chão que o operário entrega é usado uma vez, e sai igual ao feito na hora', () => {
  const [semAjuda, comAjuda] = [cenaDeMentira(), cenaDeMentira()];
  prepararPisos(semAjuda, 'forte'); receberPiso('forte', PISOS.forte.desenho()); prepararPisos(comAjuda, 'forte');
  assert.deepEqual(comAjuda.feitas.piso_forte.d, semAjuda.feitas.piso_forte.d);
  for (const tipo of ['trilhos', 'ilhas', 'fossos']) {
    const m = mascaraDoGelo(tipo); assert.ok(m, tipo);
    prepararGelo(semAjuda, tipo, m); receberGelo(tipo, pontosDoGelo(tipo, m)); prepararGelo(comAjuda, tipo, null); // sem máscara: só pode ter usado o que recebeu
    assert.deepEqual(comAjuda.feitas[`gelo_${tipo}`].d, semAjuda.feitas[`gelo_${tipo}`].d, tipo);
    assert.throws(() => prepararGelo(cenaDeMentira(), tipo, null), 'o que foi entregue não fica guardado depois de usado');
  }
});

test('quem pede um quadro que ainda não chegou recebe o desenho, feito uma vez só', () => {
  const antes = [globalThis.document, globalThis.ImageData, globalThis.Phaser];
  let telas = 0;
  globalThis.document = { createElement: () => { telas++; return { getContext: () => ({ putImageData() {} }) }; } };
  globalThis.ImageData = class {};
  globalThis.Phaser = { ...antes[2], Textures: { TextureSource: class {} } };
  try {
    const arte = { frames: { ponto: 'ponto' }, source: [{}], add(nome) { this.frames[nome] = nome; return { setTrim() { return { customData: {} }; } }; }, get(nome) { return this.frames[nome] ?? 'vazio'; } };
    ligar({ textures: { get: () => arte } });
    assert.equal(arte.get('ponto'), 'ponto'); assert.equal(arte.get('naoExiste'), 'vazio'); assert.equal(telas, 0);
    assert.equal(arte.get('filhote_a1'), 'filhote_a1'); assert.equal(arte.get('cultista_0'), 'cultista_0'); assert.equal(telas, 1);
    assert.equal(garantir('ninho'), false); assert.equal(garantir('naoExiste'), false);
    assert.ok(nomesDe('ninho').includes('filhote_0')); assert.equal(arte.source.length, 2);
  } finally { [globalThis.document, globalThis.ImageData, globalThis.Phaser] = antes; }
});
