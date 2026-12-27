import test from 'node:test';
import assert from 'node:assert/strict';
import { MODELOS, EFEITOS, ESPACOS, EPICO, LENDARIO, MITICO, SORTE_PROTEGIDA } from '../src/dados/equipamentos.js';
import { HEROIS, JOGAVEIS } from '../src/dados/herois.js';
import * as q from '../src/sistemas/equipamentos.js';
import { carregar, libertar, mudarColecao } from '../src/sistemas/salvamento.js';
globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
import { despertarNovo, ativar } from '../src/sistemas/despertar.js';

const caixa = (v = null) => ({ v, getItem() { return this.v; }, setItem(_, x) { this.v = x; } });
const roupa = (p, h) => q.equipadas(p, h).map((x) => x.modelo);
const dois = ['asahi', 'nagi'];

test('cada herói com peças tem uma por espaço, e o texto do efeito cabe na carta', () => {
  for (const h of Object.keys(HEROIS)) {
    const dele = q.modelosDe(h);
    if (dele.length) assert.deepEqual(dele.map((id) => MODELOS[id].espaco).sort(), Object.keys(ESPACOS).sort(), h);
    for (const id of dele) assert.ok(EFEITOS[id].texto.length <= 78 && EFEITOS[id].segunda.length <= 78, id);
  }
  assert.equal(q.modelosDe('asahi').length, 3);
  assert.equal(q.descreverPeca({ modelo: 'amanhecer', raridade: 0, nivel: 1 }).espaco, 'Cajado de Asahi');
});

test('progresso antigo: a roupa única vira uma cópia para cada herói livre', () => {
  const inicial = q.colecaoInicial();
  const velho = { versao: 1, herois: { nagi: 1 }, heroi: 'nagi', colecao: { ...inicial, equipado: { cajado: 1, manto: 2 }, moedas: 33 } };
  const g = caixa(JSON.stringify(velho));
  const { colecao } = carregar(g);
  assert.deepEqual(colecao.equipado, { asahi: { cajado: 1, manto: 2 }, nagi: { cajado: 1, manto: 2 } });
  assert.equal(colecao.moedas, 33);
  assert.equal(colecao.pecas.length, 3);
  // Mudar um não mexe no outro, e continua assim depois de salvar e ler.
  mudarColecao((c) => q.equipar(c, 1, 'nagi'), g);
  assert.deepEqual(carregar(g).colecao.equipado, { asahi: { cajado: 1, manto: 2 }, nagi: { manto: 2 } });
});

test('quem é solto depois começa com a roupa de Asahi, sem as peças que são só dela', () => {
  const p = q.colecaoInicial();
  q.equipar(p, q.novaPeca(p, 'amanhecer', 3).n, 'asahi');
  q.novaPeca(p, 'raiz', 2);
  const g = caixa(JSON.stringify({ versao: 1, colecao: p }));
  assert.ok(libertar('nagi', g));
  const { colecao } = carregar(g);
  assert.deepEqual(roupa(colecao, 'asahi'), ['amanhecer', 'penas', 'ferreiro']);
  assert.deepEqual(roupa(colecao, 'nagi'), ['raiz', 'penas', 'ferreiro'], 'a melhor comum entra no lugar');
});

test('só o dono veste; a peça comum serve em dois, e presa em qualquer um não se vende nem se gasta', () => {
  const p = q.colecaoInicial(dois);
  const sol = q.novaPeca(p, 'amanhecer');
  assert.equal(q.equipar(p, sol.n, 'nagi'), false);
  assert.ok(q.equipar(p, sol.n, 'asahi'));
  const forja = p.pecas[0];
  assert.deepEqual(q.quemUsa(p, forja), ['nagi']);
  assert.equal(q.podeSair(p, forja), false);
  assert.equal(q.vender(p, forja.n), 0);
  assert.deepEqual(q.quemUsa(p, p.pecas[1]), dois);
  // Uma roupa de outro herói escrita à mão no progresso não passa.
  assert.deepEqual(roupa(q.lerColecao({ ...p, equipado: { asahi: {}, nagi: { cajado: sol.n } } }, dois), 'nagi'), ['forja']);
});

test('a forja nunca gasta a última cópia de uma peça de herói', () => {
  const p = { moedas: 0, equipado: {}, azar: 0, pecas: [] };
  const base = q.novaPeca(p, 'raiz');
  q.novaPeca(p, 'aveSolar'); q.novaPeca(p, 'rasteiras');
  assert.deepEqual(q.paraForjar(p, base), []);
  q.novaPeca(p, 'aveSolar'); q.novaPeca(p, 'aveSolar');
  assert.deepEqual(q.paraForjar(p, base).map((x) => x.modelo), ['aveSolar', 'aveSolar']);
  assert.ok(q.forjar(p, base.n));
  assert.equal(p.pecas.filter((x) => x.modelo === 'aveSolar').length, 1);
  // A própria peça que sobe conta como a cópia que fica.
  const t = { moedas: 0, equipado: {}, azar: 0, pecas: [] };
  const um = q.novaPeca(t, 'aveSolar'); q.novaPeca(t, 'aveSolar'); q.novaPeca(t, 'aveSolar');
  assert.equal(q.paraForjar(t, um).length, 2);
});

