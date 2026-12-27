import test from 'node:test';
import assert from 'node:assert/strict';
import { Urso } from '../src/chefes/Urso.js';
import { Serpente } from '../src/chefes/Serpente.js';
import { Barreiras } from '../src/entidades/Barreiras.js';
import { CHEFES, AVISO_MINIMO, ATAQUES_DE_EVENTO } from '../src/dados/chefes.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { SONS } from '../src/dados/sons.js';
import { tocaPerigo, raioDoAnel, fimDoPerigo } from '../src/sistemas/perigo.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { passoNoGelo } from '../src/sistemas/gelo.js';
import { embalo, haSaida } from '../ferramentas/saida.js';
globalThis.Phaser ??= { TintModes: { MULTIPLY: 0, FILL: 1 } };

const U = CHEFES.urso;
const S = CHEFES.serpente;
const AVISO_NO_GELO = 0.95; // a regra da casa nas Geleiras
const CORPO = 5;
const DT = 1 / 60;
const CLASSES = { urso: Urso, serpente: Serpente };
const sorte = (a, b) => a + Math.random() * (b - a);

/** Cena falsa: chefe e barreiras de verdade, com desenhos e sons de mentira. */
function luta(id, { ciclo = 0, d = 100, a = sorte(0, 6.28), vida = 1, evento = null, piso = 'gelo', ilha = null } = {}) {
  const tudo = new Proxy(() => tudo, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : tudo) });
  const sprite = () => { const s = { visivel: true }; return new Proxy(s, { get: (o, k) => (k in o ? o[k] : (...v) => { if (k === 'setVisible') o.visivel = v[0]; if (k === 'destroy') o.fim = true; return new Proxy(o, { get: () => () => tudo }); }), set: (o, k, v) => { o[k] = v; return true; } }); };
  const cena = {
    estado: Object.assign(criarEstado('asahi'), { andar: id === 'urso' ? 5 : 6, tempo: 10 }), efeitos: tudo, especial: { ritmoDe: () => 1 }, lista: [], frageis: [], quebradas: [], feridos: [],
    add: { image: sprite, graphics: () => tudo }, dicas: { vistas: [], mostrar(k) { this.vistas.push(k); } },
    jogador: { x: 0, y: 0, vx: 0, vy: 0, esquivando: 0, dir: { x: 0, y: 0 }, golpes: 0, ferir() { this.golpes++; return true; } },
    horda: { vivos: [], criar: (_, x, y) => ({ x, y, vivo: true, vida: 1000, vidaMax: 1000, raio: CHEFES[id].raio, tipo: CHEFES[id], lento: 0, fase: 0, sprite: sprite() }), noCirculo() {}, naFaixa() {}, fragilizar: (e, tempo, forca) => cena.frageis.push({ e, tempo, forca }) },
    danificar: (e, dano, fonte) => cena.feridos.push({ e, dano, fonte }),
    projeteis: { ativos: [], apagarDe() {}, disparar() {} },
    chao: { em: () => piso, ilhaEm: () => (cena.quebradas.length ? null : ilha), ilhaPerto: () => ilha, quebrarIlha: (i) => cena.quebradas.push(i) },
  };
  cena.perigos = {
    criar: (p) => { const q = { t: -(p.atraso ?? 0), aviso: 0.8, ativo: 0.15, dano: 0, ...p }; cena.lista.push(q); return q; },
    get lista() { return cena.lista; }, apagarDe: (dono) => { cena.lista = cena.lista.filter((p) => p.dono !== dono); },
  };
  cena.barreiras = new Barreiras(cena);
  const chefe = new CLASSES[id](cena, id, { ciclo, evento });
  /** Um quadro do jogo, na ordem de Jogo.avancar. */
  cena.quadro = () => {
    cena.estado.tempo += DT;
    chefe.avancar(DT);
    cena.barreiras.avancar(DT, true);
    for (const p of [...cena.lista]) { p.t += DT; if (!p.disparou && p.t >= p.aviso) { p.disparou = true; p.aoDisparar?.(p); } }
    cena.lista = cena.lista.filter((p) => p.t < fimDoPerigo(p));
  };
  cena.correr = (s) => { for (let i = 0; i < Math.round(s * 60); i++) cena.quadro(); };
  /** Pula a chegada e põe você à distância pedida. */
  cena.lista.length = 0;
  chefe.chegando = 0;
  chefe.e.intocavel = false;
  chefe.agenda.length = 0;
  chefe.submersa = 0;
  chefe.espera = 1e9;
  Object.assign(chefe.e, { x: 0, y: 0, vida: 1000 * vida });
  Object.assign(cena.jogador, { x: Math.cos(a) * d, y: Math.sin(a) * d });
  return { cena, chefe };
}

