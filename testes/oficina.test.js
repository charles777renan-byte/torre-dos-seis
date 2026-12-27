import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, os canais, as esteiras e as cenas do andar 11 de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { INIMIGOS } = await import('../src/dados/inimigos.js');
const { APAGAO } = await import('../src/dados/inimigosDaOficina.js');
const { FORJA } = await import('../src/dados/andares/forja.js');
const { PEDACOS, elementosDaFonte } = await import('../src/dados/impacto.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { Mare } = await import('../src/entidades/Mare.js');
const { Esteiras } = await import('../src/entidades/Esteiras.js');
const { Momentos } = await import('../src/entidades/Momentos.js');
const { FAIXAS_DA_OFICINA } = await import('../src/entidades/MomentosDaOficina.js');
const { nomesDesenhados } = await import('../src/arte/folhas.js');
const { OUTRAS_FONTES } = await import('../src/cenas/Fim.js');
const { pontoDeSurgimento } = await import('../src/sistemas/surgimento.js');
const { nomeDaCena } = await import('../src/sistemas/treino.js');

const DT = 1 / 60;
const { eixos: E } = INIMIGOS.automato;
const { tiro: T, posto: POSTO } = INIMIGOS.torreta;
const { prensa: P } = INIMIGOS.prensa;
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation', 'depth', 'scaleY'].includes(k) ? 0 : () => imagem), set: () => true });

/** Uma luta sem tela no andar 11, com os canais e as esteiras de verdade se "lava" for 'oficina'. */
function partida({ lava = null, momentos = [], quadros = null } = {}) {
  const figura = quadros ? () => new Proxy({ scaleY: 1 }, { get: (o, k) => (k === 'setFrame' ? (q) => { quadros.add(q); return figura(); } : k in o ? o[k] : typeof k === 'string' && ['x', 'y', 'rotation', 'depth'].includes(k) ? 0 : () => figura()), set: () => true }) : () => imagem;
  const cena = {
    estado: { tempo: 0, noAndar: 0, andar: 11, nivel: 5 }, atuais: { efeitos: 1 }, aliados: [], poderes: {}, golpes: [], abatidos: [], mana: 0, cameras: { main: { scrollX: -320, scrollY: -180 } },
    add: { image: figura, graphics: () => imagem }, energia: { ativos: [], soltar: (x, y, v) => { cena.mana += v; } },
    especial: { ritmoDe: () => 1 }, efeitos: { anim: nada, fagulhas: nada, queda: nada, marcar: nada, tremer: nada, congelar: nada },
    mundo: { velocidade: 1, evento: null, chefes: [], vencido: false, faixas: [], avisar(t) { this.faixas.push(t); }, andar: { massa: 'automato' } },
    chao: { em: () => 'firme', linhaDeGelo: () => [], escurecer: nada }, dicas: { mostrar: nada },
  };
  cena.jogador = {
    cena, x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, olhar: 1, esquivando: 0, passo: 90, invulneravel: 0, feridas: [], puxao: { x: 0, y: 0 },
    onde(t) { return { x: this.x + this.vx * t, y: this.y + this.vy * t }; },
    arrastar(x, y) { this.puxao.x += x; this.puxao.y += y; },
    ferir(dano, causa, contato) { if (contato && this.soMarcas) return false; if (this.invulneravel > 0) return false; this.invulneravel = 0.5; this.feridas.push({ dano, causa, contato, t: cena.estado.tempo }); return true; },
  };
  cena.perigos = new Perigos(cena);
  cena.horda = new Horda(cena);
  cena.mare = new Mare(cena);
  cena.mare.vestirAndar = nada; // sem a pintura do chão
  cena.mare.entrarNoAndar({ lava });
  cena.esteiras = new Esteiras(cena);
  if (lava) { cena.esteiras.ativa = true; cena.esteiras.ox = cena.mare.ox; cena.esteiras.oy = cena.mare.oy; }
  cena.surgir = (id, extra = 1, p = { x: 100, y: 0 }, { elite = false, reserva = false } = {}) => (!reserva && !cena.horda.vagas ? null : cena.horda.criar(id, p.x, p.y, extra, 1, elite));
  cena.abater = (e, fonte) => { e.vivo = false; cena.abatidos.push({ e, fonte }); if (e.modo === 1) cena.perigos.apagarDe(e); };
  cena.danificar = (e, dano, fonte, ox, oy, empurrao, repetido = false) => {
    if (!e.vivo || e.intocavel) return;
    cena.golpes.push({ e, dano, fonte, repetido });
    e.vida -= dano;
    if (e.vida <= 0) cena.abater(e, fonte);
  };
  cena.momentos = new Momentos(cena);
  cena.momentos.entrarNoAndar({ momentos });
  cena.quadro = () => {
    const { jogador } = cena;
    cena.estado.tempo += DT;
    cena.estado.noAndar += DT;
    jogador.invulneravel -= DT;
    jogador.x += (jogador.vx + jogador.puxao.x) * DT;
    jogador.y += (jogador.vy + jogador.puxao.y) * DT;
    jogador.puxao.x = jogador.puxao.y = 0;
    cena.horda.avancar(DT);
    cena.mare.avancar(DT);
    cena.esteiras.avancar(DT);
    cena.perigos.avancar(DT);
    cena.momentos.avancar(DT);
  };
  cena.passar = (t, cada = nada) => { for (let i = 0; i < Math.round(t / DT); i++) { cena.quadro(); cada(i); } };
  cena.vivos = (id) => cena.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS[id]);
  return cena;
}
const perto = (a, b, folga = 1e-6) => assert.ok(Math.abs(a - b) <= folga, `${a} não é ${b}`);
const automato = (c, x = 150, y = 0, opcoes = {}) => c.surgir('automato', 1, { x, y }, opcoes);
/** Uma torreta plantada bem ali, pronta para mirar, atirando em cruz (0) ou em xis (1). */
const torreta = (c, x, y, { elite = false, vez = 0 } = {}) => Object.assign(c.surgir('torreta', 1, { x, y }, { elite }), { plantada: true, postoX: x, postoY: y, espera: 0, vez });

