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
const { DESENHADAS, adiantarDesperta, prepararDesperta } = await import('../src/arte/efeitosDespertos.js');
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

test('uma subida guardada no meio de uma prova continua dela, também quando a meta baixou', () => {
  const metasDeAntes = { choque: 5, sentenca: 3, martirio: 100, trono: 30, rio: 20, magma: 18, eclipse: 16, revoada: 40, foices: 200, furia: 10, farol: 15, geiser: 12, glaciar: 10, batimento: 30, moncao: 14, pira: 28, coroa: 20 };
  for (const [id, antes] of Object.entries(metasDeAntes)) {
    const { meta } = DESPERTAS[id].prova;
    const e = com({ [id]: 3 });
    lerDespertas(e, JSON.parse(JSON.stringify({ despertas: {}, provas: { [id]: antes - 1 } })));
    assert.equal(e.provas[id], Math.min(antes - 1, meta), id);
    assert.equal(desperta(e, id), false);
    if (antes - 1 >= meta) assert.equal(contarProva(e, id, 1), true, `${id} desperta no próximo avanço`);
  }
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

test('a forma pintada aos poucos durante a prova sai igual à pintada de uma vez, e adiantar de novo não refaz nada', () => {
  const pintar = (id, aosPoucos) => {
    const folhas = {};
    const textures = { createCanvas(k) { assert.ok(!folhas[k], `${k} de novo`); const f = folhas[k] = { n: 0, prontas: 0 }; return { getContext: () => ({ createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }), putImageData: (i) => { f.px = Buffer.from(i.data); } }), add() { f.n++; }, refresh() { f.prontas++; } }; } };
    const cena = { textures };
    let passos = 0;
    if (aosPoucos) { while (passos < 40) { adiantarDesperta(cena, id, 0.05); passos++; } }
    prepararDesperta(cena, id); // despertou com a pintura no meio: termina o que falta
    adiantarDesperta(cena, id);
    return folhas;
  };
  for (const id of ['tornado', 'enguias', 'brasaEterna', 'arcoIris']) assert.deepEqual(pintar(id, true), pintar(id, false), id);
  adiantarDesperta({}, 'tornado'); // sem tela, não faz nada
});

test('quem quase não apanha também cumpre a prova do Martírio, e a da Fúria conta quem ficou ardendo', async () => {
  const { Martirio } = await import('../src/poderes/Martirio.js');
  const { FuriaRubra } = await import('../src/poderes/FuriaRubra.js');
  const feito = [];
  const m = Object.assign(Object.create(Martirio.prototype), { pontos: 0, dados: FUSOES.martirio, provar: (n) => feito.push(n) });
  m.aoCurar(0, 3);
  assert.deepEqual([feito, m.pontos], [[3], 0], 'a cura que sobra conta, mas não vira lança');
  const nada = () => {};
  const horda = [{ vivo: true, queima: 0, vida: 99 }, { vivo: true, queima: 0, vida: 1 }, { vivo: true, queima: 2, fonteQueima: 'furia', vida: 99 }, { vivo: true, queima: 2, fonteQueima: 'farol', vida: 99 }];
  const contou = [];
  const cena = {
    ferida: 0, jogador: { x: 0, y: 0 }, pagarVida: nada, curarPontos: nada, efeitos: { anim: nada, tremer: nada, fogo: { explode: nada } },
    horda: { vivos: horda, maisProximos: () => horda, noCirculo: (_x, _y, _r, f) => horda.forEach(f), queimar(e, t, d, fonte) { e.queima = t; e.fonteQueima = fonte; } },
    danificar(e, dano) { if ((e.vida -= Math.min(dano, 50)) <= 0) e.vivo = false; },
  };
  const f = Object.assign(Object.create(FuriaRubra.prototype), { cena, dados: FUSOES.furia, espera: 0, conta: 9, acesos: 0, provar: (n) => contou.push(n) });
  f.avancar(0.01, FUSOES.furia.niveis[2], { area: 1, dano: 1, recarga: 1 });
  assert.deepEqual(contou, [2], 'quem caiu e quem já ardia ficam de fora');
});
