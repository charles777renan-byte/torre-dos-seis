import test from 'node:test';
import assert from 'node:assert/strict';
import { DISPARADA, GELO, PLACA } from '../src/dados/gelo.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { ESQUIVA } from '../src/dados/movimento.js';
import { ILHAS, mascaraDoGelo, passoNoFirme, passoNoGelo, topoNoGelo } from '../src/sistemas/gelo.js';
import { Chao, conterEmpurrao } from '../src/sistemas/chao.js';
import { Jogador } from '../src/entidades/Jogador.js';
import { Santuarios } from '../src/entidades/Santuarios.js';
import { Degelo } from '../src/eventos/Degelo.js';
import { Nevasca } from '../src/eventos/Nevasca.js';
import { criarEstado } from '../src/sistemas/estado.js';

const DT = 1 / 120;
const perto = (a, b, folga, nome = '') => assert.ok(Math.abs(a - b) <= folga, `${nome} ${a} longe de ${b}`);

// --- O passo no gelo

/** Corre no gelo a partir de (s0, 0) até "acaba" e diz onde foi parar. */
function correr(s0, dx, dy, acaba, v = 90) {
  const c = { x: 0, y: 0, vx: s0, vy: 0, t: 0 };
  while (c.t < 5 && !acaba(c)) { passoNoGelo(c, dx, dy, v, DT); c.x += c.vx * DT; c.y += c.vy * DT; c.t += DT; }
  return c;
}
const parou = (c) => Math.hypot(c.vx, c.vy) < 1;
const depois = (t) => (c) => c.t >= t - 1e-6;

test('as medidas do gelo são as do desenho', () => {
  for (const [s, solto, crava, tempo, recuo] of [[90, 26, 3, 0.08, 56], [126, 52, 7, 0.13, 46]]) {
    perto(correr(s, 0, 0, parou).x, solto, 2, 'soltar tudo');
    const c = correr(s, -1, 0, (q) => q.vx <= 0);
    perto(c.x, crava, 2, 'cravar');
    perto(c.t, tempo, 0.035, 'tempo de cravar'); // conta também o instante em que o corpo já obedece ao outro lado
    perto(-correr(s, -1, 0, depois(0.7)).x, recuo, 4, 'inverter');
    perto(correr(s, 0, 1, depois(0.7)).y, 66, 2, 'virar 90 graus');
  }
});

test('no gelo o topo é 1,4 vez o passo, nunca acima de 210 nem abaixo do passo', () => {
  perto(topoNoGelo(90), 126, 1e-9);
  assert.equal(topoNoGelo(170), 210);
  assert.equal(topoNoGelo(230), 230);
  perto(correr(0, 1, 0, depois(3)).vx, 126, 0.01);
  const travado = { vx: 126, vy: 0 };
  passoNoGelo(travado, 1, 0, 90, DT, true);
  assert.equal(travado.vx, 90, 'depois da terceira faísca, só o passo comum');
});

test('no chão firme quem nunca patinou anda como sempre, e o embalo some em 0,35 s', () => {
  const c = { vx: 0, vy: 0, sobra: 0, perde: 0 };
  passoNoFirme(c, 0.6, -0.8, 90, DT);
  assert.deepEqual([c.vx, c.vy], [54, -72]);
  const g = { vx: 126, vy: 0 };
  passoNoGelo(g, 1, 0, 90, DT);
  perto(g.sobra, 36, 1e-9);
  let t = 0;
  while (g.sobra > 0) { passoNoFirme(g, 0, 1, 90, DT); t += DT; assert.equal(g.vx, 0, 'a direção obedece na hora'); }
  perto(t, GELO.sobra, 0.02);
  const p = { vx: 126, vy: 0, sobra: 36, perde: 0 };
  passoNoFirme(p, 0, 0, 90, DT);
  assert.deepEqual([p.vx, p.vy, p.sobra], [0, 0, 0], 'sem direção, para');
});

// --- Uma cena de mentira

