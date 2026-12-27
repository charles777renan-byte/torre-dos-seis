import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMINHOS } from '../src/dados/caminhos.js';
import { HERANCAS } from '../src/dados/herancas.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { PODERES } from '../src/dados/poderes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { aplicarCarta, valoresAtuais } from '../src/sistemas/cartas.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { quebrar } from '../src/sistemas/mudancas.js';
import { larguraDe } from '../src/arte/fonte.js';
import { curtoDasHerancas, herancasDe, nomesDasHerancas, textoDasHerancas } from '../src/sistemas/herancas.js';
import { Herancas } from '../src/entidades/Herancas.js';

globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} }, BlendModes: {}, TintModes: {} };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { girarCaminho, girarMagia } = await import('../src/sistemas/treino.js');

const ids = Object.values(CAMINHOS).flatMap((dois) => Object.keys(dois));
const comPar = (fusao, a, b) => { const e = criarEstado(); const [x, y] = FUSOES[fusao].par; e.poderes = { [fusao]: 1 }; e.caminhos = { ...(a && { [x]: a }), ...(b && { [y]: b }) }; return e; };
/** Todas as 180 versões: { fusao, e }. */
const versoes = Object.entries(FUSOES).flatMap(([fusao, { par: [x, y] }]) => Object.keys(CAMINHOS[x]).flatMap((a) => Object.keys(CAMINHOS[y]).map((b) => ({ fusao, a, b, e: comPar(fusao, a, b) }))));

/** Uma luta de mentira, só com o que as heranças usam. */
function luta(fusao, caminhos, inimigos = [[30, 0]]) {
  const nada = () => {};
  const e = criarEstado();
  e.poderes = { [fusao]: 2 };
  e.caminhos = caminhos;
  const vivos = inimigos.map(([x, y, mais = {}]) => ({ x, y, raio: 6, vida: 1e4, vidaMax: 1e4, vivo: true, firmeza: 0, preso: 0, lento: 0, tonto: 0, acumulado: 0, kx: 0, ky: 0, elite: false, tipo: { sombra: ['slime_s0'], chefe: Boolean(mais.chefe) }, ...mais }));
  const objeto = () => new Proxy({ scaleX: 1 }, { get: (a, k, eu) => (k in a ? a[k] : () => eu), set: (a, k, v) => { a[k] = v; return true; } });
  const c = {
    estado: e, atuais: { dano: 1, area: 1, recarga: 1, efeitos: 1 }, atributos: { aliados: 1 }, jogador: { x: 0, y: 0 }, especial: { mundoParado: false }, ferida: 0, feridas: [], fogo: [], curas: 0, aliados: [], poderes: {},
    add: { image: objeto }, brasas: { acender: (...a) => c.fogo.push(a) }, curarPontos: (p) => { c.curas += p; },
    efeitos: new Proxy({}, { get: (_, k) => (k === 'sombras' ? { explode: nada, emitParticleAt: nada } : nada) }),
    horda: {
      vivos, molhados: [], molhar: (q, t, f) => c.horda.molhados.push([q, f]), tontear: (q, t) => { q.tonto = t; },
      noCirculo: (x, y, r, fn) => vivos.filter((q) => q.vivo && Math.hypot(q.x - x, q.y - y) <= r + q.raio).forEach(fn),
      maisProximos: (x, y, r, n) => vivos.filter((q) => q.vivo && Math.hypot(q.x - x, q.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)).slice(0, n),
    },
    /** Na mesma ordem do jogo: força, ferida, avisos. */
    danificar(q, dano, fonte, _x, _y, _f, repetido = false) {
      const v = repetido ? dano : dano * c.herancas.forca(fonte, q);
      c.feridas.push({ q, v, fonte, propria: Boolean(c.ardendo) });
      q.vida -= v;
      if (!c.ardendo && !repetido) c.herancas.aoFerir(q, v, fonte);
      if (q.vida <= 0 && q.vivo) { q.vivo = false; c.herancas.aoAbater(q, fonte); }
    },
  };
  c.herancas = new Herancas(c);
  c.herancas.sincronizar();
  c.bater = (dano = 10, i = 0) => c.danificar(vivos[i], dano, fusao, 0, 0, 0);
  c.andar = (t) => { for (let i = 0; i < Math.round(t * 60); i++) { e.tempo += 1 / 60; c.herancas.avancar(1 / 60); } };
  return c;
}
/** Uma fusão qualquer com essa magia. */
const filha = (id) => { const magia = Object.keys(CAMINHOS).find((m) => CAMINHOS[m][id]); const fusao = Object.keys(FUSOES).find((f) => FUSOES[f].par.includes(magia) && !FUSOES[f].semRecarga); return [fusao, { [magia]: id }]; };

