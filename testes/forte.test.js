import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, as barreiras e os momentos do andar 7 de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { INIMIGOS } = await import('../src/dados/inimigos.js');
const { FORTE } = await import('../src/dados/andares/forte.js');
const { GELO, DISPARADA } = await import('../src/dados/gelo.js');
const { SONS } = await import('../src/dados/sons.js');
const { DICAS } = await import('../src/dados/dicas.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { Barreiras } = await import('../src/entidades/Barreiras.js');
const { Disparada } = await import('../src/entidades/Disparada.js');
const { Momentos } = await import('../src/entidades/Momentos.js');
const { Tempestade } = await import('../src/eventos/Tempestade.js');
const { EVENTOS } = await import('../src/dados/eventos.js');
const { trechosDaMuralha, FAIXAS_DO_FORTE } = await import('../src/entidades/MomentosDoForte.js');
const { pontosDasPisadas } = await import('../src/entidades/Pisadas.js');
const { embalo, haSaida } = await import('../ferramentas/saida.js');

const DT = 1 / 60;
const { broquel: B, avanco: V } = INIMIGOS.escudeiro;
const A = INIMIGOS.arremessador.arremesso;
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation', 'depth'].includes(k) ? 0 : () => imagem), set: () => true });

/** Uma luta sem tela. danificar segue a mesma regra de Jogo: o broquel vem antes da vida. */
function partida({ andar = {} } = {}) {
  const cena = {
    estado: { tempo: 0, noAndar: 0, andar: 7, nivel: 5 }, atuais: { efeitos: 1 }, aliados: [], poderes: {}, golpes: [], dicasVistas: [], tremores: 0,
    add: { image: () => imagem, graphics: () => imagem }, energia: { soltar: nada },
    especial: { ritmoDe: () => 1 }, efeitos: { anim: nada, fagulhas: nada, queda: nada, marcar: nada, pedacos: { explode: nada }, luz: { explode: nada }, tremer() { cena.tremores++; } },
    mundo: { velocidade: 1, evento: null, chefes: [], vencido: false, faixas: [], avisar(t) { this.faixas.push(t); }, andar },
    chao: { em: () => 'gelo', linhaDeGelo: () => [], escurecer: nada },
    dicas: { mostrar: (id) => cena.dicasVistas.push(id) },
  };
  cena.jogador = {
    cena, x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, olhar: 1, esquivando: 0, passo: 90, invulneravel: 0, feridas: [],
    onde(t) { return { x: this.x + this.vx * t, y: this.y + this.vy * t }; },
    ferir(dano, causa, contato) { this.feridas.push({ dano, causa, contato }); return true; },
  };
  cena.perigos = new Perigos(cena);
  cena.barreiras = new Barreiras(cena);
  cena.horda = new Horda(cena);
  cena.surgir = (id, extra = 1, p = { x: 100, y: 0 }, { elite = false, reserva = false } = {}) => (!reserva && !cena.horda.vagas ? null : cena.horda.criar(id, p.x, p.y, extra, 1, elite));
  cena.danificar = (e, dano, fonte, ox, oy, empurrao, repetido = false) => {
    if (!e.vivo) return;
    const passa = e.broquelMax > 0 ? cena.horda.broqueis.receber(e, dano, ox, oy, repetido) : dano;
    cena.golpes.push({ e, dano, passa, fonte, repetido });
    e.vida -= passa;
    if (e.vida <= 0) e.vivo = false;
  };
  cena.momentos = new Momentos(cena);
  cena.momentos.entrarNoAndar(andar);
  cena.passar = (t, cada = nada) => {
    for (let i = 0; i < Math.round(t / DT); i++) {
      cena.estado.tempo += DT;
      cena.estado.noAndar += DT;
      cena.jogador.x += cena.jogador.vx * DT;
      cena.jogador.y += cena.jogador.vy * DT;
      cena.horda.avancar(DT);
      cena.barreiras.avancar(DT);
      cena.perigos.avancar(DT);
      cena.momentos.avancar(DT);
      cada(i);
    }
  };
  cena.vivos = (id) => cena.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS[id]);
  return cena;
}
/** Um Escudeiro parado em (100, 0), com o escudo virado para você. */
const soldado = (c, mais = {}) => Object.assign(c.surgir('escudeiro'), { velocidade: 0, espera: 99 }, mais);
const perto = (a, b, folga = 1e-6) => assert.ok(Math.abs(a - b) <= folga, `${a} não é ${b}`);

