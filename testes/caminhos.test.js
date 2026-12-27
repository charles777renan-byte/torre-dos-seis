import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMINHOS, NIVEL_DO_CAMINHO } from '../src/dados/caminhos.js';
import { ELEMENTOS, PODERES } from '../src/dados/poderes.js';
import { caminhoDe, caminhosDevidos, cartasDoCaminho, numerosDe, rotulosDe, seguirCaminho } from '../src/sistemas/caminhos.js';
import { aplicarCarta, descreverCarta, mudancasDoNivel, valoresAtuais } from '../src/sistemas/cartas.js';
import { emLinhas, mudancasDaCarta, quebrar } from '../src/sistemas/mudancas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { guardarSubida, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { carregar, registrarPartida } from '../src/sistemas/salvamento.js';
import { criarPoder } from '../src/poderes/index.js';

globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} }, BlendModes: {}, TintModes: {} };
Phaser.BlendModes ??= {};
Phaser.TintModes ??= {};
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { girarCaminho, girarMagia, montarTreino } = await import('../src/sistemas/treino.js');

const gaveta = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const todos = Object.entries(CAMINHOS).flatMap(([magia, dois]) => Object.entries(dois).map(([id, c]) => ({ magia, id, c })));

/** Cena de mentira com inimigos parados. Cada ferida e cada cura ficam anotadas. */
function luta(magia, caminho, inimigos, nivel = 3) {
  const nada = () => {};
  let serie = 0;
  const vivos = inimigos.map(([x, y, mais = {}]) => ({ x, y, raio: 6, vida: 1e6, vidaMax: 1e6, vivo: true, serie: ++serie, firmeza: 0, sobe: 0, tipo: { chefe: Boolean(mais.chefe), sombra: ['slime_s0'] }, elite: false, ...mais }));
  const perto = (x, y, r) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r + e.raio).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  const objeto = () => new Proxy({ frame: { name: 0 }, scaleX: 1, scaleY: 1, x: 0, y: 0 }, { get: (a, k, eu) => (k in a ? a[k] : k === 'then' ? undefined : () => eu), set: (a, k, v) => { a[k] = v; return true; } });
  const c = {
    estado: criarEstado(), atuais: { dano: 1, area: 1, recarga: 1, efeitos: 1 }, atributos: { vidaMax: 100, aliados: 1 }, feridas: [], presos: [], fogo: [], curas: 0, paga: 0, ferida: 0, aliados: [], folha: 'arte', quadro: (q) => q, golpes: 0,
    brasas: { acender: (...a) => c.fogo.push(a) }, add: { image: objeto, graphics: objeto, sprite: objeto },
    efeitos: new Proxy({}, { get: (_, k) => (['luz', 'fogo', 'pedacos', 'sombras'].includes(k) ? { explode: nada, emitParticleAt: nada } : nada) }),
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, olhar: 1, andado: 0, get parada() { return !this.dir.x && !this.dir.y; }, posar: nada },
    horda: {
      vivos, prender: (e, t) => c.presos.push([e, t]), queimar: nada, molhar: nada, tontear: nada,
      deslocar: (e, dx, dy) => { e.andou = (e.andou ?? 0) + Math.hypot(dx, dy); e.x += dx; e.y += dy; },
      puxar: (e, x, y, v, dt) => { const d = Math.hypot(x - e.x, y - e.y) || 1; e.x += ((x - e.x) / d) * v * dt; e.y += ((y - e.y) / d) * v * dt; },
      maisProximos: (x, y, r, n) => perto(x, y, r).slice(0, n), maisDenso: (x, y, r) => perto(x, y, r)[0] ?? null,
      noCirculo: (x, y, r, fn) => perto(x, y, r).forEach(fn),
      noLeque: (x, y, r, a, abre, fn) => perto(x, y, r).forEach((e) => { const d = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - y, e.x - x) - a), Math.cos(Math.atan2(e.y - y, e.x - x) - a))); if (d <= abre) fn(e); }),
      naFaixa: (x1, y1, x2, y2, l, fn) => { const d2 = (x2 - x1) ** 2 + (y2 - y1) ** 2 || 1; for (const e of [...vivos]) { const t = Math.max(0, Math.min(1, ((e.x - x1) * (x2 - x1) + (e.y - y1) * (y2 - y1)) / d2)); if (e.vivo && Math.hypot(x1 + (x2 - x1) * t - e.x, y1 + (y2 - y1) * t - e.y) <= l / 2 + e.raio) fn(e); } },
    },
    danificar(e, dano, fonte) { c.feridas.push({ e, dano, fonte }); e.vida -= dano; if (e.vida <= 0) e.vivo = false; c.poder.aoFerir(e, dano, fonte); },
    curarPontos: (p) => { c.curas += p; }, pagarVida: (p) => { c.paga += p; return p; },
  };
  c.jogador.dir = { x: 0, y: 0 };
  c.estado.poderes[magia] = nivel;
  c.estado.caminhos[magia] = caminho;
  c.poder = criarPoder(c, magia);
  c.correr = (t, cada = nada) => { for (let i = 0; i < Math.round(t * 60); i++) { c.poder.caminho = caminhoDe(c.estado, magia); c.poder.avancar(1 / 60, numerosDe(c.poder.dados, nivel, c.poder.caminho), c.atuais); c.poder.desenhar(i / 60); cada(c, i); } return c; };
  return c;
}
const roda = (n, r) => Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r]);