/** Em quantas tentativas há saída, entrando no golpe no topo do gelo e com 0,2 s de reação. */
function saidas(id, ataque, vezes, { de = 80, ate = 250, corpo = true, antes = null, livrar = null, ...resto } = {}) {
  let ok = 0;
  for (let k = 0; k < vezes; k++) {
    const { cena, chefe } = luta(id, { d: sorte(de, ate), ciclo: 1, ...resto });
    antes?.(cena, chefe);
    cena.lista.length = 0;
    const { jogador } = cena;
    const { dir, ...v } = embalo(90);
    const heroi = { x: jogador.x, y: jogador.y, ...v };
    chefe[ataque]();
    const onde = { x: chefe.e.x, y: chefe.e.y };
    const julgar = (l) => l.splice(0).map((p) => ({ ...p, dano: p.dano || (p.fraca ? 1 : 0) }));
    const perigos = julgar(cena.lista);
    const fila = chefe.agenda.filter((m) => m.falta < 1.5 && m.falta > 0.3).map((m) => ({ falta: m.falta, mirar: (c) => { Object.assign(jogador, { x: c.x, y: c.y, vx: c.vx, vy: c.vy }); Object.assign(chefe.e, onde); m.faz(); return julgar(cena.lista); } }));
    const proibido = corpo ? (x, y) => Math.hypot(x - onde.x, y - onde.y) < CHEFES[id].raio + 6 : null;
    if (haSaida({ perigos, heroi, dir, proibido, livrar: livrar?.(cena, perigos) ?? ((p) => cena.barreiras.desviar(p)), fila })) ok++;
  }
  return ok / vezes;
}
const quase = (id, ataque, vezes, resto) => { const f = saidas(id, ataque, vezes, resto); assert.ok(f >= 0.99 || (1 - f) * vezes <= 1, `${ataque}: saída em ${(f * 100).toFixed(1)}%`); };

test('fichas: poses, sons, avisos e exatamente um ataque da segunda volta', () => {
  for (const id of ['urso', 'serpente']) {
    const d = CHEFES[id];
    assert.equal(d.ataques.filter((a) => a.ciclo === 1).length, 1);
    assert.equal(INIMIGOS[id], undefined);
    for (const { id: ataque } of d.ataques) {
      assert.ok(d[ataque].aviso >= AVISO_NO_GELO, ataque);
      assert.ok(nomesDaPose(id, `${ataque}_aviso`)?.length >= 2 && nomesDaPose(id, ataque)?.length >= 2, ataque);
      assert.ok(SONS[`chefe_${ataque}`], `som de ${ataque}`);
      const { cena, chefe } = luta(id, { ciclo: 1, vida: 0.2 });
      for (const [x, y] of [[90, 0], [0, 90], [-90, 60]]) cena.barreiras.erguer(x, y);
      chefe[ataque]();
      for (const m of chefe.agenda.splice(0)) if (m.falta < 1) m.faz();
      assert.ok(cena.lista.length && chefe.ocupado >= 0.95, ataque);
      for (const p of cena.lista) assert.ok(p.aviso >= AVISO_MINIMO && p.aviso >= AVISO_NO_GELO, ataque);
    }
    assert.ok(nomesDaPose(id, d.tombo)?.length >= 2);
  }
  assert.ok(ATAQUES_DE_EVENTO.degelo.aviso >= AVISO_NO_GELO);
});

test('sempre há dois ataques ou mais para escolher, em qualquer distância, fase e volta', () => {
  for (const id of ['urso', 'serpente']) for (const ciclo of [0, 1]) for (const vida of [1, 0.55, 0.28, 0.1]) for (const d of [35, 89, 120, 141, 250]) {
    const { chefe } = luta(id, { ciclo, vida, d });
    assert.ok(chefe.opcoes().length >= 2, `${id} ${vida} ${d}`);
    chefe.atravessou = chefe.relogio;
    assert.ok(chefe.opcoes().length >= 2, `${id} sem travessia`);
  }
});