// --- O broquel

test('de frente o broquel gasta, e o que sobra passa para a vida', () => {
  const c = partida();
  const e = soldado(c);
  perto(e.broquel, B.vida);
  c.danificar(e, 30, 'fogo', 0, 0, 0);
  perto(e.broquel, 10);
  perto(e.vida, e.vidaMax);
  c.danificar(e, 25, 'fogo', 0, 0, 0);
  perto(e.vida, e.vidaMax - 15);
  assert.deepEqual([e.broquel, e.quebrado, e.modo], [0, true, 3]);
  assert.ok(e.fragilAte > c.estado.tempo && e.fragil === B.fragil);
});

test('cobre 60 graus de cada lado; fora disso, dói 50% mais', () => {
  const c = partida();
  for (const [graus, frente] of [[0, true], [58, true], [-58, true], [62, false], [90, false], [180, false]]) {
    const e = soldado(c);
    const a = e.mira + (graus * Math.PI) / 180;
    c.danificar(e, 10, 'fogo', e.x + Math.cos(a) * 80, e.y + Math.sin(a) * 80, 0);
    perto(e.broquel, frente ? B.vida - 10 : B.vida);
    perto(e.vida, frente ? e.vidaMax : e.vidaMax - 15);
    e.vivo = false;
    c.horda.avancar(DT);
  }
});

test('golpe dentro do corpo e dano repetido passam direto, sem bônus', () => {
  const c = partida();
  const e = soldado(c);
  c.danificar(e, 5, 'fogo', e.x, e.y, 0);
  c.danificar(e, 5, 'fogo', e.x + 13, e.y, 0);
  c.danificar(e, 5, 'gigantes', 0, 0, 0, true);
  perto(e.vida, e.vidaMax - 15);
  perto(e.broquel, B.vida);
});

test('o broquel cresce com a vida, e o do Capitão também; quebrado, não volta nem dá bônus', () => {
  const c = partida();
  const forte = c.surgir('escudeiro', 5);
  perto(forte.broquelMax / forte.vidaMax, B.vida / INIMIGOS.escudeiro.vida);
  const capitao = c.surgir('escudeiro', 1, { x: 100, y: 0 }, { elite: true });
  perto(capitao.broquelMax, B.vida * 6);
  assert.equal(c.horda.quebrarBroquel(capitao), true);
  perto(capitao.espera, B.elite.quebrado);
  perto(capitao.fragil, B.elite.fragil);
  const e = soldado(c);
  assert.equal(c.horda.quebrarBroquel(e), true);
  assert.equal(c.horda.quebrarBroquel(e), false, 'só parte uma vez');
  c.passar(B.quebrado + 0.1);
  assert.equal(e.modo, 0, 'levantou');
  const { vida } = e;
  c.danificar(e, 4, 'fogo', 200, 0, 0);
  perto(e.vida, vida - 4);
  c.passar(6);
  assert.equal(e.modo, 0, 'sem escudo, não avança');
});

test('vira 45 graus por segundo; preso, não vira; com um aliado seu por perto, dá as costas a você', () => {
  const c = partida();
  const e = soldado(c);
  const antes = e.mira;
  c.jogador.x = 100;
  c.jogador.y = 100;
  c.passar(1);
  perto(Math.abs(Math.atan2(Math.sin(e.mira - antes), Math.cos(e.mira - antes))), B.giro, 0.02);
  const { mira } = e;
  c.horda.prender(e, 1);
  c.passar(0.8);
  assert.equal(e.mira, mira);
  const o = soldado(c);
  c.aliados.push({ x: 160, y: 0, vivo: true });
  c.jogador.x = 0;
  c.jogador.y = 0;
  c.passar(5);
  perto(Math.cos(o.mira), 1, 0.05);
});

