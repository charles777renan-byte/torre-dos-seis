import test from 'node:test';
import assert from 'node:assert/strict';
import { Dragao } from '../src/chefes/Dragao.js';
import { Chao, FATIAS } from '../src/sistemas/chao.js';
import { Perigos } from '../src/entidades/Perigos.js';
import { CHEFES, ATAQUES_DE_EVENTO } from '../src/dados/chefes.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { SONS } from '../src/dados/sons.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { fereEm, fimDoPerigo, tocaPerigo } from '../src/sistemas/perigo.js';
import { diferencaDeAngulo } from '../src/sistemas/geometria.js';
import { passoNoFirme, passoNoGelo, topoNoGelo } from '../src/sistemas/gelo.js';
import { embalo, haSaida } from '../ferramentas/saida.js';
globalThis.Phaser ??= { TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {} };

const D = CHEFES.dragao;
const AVISO_NO_GELO = 0.95;
const DT = 1 / 60;
const { hypot, cos, sin, PI, max } = Math;
const sorte = (a, b) => a + Math.random() * (b - a);

const tudo = new Proxy(() => tudo, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'visible' ? false : tudo) });
/** Imagem de mentira que lembra se está à vista e se foi destruída. */
function imagem() {
  const s = { visible: true, fim: false, flipX: false };
  const eu = new Proxy(s, { get: (o, k) => (k in o ? o[k] : k === 'setVisible' ? (v) => { o.visible = v; return eu; } : k === 'destroy' ? () => { o.fim = true; } : k === 'setFlipX' ? (v) => { o.flipX = v; return eu; } : () => eu), set: (o, k, v) => { o[k] = v; return true; } });
  return eu;
}

/** Cena falsa com o Dragão e o chão de verdade. */
function luta({ ciclo = 0, d = 100, a = sorte(0, 6.28), vida = 1, evento = null, chegar = false, ninho = null, horda = [] } = {}) {
  const imagens = [];
  const guardar = () => { const i = imagem(); imagens.push(i); return i; };
  const cena = {
    imagens, faixas: [], ninho: [], feridos: [], frageis: [], soprados: [], lentos: [],
    estado: Object.assign(criarEstado('asahi'), { andar: 8, tempo: 10 }), efeitos: tudo, especial: { ritmoDe: () => 1 },
    cameras: { main: { scrollX: 0, scrollY: 0 } },
    add: { image: guardar, tileSprite: guardar, graphics: guardar },
    dicas: { vistas: [], mostrar(k) { this.vistas.push(k); } },
    mundo: { avisar: (t) => cena.faixas.push(t) },
    desacelerar: (...v) => cena.lentos.push(v),
    projeteis: { ativos: [], apagarDe() {}, disparar() {} },
    jogador: { x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, golpes: 0, dano: 0, ferir(v) { this.golpes++; this.dano = v; return true; },
      disparada: { acesa: false, gastas: 0, gastar() { this.acesa = false; this.gastas++; } } },
    danificar: (e, dano, fonte, _x, _y, _f, repetido) => cena.feridos.push({ e, dano, fonte, repetido }),
  };
  cena.momentos = { doNinho: { lugar: ninho, trincar: (n) => cena.ninho.push(`trincar ${n}`), descobrir: (x, y) => cena.ninho.push(`descobrir ${x} ${y}`), abrir: () => cena.ninho.push('abrir') } };
  const perto = (x, y, r, fn) => horda.forEach((o) => { if (o.vivo && hypot(o.x - x, o.y - y) <= r + o.raio) fn(o); });
  cena.horda = {
    vivos: horda, criar: (_, x, y) => ({ x, y, vivo: true, vida: 1000, vidaMax: 1000, raio: D.raio, tipo: D, lento: 0, fase: 0, manso: 0, altura: 0, sprite: imagem() }),
    noCirculo: perto, noLeque: (x, y, r, ang, abre, fn) => perto(x, y, r, (o) => { if (diferencaDeAngulo(Math.atan2(o.y - y, o.x - x), ang) <= abre) fn(o); }),
    naFaixa() {}, fragilizar: (e, tempo, forca) => cena.frageis.push([tempo, forca]),
    soprar: (o, tempo) => { cena.soprados.push([o, tempo]); return true; }, deslocar(o, dx, dy) { if (o.tipo.chefe) return; o.x += dx; o.y += dy; },
  };
  cena.lista = [];
  cena.perigos = {
    criar: (p) => { const q = { t: -(p.atraso ?? 0), aviso: 0.8, ativo: 0.15, dano: 0, ...p }; cena.lista.push(q); return q; },
    get lista() { return cena.lista; }, apagarDe: (dono) => { cena.lista = cena.lista.filter((p) => p.dono !== dono); },
  };
  cena.chao = new Chao(cena);
  const chefe = new Dragao(cena, 'dragao', { ciclo, evento });
  cena.quadro = () => {
    cena.estado.tempo += DT;
    chefe.avancar(DT);
    for (const p of [...cena.lista]) { p.t += DT; if (!p.disparou && p.t >= p.aviso) { p.disparou = true; p.aoDisparar?.(p); } if (fereEm(p, p.t, cena.jogador.x, cena.jogador.y)) cena.jogador.ferir(p.dano); }
    cena.lista = cena.lista.filter((p) => p.t < fimDoPerigo(p));
  };
  cena.correr = (s) => { for (let i = 0; i < Math.round(s * 60); i++) cena.quadro(); };
  if (chegar) return { cena, chefe };
  cena.lista.length = 0;
  chefe.chegando = 0;
  chefe.e.intocavel = false;
  chefe.espera = 1e9;
  chefe.fila.length = 0; // a abertura já passou
  Object.assign(chefe.e, { x: 0, y: 0, vida: 1000 * vida });
  while (D.fases[chefe.etapa] && vida <= D.fases[chefe.etapa].vida) chefe.etapa++;
  Object.assign(cena.jogador, { x: cos(a) * d, y: sin(a) * d });
  return { cena, chefe };
}
const comum = (x, y, resto = {}) => ({ x, y, vivo: true, raio: 8, vidaMax: 100, tipo: {}, ...resto });

