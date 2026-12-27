import test from 'node:test';
import assert from 'node:assert/strict';
import { NIVEIS_DE_TECNICA, NIVEL_MAX_TECNICA, TECNICAS } from '../src/dados/tecnicas.js';
import { HEROIS } from '../src/dados/herois.js';
import { PODERES } from '../src/dados/poderes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { aplicarCarta, descreverCarta } from '../src/sistemas/cartas.js';
import { aprenderTecnica, caminhoDaForma, elementosDaBuild, formaFinal, nivelDaTecnica, proximoNivelDaTecnica, sortearTecnicas, tecnicasDevidas } from '../src/sistemas/tecnicas.js';
import { Projeteis } from '../src/entidades/Projeteis.js';
import { ESQUIVA } from '../src/dados/movimento.js';
import { guardarSubida, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { carregar, registrarPartida } from '../src/sistemas/salvamento.js';
import { criarPoder } from '../src/poderes/index.js';
import { INIMIGOS } from '../src/dados/inimigos.js';

globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { girarTecnica, prepararFormas } = await import('../src/sistemas/treino.js');

const gaveta = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

/** Cena de mentira: inimigos parados, e cada ferida anotada em "feridas". */
function cena(id, inimigos = [], nivel = 1) {
  const nada = () => {};
  let serie = 0;
  const vivos = inimigos.map(([x, y, mais = {}]) => ({ x, y, raio: 6, vida: 50, vidaMax: 50, altura: 0, vivo: true, serie: ++serie, firmeza: 0, tipo: { chefe: Boolean(mais.chefe), som: mais.som ?? 'slime', sombra: ['slime_s0'] }, elite: false, intocavel: false, ...mais }));
  const perto = (x, y, r) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  const objeto = () => new Proxy({ text: '' }, { get: (a, k, eu) => (k in a ? a[k] : k === 'then' ? undefined : () => eu), set: (a, k, v) => { a[k] = v; return true; } });
  const c = {
    estado: criarEstado(), atuais: { dano: 1, area: 1, recarga: 1, efeitos: 1 }, feridas: [], avisos: [], brasas: { acender: (...a) => c.fogo.push(a) }, fogo: [],
    add: { image: objeto, graphics: objeto, bitmapText: objeto },
    efeitos: new Proxy({}, { get: (_, k) => (['luz', 'fogo', 'pedacos', 'sombras'].includes(k) ? { explode: nada } : nada) }),
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, olhar: 1, andado: 0, guardadas: 1, esquivando: 0, invulneravel: 0, get parada() { return !this.dir.x && !this.dir.y; }, posar: nada },
    horda: {
      vivos, presos: [], prender: (e) => c.horda.presos.push(e), maisProximos: (x, y, r, n) => perto(x, y, r).slice(0, n), maisDenso: (x, y, r) => perto(x, y, r)[0] ?? null,
      noCirculo: (x, y, r, fn) => perto(x, y, r + 6).forEach(fn),
      naFaixa: (x1, y1, x2, y2, l, fn) => { const d2 = (x2 - x1) ** 2 + (y2 - y1) ** 2 || 1; for (const e of [...vivos]) { const t = Math.max(0, Math.min(1, ((e.x - x1) * (x2 - x1) + (e.y - y1) * (y2 - y1)) / d2)); if (e.vivo && Math.hypot(x1 + (x2 - x1) * t - e.x, y1 + (y2 - y1) * t - e.y) <= l / 2 + e.raio) fn(e); } },
    },
    mundo: { chefes: [], avisar: (t) => c.avisos.push(t), mensagem: null },
    danificar(e, dano, fonte) { c.feridas.push({ e, dano, fonte }); e.vida -= dano; if (e.vida <= 0) e.vivo = false; },
  };
  c.atributos = { vidaMax: 100 };
  c.curas = 0;
  c.jogador.porUmFio = nada;
  c.curarPontos = (p) => { c.curas += p; };
  c.projeteis = new Projeteis(c);
  c.poderes = {};
  aprenderTecnica(c.estado, id, nivel);
  if (nivel === 5) c.estado.poderes[TECNICAS[id].magia] = 5; // no último nível, os testes querem a forma final
  c.tecnica = criarPoder(c, id);
  c.esquivar = (x = 1, y = 0) => { Object.assign(c.jogador, { esquivando: ESQUIVA.duracao, rumo: { x, y } }); Object.assign(c.jogador.dir, { x, y }); c.tecnica.aoEsquivar(c.jogador.x, c.jogador.y); };
  c.correr = (t, antes = nada) => { for (let i = 0; i < Math.round(t * 60); i++) { antes(); c.tecnica.avancar(1 / 60, c.tecnica.dados.niveis[nivelDaTecnica(c.estado, id) - 1], c.atuais); c.tecnica.desenhar(i / 60); } };
  return c;
}