test('ofertas: estreia com as três do herói, lugar nos andares pares, e nunca a peça de outro', () => {
  const p = q.colecaoInicial(dois);
  for (const andar of [1, 2, 3]) assert.deepEqual(q.ofertaDoChefe(andar, p, 'asahi').map((x) => x.modelo).sort(), q.modelosDe('asahi').sort());
  q.novaPeca(p, 'amanhecer');
  const vistas = new Set();
  for (let i = 0; i < 300; i++) {
    assert.ok(q.ofertaDoChefe(1, p, 'asahi').every((x) => !MODELOS[x.modelo].dono));
    const par = q.ofertaDoChefe(2, p, 'asahi');
    assert.equal(new Set(par.map((x) => x.modelo)).size, 3);
    assert.deepEqual(par.map((x) => MODELOS[x.modelo].dono), [undefined, undefined, 'asahi']);
    vistas.add(par[2].modelo);
    for (const h of JOGAVEIS) for (const x of q.ofertaDoChefe(1 + (i % 6), p, h)) assert.ok(!MODELOS[x.modelo].dono || MODELOS[x.modelo].dono === h);
  }
  assert.deepEqual([...vistas].sort(), ['aveSolar', 'rasteiras'], 'primeiro as que faltam');
});

test('a sorte protegida dá Épica a do herói que ainda não chegou lá', () => {
  const p = { ...q.colecaoInicial(), azar: SORTE_PROTEGIDA };
  const baixa = () => 0; // sempre Comum
  q.novaPeca(p, 'amanhecer', EPICO); q.novaPeca(p, 'aveSolar', 0); q.novaPeca(p, 'rasteiras', LENDARIO);
  for (const andar of [1, 2]) {
    const o = q.ofertaDoChefe(andar, p, 'asahi', baixa);
    assert.equal(new Set(o.map((x) => x.modelo)).size, 3);
    assert.deepEqual(o.filter((x) => x.raridade >= EPICO).map((x) => x.modelo), ['aveSolar']);
  }
  q.novaPeca(p, 'aveSolar', MITICO);
  assert.equal(q.ofertaDoChefe(1, p, 'asahi', baixa).filter((x) => x.raridade === EPICO && !MODELOS[x.modelo].dono).length, 1, 'com as três, vale a regra de sempre');
});

test('soma das peças do herói: começa do zero, a batida é fixa e o resto cresce', () => {
  const nada = q.bonusDe([]);
  assert.deepEqual([nada.batidas, nada.golpe, nada.despertar, nada.fogoNoChao], [0, 0, 0, 0]);
  const b = q.bonusDe(['amanhecer', 'aveSolar', 'rasteiras'].map((modelo) => ({ modelo, raridade: 0, nivel: 1 })));
  assert.deepEqual([b.batidas, b.golpe, b.despertar, b.fogoNoChao], [1, 0.2, 2, 0.4]);
  const m = q.bonusDe(['amanhecer', 'aveSolar'].map((modelo) => ({ modelo, raridade: MITICO, nivel: 10 })), 5);
  assert.equal(m.batidas, 1);
  assert.ok(m.golpe > 0.7 && m.despertar > 6);
  const d = despertarNovo();
  assert.equal(ativar(d, 2), false);
  d.pontos = d.custo;
  assert.ok(ativar(d, m.despertar));
  assert.deepEqual([d.ativo, d.dura], [16, 16], 'no máximo 6 s a mais');
});

// ---------- Na luta ----------