/** Em quantas tentativas há saída, entrando no golpe no topo do gelo. O que só mira depois entra na fila. */
function saidas(ataque, vezes, { de = 60, ate = 230, reacao = 0.2, ...resto } = {}) {
  let ok = 0;
  for (let k = 0; k < vezes; k++) {
    const { cena, chefe } = luta({ d: sorte(de, ate), ciclo: 1, ...resto });
    const { jogador } = cena;
    const { dir, ...v } = embalo(90);
    const heroi = { x: jogador.x, y: jogador.y, ...v };
    chefe[ataque]();
    const julgar = () => cena.lista.splice(0).map((p) => ({ ...p, dano: p.dano || (p.fraca ? 1 : 0) }));
    /** Os golpes da agenda que ainda miram: cada um pode marcar o seguinte. */
    const fila = (desde) => chefe.agenda.splice(0).filter((m) => m.falta > 0.2 && m.falta < 6).slice(0, 1).map((m) => ({ falta: desde + m.falta, mirar: (c) => {
      Object.assign(jogador, { x: c.x, y: c.y });
      if (chefe.voo === 'sobe') chefe.voo = 'fora';
      else if (chefe.voo === 'fora') Object.assign(chefe, { voo: 'passa' });
      m.faz();
      return julgar();
    } }));
    let perigos = julgar();
    let espera = fila(0);
    // Do ar, a primeira mira vem depois da subida: até lá não há perigo nenhum.
    if (chefe.voo) {
      const [primeira] = espera;
      const c = { ...heroi };
      for (let t = 0; t < primeira.falta; t += DT) { passoNoGelo(c, dir[0], dir[1], 90, DT); c.x += c.vx * DT; c.y += c.vy * DT; }
      Object.assign(heroi, c);
      perigos = primeira.mirar(c);
      const [linha] = perigos;
      Object.assign(chefe.passagem, { x: linha.x, y: linha.y, ux: cos(chefe.rumo), uy: sin(chefe.rumo), vai: hypot(linha.x2 - linha.x, linha.y2 - linha.y) });
      espera = fila(0);
    }
    if (haSaida({ perigos, heroi, dir, reacao, fila: espera })) ok++;
  }
  return ok / vezes;
}
const quase = (ataque, vezes, resto) => { const f = saidas(ataque, vezes, resto); assert.ok(f >= 0.99 || (1 - f) * vezes <= 1, `${ataque} ${JSON.stringify(resto ?? {})}: saída em ${(f * 100).toFixed(1)}%`); };