test('cada magia tem dois caminhos, com nomes próprios e textos que cabem na carta', () => {
  assert.deepEqual(Object.keys(CAMINHOS), ELEMENTOS);
  assert.equal(new Set(todos.map((t) => t.id)).size, 20);
  assert.equal(new Set(todos.map((t) => t.c.nome)).size, 20);
  for (const { magia, id, c } of todos) {
    assert.equal(Object.keys(CAMINHOS[magia]).length, 2);
    // Na carta, o texto, uma folga e os números precisam terminar antes do selo.
    const linhas = quebrar(c.resumo, 190).length;
    const e = criarEstado();
    for (let n = NIVEL_DO_CAMINHO; n <= 5; n++) {
      e.poderes = { [magia]: n };
      const numeros = emLinhas(mudancasDaCarta({ tipo: 'caminho', id, magia }, e), 186).length;
      assert.ok(23 + (linhas + numeros) * 11 + 3 <= 104 - 15, `${id} ${n}: ${linhas} + ${numeros} linhas`);
    }
    assert.ok(!/[—…]/.test(c.resumo + c.texto), id);
    const d = descreverCarta({ tipo: 'caminho', id, magia });
    assert.equal(d.nome, c.nome);
    assert.match(d.selo, new RegExp(PODERES[magia].elemento));
  }
});

test('a escolha aparece no nível 3, uma vez só, e volta com a magia', () => {
  const e = criarEstado();
  e.poderes = { fogo: 2, gelo: 1 };
  assert.deepEqual(caminhosDevidos(e), []);
  aplicarCarta(e, { tipo: 'poder', id: 'fogo', nivel: 3 });
  assert.deepEqual(caminhosDevidos(e), ['fogo']);
  aplicarCarta(e, cartasDoCaminho('fogo')[1]);
  assert.equal(e.caminhos.fogo, 'folego');
  assert.deepEqual(caminhosDevidos(e), []);
  // Fundida, a magia some; ao voltar, o caminho dorme até o nível 3.
  delete e.poderes.fogo;
  e.poderes.fogo = 1;
  assert.equal(caminhoDe(e, 'fogo'), null);
  e.poderes.fogo = 3;
  assert.equal(caminhoDe(e, 'fogo'), CAMINHOS.fogo.folego);
  assert.deepEqual(caminhosDevidos(e), []);
});

test('fusões e técnicas nunca pedem caminho', () => {
  const e = criarEstado();
  e.poderes = { tornado: 3 };
  assert.deepEqual(caminhosDevidos(e), []);
  assert.equal(caminhoDe(e, 'tornado'), null);
  assert.equal(caminhoDe(e, 'estopim'), null);
});