/** Cena de mentira para as peças: inimigos parados, e cada ferida anotada. */
async function cena(modelos, raridade, inimigos = []) {
  const { PecasDeAsahi } = await import('../src/entidades/PecasDeAsahi.js');
  const nada = () => {};
  const objeto = () => new Proxy({}, { get: (a, k, eu) => (k in a ? a[k] : k === 'then' ? undefined : () => eu), set: (a, k, v) => { a[k] = v; return true; } });
  let serie = 0;
  const vivos = inimigos.map(([x, y]) => ({ x, y, raio: 6, vivo: true, serie: ++serie, tipo: {} }));
  const perto = (x, y, r) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  const pecas = modelos.map((modelo, n) => ({ n, modelo, raridade, nivel: 1 }));
  const c = {
    pecas, feridas: [], devolvidas: 0, morrendo: -1, atuais: { dano: 1, area: 1 },
    estado: { nivel: 1, equipamento: q.bonusDe(pecas), despertar: { ativo: 0, exaustao: 3 } },
    add: { image: objeto }, efeitos: new Proxy({}, { get: (_, k) => (['luz', 'fogo'].includes(k) ? { explode: nada } : nada) }),
    jogador: { x: 0, y: 0, dir: { x: 1, y: 0 }, rumo: { x: 1, y: 0 }, olhar: 1, parada: false, tempoPose: 0, posar: nada, mirar: nada, devolverEsquiva() { c.devolvidas++; } },
    fogos: [], brasas: { perto: (x, y, r) => c.fogos.filter((b) => b.t > 0 && !b.naFila && Math.hypot(b.x - x, b.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y)), apagar: (b) => { b.t = 0; } },
    horda: {
      vivos, noCirculo: (x, y, r, fn) => perto(x, y, r + 6).forEach(fn), maisProximos: (x, y, r, n) => perto(x, y, r).slice(0, n),
      noLeque: (x, y, r, a, ab, fn) => perto(x, y, r + 6).filter((e) => Math.hypot(e.x - x, e.y - y) < 16 || Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - y, e.x - x) - a), Math.cos(Math.atan2(e.y - y, e.x - x) - a))) <= ab).forEach(fn),
      naFaixa: (x1, y1, x2, _y2, l, fn) => vivos.filter((e) => e.x >= x1 - 6 && e.x <= x2 + 6 && Math.abs(e.y - y1) <= l / 2 + e.raio).forEach(fn),
    },
    danificar: (e, dano, fonte) => c.feridas.push([e.x, Math.round(dano), fonte]),
  };
  c.dons = { get efeitos() { return c.estado.equipamento.efeitos; }, dano: (id) => EFEITOS[id].dano * c.dons.efeitos[id].forca };
  c.eu = new PecasDeAsahi(c, c.dons);
  c.correr = (t) => { for (let i = 0; i < Math.round(t * 60); i++) { c.eu.avancar(1 / 60); c.eu.desenhar(i / 60); } };
  return c;
}

test('Lâmina: 70 acertos do golpe abrem; queimadura e outras fontes não contam; no Lendário ela cai à frente', async () => {
  const c = await cena(['amanhecer'], LENDARIO, [[100, 0], [100, 80], [-60, 0], [180, 20]]);
  for (let i = 0; i < 300; i++) { c.eu.aoFerir('golpe_asahi', 0); c.eu.aoFerir('fogo', 90); }
  for (let i = 0; i < 69; i++) c.eu.aoFerir('golpe_asahi', 35);
  assert.equal(c.eu.golpeMaior, null);
  c.eu.aoFerir('golpe_asahi', 35);
  assert.equal(c.eu.golpeMaior.alcance, 1.5);
  assert.equal(c.eu.pecaNoGolpe('golpe_asahi', 35), 'amanhecer');
  assert.equal(c.eu.pecaNoGolpe('golpe_asahi', 0), null);
  c.correr(5.9);
  assert.equal(c.feridas.length, 0);
  c.correr(0.3);
  assert.deepEqual(c.feridas.map((f) => f[0]), [100, 180]);
  assert.equal(c.eu.golpeMaior, null);
  const comum = await cena(['amanhecer'], 0);
  for (let i = 0; i < 200; i++) comum.eu.aoFerir('golpe_asahi', 35);
  assert.equal(comum.eu.golpeMaior, null, 'antes do Épico só muda o visual');
  assert.equal(comum.eu.arco, 'arco_sol');
});

test('Asas: elite abre por 4 s a cada 12, o Despertar sempre, e queimam só os lados', async () => {
  const c = await cena(['aveSolar'], EPICO, [[60, 0], [-60, 0], [0, 70], [8, 0]]);
  c.eu.aoAbater({ elite: false });
  assert.equal(c.eu.transformada, false);
  c.eu.aoAbater({ elite: true });
  c.correr(1);
  assert.deepEqual([...new Set(c.feridas.map((f) => f[0]))].sort((a, b) => a - b), [-60, 8, 60], 'quem está em cima não se queima');
  assert.equal(c.feridas.filter((f) => f[0] === 8).length, c.feridas.filter((f) => f[0] === 60).length, 'colado, só uma vez por batida');
  c.correr(4);
  assert.equal(c.eu.transformada, false);
  c.eu.aoAbater({ elite: true });
  assert.equal(c.eu.transformada, false, 'ainda na espera');
  c.correr(7.2);
  c.eu.aoAbater({ elite: true });
  assert.ok(c.eu.transformada);
  const d = await cena(['aveSolar'], LENDARIO, [[50, 0]]);
  d.estado.despertar.ativo = 10;
  d.eu.aoDespertar();
  assert.ok(d.eu.transformada);
  d.estado.despertar.ativo = 0;
  d.eu.aoAdormecer();
  d.correr(2);
  assert.equal(d.feridas.length, 3, 'um alvo só leva no máximo três penas');
  assert.equal(d.estado.despertar.exaustao, 0);
});

test('Fogo em Fila: explode do mais perto ao mais longe, até 8, e cada inimigo leva no máximo duas', async () => {
  const c = await cena(['rasteiras'], LENDARIO, [[100, 0], [400, 0]]);
  const fogo = (x) => ({ x, y: 0, t: 3, vez: 1, naFila: false });
  c.fogos = [fogo(110), fogo(90), fogo(100), fogo(300)];
  c.eu.aoEsquivar(0, 0);
  assert.equal(c.devolvidas, 0, 'nenhum fogo no caminho');
  assert.deepEqual(c.eu.fila.map((f) => f.x), [90, 100, 110]);
  c.correr(1);
  assert.equal(c.feridas.length, 2);
  assert.deepEqual(c.fogos.map((b) => b.t > 0), [false, false, false, true]);
  c.fogos = [fogo(30)];
  c.eu.aoEsquivar(0, 0);
  assert.equal(c.devolvidas, 1);
  c.fogos = [fogo(30)];
  c.eu.aoEsquivar(0, 0);
  assert.equal(c.devolvidas, 1, 'volta só depois de 6 s');
});

