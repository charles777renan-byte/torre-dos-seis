// As Fusões Despertas: provas, formas, o que o salvamento traz e os desenhos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {}, hidden: false };
globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
const { DESPERTAS } = await import('../src/dados/despertas.js');
const { FUSOES } = await import('../src/dados/fusoes.js');
const { ELEMENTOS } = await import('../src/dados/poderes.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const { comForma, contarProva, desperta, despertarNaSala, lerDespertas, parteDaProva, provaDe } = await import('../src/sistemas/despertas.js');
const { girarMagia, montarTreino } = await import('../src/sistemas/treino.js');
const { carregar, registrarDesperta } = await import('../src/sistemas/salvamento.js');
const { FORMAS } = await import('../src/despertas/index.js');
const { DESENHADAS, prepararDesperta } = await import('../src/arte/efeitosDespertos.js');
const { quebrar } = await import('../src/sistemas/mudancas.js');
const { larguraDe } = await import('../src/arte/fonte.js');
const IDS = Object.keys(DESPERTAS);
const com = (poderes) => Object.assign(criarEstado(), { poderes });

test('as quarenta e cinco fusões despertam, e cada elemento aparece nove vezes', () => {
  assert.equal(IDS.length, 45);
  const conta = {};
  for (const id of IDS) for (const e of FUSOES[id].par) conta[e] = (conta[e] ?? 0) + 1;
  assert.deepEqual(conta, Object.fromEntries(Object.keys(conta).map((e) => [e, 9])));
  assert.equal(Object.keys(conta).length, ELEMENTOS.length);
  assert.deepEqual([...IDS].sort(), Object.keys(FUSOES).sort());
  assert.deepEqual(Object.keys(FORMAS).sort(), [...IDS].sort());
  assert.deepEqual([...DESENHADAS].sort(), [...IDS].sort());
});

test('a prova só conta com a fusão no máximo, e quem cumpre desperta uma vez', () => {
  for (const id of IDS) {
    const e = com({ [id]: 2 });
    const { meta, melhor } = DESPERTAS[id].prova;
    assert.equal(provaDe(e, id), null);
    assert.equal(contarProva(e, id, meta), false);
    e.poderes[id] = 3;
    assert.equal(provaDe(e, id).feito, 0);
    assert.equal(contarProva(e, id, meta * 0.6), false);
    assert.equal(contarProva(e, id, meta * 0.6), !melhor, `${id}: ${melhor ? 'vale o recorde' : 'soma'}`);
    if (melhor) { assert.ok(Math.abs(parteDaProva(e, id) - 0.6) < 1e-9); assert.equal(contarProva(e, id, meta), true); }
    assert.ok(desperta(e, id));
    assert.equal(contarProva(e, id, meta), false, 'não desperta de novo');
    assert.equal(comForma(e, id, FUSOES[id]).nome, DESPERTAS[id].nome);
    assert.equal(comForma(e, id, FUSOES[id]).icone, FUSOES[id].icone);
  }
  const magia = com({ fogo: 3 });
  assert.equal(contarProva(magia, 'fogo', 999), false, 'só fusão tem prova');
});

test('a subida guardada traz a forma e a prova; número estragado sai sozinho', () => {
  const e = com({ tornado: 3, choque: 3, rio: 2 });
  lerDespertas(e, { despertas: { tornado: 1, rio: 1, vazio: 1, choque: 'x' }, provas: { choque: 3, rio: 4, tornado: 1e9, nada: 1 } });
  assert.deepEqual([e.despertas, e.provas], [{ tornado: 1 }, { choque: 3 }]);
  lerDespertas(e, {}); // de antes das formas
  assert.deepEqual([e.despertas, e.provas], [{}, {}]);
});

test('o Grimório lembra quantas vezes cada uma despertou', () => {
  const g = { d: null, getItem() { return this.d; }, setItem(_k, v) { this.d = v; } };
  registrarDesperta('trono', g);
  registrarDesperta('trono', g);
  assert.deepEqual(carregar(g).despertas, { trono: 2 });
});

test('na sala, depois do nível 3 vem a forma e depois ela sai', () => {
  const e = com({ vazio: 3 });
  assert.equal(despertarNaSala(e, 'vazio'), true);
  assert.equal(despertarNaSala(e, 'vazio'), false);
  const outro = criarEstado();
  montarTreino(outro, { poderes: { vazio: 3 }, despertas: e.despertas });
  assert.ok(desperta(outro, 'vazio'));
  assert.equal(girarMagia(e, 'vazio'), 0);
  assert.equal(desperta(e, 'vazio'), false);
});

test('os textos cabem na página do Grimório e não usam palavra em inglês nem travessão', () => {
  for (const id of IDS) {
    const { nome, resumo, prova } = DESPERTAS[id];
    assert.ok(quebrar(resumo, 268).length <= 4, `${nome}: ${quebrar(resumo, 268).length} linhas`);
    assert.ok(quebrar(`Prova: ${prova.texto}`, 268).length <= 2, nome);
    assert.ok(larguraDe(prova.texto) <= 480, nome);
    assert.ok(larguraDe(nome) <= 92, `${nome} não cabe na lista de magias (${larguraDe(nome)})`);
    assert.ok(!/[—…]/.test(`${nome}${resumo}${prova.texto}`));
  }
});

test('os desenhos são de uma forma só, nenhum quadro nasce vazio e o rosa fica para o perigo', () => {
  const donos = new Map();
  for (const id of IDS) {
    const folhas = {};
    const textures = { createCanvas(k, l, a) { assert.ok(!donos.has(k), k); donos.set(k, id); const f = folhas[k] = { l, a, n: 0 }; return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (i) => { f.px = i.data; } }), add() { f.n++; }, refresh() {} }; } };
    const cena = { textures };
    prepararDesperta(cena, id);
    prepararDesperta(cena, id);
    const codigo = readFileSync(new URL(`../src/despertas/${FORMAS[id].name}.js`, import.meta.url), 'utf8');
    for (const [nome, { l, a, n, px }] of Object.entries(folhas)) {
      assert.ok(codigo.includes(`'${nome}'`), `${nome} não é usado`);
      const cheios = Array(n).fill(0);
      for (let i = 0; i < px.length; i += 4) {
        if (!px[i + 3]) continue;
        cheios[Math.floor(((i / 4) % l) / (l / n))]++;
        const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
        assert.ok(!(r > 220 && g < 175 && b > g + 25 && b > 110 && b < r - 20), `${nome}: ${r},${g},${b}`);
      }
      assert.ok(cheios.every((q) => q > 20) && a > 0, `${nome}: ${cheios}`);
    }
  }
});