test('todo caminho deixa uma herança, com textos limpos e efeito de verdade', () => {
  assert.deepEqual(Object.keys(HERANCAS).sort(), [...ids].sort());
  for (const [id, h] of Object.entries(HERANCAS)) {
    assert.ok(Object.keys(h).length === 3, `${id}: um efeito só`);
    assert.doesNotMatch(h.curto + h.texto, /[—…]|\.\.\./, id);
    assert.match(h.texto, /\.$/, id);
    for (const v of Object.values(h)) if (v?.dano) assert.equal(v.dano.length, 3, `${id}: um dano por nível da fusão`);
  }
});

test('são 180 versões, e cada fusão leva a herança dos dois pais, na ordem deles', () => {
  assert.equal(versoes.length, 180);
  for (const { fusao, a, b, e } of versoes) assert.deepEqual(herancasDe(e, fusao).map((h) => h.id), [a, b]);
  assert.equal(new Set(versoes.map(({ fusao, e }) => fusao + textoDasHerancas(e, fusao))).size, 180);
  assert.deepEqual(herancasDe(comPar('tornado'), 'tornado'), []);
  assert.deepEqual(herancasDe(comPar('tornado', null, 'rajada'), 'tornado').map((h) => h.id), ['rajada']);
  assert.deepEqual(herancasDe(comPar('tornado', 'rastro', 'rajada'), 'fogo'), [], 'magia comum não herda nada');
});

test('a fusão feita numa subida continua com o caminho, e o Tornado troca a pressa por dano', () => {
  const e = criarEstado();
  e.poderes = { fogo: 5, vento: 5 };
  e.caminhos = { fogo: 'rastro', vento: 'rajada' };
  aplicarCarta(e, { tipo: 'fusao', id: 'tornado', nivel: 1 });
  assert.equal(nomesDasHerancas(e, 'tornado'), 'Rastro e Rajada');
  const [, r] = herancasDe(e, 'tornado');
  assert.equal(r.recarga, undefined);
  assert.ok(Math.abs(r.dano - 1 / 0.85) < 1e-9);
  assert.equal(r.curto, '18% mais dano');
  assert.equal(HERANCAS.rajada.recarga, 0.85);
  // Onde recarga ou área não rendem, as três heranças viram dano, e o texto acompanha.
  for (const [fusao, a, b] of [['coroa', 'fio', 'rajada'], ['foices', 'rajada', 'voto'], ['retrocesso', 'rajada', 'pressa'], ['martirio', 'alvorada', 'voto']]) {
    for (const h of herancasDe(comPar(fusao, a, b), fusao).filter((q) => ['rajada', 'pressa', 'alvorada'].includes(q.id))) {
      assert.deepEqual([h.recarga, h.area], [undefined, undefined], fusao);
      assert.equal(h.curto, `${Math.round((h.dano - 1) * 100)}% mais dano`);
    }
  }
});

test('os textos cabem na carta, na fusão, na Pausa e na sala de testes', () => {
  for (const [id, h] of Object.entries(HERANCAS)) assert.ok(larguraDe(`Na fusão: ${h.curto}`) <= 186, id);
  for (const { fusao, a, b, e } of versoes) {
    const f = FUSOES[fusao];
    assert.ok(larguraDe(`Herda ${nomesDasHerancas(e, fusao)}`) <= 202, `${a} ${b}`);
    assert.ok(quebrar(`${f.resumo} ${curtoDasHerancas(e, fusao)}`, 600).length <= 2, `sala: ${fusao} ${a} ${b}`);
    for (let n = 1; n <= 3; n++) assert.ok(quebrar(`${f.resumo} ${valoresAtuais(fusao, n)}. ${textoDasHerancas(e, fusao)}`, 598).length <= 3, `pausa: ${fusao} ${a} ${b}`);
  }
  for (const [magia, dois] of Object.entries(CAMINHOS)) for (const [id, c] of Object.entries(dois)) {
    for (let n = 3; n <= 5; n++) assert.ok(quebrar(`${c.texto} ${valoresAtuais(magia, n, c)}. Na fusão: ${HERANCAS[id].curto}.`, 598).length <= 3, id);
    assert.ok(quebrar(`${c.resumo} Na fusão: ${HERANCAS[id].texto} Clique para sair dele.`, 600).length <= 2, `sala: ${id}`);
    assert.ok(quebrar(c.resumo, 270).length + quebrar(`Na fusão: ${HERANCAS[id].texto}`, 270).length <= 7, `grimório: ${id}`);
  }
});