test('o avanço avisa 0,7 s, para dentro da faixa, e baixa a guarda por 1,2 s', () => {
  const c = partida();
  const e = soldado(c, { espera: 0 });
  c.passar(DT);
  assert.equal(e.modo, 1);
  const [p] = c.perigos.lista;
  assert.ok(p.aviso >= 0.7 && p.dono === e);
  c.jogador.y = 200; // saiu do caminho
  c.passar(V.preparo + V.distancia / V.velocidade + 0.03);
  assert.equal(e.modo, 3);
  perto(e.x, 100 - V.distancia, 3);
  assert.ok(e.x > p.x2, 'nunca passa do fim da faixa');
  assert.deepEqual(c.dicasVistas, ['guarda']);
  assert.ok(DICAS.guarda);
  const { vida } = e;
  c.danificar(e, 5, 'fogo', e.x - 60, e.y, 0);
  perto(e.vida, vida - 5);
  perto(e.broquel, B.vida);
  c.passar(V.baixa);
  assert.equal(e.modo, 0);
  c.danificar(e, 5, 'fogo', e.x + Math.cos(e.mira) * 60, e.y + Math.sin(e.mira) * 60, 0);
  perto(e.broquel, B.vida - 5);
});

test('mesmo com a pressa da Fúria o avanço cabe na faixa', () => {
  const c = partida();
  c.mundo.velocidade = 1.5;
  const e = soldado(c, { espera: 0 });
  c.jogador.y = 1;
  c.passar(2);
  assert.ok(e.x >= 100 - V.distancia - 1);
});

test('no máximo dois avanços ao mesmo tempo, e quem é preso no aviso apaga a faixa', () => {
  const c = partida();
  for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2; Object.assign(c.surgir('escudeiro', 1, { x: Math.cos(a) * 100, y: Math.sin(a) * 100 }), { espera: 0 }); }
  let maior = 0;
  c.passar(12, () => { maior = Math.max(maior, c.vivos('escudeiro').filter((e) => e.modo === 1 || e.modo === 2).length); });
  assert.equal(maior, V.juntos);
  const o = partida();
  const e = soldado(o, { espera: 0 });
  o.passar(0.1);
  assert.equal(o.perigos.lista.length, 1);
  o.horda.prender(e, 1);
  assert.deepEqual([o.perigos.lista.length, e.modo], [0, 0]);
});

test('no máximo 14 Escudeiros e 4 Arremessadores soltos', () => {
  const c = partida();
  for (let i = 0; i < 200; i++) for (const id of ['escudeiro', 'arremessador']) if (c.horda.cabe(id)) c.surgir(id, 1, { x: 300, y: i });
  assert.deepEqual([c.vivos('escudeiro').length, c.vivos('arremessador').length], [14, 4]);
});

// --- A Disparada

function correndo(c) {
  const d = new Disparada(c.jogador);
  Object.assign(d, { acesa: true, faiscas: DISPARADA.faiscas });
  Object.assign(c.jogador, { vx: 90 * GELO.topo, vy: 0, disparada: d });
  return d;
}

test('Disparada de frente parte o broquel com uma faísca e não fere ninguém; de lado, derruba', () => {
  const c = partida();
  const d = correndo(c);
  const e = soldado(c, { x: 14 });
  const vizinho = Object.assign(c.surgir('goblin', 1, { x: 30, y: 0 }), { velocidade: 0 });
  c.horda.avancar(DT);
  assert.equal(d.atropelar(e), true);
  assert.deepEqual([e.quebrado, e.vida, vizinho.vida, d.faiscas], [true, e.vidaMax, vizinho.vidaMax, DISPARADA.faiscas - 1]);
  assert.equal(d.atropelar(e), true, 'no quadro seguinte ele ainda está ali');
  assert.equal(d.faiscas, DISPARADA.faiscas - 1);
  const costas = soldado(c, { x: 14, mira: 0 });
  assert.equal(d.atropelar(costas), true);
  assert.equal(costas.vivo, false);
  assert.equal(d.faiscas, DISPARADA.faiscas - 2);
});