const imagem = () => new Proxy({ visible: true }, { get: (o, k) => (k === 'then' ? undefined : k in o ? o[k] : k === 'setVisible' ? (v) => { o.visible = v; return p2(o); } : () => p2(o)) });
const p2 = (o) => new Proxy(o, { get: (q, k) => (k === 'then' ? undefined : k in q ? q[k] : k === 'setVisible' ? (v) => { q.visible = v; return p2(q); } : () => p2(q)) });
const textura = { getContext: () => ({ createImageData: (l, a) => ({ data: new Uint8ClampedArray(l * a * 4) }), putImageData() {} }), refresh() {} };

const pintadas = new Set();

function cena() {
  const nada = () => {};
  const c = {
    quadro: (pose) => `asahi_${pose}`, estado: criarEstado(), atributos: { vidaMax: 100, esquiva: 3, velocidade: 90 }, atuais: { velocidade: 90, efeitos: 1 },
    add: { image: imagem, graphics: imagem, tileSprite: imagem, rectangle: imagem }, textures: { exists: (k) => pintadas.has(k), createCanvas: (k) => { pintadas.add(k); return textura; } },
    events: { emit: nada }, desacelerar: nada, recalcular: nada, mundo: { avisar: nada, evento: null, andar: { id: 'gruta' } }, poderes: {},
    efeitos: { imagem: nada, anim: nada, tremer: nada, fagulhas: nada, luz: { explode: nada }, pedacos: { explode: nada } },
    reliquias: { aoEsquivar: nada }, feridos: [],
    danificar(e, dano, fonte, ox, oy, empurrao, repetido) {
      this.feridos.push({ e, dano, fonte, repetido });
      e.vida -= dano;
      if (e.vida <= 0) e.vivo = false;
      if (empurrao) { const d = Math.hypot(e.x - ox, e.y - oy) || 1; e.kx = ((e.x - ox) / d) * empurrao; e.ky = ((e.y - oy) / d) * empurrao; }
    },
    horda: { vivos: [], presos: [], noCirculo(x, y, r, fn) { for (const e of this.vivos) if (e.vivo && Math.hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); }, molhar(e) { e.molhado = 1; }, deslocar(e, dx, dy) { e.x += dx * (1 - e.firmeza); e.y += dy * (1 - e.firmeza); }, prender(e, ...r) { this.presos.push([e, ...r]); } },
  };
  c.jogador = new Jogador(c);
  c.chao = new Chao(c);
  return c;
}
const GRUTA = { id: 'gruta', numero: 5, gelo: 'trilhos' };
const LAGO = { id: 'lago', numero: 6, gelo: 'ilhas' };
let serie = 0;
const inimigo = (extra = {}) => ({ vivo: true, elite: false, vida: 100, vidaMax: 100, firmeza: 0, raio: 8, x: 0, y: 0, kx: 0, ky: 0, serie: ++serie, tipo: {}, ...extra });
const tudoGelo = (c) => { c.chao.em = () => 'gelo'; return c; };
const andar = (c, t) => { for (let i = 0; i < Math.round(t / DT); i++) { c.estado.tempo += DT; c.jogador.avancar(DT, c.atuais); } };

// --- O mapa

test('o gelo cobre 23% da Gruta, e as ilhas, 13% do Lago', () => {
  const parte = (m) => m.reduce((a, b) => a + b, 0) / m.length;
  perto(parte(mascaraDoGelo('trilhos')), 0.23, 0.01);
  perto(1 - parte(mascaraDoGelo('ilhas')), 0.13, 0.01);
  assert.equal(mascaraDoGelo(null), null);
  assert.equal(mascaraDoGelo('trilhos'), mascaraDoGelo('trilhos'), 'feita uma vez só');
  assert.equal(ILHAS.length, 16);
});

