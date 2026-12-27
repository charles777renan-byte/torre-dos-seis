import test from 'node:test';
import assert from 'node:assert/strict';
import * as q from '../src/sistemas/equipamentos.js';
import { ESPACOS, MODELOS, EPICO, MITICO, UNICO, SECRETO } from '../src/dados/equipamentos.js';
import { quebrar } from '../src/sistemas/mudancas.js';
import { larguraDe } from '../src/arte/fonte.js';

const peca = (modelo, raridade = 0, nivel = 1, extra = null) => ({ n: 0, modelo, raridade, nivel, extra });
const linha = (r, nome) => r.linhas.find((l) => l.nome === nome);

test('comparar: menos dano recebido, esquiva e recarga contam como melhora', () => {
  const r = q.compararPecas(peca('aveSolar', 0, 1, null), peca('brasas', 1, 1, 'recarga'));
  assert.deepEqual([linha(r, 'Dano recebido').melhor, linha(r, 'Recarga').melhor, linha(r, 'Área').melhor], [true, true, false]);
  const penas = q.compararPecas(peca('viagem'), peca('penas'));
  assert.deepEqual([linha(penas, 'Esquiva volta antes').depois, linha(penas, 'Esquiva volta antes').melhor], ['0,6 s', true]);
  assert.deepEqual([linha(penas, 'Vida máxima').depois, linha(penas, 'Vida máxima').melhor], ['-8', false]);
  assert.equal(linha(penas, 'Dano').melhor, true, 'livrar-se de um preço é melhorar');
});

test('comparar: a mesma peça não muda nada, um nível a mais só melhora, e um espaço vazio vale zero', () => {
  for (const id of Object.keys(MODELOS)) {
    const a = peca(id, MODELOS[id].fixa ?? 1, 1, MODELOS[id].fixa ? null : q.extrasPara(id)[0]);
    assert.deepEqual(q.compararPecas(a, { ...a }), { linhas: [], ganha: [], perde: [] }, id);
    assert.ok(q.compararPecas(a, { ...a, nivel: 10 }).linhas.every((l) => l.melhor), id);
    const vazio = q.compararPecas(undefined, a);
    assert.ok(vazio.linhas.length && vazio.linhas.every((l) => l.antes === '0'), id);
    assert.deepEqual(q.compararPecas(a, undefined).linhas.map((l) => l.nome).sort(), vazio.linhas.map((l) => l.nome).sort(), id);
  }
});

test('comparar: diz os efeitos que entram e os que saem', () => {
  const r = q.compararPecas(peca('forja', 4), peca('raiz', EPICO));
  assert.deepEqual([r.ganha.map((o) => o.nome), r.perde.map((o) => o.nome)], [['Garras da Terra'], ['Martelada', 'Martelada II']]);
  assert.deepEqual(q.compararPecas(peca('forja', 4), peca('forja', EPICO)).perde.map((o) => o.nome), ['Martelada II']);
});

const colecao = (...lista) => { const p = q.colecaoInicial(['asahi', 'nagi']); for (const [modelo, raridade, nivel = 1] of lista) q.novaPeca(p, modelo, raridade).nivel = nivel; return p; };
const vestidas = (p, h) => q.equipadas(p, h).map((x) => x.modelo);

test('as melhores: a mais forte, nunca peça de outro herói', () => {
  const p = colecao(['raiz', 2, 1], ['inverno', 2, 4], ['veleiro', 5, 9], ['viagem', 1]);
  assert.equal(q.equiparMelhores(p, 'asahi'), 2);
  assert.deepEqual(vestidas(p, 'asahi'), ['inverno', 'viagem', 'ferreiro']);
  assert.deepEqual(vestidas(p, 'nagi'), ['forja', 'penas', 'ferreiro'], 'o outro herói fica como estava');
  assert.equal(q.equiparMelhores(p, 'asahi'), 0, 'repetir não muda nada');
  q.equiparMelhores(p, 'nagi');
  assert.equal(vestidas(p, 'nagi')[0], 'veleiro');
});

test('as melhores: no empate fica a que ele já veste; sem ela, a que é só dele', () => {
  const p = colecao(['amanhecer', 0], ['raiz', 0]);
  assert.equal(q.equiparMelhores(p, 'asahi'), 0);
  delete p.equipado.asahi.cajado;
  q.equiparMelhores(p, 'asahi');
  assert.equal(vestidas(p, 'asahi')[0], 'amanhecer');
});

test('as melhores: só uma Única ou Secreta, e os outros espaços ficam com a melhor das demais', () => {
  const p = colecao(['coracao', UNICO], ['tear', UNICO], ['quinta', SECRETO], ['musgo', 3], ['escriba', 4]);
  q.equiparMelhores(p, 'asahi');
  assert.deepEqual(vestidas(p, 'asahi'), ['quinta', 'musgo', 'escriba']);
  const coracao = p.pecas.find((x) => x.modelo === 'coracao');
  assert.equal(q.sairiaDeOutro(p, coracao, 'asahi').modelo, 'quinta', 'a tela avisa qual sai');
  assert.equal(q.sairiaDeOutro(p, coracao, 'nagi'), undefined);
  const so = q.colecaoInicial(); so.pecas = []; so.equipado = { asahi: {} };
  assert.equal(q.equiparMelhores(so, 'asahi'), 0, 'sem peças, nada quebra');
});