test('Escudeiro congelado pelo sopro também se parte de frente, sem gastar faísca', () => {
  const c = partida();
  const d = correndo(c);
  const e = soldado(c, { x: 12, y: 0, mira: Math.PI });
  c.horda.soprar(e);
  assert.equal(d.atropelar(e), true);
  assert.deepEqual([e.vivo, d.faiscas], [false, DISPARADA.faiscas]);
});

test('o raio da Tempestade derruba o Escudeiro também de frente', () => {
  const c = partida();
  const e = soldado(c);
  c.horda.avancar(DT); // entra na grade
  const chuva = Object.assign(Object.create(Tempestade.prototype), { cena: Object.assign(c, { efeitos: { ...c.efeitos, raio: nada } }), dados: EVENTOS.tempestade, luz: 1 });
  chuva.cair({ x: e.x - 20, y: e.y });
  assert.equal(e.vivo, false);
});

test('congelado pelo sopro se parte sem gastar faísca; congelado por magia gasta', () => {
  const c = partida();
  const d = correndo(c);
  const a = c.surgir('goblin', 1, { x: 12, y: 0 });
  c.horda.soprar(a);
  assert.equal(d.atropelar(a), true);
  assert.deepEqual([a.vivo, d.faiscas], [false, DISPARADA.faiscas]);
  const b = c.surgir('goblin', 1, { x: 12, y: 0 });
  c.horda.prender(b, 2, 5);
  d.atropelar(b);
  assert.equal(d.faiscas, DISPARADA.faiscas - 1);
});

// --- O Arremessador

test('para a 170 px, ergue 0,5 s sem marca e mira onde você estará', () => {
  const c = partida();
  const e = Object.assign(c.surgir('arremessador', 1, { x: 260, y: 0 }), { espera: 0 });
  c.passar(5, () => { if (!c.perigos.lista.length && e.modo === 1) assert.ok(e.x - c.jogador.x <= A.distancia + 41); });
  c.passar(3);
  perto(e.x, A.distancia, 3);
  Object.assign(e, { modo: 0, espera: 0 });
  c.perigos.lista.length = 0;
  c.jogador.vy = 80;
  c.passar(A.ergue - 0.02);
  assert.equal(c.perigos.lista.length, 0);
  c.passar(0.06);
  const [p] = c.perigos.lista;
  assert.ok(p.aviso >= 1 && p.raio === A.raio);
  perto(p.y, c.jogador.y + 80 * A.adianta, 4);
});

test('o bloco cai mesmo sem o dono, tira 40% dos comuns, parte broquéis e poupa elites', () => {
  const c = partida();
  const e = Object.assign(c.surgir('arremessador', 1, { x: 160, y: 0 }), { velocidade: 0, espera: 0 });
  c.passar(A.ergue + 0.05);
  assert.equal(c.perigos.lista.length, 1);
  e.vivo = false;
  const goblin = Object.assign(c.surgir('goblin', 50, { x: 0, y: 0 }), { velocidade: 0 });
  const escudo = soldado(c, { x: 0, y: 5 });
  const elite = Object.assign(c.surgir('orc', 1, { x: 0, y: -5 }, { elite: true }), { velocidade: 0 });
  c.passar(1.1);
  const golpes = c.golpes.filter((g) => g.fonte === 'gigantes');
  assert.deepEqual(new Set(golpes.map((g) => g.e)), new Set([goblin, escudo]));
  assert.ok(golpes.every((g) => g.repetido && Math.abs(g.dano - g.e.vidaMax * A.parte) < 1e-9));
  assert.equal(escudo.quebrado, true);
  assert.equal(elite.vida, elite.vidaMax);
  assert.ok(c.jogador.feridas.some((f) => f.causa === INIMIGOS.arremessador && f.dano === INIMIGOS.arremessador.dano));
});

test('quem cai antes de lançar não deixa marca', () => {
  const c = partida();
  const e = Object.assign(c.surgir('arremessador', 1, { x: 160, y: 0 }), { espera: 0 });
  c.passar(0.3);
  assert.equal(e.modo, 1);
  e.vivo = false;
  c.passar(2);
  assert.equal(c.perigos.lista.length, 0);
});