test('a ficha: poses, sons, avisos e exatamente um ataque da segunda volta', () => {
  assert.equal(D.ataques.filter((q) => q.ciclo === 1).length, 1);
  assert.deepEqual(D.abertura, ['sopro', 'absorvido']);
  for (const { id } of D.ataques) {
    assert.ok(D[id].aviso >= AVISO_NO_GELO, id);
    assert.ok(nomesDaPose('dragao', `${id}_aviso`)?.length >= 2 && nomesDaPose('dragao', id)?.length >= 2, id);
    assert.ok(SONS[`chefe_${id}`], `som de ${id}`);
  }
  for (const s of ['chefe_absorvido', 'escamaCrava', 'escamaVolta', 'dragaoPatina', 'dragaoCai']) assert.ok(SONS[s], s);
  for (const p of ['patina', D.tombo]) assert.ok(nomesDaPose('dragao', p)?.length >= 2, p);
  assert.equal(D.sopro.fatias, FATIAS);
});

test('todo golpe avisa por 0,95 s ou mais, com qualquer evento e em qualquer fase', () => {
  for (const evento of [null, ...Object.keys(EVENTOS)]) for (const vida of [1, 0.5, 0.2]) {
    for (const id of [...D.ataques.map((q) => q.id), ...(evento ? ['absorvido'] : [])]) {
      const { cena, chefe } = luta({ evento, vida, ciclo: 1 });
      const menores = [];
      const criar = cena.perigos.criar;
      cena.perigos.criar = (p) => { menores.push(p.aviso); return criar(p); };
      chefe.fazer(id);
      cena.correr(6);
      assert.ok(menores.length && Math.min(...menores) >= AVISO_NO_GELO - 1e-9, `${id} ${evento}: ${Math.min(...menores)}`);
    }
  }
  assert.equal(ATAQUES_DE_EVENTO.nevasca.aviso, 0.8, 'o das Ruínas não muda');
});

test('o Sopro tem saída, na ida e na volta', () => {
  for (const reacao of [0.2, 0.3]) {
    quase('sopro', 40, { reacao });
    quase('sopro', 40, { reacao, vida: 0.2 });
  }
  quase('sopro', 40, { de: 36, ate: 100 });
});

test('a Chuva e o Vendaval têm saída, de perto e de longe', () => {
  for (const reacao of [0.2, 0.3]) {
    quase('chuva', 60, { de: 36, reacao });
    quase('chuva', 60, { de: 36, reacao, vida: 0.5 });
    quase('vendaval', 50, { de: 36, reacao });
  }
});

test('a Rasante, a dupla e a em cruz têm saída', () => {
  for (const reacao of [0.2, 0.3]) {
    quase('rasante', 60, { reacao });
    quase('rasante', 40, { reacao, vida: 0.5 });
    quase('cruz', 40, { reacao });
  }
});

test('os outros eventos absorvidos têm saída', () => {
  for (const evento of ['lua', 'tempestade', 'fendas', 'degelo']) quase('absorvido', 40, { evento });
});

test('no Olho, quem só anda para perto dele nunca leva', () => {
  for (const passo of [passoNoGelo, passoNoFirme]) for (const v of [81, 90, 99]) for (let k = 0; k < 150; k++) {
    const { cena, chefe } = luta({ evento: 'nevasca', d: sorte(60, D.absorvido.nevasca.ate) });
    chefe.absorvido();
    const c = { x: cena.jogador.x, y: cena.jogador.y, sobra: 0, ...embalo(v, passo === passoNoGelo ? 1.4 : 1) };
    for (let t = 0; t < 4.3; t += DT) {
      let [dx, dy] = c.dir;
      if (t > 0.2) {
        const a = Math.round(Math.atan2(-c.y, -c.x) / (PI / 4)) * (PI / 4);
        [dx, dy] = hypot(c.x, c.y) < 95 ? [0, 0] : [cos(a), sin(a)];
      }
      passo(c, dx, dy, v, DT);
      c.x += c.vx * DT;
      c.y += c.vy * DT;
      for (const p of cena.lista) assert.ok(!fereEm(p, p.t + t, c.x, c.y), `a ${hypot(c.x, c.y).toFixed(0)} px aos ${t.toFixed(1)} s`);
    }
  }
});