// --- O Autômato

test('só anda nos eixos, e nunca dá meia-volta: vira em ângulo reto, com o gesto', () => {
  const c = partida();
  c.jogador.vx = 60; c.jogador.vy = 37;
  const lista = Array.from({ length: 40 }, (_, i) => automato(c, Math.cos(i) * (120 + i * 5), Math.sin(i) * (120 + i * 5)));
  const antes = new Map();
  let viradas = 0;
  c.passar(12, (i) => {
    if (i === 300) { c.jogador.vx = -80; c.jogador.vy = 10; }
    for (const e of lista) {
      assert.equal(Math.abs(e.vx) + Math.abs(e.vy), 1);
      const a = antes.get(e);
      if (a && (a.vx !== e.vx || a.vy !== e.vy)) { viradas++; assert.ok(!(a.vx * e.vx + a.vy * e.vy), 'meia-volta'); assert.equal(e.modo, 1, 'sem gesto'); }
      antes.set(e, { vx: e.vx, vy: e.vy });
    }
  });
  assert.ok(viradas > 30, String(viradas));
});

test('todos viram no mesmo estalo; o elite vira duas vezes mais', () => {
  const c = partida();
  c.jogador.vx = 50; c.jogador.vy = 50;
  for (let i = 0; i < 30; i++) automato(c, 200 * Math.cos(i), 160 * Math.sin(i));
  const horas = new Set();
  const modos = new Map();
  c.passar(9, () => { for (const e of c.vivos('automato')) { if (e.modo === 1 && modos.get(e) !== 1) horas.add((c.horda.automatos.relogio % E.estalo).toFixed(2)); modos.set(e, e.modo); } });
  assert.ok(horas.size <= 2, [...horas].join(' '));
});

test('na diagonal ele perde você, mesmo que vocês andem na mesma velocidade; em linha reta, não', () => {
  const v = INIMIGOS.automato.velocidade;
  const longe = (vx, vy) => {
    const c = partida();
    const e = automato(c, -104, 0);
    c.quadro();
    Object.assign(c.jogador, { vx, vy });
    c.passar(8);
    return Math.hypot(e.x - c.jogador.x, e.y - c.jogador.y);
  };
  const reto = longe(v, 0);
  const diagonal = longe(v * Math.SQRT1_2, v * Math.SQRT1_2);
  perto(reto, 104, 12);
  assert.ok(diagonal > 190, String(diagonal));
});

test('parado, você é achado de qualquer lado', () => {
  for (let i = 0; i < 48; i++) {
    const c = partida();
    c.jogador.x = i * 3.7; c.jogador.y = i * 5.3;
    automato(c, c.jogador.x + Math.cos(i * 0.7) * 210, c.jogador.y + Math.sin(i * 0.7) * 210);
    c.passar(11);
    assert.ok(c.jogador.feridas.length > 0, `do lado ${i}`);
  }
});