test('todo golpe do Urso tem saída entrando no gelo a 1,4 da sua velocidade', () => {
  quase('urso', 'patada', 60, { ate: 140 });
  quase('urso', 'patada', 60, { ate: 140, vida: 0.5 });
  quase('urso', 'investida', 60, { corpo: false });
  quase('urso', 'teto', 200);
  quase('urso', 'rugido', 40);
  quase('urso', 'muro', 40, { antes: (cena, chefe) => { chefe.erguerArco(chefe.anguloDaHeroina()); chefe.erguerArco(chefe.anguloDaHeroina() + 1); } });
});

test('todo golpe da Serpente tem saída entrando no gelo a 1,4 da sua velocidade', () => {
  quase('serpente', 'mergulho', 200, { corpo: false });
  quase('serpente', 'travessia', 200, { corpo: false });
  quase('serpente', 'jatos', 60);
  quase('serpente', 'aperto', 25, { corpo: false });
});

const parede = (cena, p, desde) => {
  const n = S.travessia;
  cena.barreiras.segmento({ ...p, largura: n.largura, vaos: n.vaos.map((v) => v + n.cabeca), meia: n.meia, tempo: 99 });
  return (q, t) => t >= desde && cena.barreiras.desviar(q);
};

test('a cruz tem saída mesmo com o primeiro corpo já de pé', () => {
  quase('serpente', 'cruz', 60, { corpo: false, livrar: (cena, [p]) => parede(cena, p, S.cruz.aviso) });
});

test('com o corpo fora, os Jatos ainda têm saída dos dois lados da parede', () => {
  // A cabeça está na ponta da parede, e você a até 120 px do ponto por onde ela passou.
  quase('serpente', 'jatos', 60, { de: 90, ate: 230, a: sorte(-0.5, 0.5), livrar: (cena) => parede(cena, { x: 0, y: 0, x2: 580, y2: 0 }, 0) });
});

test('o Degelo absorvido tem saída', () => {
  quase('urso', 'absorvido', 60, { evento: 'degelo', ate: 200 });
});

test('a luta do Urso abre com a parede e a corrida contra ela', () => {
  const { cena, chefe } = luta('urso', { d: 200, a: 0 });
  chefe.espera = 0;
  cena.quadro();
  assert.equal(chefe.ultimo, 'patada');
  cena.correr(1.2);
  assert.equal(cena.barreiras.quantos, 4);
  while (chefe.ultimo === 'patada') cena.quadro();
  assert.equal(chefe.ultimo, 'investida');
  cena.correr(2);
  assert.ok(chefe.tombada > 0, 'ele devia ter batido num dos blocos');
  assert.deepEqual([cena.frageis[0].tempo, cena.frageis[0].forca], [2.2, 0.35]);
  assert.equal(cena.barreiras.quantos, 3, 'o bloco se parte');
  cena.correr(2.3);
  assert.ok(chefe.tombada <= 0, 'e ele se levanta');
  assert.ok(cena.dicas.vistas.includes('patada'));
});

test('a investida e a faixa acabam no bloco; sem bloco, vão mais longe no gelo', () => {
  const fim = (opcoes, bloco) => {
    const { cena, chefe } = luta('urso', { d: 200, a: 0, ...opcoes });
    if (bloco) cena.barreiras.erguer(...bloco);
    chefe.investida();
    const [p] = cena.lista;
    cena.jogador.y = 200; // fora do caminho
    for (let i = 0; i < 240 && !(i > 90 && !chefe.arranque); i++) cena.quadro();
    return { faixa: p.x2, parou: chefe.e.x, caiu: cena.frageis.length === 1 };
  };
  const neve = fim({ piso: 'firme' });
  const gelo = fim({});
  assert.equal(Math.round(neve.faixa), U.investida.distancia);
  assert.equal(Math.round(gelo.faixa - neve.faixa), U.investida.noGelo);
  assert.ok(!neve.caiu && !gelo.caiu);
  // O corpo inteiro cabe na faixa que avisou: nada de golpe fora do desenho.
  assert.ok(Math.abs(gelo.parou + U.investida.largura / 2 - gelo.faixa) < 8);
  const batida = fim({}, [150, 10]);
  assert.ok(batida.caiu && batida.faixa < 150 && batida.parou < 150 - 18);
  assert.ok(!fim({}, [150, 60]).caiu, 'bloco fora da faixa não segura');
});