test('todo nível depois da escolha ainda melhora algum número, e nenhum sai estragado', () => {
  for (const { magia, id, c } of todos) {
    const d = PODERES[magia];
    for (let n = NIVEL_DO_CAMINHO; n <= d.niveis.length; n++) {
      const numeros = numerosDe(d, n, c);
      assert.equal(numerosDe(d, n, c), numeros, 'os números precisam ser os mesmos objetos');
      for (const [k, v] of Object.entries(numeros)) assert.ok([v].flat().every((x) => Number.isFinite(x) && x > 0), `${id} ${n} ${k}`);
      if (n > NIVEL_DO_CAMINHO) assert.ok(mudancasDoNivel(d, n, c).length, `${id} ${n}`);
      assert.doesNotMatch(valoresAtuais(magia, n, c), /undefined|NaN|\d\.\d/);
    }
    for (const k of Object.keys(rotulosDe(d, c))) assert.ok(k in d.niveis[0], `${id} ${k}`);
  }
  assert.equal(numerosDe(PODERES.raio, 3, CAMINHOS.raio.descarga).alvos, 4);
  assert.equal(PODERES.raio.niveis[2].alvos, 7, 'os números da magia não mudam');
});

test('a carta mostra os números do caminho, e as seguintes já contam com ele', () => {
  const e = criarEstado();
  e.poderes = { raio: 3 };
  const [, descarga] = cartasDoCaminho('raio');
  assert.deepEqual(mudancasDaCarta(descarga, e).map((m) => `${m.nome} ${m.antes} ${m.depois} ${m.pior}`), ['Dano 14 35 false', 'Alvos 7 4 true']);
  e.poderes = { raio: 3, vento: 3, tempo: 3 };
  assert.deepEqual(mudancasDaCarta(cartasDoCaminho('vento')[1], e).map((m) => [m.nome, m.antes, m.depois, m.pior]), [['Travessia', null, '30', false]]);
  assert.deepEqual(mudancasDaCarta(cartasDoCaminho('tempo')[0], e).map((m) => [m.nome, m.pior]), [['Repete', false], ['Volta', true]]);
  seguirCaminho(e, 'raio', 'descarga');
  assert.deepEqual(mudancasDaCarta({ tipo: 'poder', id: 'raio', nivel: 4 }, e).map((m) => `${m.nome} ${m.antes} ${m.depois}`), ['Dano 35 45']);
});

test('o caminho fica na subida guardada, e uma subida antiga ganha a escolha ao voltar', () => {
  const g = gaveta();
  const e = criarEstado();
  Object.assign(e, { andar: 2, tempo: 400, abates: 10, nivel: 9, poderes: { fogo: 4, gelo: 3 }, caminhos: { fogo: 'rastro' } });
  const ponto = { estado: e, especial: 'cargaChamas', pecas: [] };
  guardarSubida({ ponto, agora: { estado: e, especial: 'cargaChamas' } }, g);
  assert.deepEqual(caminhosDevidos(voltarEstado(lerSubida(g).ponto)), ['gelo']);
  const { caminhos, ...antigo } = e;
  guardarSubida({ ponto: { ...ponto, estado: antigo }, agora: { estado: antigo, especial: 'cargaChamas' } }, g);
  assert.deepEqual(caminhosDevidos(voltarEstado(lerSubida(g).ponto)), ['fogo', 'gelo']);
  for (const ruim of [{ fogo: 'fio' }, { tornado: 'rastro' }, { fogo: 'constructor' }, 'x']) {
    guardarSubida({ ponto: { ...ponto, estado: { ...e, caminhos: ruim } }, agora: { estado: e, especial: 'cargaChamas' } }, g);
    assert.equal(lerSubida(g).ponto, null, JSON.stringify(ruim));
  }
});