test('a comparação cabe na ficha do Arsenal no pior caso', () => {
  const casos = Object.keys(MODELOS).flatMap((id) => (MODELOS[id].fixa ? [peca(id, MODELOS[id].fixa, 10)] : [0, 1, EPICO, 4, MITICO].flatMap((r) => (r ? q.extrasPara(id) : [null]).map((e) => peca(id, r, 10, e)))));
  const guardadas = new Map();
  const conta = (t) => guardadas.get(t) ?? guardadas.set(t, quebrar(t, 326).length).get(t);
  for (const e of Object.keys(ESPACOS)) {
    const dele = casos.filter((c) => MODELOS[c.modelo].espaco === e);
    for (const a of dele) for (const b of dele) {
      if (MODELOS[a.modelo].dono && MODELOS[b.modelo].dono && MODELOS[a.modelo].dono !== MODELOS[b.modelo].dono) continue;
      const r = q.compararPecas(a, b);
      const conjunto = Boolean(MODELOS[a.modelo].dono) !== Boolean(MODELOS[b.modelo].dono) ? 1 : 0;
      const linhas = r.linhas.length + conjunto;
      const cabem = Math.floor((295 - (160 + linhas * 13 + 4)) / 13);
      const sai = b.raridade >= UNICO ? peca('colecionadora') : undefined;
      const frases = q.frasesDaTroca(r, b, sai, cabem, conta);
      assert.equal(frases.some((f) => f.tom === 'sobe'), r.ganha.length > 0, 'o que se ganha nunca some');
      const soma = frases.reduce((s, f) => s + conta(f.texto), 0);
      assert.ok(soma <= cabem, `${a.modelo} ${a.raridade} ${a.extra} > ${b.modelo} ${b.raridade} ${b.extra}: ${soma} em ${cabem}`);
      for (const l of r.linhas) assert.ok(larguraDe(l.nome) + larguraDe(l.antes) <= 250 && larguraDe(l.depois) <= 50, l.nome);
    }
  }
});

test('as melhores: abaixo do Épico vale a força, e do Épico em diante, a raridade', () => {
  const p = colecao(['raiz', 1, 10], ['raiz', 2, 1]);
  q.equiparMelhores(p, 'asahi');
  assert.equal(p.pecas.find((x) => x.n === p.equipado.asahi.cajado).raridade, 1, 'Incomum nível 10 passa Rara nível 1');
  q.novaPeca(p, 'inverno', EPICO);
  q.equiparMelhores(p, 'asahi');
  assert.equal(vestidas(p, 'asahi')[0], 'inverno');
  const luvas = colecao(['ferreiro', 0, 10], ['ferreiro', 2, 1]);
  q.equiparMelhores(luvas, 'asahi');
  assert.equal(luvas.pecas.find((x) => x.n === luvas.equipado.asahi.luvas).raridade, 2, 'nas luvas, quem dá mais trocas é a raridade');
});

test('as melhores: não desmontam o conjunto que o herói já veste', () => {
  const p = colecao(['veleiro', 2], ['vendaval', 2], ['mensageiro', 2], ['veleiro', 1, 10], ['viagem', MITICO, 10], ['quinta', SECRETO], ['mensageiro', 4]);
  for (const m of ['veleiro', 'vendaval', 'mensageiro']) q.equipar(p, p.pecas.find((x) => x.modelo === m && x.raridade === 2).n, 'nagi');
  assert.equal(q.equiparMelhores(p, 'nagi'), 1, 'só as luvas melhoram');
  assert.deepEqual(vestidas(p, 'nagi'), ['veleiro', 'vendaval', 'mensageiro']);
  assert.ok(q.conjuntoDe(q.equipadas(p, 'nagi')).tres);
});

test('as melhores: uma Única não esvazia um espaço à toa, e repetir nunca muda nada', () => {
  const p = colecao(['forja', MITICO, 10], ['coracao', UNICO], ['quinta', SECRETO], ['vendaval', 2]);
  p.pecas = p.pecas.filter((x) => x.modelo !== 'penas');
  p.equipado = { asahi: { cajado: p.pecas.find((x) => x.raridade === MITICO).n, manto: p.pecas.find((x) => x.modelo === 'coracao').n, luvas: p.pecas.find((x) => x.modelo === 'ferreiro').n } };
  assert.equal(q.equiparMelhores(p, 'asahi'), 0);
  let semente = 7; const sorte = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };
  const ids = Object.keys(MODELOS);
  for (let i = 0; i < 1500; i++) {
    const c = q.colecaoInicial(['asahi', 'nagi']);
    for (let k = 0; k < 9; k++) { const id = ids[Math.floor(sorte() * ids.length)]; if (MODELOS[id].fixa) q.receberFeitaAMao(c, id); else q.novaPeca(c, id, Math.floor(sorte() * 6), sorte).nivel = 1 + Math.floor(sorte() * 10); }
    for (let k = 0; k < 5; k++) q.equipar(c, c.pecas[Math.floor(sorte() * c.pecas.length)].n, 'nagi');
    const antes = q.equipadas(c, 'nagi');
    q.equiparMelhores(c, 'nagi');
    const depois = q.equipadas(c, 'nagi');
    assert.ok(depois.length >= antes.length, 'nunca menos peças vestidas');
    assert.ok(depois.filter((x) => x.raridade >= UNICO).length <= 1);
    const [a, b] = [antes, depois].map(q.conjuntoDe);
    assert.ok(b.quantas >= a.quantas || a.quantas < 2, 'o conjunto não encolhe');
    assert.ok(b.tres || !a.tres);
    assert.equal(q.equiparMelhores(c, 'nagi'), 0, 'apertar de novo não troca');
  }
});