test('com pouca vida ele corre até três vezes, e um bloco encerra a sequência', () => {
  const { cena, chefe } = luta('urso', { d: 200, a: 0, vida: 0.2 });
  let faixas = 0;
  const criar = cena.perigos.criar;
  cena.perigos.criar = (p) => { if (p.fraca) faixas++; return criar(p); };
  chefe.investida();
  for (let i = 0; i < 480; i++) { Object.assign(cena.jogador, { x: chefe.e.x + 150, y: chefe.e.y + 60 }); cena.quadro(); }
  assert.equal(faixas, 3);
  faixas = 0;
  cena.jogador.x = chefe.e.x + 200; cena.jogador.y = chefe.e.y;
  cena.barreiras.erguer(chefe.e.x + 120, chefe.e.y);
  chefe.investida();
  cena.correr(6);
  assert.equal(faixas, 1);
});

test('andando, o Urso não passa entre dois blocos; você passa', () => {
  const { cena, chefe } = luta('urso', { d: 200, a: 0 });
  chefe.erguerArco(0);
  chefe.e.x = 90;
  for (let i = 0; i < 300; i++) cena.quadro();
  assert.ok(chefe.e.x < 145, `passou: ${chefe.e.x}`);
  const j = Object.assign(cena.jogador, { x: 200, y: 0, dir: { x: -1, y: 0 } });
  for (let i = 0; i < 80; i++) { j.vx = -90; j.vy = 0; j.x -= 1.5; cena.barreiras.avancar(DT, true); }
  assert.ok(j.x < 110, `ficou: ${j.x}`);
});

test('blocos: doze no máximo, nunca em cima de você nem colados, e duram 12 s', () => {
  const { cena } = luta('urso', { d: 0 });
  const { barreiras } = cena;
  assert.equal(barreiras.erguer(20, 0), null);
  for (let i = 0; i < 30; i++) { assert.ok(barreiras.erguer(100 + i * 60, 0)); cena.estado.tempo += 0.01; }
  assert.equal(barreiras.quantos, 12);
  assert.equal(barreiras.blocos.filter((b) => b.vivo).length, 12);
  assert.ok(!barreiras.blocos.some((b) => b.vivo && b.x === 100), 'o mais velho derrete');
  assert.equal(barreiras.erguer(100 + 29 * 60 + 40, 0), null, 'colado em outro');
  cena.estado.tempo += 12.1;
  barreiras.avancar(DT, true);
  assert.equal(barreiras.quantos, 0);
});

/** Anda a esmo e depois insiste em ir embora, sempre para o mesmo lado. Diz a que distância do começo chegou. */
function passear(cena, passos) {
  const { jogador: j, barreiras } = cena;
  let longe = 0;
  let dentro = 0;
  for (let i = 0; i < passos; i++) {
    if (i % 25 === 0 && i <= passos - 240) { const a = Math.floor(Math.random() * 8) * (Math.PI / 4); j.dir = { x: Math.cos(a), y: Math.sin(a) }; }
    passoNoGelo(j, j.dir.x, j.dir.y, 90, DT);
    j.x += j.vx * DT;
    j.y += j.vy * DT;
    barreiras.avancar(DT, true);
    if (!barreiras.cabe(j.x, j.y, 0)) dentro++;
    longe = Math.max(longe, Math.hypot(j.x, j.y));
    assert.ok(Number.isFinite(j.x + j.y + j.vx + j.vy));
  }
  return { longe, dentro };
}

test('nada prende você: nem dois blocos, nem uma roda deles, nem o corpo com as passagens', () => {
  for (let k = 0; k < 20; k++) {
    const { cena } = luta('urso', { d: 0 });
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; cena.barreiras.erguer(Math.cos(a) * 100, Math.sin(a) * 100); }
    cena.estado.tempo -= 5; // para não derreterem durante o passeio
    const { longe, dentro } = passear(cena, 1000);
    assert.ok(longe > 130, `ficou na roda: ${longe}`);
    assert.ok(dentro < 30, `${dentro} quadros dentro de um bloco`);
  }
  // Entre dois blocos, insistindo numa direção só, sempre se sai.
  for (let q = 0; q < 8; q++) {
    const { cena } = luta('urso', { d: 0 });
    cena.jogador.x = 200;
    cena.barreiras.erguer(0, 31); cena.barreiras.erguer(0, -31);
    const a = q * (Math.PI / 4);
    const j = Object.assign(cena.jogador, { x: 0, y: 0, dir: { x: Math.cos(a), y: Math.sin(a) } });
    for (let i = 0; i < 180; i++) { passoNoGelo(j, j.dir.x, j.dir.y, 90, DT); j.x += j.vx * DT; j.y += j.vy * DT; cena.barreiras.avancar(DT, true); }
    assert.ok(Math.hypot(j.x, j.y) > 60, `preso indo para ${q}`);
  }
});