test('a tela de fim: o que a peça fez no golpe sai da linha do golpe, e a soma continua igual', async () => {
  const { danoDaPartida } = await import('../src/sistemas/relatorio.js');
  const estado = { danoPorPoder: { fogo: 500, golpe_asahi: 300, peca_amanhecer: 40, peca_penas: 10, gelo: 5 }, danoComPeca: { amanhecer: 120 } };
  const pecas = ['amanhecer', 'penas', 'ferreiro'].map((modelo) => ({ modelo, raridade: 3 }));
  const { lista, dePecas } = danoDaPartida(estado, pecas, 6);
  assert.deepEqual(lista, [['fogo', 500], ['golpe_asahi', 180], ['gelo', 5]]);
  assert.deepEqual(dePecas.map((p) => p.dano), [160, 10, 0]);
  assert.equal([...lista.map(([, v]) => v), ...dePecas.map((p) => p.dano)].reduce((a, b) => a + b), 855);
  assert.deepEqual(danoDaPartida({ danoPorPoder: { fogo: 1 } }, [], 6), { lista: [['fogo', 1]], dePecas: [] });
});

test('na escolha do chefe, cada efeito das peças de herói cabe em uma linha', async () => {
  const { larguraDe } = await import('../src/arte/fonte.js');
  for (const id of Object.keys(MODELOS).filter((m) => MODELOS[m].dono)) {
    for (const dom of q.descreverPeca({ modelo: id, raridade: LENDARIO, nivel: 10, extra: null }).dons) assert.ok(larguraDe(dom.texto) <= 340, `${dom.texto}: ${larguraDe(dom.texto)}`);
  }
});

test('sala de testes: veste nada, a sua roupa ou as do herói, também com quem ainda está preso', async () => {
  const { pecasDoTreino } = await import('../src/sistemas/treino.js');
  const colecao = q.colecaoInicial();
  assert.deepEqual(pecasDoTreino('nenhuma', 'asahi', colecao), []);
  assert.equal(pecasDoTreino('minhas', 'nagi', colecao).length, 3, 'Nagi preso leva a cópia que receberia');
  assert.equal(colecao.equipado.nagi, undefined, 'sem mexer no progresso');
  assert.deepEqual(pecasDoTreino('mitico', 'asahi', colecao).map((x) => [x.modelo, x.raridade]), q.modelosDe('asahi').map((m) => [m, MITICO]));
});

// ---------- Nagi ----------

/** A mesma cena de mentira, com Nagi. "andar" leva Nagi em linha reta, sem esquiva. */
async function cenaDeNagi(modelos, raridade, inimigos = []) {
  const { PecasDeNagi } = await import('../src/entidades/PecasDeNagi.js');
  const c = await cena(modelos, raridade, inimigos);
  const g = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => g) });
  c.add.graphics = () => g;
  Object.assign(c.jogador, { andado: 0, esquivando: 0 });
  c.horda.vivos.forEach((e) => Object.assign(e, { kx: 0, ky: 0, firmeza: 0 }));
  // A faixa de verdade, em qualquer direção.
  const { distanciaAoSegmento } = await import('../src/sistemas/geometria.js');
  c.horda.naFaixa = (x1, y1, x2, y2, l, fn) => c.horda.vivos.filter((e) => e.vivo && distanciaAoSegmento(e.x, e.y, x1, y1, x2, y2) <= l / 2 + e.raio).forEach(fn);
  c.eu = new PecasDeNagi(c, c.dons);
  c.quadro = () => { c.eu.avancar(1 / 60); c.eu.desenhar(c.eu.relogio); };
  c.ir = (x, y, v = 100) => {
    const j = c.jogador;
    while (Math.hypot(x - j.x, y - j.y) > 0.01) {
      const d = Math.hypot(x - j.x, y - j.y); const p = Math.min(d, v / 60);
      j.x += ((x - j.x) / d) * p; j.y += ((y - j.y) / d) * p; j.andado = p; c.quadro();
    }
    j.andado = 0;
  };
  return c;
}