test('cada herói tem duas técnicas, com cinco níveis que nunca pioram e uma forma final', () => {
  for (const [id, t] of Object.entries(TECNICAS)) {
    assert.ok(HEROIS[t.dono], id);
    assert.equal(HEROIS[t.dono].elemento, t.magia, id);
    assert.equal(PODERES[t.magia].elemento, t.elemento, id);
    assert.equal(t.niveis.length, NIVEL_MAX_TECNICA);
    const menorEMelhor = ['recarga', 'prazo', 'corrida', 'enche'];
    assert.ok(t.final.nome && t.final.resumo, id);
    for (let i = 1; i < 5; i++) for (const k of Object.keys(t.niveis[0])) [t.niveis[i][k]].flat().forEach((v, n) => { const a = [t.niveis[i - 1][k]].flat()[n]; assert.ok(menorEMelhor.includes(k) ? v <= a : v >= a, `${id} ${k} ${i}`); });
    for (const k of Object.keys(t.rotulos)) assert.ok(k in t.niveis[0], `${id} ${k}`);
  }
  for (const h of Object.keys(HEROIS)) assert.equal(Object.values(TECNICAS).filter((t) => t.dono === h).length, 2, h);
});

test('uma técnica no nível 3 e outra no 15; a do herói sempre é oferecida e já vem no nível 2', () => {
  const e = criarEstado('nagi');
  const minhas = ['elastico', 'contrario'];
  assert.equal(tecnicasDevidas(e), 0);
  e.nivel = NIVEIS_DE_TECNICA[0];
  assert.equal(tecnicasDevidas(e), 1);
  for (let i = 0; i < 20; i++) {
    const o = sortearTecnicas(e);
    assert.equal(new Set(o.map((c) => c.id)).size, 3);
    assert.ok(o.some((c) => minhas.includes(c.id)));
    assert.ok(o.every((c) => c.nivel === (minhas.includes(c.id) ? 2 : 1)));
  }
  aplicarCarta(e, { tipo: 'tecnica', id: 'elastico', nivel: 2 });
  assert.equal(tecnicasDevidas(e), 0);
  for (let i = 0; i < 20; i++) { const o = sortearTecnicas(e).map((c) => c.id); assert.ok(o.includes('contrario') && !o.includes('elastico')); }
  e.nivel = 15;
  assert.equal(tecnicasDevidas(e), 1);
  assert.match(descreverCarta({ tipo: 'tecnica', id: 'moeda', nivel: 1 }).selo, /Rai/);
});

test('ela cresce sozinha a cada 4 níveis do herói, até 5', () => {
  const e = criarEstado();
  e.nivel = 3;
  aprenderTecnica(e, 'moeda');
  const em = (n) => { e.nivel = n; return nivelDaTecnica(e, 'moeda'); };
  assert.deepEqual([3, 6, 7, 11, 15, 19, 60].map(em), [1, 1, 2, 3, 4, 5, 5]);
  e.nivel = 8;
  assert.equal(proximoNivelDaTecnica(e, 'moeda'), 11);
  e.nivel = 19;
  assert.equal(proximoNivelDaTecnica(e, 'moeda'), null);
  assert.equal(nivelDaTecnica(e, 'caderno'), 0);
});