test('no máximo duas marcas ao mesmo tempo; colado em você, ele recua e não lança', () => {
  const c = partida();
  for (let i = 0; i < 4; i++) Object.assign(c.surgir('arremessador', 1, { x: 100 + i * 12, y: i * 30 }), { espera: 0 });
  let maior = 0;
  c.passar(15, () => { maior = Math.max(maior, c.perigos.lista.length); });
  assert.equal(maior, A.juntos);
  const o = partida();
  const e = Object.assign(o.surgir('arremessador', 1, { x: 45, y: 0 }), { espera: 0 });
  o.passar(0.4);
  assert.equal(o.perigos.lista.length + e.modo, 0);
  assert.ok(e.x > 48);
});

test('o elite lança três em triângulo, sozinho no chão', () => {
  const c = partida();
  for (const elite of [true, false, false]) Object.assign(c.surgir('arremessador', 1, { x: 140, y: elite ? 0 : 60 }, { elite }), { espera: 0, velocidade: 0 });
  let maior = 0;
  let tres = null;
  c.passar(25, () => { const { lista } = c.perigos; maior = Math.max(maior, lista.length); if (lista.length === 3) tres ??= [...lista]; });
  assert.equal(maior, 3);
  for (const p of tres) perto(Math.hypot(p.x, p.y), A.triangulo, 1e-6);
});

test('com o guardião em cena, quem sobrou não lança; os comuns saem', () => {
  const c = partida();
  const elite = Object.assign(c.surgir('arremessador', 1, { x: 150, y: 0 }, { elite: true }), { espera: 0 });
  c.surgir('arremessador', 1, { x: 150, y: 40 });
  c.mundo.chefes.push({});
  c.horda.dispensar(['arremessador']);
  let marcas = 0;
  c.passar(6, () => { marcas += c.perigos.lista.length; });
  assert.deepEqual([marcas, c.vivos('arremessador')], [0, [elite]]);
  assert.equal(FORTE.inimigos.arremessador.luta, false);
});

// --- As três cenas

test('fileira: nove em linha reta por 12 s, com um vão de 109 px, sem virar nem avançar; depois viram comuns', () => {
  for (let v = 0; v < 12; v++) {
    const c = partida({ andar: { momentos: [{ em: 0, tipo: 'fileira', quantos: 9 }] } });
    c.passar(0.1);
    const nove = [...c.vivos('escudeiro')];
    assert.equal(nove.length, 9);
    assert.deepEqual(c.mundo.faixas, [FAIXAS_DO_FORTE.fileira[0]]);
    const ys = nove.map((e) => e.y).sort((a, b) => a - b);
    const vaos = ys.slice(1).map((y, i) => y - ys[i]);
    perto(Math.max(...vaos), 109, 1);
    assert.equal(vaos.filter((d) => d > 37).length, 1);
    const antes = nove.map((e) => ({ x: e.x, y: e.y, mira: e.mira }));
    c.jogador.x = -antes[0].x * 0.2;
    c.jogador.y = 170;
    c.passar(11, () => assert.ok(nove.every((e) => e.modo === 0)));
    nove.forEach((e, i) => { perto(e.y, antes[i].y, 1e-6); assert.equal(e.mira, antes[i].mira); perto(Math.abs(e.x - antes[i].x), 46 * 11, 2); });
    c.passar(1.2);
    assert.ok(nove.every((e) => !e.daCena && !(e.marcha > 0)));
  }
});

test('o som da marcha se repete enquanto a fileira anda, e acaba com ela', () => {
  const c = partida({ andar: { momentos: [{ em: 0, tipo: 'fileira', quantos: 9 }] } });
  const { doForte } = c.momentos;
  const vezes = [];
  const soar = doForte.soarMarcha.bind(doForte);
  doForte.soarMarcha = () => { vezes.push(c.estado.tempo); soar(); };
  c.passar(16);
  assert.equal(vezes.length, 6);
  vezes.slice(1).forEach((t, i) => perto(t - vezes[i], 2.08, 0.05));
  assert.ok(vezes[0] < 0.1);
});