test('laço: vai e volta não fecha, círculo de verdade fecha', async () => {
  const { laco } = await import('../src/sistemas/geometria.js');
  const { perto, minimo, area, partes, espaco } = EFEITOS.vendaval;
  /** O corpo inteiro ao longo de um caminho, e se ele fecha em algum momento. */
  const fecha = (caminho) => {
    const pontos = [caminho(0)];
    for (let t = 0; t < 1200; t += 0.5) { const p = caminho(t); if (Math.hypot(p.x - pontos[0].x, p.y - pontos[0].y) >= espaco) pontos.unshift(p); if (pontos.length > partes) pontos.pop(); const v = laco(pontos, { perto, minimo, area }); if (v) return v; }
    return null;
  };
  const vaivem = (l, onda = 0) => (t) => { const d = t % (2 * l); return { x: d < l ? d : 2 * l - d, y: Math.sin(t / 20) * onda }; };
  for (const l of [70, 140]) assert.equal(fecha(vaivem(l)), null, `vaivém de ${l}`);
  assert.equal(fecha(vaivem(140, 8)), null, 'vaivém ondulado');
  for (const r of [35, 50, 60]) {
    const v = fecha((t) => ({ x: Math.cos(t / r) * r + 200, y: Math.sin(t / r) * r }));
    assert.ok(v, `círculo de ${r}`);
    assert.ok(Math.hypot(v.x - 200, v.y) < 14 && Math.abs(v.raio - r) < 10, `centro e raio de ${r}`);
  }
});

test('Vela: enche correndo perto de alguém, vira surfe de 5 s, e o cajado sai na direção em que se anda', async () => {
  const c = await cenaDeNagi(['veleiro'], LENDARIO, [[0, 40], [900, 0], [1020, 5]]);
  c.ir(300, 0); c.ir(0, 0);
  const cheia = c.eu.vela;
  assert.ok(cheia > 60 && cheia < 200, `só o trecho perto conta: ${cheia}`);
  for (let i = 0; i < 25 && !c.eu.surfando; i++) { c.ir(30, 0); c.ir(-30, 0); }
  assert.ok(c.eu.surfando);
  assert.equal(c.eu.pecaNoGolpe('golpe_nagi', 60), 'veleiro');
  assert.equal(c.eu.pecaNoGolpe('fogo', 60), null);
  const atuais = { velocidade: 100 };
  c.eu.noInstante(atuais);
  assert.equal(atuais.velocidade, 120);
  c.jogador.x = 850; c.feridas.length = 0;
  for (let i = 0; i < 60 * 6; i++) c.quadro();
  assert.equal(c.eu.surfando, false);
  assert.deepEqual(c.feridas.map((f) => [f[0], f[2]]), [[900, 'peca_veleiro'], [1020, 'peca_veleiro']], 'uma vez em cada');
  const comum = await cenaDeNagi(['veleiro'], 0, [[0, 20]]);
  for (let i = 0; i < 40; i++) { comum.ir(30, 0); comum.ir(-30, 0); }
  assert.equal(comum.eu.surfando, false);
  assert.equal(comum.eu.arco, 'giro_vela');
});

test('Golpe de Nagi: um chute a mais, e surfando ele troca de ritmo sem perder a vez', async () => {
  const { Ventania } = await import('../src/golpes/Ventania.js');
  const { GOLPES } = await import('../src/dados/golpes.js');
  const c = await cenaDeNagi(['veleiro'], EPICO, [[20, 0]]);
  c.dons.doHeroi = c.eu;
  const golpe = new Ventania(c, GOLPES.nagi);
  assert.equal(golpe.quantas, 3);
  c.eu.surfe = 5;
  for (let i = 0; i < 60; i++) golpe.avancar(1 / 60, { area: 1, recarga: 1 });
  assert.equal(c.feridas.length, 5, 'um a cada 0,2 s');
  assert.equal(golpe.batida, -1);
});

test('Dragão: nasce do caminho, morde a cada meio segundo, e a volta esmaga quem ficou dentro', async () => {
  const roda = (c, r, voltas = 1.2) => { for (let a = 0; a < voltas * 6.283; a += 0.08) c.ir(Math.cos(a) * r, Math.sin(a) * r, 110); };
  const c = await cenaDeNagi(['vendaval'], LENDARIO, [[0, 0], [300, 300]]);
  c.jogador.x = 50; c.quadro();
  c.eu.aoAbater({ elite: false });
  assert.equal(c.eu.transformada, false);
  c.eu.aoAbater({ elite: true });
  roda(c, 50);
  assert.deepEqual([...new Set(c.feridas.map((f) => f[0]))], [0]);
  assert.equal(c.feridas.length, 1, 'uma volta, um esmagar');
  assert.ok(c.feridas[0][1] >= EFEITOS.vendaval.danoDaVolta);
  for (let i = 0; i < 60 * 2.5; i++) c.quadro();
  assert.equal(c.feridas.length, 1, 'parada, a mesma volta não vale de novo');
  // Quem está no caminho é mordido com intervalo; no Épico não há volta.
  const e = await cenaDeNagi(['vendaval'], EPICO, [[50, 0], [0, 0]]);
  e.jogador.x = 50; e.quadro();
  e.estado.despertar.ativo = 10;
  e.eu.aoDespertar();
  roda(e, 50, 1.5);
  const mordidas = e.feridas.filter((f) => f[0] === 50).length;
  assert.ok(mordidas >= 5 && mordidas <= 11, String(mordidas));
  assert.equal(e.feridas.filter((f) => f[0] === 0).length, 0);
  // Um salto grande não estica o corpo pelo mapa.
  e.jogador.x = 900; e.quadro();
  assert.equal(e.eu.trilha.length, 1);
});

