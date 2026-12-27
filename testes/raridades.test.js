import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELOS, EFEITOS, RARIDADES, EPICO, LENDARIO, MITICO, UNICO, SECRETO, SORTE_PROTEGIDA, LIMITE_DE_PECAS, NIVEL_MAX_PECA } from '../src/dados/equipamentos.js';
import * as q from '../src/sistemas/equipamentos.js';
import { premiosDoChefe, comecarLuta } from '../src/sistemas/feitos.js';
import { trazerAlvo, sortearDeNovo, gastarSorteio, podeSortear, levaAoAlvo, gastaDoAlvo } from '../src/sistemas/plano.js';
import { aplicarCarta, banirCarta, sortearCartas, candidatas, sortearIniciais } from '../src/sistemas/cartas.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { encherMostruario, carregar } from '../src/sistemas/salvamento.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { Dons } from '../src/entidades/Dons.js';
import { Jogador } from '../src/entidades/Jogador.js';
import { ESQUIVA } from '../src/dados/movimento.js';
import { BANIMENTOS } from '../src/dados/jogador.js';

const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const peca = (modelo, raridade = 0, nivel = 1, extra = null) => ({ n: 1, modelo, raridade, nivel, extra });
const comuns = Object.keys(MODELOS).filter((id) => !MODELOS[id].fixa);
const feitas = Object.keys(MODELOS).filter((id) => MODELOS[id].fixa);
const com = (...pecas) => { const e = criarEstado(); e.equipamento = q.bonusDe(pecas); return e; };

test('cada raridade traz o seu diferencial, e o Épico em diante tem efeito com texto', () => {
  assert.deepEqual(RARIDADES.map((r) => r.nome), ['Comum', 'Incomum', 'Raro', 'Épico', 'Lendário', 'Mítico', 'Único', 'Secreto']);
  assert.deepEqual([2, EPICO, LENDARIO, MITICO].map((r) => q.donsDaPeca(peca('raiz', r)).length), [0, 1, 2, 3]);
  for (const id of comuns) {
    assert.equal(q.descreverPeca(peca(id, LENDARIO)).preco, '', `${id}: o preço some no Lendário`);
    assert.ok(EFEITOS[id].texto && EFEITOS[id].segunda, id);
    for (let n = 2; n <= NIVEL_MAX_PECA; n++) assert.ok(q.forcaDoEfeito(peca(id, EPICO, n)) > q.forcaDoEfeito(peca(id, EPICO, n - 1)));
  }
  assert.equal(feitas.filter((id) => MODELOS[id].fixa === UNICO).length, 5);
  assert.equal(feitas.filter((id) => MODELOS[id].fixa === SECRETO).length, 6);
  assert.equal(feitas.filter((id) => MODELOS[id].fixa === MITICO).length, 4);
  assert.equal(q.forcaDoEfeito(peca('raiz', 2, 10)), 0);
  perto(q.forcaDoEfeito(peca('raiz', EPICO)), 1);
});

test('a peça viva cresce com os chefes, só no Mítico e até o teto', () => {
  const f = (r, chefes) => q.forcaDoEfeito(peca('forja', r), chefes);
  perto(f(MITICO, 2) / f(MITICO, 0), 1.2);
  perto(f(MITICO, 40) / f(MITICO, 0), 1.5);
  perto(f(LENDARIO, 5), f(LENDARIO, 0));
  assert.ok(q.bonusDe([peca('forja', MITICO)], 3).elementos.fogo > q.bonusDe([peca('forja', MITICO)]).elementos.fogo);
});

test('a forja vai até o Mítico; Únicos e Secretos não são gastos, vendidos nem forjados', () => {
  const p = q.colecaoInicial();
  const alvo = q.novaPeca(p, 'raiz', LENDARIO);
  q.novaPeca(p, 'musgo', LENDARIO); q.novaPeca(p, 'escriba', LENDARIO);
  assert.ok(q.forjar(p, alvo.n));
  assert.equal(alvo.raridade, MITICO);
  assert.ok(!q.forjar(p, alvo.n));
  const u = q.receberFeitaAMao(p, 'coracao');
  assert.equal(u.raridade, UNICO);
  assert.equal(q.receberFeitaAMao(p, 'coracao'), null, 'só existe um');
  assert.equal(q.vender(p, u.n), 0);
  assert.ok(!q.forjar(p, u.n));
  for (let i = p.pecas.length; i < LIMITE_DE_PECAS; i++) q.novaPeca(p, 'raiz');
  assert.ok(q.receberFeitaAMao(p, 'veu'), 'entra mesmo com a coleção cheia');
});