test('quem corre na frente deles junta uma fila: a maioria fica em uma ou duas ruas, sem se amontoar', () => {
  const c = partida();
  for (let i = 0; i < 24; i++) automato(c, -170 - (i % 6) * 22, (i - 12) * 13);
  c.jogador.vx = 40;
  c.passar(9);
  const ruas = {};
  const lista = c.vivos('automato');
  for (const e of lista) { const r = e.vx ? `y${Math.round(e.y / E.rua)}` : `x${Math.round(e.x / E.rua)}`; ruas[r] = (ruas[r] ?? 0) + 1; }
  const maiores = Object.values(ruas).sort((a, b) => b - a);
  assert.ok(maiores[0] + (maiores[1] ?? 0) >= 18, JSON.stringify(ruas));
  // Uma linha que corta a rua maior pega todos os dela, e ninguém está em cima de ninguém.
  const [rua] = Object.entries(ruas).sort((a, b) => b[1] - a[1])[0];
  const nela = lista.filter((e) => e.vx && `y${Math.round(e.y / E.rua)}` === rua).map((e) => e.x).sort((a, b) => a - b);
  const colados = nela.filter((x, i) => i && x - nela[i - 1] < 10).length; // quem acabou de entrar na rua ainda está achando o seu lugar
  assert.ok(colados <= 2, String(colados));
});

test('empurrado ou levado pela esteira, ele volta para o meio da rua', () => {
  const c = partida();
  const e = automato(c, 200, 0);
  c.passar(0.5);
  e.y += 11;
  c.passar(0.4);
  perto(e.y / E.rua, Math.round(e.y / E.rua), 0.02);
});

test('na parede da horda ele segue reto, e a fila marcada vem pela sua rua', () => {
  const c = partida();
  const e = Object.assign(automato(c, 200, 40), { atravessa: true, marcha: 3, vx: -0.8, vy: 0.6 });
  c.passar(2);
  assert.deepEqual([e.vx, e.vy], [-1, 0]);
  const o = partida({ momentos: [{ em: 0, tipo: 'fila', id: 'automato', quantos: 8 }] });
  o.quadro();
  const oito = o.vivos('automato');
  assert.equal(oito.length, 8);
  assert.ok(new Set(oito.map((a) => Math.round(a.x))).size === 1 || new Set(oito.map((a) => Math.round(a.y))).size === 1);
});

test('derrubar o elite tira a corda de quem está em volta: param, frágeis e mansos, e depois voltam', () => {
  const c = partida();
  const elite = automato(c, 120, 0, { elite: true });
  const perto1 = automato(c, 180, 30);
  const longe = automato(c, 120 + E.corda.raio + 60, 0);
  c.passar(0.2);
  c.danificar(elite, 1e6, 'fogo', 0, 0, 0);
  c.quadro();
  assert.deepEqual([perto1.modo, longe.modo], [3, 0]);
  assert.ok(perto1.manso > 2 && perto1.fragil === E.corda.fragil);
  const { x, y } = perto1;
  c.passar(1);
  assert.deepEqual([perto1.x, perto1.y], [x, y]);
  c.passar(E.corda.tempo);
  assert.deepEqual([perto1.modo === 3, perto1.cor], [false, null]);
  assert.ok(Math.hypot(perto1.x - x, perto1.y - y) > 10);
});

test('preso no meio do gesto, ele não trava; tirado de cena, o elite não para ninguém', () => {
  const c = partida();
  const e = automato(c, 100, 60);
  c.quadro();
  Object.assign(e, { modo: 1, espera: 0.2 });
  c.horda.prender(e, 0.5);
  assert.equal(e.modo, 0);
  const elite = automato(c, 120, 0, { elite: true });
  elite.vivo = false; // dispensado, e não derrubado
  c.quadro();
  assert.equal(e.modo, 0);
});

test('a estreia do Autômato acaba quando ele vira pela primeira vez', () => {
  const c = partida({ momentos: [{ em: 0, tipo: 'solo', id: 'automato', faixa: true }] });
  c.quadro();
  const [e] = c.vivos('automato');
  assert.ok(e.vida > e.vidaMax);
  Object.assign(e, { x: 150, y: 90 });
  c.passar(8);
  assert.deepEqual([e.estreia, e.vida], [false, e.vidaMax]);
  assert.equal(c.mundo.faixas[0], INIMIGOS.automato.faixa[0]);
});

// --- A Torreta

test('atira em cruz e, na vez seguinte, em xis, sempre com 0,9 s de linha no chão', () => {
  const c = partida();
  const e = torreta(c, 120, 10);
  const rumos = [];
  let vistos = null;
  c.passar(5.5, () => {
    const l = c.perigos.lista;
    if (l.length && l[0] !== vistos && !l[0].disparou) { [vistos] = l; rumos.push(l.map((p) => Math.round((Math.atan2(p.y2 - p.y, p.x2 - p.x) * 180) / Math.PI)).sort((a, b) => a - b)); assert.ok(l.every((p) => p.aviso === T.aviso && p.causa === INIMIGOS.torreta)); }
  });
  assert.deepEqual(rumos.slice(0, 3), [[-90, 0, 90, 180], [-135, -45, 45, 135], [-90, 0, 90, 180]]);
  assert.deepEqual([e.x, e.y], [120, 10]);
});