test('quem foge da fileira não a vê reaparecer à frente', () => {
  const c = partida({ andar: { momentos: [{ em: 0, tipo: 'fileira', quantos: 9 }] } });
  c.passar(0.1);
  const nove = [...c.vivos('escudeiro')];
  const lado = Math.sign(nove[0].x);
  c.jogador.vx = -lado * 130;
  c.passar(9, () => { for (const e of nove) if (e.vivo) assert.ok(Math.hypot(e.x - c.jogador.x, e.y - c.jogador.y) > 250); });
  c.passar(4);
  assert.equal(nove.filter((e) => e.vivo).length, 0, 'ficaram para trás, e saíram');
});

test('com a tela cheia, a cena abre vaga longe dos olhos e entra inteira', () => {
  const c = partida({ andar: { momentos: [{ em: 0, tipo: 'fileira', quantos: 9 }] } });
  while (c.horda.vagas) c.surgir('goblin', 1, { x: 400, y: 0 });
  c.passar(1);
  assert.equal(c.vivos('escudeiro').length, 9);
});

test('passos do Rei: sete marcas por passagem, a do meio em você, e três buracos', () => {
  const c = partida({ andar: { momentos: [{ em: 0, tipo: 'passos', vezes: 2, intervalo: 6 }] } });
  const goblin = Object.assign(c.surgir('goblin', 100, { x: 0, y: 0 }), { velocidade: 0 });
  const escudo = soldado(c, { x: 6, y: 0 });
  const vistas = new Set();
  let abertas = 0;
  c.passar(14, () => { for (const p of c.perigos.lista) vistas.add(p); abertas = Math.max(abertas, c.barreiras.crateras); });
  const marcas = [...vistas];
  assert.equal(marcas.length, 14);
  assert.ok(marcas.every((p) => p.aviso === 1.1 && p.raio === 34 && p.causa.nome === 'Passos do Rei'));
  perto(Math.hypot(marcas[3].x, marcas[3].y), 0);
  assert.ok(Math.hypot(marcas[10].x, marcas[10].y) <= 27.1, 'a borda do buraco empurrou você, e a segunda passagem mira onde você ficou');
  assert.ok(c.golpes.some((g) => g.e === goblin && Math.abs(g.dano - goblin.vidaMax * 0.6) < 1e-6));
  assert.equal(escudo.quebrado, true);
  assert.ok(abertas >= 3 && abertas <= 6, String(abertas));
  c.passar(14);
  assert.equal(c.barreiras.crateras, 0);
});

const comMuralha = () => { const c = partida({ andar: { momentos: [{ em: 0, tipo: 'muralha', quantos: 4, dura: 16 }] } }); c.passar(DT); return c; };

test('a muralha sobe do lado para onde você olha, com dois portões de 68 px, e desce no fim', () => {
  for (const olhar of [1, -1]) {
    const c = partida({ andar: { momentos: [{ em: 0, tipo: 'muralha', quantos: 4, dura: 16 }] } });
    c.jogador.olhar = olhar;
    c.passar(0.9);
    assert.ok(c.barreiras.cabe(130 * olhar, 0), 'ainda subindo: ninguém fica preso nela');
    c.passar(0.8);
    let livre = 0;
    for (let y = -280; y <= 280; y++) if (c.barreiras.cabe(130 * olhar, y)) livre++;
    perto(livre, 2 * 68, 4);
    assert.ok(c.barreiras.cabe(130 * olhar, -130) && c.barreiras.cabe(130 * olhar, 130));
    assert.equal(c.jogador.feridas.length, 0);
    c.passar(16.5);
    assert.ok(c.barreiras.cabe(130 * olhar, 0));
    assert.equal(c.momentos.doForte.fase, '');
    assert.equal(c.vivos('arremessador').length, 4);
    assert.ok(c.vivos('arremessador').every((e) => !e.daCena));
  }
});