test('o Olho: três rajadas, uma por segundo, só do lado de fora, e os comuns de fora congelam', () => {
  const horda = [comum(50, 0), comum(200, 0), comum(0, 210, { elite: true })];
  const { cena, chefe } = luta({ evento: 'nevasca', d: 100, horda });
  chefe.fazer('absorvido');
  assert.equal(cena.lista.length, 3);
  assert.deepEqual(cena.lista.map((p) => p.aviso - p.t), [2, 3, 4]);
  for (const p of cena.lista) {
    assert.ok(p.parado && p.velocidade === 0);
    assert.ok(!tocaPerigo(p, p.aviso, 129, 0) && tocaPerigo(p, p.aviso, 131, 0) && tocaPerigo(p, p.aviso, 600, 0));
  }
  cena.jogador.x = 90; cena.jogador.y = 0;
  cena.correr(4.4);
  assert.equal(cena.jogador.golpes, 0);
  assert.deepEqual(cena.soprados.map(([o, t]) => [o === horda[1], t]), [[true, 1.5], [true, 1.5], [true, 1.5]]);
  assert.ok(cena.dicas.vistas.includes('olho'));
  assert.ok(!luta({ evento: 'nevasca', d: 240 }).chefe.podeAbsorver, 'longe demais ele não escolhe o Olho');
});

test('o Sopro acende as fatias em ordem, congela os comuns e o leque conta 8 s do fim', () => {
  for (const vida of [1, 0.2]) {
    const horda = [comum(100, 0), comum(100, 20, { elite: true }), comum(-100, 0)];
    const { cena, chefe } = luta({ d: 120, a: 0, vida, horda });
    chefe.fazer('sopro');
    chefe.espera = 1e9;
    assert.equal(cena.lista.length, vida < 0.35 ? 16 : 8);
    assert.ok(!cena.chao.temLeque, 'nada é gelo antes do sopro');
    const angulos = cena.lista.slice(0, 8).map((p) => p.angulo);
    const passos = angulos.slice(1).map((q, i) => Math.sign(q - angulos[i]));
    assert.ok(passos.every((q) => q === passos[0]), 'varre para um lado só');
    assert.equal(cena.lista.filter((p) => p.borda).length, vida < 0.35 ? 4 : 2, 'só as pontas são riscadas');
    cena.correr(1.2);
    assert.ok(cena.chao.temLeque && !chefe.escorregadio, 'no meio da varrida ainda não dá para derrubá-lo');
    const lado = angulos[0] < angulos[7] ? -1 : 1;
    assert.ok(cena.chao.lequeEm(cos(1) * 100, lado * sin(1) * 100) && !cena.chao.lequeEm(cos(1) * 100, -lado * sin(1) * 100));
    const fim = chefe.varreAte - chefe.relogio;
    cena.correr(fim + 0.05);
    assert.ok(chefe.escorregadio);
    for (const q of [-1, -0.5, 0, 0.5, 1]) assert.ok(cena.chao.lequeEm(cos(q) * 150, sin(q) * 150), `fatia em ${q}`);
    assert.ok(cena.soprados.length && cena.soprados.every(([o, t]) => o !== horda[2] && t === 3));
    assert.ok(cena.dicas.vistas.includes('leque'));
    cena.correr(7.5);
    assert.ok(cena.chao.temLeque);
    cena.correr(0.5);
    assert.ok(!cena.chao.temLeque && !chefe.escorregadio);
  }
});