test('Selos: marcam quem foi atravessado, dobram na volta, estouram juntos, e quatro devolvem a esquiva', async () => {
  const c = await cenaDeNagi(['mensageiro'], LENDARIO, [[20, 0], [30, 5], [40, -5], [50, 0], [60, 3], [30, 60]]);
  const esquivar = (x) => { c.eu.aoEsquivar(c.jogador.x, c.jogador.y); c.jogador.esquivando = 0.1; const v = Math.sign(x - c.jogador.x) * 8; while (Math.abs(x - c.jogador.x) > 8) { c.jogador.x += v; c.quadro(); } c.jogador.x = x; c.jogador.esquivando = 0; c.quadro(); };
  esquivar(72);
  assert.equal(c.eu.selos.size, 5);
  assert.equal(c.feridas.length, 0);
  for (let i = 0; i < 30; i++) c.quadro();
  esquivar(50); // a volta curta não alcança o primeiro
  assert.equal([...c.eu.selos.values()].filter((s) => s.dobro).length, 4);
  for (let i = 0; i < 55; i++) c.quadro();
  assert.equal(c.feridas.length, 0, 'a conta recomeçou');
  for (let i = 0; i < 10; i++) c.quadro();
  const um = EFEITOS.mensageiro.dano * c.dons.efeitos.mensageiro.forca;
  assert.deepEqual(c.feridas.map((f) => f[1]).sort((a, b) => a - b), [um, um * 2, um * 2, um * 2, um * 2].map(Math.round));
  assert.equal(c.devolvidas, 1);
  esquivar(0);
  for (let i = 0; i < 70; i++) c.quadro();
  assert.equal(c.devolvidas, 1, 'volta só depois de 6 s');
  // Quem morre antes leva o selo com ele, mesmo que a vaga seja usada por outro.
  esquivar(72);
  c.horda.vivos.forEach((e) => { e.serie += 100; });
  c.feridas.length = 0;
  for (let i = 0; i < 70; i++) c.quadro();
  assert.equal(c.feridas.length, 0);
});

test('a esquiva vai mais longe com as luvas de Nagi, e as roupas dos dois heróis somam o que dizem', () => {
  const b = q.bonusDe(['veleiro', 'vendaval', 'mensageiro'].map((modelo) => ({ modelo, raridade: 0, nivel: 1 })));
  assert.deepEqual([b.batidas, b.golpe, b.despertar, b.longe, b.coleta, b.vidaMax, b.banimentos], [1, 0.2, 2, 0.2, -0.15, -4, -1]);
  assert.equal(q.bonusDe([{ modelo: 'mensageiro', raridade: 2, nivel: 1 }]).banimentos, 0);
  assert.equal(q.descreverPeca({ modelo: 'mensageiro', raridade: 0, nivel: 1 }).espaco, 'Luvas de Nagi');
});

test('no Arsenal, a página da peça Mítica cabe no painel', async () => {
  const { larguraDe } = await import('../src/arte/fonte.js');
  const { quebrar } = await import('../src/sistemas/mudancas.js');
  for (const id of Object.keys(MODELOS).filter((m) => MODELOS[m].dono)) {
    const d = q.descreverPeca({ modelo: id, raridade: MITICO, nivel: 9, extra: 'critico' });
    // Valores de 17 em 17 e textos de 13 em 13, como na tela; o painel acaba em 294.
    let y = 126 + (MODELOS[id].ganha.length + 1) * 17 + 6;
    for (const dom of d.dons) y += 12 + quebrar(`${dom.texto}.`, 250).length * 13;
    assert.ok(y <= 294, `${id}: ${y}`);
    assert.ok(larguraDe(d.nome) <= 176, d.nome);
  }
});

// ---------- Conjuntos ----------

const trio = (heroi, ...raridades) => q.modelosDe(heroi).map((modelo, i) => ({ n: i + 1, modelo, raridade: raridades[i] ?? raridades[0], nivel: 1, extra: null }));

test('conjunto: duas valem em qualquer raridade, três pedem todas Raras ou melhores', () => {
  assert.deepEqual(q.bonusDe([]).conjunto, { quantas: 0, tres: false });
  assert.deepEqual(q.bonusDe(trio('asahi', 0).slice(0, 2)).conjunto, { quantas: 2, tres: false });
  assert.deepEqual(q.conjuntoDe(trio('asahi', 2, 5, 1)), { quantas: 3, tres: false });
  assert.deepEqual(q.conjuntoDe(trio('nagi', 2)), { quantas: 3, tres: true });
  assert.deepEqual(q.conjuntoDe([...trio('nagi', 5).slice(0, 2), { modelo: 'penas', raridade: 5, nivel: 1 }]), { quantas: 2, tres: false });
  const estado = (heroi, pecas) => ({ heroi, equipamento: q.bonusDe(pecas) });
  assert.equal(q.grausAdiante(estado('asahi', trio('asahi', 0).slice(1))), 1);
  assert.equal(q.grausAdiante(estado('asahi', trio('asahi', 0).slice(2))), 0);
  assert.equal(q.conjuntoDeTres(estado('nagi', trio('nagi', 1))), null);
  assert.equal(q.conjuntoDeTres(estado('nagi', trio('nagi', 3))).tres, 'Rota Marcada');
});