test('só uma peça Única ou Secreta fica equipada, também ao ler o progresso', () => {
  const p = q.colecaoInicial();
  const [manto, cajado] = [q.receberFeitaAMao(p, 'coracao'), q.receberFeitaAMao(p, 'quinta')];
  q.equipar(p, manto.n, 'asahi'); q.equipar(p, cajado.n, 'asahi');
  assert.deepEqual(q.equipadas(p, 'asahi').map((x) => x.modelo).sort(), ['ferreiro', 'quinta']);
  const lida = q.lerColecao({ ...p, equipado: { cajado: cajado.n, manto: manto.n }, pecas: [...p.pecas, { ...cajado, n: 99 }, { n: 100, modelo: 'raiz', raridade: UNICO, nivel: 1 }, { n: 101, modelo: 'veu', raridade: 0, nivel: 1 }], azar: 3 });
  assert.equal(q.equipadas(lida, 'asahi').filter((x) => x.raridade >= UNICO).length, 1);
  assert.equal(lida.pecas.length, p.pecas.length, 'cópias e raridades impossíveis saem');
  assert.equal(lida.azar, 3);
});

test('a sorte protegida traz um Épico, e feitas à mão nunca saem no sorteio', () => {
  const p = q.colecaoInicial();
  const simples = [peca('raiz'), peca('musgo'), peca('escriba')];
  for (let i = 0; i < SORTE_PROTEGIDA; i++) q.receber(p, simples, 0);
  assert.equal(p.azar, SORTE_PROTEGIDA);
  for (let i = 0; i < 300; i++) {
    const oferta = q.ofertaDoChefe(1, p, 'nagi');
    assert.ok(oferta.some((x) => x.raridade >= EPICO && x.extra));
    assert.ok(oferta.every((x) => !MODELOS[x.modelo].fixa && x.raridade <= MITICO));
  }
  q.receber(p, q.ofertaDoChefe(1, p, 'nagi'), 1);
  assert.equal(p.azar, 0);
  assert.equal(q.blocoDoAndar(6), 2, 'quem sobe mais acha peças melhores');
});

test('luvas: alvo garantido, sorteio grátis, banir rende sorteio, começo adiantado', () => {
  const e = com(peca('ferreiro', LENDARIO));
  e.poderes = { fogo: 5, gelo: 2 };
  e.alvo = 'choque';
  for (let i = 0; i < 200; i++) assert.ok(sortearDeNovo(e).some((c) => levaAoAlvo(c, e)));
  const semLuva = com();
  semLuva.alvo = null;
  assert.equal(trazerAlvo(semLuva, [1, 2, 3]).length, 3);
  Object.assign(e, { sorteioGratis: true, sorteios: 0 });
  assert.ok(gastarSorteio(e) && !podeSortear(e) && e.sorteios === 0);
  const s = com(peca('escriba', LENDARIO));
  Object.assign(s, { banimentos: BANIMENTOS, sorteios: 0 });
  const cartas = [{ tipo: 'poder', id: 'fogo', nivel: 1 }, { tipo: 'amuleto', id: 'anel', nivel: 1 }, { tipo: 'amuleto', id: 'ima', nivel: 1 }];
  assert.ok(banirCarta(s, cartas, 0));
  assert.equal(s.sorteios, 1);
  assert.ok(s.manaGuardada > 0);
  for (let i = 0; i < 60; i++) assert.ok(!sortearIniciais(Math.random, { fogo: 2 }).some((c) => c.id === 'fogo'));
});

test('Secretos: quinto espaço e fusão que não gasta', () => {
  const quatro = { fogo: 1, gelo: 1, raio: 1, vento: 1 };
  const novas = (e) => { e.poderes = { ...quatro }; return candidatas(e).some((c) => c.tipo === 'poder' && c.nivel === 1); };
  assert.ok(!novas(com()));
  assert.ok(novas(com(peca('quinta', SECRETO))));
  const e = com(peca('avesso', SECRETO));
  e.poderes = { fogo: 5, gelo: 5, raio: 5, luz: 1 };
  e.alvo = 'choque';
  assert.equal(gastaDoAlvo({ tipo: 'fusao', id: 'dancaTrovao' }, e), null);
  aplicarCarta(e, { tipo: 'fusao', id: 'choque', nivel: 1 });
  assert.deepEqual(Object.keys(e.poderes), ['fogo', 'gelo', 'raio', 'luz', 'choque']);
  aplicarCarta(e, { tipo: 'fusao', id: 'dancaTrovao', nivel: 1 });
  assert.deepEqual(Object.keys(e.poderes).sort(), ['choque', 'dancaTrovao', 'gelo', 'luz'], 'a segunda gasta');
  assert.equal(sortearCartas(e).length, 3);
});