test('a subida guardada antes das técnicas continua, e a nova as lembra', () => {
  const g = gaveta();
  const ponto = (estado) => ({ estado, especial: 'pausa', usos: 1, recarga: 0, pecas: [] });
  const velho = { ...criarEstado(), poderes: { fogo: 2 }, andar: 2, nivel: 12, tempo: 400 };
  delete velho.tecnicas;
  guardarSubida({ ponto: ponto(velho), agora: { estado: velho, especial: 'pausa' } }, g);
  const lida = lerSubida(g);
  assert.ok(lida.ponto);
  assert.deepEqual(voltarEstado(lida.ponto).tecnicas, {});
  assert.equal(tecnicasDevidas(voltarEstado(lida.ponto)), 1);
  registrarPartida(lida.agora.estado, 'pausa', g);
  const novo = { ...velho, tecnicas: { moeda: { nivel: 1, desde: 3 } } };
  guardarSubida({ ponto: ponto(novo), agora: { estado: novo, especial: 'pausa' } }, g);
  assert.equal(nivelDaTecnica(voltarEstado(lerSubida(g).ponto), 'moeda'), 3);
  registrarPartida(novo, 'pausa', g);
  assert.deepEqual(carregar(g).tecnicas, { moeda: 1 });
  guardarSubida({ ponto: ponto({ ...novo, tecnicas: { nada: { nivel: 1, desde: 1 } } }), agora: { estado: novo, especial: 'pausa' } }, g);
  assert.equal(lerSubida(g).ponto, null);
});

test('Estopim: correr enche, parar explode; um respiro não gasta', () => {
  const c = cena('estopim', [[30, 0], [200, 0]]);
  const andar = () => { c.jogador.dir.x = 1; c.jogador.andado = 1.5; };
  c.correr(4, andar);
  assert.equal(c.tecnica.medidor(), 1);
  assert.equal(c.feridas.length, 0);
  Object.assign(c.jogador, { dir: { x: 0, y: 0 }, andado: 0 });
  c.correr(0.03);
  assert.equal(c.feridas.length, 0);
  c.correr(0.2);
  assert.deepEqual(c.feridas.map((f) => [f.e.x, f.dano, f.fonte]), [[30, TECNICAS.estopim.niveis[0].dano, 'estopim']]);
  assert.equal(c.fogo.length, 1);
  c.correr(3);
  assert.equal(c.feridas.length, 1, 'sem correr de novo, não há faísca');
});

test('Chute Elástico: cada um leva uma vez na ida e outra na volta', () => {
  const c = cena('elastico', [[50, 0, { vida: 500 }], [110, 4, { vida: 500 }], [0, 100, { vida: 500 }]]);
  c.correr(2);
  assert.deepEqual(c.feridas.map((f) => [f.e.x, f.dano]).sort((a, b) => a[0] - b[0] || b[1] - a[1]), [[50, 16], [50, 12], [110, 16], [110, 12]]);
});

test('Mil Lascas: a nuvem fica para trás e chega quando você para', () => {
  const c = cena('lascas', []);
  c.jogador.dir.x = 1;
  c.correr(2, () => { c.jogador.x += 1.5; });
  const atras = c.jogador.x - c.tecnica.meio.x;
  assert.ok(atras > 30 && atras < 65, String(atras));
  c.jogador.dir.x = 0;
  c.correr(2);
  assert.ok(Math.abs(c.jogador.x - c.tecnica.meio.x) < 2);
  assert.ok(c.tecnica.raio > TECNICAS.lascas.niveis[0].raio);
});

test('Tiro de Moeda: escolhe a linha com mais gente, e um chefe pesa mais', () => {
  const fila = [[60, 0], [120, 0], [180, 0], [300, 0]];
  const c = cena('moeda', [...fila, [0, 60], [0, -80]]);
  c.correr(2.2);
  assert.deepEqual(c.feridas.map((f) => f.e.x).sort((a, b) => a - b), [60, 120, 180, 300]);
  assert.equal(c.horda.presos.length, 4);
  const d = cena('moeda', [...fila, [0, 60, { chefe: true, vida: 5000 }]]);
  d.mundo.chefes = [{ e: d.horda.vivos[4] }];
  d.correr(2.2);
  assert.ok(d.feridas.some((f) => f.e.tipo.chefe));
});