test('o corpo da Serpente segura fora das passagens e deixa passar nelas; a esquiva passa por cima', () => {
  const cruzar = (x, esquiva = 0) => {
    const { cena } = luta('serpente', { d: 0 });
    cena.barreiras.segmento({ x: 0, y: 0, x2: 580, y2: 0, largura: 34, vaos: [240, 400], meia: 32, tempo: 6 });
    const j = Object.assign(cena.jogador, { x, y: 60, vx: 0, vy: 0, dir: { x: 0, y: -1 }, esquivando: esquiva });
    for (let i = 0; i < 90; i++) { passoNoGelo(j, 0, -1, 90, DT); j.y += j.vy * DT; j.x += j.vx * DT; cena.barreiras.avancar(DT, true); }
    return j.y < -30;
  };
  for (const x of [240, 400, 215, 425]) assert.ok(cruzar(x), `passagem em ${x}`);
  for (const x of [100, 200, 320, 500]) assert.ok(!cruzar(x), `parede em ${x}`);
  assert.ok(cruzar(100, 1));
});

test('a horda também é barrada, menos quem voa e os chefes', () => {
  const { cena } = luta('urso', { d: 300 });
  const b = cena.barreiras.erguer(0, 0);
  const alvo = (tipo) => ({ x: 6, y: 0, raio: 8, tipo, serie: 1 });
  const todos = [alvo({}), alvo({ voa: true }), alvo({ chefe: true })];
  cena.horda.noCirculo = (_x, _y, _r, fn) => todos.forEach(fn);
  for (let i = 0; i < 20; i++) cena.barreiras.avancar(DT);
  assert.ok(Math.hypot(todos[0].x - b.x, todos[0].y - b.y) > 20);
  assert.deepEqual([todos[1].x, todos[2].x], [6, 6]);
});

test('na ilha a Serpente encalha e a ilha vira gelo; no gelo, ela mergulha de novo conforme a vida', () => {
  const ilha = { indice: 3 };
  const { cena, chefe } = luta('serpente', { d: 100, ilha, vida: 0.2 });
  chefe.espera = 0;
  cena.quadro();
  assert.equal(chefe.ultimo, 'mergulho', 'com ilha por perto, abre por baixo');
  chefe.espera = 1e9;
  cena.correr(1.9);
  assert.deepEqual(cena.quebradas, [ilha]);
  assert.ok(chefe.tombada > 0 && !chefe.e.intocavel);
  assert.deepEqual([cena.frageis[0].tempo, cena.frageis[0].forca], [2.5, 0.35]);
  assert.equal(chefe.agenda.length, 0, 'encalhar encerra a sequência');
  for (const [vida, vezes] of [[1, 1], [0.5, 2], [0.2, 3]]) {
    const l = luta('serpente', { d: 100, vida });
    let golpes = 0;
    const criar = l.cena.perigos.criar;
    l.cena.perigos.criar = (p) => { golpes++; return criar(p); };
    l.chefe.fazer('mergulho');
    l.chefe.atacar = () => {};
    l.cena.correr(8);
    assert.equal(golpes, vezes);
    assert.ok(!l.chefe.e.intocavel);
  }
  assert.equal(luta('serpente', { d: 100 }).chefe.abriu, false);
});

test('embaixo da água por no máximo 2 s de cada vez, e sempre volta a poder ser ferida', () => {
  for (const { id } of S.ataques) for (const vida of [1, 0.5, 0.2]) {
    const { cena, chefe } = luta('serpente', { ciclo: 1, vida });
    chefe.fazer(id);
    chefe.atacar = () => {};
    let seguido = 0;
    let pior = 0;
    for (let i = 0; i < 60 * 12; i++) { cena.quadro(); seguido = chefe.e.intocavel ? seguido + DT : 0; pior = Math.max(pior, seguido); }
    assert.ok(pior <= 2, `${id}: ${pior.toFixed(2)} s`);
    assert.ok(!chefe.e.intocavel && chefe.submersa === 0 && !cena.barreiras.segmentos.some((s) => s.vivo), id);
  }
  // Interrompida no meio, com o golpe apagado, ela também volta.
  const { cena, chefe } = luta('serpente');
  chefe.fazer('mergulho');
  cena.correr(0.5);
  chefe.agenda.length = 0;
  cena.lista.length = 0;
  chefe.espera = 1e9;
  cena.correr(3);
  assert.ok(!chefe.e.intocavel);
});