/** Leva a luta sozinha e devolve os golpes na ordem, com o leque ou sem ele. */
function assistir(segundos, opcoes, passo = null) {
  const { cena, chefe } = luta({ chegar: true, ...opcoes });
  const golpes = [];
  const fazer = chefe.fazer.bind(chefe);
  chefe.fazer = (id) => { golpes.push({ id, preso: chefe.preso, t: chefe.relogio }); fazer(id); };
  for (let i = 0; i < segundos * 60; i++) { passo?.(cena, chefe, i); cena.quadro(); }
  return { cena, chefe, golpes };
}
const aoLado = (cena, chefe) => { if (!chefe.voo) Object.assign(cena.jogador, { x: chefe.e.x + 100, y: chefe.e.y }); };

test('o ritmo: abre com Sopro e Olho; em cima do gelo, 1 a 3 golpes de chão; depois Rasante e Sopro', () => {
  for (const evento of ['nevasca', null, 'lua']) for (const vida of [1, 0.5, 0.2]) {
    const { golpes } = assistir(75, { evento }, (cena, chefe) => { chefe.e.vida = 1000 * vida; aoLado(cena, chefe); });
    assert.deepEqual(golpes.slice(0, 2).map((g) => g.id), ['sopro', evento ? 'absorvido' : 'chuva']);
    let noChao = 0;
    let voltas = 0;
    golpes.forEach(({ id, preso }, i) => {
      if (i) assert.notEqual(id, golpes[i - 1].id, 'nunca o mesmo duas vezes seguidas');
      if (['chuva', 'vendaval', 'absorvido'].includes(id)) { assert.ok(preso, `${id} é golpe de quem está preso`); noChao++; return; }
      assert.ok(!preso, `${id} só sem o leque`);
      if (id === 'rasante') { assert.ok(noChao >= 1 && noChao <= 3, `${noChao} golpes de chão`); noChao = 0; voltas++; }
      if (id === 'sopro' && i) assert.equal(golpes[i - 1].id, 'rasante');
    });
    assert.ok(voltas >= 3, `${voltas} voltas em 75 s`);
  }
});

test('na segunda volta do mundo a Rasante em cruz sorteia com a comum', () => {
  const { chefe } = luta({ ciclo: 1 });
  chefe.vez = 'rasante';
  assert.deepEqual(chefe.opcoes(), ['rasante', 'cruz']);
  const primeira = luta({ ciclo: 0 }).chefe;
  primeira.vez = 'rasante';
  assert.deepEqual(primeira.opcoes(), ['rasante']);
});

test('preso no gelo ele não sai do lugar, e encostar não fere', () => {
  const { cena, chefe } = luta({ d: 150, a: 0 });
  chefe.fazer('sopro');
  chefe.espera = 1e9;
  const { x, y } = chefe.e;
  cena.correr(3.5);
  for (let i = 0; i < 200; i++) { cena.quadro(); assert.ok(chefe.e.manso > 0 && chefe.e.x === x && chefe.e.y === y); }
  assert.match(chefe.e.quadroFixo, /^dragao_patina_/);
  cena.correr(6);
  assert.ok(!chefe.e.manso && (chefe.e.x !== x || chefe.e.y !== y), 'sem o gelo, ele volta a andar');
});

test('a trombada só vale com a Disparada acesa, no gelo do Sopro, e uma vez por Sopro', () => {
  const { cena, chefe } = luta({ d: 120, a: 0 });
  const { disparada } = cena.jogador;
  disparada.acesa = true;
  assert.equal(chefe.trombar(), false, 'sem leque');
  chefe.fazer('sopro');
  cena.correr(1.5);
  assert.equal(chefe.trombar(), false, 'durante a varrida');
  cena.correr(2);
  disparada.acesa = false;
  assert.equal(chefe.trombar(), false, 'sem a Disparada');
  chefe.fazer('chuva');
  cena.correr(0.5);
  assert.ok(cena.lista.length);
  disparada.acesa = true;
  assert.equal(chefe.trombar(), true);
  assert.deepEqual(cena.frageis, [[2.6, 1.2]], 'caído, leva mais do que o dobro: é o prêmio de quem volta patinando');
  assert.ok(chefe.tombada > 0 && !cena.chao.temLeque && !cena.lista.length && !chefe.agenda.length);
  assert.deepEqual([disparada.acesa, disparada.gastas], [false, 1]);
  assert.ok(chefe.escamas.lista.every((q) => !q.fase), 'as escamas que caíam somem');
  disparada.acesa = true;
  assert.equal(chefe.trombar(), false, 'só uma queda por Sopro');
  cena.quadro();
  assert.match(chefe.e.quadroFixo, /^dragao_escorregado_/);
  assert.ok(chefe.e.manso > 0);
  cena.correr(2.7);
  assert.ok(chefe.tombada <= 0);
  chefe.atacar();
  assert.equal(chefe.ultimo, 'rasante', 'levantou sem gelo: é hora de voar');
});