test('quem salta da muralha só fere depois de pousar', () => {
  const c = comMuralha();
  c.passar(1);
  const e = c.vivos('arremessador').at(-1);
  assert.ok(e.altura > 100);
  c.passar(3, () => {
    Object.assign(c.jogador, { x: e.x, y: e.y });
    if (e.altura > 0) assert.equal(c.jogador.feridas.length, 0, `ferido com ele a ${e.altura} px do chão`);
  });
  assert.ok(e.altura === 0 && c.jogador.feridas.length > 0);
});

test('atrás da muralha, quatro lançam um a cada 0,35 s e descansam; sem eles, ela desce antes', () => {
  const c = comMuralha();
  const solto = Object.assign(c.surgir('arremessador', 1, { x: -150, y: 0 }), { espera: 2 }); // enquanto há quem defenda a parede, os soltos esperam
  const marcas = [];
  let maior = 0;
  c.passar(6, () => { maior = Math.max(maior, c.perigos.lista.length); for (const p of c.perigos.lista) if (!marcas.some((m) => m.p === p)) marcas.push({ p, t: c.estado.tempo }); });
  assert.ok(marcas.length >= 6 && maior <= 4, `${marcas.length} ${maior}`);
  for (let i = 1; i < 4; i++) perto(marcas[i].t - marcas[i - 1].t, 0.35, 0.06);
  assert.ok(marcas[4].t - marcas[0].t >= 3);
  assert.ok(marcas.every((m) => m.p.dono.x > 0) && solto.vivo);
  for (const e of c.vivos('arremessador')) e.vivo = false;
  c.passar(1.6);
  assert.equal(c.momentos.doForte.fase, '');
  assert.ok(c.barreiras.cabe(130, 0));
});

test('a chegada do guardião derruba a muralha e não começa mais nada; a fileira termina de passar', () => {
  const c = comMuralha();
  c.passar(3);
  c.momentos.agir({ tipo: 'passos', vezes: 2, intervalo: 6 });
  c.momentos.agir({ tipo: 'fileira', quantos: 9 });
  c.mundo.chefes.push({});
  c.passar(1);
  assert.ok(c.barreiras.cabe(130, 0));
  c.passar(5);
  assert.equal(c.barreiras.crateras, 0);
  assert.equal(c.vivos('escudeiro').length, 9);
});

test('limpar some com tudo na hora', () => {
  const c = comMuralha();
  c.momentos.agir({ tipo: 'passos', vezes: 2, intervalo: 6 });
  c.passar(4);
  assert.ok(c.perigos.lista.length > 0);
  c.momentos.limpar();
  for (const m of c.horda.modulos) m.limpar();
  assert.equal(c.perigos.lista.length, 0);
  assert.ok(c.barreiras.segmentos.every((p) => !p.vivo)); // os buracos já abertos são do andar: quem os fecha é o Mundo
  c.passar(3);
  assert.ok(c.vivos('arremessador').every((e) => !e.daCena));
});

test('os trechos desenhados cobrem a parede inteira e deixam os portões livres', () => {
  const t = trechosDaMuralha();
  const coberto = (y) => t.some((p) => !p.portao && y > p.y - 40 && y <= p.y);
  for (let y = 1; y <= 560; y++) assert.equal(coberto(y), Math.abs(y - 150) > 34 && Math.abs(y - 410) > 34 || y === 116 || y === 376, `y ${y}`);
  assert.equal(t.filter((p) => p.portao).length, 4);
});

// --- Justiça

const S = (a, b) => a + Math.random() * (b - a);
/** Quantas vezes, em "vezes", quem patina acha saída. */
function saidas(vezes, gera) {
  let ok = 0;
  for (let i = 0; i < vezes; i++) {
    const { dir, ...v } = embalo(90);
    if (haSaida({ perigos: [], heroi: { x: 0, y: 0, ...v }, dir, ...gera() })) ok++;
  }
  return ok / vezes;
}
const bloco = (x, y) => ({ forma: 'circulo', x, y, raio: A.raio, aviso: A.aviso, ativo: 0.15, dano: 1, t: 0 });
const mirar = (p) => [bloco(p.x + p.vx * A.adianta, p.y + p.vy * A.adianta)];