test('o tiro fere você (10) e metade da vida da horda, uma vez só por tiro; elites sentem menos, e o prêmio é seu', () => {
  const c = partida();
  torreta(c, 120, 0);
  const naLinha = Object.assign(c.surgir('goblin', 50, { x: 60, y: 6 }), { velocidade: 0 });
  const noMeio = Object.assign(c.surgir('goblin', 50, { x: 122, y: 4 }), { velocidade: 0 }); // onde as quatro se encontram
  const fora = Object.assign(c.surgir('goblin', 50, { x: 60, y: 50 }), { velocidade: 0 });
  const elite = Object.assign(c.surgir('orc', 1, { x: 180, y: 0 }, { elite: true }), { velocidade: 0 });
  const fraco = Object.assign(c.surgir('goblin', 1, { x: 30, y: 0 }), { velocidade: 0 });
  fraco.vida = fraco.vidaMax * 0.4;
  c.passar(1.1);
  assert.deepEqual(c.jogador.feridas.map((f) => [f.dano, f.causa.nome]).filter((f) => f[1] === 'Torreta'), [[T.dano, 'Torreta']]);
  for (const e of [naLinha, noMeio]) perto(e.vida, e.vidaMax * 0.5);
  assert.equal(fora.vida, fora.vidaMax);
  perto(elite.vida, elite.vidaMax * (1 - T.noForte));
  assert.deepEqual(c.abatidos.map((a) => [a.e, a.fonte]), [[fraco, 'torreta']]);
  assert.ok(c.golpes.every((g) => g.repetido && g.fonte === 'torreta'));
});

test('dois tiros limpam a fila inteira de autômatos que vem pela rua dela', () => {
  const c = partida();
  c.jogador.x = 104;
  const e = torreta(c, 0, 0);
  const fila = Array.from({ length: 10 }, (_, i) => automato(c, -30 - i * 18, 0));
  c.passar(1.3);
  assert.equal(c.golpes.filter((g) => g.fonte === 'torreta').length, 10);
  Object.assign(e, { modo: 0, espera: 0, vez: 0 });
  c.passar(1.1);
  assert.ok(fila.filter((o) => !o.vivo).length >= 8, String(fila.filter((o) => !o.vivo).length));
});

test('derrubada ou presa no aviso, as linhas somem e ela não atira', () => {
  for (const faz of [(c, e) => c.danificar(e, 999, 'fogo', 0, 0, 0), (c, e) => c.horda.prender(e, 0.4), (c, e) => c.horda.suspender(e)]) {
    const c = partida();
    const e = torreta(c, 120, 0);
    c.passar(0.4);
    assert.equal(c.perigos.lista.length, 4);
    faz(c, e);
    assert.equal(c.perigos.lista.length, 0);
    c.passar(1);
    assert.equal(c.golpes.filter((g) => g.fonte === 'torreta').length, 0);
  }
});

test('apagaram só as linhas: ela atira mesmo assim e não trava', () => {
  const c = partida();
  const e = torreta(c, 120, 0);
  c.passar(0.3);
  c.perigos.lista.length = 0;
  c.passar(3.5);
  assert.ok(e.atirou && e.modo !== undefined && c.perigos.lista.length > 0);
});

test('nunca mais de cinco, nem mais de duas mirando; longe de você, ela não gasta tiro', () => {
  const c = partida();
  for (let i = 0; i < 12; i++) if (c.horda.cabe('torreta')) torreta(c, 100 * Math.cos(i * 1.25), 100 * Math.sin(i * 1.25));
  assert.equal(c.vivos('torreta').length, 5);
  let juntas = 0;
  c.passar(8, () => { juntas = Math.max(juntas, c.vivos('torreta').filter((e) => e.modo === 1).length); });
  assert.equal(juntas, T.juntas);
  const o = partida();
  torreta(o, T.acende + 40, 0);
  o.passar(3);
  assert.equal(o.perigos.lista.length, 0);
});