test('o Grimório guarda os caminhos seguidos', () => {
  const g = gaveta();
  const e = criarEstado();
  Object.assign(e, { tempo: 100, caminhos: { fogo: 'rastro', raio: 'corrente' } });
  registrarPartida(e, 'cargaChamas', g);
  assert.deepEqual(carregar(g).caminhos, { rastro: 1, corrente: 1 });
});

test('na sala de testes, o caminho liga, troca e desliga', () => {
  const e = criarEstado();
  montarTreino(e, { poderes: { fogo: 1 } });
  assert.equal(girarCaminho(e, 'fogo', 'rastro'), true);
  assert.equal(e.poderes.fogo, 3);
  assert.equal(girarCaminho(e, 'fogo', 'folego'), true);
  assert.equal(e.caminhos.fogo, 'folego');
  assert.equal(girarCaminho(e, 'fogo', 'folego'), false);
  assert.deepEqual(e.caminhos, {});
  girarCaminho(e, 'fogo', 'rastro');
  for (let i = 0; i < 3; i++) girarMagia(e, 'fogo');
  assert.deepEqual([e.poderes.fogo, e.caminhos.fogo], [undefined, undefined]);
  e.poderes = { gelo: 1, raio: 1, vento: 1, luz: 1, terra: 1 };
  assert.equal(girarCaminho(e, 'fogo', 'rastro'), null);
});

test('Fogo: o Rastro acende o chão, e o Fôlego Fundo passa de 5', () => {
  const r = luta('fogo', 'rastro', [[30, 0]]).correr(6);
  assert.ok(r.fogo.length > 5);
  const f = luta('fogo', 'folego', [[30, 0]]).correr(14);
  assert.equal(f.fogo.length, 0);
  assert.equal(f.poder.folego, 8);
  assert.equal(f.poder.medidor(), 1);
});

test('Gelo: a Geada prende mais longe; o Fio Nu não prende ninguém e corta mais vezes', () => {
  const alvos = [[20, 0], [22, 5], [18, -8], [125, 0]];
  assert.ok(luta('gelo', 'geada', alvos).correr(12).presos.some(([e]) => e.serie === 4));
  assert.ok(!luta('gelo', null, alvos).correr(12).presos.some(([e]) => e.serie === 4));
  const fio = luta('gelo', 'fio', alvos).correr(12);
  assert.equal(fio.presos.length, 0);
  assert.ok(fio.feridas.length > luta('gelo', null, alvos).correr(12).feridas.filter((f) => f.dano === 13).length * 1.4);
});

test('Raio: a Corrente volta nos mesmos alvos com metade do dano; a Descarga acerta menos e mais forte', () => {
  const fila = Array.from({ length: 7 }, (_, i) => [40 + i * 45, 0]);
  const c = luta('raio', 'corrente', fila).correr(1.4);
  assert.equal(c.feridas.filter((f) => f.dano === 14).length, 7);
  assert.equal(c.feridas.filter((f) => f.dano === 7).length, 6);
  const d = luta('raio', 'descarga', fila).correr(1.4);
  assert.deepEqual(d.feridas.map((f) => f.dano), [35, 35, 35, 35]);
});

test('Vento: o Redemoinho junta quem está perto; a Rajada fere cada um uma vez no caminho', () => {
  // O par pode ser levado para o lado de um ou do outro: o que vale é a distância entre os dois.
  for (let i = 0; i < 20; i++) {
    const [a, b] = luta('vento', 'redemoinho', [[100, 0, { vida: 2e6 }], [150, 20]]).correr(1.6).horda.vivos;
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 25, 'começam a 54 pixels');
  }
  const reta = luta('vento', 'rajada', [[60, 0], [100, 0], [140, 0], [180, 0]]).correr(1.55);
  for (const e of reta.horda.vivos) assert.ok(reta.feridas.filter((f) => f.e === e && f.dano === 30).length >= 1, String(e.serie));
});