test('você entra na Gruta em chão firme, com um trilho à direita, e no Lago em cima de uma ilha', () => {
  for (const [x, y] of [[0, 0], [-5317.4, 2210.9]]) {
    const c = cena();
    Object.assign(c.jogador, { x, y });
    c.chao.entrarNoAndar(GRUTA);
    for (let a = 0; a < 32; a++) for (let d = 0; d <= 60; d += 4) assert.equal(c.chao.em(x + Math.cos(a / 5.09) * d, y + Math.sin(a / 5.09) * d), 'firme');
    let d = 0;
    while (c.chao.em(x + d, y) === 'firme') d++;
    perto(d, 92, 1);
    c.chao.entrarNoAndar(LAGO);
    const i = c.chao.ilhaEm(x, y);
    perto(Math.hypot(i.x - x, i.y - y), 0, 1e-6);
    assert.equal(c.chao.em(x, y), 'firme');
  }
});

test('o mapa se repete a cada 1024 px, e a ilha vem na cópia mais perto', () => {
  const c = cena();
  c.chao.entrarNoAndar(GRUTA);
  for (let i = 0; i < 300; i++) { const x = Math.random() * 1000; const y = Math.random() * 1000; assert.equal(c.chao.em(x, y), c.chao.em(x - 2048, y + 1024)); }
  c.chao.entrarNoAndar(LAGO);
  for (let i = 0; i < 200; i++) {
    const x = (Math.random() - 0.5) * 9000;
    const y = (Math.random() - 0.5) * 9000;
    const p = c.chao.ilhaPerto(x, y);
    assert.ok(Math.hypot(p.x - x, p.y - y) < 260);
    assert.equal(c.chao.em(p.x, p.y), 'firme');
    assert.equal(c.chao.ilhaPerto(x, y, 0), null);
  }
});

test('ilha quebrada vira gelo até o fim do andar', () => {
  const c = cena();
  c.chao.entrarNoAndar(LAGO);
  const i = c.chao.ilhaEm(0, 0);
  c.chao.quebrarIlha(i);
  assert.equal(c.chao.em(0, 0), 'gelo');
  assert.equal(c.chao.ilhaEm(0, 0), null);
  assert.notEqual(c.chao.ilhaPerto(0, 0).indice, i.indice);
  c.chao.entrarNoAndar(LAGO);
  assert.equal(c.chao.em(0, 0), 'firme');
});

test('o veio de cristais fica no gelo, com o passo pedido', () => {
  const c = cena();
  c.chao.entrarNoAndar(GRUTA);
  const linha = c.chao.linhaDeGelo(0, 0, 8, 26);
  assert.equal(linha.length, 8);
  linha.forEach((p, i) => { assert.equal(c.chao.em(p.x, p.y), 'gelo'); if (i) perto(Math.hypot(p.x - linha[i - 1].x, p.y - linha[i - 1].y), 26, 0.01); });
  assert.equal(new Set(linha.map((p) => `${Math.round(p.x / 8)},${Math.round(p.y / 8)}`)).size, 8, 'não volta sobre si');
  c.chao.entrarNoAndar({ id: 'masmorra', numero: 1 });
  assert.deepEqual(c.chao.linhaDeGelo(0, 0, 8, 26), []);
  assert.equal(c.chao.geloPerto(0, 0, 200), null);
});

// --- Placas e pistas

test('placas: até 24, perto de você, só na neve, e somem em 6 s', () => {
  const c = cena();
  c.chao.entrarNoAndar({ id: 'masmorra', numero: 1 });
  const vivas = () => c.chao.placas.filter((p) => p.ate > c.estado.tempo).length;
  c.chao.porPlaca(PLACA.alcance + 5, 0);
  assert.equal(vivas(), 0, 'longe não conta');
  for (let i = 0; i < 60; i++) c.chao.porPlaca((i % 8) * 40 - 140, Math.floor(i / 8) * 40 - 140);
  assert.equal(vivas(), PLACA.maximo);
  assert.equal(c.chao.em(-140, -140), 'gelo');
  c.estado.tempo = 4;
  c.chao.porPlaca(-130, -140);
  assert.equal(vivas(), PLACA.maximo, 'perto de outra só renova');
  c.estado.tempo = PLACA.dura + 0.1;
  assert.equal(vivas(), 1);
  assert.equal(c.chao.em(-140, -140), 'gelo');
  assert.equal(c.chao.em(-60, -140), 'firme');
  c.chao.entrarNoAndar(LAGO);
  c.chao.porPlaca(0, 0);
  assert.equal(vivas(), 0, 'ilha não congela');
  c.chao.entrarNoAndar(GRUTA);
  c.chao.porPlaca(110, 0);
  assert.equal(vivas(), 0, 'no trilho já há gelo');
});