test('nasce no seco, fora das esteiras, longe de você e das outras, no meio de uma rua; e fora da tela, se vinha de fora', () => {
  for (let vez = 0; vez < 60; vez++) {
    const c = partida({ lava: 'oficina' });
    c.jogador.x = vez * 37; c.jogador.y = vez * 53;
    const { x, y } = c.jogador;
    const lista = [];
    for (let i = 0; i < 5; i++) { lista.push(c.surgir('torreta', 1, pontoDeSurgimento(x, y, 0, 0))); }
    c.quadro();
    for (const e of lista) {
      assert.ok(e.plantada && c.mare.seco(e.x, e.y) && !c.esteiras.em(e.x, e.y));
      perto(e.x / E.rua, Math.round(e.x / E.rua), 1e-6);
      assert.ok(Math.abs(e.x - x) > 320 || Math.abs(e.y - y) > 180, 'apareceu à vista');
      for (const o of lista) if (o !== e) assert.ok(Math.hypot(o.x - e.x, o.y - e.y) >= POSTO.entre);
    }
  }
});

test('em cima de você ela se afasta, e se monta sem ferir', () => {
  const c = partida({ lava: 'oficina' });
  const e = c.surgir('torreta', 1, { x: 4, y: 4 });
  c.quadro();
  assert.ok(Math.hypot(e.x - c.jogador.x, e.y - c.jogador.y) >= POSTO.de - 1);
  assert.deepEqual([e.modo, e.manso > 0.5], [5, true]);
});

test('deixada para trás, volta a surgir longe, em chão que serve', () => {
  const c = partida({ lava: 'oficina' });
  const e = torreta(c, 130, 0);
  c.passar(0.5);
  c.jogador.x = -600;
  c.passar(0.1);
  const d = Math.hypot(e.x - c.jogador.x, e.y - c.jogador.y);
  assert.ok(d > 180 && d < 620, String(d));
  assert.ok(c.mare.seco(e.x, e.y) && !c.esteiras.em(e.x, e.y));
  assert.equal(c.perigos.lista.length, 0, 'as linhas não ficam no lugar velho');
});

test('a primeira torreta nasce à vista, atira de pé e só então é uma comum', () => {
  const c = partida({ lava: 'oficina', momentos: [{ em: 0, tipo: 'solo', id: 'torreta', faixa: true }] });
  c.passar(DT * 2);
  const [e] = c.vivos('torreta');
  assert.ok(Math.abs(e.x - c.jogador.x) < 300 && Math.abs(e.y - c.jogador.y) < 180);
  assert.equal(c.mundo.faixas[0], INIMIGOS.torreta.faixa[0]);
  c.danificar(e, e.vidaMax * 5, 'fogo', 0, 0, 0);
  assert.ok(e.vivo);
  let atirou = false;
  c.passar(4, () => { atirou ||= e.modo === 2; });
  assert.deepEqual([atirou, e.estreia, e.vida], [true, false, e.vidaMax]);
});

test('a elite atira os dois jogos seguidos, com linhas mais longas', () => {
  const c = partida();
  torreta(c, 150, 0, { elite: true });
  const horas = [];
  let antes = null;
  c.passar(4, () => { const [p] = c.perigos.lista; if (p && p !== antes) { antes = p; horas.push(c.estado.tempo); perto(Math.hypot(p.x2 - 150, p.y2), T.longeElite, 1e-6); } });
  assert.ok(horas[1] - horas[0] < 1.5, String(horas));
});

// --- As cenas

test('montagem: a prensa surge numa esteira, à vista, solta uma fila de autômatos e, quebrada, chove cristal e para todos', () => {
  for (let vez = 0; vez < 30; vez++) {
    const c = partida({ lava: 'oficina', momentos: [{ em: 0, tipo: 'montagem' }] });
    c.jogador.x += vez * 41; c.jogador.y += vez * 29;
    c.quadro();
    const [e] = c.vivos('prensa');
    assert.ok(e, `sem lugar em ${vez}`);
    assert.ok(c.esteiras.em(e.x, e.y) && c.mare.seco(e.x, e.y));
    assert.ok(Math.abs(e.x - c.jogador.x) < 320 && Math.abs(e.y - c.jogador.y) < 165);
    const { x, y } = e;
    c.passar(5);
    assert.deepEqual([e.x, e.y], [x, y], 'a esteira não a leva');
    const saiu = c.vivos('automato').length;
    assert.ok(saiu >= 3 && saiu <= 5, String(saiu));
    assert.equal(c.jogador.feridas.filter((f) => f.causa === INIMIGOS.prensa).length, 0);
    c.danificar(e, 1e6, 'fogo', 0, 0, 0);
    c.quadro();
    assert.ok(c.mana > 0);
    assert.ok(c.vivos('automato').some((a) => a.modo === 3));
    const antes = c.vivos('automato').length;
    c.passar(4);
    assert.ok(c.vivos('automato').length <= antes);
  }
});