test('Sombra: a Multidão ergue 7; o Campeão é um só, cresce até o limite e absorve os outros', () => {
  const caido = (x = 20) => ({ x, y: 0, elite: true, sobe: 0, tipo: { sombra: ['slime_s0'] } });
  const m = luta('sombra', 'multidao', []).correr(0.1);
  for (let i = 0; i < 12; i++) m.poder.aoAbater(caido(i));
  assert.equal(m.poder.soldados.filter((s) => s.vivo).length, 7);
  m.estado.caminhos.sombra = 'campeao';
  m.correr(0.1);
  assert.equal(m.poder.soldados.filter((s) => s.vivo).length, 1);
  for (let i = 0; i < 12; i++) m.poder.aoAbater(caido(i));
  const [s] = m.poder.soldados.filter((q) => q.vivo);
  assert.equal(m.poder.soldados.filter((q) => q.vivo).length, 1);
  assert.equal(s.porte, CAMINHOS.sombra.campeao.porte);
  assert.equal(m.aliados.length, 1);
});

test('Luz: a Prece só cura quem carregou sem andar; a Alvorada varre um quarto de volta', () => {
  assert.ok(luta('luz', 'prece', roda(4, 60)).correr(4).curas >= 2);
  const andando = luta('luz', 'prece', roda(4, 60));
  andando.jogador.dir.x = 1;
  assert.equal(andando.correr(6).curas, 0);
  const angulos = [];
  luta('luz', 'alvorada', [[60, 0]]).correr(2.2, (c) => { if (c.poder.feixe) angulos.push(c.poder.feixe.angulo); });
  assert.ok(Math.abs(Math.max(...angulos) - Math.min(...angulos) - Math.PI / 2) < 0.06);
});

test('Terra: o Bastião guarda 5 rochas e nunca as solta; a Avalanche solta todas e não segura golpe', () => {
  const b = luta('terra', 'bastiao', roda(4, 120)).correr(30);
  assert.equal(b.poder.inteiros, 5);
  assert.ok(b.poder.rolando.every((r) => r.t <= 0));
  assert.ok(b.poder.amortecer(30) < 30);
  let juntas = 0;
  const a = luta('terra', 'avalanche', roda(4, 120)).correr(12, (c) => { juntas = Math.max(juntas, c.poder.rolando.filter((r) => r.t > 0).length); });
  assert.equal(juntas, 3);
  assert.equal(a.poder.amortecer(30), 30);
});

test('Água: a Ressaca fere mais na volta; a Nascente alcança todos os lados sem trazer ninguém para dentro', () => {
  const r = luta('agua', 'ressaca', [[30, 0]]).correr(1.4);
  assert.deepEqual(r.feridas.map((f) => f.dano), [14, 21]);
  const n = luta('agua', 'nascente', roda(8, 50)).correr(1.4);
  assert.equal(new Set(n.feridas.map((f) => f.e)).size, 8);
  assert.ok(n.horda.vivos.every((e) => Math.hypot(e.x, e.y) > 25));
});

test('Sangue: o Banquete tem força fixa; o Voto cobra 3 e solta 4 estacas', () => {
  for (const ferida of [0, 1]) {
    const b = luta('sangue', 'banquete', [[60, 0]]);
    b.ferida = ferida;
    assert.equal(b.correr(0.8).feridas[0].dano, 27);
  }
  assert.equal(numerosDe(PODERES.sangue, 3, CAMINHOS.sangue.banquete).cura, 2);
  const v = luta('sangue', 'voto', [[60, 0]]).correr(0.4);
  assert.equal(v.paga, 3);
  assert.equal(v.poder.estacas.filter((s) => s.t > 0).length, 4);
});