test('Caderno de Nomes: o mais forte cai no fim da conta, o nome passa adiante e o chefe só perde uma parte', () => {
  const c = cena('caderno', [[60, 0], [100, 0, { elite: true, vida: 900, vidaMax: 900 }], [110, 0, { vida: 200 }]]);
  c.correr(9);
  assert.equal(c.feridas.length, 0);
  c.correr(2.5);
  assert.ok(!c.horda.vivos[1].vivo);
  assert.deepEqual(c.feridas.slice(1).map((f) => [f.e.x, f.dano]).sort((a, b) => a[0] - b[0]), [[60, 26], [110, 26]]);
  const d = cena('caderno', [[60, 0, { vida: 300 }], [90, 90]]);
  d.correr(6);
  d.horda.vivos[0].vivo = false;
  d.correr(5.5);
  assert.ok(!d.horda.vivos[1].vivo, 'a mesma conta passou para o outro');
  const b = cena('caderno', [[60, 0, { chefe: true, vida: 2000, vidaMax: 2000 }]]);
  b.correr(11.5);
  assert.equal(b.feridas[0].dano, 60);
});

test('Distância Infinita: freia cada vez mais perto, sem parar ninguém de vez', () => {
  const c = cena('distancia', [[20, 0], [300, 0]]);
  c.correr(1);
  const r = [200, 62, 40, 20, 5].map((d) => c.tecnica.ritmoEm(d));
  assert.deepEqual(r.slice(0, 2), [1, 1]);
  for (let i = 2; i < r.length; i++) assert.ok(r[i] < r[i - 1] || r[i] === r[i - 1]);
  assert.ok(r.at(-1) >= 0.6 && c.feridas.every((f) => f.e.x === 20));
});

test('a forma final pede o último nível e o elemento no máximo, e fundir a magia não a desfaz', () => {
  const e = criarEstado();
  aprenderTecnica(e, 'estopim', 5);
  assert.equal(formaFinal(e, 'estopim'), false);
  assert.match(caminhoDaForma('estopim', e), /com Fogo no máximo: Rastro de Pólvora/);
  e.poderes.fogo = 4;
  assert.equal(formaFinal(e, 'estopim'), false);
  e.poderes.fogo = 5;
  assert.equal(formaFinal(e, 'estopim'), true);
  e.poderes = { tornado: 1 };
  assert.equal(formaFinal(e, 'estopim'), true);
  assert.deepEqual([...elementosDaBuild({ poderes: { tornado: 1, luz: 2, fogo: 1 } })].sort(), ['fogo', 'luz', 'vento']);
  aprenderTecnica(e, 'estopim', 4);
  assert.equal(formaFinal(e, 'estopim'), false);
  assert.match(caminhoDaForma('estopim', e), /a técnica no nível 5: /);
});

test('a festa da forma final acontece uma vez só, mesmo depois de voltar de uma subida guardada', () => {
  const c = cena('moeda', [], 5);
  c.correr(1);
  assert.deepEqual(c.avisos, ['Três Moedas']);
  assert.equal(c.estado.tecnicas.moeda.final, true);
  const d = cena('moeda', [], 5);
  d.estado.tecnicas.moeda.final = true;
  d.tecnica = criarPoder(d, 'moeda');
  assert.ok(d.tecnica.final);
  d.correr(1);
  assert.deepEqual(d.avisos, []);
});

test('no modo de testes, um clique deixa as duas formas prontas, se houver lugar para as magias', () => {
  const e = criarEstado();
  assert.deepEqual(prepararFormas(e), []);
  girarTecnica(e, 'estopim');
  girarTecnica(e, 'devolucao');
  e.poderes = { gelo: 1, raio: 1, vento: 1, luz: 1, terra: 1 };
  assert.deepEqual(prepararFormas(e), []);
  delete e.poderes.terra;
  assert.deepEqual(prepararFormas(e), ['Rastro de Pólvora', 'Troco de Fogo']);
  assert.equal(e.poderes.fogo, 5);
});