test('ninguém a quebrou: em 25 s ela se desmonta, sem prêmio; e o guardião a leva embora', () => {
  const c = partida({ lava: 'oficina', momentos: [{ em: 0, tipo: 'montagem' }] });
  let maior = 0;
  c.passar(P.dura + 0.5, () => { for (const a of c.vivos('automato')) a.fase = 0; maior = Math.max(maior, c.horda.prensas.soltos); });
  assert.deepEqual([c.vivos('prensa').length, c.mana, c.horda.prensas.agora], [0, 0, null]);
  assert.ok(maior > 15 && maior <= P.quantos);
  const o = partida({ momentos: [{ em: 0, tipo: 'montagem' }] }); // também num andar sem esteiras
  o.passar(1);
  assert.equal(o.vivos('prensa').length, 1);
  o.mundo.chefes.push({});
  o.passar(0.1);
  assert.equal(o.vivos('prensa').length, 0);
});

test('a torreta também serve contra a prensa', () => {
  const c = partida();
  c.jogador.x = 100;
  const e = c.horda.prensas.erguer(-60, 0, 1, 0);
  torreta(c, 60, 0);
  c.passar(1.1);
  perto(e.vida, e.vidaMax * (1 - T.noForte));
});

test('apagão: dura de 6 a 8 s, traz torretas para perto, escurece só a horda, e a luz volta com a corda acabada', () => {
  const c = partida({ lava: 'oficina', momentos: [{ em: 0, tipo: 'apagao' }] });
  for (let i = 0; i < 20; i++) automato(c, 260 + i, i * 8);
  c.quadro();
  const m = c.momentos.daOficina;
  assert.equal(c.vivos('torreta').length, APAGAO.torretas);
  c.passar(1.5);
  for (const e of c.vivos('torreta')) { assert.ok(Math.abs(e.x - c.jogador.x) < 326 && Math.abs(e.y - c.jogador.y) < 186); assert.equal(c.horda.escuro(e), 0xffffff); }
  const longe = Object.assign(automato(c, 300, 0), {});
  const colado = automato(c, 20, 0);
  assert.notEqual(c.horda.escuro(longe), 0xffffff);
  assert.equal(c.horda.escuro(colado), 0xffffff);
  let dura = 1.5;
  while (m.escuro >= 0 && dura < 12) { c.quadro(); dura += DT; }
  assert.ok(dura >= 6 && dura <= 8, String(dura));
  assert.equal(c.horda.escuro, null);
  assert.ok(c.vivos('automato').filter((e) => e.modo === 3).length > 5);
});

test('o guardião no meio do apagão acende tudo; os cabos ficam até o fim do andar, também para quem volta no meio dele', () => {
  const c = partida({ momentos: [{ em: 0, tipo: 'apagao' }, { em: 1, tipo: 'cabos' }] });
  c.passar(2);
  c.mundo.chefes.push({});
  c.quadro();
  assert.deepEqual([c.momentos.daOficina.escuro, c.horda.escuro, c.momentos.daOficina.ligados], [-1, null, true]);
  const o = partida({ momentos: [{ em: 1, tipo: 'cabos' }] });
  o.momentos.pular(100);
  assert.equal(o.momentos.daOficina.ligados, true);
  o.momentos.entrarNoAndar({ momentos: [] });
  assert.equal(o.momentos.daOficina.ligados, false);
});

// --- Justiça: a 81, 90 e 99 px/s, com 0,2 s de reação e sem a esquiva