test('conjunto de duas: o golpe fica um grau à frente, não passa do último, e lá bate 15% mais forte', async () => {
  const { nivelDoGolpe, proximoGrau } = await import('../src/dados/golpes.js');
  assert.deepEqual([1, 5, 10, 16, 24].map((n) => nivelDoGolpe(n, 1)), [2, 3, 4, 5, 5]);
  assert.deepEqual([1, 5, 10, 16, 24].map((n) => proximoGrau(n, 1)), [5, 10, 16, null, null]);
  assert.equal(proximoGrau(16), 24);
  const { Ventania } = await import('../src/golpes/Ventania.js');
  const { GOLPES } = await import('../src/dados/golpes.js');
  const forca = (pecas, nivel) => { const estado = { heroi: 'nagi', nivel, equipamento: { ...q.bonusDe(pecas), golpe: 0 } }; return new Ventania({ estado, atuais: { dano: 1 } }, GOLPES.nagi).forca(10); };
  const duas = trio('nagi', 0).slice(1);
  assert.equal(forca(duas, 10), forca([], 10), 'antes do último grau, só o grau muda');
  assert.ok(Math.abs(forca(duas, 24) / forca([], 24) - 1.15) < 1e-9);
});

test('os textos dos conjuntos e do Combina com cabem onde aparecem', async () => {
  const { larguraDe } = await import('../src/arte/fonte.js');
  const { quebrar } = await import('../src/sistemas/mudancas.js');
  const { DICAS } = await import('../src/dados/dicas.js');
  const { ICONES_DESENHADOS } = await import('../src/arte/icones.js');
  const { HEROIS } = await import('../src/dados/herois.js');
  for (const h of ['asahi', 'nagi']) {
    const c = q.descreverConjunto(h, { quantas: 3, tres: true });
    assert.ok(larguraDe(c.conta) <= 116, `Preparação: ${c.conta}`);
    assert.ok(larguraDe(HEROIS[h].nome) + larguraDe(c.conta) + 12 <= 234, 'cabe ao lado do nome no Arsenal');
    for (const k of [{ quantas: 2, tres: false }, { quantas: 3, tres: true }]) { const { chegou } = q.descreverConjunto(h, k); assert.ok(larguraDe(chegou) <= 620, chegou); }
    // Página do Grimório: do nome até a linha de baixo.
    assert.ok(200 + c.partes.reduce((s, t) => s + quebrar(t, 268).length * 14 + 6, 0) <= 302, h);
    assert.ok(ICONES_DESENHADOS[c.icone], c.icone);
    for (const id of q.modelosDe(h)) {
      const lista = q.combinaCom(id);
      assert.equal(lista.length, 3, id);
      for (const o of lista) assert.ok(o.nome && ICONES_DESENHADOS[o.icone] && larguraDe(o.nome) <= 146, `${id}: ${o.nome}`);
      assert.ok(!lista.some((o) => o.tipo === 'peca' && MODELOS[o.id].espaco === MODELOS[id].espaco), 'não aponta para uma peça do mesmo espaço');
    }
  }
  for (const id of ['idaEVolta', 'rotaMarcada']) assert.ok(larguraDe(DICAS[id]) <= 400, DICAS[id]);
});

/** Uma habilidade com o conjunto de três, na cena de mentira do herói. */
async function comTrio(heroi, especial, inimigos, raridade = 2) {
  const { criarEspecial } = await import('../src/especiais/index.js');
  const c = heroi === 'nagi' ? await cenaDeNagi(q.modelosDe('nagi'), raridade, inimigos) : await cena(q.modelosDe('asahi'), raridade, inimigos);
  Object.assign(c.jogador, { invulneravel: 0, parada: false, dir: { x: 1, y: 0 }, posar() {}, andado: 0 });
  c.estado.heroi = heroi;
  c.dons.doHeroi = c.eu;
  c.acesos = [];
  c.brasas = { lista: [], acender: (x) => c.acesos.push(x) };
  c.idEspecial = especial;
  c.especial = criarEspecial(c, especial);
  c.passar = (t) => { for (let i = 0; i < Math.round(t * 60); i++) c.especial.avancar(1 / 60); };
  return c;
}

test('Ida e Volta: de novo em até 2 s, volta ao ponto de partida, com metade do dano e sem gastar outro uso', async () => {
  const c = await comTrio('asahi', 'cargaChamas', [[80, 0]]);
  const e = c.especial;
  assert.ok(e.usar());
  assert.equal(e.usar(), false, 'no meio da ida, nada acontece');
  c.passar(0.5);
  assert.ok(e.emVolta > 0.8 && e.emVolta <= 1);
  const ida = c.feridas[0][1];
  const recarga = e.recarga;
  const acesos = c.acesos.length;
  c.feridas.length = 0;
  assert.ok(e.usar());
  assert.equal(e.usos, 0);
  c.passar(0.5);
  assert.ok(Math.abs(c.jogador.x) < 1, `voltou para ${c.jogador.x}`);
  assert.ok(Math.abs(c.feridas[0][1] - ida / 2) <= 1);
  assert.equal(c.acesos.length, acesos, 'a volta não acende mais chão');
  assert.equal(e.emVolta, 0, 'uma volta só');
  assert.equal(e.usar(), false);
  assert.ok(e.recarga < recarga, 'a recarga corre desde a ida');
});