test('pistas: no máximo duas, com a largura e o tempo pedidos', () => {
  const c = cena();
  for (let i = 0; i < 3; i++) { c.chao.porPista(0, i * 100, 160, i * 100, 36, 3); c.estado.tempo += 0.1; }
  assert.deepEqual([0, 100, 200].map((y) => c.chao.em(80, y)), ['firme', 'gelo', 'gelo']);
  assert.equal(c.chao.em(80, 217), 'gelo');
  assert.equal(c.chao.em(80, 220), 'firme');
  c.estado.tempo = 4;
  assert.equal(c.chao.em(80, 200), 'firme');
});

// --- Degelo

test('a água do Degelo nunca nasce sob você e se repete a cada 150 px', () => {
  for (let k = 0; k < 200; k++) {
    const c = cena();
    const x = Math.random() * 5000 - 2500;
    const y = Math.random() * 5000 - 2500;
    const a = (Math.random() * 2 - 1) * EVENTOS.degelo.inclinacao;
    c.chao.rachar(x, y, a);
    assert.equal(c.chao.em(x, y), 'firme', 'rachadura ainda é chão');
    c.chao.inundar();
    for (let d = -39; d <= 39; d += 6) assert.equal(c.chao.em(x - Math.sin(a) * d, y + Math.cos(a) * d), 'firme');
    const em = (d) => c.chao.em(x - Math.sin(a) * d, y + Math.cos(a) * d);
    const lado = (d) => c.chao.correnteza(x - Math.sin(a) * d, y + Math.cos(a) * d);
    for (const d of [41, 75, 109]) for (const n of [-2, -1, 0, 1, 2]) { assert.equal(em(d + n * 150), 'agua'); assert.equal(lado(d + n * 150), n & 1 ? -1 : 1, 'vizinhas correm ao contrário'); }
    assert.equal(em(111), 'firme');
  }
});

test('ordem do chão: ilha, água, gelo posto, mapa', () => {
  const c = cena();
  c.chao.entrarNoAndar(LAGO);
  c.chao.rachar(0, 75, 0);
  c.chao.inundar(); // uma faixa passaria pelo meio da ilha
  assert.equal(c.chao.em(0, 0), 'firme', 'a ilha fica seca');
  c.chao.quebrarIlha(c.chao.ilhaEm(0, 0));
  assert.equal(c.chao.em(0, 0), 'agua');
  c.chao.acalmar();
  assert.equal(c.chao.em(0, 0), 'agua', 'parada, ainda é água');
  c.chao.congelar();
  assert.equal(c.chao.em(0, 0), 'gelo');
  const d = cena();
  d.chao.porPista(-50, 75, 50, 75, 36, 9);
  assert.equal(d.chao.em(0, 75), 'gelo');
  d.chao.rachar(0, 0, 0);
  d.chao.inundar();
  assert.equal(d.chao.em(0, 75), 'agua', 'a água cobre a pista');
});