test('Tempo: a Meia-Noite demora o dobro; a Pressa sobe a cada volta cheia e cai sem ninguém', () => {
  assert.deepEqual([numerosDe(PODERES.tempo, 3, CAMINHOS.tempo.meiaNoite).volta, numerosDe(PODERES.tempo, 3, CAMINHOS.tempo.meiaNoite).repete], [6.4, 90]);
  const p = luta('tempo', 'pressa', [[40, 0]]).correr(3.4);
  assert.ok(Math.abs(p.poder.pressa() - 0.03) < 1e-9);
  p.correr(20);
  assert.ok(Math.abs(p.poder.pressa() - 0.15) < 1e-9);
  p.horda.vivos[0].x = 900;
  p.correr(9);
  assert.equal(p.poder.pressa(), 0);
  const parado = luta('tempo', 'meiaNoite', [[40, 0]]).correr(8);
  assert.equal(parado.poder.pressa(), 0);
});

// O que a revisão da parte 1 encontrou.
test('trocar ou desligar o caminho no meio da luta não quebra nenhuma magia', () => {
  const alvos = [...roda(6, 45), [120, 10], [160, -20, { chefe: true }]];
  for (const magia of ELEMENTOS) {
    const ids = [...Object.keys(CAMINHOS[magia]), null];
    const c = luta(magia, ids[0], alvos);
    for (let i = 0; i < 160; i++) {
      c.estado.caminhos = ids[i % 3] ? { [magia]: ids[i % 3] } : {};
      c.correr(0.05 + (i % 7) * 0.04);
      if (i % 9 === 0) c.poder.aoAbater({ x: 30, y: 0, elite: i % 2 === 0, sobe: 0, tipo: { sombra: ['slime_s0'] } });
    }
    for (const e of c.horda.vivos) assert.ok(Number.isFinite(e.x + e.y + e.vida), magia);
    for (const q of c.poder.clones ?? []) assert.ok(Number.isFinite((q.ex ?? 0) + (q.ey ?? 0)), magia);
  }
});

test('Luz: a Alvorada não pula ninguém dentro do arco, nem longe nem nas pontas', () => {
  for (const raio of [60, 140, 200, 240]) {
    for (let g = -44; g <= 44; g += 2) {
      const a = (g / 180) * Math.PI;
      const c = luta('luz', 'alvorada', [[Math.cos(a) * raio, Math.sin(a) * raio, { raio: 8 }]]);
      c.poder.feixe = { angulo: -Math.PI / 4, inicio: -Math.PI / 4, varre: Math.PI / 2, t: 0, pulsos: 0 };
      assert.ok(c.correr(0.95).feridas.length >= 1, `${raio} px, ${g} graus`);
    }
  }
  // Um chefe encostado é ferido em todos os pulsos, de qualquer lado.
  for (const [x, y] of [[-34, 0], [0, 34], [0, -34], [34, 0]]) {
    const c = luta('luz', 'alvorada', [[x, y, { raio: 27, chefe: true }]]);
    c.poder.feixe = { angulo: -Math.PI / 4, inicio: -Math.PI / 4, varre: Math.PI / 2, t: 0, pulsos: 0 };
    assert.ok(c.correr(0.95).feridas.length >= CAMINHOS.luz.alvorada.pulsos, `chefe em ${x}, ${y}: ${c.feridas.length}`);
  }
  const atras = luta('luz', 'alvorada', [[-60, 0], [0, 90, { raio: 4 }]]);
  atras.poder.feixe = { angulo: -Math.PI / 4, inicio: -Math.PI / 4, varre: Math.PI / 2, t: 0, pulsos: 0 };
  assert.equal(atras.correr(0.95).feridas.length, 0, 'quem está fora do arco não é ferido');
});

test('Água: a Nascente espera alguém ao alcance, e a Ressaca não joga a horda do outro lado', () => {
  assert.equal(luta('agua', 'nascente', [[145, 0]]).correr(6).poder.ondas.filter((o) => o.viva).length, 0);
  assert.equal(luta('agua', 'nascente', [[145, 0]]).correr(6).feridas.length, 0);
  assert.ok(luta('agua', 'nascente', [[80, 0]]).correr(3).feridas.length);
  // Um chefe grande para longe, mas o corpo dele está ao alcance.
  for (const d of [105, 120]) assert.ok(luta('agua', 'nascente', [[d, 0, { raio: 25, chefe: true }]]).correr(6).feridas.length, `chefe a ${d} px`);
  const r = luta('agua', 'ressaca', Array.from({ length: 10 }, (_, i) => [40 + i * 10, 0])).correr(2.2);
  assert.ok(r.horda.vivos.every((e) => e.x > 15), r.horda.vivos.map((e) => Math.round(e.x)).join());
});