test('o anel azul só se fecha com a Disparada acesa sobre o leque', () => {
  const { cena, chefe } = luta({ d: 120, a: 0 });
  chefe.fazer('sopro');
  chefe.espera = 1e9;
  cena.jogador.disparada.acesa = true;
  cena.correr(2);
  assert.equal(chefe.cerco, 0);
  cena.correr(1.5);
  assert.equal(chefe.cerco, 1);
  cena.jogador.x = -120;
  cena.quadro();
  assert.equal(chefe.cerco, 0);
});

test('fora da tela por no máximo 2,2 s de cada vez, e sempre volta a poder ser ferido', () => {
  for (const [id, vida] of [['rasante', 1], ['rasante', 0.5], ['cruz', 1]]) for (let k = 0; k < 10; k++) {
    const { cena, chefe } = luta({ vida, ciclo: 1 });
    chefe.fazer(id);
    chefe.espera = 1e9;
    let seguido = 0;
    let pior = 0;
    let passou = 0;
    for (let i = 0; i < 60 * 7; i++) {
      if (i % 30 === 0) { cena.jogador.x += sorte(-40, 40); cena.jogador.y += sorte(-40, 40); }
      const antes = chefe.voo;
      cena.quadro();
      if (chefe.voo === 'passa' && antes !== 'passa') passou++;
      if (chefe.e.intocavel) seguido += DT; else seguido = 0;
      pior = max(pior, seguido);
      assert.equal(chefe.e.sprite.visible, chefe.voo !== 'fora');
    }
    assert.ok(pior <= 2.2 && pior > 1, `${id}: ${pior.toFixed(2)} s`);
    assert.equal(passou, vida < 0.65 || id === 'cruz' ? 2 : 1);
    assert.ok(!chefe.e.intocavel && !chefe.voo && chefe.e.altura === 0);
  }
  // Interrompido no ar, com o golpe apagado, ele também volta.
  const { cena, chefe } = luta();
  chefe.fazer('rasante');
  cena.correr(0.8);
  chefe.agenda.length = 0;
  cena.lista.length = 0;
  chefe.espera = 1e9;
  cena.correr(3);
  assert.ok(!chefe.e.intocavel && !chefe.voo && chefe.e.sprite.visible);
});

test('a Rasante pousa onde você estava, fere pela faixa e tira metade da vida dos comuns, uma vez', () => {
  const horda = [comum(60, 0), comum(70, 90), comum(80, 5, { elite: true })];
  const { cena, chefe } = luta({ d: 100, a: 0, horda });
  chefe.fazer('rasante');
  chefe.espera = 1e9;
  cena.correr(0.7);
  Object.assign(horda[0], { x: 60, y: 0 }); // o bater de asas os levou
  assert.deepEqual([chefe.e.x, chefe.e.y].map(Math.round), [-280, 0]);
  cena.correr(1.9);
  assert.deepEqual([chefe.e.x, chefe.e.y].map(Math.round), [100, 0]);
  assert.deepEqual(cena.feridos.map((f) => [f.e === horda[0], f.dano, f.fonte, f.repetido]), [[true, 50, 'sopro', true]]);
  assert.ok(cena.jogador.golpes > 0);
});