test('quatro ondas: leva, molha, congela, e o último corredor fica no chão', () => {
  const c = cena();
  const e = inimigo({ y: 75 });
  const voa = inimigo({ y: 75, tipo: { voa: true } });
  const chefe = inimigo({ y: 75, tipo: { chefe: true } });
  c.horda.vivos.push(e, voa, chefe);
  const d = new Degelo(c, EVENTOS.degelo);
  const passar = (t) => { for (let i = 0; i < Math.round(t * 60); i++) { c.estado.tempo += 1 / 60; d.avancar(1 / 60); c.jogador.avancar(1 / 60, c.atuais); } };
  passar(3);
  assert.equal(c.chao.temAgua, false, 'no aviso ainda não há água');
  d.ativar();
  passar(1.4);
  assert.equal(c.chao.temAgua, false);
  passar(0.2);
  assert.ok(c.chao.temAgua);
  const { ux, uy, x, y } = c.chao.faixas.find((f) => f.fase === 'agua');
  const por = (q, dist) => { q.x = x - uy * dist; q.y = y + ux * dist; };
  for (const q of [e, voa, chefe, c.jogador]) por(q, 75);
  c.jogador.y -= 6;
  const de = [voa.x, voa.y, chefe.x];
  const antes = { x: c.jogador.x, y: c.jogador.y, ex: e.x, ey: e.y };
  passar(1);
  perto((c.jogador.x - antes.x) * ux + (c.jogador.y - antes.y) * uy, 50, 1.5, 'você vai a 50 px/s');
  perto((e.x - antes.ex) * ux + (e.y - antes.ey) * uy, 80, 2, 'a horda, a 80');
  assert.equal(e.molhado, 1);
  assert.deepEqual([voa.x, voa.y, chefe.x], de, 'quem voa e os chefes não são levados');
  passar(10.5);
  assert.equal(c.horda.presos.length, 1);
  assert.deepEqual(c.horda.presos[0].slice(1), [1.6, 12, 'degelo']);
  assert.ok(c.chao.corredores, 'virou corredor');
  assert.ok(c.jogador.vx, 'você sai deslizando');
  passar(2.5);
  assert.ok(c.chao.corredores && !c.chao.temAgua, 'na rachadura seguinte o corredor continua');
  passar(1);
  assert.equal(c.chao.corredores, null, 'a água nova leva o corredor velho');
  passar(43);
  d.terminar();
  d.destruir();
  assert.ok(c.chao.corredores, 'o da quarta onda fica');
  c.chao.entrarNoAndar(GRUTA);
  assert.equal(c.chao.corredores, null);
});

test('evento interrompido no meio não deixa água para trás', () => {
  const c = cena();
  const d = new Degelo(c, EVENTOS.degelo);
  d.ativar();
  for (let i = 0; i < 300; i++) d.avancar(1 / 60);
  assert.ok(c.chao.temAgua);
  d.destruir();
  assert.equal(c.chao.temAgua, false);
});

test('as placas da Nevasca seguem a mesma regra de gelo, e cada uma cabe na sua célula', () => {
  const c = cena();
  const n = new Nevasca(c, EVENTOS.nevasca);
  c.mundo.evento = n;
  let gelo = 0;
  for (let i = -20; i < 20; i++) {
    for (let j = -20; j < 20; j++) {
      const p = n.placa(i, j);
      if (!p) continue;
      assert.ok(p.x - 44 >= i * 210 && p.x + 44 <= (i + 1) * 210 && p.y - 32 >= j * 210 && p.y + 32 <= (j + 1) * 210);
      assert.equal(c.chao.em(p.x, p.y), 'firme', 'antes de começar, não escorrega');
      n.ativo = true;
      assert.equal(c.chao.em(p.x, p.y), 'gelo');
      n.ativo = false;
      gelo++;
    }
  }
  assert.ok(gelo > 800);
});

test('no Lago, os santuários nascem no meio de ilhas diferentes', () => {
  const c = cena();
  c.chao.entrarNoAndar(LAGO);
  c.dicas = null;
  for (let i = 0; i < 40; i++) {
    const s = new Santuarios(c);
    const a = s.criar('bau');
    const b = s.criar('fonte');
    for (const q of [a, b]) { const ilha = c.chao.ilhaEm(q.x, q.y); perto(Math.hypot(ilha.x - q.x, ilha.y - q.y), 0, 1e-6); }
    assert.ok(Math.hypot(a.x - b.x, a.y - b.y) > 60);
  }
  assert.deepEqual([new Santuarios(c).criar('bau', { x: 7, y: 9 })].map((s) => [s.x, s.y]), [[7, 9]], 'com ponto pedido, vale o ponto');
});