test('há saída de dois avanços ao mesmo tempo, de até quatro arremessos e do triângulo do elite', () => {
  const avanco = () => { const a = S(0, 6.28); const d = S(45, V.alcance); return { forma: 'faixa', x: Math.cos(a) * d, y: Math.sin(a) * d, x2: Math.cos(a) * (d - V.faixa[0]), y2: Math.sin(a) * (d - V.faixa[0]), largura: V.faixa[1], aviso: V.preparo, ativo: V.distancia / V.velocidade, dano: 1, t: 0 }; };
  assert.ok(saidas(120, () => ({ perigos: [avanco(), avanco()] })) >= 0.99);
  for (const n of [1, 4]) assert.ok(saidas(60, () => ({ fila: Array.from({ length: n }, (_, i) => ({ falta: 0.02 + i * 0.35, mirar })) })) >= 0.99, `${n} arremessos`);
  assert.ok(saidas(120, () => { const g = S(0, 6.28); return { perigos: [0, 1, 2].map((i) => bloco(Math.cos(g + i * 2.094) * A.triangulo, Math.sin(g + i * 2.094) * A.triangulo)) }; }) >= 0.99);
});

test('há saída dos Passos do Rei, com os buracos no caminho', () => {
  const r = saidas(100, () => {
    const pontos = pontosDasPisadas({ x: 0, y: 0, angulo: S(0, 6.28), pisadas: 7, passo: 58, lado: 20 });
    const livrar = (p, t) => {
      let tocou = false;
      pontos.forEach((c, i) => {
        if (i % 2 === 0 || t < 1.1 + i * 0.35 + 0.15) return;
        const dx = p.x - c.x; const dy = p.y - c.y; const d = Math.hypot(dx, dy);
        if (d < 27 && d > 0.01) { p.x = c.x + (dx / d) * 27; p.y = c.y + (dy / d) * 27; tocou = true; }
      });
      return tocou;
    };
    return { perigos: pontos.map((p, i) => ({ forma: 'circulo', x: p.x, y: p.y, raio: 34, aviso: 1.1, ativo: 0.15, dano: 1, t: -i * 0.35 })), livrar };
  });
  assert.ok(r >= 0.99, String(r));
});

// --- Custo e registro

test('nada é criado depois que o andar começa', () => {
  const c = partida();
  let criados = 0;
  c.add.image = c.add.graphics = () => { criados++; return imagem; };
  for (let i = 0; i < 14; i++) Object.assign(c.surgir('escudeiro', 1, { x: 100 + i * 8, y: i * 10 }), { espera: 0 });
  for (let i = 0; i < 4; i++) c.surgir('arremessador', 1, { x: 150, y: i * 20 });
  for (const m of [{ tipo: 'passos', vezes: 1, intervalo: 6 }, { tipo: 'muralha', quantos: 4, dura: 6 }, { tipo: 'fileira', quantos: 9 }]) c.momentos.agir(m);
  c.passar(12, (i) => { if (i % 7 === 0) { const e = c.horda.vivos[i % c.horda.vivos.length]; if (e?.vivo) c.danificar(e, 3, 'fogo', i % 2 ? 0 : 400, 0, 0); c.horda.desenhar(); c.momentos.desenhar(c.estado.tempo); } });
  assert.equal(criados, 0);
});

test('sons, faixas e fichas do Forte existem', () => {
  for (const s of ['broquel', 'broquelQuebra', 'avancoAvisa', 'avancoCorre', 'rochaErgue', 'rochaCai', 'fileiraMarcha', 'muralhaSobe', 'muralhaDesce', 'passoLonge']) assert.ok(SONS[s], s);
  for (const m of FORTE.momentos) {
    assert.ok(m.tipo === 'quietude' || typeof partida().momentos[m.tipo] === 'function', m.tipo);
    if (m.faixa) assert.equal(INIMIGOS[m.id].faixa.length, 3);
  }
  assert.ok(V.preparo >= 0.7 && A.aviso >= 0.7);
});