test('Ida e Volta: passa em 2 s, alcança até 260 e some em outro andar; sem as três, não existe', async () => {
  const tarde = await comTrio('asahi', 'cargaChamas', []);
  tarde.especial.usar(); tarde.passar(2.6);
  assert.equal(tarde.especial.emVolta, 0);
  assert.equal(tarde.especial.usar(), false);
  const longe = await comTrio('asahi', 'cargaChamas', []);
  longe.especial.usar(); longe.passar(0.5);
  longe.jogador.x = 400;
  longe.especial.usar(); longe.passar(1);
  assert.ok(Math.abs(longe.jogador.x - 140) < 1, `${longe.jogador.x}`);
  const andar = await comTrio('asahi', 'cargaChamas', []);
  andar.especial.usar(); andar.passar(0.5);
  andar.jogador.x = 3000; andar.passar(0.1);
  assert.equal(andar.especial.emVolta, 0);
  const comum = await comTrio('asahi', 'cargaChamas', [], 1);
  comum.especial.usar(); comum.passar(0.5);
  assert.equal(comum.especial.emVolta, 0);
});

test('Rota Marcada: anota os três últimos por 6 s, vai primeiro neles e não gasta os oito', async () => {
  const c = await comTrio('nagi', 'oitoVentos', [[20, 0], [32, 0], [44, 0], [56, 0], [300, 0]]);
  c.jogador.esquivando = 0.1;
  c.eu.aoEsquivar(0, 0);
  for (let x = 8; x <= 72; x += 8) { c.jogador.x = x; c.quadro(); }
  c.jogador.esquivando = 0; c.quadro();
  assert.deepEqual(c.eu.rota.map((r) => r.e.x), [32, 44, 56]);
  assert.equal(c.eu.selos.size, 0, 'os selos continuam pedindo Épico');
  // De longe, a rota ainda chama: 150 é o alcance de sempre, 200 o de quem está marcado.
  c.jogador.x = 236;
  c.horda.vivos.find((e) => e.x === 300).vivo = false;
  c.horda.maisProximos = (x, y, r) => c.horda.vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  assert.ok(c.especial.usar());
  assert.equal(c.especial.salto.alvo.x, 56);
  c.passar(3);
  assert.equal(c.especial.chutes, 11);
  assert.equal(c.especial.saltos, 8);
  assert.equal(c.eu.rota.length, 0);
  // Passa em 6 s, e quem morre sai da rota.
  c.eu.anotar(c.horda.vivos[0]); c.eu.anotar(c.horda.vivos[1]);
  c.horda.vivos[1].vivo = false;
  c.quadro();
  assert.equal(c.eu.rota.length, 1);
  for (let i = 0; i < 365; i++) c.quadro();
  assert.equal(c.eu.rota.length, 0);
  // Com outra habilidade, ninguém é marcado.
  c.idEspecial = 'badalada';
  assert.equal(c.eu.anotaRota, false);
});

test('Oito Ventos: se o alvo cai e a vaga vai para outro longe dali, o salto termina onde ele estava', async () => {
  const c = await comTrio('nagi', 'oitoVentos', [[60, 0]]);
  assert.ok(c.especial.usar());
  c.passar(0.03);
  const [e] = c.horda.vivos;
  Object.assign(e, { serie: 999, x: 900, y: 700 });
  c.passar(1.5);
  assert.ok(Math.hypot(c.jogador.x, c.jogador.y) < 120, `${c.jogador.x}, ${c.jogador.y}`);
  assert.equal(c.feridas.length, 0, 'o recém-chegado não leva o chute');
});

test('Rota Marcada: esquivar durante os saltos não marca mais ninguém', async () => {
  const c = await comTrio('nagi', 'oitoVentos', [[20, 0], [32, 0], [44, 0], [56, 0], [70, 0]]);
  c.especial.usar();
  c.jogador.esquivando = 0.5;
  c.eu.aoEsquivar(0, 0);
  for (let i = 0; i < 60; i++) { c.especial.avancar(1 / 60); if (c.especial.correndo) c.quadro(); }
  assert.equal(c.eu.rota.length, 0);
  assert.equal(c.especial.chutes, 8);
});

test('Ida e Volta não passa de um andar para o outro', async () => {
  const c = await comTrio('asahi', 'cargaChamas', []);
  c.especial.usar(); c.passar(0.5);
  assert.ok(c.especial.emVolta > 0);
  c.especial.aoTrocarDeAndar();
  assert.equal(c.especial.emVolta, 0);
});
