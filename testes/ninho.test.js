import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, o chão e as cenas do Ninho de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { INIMIGOS } = await import('../src/dados/inimigos.js');
const { NINHO } = await import('../src/dados/andares/ninho.js');
const { NINHADA, OLHO, RITUAL, SOPRO, VOO } = await import('../src/dados/inimigosDoNinho.js');
const { EVENTOS } = await import('../src/dados/eventos.js');
const { DICAS } = await import('../src/dados/dicas.js');
const { SONS } = await import('../src/dados/sons.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { Momentos } = await import('../src/entidades/Momentos.js');
const { Chao, FATIAS } = await import('../src/sistemas/chao.js');
const { Nevasca } = await import('../src/eventos/Nevasca.js');
const { haSaida, embalo } = await import('../ferramentas/saida.js');

const DT = 1 / 60;
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation'].includes(k) ? 0 : () => imagem), set: () => true });

/** Uma luta sem tela, com a horda, os perigos, o chão e os momentos de verdade. */
function partida(andar = NINHO) {
  const add = { image: () => imagem, graphics: () => imagem, tileSprite: () => imagem, rectangle: () => imagem };
  const cena = {
    estado: { tempo: 0, noAndar: 0, andar: 1, nivel: 5 }, atuais: { efeitos: 1 }, aliados: [], poderes: {}, golpes: [], dicasVistas: [], add,
    especial: { ritmoDe: () => 1 }, efeitos: { anim: nada, fagulhas: nada, tremer: nada, queda: nada, numero: nada },
    mundo: { velocidade: 1, evento: null, chefes: [], vencido: false, faixas: [], fila: [], avisar(t) { this.faixas.push(t); }, esperar(f) { this.fila.push(f.texto); }, andar },
    dicas: { mostrar: (id) => cena.dicasVistas.push(id) }, energia: { soltar: nada },
  };
  cena.jogador = {
    x: 0, y: 0, vx: 0, vy: 0, olhar: 1, dir: { x: 0, y: 0 }, feridas: [],
    onde(t) { return { x: this.x + this.vx * t, y: this.y + this.vy * t }; },
    ferir(dano, causa) { this.feridas.push({ dano, causa }); return true; }, arrastar: nada,
  };
  cena.chao = new Chao(cena);
  cena.perigos = new Perigos(cena);
  cena.horda = new Horda(cena);
  cena.surgir = (id, extra = 1, p = { x: 300, y: 0 }, { elite = false } = {}) => cena.horda.criar(id, p.x, p.y, extra, 1, elite);
  cena.danificar = (e, dano, fonte) => {
    if (e.escudo) { e.escudo = false; return; }
    cena.golpes.push({ e, dano, fonte });
    e.vida -= dano;
    if (e.vida <= 0) { e.vivo = false; if (e.modo === 1) cena.perigos.apagarDe(e); }
  };
  cena.momentos = new Momentos(cena);
  cena.chao.entrarNoAndar(andar);
  cena.momentos.entrarNoAndar(andar);
  cena.andar = (t, cada = nada) => {
    for (let i = 0; i < Math.round(t / DT); i++) {
      cena.estado.tempo += DT;
      cena.jogador.x += cena.jogador.vx * DT;
      cena.jogador.y += cena.jogador.vy * DT;
      cena.horda.avancar(DT);
      cena.chao.avancar(DT);
      cena.perigos.avancar(DT);
      cena.momentos.avancar(DT);
      cada(i);
    }
  };
  return cena;
}
const matar = (c, e) => c.danificar(e, 1e6, 'fogo');
const pronto = (c, id, x, y, opcoes) => { const e = c.surgir(id, 50, { x, y }, opcoes); e.espera = 0; return e; };

// --- O chão do sopro

test('estradas: são oito, a mais velha sai, e somem no tempo pedido', () => {
  const c = partida();
  for (let i = 0; i < 9; i++) { c.chao.porEstrada(0, i * 100, 135, i * 100, 40, 5); c.estado.tempo += 0.1; }
  assert.equal(c.chao.em(60, 0), 'firme', 'a primeira deu lugar à nona');
  for (let i = 1; i < 9; i++) assert.equal(c.chao.em(60, i * 100 + 19), 'gelo');
  assert.equal(c.chao.em(60, 121), 'firme', 'fora da largura');
  c.estado.tempo += 5;
  assert.equal(c.chao.em(60, 800), 'firme');
});

test('leque: só é gelo a fatia soprada, dentro do raio e do ângulo, e o tempo conta da última', () => {
  const c = partida();
  const meia = Math.PI / 3;
  const em = (n, d) => { const a = 0.4 - meia + ((n + 0.5) / FATIAS) * meia * 2; return c.chao.em(50 + Math.cos(a) * d, 20 + Math.sin(a) * d); };
  c.chao.porLeque(50, 20, 210, 0.4, meia, 8);
  assert.equal(c.chao.temLeque, false);
  for (let n = 0; n < FATIAS; n++) assert.equal(em(n, 100), 'firme', 'preparado ainda não é gelo');
  c.chao.soprarFatia(3);
  assert.deepEqual([em(2, 100), em(3, 100), em(4, 100)], ['firme', 'gelo', 'firme']);
  c.estado.tempo = 6;
  for (let n = 0; n < FATIAS; n++) c.chao.soprarFatia(n);
  assert.equal(em(0, 200), 'gelo');
  assert.equal(em(7, 216), 'firme', 'fora do raio');
  assert.equal(em(-1, 100), 'firme', 'fora do ângulo');
  assert.equal(em(8, 100), 'firme');
  c.estado.tempo = 13.9;
  assert.ok(c.chao.temLeque, 'recomeçou a contar');
  c.estado.tempo = 14.1;
  assert.equal(em(3, 100), 'firme');
});

test('leque: os enfeites saem de baixo dele, voltam depois, e partir não deixa fatia para trás', () => {
  const c = partida();
  c.chao.clareira = null;
  const antes = c.chao.versao;
  c.chao.porLeque(0, 0, 210, 0, 1, 8);
  assert.equal(c.chao.cabeEnfeite(100, 0), true);
  for (let n = 0; n < FATIAS; n++) c.chao.soprarFatia(n);
  assert.equal(c.chao.versao, antes + 1, 'o cenário só se arruma uma vez');
  assert.equal(c.chao.cabeEnfeite(100, 0), false);
  assert.equal(c.chao.cabeEnfeite(-100, 0), true);
  c.chao.partirLeque();
  assert.equal(c.chao.cabeEnfeite(100, 0), true);
  assert.equal(c.chao.versao, antes + 2);
  c.chao.soprarFatia(0);
  assert.equal(c.chao.lequeEm(100, 0), false, 'as fatias de antes não voltam');
  c.estado.tempo = 9;
  c.chao.avancar(DT);
  assert.equal(c.chao.leque.noChao, false);
});

test('a troca de andar limpa estradas e leque', () => {
  const c = partida();
  c.chao.porEstrada(0, 0, 100, 0, 40, 5);
  c.chao.porLeque(0, 0, 210, 0, 1, 8);
  c.chao.soprarFatia(4);
  c.chao.entrarNoAndar(NINHO);
  assert.equal(c.chao.em(50, 5), 'firme');
  assert.equal(c.chao.temLeque, false);
});

// --- Filhote

test('o Filhote avisa 0,8 s, congela os comuns, deixa a estrada além do cone e senta 2 s sem ferir', () => {
  const c = partida();
  const s = INIMIGOS.filhote.sopro;
  const f = pronto(c, 'filhote', s.distancia, 0);
  const comum = c.surgir('orc', 50, { x: 30, y: 0 });
  const elite = c.surgir('orc', 50, { x: 34, y: 3 }, { elite: true });
  elite.velocidade = 0;
  comum.escudo = true;
  elite.escudo = true;
  c.andar(0.1);
  assert.equal(f.modo, 1);
  const [p] = c.perigos.lista;
  assert.deepEqual([p.forma, p.raio, p.aviso, p.dono], ['leque', s.raio, 0.8, f]);
  const { angulo } = p;
  c.jogador.y = 260; // não gira mais
  c.andar(0.75);
  assert.equal(p.angulo, angulo);
  assert.deepEqual([f.modo, c.jogador.feridas.length], [2, 0]);
  assert.ok(comum.preso > 1.5 && comum.soprado && !comum.escudo, 'comum congela e perde a casca');
  assert.ok(!(elite.preso > 0) && !elite.soprado && !elite.escudo, 'elite só perde a casca');
  assert.equal(comum.estilhaco, comum.vidaMax * SOPRO.estilhaco);
  assert.ok(!(f.preso > 0), 'ele não se congela');
  for (const d of [5, 60, 100, s.raio + s.sobra - 5]) assert.equal(c.chao.em(p.x + Math.cos(angulo) * d, p.y + Math.sin(angulo) * d), 'gelo');
  assert.deepEqual(c.dicasVistas, ['filhote']);
  c.andar(0.3);
  assert.equal(f.modo, 3);
  assert.ok(f.fragilAte > c.estado.tempo && f.fragil === 0.25);
  Object.assign(c.jogador, { x: f.x, y: f.y });
  c.andar(1.6);
  assert.equal(c.jogador.feridas.length, 0, 'sentado, encostar não fere');
  c.andar(0.4);
  assert.equal(f.modo, 0);
  assert.ok(f.espera > s.descanso - 0.5);
  assert.ok(s.raio > s.distancia, 'de onde ele para, o sopro chega em você');
});

test('no máximo dois cones; o Crescido sopra duas vezes, mirando de novo, e só cansa depois', () => {
  const c = partida();
  for (let i = 0; i < 5; i++) pronto(c, 'filhote', 70 * Math.cos(i), 70 * Math.sin(i));
  let maior = 0;
  c.andar(6, () => { maior = Math.max(maior, c.perigos.lista.length); });
  assert.equal(maior, 2);
  const d = partida();
  const f = pronto(d, 'filhote', 80, 0, { elite: true });
  const cones = new Set();
  let modos = '';
  d.andar(2, (i) => { if (i === 40) d.jogador.y = 90; for (const p of d.perigos.lista) cones.add(p); if (!modos.endsWith(String(f.modo))) modos += f.modo; });
  const [a, b] = [...cones];
  assert.equal(cones.size, 2);
  assert.deepEqual([a.raio, b.raio, b.aviso], [150, 150, 0.75]);
  assert.ok(Math.abs(a.angulo - b.angulo) > 0.3);
  assert.equal(modos, '123');
});

test('preso no aviso, o cone some; derrubado, também; e o próximo dono do corpo não sopra por ele', () => {
  const c = partida();
  const f = pronto(c, 'filhote', 75, 0);
  c.andar(0.3);
  c.horda.prender(f, 1);
  assert.deepEqual([f.modo, c.perigos.lista.length], [0, 0]);
  f.preso = 0;
  f.espera = 0;
  c.andar(0.3);
  assert.equal(c.perigos.lista.length, 1);
  matar(c, f);
  c.andar(1);
  assert.equal(c.chao.estradas.filter((p) => p.ate > 0).length, 0);
});

test('com o guardião em cena, o Crescido que sobrou só voa e encosta', () => {
  const c = partida();
  c.mundo.chefes.push({});
  const f = pronto(c, 'filhote', 60, 0, { elite: true });
  const g = pronto(c, 'cultista', 100, 60, { elite: true });
  c.surgir('orc', 50, { x: 90, y: 60 });
  c.andar(1.5);
  assert.deepEqual([f.modo, g.modo, c.perigos.lista.length], [0, 0, 0]);
});

// --- Cultista

test('o Cultista liga os quatro mais feridos, e quem ele termina de curar ganha 40% da vida e casca', () => {
  const c = partida();
  const e = pronto(c, 'cultista', 110, 0);
  const lista = [0.9, 0.2, 0.7, 0.3, 0.5, 0.4].map((parte, i) => { const o = c.surgir('orc', 50, { x: 110 + (i - 3) * 18, y: 40 }); o.vida = o.vidaMax * parte; o.velocidade = 0; return o; });
  c.andar(0.9);
  assert.deepEqual(lista.map((o) => Boolean(o.ligado)), [false, true, false, true, true, true]);
  assert.deepEqual(c.dicasVistas, ['fio']);
  assert.equal(c.jogador.feridas.length, 0, 'a roda não fere');
  c.andar(3);
  assert.deepEqual(lista.map((o) => Math.round((o.vida / o.vidaMax) * 10)), [9, 6, 7, 7, 9, 8]);
  assert.deepEqual(lista.map((o) => o.escudo), [false, true, false, true, true, true]);
  assert.ok(lista.every((o) => !o.ligado));
  assert.ok(e.vivo);
});

test('caiu com os fios acesos: os ligados congelam 2 s; quem é ligado e cai solta o fio', () => {
  const c = partida();
  const e = pronto(c, 'cultista', 110, 0);
  const [a, b, d] = [0, 1, 2].map((i) => c.surgir('orc', 50, { x: 90 + i * 20, y: 40 }));
  for (const o of [a, b, d]) o.velocidade = 0;
  c.andar(1);
  assert.equal(c.horda.ritos.fios.filter((f) => f.de).length, 3);
  matar(c, a);
  c.andar(DT);
  assert.equal(c.horda.ritos.fios.filter((f) => f.de).length, 2);
  matar(c, e);
  c.andar(DT * 2);
  for (const o of [b, d]) assert.ok(o.preso > 1.9 && o.soprado && !o.ligado);
  assert.equal(c.horda.ritos.fios.filter((f) => f.de).length, 0);
});

test('preso ou dispensado pela torre, os fios somem sem curar nem congelar', () => {
  for (const faz of [(c, e) => c.horda.prender(e, 1), (c) => c.horda.dispensar(['cultista'])]) {
    const c = partida();
    const e = pronto(c, 'cultista', 110, 0);
    const o = c.surgir('orc', 50, { x: 100, y: 40 });
    c.andar(1);
    assert.equal(o.ligado, e);
    const { vida } = o;
    faz(c, e);
    c.andar(DT * 2);
    assert.ok(!o.ligado && !(o.preso > 0) && !o.escudo && o.vida === vida);
  }
});

test('dois ligando por vez, um fio por alvo; a elite cura 15% uma vez na vida, e chefe nunca é ligado', () => {
  const c = partida();
  for (let i = 0; i < 4; i++) pronto(c, 'cultista', 100, i * 20 - 30);
  for (let i = 0; i < 12; i++) c.surgir('orc', 50, { x: 60 + (i % 6) * 14, y: i < 6 ? 50 : -50 }).velocidade = 0;
  let maior = 0;
  c.andar(4, () => {
    maior = Math.max(maior, c.horda.vivos.filter((e) => e.tipo.rito && (e.modo === 1 || e.modo === 2)).length);
    const alvos = c.horda.ritos.fios.filter((f) => f.de).map((f) => f.para);
    assert.equal(new Set(alvos).size, alvos.length);
  });
  assert.equal(maior, 2);
  const d = partida();
  const q = pronto(d, 'cultista', 100, 0);
  const elite = d.surgir('orc', 5, { x: 100, y: 40 }, { elite: true });
  elite.velocidade = 0;
  elite.vida = elite.vidaMax * 0.3;
  const chefe = d.surgir('urso', 1, { x: 130, y: 20 });
  chefe.vida *= 0.5;
  for (let i = 0; i < 3; i++) { q.modo = 0; q.espera = 0; d.andar(4.2); assert.ok(!chefe.ligado); }
  assert.ok(Math.abs(elite.vida / elite.vidaMax - 0.45) < 1e-6);
  assert.equal(elite.escudo, false);
});

// --- As cenas

test('a sombra do começo para os comuns, baixa a música e não fere; depois tudo volta', () => {
  const c = partida();
  const e = c.surgir('slimeGlacial', 50, { x: 200, y: 0 });
  const elite = c.surgir('orc', 50, { x: -200, y: 0 }, { elite: true });
  const { velocidade } = e;
  c.momentos.agir({ tipo: 'voo', fere: false });
  const { x } = e;
  c.andar(1.4);
  assert.ok(Math.abs(e.x - x) < 0.5 && elite.x > -190);
  assert.equal(c.momentos.quieto, true);
  assert.equal(c.mundo.faixas.length, 0, 'sem faixa');
  assert.equal(c.perigos.lista.length, 0);
  c.andar(1.2);
  assert.ok(Math.abs(e.velocidade - velocidade) < 1e-9 && e.quadroFixo === null);
  assert.equal(c.momentos.quieto, false);
  c.momentos.agir({ tipo: 'voo', fere: false });
  c.momentos.limpar();
  assert.ok(Math.abs(e.velocidade - velocidade) < 1e-9, 'interrompida, também devolve');
  for (let i = 0; i < 2; i++) c.momentos.agir({ tipo: 'voo', fere: false });
  c.andar(2.6);
  assert.ok(Math.abs(e.velocidade - velocidade) < 1e-9 && e.quadroFixo === null, 'duas seguidas não param ninguém para sempre');
});

test('a sombra que sopra passa as vezes pedidas e transforma a faixa inteira em estrada', () => {
  const c = partida();
  const e = c.surgir('orc', 50, { x: 10, y: 0 });
  c.momentos.agir({ tipo: 'voo', vezes: 2, intervalo: 5.5 });
  assert.deepEqual(c.mundo.faixas, ['Uma sombra no alto']);
  c.andar(2.7);
  const [p] = c.perigos.lista;
  assert.deepEqual([p.largura, p.aviso, Math.round(Math.hypot(p.x2 - p.x, p.y2 - p.y))], [VOO.largura, 1.4, 640]);
  c.jogador.y = 300;
  e.velocidade = 0;
  c.andar(1.4);
  assert.ok(e.soprado && e.preso > 1);
  assert.equal(e.vida, e.vidaMax, 'congela, não fere');
  for (const q of [0.02, 0.5, 0.98]) assert.equal(c.chao.em(p.x + (p.x2 - p.x) * q, p.y + (p.y2 - p.y) * q), 'gelo');
  let mais = 0;
  c.andar(12, () => { if (c.perigos.lista.some((q) => q !== p && !q.contado && (q.contado = true))) mais++; });
  assert.equal(mais, 1);
});

const doRitual = (c) => ({ f: c.horda.vivos.find((e) => e.tipo === INIMIGOS.filhote), rezam: c.horda.vivos.filter((e) => e.tipo === INIMIGOS.cultista) });

test('o Ritual: três de joelhos em volta de um Crescido que dorme; caíram os três, ele acorda no chão', () => {
  const c = partida();
  c.jogador.olhar = -1;
  c.momentos.agir({ tipo: 'ritual', dura: 14 });
  c.andar(1);
  const { f, rezam } = doRitual(c);
  assert.deepEqual([rezam.length, f.elite, f.modo, f.dorme, Math.round(f.x)], [3, true, 5, true, -RITUAL.longe]);
  assert.ok(rezam.every((e) => e.modo === 2 && Math.abs(Math.hypot(e.x - f.x, e.y - f.y) - RITUAL.roda) < 1));
  assert.ok(rezam.every((e) => Math.hypot(e.x, e.y) > 70), 'ninguém nasce em cima de você');
  Object.assign(c.jogador, { x: f.x, y: f.y });
  c.andar(1);
  assert.equal(c.jogador.feridas.length, 0, 'dormindo não fere');
  c.horda.prender(rezam[0], 1); // o gelo não apaga o fio do Ritual
  c.andar(1.2);
  assert.equal(c.horda.ritos.fios.filter((q) => q.de).length, 3);
  for (const e of rezam) matar(c, e);
  c.andar(DT * 3);
  assert.deepEqual([f.modo, f.dorme], [3, false]);
  assert.ok(!(f.preso > 0) && f.fragil === RITUAL.fragil && f.espera > 4.8);
});

test('sobrou um, você fugiu ou o guardião chegou: o Filhote acorda inteiro e o resto vira horda comum', () => {
  const casos = [
    (c, { rezam }) => { matar(c, rezam[0]); matar(c, rezam[1]); c.andar(14.1); },
    (c) => { c.jogador.x = -310; c.andar(DT * 3); },
    (c) => { c.mundo.chefes.push({}); c.andar(DT * 3); },
    (c) => { c.momentos.pular(200); c.andar(DT * 3); },
  ];
  for (const faz of casos) {
    const c = partida();
    c.momentos.agir({ tipo: 'ritual', dura: 14 });
    c.andar(0.5);
    const r = doRitual(c);
    faz(c, r);
    assert.equal(c.momentos.doNinho.rito.filhote, null);
    assert.ok(r.f.vivo && !r.f.dorme && r.f.modo !== 5 && r.f.modo !== 3);
    assert.ok(r.rezam.every((e) => !e.vivo || !e.dorme));
    assert.equal(c.horda.ritos.fios.filter((q) => q.de?.dorme).length, 0);
  }
});

test('o Ritual não gasta a vez dos Cultistas comuns', () => {
  const c = partida();
  c.momentos.agir({ tipo: 'ritual', dura: 14 });
  c.andar(0.2);
  const e = pronto(c, 'cultista', -100, 0);
  c.surgir('orc', 50, { x: -100, y: 30 });
  c.andar(0.1);
  assert.equal(e.modo, 1);
});

// --- O ninho

test('o ninho nasce logo acima de você e fica até a troca de andar', () => {
  const c = partida();
  const n = c.momentos.doNinho;
  assert.deepEqual(n.lugar, { x: 0, y: -NINHADA.acima });
  assert.equal(c.chao.cabeEnfeite(20, -90), false, 'nenhuma pedra em cima dos ovos');
  c.momentos.pular(200);
  c.momentos.limpar();
  assert.ok(n.lugar);
  n.trincar(1);
  assert.equal(n.trincas, 1);
  n.trincar(2);
  n.abrir();
  c.momentos.limpar(); // é o que vencerAndar faz logo depois da queda
  c.mundo.vencido = true;
  c.andar(1.1);
  assert.equal(n.trincas, 2, 'ainda fechado');
  c.andar(0.2);
  assert.equal(n.trincas, 3);
  assert.deepEqual(c.mundo.fila, ['O bloco se abriu']);
  n.abrir();
  c.andar(2);
  assert.equal(c.mundo.fila.length, 1, 'uma vez só');
  c.momentos.entrarNoAndar({ id: 'outro' });
  assert.equal(n.lugar, null);
  assert.equal(c.chao.clareira, null);
});

test('o ninho só fica translúcido por sua causa: com a horda em volta o bloco continua aceso', () => {
  const c = partida();
  const n = c.momentos.doNinho;
  c.surgir('orc', 1, { x: n.lugar.x, y: n.lugar.y - 20 });
  c.andar(0.5);
  assert.equal(n.atras, 0);
  c.jogador.y = n.lugar.y - 20;
  c.andar(0.5);
  assert.equal(n.atras, 1);
});

test('na quietude ele só muda de lugar fora da tela, e para a frente de quem anda', () => {
  const c = partida();
  const n = c.momentos.doNinho;
  c.jogador.dir.x = 1;
  c.jogador.x = 900;
  c.andar(3);
  assert.deepEqual(n.lugar, { x: 0, y: -NINHADA.acima }, 'antes da quietude, fica');
  c.momentos.acalmar({ tipo: 'quietude', ninho: true });
  c.jogador.x = 280; // ainda se vê a ponta
  c.andar(3);
  assert.equal(n.lugar.x, 0);
  c.jogador.x = 900;
  c.andar(0.1);
  const { x, y } = n.lugar;
  assert.ok(x - 900 > 395 && x - 900 < 420 && y === c.jogador.y, 'logo depois da borda');
  c.jogador.vx = 90;
  c.andar(4);
  assert.equal(n.lugar.x, x, 'quem anda chega nele');
  assert.ok(Math.abs(c.jogador.x - x) < 120);
});

test('o Dragão caiu longe: a neve descobre o ninho na tela, sem tampar a escadaria', () => {
  for (let k = 0; k < 60; k++) {
    const c = partida();
    const n = c.momentos.doNinho;
    Object.assign(c.jogador, { x: 2000, y: 0 });
    const a = Math.random() * 7;
    const d = 40 + Math.random() * 200;
    const q = { x: 2000 + Math.cos(a) * d, y: Math.sin(a) * Math.min(d, 150) };
    n.descobrir(q.x, q.y);
    assert.ok(Math.abs(n.lugar.x - 2000) < 330 && Math.abs(n.lugar.y) < 190, 'na tela');
    const l = Math.hypot(q.x - 2000, q.y) || 1;
    const longe = Math.max(80, Math.min(130, l));
    const ex = 2000 + ((q.x - 2000) / l) * longe;
    const ey = (q.y / l) * longe * 0.8;
    assert.ok(Math.abs(n.lugar.x - ex) > 75 || Math.abs(n.lugar.y - ey) > 60, 'longe dos degraus'); // o que falta, a própria escadaria se afasta
  }
  const c = partida();
  c.momentos.doNinho.descobrir(50, 0);
  assert.equal(c.momentos.doNinho.lugar.x, 0, 'na tela, fica onde está');
});

// --- A Nevasca com olho

test('o olho tira as cascas, nunca fica a mais de um passo de você, e nas Ruínas não existe', () => {
  const c = partida();
  const n = new Nevasca(c, EVENTOS.nevasca);
  c.mundo.evento = n;
  const dentro = c.surgir('orc', 50, { x: 20, y: 0 });
  const fora = c.surgir('orc', 50, { x: 300, y: 0 });
  n.ativar();
  assert.deepEqual([dentro.escudo, fora.escudo], [false, true]);
  assert.equal(c.surgir('orc', 1, { x: -30, y: 0 }).escudo, false, 'quem nasce dentro dele');
  Object.assign(fora, { x: 60 });
  n.avancar(DT);
  assert.equal(fora.escudo, false);
  let maior = 0;
  for (let i = 0; i < 60 * 60; i++) {
    c.jogador.x += (Math.floor(i / 900) % 2 ? -1 : 1) * 126 * DT;
    n.avancar(DT);
    maior = Math.max(maior, Math.hypot(n.olho.x - c.jogador.x, n.olho.y - c.jogador.y) - OLHO.raio);
  }
  assert.ok(maior <= OLHO.folga + 1e-6);
  const r = partida({ id: 'masmorra', numero: 1 });
  const { random } = Math;
  Math.random = () => { throw new Error('sorteio a mais'); };
  try {
    const m = new Nevasca(r, EVENTOS.nevasca);
    m.ativar();
    m.avancar(DT);
    assert.equal(m.olho, null);
  } finally { Math.random = random; }
});

// --- Justiça

test('sopros de um a três Filhotes, do Crescido e da sombra têm saída em 99% das vezes ou mais', () => {
  const s = INIMIGOS.filhote.sopro;
  const R = (a, b) => a + Math.random() * (b - a);
  const cone = (x, y, alvo, raio, aviso) => ({ t: 0, forma: 'leque', x, y, raio, angulo: Math.atan2(alvo.y - y, alvo.x - x), abertura: s.abertura, aviso, ativo: s.ativo, dano: 1 });
  const adiante = (h) => ({ x: h.vx * s.adianta, y: h.vy * s.adianta });
  const filhotes = (n) => (h) => ({ perigos: Array.from({ length: n }, () => { const a = R(0, 6.28); const d = R(45, s.distancia + 25); return cone(Math.cos(a) * d, Math.sin(a) * d, adiante(h), s.raio, s.aviso); }) });
  const crescido = (h) => {
    const a = R(0, 6.28);
    const d = R(45, s.distancia + 25);
    const [x, y] = [Math.cos(a) * d, Math.sin(a) * d];
    const c = s.crescido;
    return { perigos: [cone(x, y, adiante(h), c.raio, s.aviso)], fila: [{ falta: s.aviso, mirar: (q) => [cone(x, y, { x: q.x + q.vx * s.adianta, y: q.y + q.vy * s.adianta }, c.raio, c.entre)] }] };
  };
  const sombra = () => { const a = R(-VOO.inclina, VOO.inclina); const [x, y] = [Math.cos(a) * 320, Math.sin(a) * 320]; return { perigos: [{ t: 0, forma: 'faixa', x: -x, y: -y, x2: x, y2: y, largura: VOO.largura, aviso: VOO.aviso, ativo: VOO.ativo, dano: 1 }] }; };
  for (const [nome, faz] of [['um', filhotes(1)], ['dois', filhotes(2)], ['três', filhotes(3)], ['Crescido', crescido], ['sombra', sombra]]) {
    let saiu = 0;
    const VEZES = 200;
    for (let i = 0; i < VEZES; i++) {
      const v = [81, 90, 99][i % 3];
      const e = embalo(v);
      const h = { x: 0, y: 0, vx: e.vx, vy: e.vy };
      if (haSaida({ ...faz(h), heroi: h, dir: e.dir, v, reacao: 0.2 })) saiu++;
    }
    assert.ok(saiu / VEZES >= 0.99, `${nome}: ${saiu} de ${VEZES}`);
  }
});

test('quem volta pela estrada chega no Filhote ainda sentado', () => {
  const s = INIMIGOS.filhote.sopro;
  // Da ponta da estrada, mesmo a 81 px/s e já no passo comum, sobra tempo.
  assert.ok((s.raio + s.sobra) / 81 < s.ativo + s.cansa);
  assert.ok(s.aviso >= 0.7 && s.crescido.entre >= 0.7 && VOO.aviso >= 0.7);
});

test('dicas, sons e faixas do Ninho existem', () => {
  for (const d of ['filhote', 'fio']) assert.ok(DICAS[d]);
  for (const k of ['filhotePuxa', 'filhoteSopra', 'filhoteCansa', 'ritoLiga', 'ritoCura', 'fioEstala', 'asasNoAlto', 'sombraSopra', 'ninhoTrinca', 'ninhoAbre', 'olhoVenta']) assert.ok(SONS[k], k);
  for (const m of NINHO.momentos) assert.ok(m.tipo === 'ninho' || m.tipo === 'quietude' || typeof Momentos.prototype[m.tipo] === 'function', m.tipo);
});

test('quem estreia com faixa não cai, não é preso nem empurrado antes do gesto; depois é um comum', () => {
  for (const [id, gesto] of [['filhote', 3], ['cultista', 2]]) {
    const c = partida();
    c.momentos.agir({ tipo: 'solo', id, com: id === 'cultista' ? 5 : 0, faixa: true });
    const e = c.horda.vivos.find((o) => o.tipo === INIMIGOS[id]);
    let quando = 0;
    c.andar(12, (i) => {
      if (quando) return;
      if (e.modo === gesto) { quando = i * DT; return; }
      c.danificar(e, e.vidaMax * 3, 'fogo');
      c.horda.prender(e, 2, 5);
      c.horda.soprar(e);
      assert.ok(e.vivo && !(e.preso > 0) && !c.horda.suspender(e), id);
    });
    assert.ok(quando > 0, `${id} fez o gesto`);
    c.andar(DT);
    assert.ok(!e.estreia && e.vida <= e.vidaMax && e.firmeza === e.tipo.firmeza && Math.abs(e.velocidade / e.tipo.velocidade - 1) < 0.11);
    matar(c, e);
    assert.equal(e.vivo, false);
  }
});

test('a estreia tem prazo, e o guardião a encerra', () => {
  const c = partida();
  c.momentos.agir({ tipo: 'solo', id: 'filhote', faixa: true });
  const e = c.horda.vivos.at(-1);
  e.modulo = null; // nunca sopra
  e.velocidade = 0;
  Object.assign(e, { x: 200, y: 0 });
  c.andar(11.9);
  assert.ok(e.vida > e.vidaMax);
  c.andar(0.3);
  assert.equal(e.vida, e.vidaMax);
  c.momentos.agir({ tipo: 'solo', id: 'filhote', faixa: true });
  const f = c.horda.vivos.at(-1);
  c.mundo.chefes.push({});
  c.andar(0.1);
  assert.ok(!f.estreia && f.vida === f.vidaMax);
});

test('longe de você, ninguém do Ritual é trazido de volta, e todos ficam soltos quando ele acaba', () => {
  const c = partida();
  c.momentos.doNinho.ritual({ dura: 14 });
  const roda = [...c.horda.vivos];
  assert.equal(roda.length, 4);
  assert.ok(roda.every((e) => e.daCena));
  c.momentos.doNinho.parar();
  assert.ok(roda.every((e) => !e.daCena));
});

test('a escadaria e os prêmios não nascem em cima do ninho, e a subida retomada encontra o bloco aberto', async () => {
  const { Escadaria } = await import('../src/entidades/Escadaria.js');
  const c = partida();
  const ninho = c.momentos.doNinho;
  const e = new Escadaria(c);
  for (let i = 0; i < 400; i++) {
    const [a, d] = [Math.random() * 7, Math.random() * 300];
    Object.assign(c.jogador, { x: Math.random() * 400 - 200, y: Math.random() * 300 - 150 });
    ninho.lugar = { x: Math.random() * 400 - 200, y: Math.random() * 300 - 150 };
    e.abrir(c.jogador.x + Math.cos(a) * d, c.jogador.y + Math.sin(a) * d);
    assert.ok(Math.abs(e.x - ninho.lugar.x) >= 165 || Math.abs(e.y - ninho.lugar.y) >= 70, `${i}`);
    assert.ok(Math.hypot(e.x - c.jogador.x, e.y - c.jogador.y) <= 131);
  }
  ninho.jaAberto();
  assert.equal(ninho.trincas, 3);
});

test('a faixa do bloco vem antes da do Lume, e nenhuma se perde', async () => {
  const { Mundo } = await import('../src/sistemas/mundo.js');
  const m = Object.assign(Object.create(Mundo.prototype), { cena: { estado: { noAndar: 400, andar: 8, tempo: 1000, comeco: 5 }, teste: null }, fila: [], depois: null, enfurecida: true, vencido: true, chefes: [], elites: [], formacoes: [] });
  m.avancarEvento = () => {};
  m.avisar('Dragão Branco caiu', '', 0, 5);
  m.depois = { titulo: 'Lume', falta: 3, insiste: true };
  const visto = [];
  for (let i = 0; i < 700; i++) {
    if (i === 72) m.esperar({ titulo: 'A torre está quieta', falta: 4 }, 1.6);
    m.avancar(1 / 60);
    const t = m.mensagem?.titulo ?? '-';
    if (visto.at(-1)?.[0] !== t) visto.push([t, i / 60]);
  }
  assert.deepEqual(visto.map(([t]) => t), ['Dragão Branco caiu', 'A torre está quieta', 'Lume', '-']);
  assert.ok(visto[1][1] < 3);
});
