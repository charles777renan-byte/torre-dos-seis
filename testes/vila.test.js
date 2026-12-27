import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { MORADORES, PARTE, PERTENCE, PRATOS, PRIMEIRO_PRATO, PRONTOS, TRAJES_POR_HEROI } from '../src/dados/vila.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';
import { ANDARES } from '../src/dados/andares/index.js';
import { ESPACOS, RARIDADES } from '../src/dados/equipamentos.js';
import { acharPertence, casaNoPonto, comEsteTraje, completo, estadoDaCasa, guardarTraje, lerVila, levarDaVila, pecaDoTraje, pertenceDoAndar, podeReabrir, reabrir, soltarTraje, temNaVila, trajesDe, trocarPrato, vestirTraje, vilaNova } from '../src/sistemas/vila.js';
import { carregar, guardarPertence, mudarProgresso } from '../src/sistemas/salvamento.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { energiaParaSubir, ganharEnergia, manaDoNivel } from '../src/sistemas/niveis.js';
import { contarNaMoeda, guardarReliquia, reliquiasNoInstante, sortearReliquias, velaAcesa } from '../src/sistemas/reliquias.js';
import { extraDaForja, extrasPara, forjar, novaPeca, vender } from '../src/sistemas/equipamentos.js';
import { fotografar, guardarSubida, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { Santuarios } from '../src/entidades/Santuarios.js';
import { Pratos } from '../src/entidades/Pratos.js';
import { Escadaria } from '../src/entidades/Escadaria.js';
import { CONTRASTE } from '../src/dados/contraste.js';
import { LOTES } from '../src/arte/vila.js';
import { ICONES_DESENHADOS } from '../src/arte/icones.js';

const gaveta = (p) => { let t = p ? JSON.stringify(p) : null; return { getItem: () => t, setItem: (_, v) => { t = v; }, removeItem: () => { t = null; } }; };
const comVila = (vila, moedas = 0) => { const g = gaveta(); mudarProgresso((p) => { Object.assign(p.vila, vila); p.colecao.moedas = moedas; return true; }, g); return g; };

test('o clique acha a casa debaixo do mouse, e o "!" da borda vale pela casa de fora', () => {
  const de = (id) => LOTES.findIndex((l) => l.id === id);
  for (const camera of [0, 216, 468, 740]) for (const [i, { x }] of LOTES.entries()) for (const d of [-40, 0, 40]) {
    const naTela = x - camera + d;
    if (naTela > 0 && naTela < 640) assert.equal(casaNoPonto(LOTES, naTela, 200, camera, 640), i, `${LOTES[i].id} ${camera} ${d}`);
  }
  assert.equal(casaNoPonto(LOTES, 662 - 400, 200, 400, 640), -1, 'no portão não há casa');
  const chamam = [de('nara'), de('berta')];
  assert.equal(casaNoPonto(LOTES, 14, 155, 576, 640, chamam), de('berta'), 'das duas que ficaram para trás, a mais perto');
  assert.equal(casaNoPonto(LOTES, 14, 155, 216, 640, chamam), de('nara'));
  assert.notEqual(casaNoPonto(LOTES, 14, 220, 576, 640, chamam), de('berta'), 'abaixo do "!" vale o que está ali');
});

test('nenhuma tela lê o ponto cru do mouse: com a interface Pequena ou Grande ele vem três vezes maior', () => {
  const pasta = new URL('../src/cenas/', import.meta.url);
  for (const f of readdirSync(pasta)) {
    const cru = readFileSync(new URL(f, pasta), 'utf8').replace(/getWorldPoint\([^)]*\)/g, '').match(/\b(ponteiro|activePointer|pointer)\.[xy]\b|\b(area|on)\([^\n]*\((_?p)\) => [\s\S]{0,120}?\b\3\.[xy]\b/);
    assert.equal(cru, null, `${f}: use a câmera (getWorldPoint) ou worldX`);
  }
});

test('cada morador tem a casa dele na rua, e quem já pode voltar tem pedido, preço e ícone', () => {
  assert.deepEqual(LOTES.map((l) => l.id).filter((id) => id !== 'kuri').sort(), Object.keys(MORADORES).sort());
  assert.equal(Object.keys(MORADORES).length, 10);
  for (const id of PRONTOS) {
    const m = MORADORES[id];
    assert.ok(m.parte <= PARTE && m.custo > 0 && m.pede > 0, id);
    assert.ok(m.andares.every((n) => n >= 1 && n <= ANDARES.length), id);
    assert.ok(ICONES_DESENHADOS[m.icone], m.icone);
    // Uma subida que passa pelos andares dele já dá conta do pedido.
    assert.ok(m.andares.length >= m.pede, id);
  }
  for (const d of Object.values(PRATOS)) assert.ok(ICONES_DESENHADOS[d.icone], d.icone);
});

test('o objeto do andar é de quem falta menos, um por andar em cada subida', () => {
  const v = vilaNova();
  assert.equal(pertenceDoAndar(v, 1, 7), 'berta');
  assert.equal(acharPertence(v, 'berta', 1, 7), 1);
  assert.equal(pertenceDoAndar(v, 1, 7), null, 'este andar já deu o dele nesta subida');
  assert.equal(pertenceDoAndar(v, 1, 8), 'berta', 'outra subida, outro objeto');
  assert.equal(pertenceDoAndar(v, 2, 7), 'berta', 'falta menos para Berta que para Otto');
  assert.equal(acharPertence(v, 'berta', 2, 7), 2);
  assert.ok(completo(v, 'berta'));
  assert.equal(acharPertence(v, 'berta', 1, 9), 0, 'não passa do que ela pediu');
  assert.equal(pertenceDoAndar(v, 2, 9), 'otto');
  assert.equal(pertenceDoAndar(v, 8, 9), 'orin', 'o Arquimago ainda não se deixa achar');
  assert.equal(pertenceDoAndar(v, ANDARES.length + 3, 9), 'otto', 'na subida sem fim os andares se repetem');
});

test('duas subidas de quatro andares trazem os três primeiros moradores', () => {
  const v = vilaNova();
  for (const subida of [1, 2]) for (let a = 1; a <= 4; a++) { const id = pertenceDoAndar(v, a, subida); if (id) acharPertence(v, id, a, subida); }
  assert.deepEqual(PRONTOS.filter((id) => completo(v, id)), PRONTOS.filter((id) => MORADORES[id].parte === 1));
});

test('o que você acha fica salvo na hora, e a reforma gasta moedas uma vez só', () => {
  const g = comVila({}, 99);
  assert.equal(guardarPertence('berta', 1, 5, g), 1);
  assert.equal(guardarPertence('berta', 2, 5, g), 2);
  assert.equal(carregar(g).vila.objetos.berta, 2);
  assert.ok(!podeReabrir(carregar(g), 'berta') && !temNaVila(carregar(g)));
  assert.equal(mudarProgresso((p) => reabrir(p, 'berta'), g).feito, false, 'falta uma moeda');
  mudarProgresso((p) => { p.colecao.moedas = 150; return true; }, g);
  assert.ok(temNaVila(carregar(g)));
  assert.ok(mudarProgresso((p) => reabrir(p, 'berta'), g).feito);
  const p = carregar(g);
  assert.deepEqual([p.colecao.moedas, estadoDaCasa(p.vila, 'berta'), p.vila.prato], [50, 'mora', PRIMEIRO_PRATO]);
  assert.equal(mudarProgresso((q) => reabrir(q, 'berta'), g).feito, false);
  assert.equal(carregar(g).colecao.moedas, 50);
});

test('uma vila estragada ou de antes dela existir abre vazia, sem travar', () => {
  for (const lida of [undefined, null, 5, [], { moradores: { ninguem: 1, constructor: 1 }, objetos: { berta: -3, otto: 'x' }, prato: 'pedra', trajes: { asahi: 'nada' }, ultima: { id: 'a' } }]) assert.deepEqual(lerVila(lida), vilaNova());
  assert.equal(lerVila({ moradores: { berta: 1 }, prato: 'pedra' }).prato, PRIMEIRO_PRATO);
  assert.equal(lerVila({ objetos: { berta: 40 } }).objetos.berta, MORADORES.berta.pede);
  assert.equal(lerVila({ prato: 'torta' }).prato, null, 'sem Berta não há prato');
});

test('o Mingau corta só os cinco primeiros níveis', () => {
  const e = Object.assign(criarEstado(), { vila: { moradores: {}, prato: 'mingau', gasto: false } });
  assert.deepEqual([1, 5, 6].map((nivel) => manaDoNivel({ ...e, nivel }) / energiaParaSubir(nivel)), [0.5, 0.5, 1]);
  const cheio = [1, 2, 3, 4, 5].reduce((s, n) => s + energiaParaSubir(n), 0);
  assert.equal(ganharEnergia(e, cheio / 2), 5);
  const sem = criarEstado();
  assert.ok(ganharEnergia(sem, cheio / 2) < 5);
});

const luta = (prato, extra = {}) => {
  const c = { avisos: [], curas: [], estado: Object.assign(criarEstado(), { vida: 0, vila: { moradores: {}, prato, gasto: false } }), atributos: { vidaMax: 110 }, jogador: { x: 0, y: 0, invulneravel: 0 }, efeitos: { congelar() {}, anim() {} }, desacelerar() {}, mundo: { avisar: (t) => c.avisos.push(t) }, horda: { noCirculo(_x, _y, _r, f) { f(c.perto); } }, perto: { x: 10, y: 0, firmeza: 0, tipo: {} }, curar: (v) => c.curas.push(v), ...extra };
  return c;
};

test('o Ensopado segura um golpe fatal por subida, e o empurrão vem depois do golpe', () => {
  const c = luta('ensopado');
  const p = new Pratos(c);
  assert.ok(p.segurar());
  assert.deepEqual([c.estado.vida, c.estado.vila.gasto, c.perto.kx], [33, true, undefined]);
  p.avancar();
  assert.ok(c.perto.kx > 0);
  c.estado.vida = 0;
  assert.equal(p.segurar(), false);
  assert.equal(c.estado.vida, 0);
  for (const outro of [null, 'torta', 'mingau']) assert.equal(new Pratos(luta(outro)).segurar(), false);
});

test('a Torta cura na escadaria, venha o prêmio que vier', () => {
  for (const [prato, quanto] of [['torta', [PRATOS.torta.cura]], ['ensopado', []], [null, []]]) { const c = luta(prato); new Pratos(c).naEscadaria(); assert.deepEqual(c.curas, quanto); }
  assert.match(String(Escadaria.prototype.subir), /naEscadaria/);
});

test('as relíquias de Otto só entram no sorteio com ele na Vila', () => {
  const deOtto = Object.keys(RELIQUIAS).filter((id) => RELIQUIAS[id].morador === 'otto');
  assert.deepEqual(deOtto, ['vela', 'duasFaces']);
  const vistas = (e) => new Set(Array.from({ length: 400 }, () => sortearReliquias(e)).flat().map((c) => c.id));
  assert.ok(!deOtto.some((id) => vistas(criarEstado()).has(id)));
  const e = Object.assign(criarEstado(), { vila: { moradores: { otto: 1 }, prato: null, gasto: false } });
  assert.ok(deOtto.every((id) => vistas(e).has(id)));
});

test('Vela Invertida: a área cresce só com menos de 40% da vida', () => {
  const e = Object.assign(criarEstado(), { vida: 39 });
  guardarReliquia(e, 'vela');
  const a = { area: 2 };
  reliquiasNoInstante(e, a, 100);
  assert.ok(Math.abs(a.area - 2.6) < 1e-9);
  assert.equal(velaAcesa({ ...e, vida: 40 }, 100), false);
  assert.equal(velaAcesa({ ...e, vida: 0 }, 100), false);
  assert.equal(velaAcesa({ ...e, reliquias: {} }, 100), false);
});

test('Moeda de Duas Faces: o terceiro elite vale uma carta', () => {
  const e = criarEstado();
  guardarReliquia(e, 'duasFaces');
  assert.deepEqual(Array.from({ length: 7 }, () => contarNaMoeda(e.reliquias.duasFaces)), [false, false, true, false, false, true, false]);
  assert.equal(contarNaMoeda(undefined), false);
});

test('a forja dá o atributo que Otto mostrou, e o mesmo não sai sempre', () => {
  const p = carregar(gaveta()).colecao;
  for (let i = 0; i < 40; i++) novaPeca(p, 'faisca' in p ? 'faisca' : p.pecas[0].modelo, 1);
  const base = p.pecas.at(-1);
  const previsto = extraDaForja(base);
  assert.ok(extrasPara(base.modelo).includes(previsto));
  assert.ok(forjar(p, base.n));
  assert.ok(RARIDADES[base.raridade].extra);
  assert.equal(base.extra, previsto);
  assert.equal(extraDaForja(base), previsto, 'depois de forjada, ele não muda');
  const saem = new Set(p.pecas.map((q) => extraDaForja({ ...q, extra: null })));
  assert.ok(saem.size >= Math.min(4, extrasPara(base.modelo).length), [...saem].join());
});

test('um traje guarda peças, habilidade e skin, e volta com tudo', () => {
  const g = comVila({ moradores: { lina: 1 } });
  mudarProgresso((p) => guardarTraje(p, 'asahi', 0), g);
  let p = carregar(g);
  assert.ok(comEsteTraje(p, 'asahi', trajesDe(p.vila, 'asahi')[0]));
  mudarProgresso((q) => { const n = novaPeca(q.colecao, q.colecao.pecas[0].modelo, 2).n; q.colecao.equipado.asahi.cajado = n; delete q.colecao.equipado.asahi.luvas; q.especial = 'pausa'; return true; }, g);
  p = carregar(g);
  assert.ok(!comEsteTraje(p, 'asahi', trajesDe(p.vila, 'asahi')[0]));
  const antes = structuredClone(p.colecao.equipado.asahi);
  mudarProgresso((q) => guardarTraje(q, 'asahi', 1) && vestirTraje(q, 'asahi', 0), g);
  p = carregar(g);
  assert.ok(comEsteTraje(p, 'asahi', trajesDe(p.vila, 'asahi')[0]));
  assert.notDeepEqual(p.colecao.equipado.asahi, antes);
  mudarProgresso((q) => vestirTraje(q, 'asahi', 1), g);
  p = carregar(g);
  assert.deepEqual([p.colecao.equipado.asahi, p.especial], [antes, 'pausa']);
  assert.ok(mudarProgresso((q) => soltarTraje(q, 'asahi', 1), g).feito);
  assert.deepEqual(trajesDe(carregar(g).vila, 'asahi').map(Boolean), [true, false, false]);
  assert.equal(trajesDe(vilaNova(), 'nagi').length, TRAJES_POR_HEROI);
});

test('sem Lina não há traje, e uma peça vendida deixa só o lugar dela vazio', () => {
  const sem = comVila({});
  assert.equal(mudarProgresso((p) => guardarTraje(p, 'asahi', 0), sem).feito, false);
  const g = comVila({ moradores: { lina: 1 } });
  mudarProgresso((p) => { const q = novaPeca(p.colecao, p.colecao.pecas[0].modelo, 2); p.colecao.equipado.asahi.cajado = q.n; return guardarTraje(p, 'asahi', 0); }, g);
  mudarProgresso((p) => { const { n } = p.colecao.pecas.at(-1); p.colecao.equipado.asahi.cajado = p.colecao.pecas[0].n; return vender(p.colecao, n); }, g);
  assert.ok(mudarProgresso((p) => vestirTraje(p, 'asahi', 0), g).feito);
  const p = carregar(g);
  const t = trajesDe(p.vila, 'asahi')[0];
  assert.deepEqual(Object.keys(ESPACOS).map((e) => Boolean(pecaDoTraje(p, t, e))), [false, true, true]);
  assert.ok(comEsteTraje(p, 'asahi', t));
  // Um número reaproveitado por outra peça não engana o traje.
  mudarProgresso((q) => novaPeca(q.colecao, q.colecao.pecas[1].modelo, 0), g);
  assert.equal(pecaDoTraje(carregar(g), t, 'cajado'), null);
});

test('na luta, o objeto surge aos 90 segundos, espera e fica guardado ao toque', () => {
  const g = gaveta();
  globalThis.localStorage = g;
  try {
    const nada = new Proxy({}, { get: () => () => nada });
    const alturas = [];
    const imagem = new Proxy({}, { get: (_, k) => (v) => { if (k === 'setDepth') alturas.push(v); return imagem; } });
    const c = { criados: 0, avisos: [], estado: Object.assign(criarEstado(), { id: 77, noAndar: 0 }), mundo: { vencido: false, andar: { massa: 'slime' }, avisar: (t, x) => c.avisos.push(x) }, jogador: { x: 0, y: 0, parada: true }, efeitos: { anim() {}, luz: { explode() {} } }, add: { graphics: () => nada, image: () => imagem, bitmapText: () => nada }, surgir: () => { c.criados++; } };
    const s = new Santuarios(c);
    Object.assign(s, { proximo: Infinity, semAltar: false });
    const ate = (t) => { while (c.estado.noAndar < t) { c.estado.noAndar += 0.1; s.avancar(0.1); } };
    ate(PERTENCE.aos - 1);
    assert.equal(s.lista.length, 0);
    ate(280);
    assert.deepEqual(s.lista.map((q) => q.dono), ['berta'], 'não some com o tempo');
    assert.ok(alturas.at(-1) >= CONTRASTE.ate, 'o Contraste não apaga o objeto com a tela cheia');
    const [o] = s.lista;
    s.criar('fonte'); // ele não tira a vaga de baús e fontes
    assert.ok(s.cabe);
    s.lista.pop();
    const d = Math.hypot(o.x, o.y);
    assert.ok(d >= PERTENCE.perto && d <= PERTENCE.longe, String(d));
    Object.assign(c.jogador, { x: o.x, y: o.y });
    ate(281);
    assert.equal(s.lista.length, 0);
    assert.equal(carregar(g).vila.objetos.berta, 1);
    assert.deepEqual(c.estado.vila.achados, ['berta']);
    assert.match(c.avisos[0], /1 de 2/);
    assert.ok(c.criados >= 6 && c.criados <= PERTENCE.cerco.cercoMaximo);
    // Voltar ao começo do mesmo andar não dá outro.
    s.reiniciar();
    Object.assign(c.jogador, { x: 0, y: 0 });
    c.estado.noAndar = 0;
    s.semAltar = false; s.proximo = Infinity;
    ate(120);
    assert.equal(s.lista.length, 0);
  } finally { delete globalThis.localStorage; }
});

test('a subida guardada volta com o prato dela e com o que você achou depois do ponto', () => {
  const g = gaveta();
  const e = Object.assign(criarEstado(), { tempo: 400, andar: 2, poderes: { fogo: 2 }, vila: { moradores: {}, prato: 'ensopado', gasto: true } });
  const cena = { estado: e, idEspecial: 'badalada', pecas: [], premios: [], achadas: [], chefesVencidos: new Set(), especial: { usos: 0, recarga: 0 }, dons: {}, reliquias: {}, mundo: { calendario: { ordem: [] } }, escadaria: {} };
  const ponto = fotografar(cena);
  e.vila.achados = ['otto', 'ninguem'];
  guardarSubida({ ponto, agora: { estado: e, especial: 'badalada' } }, g);
  const { vila } = voltarEstado(lerSubida(g).ponto);
  assert.deepEqual([vila.prato, vila.gasto, vila.achados], ['ensopado', true, ['otto']]);
  delete ponto.estado.vila;
  guardarSubida({ ponto, agora: { estado: e, especial: 'badalada' } }, g);
  assert.deepEqual(voltarEstado(lerSubida(g).ponto).vila, criarEstado().vila, 'uma subida de antes da Vila volta sem nada dela');
});

test('a subida leva da Vila só o que vale nela', () => {
  assert.deepEqual(levarDaVila({ ...vilaNova(), prato: 'torta' }), { moradores: {}, prato: null, gasto: false, primeira: null });
  const v = { ...vilaNova(), moradores: { berta: 1 }, prato: 'ensopado' };
  assert.ok(trocarPrato(v, 'torta') && !trocarPrato(v, 'torta') && !trocarPrato(v, 'pedra'));
  assert.equal(levarDaVila(v).prato, 'torta');
});
