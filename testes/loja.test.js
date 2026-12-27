import test from 'node:test';
import assert from 'node:assert/strict';
import { LOJA, CHANCES_DA_LOJA, MELHORIAS } from '../src/dados/loja.js';
import { MODELOS, RARIDADES, RARIDADE_MAXIMA, RARO, CHANCES, LIMITE_DE_PECAS, PECAS_DA_FORJA, SORTE_PROTEGIDA } from '../src/dados/equipamentos.js';
import { JOGAVEIS } from '../src/dados/herois.js';
import * as q from '../src/sistemas/equipamentos.js';
import * as l from '../src/sistemas/loja.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { podeSortear, gastarSorteio } from '../src/sistemas/plano.js';
import { carregar, ensaiar, mudarColecao, registrarPartida, travarProgresso } from '../src/sistemas/salvamento.js';

const caixa = (inicio = {}) => { const m = new Map(Object.entries(inicio)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const semente = (n) => { let s = n; return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; };
const quem = (muda) => ({ heroi: 'asahi', livres: ['asahi', 'nagi'], andar: 1, ...muda });
const nova = (muda, n = 1, melhorias = {}) => {
  const p = q.colecaoInicial(['asahi', 'nagi']);
  const loja = { ...l.lojaNova(), melhorias };
  l.novaVitrine(p, loja, quem(muda), semente(n));
  return { p, loja };
};

test('cair no andar 2 rende perto de 110 moedas, e vencer o bloco, perto de 450', () => {
  // Tempos do meio das partidas dos robôs em cada caso.
  const total = (tempo, chefes, vencidos) => q.ganhosDaPartida({ tempo, chefes, vencidos }).total;
  assert.ok(Math.abs(total(570, 1, 1) - 110) <= 10, String(total(570, 1, 1)));
  assert.ok(Math.abs(total(1360, 4, 4) - 450) <= 15, String(total(1360, 4, 4)));
  // Ir mais longe sempre rende mais, mesmo sem vencer.
  const escada = [total(300, 0, 0), total(570, 1, 1), total(868, 2, 2), total(1289, 3, 3), total(1360, 4, 4), total(1900, 5, 5)];
  assert.deepEqual([...escada].sort((a, b) => a - b), escada);
  const { bolso, total: comBolso } = q.ganhosDaPartida({ tempo: 1360, chefes: 4, vencidos: 4 }, 2, 0.3);
  assert.equal(comBolso, Math.floor((total(1360, 4, 4) + 10) * 1.3));
  assert.equal(bolso, comBolso - total(1360, 4, 4) - 10);
});

test('a vitrine traz modelos diferentes, uma peça de quem sobe, algo Raro e um desconto', () => {
  for (let n = 1; n <= 400; n++) {
    const andar = 1 + (n % 22);
    const heroi = JOGAVEIS[n % JOGAVEIS.length];
    const { loja } = nova({ andar, heroi, livres: JOGAVEIS }, n, n % 3 ? {} : { prateleira: 2 });
    const { vitrine: v } = loja;
    assert.equal(v.length, n % 3 ? 4 : 6);
    assert.equal(new Set(v.map((o) => o.modelo)).size, v.length);
    assert.ok(v.every((o) => !MODELOS[o.modelo].fixa), 'Únicos e Secretos não se vendem');
    assert.ok(v.some((o) => MODELOS[o.modelo].dono === heroi));
    assert.ok(v.some((o) => o.raridade >= RARO));
    assert.equal(v.filter((o) => o.desconto).length, 1);
    assert.ok(v.every((o) => Boolean(o.extra) === Boolean(RARIDADES[o.raridade].extra)));
  }
  // Peças de quem ainda está preso não aparecem.
  for (let n = 1; n <= 100; n++) assert.ok(nova({ livres: ['asahi'] }, n).loja.vitrine.every((o) => MODELOS[o.modelo].dono !== 'nagi'));
});

test('a primeira peça de herói é uma que falta, enquanto faltar', () => {
  const p = q.colecaoInicial();
  const dele = q.modelosDe('asahi');
  for (const id of dele.slice(1)) q.novaPeca(p, id);
  for (let n = 1; n <= 40; n++) {
    const loja = l.lojaNova();
    l.novaVitrine(p, loja, quem(), semente(n));
    assert.equal(loja.vitrine[0].modelo, dele[0]);
  }
});

test('comprar cobra, guarda a mesma peça e não se repete', () => {
  const { p, loja } = nova({}, 5);
  const i = loja.vitrine.findIndex((o) => o.raridade >= RARO);
  const preco = l.precoDe(loja.vitrine[i]);
  p.moedas = preco - 1;
  assert.equal(l.impedimento(p, loja.vitrine[i]), 'moedas');
  assert.equal(l.comprarPeca(p, loja, i), 0);
  p.moedas = preco;
  const n = l.comprarPeca(p, loja, i);
  const { modelo, raridade, extra } = loja.vitrine[i];
  assert.deepEqual(q.pecaDe(p, n), { n, modelo, raridade, nivel: 1, extra });
  assert.equal(p.moedas, 0);
  p.moedas = 9999;
  assert.equal(l.comprarPeca(p, loja, i), 0, 'vendida');
  assert.equal(l.compradaDe(p, loja.vitrine[i]).n, n);
  // O número de uma peça que saiu pode voltar em outra: a vitrine não se confunde.
  p.pecas.pop();
  q.novaPeca(p, modelo === 'raiz' ? 'penas' : 'raiz');
  assert.equal(l.compradaDe(p, loja.vitrine[i]), null);
  while (p.pecas.length < LIMITE_DE_PECAS) q.novaPeca(p, 'raiz');
  assert.equal(l.impedimento(p, loja.vitrine.find((o) => !o.vendida)), 'cheia');
  assert.equal(l.comprarPeca(p, loja, 99), 0);
});

test('comprar para revender ou para forjar nunca dá lucro', () => {
  for (let r = 0; r <= RARIDADE_MAXIMA; r++) {
    const menor = l.precoDe({ raridade: r, desconto: true });
    assert.ok(menor > RARIDADES[r].venda * 2, RARIDADES[r].nome);
    assert.ok(menor % 5 === 0 && menor < l.precoDe({ raridade: r }));
    if (r < RARIDADE_MAXIMA) assert.ok(menor * (1 + PECAS_DA_FORJA) > RARIDADES[r + 1].venda * 2);
  }
  CHANCES_DA_LOJA.forEach((linha, i) => {
    assert.equal(linha.length, CHANCES[i].length);
    assert.equal(linha.reduce((s, v) => s + v, 0), 100);
    assert.ok(linha[0] <= CHANCES[i][0], 'quem paga não acha mais peças simples que quem vence chefe');
  });
});

test('a peça guardada fica; o resto muda a cada subida de verdade', () => {
  const g = caixa();
  mudarColecao((c, loja, eu) => l.abrirLoja(c, loja, eu, semente(3)), g);
  const antes = carregar(g).loja;
  assert.equal(antes.vista, true);
  assert.equal(mudarColecao((c, loja) => l.guardarPeca(loja, 1), g).feito, 'guardou');
  assert.equal(mudarColecao((c, loja) => l.guardarPeca(loja, 2), g).feito, 'guardou');
  const guardada = carregar(g).loja.vitrine[2];
  assert.deepEqual(carregar(g).loja.vitrine.map((o) => Boolean(o.guardada)), [false, false, true, false], 'uma por vez');
  registrarPartida(Object.assign(criarEstado(), { tempo: LOJA.subidaMinima - 1 }), 'badalada', g);
  assert.deepEqual(carregar(g).loja.vitrine[2], guardada, 'uma subida curta não troca nada');
  assert.equal(carregar(g).loja.vista, true);
  registrarPartida(Object.assign(criarEstado(), { tempo: LOJA.subidaMinima }), 'badalada', g);
  const depois = carregar(g).loja;
  assert.deepEqual(depois.vitrine[0], guardada);
  assert.equal(depois.vitrine.length, 4);
  assert.equal(depois.vista, false);
  assert.equal(mudarColecao((c, loja) => l.guardarPeca(loja, 0), g).feito, 'soltou');
  assert.ok(!carregar(g).loja.vitrine.some((o) => o.guardada));
});

test('renovar custa o dobro a cada vez e volta ao começo depois da subida', () => {
  const { p, loja } = nova();
  p.moedas = 29;
  assert.equal(l.renovar(p, loja, quem()), false);
  p.moedas = 30 + 60 + 120;
  for (const resta of [180, 120, 0]) { assert.ok(l.renovar(p, loja, quem())); assert.equal(p.moedas, resta); }
  assert.equal(l.precoDeRenovar(loja), 240);
  l.novaVitrine(p, loja, quem());
  assert.equal(l.precoDeRenovar(loja), LOJA.renovar);
});

test('cada melhoria cobra o preço do nível, muda o que promete e para no máximo', () => {
  const { p, loja } = nova();
  for (const [id, m] of Object.entries(MELHORIAS)) {
    assert.ok(m.precos.every((v, i) => i === 0 || v > m.precos[i - 1]));
    m.precos.forEach((preco, i) => {
      assert.equal(l.custoDaMelhoria(loja, id), preco);
      p.moedas = preco - 1;
      assert.equal(l.comprarMelhoria(p, loja, id, quem()), false);
      p.moedas = preco;
      const vitrine = loja.vitrine.length;
      assert.ok(l.comprarMelhoria(p, loja, id, quem(), semente(i + 1)));
      assert.equal(p.moedas, 0);
      if (id === 'prateleira') assert.equal(loja.vitrine.length, vitrine + 1, 'a peça nova já chega');
      assert.ok(m.texto(i + 1).length > 10);
    });
    p.moedas = 99999;
    assert.equal(l.custoDaMelhoria(loja, id), null);
    assert.equal(l.comprarMelhoria(p, loja, id, quem()), false);
  }
  assert.deepEqual(loja.melhorias, l.melhoriasCompletas());
  assert.equal(l.lugares(loja), LOJA.lugaresMaximos);
  assert.equal(l.sorteProtegida(loja), SORTE_PROTEGIDA - 4);
  assert.equal(new Set(loja.vitrine.map((o) => o.modelo)).size, 6);
});

test('o faro adianta o Épico do chefe, e o bolso aumenta o que a subida rende', () => {
  const p = { ...q.colecaoInicial(), azar: 4 };
  const epico = (protegida) => q.ofertaDoChefe(1, p, 'asahi', semente(9), protegida).some((o) => o.raridade >= 3);
  assert.equal(epico(undefined), false);
  assert.equal(epico(4), true);
  const g = caixa();
  const e = Object.assign(criarEstado(), { tempo: 1000 });
  assert.equal(registrarPartida(e, 'badalada', g).moedas, 100);
  mudarColecao((c, loja) => { loja.melhorias.bolso = 3; return true; }, g);
  const r = registrarPartida(e, 'badalada', g);
  assert.deepEqual([r.moedas, r.ganhos.bolso], [130, 30]);
});

test('números estragados não viram moedas nem apagam as que você tem', () => {
  for (const ruim of [{ tempo: NaN, chefes: 'x', vencidos: null }, { tempo: -5, chefes: -1, vencidos: -4 }, { tempo: undefined }]) assert.equal(q.ganhosDaPartida(ruim, NaN).total, 0);
  const antes = performance.now();
  const louco = q.ganhosDaPartida({ tempo: 1e30, chefes: 1e10, vencidos: 1e10 }, 1e10, 0.3).total;
  assert.ok(Number.isSafeInteger(louco) && performance.now() - antes < 50);
  const g = caixa();
  mudarColecao((c) => { c.moedas = q.MOEDAS_NO_MAXIMO - 10; return true; }, g);
  registrarPartida(Object.assign(criarEstado(), { tempo: 1360, chefes: 4, vencidos: 4 }), 'badalada', g);
  assert.equal(carregar(g).colecao.moedas, q.MOEDAS_NO_MAXIMO, 'para no limite, sem virar zero');
  assert.equal(q.lerColecao({ ...q.colecaoInicial(), moedas: 9e9 }).moedas, q.MOEDAS_NO_MAXIMO);
});

test('Kuri se apresenta uma vez só, mesmo que a vitrine já tenha chegado antes', () => {
  const g = caixa();
  registrarPartida(Object.assign(criarEstado(), { tempo: 400 }), 'badalada', g);
  const { loja } = carregar(g);
  assert.deepEqual([loja.vitrine.length, loja.conhece], [4, false]);
  mudarColecao((c, l2, eu) => l.abrirLoja(c, l2, eu), g);
  registrarPartida(Object.assign(criarEstado(), { tempo: 400 }), 'badalada', g);
  assert.equal(carregar(g).loja.conhece, true);
});

test('a tela só compra a peça que mostrou', () => {
  const { loja } = nova({}, 7);
  const [a, b] = loja.vitrine;
  assert.ok(l.mesmaPeca(a, { ...a, guardada: true }));
  assert.ok(!l.mesmaPeca(a, b) && !l.mesmaPeca(undefined, a) && !l.mesmaPeca({ ...a, vendida: 9 }, a) && !l.mesmaPeca({ ...a, raridade: 5 }, a));
});

test('na primeira escolha livre as trocas não gastam nada', () => {
  const e = Object.assign(criarEstado(), { sorteios: 1, sorteioGratis: true, primeiraLivre: true });
  for (let i = 0; i < 5; i++) assert.ok(gastarSorteio(e));
  assert.deepEqual([e.sorteios, e.sorteioGratis, e.feitos.sorteios], [1, true, 5]);
  e.primeiraLivre = false;
  assert.ok(gastarSorteio(e) && gastarSorteio(e));
  assert.equal(podeSortear(e), false);
});

test('a loja salva sobrevive a dados velhos ou estragados', () => {
  assert.deepEqual(carregar(caixa({ 'acorde.progresso': JSON.stringify({ versao: 1, colecao: { moedas: 40 } }) })).loja, l.lojaNova(), 'quem já joga começa com a loja por abrir');
  for (const ruim of [null, 7, 'x', [], { vitrine: 'x', melhorias: 3 }, { vitrine: [null, 5, { modelo: 'constructor', raridade: 0 }, { modelo: 'quinta', raridade: 7 }, { modelo: 'raiz', raridade: 6 }, { modelo: 'raiz', raridade: '1' }] }, { renovou: -1, vista: 'sim', melhorias: { bolso: 9, constructor: 1, faro: 1.5 } }]) {
    assert.deepEqual(l.lerLoja(ruim), l.lojaNova(), JSON.stringify(ruim));
  }
  const boa = { vitrine: [{ modelo: 'raiz', raridade: 2, extra: 'vidaMax', desconto: true, guardada: true }, { modelo: 'raiz', raridade: 0 }, { modelo: 'penas', raridade: 0, extra: 'vidaMax', guardada: true }, { modelo: 'musgo', raridade: 1, extra: 'hacker', vendida: 4, guardada: true }], renovou: 2, vista: true, conhece: true, melhorias: { bolso: 2 } };
  assert.deepEqual(l.lerLoja(boa), { ...boa, vitrine: [{ modelo: 'raiz', raridade: 2, extra: 'vidaMax', desconto: true, guardada: true }, { modelo: 'penas', raridade: 0, extra: null }, { modelo: 'musgo', raridade: 1, extra: null, vendida: 4 }] });
  // O que se lê é o que se salvou.
  const { p, loja } = nova({}, 8, { prateleira: 1, faro: 2 });
  p.moedas = 5000;
  l.comprarPeca(p, loja, 1);
  l.guardarPeca(loja, 2);
  assert.deepEqual(l.lerLoja(JSON.parse(JSON.stringify(loja))), loja);
});

test('Kuri, a banca e as melhorias usam desenhos que existem', async () => {
  globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} } };
  globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
  globalThis.document ??= { addEventListener() {} };
  const { ENFEITES } = await import('../src/cenas/Loja.js');
  const { montarDesenhos } = await import('../src/arte/desenhos.js');
  const d = montarDesenhos();
  for (const nome of [...ENFEITES.map(([, , i]) => i), ...Object.values(MELHORIAS).map((m) => m.icone), 'icone_moeda', 'kuri_parada_5', 'kuri_pisca_0', 'kuri_orelha_0', 'kuri_sorri_3', 'kuri_pena_1']) assert.ok(d[nome], nome);
  // Toda fala cabe no balão: 5 linhas de 160 pixels.
  const { quebrar } = await import('../src/sistemas/mudancas.js');
  const { FALAS } = await import('../src/dados/loja.js');
  const falas = [...Object.values(FALAS).flatMap((f) => (typeof f === 'function' ? [f('Asahi'), f(2475)] : f)), ...Object.values(MELHORIAS).map((m) => m.fala)];
  for (const f of falas) assert.ok(f && quebrar(f, 160).length <= 5, f);
});