// --- Você no gelo

test('a esquiva que termina no gelo sai no topo; na neve, nada muda', () => {
  const c = tudoGelo(cena());
  c.jogador.dir.x = 1;
  andar(c, 0.05);
  c.jogador.esquivar();
  andar(c, ESQUIVA.duracao);
  perto(c.jogador.vx, 126, 1);
  const f = cena();
  f.jogador.dir.x = 1;
  f.jogador.esquivar();
  andar(f, ESQUIVA.duracao + DT);
  assert.equal(f.jogador.vx, 90);
  c.jogador.lancar(0, 1, false);
  assert.deepEqual([c.jogador.vx, c.jogador.vy], [0, 90], 'o Salto Espelhado sai no passo comum');
  assert.ok(!c.jogador.passaPorCima);
  c.especial = { correndo: true };
  assert.ok(c.jogador.passaPorCima);
});

test('empurrões de fora se somam até 50 px/s e valem um quadro', () => {
  assert.equal(conterEmpurrao(0, 0), 1);
  const c = cena();
  c.jogador.arrastar(40, 0);
  c.jogador.arrastar(34, 0);
  c.jogador.avancar(0.1, c.atuais);
  perto(c.jogador.x, 5, 1e-9);
  assert.equal(c.jogador.andado, 0, 'ser levado não conta como andar');
  c.jogador.avancar(0.1, c.atuais);
  perto(c.jogador.x, 5, 1e-9);
});

test('onde(t) prevê o deslize e o fim da esquiva', () => {
  const c = tudoGelo(cena());
  c.jogador.vx = 100;
  assert.deepEqual({ ...c.jogador.onde(0.5) }, { x: 50, y: 0 });
  assert.equal(c.jogador.onde(1), c.jogador.onde(2), 'o mesmo objeto');
  c.jogador.vx = 0;
  c.jogador.dir.x = 1;
  c.jogador.esquivar();
  perto(c.jogador.onde(ESQUIVA.duracao).x, ESQUIVA.distancia, 0.01);
});

// --- Disparada

function aceso() {
  const c = tudoGelo(cena());
  c.jogador.dir.x = 1;
  let t = 0;
  while (!c.jogador.disparada.acesa && t < 2) { andar(c, DT); t += DT; }
  return { c, t };
}

test('a Disparada acende em 0,7 s, com três faíscas, e apaga na neve ou devagar', () => {
  const { c, t } = aceso();
  perto(t, 0.7, 0.08);
  assert.equal(c.jogador.disparada.faiscas, 3);
  c.jogador.dir.x = 0;
  andar(c, 0.3);
  assert.equal(c.jogador.disparada.acesa, false, 'abaixo de 1,15 do passo');
  const b = aceso().c;
  b.chao.em = () => 'firme';
  andar(b, 0.4);
  assert.equal(b.jogador.disparada.acesa, true, 'atravessar um pedaço de neve não apaga');
  andar(b, 0.3);
  assert.equal(b.jogador.disparada.acesa, false);
});