test('a Chuva: oito escamas, a primeira em você; da fase 2 em diante cinco voltam para ele', () => {
  for (const vida of [1, 0.5]) {
    const { cena, chefe } = luta({ d: 120, a: 0, vida });
    const criadas = [];
    const criar = cena.perigos.criar;
    cena.perigos.criar = (p) => { criadas.push(p); return criar(p); };
    chefe.fazer('chuva');
    chefe.espera = 1e9;
    const circulos = criadas.filter((p) => p.forma === 'circulo');
    assert.equal(circulos.length, 8);
    assert.deepEqual([circulos[0].x, circulos[0].y].map(Math.round), [120, 0]);
    for (const p of circulos.slice(1)) { const d = hypot(p.x - 120, p.y); assert.ok(d >= 60 && d <= 140); }
    cena.correr(1.85);
    assert.ok(chefe.escamas.lista.every((q) => q.fase >= 2), 'todas cravadas');
    cena.correr(2.2);
    const linhas = criadas.filter((p) => p.forma === 'faixa');
    assert.equal(linhas.length, vida < 0.65 ? 5 : 0);
    for (const p of linhas) assert.ok(p.aviso === 1 && hypot(p.x2, p.y2) <= hypot(p.x, p.y));
    cena.correr(1);
    assert.ok(chefe.escamas.lista.every((q) => q.fase === 0));
  }
});

test('o Vendaval: a segunda brecha a 0,9 rad da primeira, e o vento leva só a horda', () => {
  const horda = [comum(60, 0), comum(0, 80, { tipo: { chefe: true } })];
  const { cena, chefe } = luta({ d: 100, horda });
  const antes = { ...cena.jogador };
  chefe.fazer('vendaval');
  const [p, q] = cena.lista;
  assert.ok(Math.abs(Math.abs(p.angulo - q.angulo) - 0.9) < 1e-9);
  cena.correr(3);
  assert.ok(horda[0].x > 120 && horda[1].y === 80);
  assert.deepEqual([cena.jogador.x, cena.jogador.y], [antes.x, antes.y]);
});

test('fugir para longe não dá descanso: o leque some e ele vem de Rasante', () => {
  const { cena, chefe } = luta({ d: 120, a: 0 });
  chefe.fazer('sopro');
  chefe.espera = 1e9;
  cena.correr(3.5);
  cena.jogador.x = 300;
  cena.correr(1);
  assert.equal(chefe.ultimo, 'sopro');
  cena.correr(0.7);
  assert.equal(chefe.ultimo, 'rasante');
  assert.ok(!cena.chao.temLeque);
  // Mesmo a 600 px ele vem voando; a regra de cair do céu não vale para ele.
  const l = luta({ d: 600, a: 0 });
  l.cena.correr(1.6);
  assert.equal(l.chefe.ultimo, 'rasante');
  assert.equal(l.chefe.chegando, 0);
});

test('as fases: faixa, bloco que trinca e neve; o Olho e a cor dele', () => {
  const { cena, chefe } = luta();
  for (const [vida, faixas] of [[0.7, 0], [0.64, 1], [0.5, 1], [0.34, 2], [0.1, 2]]) {
    chefe.e.vida = 1000 * vida;
    cena.quadro();
    assert.equal(cena.faixas.length, faixas);
  }
  assert.deepEqual(cena.faixas, ['O teto se foi', 'O bloco de gelo trincou']);
  assert.deepEqual(cena.ninho, ['trincar 1', 'trincar 2']);
  assert.ok(chefe.neve);
  assert.equal(luta({ evento: 'nevasca' }).chefe.corDoEvento, null);
  assert.equal(luta({ evento: 'lua' }).chefe.corDoEvento, EVENTOS.lua.cor);
});

test('chega em cima do ninho quando ele está por perto', () => {
  const { cena, chefe } = luta({ chegar: true, d: 0, ninho: { x: 40, y: -95 } });
  assert.deepEqual([Math.abs(chefe.e.x - 40), chefe.e.y], [74, -51]);
  assert.deepEqual([cena.lista[0].raio, cena.lista[0].aviso], [46, 1.2]);
  const longe = luta({ chegar: true, d: 0, ninho: { x: 900, y: 0 } }).chefe;
  assert.ok(hypot(longe.e.x, longe.e.y) < 200);
});