test('heranças de força: cada uma vale só no alvo e na hora certos', () => {
  const forca = (id, alvo = {}, mais = {}) => { const c = luta(...filha(id), [[30, 0, alvo]]); Object.assign(c, mais); return c.herancas.forca(filha(id)[0], c.horda.vivos[0]); };
  assert.equal(forca('folego'), 1.15);
  assert.deepEqual([forca('geada'), forca('geada', { preso: 1 }), forca('geada', { lento: 1, chefe: true })], [1, 1.25, 1.25]);
  assert.deepEqual([forca('descarga'), forca('descarga', { elite: true }), forca('descarga', { chefe: true })], [1, 1.4, 1.4]);
  assert.deepEqual([forca('campeao'), forca('campeao', { vida: 5000 })], [1.35, 1.175]);
  assert.deepEqual([forca('voto'), forca('voto', {}, { ferida: 1 })], [1, 1.3]);
  const f = luta(...filha('fio'));
  assert.equal(f.herancas.critico(filha('fio')[0]), 0.12);
  assert.deepEqual([f.herancas.critico('fogo'), f.herancas.forca('golpe', f.horda.vivos[0])], [0, 1]);
});

test('Meia-Noite dobra o dano por 1 segundo a cada 8', () => {
  const [fusao, cam] = filha('meiaNoite');
  const c = luta(fusao, cam);
  const agora = () => c.herancas.forca(fusao, c.horda.vivos[0]);
  assert.equal(agora(), 2);
  c.andar(0.5); assert.equal(agora(), 2);
  c.andar(1); assert.equal(agora(), 1);
  c.andar(6); assert.equal(agora(), 1);
  c.andar(1); assert.equal(agora(), 2);
});

test('área e recarga mudam só nesta fusão, sem estragar os atributos de base', () => {
  const a = luta(...filha('alvorada'));
  const base = a.atuais;
  assert.equal(a.herancas.atributos(filha('alvorada')[0], base).area, 1.2);
  assert.equal(a.herancas.atributos(filha('alvorada')[0], base).area, 1.2, 'não acumula de um quadro para o outro');
  assert.equal(base.area, 1);
  assert.equal(a.herancas.atributos('golpe', base), base);
  assert.equal(luta(...filha('pressa')).herancas.atributos(filha('pressa')[0], base).recarga, 0.88);
});

test('Bastião protege enquanto a fusão estiver com você', () => {
  const [fusao, cam] = filha('bastiao');
  const e = criarEstado();
  const antes = calcularAtributos(e).defesa;
  Object.assign(e, { poderes: { [fusao]: 1 }, caminhos: cam });
  assert.ok(Math.abs(calcularAtributos(e).defesa / antes - 0.92) < 1e-9);
  e.poderes = { terra: 5 };
  assert.equal(calcularAtributos(e).defesa, antes, 'a magia sozinha não herda');
});