test('o aviso no menu só acende com vitrine nova e moedas para algo', () => {
  const { p, loja } = nova();
  p.moedas = 10;
  assert.equal(l.temNaLoja(p, loja), false);
  p.moedas = 5000;
  assert.equal(l.temNaLoja(p, loja), true);
  l.abrirLoja(p, loja, quem());
  assert.equal(l.temNaLoja(p, loja), false);
  assert.equal(l.temNaLoja({ ...p, moedas: 24 }, l.lojaNova()), false);
  assert.equal(l.temNaLoja({ ...p, moedas: 25 }, l.lojaNova()), true);
  // Coleção cheia e melhorias completas: não há o que levar.
  while (p.pecas.length < LIMITE_DE_PECAS) q.novaPeca(p, 'raiz');
  assert.equal(l.temNaLoja({ ...p, moedas: 9999 }, { ...loja, vista: false, melhorias: l.melhoriasCompletas() }), false);
});

test('a loja da sala de testes gasta de mentira', () => {
  const g = caixa();
  mudarColecao((c) => { c.moedas = 12; return true; }, g);
  const antes = g.getItem('acorde.progresso');
  const ensaio = ensaiar(9999, g);
  travarProgresso(true);
  try {
    mudarColecao((c, loja, eu) => l.abrirLoja(c, loja, eu), ensaio);
    assert.ok(mudarColecao((c, loja) => l.comprarPeca(c, loja, 0), ensaio).feito);
    assert.ok(mudarColecao((c, loja, eu) => l.comprarMelhoria(c, loja, 'bolso', eu), ensaio).feito);
    const { colecao, loja } = carregar(ensaio);
    assert.equal(colecao.pecas.length, 4);
    assert.ok(colecao.moedas < 9999 && loja.melhorias.bolso === 1);
    mudarColecao((c) => { c.moedas = 1; return true; }, g);
  } finally { travarProgresso(false); }
  assert.equal(g.getItem('acorde.progresso'), antes);
});