test('os chefes entregam os Únicos só a quem cumpre a condição', () => {
  const e = criarEstado();
  comecarLuta(e);
  e.vida = 100; e.chefes = 1; e.poderes = { fogo: 5, gelo: 5 }; e.feitos.sorteios = 1;
  assert.deepEqual(premiosDoChefe('golem', e, 100), ['coracao']);
  e.feitos.golpesDoChefe = 2;
  assert.deepEqual(premiosDoChefe('golem', e, 100), []);
  assert.deepEqual(premiosDoChefe('aranha', e, 100), ['tear']);
  e.feitos.casulos = 1;
  assert.deepEqual(premiosDoChefe('aranha', e, 100), []);
});

/** Cena de mentira com uma horda em lista, para ver os efeitos agindo. */
function palco(...pecas) {
  const nada = () => {};
  const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => imagem) });
  const inimigo = (x, extra = {}) => ({ x, y: 0, vivo: true, serie: Math.random(), vida: 1000, vidaMax: 1000, raio: 6, preso: 0, lento: 0, tonto: 0, kx: 0, ky: 0, tipo: {}, ...extra });
  const cena = {
    quadro: (pose) => `asahi_${pose}`,
    add: { image: () => imagem, graphics: () => imagem }, pecas, aliados: [], atuais: { dano: 1, area: 1 }, estado: com(...pecas), events: { emit: nada }, impulso: 0,
    efeitos: new Proxy({ luz: { explode: nada } }, { get: (o, k) => o[k] ?? nada }), mundo: { avisar: nada, andar: { id: 'masmorra' } }, reliquias: { aoEsquivar: nada }, poderes: {}, desacelerar: nada, recalcular: nada,
    curado: 0, curarPontos(p) { this.curado += p; }, golpes: [],
    danificar(e, dano, fonte, x, y, empurrao) { e.vida -= dano; this.golpes.push([fonte, dano]); this.dons.aoFerir(e, dano, fonte, empurrao); },
    horda: { lista: [], noCirculo(x, y, r, fn) { for (const e of this.lista) if (e.vivo && Math.hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); }, prender: (e, t) => { e.preso = t; }, queimar: (e, t) => { e.queima = t; }, tontear: (e, t) => { e.tonto = t; } },
  };
  cena.atributos = calcularAtributos(cena.estado);
  cena.estado.vida = cena.atributos.vidaMax;
  cena.jogador = new Jogador(cena);
  cena.dons = new Dons(cena);
  return { cena, dons: cena.dons, j: cena.jogador, por: (n, extra) => { const e = inimigo(n, extra); cena.horda.lista.push(e); return e; }, andar: (t) => { for (let i = 0; i < Math.round(t * 60); i++) { cena.estado.tempo += 1 / 60; cena.jogador.avancar(1 / 60, { velocidade: 90 }); cena.dons.avancar(1 / 60); } } };
}

test('cajados: martelada, clarão e avalanche', () => {
  const f = palco(peca('forja', LENDARIO));
  const e = f.por(10); const v = f.por(30);
  for (let i = 0; i < EFEITOS.forja.abates; i++) f.dons.aoAbater();
  f.cena.danificar(e, 1, 'fogo', 0, 0, 0);
  f.andar(0.05);
  assert.ok(v.vida < 1000 && v.queima > 0, 'a explosão alcança o vizinho e queima');
  assert.equal(f.cena.golpes.filter(([id]) => id === 'peca_forja').length, 2, 'uma explosão só');

  const c = palco(peca('crepusculo', LENDARIO));
  const a = { x: 5, y: 0 };
  c.por(12); c.cena.aliados.push(a); c.andar(0.05); c.cena.aliados.length = 0; c.andar(0.05);
  assert.equal(c.cena.golpes.length, 1);
  assert.equal(c.cena.curado, 1);

  const i = palco(peca('inverno', LENDARIO));
  const x = i.por(10, { kx: 200 }); const y = i.por(18);
  i.cena.danificar(x, 1, 'gelo', 0, 0, 100);
  i.andar(0.05);
  assert.ok(y.vida < 1000 && y.tonto > 0 && x.tonto > 0);

  const r = palco(peca('raiz', LENDARIO));
  assert.ok(r.dons.forcaNoAlvo({ preso: 1, lento: 0 }) > 1.15 && r.dons.forcaNoAlvo({ preso: 0, lento: 0 }) === 1);
});