test('Devolução: guarda o golpe e devolve em dobro; cada esquiva guarda um golpe só', () => {
  const [n] = TECNICAS.devolucao.niveis;
  const c = cena('devolucao', [[40, 0, { vida: 900 }], [200, 0]]);
  c.correr(1);
  assert.equal(c.feridas.length, 0);
  c.tecnica.aoReceberGolpe(10, false);
  c.correr(1);
  assert.deepEqual(c.feridas.map((f) => [f.e.x, f.dano]), [[40, n.dano + 2 * 10]]);
  c.esquivar();
  for (let i = 0; i < 8; i++) c.tecnica.aoReceberGolpe(12, true);
  c.correr(1);
  assert.equal(c.feridas.at(-1).dano, n.dano + 2 * 12);
  c.tecnica.aoReceberGolpe(12, true);
  c.correr(1);
  assert.equal(c.feridas.length, 2, 'sem outra esquiva, nada guardado');
  // Sob uma chuva de golpes ela não espera para sempre.
  for (let i = 0; i < 5; i++) { c.tecnica.aoReceberGolpe(5, false); c.correr(0.3); }
  assert.ok(c.feridas.length >= 3);
});

test('Troco de Fogo: três ondas, a última bem mais longe', () => {
  const n = TECNICAS.devolucao.niveis[4];
  const c = cena('devolucao', [[40, 0, { vida: 9000 }], [n.raio * 1.55, 0, { vida: 9000 }]], 5);
  c.correr(0.1);
  c.tecnica.aoReceberGolpe(10, false);
  c.correr(1.2);
  assert.deepEqual([40, n.raio * 1.55].map((x) => c.feridas.filter((f) => f.e.x === x).length), [3, 1]);
});

test('Vento Contrário: o projétil volta para quem atirou, e quem encosta gasta um empurrão', () => {
  const [n] = TECNICAS.contrario.niveis;
  const c = cena('contrario', [[150, 0, { vida: 900 }], [-60, 0, { vida: 900 }]]);
  c.correr(0.1);
  const [quem] = c.horda.vivos;
  c.projeteis.disparar(60, 0, Math.PI, 90, 8, { nome: 'Xamã' }, null, 6, quem);
  c.correr(2, () => c.projeteis.avancar(1 / 60));
  assert.deepEqual(c.feridas.map((f) => [f.e, f.dano]), [[quem, n.dano * TECNICAS.contrario.noProjetil]]);
  assert.equal(c.projeteis.ativos.length, 0);
  const d = cena('contrario', [[14, 0, { vida: 900 }], [-14, 0, { vida: 900 }], [0, 14, { vida: 900 }]]);
  d.correr(0.1);
  assert.equal(d.feridas.length, n.cargas, 'só os empurrões guardados');
  d.correr(n.recarga);
  assert.equal(d.feridas.length, n.cargas + 1);
});

test('um projétil devolvido não fere o herói nem segura o chefe que o atirou', () => {
  const c = cena('contrario', []);
  c.jogador.ferir = () => assert.fail('feriu o herói');
  const chefe = { e: { vivo: true, serie: 9, x: 200, y: 0 } };
  const p = c.projeteis.disparar(20, 0, Math.PI, 90, 8, {}, chefe);
  c.tecnica.agir(1 / 60, c.tecnica.n, c.atuais);
  assert.ok(p.nosso && p.dono === null && p.quem === chefe.e);
  c.projeteis.avancar(1 / 60, true);
  assert.ok(p.x > 20);
  c.projeteis.apagarNoCirculo(0, 0, 100);
  assert.equal(c.projeteis.ativos.length, 1, 'o Pulso Arcano poupa o que já é nosso');
  c.projeteis.apagarNoCirculo(0, 0, Infinity);
  assert.equal(c.projeteis.ativos.length, 0);
  // O mesmo objeto, atirado de novo por um inimigo, volta a ser dele.
  assert.equal(c.projeteis.disparar(0, 0, 0, 1, 1, {}).nosso, false);
});

test('Olho do Furacão: cada projétil volta como três, e o corpo jogado derruba quem está no caminho', () => {
  const c = cena('contrario', [[16, 0, { vida: 10 }], [48, 0, { vida: 900 }]], 5);
  c.correr(0.6);
  assert.ok(c.feridas.some((f) => f.e.x === 48));
  const d = cena('contrario', [], 5);
  d.correr(0.1);
  d.projeteis.disparar(20, 0, Math.PI, 90, 8, {});
  d.tecnica.agir(1 / 60, d.tecnica.n, d.atuais);
  assert.equal(d.projeteis.ativos.filter((p) => p.nosso).length, 3);
});