const RUMOS = [...Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]), [0, 0]];
/** Uma pessoa: a cada golpe avisado ela olha, reage em 0,2 s e escolhe um rumo. Devolve a parte das vezes em que existe uma escolha que a deixa inteira. */
function justica(v, vezes, montar, dura, lava) {
  let ok = 0;
  const { random } = Math;
  for (let i = 0; i < vezes; i++) {
    const passa = RUMOS.some((r) => {
      let n = (i + 1) * 7919;
      Math.random = () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
      const c = partida({ lava });
      const antes = RUMOS[i % 16];
      c.jogador.x += i * 47; c.jogador.y += i * 31;
      c.jogador.soMarcas = true; // esbarrar num comum não é golpe avisado
      c.jogador.vx = antes[0] * v; c.jogador.vy = antes[1] * v;
      montar(c);
      let viu;
      c.passar(dura, () => { if (viu === undefined && c.perigos.lista.length) viu = c.estado.tempo; if (viu !== undefined && c.estado.tempo >= viu + 0.2) { c.jogador.vx = r[0] * v; c.jogador.vy = r[1] * v; } });
      return !c.jogador.feridas.some((f) => f.causa === INIMIGOS.torreta);
    });
    if (passa) ok++;
  }
  Math.random = random;
  return ok / vezes;
}
const emVolta = (c, a, d) => [c.jogador.x + Math.cos(a) * d, c.jogador.y + Math.sin(a) * d];
const golpes = {
  'uma cruz': [(c) => { torreta(c, ...emVolta(c, Math.random() * 6.28, 60 + Math.random() * 120)); }, 1.1],
  'um xis': [(c) => { torreta(c, ...emVolta(c, Math.random() * 6.28, 60 + Math.random() * 120), { vez: 1 }); }, 1.1],
  'colada em você': [(c) => { torreta(c, ...emVolta(c, Math.random() * 6.28, 24), { vez: c.jogador.x & 1 }); }, 1.1],
  'duas torretas': [(c) => { for (let i = 0; i < 2; i++) torreta(c, ...emVolta(c, Math.random() * 6.28, 60 + Math.random() * 120), { vez: i }); }, 1.8],
  'a elite, dois jogos': [(c) => { torreta(c, ...emVolta(c, Math.random() * 6.28, 70 + Math.random() * 120), { elite: true }); }, 2.3],
};
test('todo tiro tem saída sem a esquiva, para uma torreta, duas, a elite e a que nasceu ao lado', () => {
  const linhas = [];
  for (const [nome, [montar, dura]] of Object.entries(golpes)) {
    const r = [81, 90, 99].map((v) => justica(v, 48, montar, dura, null));
    linhas.push(`${nome}: ${r.map((q) => `${Math.round(q * 100)}%`).join(', ')}`);
  }
  if (process.env.MOSTRA) console.log(linhas.join('\n'));
  assert.ok(linhas.every((l) => !/ \d\d?%/.test(l)), linhas.join('\n'));
});

/** Quem joga de verdade: a cada 0,1 s procura, entre 16 rumos e ficar parado, um que não fira pelos próximos 0,9 s. Só vê o que está marcado. */
function pilotar(c, v) {
  const { jogador } = c;
  const fila = [];
  let resta = 0;
  return () => {
    if ((resta -= DT) <= 0) {
      resta = 0.1;
      let melhor = -Infinity; let rumo = [0, 0];
      for (const r of RUMOS) {
        let nota = r[0] || r[1] ? -0.5 : 0; // sem motivo, ninguém anda
        let { x, y } = jogador;
        for (let k = 0; k < 11; k++) {
          const t = (k + 1) * 0.1;
          const [ux, uy] = k < 2 ? fila[fila.length - 2 + k]?.[1] ?? [jogador.vx / v, jogador.vy / v] : r; // as ordens já dadas ainda valem por 0,2 s
          const leva = c.esteiras.em(x, y + 6); // a esteira também leva quem joga
          x += (ux * v + (leva ? leva.ux * leva.v : 0)) * 0.1; y += (uy * v + (leva ? leva.uy * leva.v : 0)) * 0.1;
          for (const p of c.perigos.lista) {
            const dx = p.x2 - p.x; const dy = p.y2 - p.y; const m = Math.hypot(dx, dy);
            const k = Math.max(0, Math.min(1, ((x - p.x) * dx + (y - p.y) * dy) / (m * m)));
            if (Math.hypot(x - p.x - dx * k, y - p.y - dy * k) < p.largura / 2 + 9) nota -= p.t + t > p.aviso ? 20 : 1;
          }
          if (c.mare.emLava(x, y + 6)) nota -= 30 + 3 * c.mare.beira(x, y + 6);
          if ((c.mare.fase === 'aviso' || c.mare.fase === 'sobe') && c.mare.vaiAlagar(x, y + 6) && t > 0.3) nota -= 8;
          for (const e of c.horda.vivos) if (e.vivo && !(e.manso > 0) && Math.hypot(e.x + e.vx * 52 * t - x, e.y + e.vy * 52 * t - y) < e.raio + 10) nota -= 14;
        }
        if (nota > melhor) { melhor = nota; rumo = r; }
      }
      fila.push([c.estado.tempo + 0.2, rumo]);
    }
    while (fila.length && fila[0][0] <= c.estado.tempo) { const [, r] = fila.shift(); jogador.vx = r[0] * v; jogador.vy = r[1] * v; }
  };
}
test('as cenas têm rota: quem vê o que está marcado, reage em 0,2 s e não esquiva, não leva tiro, quase não pisa na lava, e esbarra em poucos autômatos mesmo sem derrubar nenhum', () => {
  const cenas = {
    montagem: [(c) => c.momentos.agir({ tipo: 'montagem' }), 12],
    apagao: [(c) => c.momentos.agir({ tipo: 'apagao' }), 8.5],
    fila: [(c) => c.momentos.agir({ tipo: 'fila', id: 'automato', quantos: 10 }), 12],
  };
  const linhas = [];
  let mau = false;
  for (const [nome, [montar, dura]] of Object.entries(cenas)) {
    for (const v of [81, 90, 99]) {
      let marcados = 0; let esbarroes = 0;
      for (let i = 0; i < 14; i++) {
        const c = partida({ lava: 'oficina' });
        Object.assign(c.jogador, c.mare.secoPerto(c.jogador.x + i * 61, c.jogador.y + i * 37, 90, 14)); // ninguém começa dentro de um canal
        montar(c);
        c.passar(dura, pilotar(c, v));
        for (const f of c.jogador.feridas) if (f.causa === INIMIGOS.automato) esbarroes++; else marcados++;
      }
      linhas.push(`${nome} a ${v}: ${(marcados / 14).toFixed(2)} tiros ou lava, ${(esbarroes / 14).toFixed(2)} esbarrões`);
      mau ||= marcados / 14 > 0.25 || esbarroes / 14 > 1.2;
    }
  }
  if (process.env.MOSTRA) console.log(linhas.join('\n'));
  assert.ok(!mau, linhas.join('\n'));
});