test('ao cair não sobra nada: nem marca, nem leque, nem imagem; e o ninho se abre', () => {
  for (const id of ['sopro', 'chuva', 'vendaval', 'rasante', 'absorvido']) for (const espera of [0.3, 1.5, 3]) {
    const { cena, chefe } = luta({ vida: 0.5, evento: 'nevasca' });
    chefe.mudarDeFase();
    cena.ninho.length = 0;
    if (id !== 'sopro') { cena.chao.porLeque(0, 0, 210, 0, 1, 8); cena.chao.soprarFatia(3); }
    chefe.fazer(id);
    cena.correr(espera);
    chefe.desenhar(1);
    chefe.e.vivo = false; // é Jogo.abater que o derruba
    chefe.cair();
    assert.equal(cena.lista.length, 0);
    assert.equal(chefe.agenda.length, 0);
    assert.ok(!cena.chao.temLeque);
    assert.ok(cena.imagens.filter((i) => i !== null && i !== chefe.neve).every((i) => i.fim || !i.visible || i === cena.imagens.at(-1)), `${id}: sobrou imagem`);
    assert.match(cena.ninho[0], /^descobrir/);
    assert.equal(cena.ninho[1], 'abrir');
    assert.deepEqual(cena.lentos, [[1, 0.35]]);
    chefe.desenhar(1);
  }
  // Tirado da sala de testes, ninguém o venceu: o bloco continua fechado.
  const { cena, chefe } = luta();
  chefe.cair();
  assert.equal(cena.ninho.length, 0);
});

test('quem corre para ele pelo gelo chega com a Disparada acesa antes de o leque sumir', () => {
  // Uma pessoa que foge para o lado e depois volta, sem horda no caminho. Os limites de DS 5.2.
  let chegou = 0;
  const vezes = 150;
  for (let k = 0; k < vezes; k++) {
    const { cena, chefe } = luta({ d: 125, a: 0 });
    chefe.fazer('sopro');
    chefe.espera = 1e9;
    const { chao } = cena;
    while (!chefe.escorregadio) cena.quadro();
    const j = { x: sorte(100, 190), y: 0, vx: 0, vy: 0, sobra: 0 };
    const q = sorte(-0.8, 0.8);
    [j.x, j.y] = [cos(q) * j.x, sin(q) * j.x];
    let acesa = false;
    for (let t = 0; t < 7 && hypot(j.x, j.y) >= D.tromba; t += DT) {
      const a = Math.round(Math.atan2(-j.y, -j.x) / (PI / 4)) * (PI / 4);
      const gelo = chao.lequeEm(j.x, j.y);
      (gelo ? passoNoGelo : passoNoFirme)(j, cos(a), sin(a), 90, DT);
      j.x += j.vx * DT;
      j.y += j.vy * DT;
      if (gelo && hypot(j.vx, j.vy) > 90 + (topoNoGelo(90) - 90) * 0.75) acesa = true;
    }
    if (acesa) chegou++;
  }
  assert.ok(chegou / vezes >= 0.6, `chegou aceso em ${chegou} de ${vezes}`);
});

test('os modos novos do desenho dos perigos não quebram e não mudam os antigos', () => {
  const chamadas = [];
  const g = new Proxy({}, { get: (_, k) => (...v) => { chamadas.push([k, ...v]); return g; } });
  const perigos = new Perigos({ add: { graphics: () => g }, jogador: { x: 0, y: 0, ferir() {} } });
  const riscos = (p) => { chamadas.length = 0; perigos.lista = [perigos.criar(p)]; perigos.lista[0].t = 0.4; perigos.desenhar(0); return chamadas.map((c) => c[0]); };
  const base = { forma: 'leque', x: 0, y: 0, raio: 100, angulo: 0, abertura: 0.2, dano: 1 };
  assert.ok(!riscos({ ...base, emenda: true, borda: 0 }).includes('lineBetween'), 'fatia do meio não tem borda');
  assert.ok(riscos({ ...base, emenda: true, borda: -1 }).includes('lineBetween'));
  assert.ok(!riscos(base).includes('arc'));
  const olho = { forma: 'anel', x: 0, y: 0, r0: 535, espessura: 800, brecha: 0, angulo: 0, velocidade: 0, dano: 1 };
  assert.ok(riscos({ ...olho, parado: true }).includes('fillTriangle') && !riscos(olho).includes('fillTriangle'));
});