test('Voto de Gelo: o dano cresce sem esquivar, e a esquiva solta o que juntou', () => {
  const [n] = TECNICAS.voto.niveis;
  const c = cena('voto', [[30, 0, { vida: 900 }], [300, 0]]);
  c.esquivar();
  c.correr(n.enche / 2);
  assert.equal(c.feridas.length, 0, 'sem voto, a esquiva não solta nada');
  assert.ok(Math.abs(c.tecnica.reforco() - n.reforco / 200) < 0.002);
  c.correr(n.enche);
  assert.equal(c.tecnica.reforco(), n.reforco / 100);
  c.esquivar();
  assert.equal(c.tecnica.reforco(), 0);
  c.correr(0.1);
  assert.deepEqual(c.feridas.map((f) => [f.e.x, f.dano]), [[30, n.dano]]);
  assert.equal(c.horda.presos.length, 1);
  const f = cena('voto', [], 5);
  f.correr(20);
  f.esquivar();
  assert.equal(f.tecnica.voto, 0.5, 'na forma final, metade fica');
});

test('Adagas-Farol: cravam além do alvo, e a esquiva na direção delas salta até lá', () => {
  const [n] = TECNICAS.adagas.niveis;
  const c = cena('adagas', [[70, 0, { vida: 9000 }]]);
  c.correr(1.4);
  assert.deepEqual(c.feridas.map((f) => f.dano), [n.dano]);
  const [q] = c.tecnica.noChao;
  assert.ok(q.x > 90 && Math.abs(q.y) < 1);
  c.esquivar(-1, 0);
  assert.equal(c.jogador.x, 0, 'para o outro lado, é uma esquiva comum');
  c.esquivar(1, 0);
  assert.equal(c.jogador.x, q.x);
  assert.ok(c.jogador.esquivando < 0.05 && c.jogador.invulneravel > 0.3);
  assert.equal(c.feridas.at(-1).dano, n.salto);
  assert.equal(c.tecnica.noChao.length, 0, 'a adaga usada some');
});

test('Adagas-Farol: nunca passam do limite, e na forma final todas explodem juntas', () => {
  const c = cena('adagas', [[70, 0, { vida: 1e6 }]]);
  let mais = 0;
  c.correr(12, () => { mais = Math.max(mais, c.tecnica.adagas.filter((q) => q.resta > 0).length); });
  assert.equal(mais, TECNICAS.adagas.niveis[0].adagas);
  const d = cena('adagas', [[0, 90, { vida: 1e6 }]], 5);
  d.correr(9);
  d.horda.vivos[0].x = 0;
  const antes = d.feridas.length;
  const [a, b] = d.tecnica.noChao;
  assert.ok(a && b);
  Object.assign(a, { x: 100, y: 0 });
  Object.assign(b, { x: 0, y: 90 });
  d.jogador.x = 0;
  d.esquivar(1, 0);
  assert.equal(d.jogador.x, 100);
  assert.equal(d.feridas.length, antes + 1, 'quem estava na outra adaga leva uma vez só');
});

test('Devorar: engole o mais perto, e cada inimigo empresta o seu poder', () => {
  const d = TECNICAS.devorar;
  const poder = (som) => { const c = cena('devorar', [[30, 0, { som }], [60, 0, { vida: 900 }], [260, 0, { vida: 900 }]]); c.correr(1.6); assert.ok(!c.horda.vivos[0].vivo && c.horda.vivos[1].vivo, som); return c; };
  assert.equal(poder('morcego').tecnica.velocidade(), d.poderes.asas.velocidade);
  assert.equal(poder('orc').tecnica.amortecer(10), 6.5);
  const slime = poder('slime');
  slime.correr(5);
  assert.ok(slime.curas > 4 && slime.curas < 5);
  const xama = poder('xama');
  xama.correr(3);
  assert.ok(xama.feridas.filter((f) => f.e.x === 60).length > 4);
  const javali = poder('javali');
  const antes = javali.feridas.length;
  javali.correr(1);
  assert.equal(javali.feridas.length, antes, 'parado não atropela');
  Object.assign(javali.jogador, { x: 44, dir: { x: 1, y: 0 } });
  javali.correr(1);
  assert.ok(javali.feridas.length > antes + 2);
  slime.correr(4);
  assert.equal(slime.tecnica.meus.length, 0, 'o poder acaba');
  // Todo inimigo comum do jogo tem um poder para dar.
  const dados = Object.values(d.poderes).flatMap((p) => p.de);
  assert.deepEqual([...dados].sort(), Object.keys(INIMIGOS).sort());
});