test('mantos: duas esquivas, embalo, casca viva e revide', () => {
  const p = palco(peca('penas', LENDARIO));
  p.andar(p.cena.atributos.esquiva + 0.1);
  assert.equal(p.j.guardadas, 2);
  assert.ok(p.j.esquivar()); p.andar(ESQUIVA.duracao + 0.02);
  assert.ok(p.j.esquivar()); p.andar(ESQUIVA.duracao + 0.02);
  assert.ok(!p.j.esquivar(), 'acabaram as duas');
  p.andar(p.cena.atributos.esquiva);
  assert.ok(p.j.esquivar());

  const v = palco(peca('viagem', LENDARIO));
  const dano = () => { const a = { dano: 1 }; v.dons.noInstante(a); return a.dano; };
  v.j.dir.x = 1; v.andar(3.8); assert.equal(dano(), 1);
  v.andar(0.4); assert.ok(dano() > 1.15);
  v.j.dir.x = 0; v.andar(1.5); assert.ok(dano() > 1.15); v.andar(1); assert.equal(dano(), 1);

  const m = palco(peca('musgo', LENDARIO));
  const e = m.por(20);
  m.andar(2.2);
  const antes = m.cena.estado.vida;
  assert.equal(m.j.ferir(30, null), false);
  assert.equal(m.cena.estado.vida, antes);
  m.andar(0.05);
  assert.ok(e.preso > 0);

  const b = palco(peca('brasas', LENDARIO));
  const w = b.por(20);
  b.j.esquivar(); b.andar(0.4);
  assert.ok(b.j.ferir(10, null));
  b.andar(0.05);
  assert.ok(w.vida < 1000);
  assert.ok(b.j.guardadas === 1, 'a onda devolveu a esquiva');
});

test('Coração, Tear e Véu', () => {
  const c = palco(peca('coracao', UNICO));
  const e = c.por(30);
  c.j.ferir(10, { chefe: true });
  assert.equal(c.cena.estado.vida, c.cena.atributos.vidaMax - 7);
  assert.equal(c.cena.estado.feitos.golpesDoChefe, 1);
  c.andar(0.05);
  assert.ok(e.vida < 1000);

  const t = palco(peca('tear', UNICO));
  const [x, y] = [t.por(10), t.por(50)];
  t.cena.danificar(x, 1, 'fogo', 0, 0, 0); t.cena.danificar(y, 1, 'fogo', 0, 0, 0);
  t.andar(0.3);
  const antes = y.vida;
  t.cena.danificar(x, 100, 'fogo', 0, 0, 0);
  t.andar(0.3);
  perto(antes - y.vida, 100 * EFEITOS.tear.passa);
  const depois = [x.vida, y.vida];
  t.andar(1);
  assert.deepEqual([x.vida, y.vida], depois, 'o fio não se alimenta sozinho');

  const v = palco(peca('veu', SECRETO));
  v.j.ferir(999, null);
  assert.ok(v.cena.estado.vida > 40);
  v.andar(EFEITOS.veu.invulneravel + 0.1);
  v.j.ferir(999, null);
  assert.equal(v.cena.estado.vida, 0, 'só uma vez');
});

test('o bônus extra não repete nem só anula o que a peça já faz', () => {
  for (const id of comuns) {
    const cabem = q.extrasPara(id);
    assert.ok(cabem.length >= 4, id);
    const { ganha, paga } = MODELOS[id];
    for (let i = 0; i < 40; i++) {
      const { extra } = q.novaPeca({ ...q.colecaoInicial() }, id, 2);
      assert.ok(cabem.includes(extra) && ![...ganha, ...paga].some(([k]) => k === extra), `${id} ${extra}`);
    }
  }
});

test('o mostruário tem as peças altas e os Únicos, mas nenhuma Secreta', () => {
  const caixa = {};
  const guarda = { getItem: (k) => caixa[k] ?? null, setItem: (k, v) => { caixa[k] = v; } };
  encherMostruario(guarda);
  const { pecas } = carregar(guarda).colecao;
  const todas = 3 + 3 * comuns.length + 5 + 4; // cinco Únicas e quatro que nascem Míticas
  assert.equal(pecas.length, todas);
  assert.ok(pecas.every((x) => x.raridade !== SECRETO));
  // Um mostruário feito antes de um modelo novo o recebe uma vez só, sem mexer no resto.
  const p = carregar(guarda);
  p.colecao.pecas = p.colecao.pecas.filter((x) => x.modelo !== 'juramento');
  p.colecao.moedas = 5;
  guarda.setItem(Object.keys(caixa)[0], JSON.stringify(p));
  for (let i = 0; i < 2; i++) encherMostruario(guarda);
  const depois = carregar(guarda).colecao;
  assert.equal(depois.pecas.length, todas);
  assert.equal(depois.moedas, 5);
});