test('Terra: no Bastião completo, a rocha quebrada leva o tempo da carta para voltar', () => {
  const b = luta('terra', 'bastiao', [[300, 0]]).correr(30);
  b.poder.amortecer(5);
  assert.equal(b.poder.inteiros, 4);
  assert.equal(b.correr(2.5).poder.inteiros, 4);
  assert.equal(b.correr(0.7).poder.inteiros, 5);
});

test('Sombra: quem já estava em campo vira Campeão por inteiro, e o capitão não flutua', () => {
  const c = luta('sombra', null, []).correr(0.1);
  c.poder.aoAbater({ x: 10, y: 0, elite: true, sobe: 13.5, tipo: { sombra: ['slime_s0'], sobe: 9 } });
  const [s] = c.poder.soldados.filter((q) => q.vivo);
  assert.equal(s.sobe, 9, 'a altura é a do bicho comum: a escala entra só no desenho');
  c.estado.caminhos.sombra = 'campeao';
  c.correr(0.1);
  assert.equal(s.provoca, 120);
  c.estado.caminhos.sombra = 'multidao';
  c.correr(0.1);
  assert.equal(s.provoca, undefined);
});

test('a magia que volta mostra, na carta do nível 3, os números do caminho que acorda', () => {
  const e = criarEstado();
  Object.assign(e, { poderes: { raio: 2, tempo: 2 }, caminhos: { raio: 'descarga', tempo: 'meiaNoite' } });
  const de = (id) => Object.fromEntries(mudancasDaCarta({ tipo: 'poder', id, nivel: 3 }, e).map((m) => [m.nome, [m.depois, m.pior]]));
  assert.deepEqual([de('raio').Alvos, de('raio').Dano], [['4', true], ['35', false]]);
  assert.deepEqual(de('tempo').Volta, ['6,4 s', true]);
  // Os números terminam antes do pé da carta, onde fica o aviso "Volta como".
  for (const { magia, id } of todos) {
    Object.assign(e, { poderes: { [magia]: 2 }, caminhos: { [magia]: id } });
    assert.ok(emLinhas(mudancasDaCarta({ tipo: 'poder', id: magia, nivel: 3 }, e), 200).length <= 3, id);
  }
});

test('os números que o caminho não usa não aparecem', () => {
  const dano = (magia, id) => valoresAtuais(magia, 3, CAMINHOS[magia][id]).match(/Dano ([^ ]+?),? /)[1];
  assert.equal(dano('gelo', 'fio'), '15');
  assert.equal(dano('terra', 'avalanche').split('/').length, 2);
  assert.equal(dano('terra', 'bastiao').split('/').length, 2);
  assert.match(valoresAtuais('sombra', 3, CAMINHOS.sombra.campeao), /Dura 22 s/);
});

test('o texto da magia com caminho cabe na Pausa e na sala de testes', () => {
  for (const { magia, id, c } of todos) {
    for (let n = 3; n <= 5; n++) assert.ok(quebrar(`${c.texto} ${valoresAtuais(magia, n, c)}`, 598).length <= 2, `${id} ${n}`);
  }
});

test('nenhum ícone de caminho toma o lugar de outro', async () => {
  const { PINTORES_DE_CAMINHOS } = await import('../src/arte/iconesDeCaminhos.js');
  const { RELIQUIAS } = await import('../src/dados/reliquias.js');
  const deCaminho = new Set(Object.keys(PINTORES_DE_CAMINHOS));
  assert.deepEqual([...deCaminho].sort(), todos.map((t) => t.c.icone).sort());
  for (const r of Object.values(RELIQUIAS)) assert.ok(!deCaminho.has(r.icone), r.nome);
});