test('a chegada é por baixo, e longe demais ela mergulha em vez de pular', () => {
  const { cena } = luta('serpente');
  const nova = new Serpente(cena, 'serpente', {});
  assert.ok(nova.e.intocavel && nova.submersa > 0);
  assert.equal(nova.alturaDaChegada(1), 0);
  const { cena: c, chefe } = luta('serpente', { d: 600 });
  c.quadro();
  assert.equal(chefe.ultimo, 'mergulho');
  assert.equal(chefe.chegando, 0);
  chefe.espera = 1e9;
  c.correr(1.9);
  assert.ok(Math.hypot(chefe.e.x - c.jogador.x, chefe.e.y - c.jogador.y) < 5);
});

test('o corpo da Travessia fica 6 s, com um só ataque de Jatos, e outra só depois de 10', () => {
  const { cena, chefe } = luta('serpente', { d: 100 });
  const feitos = [];
  const fazer = chefe.fazer.bind(chefe);
  chefe.fazer = (id) => { feitos.push(id); fazer(id); };
  chefe.fazer('travessia');
  chefe.atacar = () => {};
  assert.ok(!chefe.opcoes().includes('travessia'));
  cena.correr(1.2);
  const parede = cena.barreiras.segmentos.find((s) => s.vivo);
  assert.ok(parede && !chefe.e.intocavel);
  // A cabeça está na ponta do corpo, a 130 px de onde você estava.
  assert.ok(Math.abs(Math.hypot(chefe.e.x - cena.jogador.x, chefe.e.y - cena.jogador.y) - S.travessia.cabeca) < 2);
  cena.correr(5.7);
  assert.ok(parede.vivo);
  cena.correr(0.4);
  assert.ok(!parede.vivo && chefe.ocupado <= 0);
  assert.deepEqual(feitos, ['travessia', 'jatos']);
  cena.correr(3);
  assert.ok(chefe.opcoes().includes('travessia'));
});

test('o Aperto fecha com a cabeça do lado contrário à brecha, e o meio também cai', () => {
  const { cena, chefe } = luta('serpente', { d: 100 });
  chefe.aperto();
  const anel = cena.lista.find((p) => p.forma === 'anel');
  const meio = cena.lista.find((p) => p.forma === 'circulo');
  assert.ok(raioDoAnel(anel, anel.aviso + 1) < raioDoAnel(anel, anel.aviso));
  assert.ok(Math.abs(raioDoAnel(anel, fimDoPerigo(anel)) - S.aperto.ate) < 1);
  assert.ok(tocaPerigo(meio, meio.aviso, anel.x, anel.y, CORPO) && Math.abs(meio.aviso - fimDoPerigo(anel)) < 0.01);
  cena.correr(1.2);
  const lado = Math.atan2(chefe.e.y - anel.y, chefe.e.x - anel.x);
  assert.ok(Math.cos(lado - anel.angulo) < -0.99);
});

test('os golpes também ferem a horda comum, nunca elites nem chefes', () => {
  const { cena, chefe } = luta('urso');
  const quem = [{ vidaMax: 100, tipo: {} }, { vidaMax: 100, elite: true, tipo: {} }, { vidaMax: 100, tipo: { chefe: true } }];
  chefe.ferirComuns(0.4, 'feras', 0, 0, (fn) => quem.forEach(fn));
  assert.deepEqual(cena.feridos.map((f) => [f.dano, f.fonte]), [[40, 'feras']]);
});

test('ao cair, não sobra nada de nenhum dos dois', () => {
  for (const id of ['urso', 'serpente']) {
    const { cena, chefe } = luta(id, { vida: 0.5 });
    chefe.fazer(id === 'urso' ? 'investida' : 'travessia');
    cena.correr(1.3);
    chefe.cair();
    assert.equal(cena.lista.length, 0);
    assert.equal(chefe.agenda.length, 0);
    assert.ok(!cena.barreiras.segmentos.some((s) => s.vivo));
    chefe.desenhar(1);
  }
});