test('Devorar: elites e chefes só levam a mordida; na forma final cabem dois', () => {
  const c = cena('devorar', [[30, 0, { chefe: true, vida: 5000 }]]);
  c.correr(1.6);
  assert.deepEqual(c.feridas.map((f) => f.dano), [TECNICAS.devorar.niveis[0].dano * TECNICAS.devorar.noForte]);
  assert.equal(c.tecnica.meus.length, 0);
  const d = cena('devorar', [[30, 0, { som: 'orc' }], [40, 0, { som: 'morcego' }], [80, 80, { vida: 900 }]], 5);
  d.correr(1.6);
  assert.deepEqual(d.tecnica.meus.map((p) => p.id), ['couraca', 'asas']);
});

test('Arsenal Celeste: uma arma a mais por elemento, e uma fusão conta dois', () => {
  const armas = (poderes) => { const c = cena('arsenal', [[80, 0, { vida: 9000 }]]); c.estado.poderes = poderes; c.correr(2.6); return c.feridas.length; };
  assert.equal(armas({}), 2);
  assert.equal(armas({ fogo: 1 }), 3);
  assert.equal(armas({ tornado: 1, luz: 1, terra: 1 }), 6);
  const c = cena('arsenal', [[80, 0, { vida: 9000 }]], 5);
  c.correr(3);
  assert.equal(c.feridas.length, (4 + 1) * 2, 'na forma final, cada uma cai e depois estoura');
});

test('formas finais das primeiras seis: cada uma faz algo que a comum não fazia', () => {
  // Rastro de Pólvora: quem ficou no caminho também explode.
  const rastro = cena('estopim', [[60, 0, { vida: 9000 }]], 5);
  rastro.jogador.dir.x = 1;
  rastro.correr(4, () => { rastro.jogador.x += 1.5; rastro.jogador.andado = 1.5; });
  Object.assign(rastro.jogador, { dir: { x: 0, y: 0 }, andado: 0 });
  rastro.horda.vivos[0].x = rastro.jogador.x - 180;
  rastro.correr(1);
  assert.ok(rastro.feridas.length > 0);
  // Chuva de Chutes: alvos em lados diferentes, todos na mesma rajada.
  const chuva = cena('elastico', [[60, 0, { vida: 9000 }], [-60, 0, { vida: 9000 }], [0, 60, { vida: 9000 }], [0, -60, { vida: 9000 }]], 5);
  chuva.correr(1.6);
  assert.equal(new Set(chuva.feridas.map((f) => f.e.serie)).size, 4);
  // Nevasca de Lascas: a segunda nuvem alcança quem está longe da primeira.
  const nevasca = cena('lascas', [[150, 0, { vida: 9000 }]], 5);
  nevasca.correr(2);
  assert.ok(nevasca.feridas.length > 0);
  // Três Moedas: três linhas.
  const moedas = cena('moeda', [[90, 0], [-90, 0], [0, 90], [90, 90]], 5);
  moedas.correr(2.2);
  assert.equal(new Set(moedas.feridas.map((f) => f.e.serie)).size, 3);
  // Caderno Aberto: os quatro mais perto também são riscados.
  const caderno = cena('caderno', [[60, 0, { elite: true, vida: 900 }], ...[0, 1, 2, 3, 4].map((i) => [90 + i * 14, 60, { vida: 9000 }])], 5);
  caderno.correr(8.3);
  assert.ok(caderno.feridas.filter((f) => f.dano === TECNICAS.caderno.niveis[4].dano * TECNICAS.caderno.final.vezes).length >= 4);
  // Céu Sem Fim: tudo em volta para.
  const ceu = cena('distancia', [[30, 0], [40, 0], [50, 0], [0, 60], [0, 100]].map(([x, y]) => [x, y, { vida: 9000 }]), 5);
  ceu.correr(6);
  assert.ok(ceu.horda.presos.length >= 5);
});