test('heranças de acerto: fogo no chão, cura, encharcar, puxar, rocha e salto', () => {
  const r = luta(...filha('rastro'));
  r.bater(); r.bater();
  assert.equal(r.fogo.length, 1, 'uma chama por vez');
  assert.equal(r.fogo[0][6], true, 'a chama sai marcada como herdada');
  r.andar(0.7); r.bater(); assert.equal(r.fogo.length, 2);
  const p = luta(...filha('prece'));
  for (let i = 0; i < 20; i++) p.bater();
  assert.equal(p.curas, 1);
  p.andar(3.1); p.bater(); assert.equal(p.curas, 2);
  const m = luta(...filha('ressaca'));
  m.bater(); assert.equal(m.horda.molhados[0][1], 0.3);
  const v = luta(...filha('redemoinho'), [[30, 0], [60, 0], [200, 0]]);
  v.bater(); v.andar(0.05);
  assert.ok(v.horda.vivos[1].kx < 0 && v.horda.vivos[0].kx === 0 && v.horda.vivos[2].kx === 0);
  const fora = luta(...filha('redemoinho'), [[30, 0], [60, 0, { foraDoTempo: true }]]);
  fora.bater(); fora.andar(0.05);
  assert.equal(fora.horda.vivos[1].kx, 0, 'quem está fora do tempo não se move');
  const a = luta(...filha('avalanche'), [[30, 0], [50, 0], [200, 0]]);
  a.bater(); a.andar(0.05);
  assert.deepEqual(a.feridas.filter((f) => f.propria).map((f) => f.q.x), [30, 50]);
  assert.equal(a.horda.vivos[1].tonto, 0.5);
  a.andar(1.5); a.bater(); a.andar(0.05);
  assert.equal(a.feridas.filter((f) => f.propria).length, 2, 'a próxima rocha espera 2 segundos');
  const sorte = Math.random;
  Math.random = () => 0.1;
  const s = luta(...filha('corrente'), [[30, 0], [70, 0]]);
  s.bater(100); s.andar(0.05);
  Math.random = sorte;
  assert.deepEqual(s.feridas.map((f) => [f.q.x, Math.round(f.v)]), [[30, 100], [70, 80]], 'salta uma vez, e o salto não salta de novo');
});

test('heranças de abate: soldados, água e cura', () => {
  const muitos = (n) => Array.from({ length: n }, (_, i) => [400 + i * 60, 0, { vida: 1, vidaMax: 1 }]);
  const t = luta(...filha('multidao'), muitos(8));
  for (let i = 0; i < 8; i++) t.bater(10, i);
  assert.equal(t.aliados.length, 1);
  t.andar(11); assert.equal(t.aliados.length, 0, 'ele vai embora depois de 10 segundos');
  const [fusao] = filha('multidao');
  for (let i = 0; i < 8; i++) { t.horda.vivos[i].vivo = true; t.horda.vivos[i].vida = 1; t.bater(10, i); }
  assert.equal(t.aliados.length, 1);
  delete t.estado.poderes[fusao]; t.herancas.sincronizar();
  assert.equal(t.aliados.length, 0, 'sem a fusão, ninguém fica para trás');
  const b = luta(...filha('banquete'), muitos(15));
  for (let i = 0; i < 15; i++) b.bater(10, i);
  assert.equal(b.curas, 1);
  const n = luta(...filha('nascente'), [...muitos(4), [590, 0]]);
  for (let i = 0; i < 4; i++) n.bater(10, i);
  n.andar(0.05);
  assert.deepEqual(n.feridas.filter((f) => f.propria).map((f) => f.q.x), [590]);
});

test('o que a herança causa não acorda a herança outra vez, nem com as duas juntas', () => {
  const todos = Array.from({ length: 30 }, (_, i) => [30 + (i % 6) * 14, Math.floor(i / 6) * 14, { vida: 60, vidaMax: 60 }]);
  for (const { fusao, e } of versoes) {
    const c = luta(fusao, e.caminhos, todos);
    for (let i = 0; i < 30; i++) { c.bater(25, i); c.andar(0.1); }
    c.andar(2);
    assert.ok(c.feridas.length < 400, `${fusao} ${Object.values(e.caminhos)}: ${c.feridas.length}`);
    assert.ok(c.feridas.every((f) => Number.isFinite(f.v)));
    assert.equal(Boolean(c.ardendo), false);
    assert.equal(c.herancas.agindo, false);
  }
});

test('na sala de testes, o caminho muda a herança sem precisar da magia', () => {
  const e = criarEstado();
  e.poderes = { tornado: 2 };
  assert.equal(girarCaminho(e, 'fogo', 'rastro'), true);
  assert.deepEqual([e.poderes, e.caminhos], [{ tornado: 2 }, { fogo: 'rastro' }]);
  assert.equal(girarCaminho(e, 'fogo', 'folego'), true);
  assert.equal(nomesDasHerancas(e, 'tornado'), 'Fôlego Fundo');
  assert.equal(girarCaminho(e, 'fogo', 'folego'), false);
  assert.deepEqual(e.caminhos, {});
  girarCaminho(e, 'vento', 'rajada');
  girarMagia(e, 'tornado'); girarMagia(e, 'tornado');
  assert.deepEqual([e.poderes, e.caminhos], [{}, {}], 'sem a fusão, a herança sai junto');
  assert.equal(girarCaminho(e, 'gelo', 'fio'), true);
  assert.equal(e.poderes.gelo, 3);
});