test('cada atropelo derruba um comum, gasta uma faísca, e a terceira trava por 0,4 s', () => {
  const { c } = aceso();
  const j = c.jogador;
  for (let i = 0; i < 3; i++) {
    const e = inimigo({ x: j.x + 8, y: j.y });
    const { vida } = e;
    assert.equal(j.atropelar(e), true);
    assert.equal(e.vida, vida - e.vidaMax * DISPARADA.dano);
    assert.ok(e.kx > 300);
    if (i < 2 && e.vivo) assert.equal(j.atropelar(e), true, 'o mesmo inimigo, no quadro seguinte, não fere');
    assert.equal(j.disparada.faiscas, 2 - i);
  }
  assert.deepEqual([...new Set(c.feridos.map((f) => `${f.fonte} ${f.repetido}`))], ['disparada true']);
  assert.equal(c.feridos.length, 3);
  assert.equal(j.disparada.acesa, false);
  perto(Math.hypot(j.vx, j.vy), 90, 0.01);
  assert.ok(j.invulneravel >= DISPARADA.protege);
  andar(c, DISPARADA.trava - 0.05);
  perto(Math.hypot(j.vx, j.vy), 90, 0.01);
  assert.equal(j.atropelar(inimigo()), false, 'apagada, encostar fere');
  andar(c, 1);
  assert.ok(j.disparada.acesa, 'depois volta a acender');
});

test('elites, chefes e o mundo parado não são atropelados, e a esquiva não gasta faísca', () => {
  const { c } = aceso();
  const j = c.jogador;
  assert.equal(j.atropelar(inimigo({ elite: true })), false);
  assert.equal(j.atropelar(inimigo({ tipo: { chefe: true } })), false);
  c.especial = { mundoParado: true };
  assert.equal(j.atropelar(inimigo()), false);
  c.especial = null;
  j.esquivar();
  assert.equal(j.atropelar(inimigo()), false);
  assert.equal(j.disparada.faiscas, 3);
});

test('o atropelo abre a horda em volta: todos os comuns levam, nunca os elites', () => {
  const { c } = aceso();
  const j = c.jogador;
  const e = inimigo({ x: j.x + 8, y: j.y });
  const fila = [1, 2, 3, 4].map((i) => inimigo({ x: j.x + 8 + i * 5, y: j.y }));
  const elite = inimigo({ x: j.x + 10, y: j.y, elite: true });
  c.horda.vivos.push(elite, e, ...fila);
  j.atropelar(e);
  assert.equal(fila.filter((o) => o.vida <= 100 - 100 * DISPARADA.onda).length, 4);
  assert.equal(elite.vida, 100);
});

// --- Teto por golpe

test('do andar 5 em diante nenhum golpe tira mais de 45% (chefe) ou 25% (os outros)', () => {
  const golpe = (andarDaVez, dano, causa) => {
    const c = cena();
    c.reliquias = { aoEsquivar() {} };
    c.estado.andar = andarDaVez;
    c.estado.vida = 100;
    c.jogador.ferir(dano, causa);
    return Math.round(100 - c.estado.vida);
  };
  assert.equal(golpe(4, 80, null), 80);
  assert.equal(golpe(5, 80, null), 25);
  assert.equal(golpe(5, 80, { nome: 'x', chefe: true }), 45);
  assert.equal(golpe(6, 12, null), 12);
});

test('o Anteparo segura o golpe inteiro, uma vez', () => {
  const c = cena();
  c.estado.vida = 100;
  let tem = true;
  c.herancas = { gastarAnteparo: () => { const q = tem; tem = false; return q; } };
  assert.equal(c.jogador.ferir(30, null), false);
  assert.equal(c.estado.vida, 100);
  c.jogador.invulneravel = 0;
  assert.equal(c.jogador.ferir(30, null), true);
});

test('a máscara que o operário entrega é a que vale, sem ser refeita; a dos fossos se repete a cada duas vagas', async () => {
  const { COLUNAS, receberMascara } = await import('../src/sistemas/gelo.js');
  const m = mascaraDoGelo('fossos');
  receberMascara('fossos', new Uint8Array(COLUNAS * COLUNAS));
  assert.equal(mascaraDoGelo('fossos'), m, 'quem já está em uso não troca');
  perto(m.reduce((s, v) => s + v, 0) / m.length, 0.32, 0.01);
  const meio = COLUNAS / 2;
  for (let j = 0; j < meio; j += 3) for (let i = 0; i < meio; i += 3) for (const k of [meio, meio * COLUNAS]) assert.equal(m[j * COLUNAS + i], m[j * COLUNAS + i + k]);
});