test('derrubar o chefe com um projétil devolvido apaga os outros dele sem travar o jogo', () => {
  const c = cena('contrario', [[60, 0, { chefe: true, vida: 10 }]]);
  const [e] = c.horda.vivos;
  const chefe = { e };
  // O chefe que cai leva embora tudo o que atirou, no meio da mesma conta.
  c.danificar = (alvo) => { alvo.vivo = false; c.projeteis.apagarDe(chefe); };
  for (let i = 0; i < 6; i++) c.projeteis.disparar(200, i * 20, 0, 1, 8, {}, chefe);
  c.projeteis.devolver(c.projeteis.disparar(50, 0, Math.PI, 90, 8, {}, chefe), 60, 2);
  for (let i = 0; i < 6; i++) c.projeteis.disparar(-200, i * 20, 0, 1, 8, {}, chefe);
  c.projeteis.avancar(1 / 60);
  assert.equal(e.vivo, false);
  assert.equal(c.projeteis.ativos.length, 0);
  c.projeteis.avancar(1 / 60);
});

test('com Adagas-Farol, o Voto de Gelo quebra onde a esquiva começou', () => {
  const c = cena('voto', [[20, 0, { vida: 900 }]]);
  c.correr(TECNICAS.voto.niveis[0].enche);
  Object.assign(c.jogador, { x: 200 }); // o salto já levou quem luta para longe
  c.tecnica.aoEsquivar(0, 0);
  c.correr(0.1);
  assert.deepEqual(c.feridas.map((f) => f.e.x), [20]);
});

test('Adagas-Farol: saltar colado num inimigo conta como esquiva perfeita, e não há salto no meio da habilidade', () => {
  const c = cena('adagas', [[70, 0, { vida: 9000 }]]);
  c.jogador.porUmFio = (contato) => { c.fios = (c.fios ?? 0) + (contato ? 1 : 0); };
  c.correr(1.4);
  const [q] = c.tecnica.noChao;
  c.especial = { correndo: true };
  c.esquivar(1, 0);
  assert.equal(c.jogador.x, 0);
  assert.equal(c.tecnica.noChao.length, 1, 'a adaga não é gasta');
  c.especial = null;
  c.horda.vivos[0].x = 8;
  c.esquivar(1, 0);
  assert.equal(c.jogador.x, q.x);
  assert.equal(c.fios, 1);
});

test('Devorar: com o tempo parado a presa segue marcada, e na forma final a primeira mordida não deixa ossos da segunda', () => {
  const c = cena('devorar', [[30, 0]]);
  c.danificar = (e, dano) => { e.acumulado = (e.acumulado ?? 0) + dano; };
  c.correr(1.6);
  assert.ok(c.horda.vivos[0].vivo && c.horda.vivos[0].engolido);
  const d = cena('devorar', [[30, 0, { vida: 5 }], [36, 0, { vida: 5 }]], 5);
  const ferir = d.danificar;
  const ossos = [];
  d.danificar = (e, ...resto) => { const vivo = e.vivo; ferir(e, ...resto); if (vivo && !e.vivo && !e.engolido) ossos.push(e); };
  d.correr(1.6);
  assert.ok(d.horda.vivos.every((e) => !e.vivo));
  assert.equal(ossos.length, 0);
  assert.equal(d.tecnica.meus.length, 1);
});

test('Estopim: sem a forma final, a pólvora some do chão', () => {
  const c = cena('estopim', [], 5);
  c.jogador.dir.x = 1;
  c.correr(2, () => { c.jogador.x += 1.5; c.jogador.andado = 1.5; });
  assert.ok(c.tecnica.trilha.length > 3);
  c.estado.poderes = {};
  c.correr(0.4);
  assert.equal(c.tecnica.trilha.length, 0);
});