// --- Custo, desenho e registro

test('nada é criado na luta comum, e 295 autômatos com 5 torretas custam pouco', () => {
  const c = partida({ lava: 'oficina' });
  c.torreta = c.surgir('torreta', 1, { x: 130, y: 0 });
  c.passar(0.1); // a primeira torreta prepara o desenho dos tiros
  let criados = 0;
  c.add.image = c.add.graphics = () => { criados++; return imagem; };
  for (let i = 0; i < 4; i++) c.surgir('torreta', 1, { x: 200 * Math.cos(i), y: 200 * Math.sin(i) });
  while (c.horda.vagas) automato(c, (Math.random() - 0.5) * 640, (Math.random() - 0.5) * 360);
  c.jogador.ferir = () => false;
  const { danificar } = c;
  c.danificar = (e, ...r) => { danificar(e, ...r); e.vida = e.vidaMax; e.vivo = true; };
  const t0 = performance.now();
  c.passar(10, () => { c.jogador.vx = Math.cos(c.estado.tempo) * 60; c.jogador.vy = Math.sin(c.estado.tempo) * 60; c.horda.desenhar(); c.momentos.desenhar(c.estado.tempo); });
  const ms = (performance.now() - t0) / 600;
  if (process.env.MOSTRA) console.log(`${ms.toFixed(3)} ms por quadro`);
  assert.equal(criados, 0);
  assert.ok(ms < 5, String(ms));
});

test('todo quadro pedido existe na folha da Oficina', () => {
  const quadros = new Set();
  const c = partida({ lava: 'oficina', quadros, momentos: [{ em: 0.5, tipo: 'apagao' }, { em: 1, tipo: 'montagem' }, { em: 2, tipo: 'cabos' }] });
  for (let i = 0; i < 24; i++) automato(c, 150 * Math.cos(i), 150 * Math.sin(i), { elite: i === 5 });
  torreta(c, 90, 0, { elite: true });
  torreta(c, -90, 0);
  c.passar(14, (i) => { if (i === 500) { const [e] = c.vivos('prensa'); if (e) { e.vida = e.vidaMax * 0.2; } } if (i === 600) { const [e] = c.vivos('prensa'); if (e) c.danificar(e, 1e6, 'fogo', 0, 0, 0); } c.horda.desenhar(); c.momentos.desenhar(c.estado.tempo); });
  const feitos = new Set(nomesDesenhados('oficina'));
  const daqui = [...quadros].filter((q) => /^(automato|torreta|prensa|cabo)_/.test(q));
  assert.ok(daqui.length > 50, String(daqui.length));
  assert.deepEqual(daqui.filter((q) => !feitos.has(q)), []);
});

test('fichas, faixas, fontes, cores e nomes da Oficina existem', () => {
  const oficina = FORJA.find((a) => a.id === 'oficina');
  for (const m of oficina.momentos) { assert.ok(m.tipo === 'quietude' || typeof partida().momentos[m.tipo] === 'function', m.tipo); if (m.tipo !== 'quietude') assert.ok(nomeDaCena(m), m.tipo); }
  for (const id of ['automato', 'torreta']) { assert.equal(INIMIGOS[id].faixa.length, 3); assert.ok(INIMIGOS[id].mostra); assert.ok(PEDACOS[id]); }
  assert.ok(PEDACOS.prensa);
  for (const f of Object.values(FAIXAS_DA_OFICINA)) assert.ok(f.length === 3 && !/[—…]|[A-ZÀ-Ú]{3}/.test(f[0] + f[1]));
  assert.equal(OUTRAS_FONTES.torreta.icone, 'icone_torreta');
  assert.deepEqual(elementosDaFonte('torreta'), ['fogo']);
});
