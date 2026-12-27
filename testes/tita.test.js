import test from 'node:test';
import assert from 'node:assert/strict';
import { Tita } from '../src/chefes/Tita.js';
import { Mare } from '../src/entidades/Mare.js';
import { Perigos } from '../src/entidades/Perigos.js';
import { CHEFES } from '../src/dados/chefes.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { DICAS } from '../src/dados/dicas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { tocaPerigo, fimDoPerigo } from '../src/sistemas/perigo.js';
import { passoNoFirme } from '../src/sistemas/gelo.js';
import { saidaSeca } from '../src/sistemas/saidaSeca.js';
import { embalo, haSaida } from '../ferramentas/saida.js';
globalThis.Phaser ??= { TintModes: { MULTIPLY: 0, FILL: 1 } };

const T = CHEFES.tita;
const DT = 1 / 60;
const TAU = Math.PI * 2;
const PES = 6;
const { cos, sin, hypot, random, max } = Math;
const sorte = (a, b) => a + random() * (b - a);
const meio = ([a, b], f) => a + (b - a) * f;

/** Cena falsa: Titã, perigos e maré de verdade, com desenhos e sons de mentira. O tempo anda na ordem do jogo. */
function luta({ ciclo = 0, tamanho = 2, d = 100, a = sorte(0, TAU), vida = 1, evento = null, lava = 'rio', onde = null } = {}) {
  const tudo = new Proxy(() => tudo, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : tudo) });
  const sprite = { flipX: false, setFlipX(v) { this.flipX = v; return this; }, setScale(v) { this.escala = v; return this; }, setVisible() { return this; } };
  const cena = {
    estado: Object.assign(criarEstado('asahi'), { andar: 10, tempo: 10 }), efeitos: tudo, especial: { ritmoDe: () => 1 }, frageis: [], feridos: [], avisos: [], pocas: [], goles: [],
    add: { graphics: () => tudo, image: () => tudo }, dicas: { vistas: [], mostrar(k) { this.vistas.push(k); } },
    mundo: { avisar: (titulo) => cena.avisos.push(titulo) }, rastros: { por: (...p) => cena.pocas.push(p) },
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, golpes: 0, passaPorCima: true, ferir() { this.golpes++; return true; } },
    horda: {
      vivos: [], fragilizar: (e, tempo, forca) => { cena.frageis.push({ tempo, forca }); e.fragilAte = cena.estado.tempo + tempo; },
      criar: (_, x, y) => ({ x, y, vivo: true, vida: 62000, vidaMax: 30000, raio: T.raio, tipo: T, lento: 0, fase: 0, altura: 0, fragilAte: 0, sprite }),
      noCirculo(x, y, r, fn) { for (const e of this.vivos) if (hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); },
      naFaixa(x, y, x2, y2, l, fn) { for (const e of this.vivos) if (tocaPerigo({ forma: 'faixa', x, y, x2, y2, largura: l }, 0, e.x, e.y, e.raio)) fn(e); },
    },
    danificar: (e, dano, fonte) => { cena.feridos.push({ e, dano, fonte }); }, projeteis: { ativos: [], apagarDe() {}, disparar() {} },
  };
  cena.perigos = new Perigos(cena);
  cena.mare = new Mare(cena);
  cena.mare.vestirAndar = () => {}; // aqui ninguém pinta o chão
  cena.mare.entrarNoAndar({ lava });
  const beber = cena.mare.beber.bind(cena.mare);
  cena.mare.beber = (...p) => { cena.goles.push(p); beber(...p); };
  const tita = new Tita(cena, 'tita', { ciclo, evento });
  cena.quadro = () => { cena.estado.tempo += DT; tita.avancar(DT); cena.mare.avancar(DT); cena.perigos.avancar(DT); };
  cena.correr = (s) => { for (let i = 0; i < Math.round(s * 60); i++) cena.quadro(); };
  // Pula a chegada e põe você à distância pedida.
  cena.perigos.lista.length = 0;
  tita.chegando = 0;
  tita.espera = 1e9;
  tita.e.vida = tita.e.vidaMax * vida;
  while (T.fases[tita.etapa] && vida <= T.fases[tita.etapa].vida) tita.etapa++;
  tita.mudar(tamanho);
  tita.escala = tita.escalaDe(tamanho);
  tita.vestir();
  const lugar = onde ?? { x: 0, y: 0 };
  Object.assign(cena.jogador, lugar);
  Object.assign(tita.e, { x: lugar.x + cos(a) * d, y: lugar.y + sin(a) * d, intocavel: false, altura: 0 });
  return { cena, tita };
}

/** Põe a maré num momento qualquer da volta dela, como se o andar já corresse. */
function girarMare(mare, segundo = sorte(0, 25.5)) { mare.cena.horda.vivos.length = 0; for (let t = 0; t < segundo; t += DT) mare.avancar(DT); }

/** Em que degrau a lava estará em cada quadro daqui para a frente: a conta exata, feita com a própria maré. */
function futuro(mare, segundos) {
  const irma = Object.assign(Object.create(Mare.prototype), mare, { pedido: { ...mare.pedido }, buraco: { ...mare.buraco } });
  const quadros = [];
  for (let t = 0; t <= segundos + 0.1; t += DT) { quadros.push({ fase: irma.fase, resta: irma.resta, nivel: irma.nivel, passo: irma.passo }); irma.avancar(DT); }
  return { quadros, lava: (x, y, t) => mare.mapa.degrau[mare.celula(x, y + PES)] <= quadros[Math.min(quadros.length - 1, Math.round(t * 60))].passo };
}

/** Em quantas tentativas há saída a pé, sem esquiva e sem queimar, com a maré em qualquer momento e você em qualquer lugar do mapa. */
function saidas(ataque, vezes, { v = 90, reacao = 0.3, de = 40, ate = 200, segundo = undefined, folga = 0.6, ...resto } = {}) {
  let ok = 0;
  let total = 0;
  while (total < vezes) {
    const { cena, tita } = luta({ onde: { x: sorte(0, 1024), y: sorte(0, 1024) }, d: sorte(de, ate), ...resto });
    const { jogador: j, mare, perigos } = cena;
    girarMare(mare, segundo);
    const previsto = futuro(mare, 6);
    const { dir, ...rumo } = embalo(v, 1);
    const heroi = { x: j.x, y: j.y, ...rumo };
    const proibido = (x, y, t) => previsto.lava(x, y, t);
    const longe = (t) => ({ forma: 'circulo', x: 1e6, y: 1e6, raio: 1, dano: 1, t: 0, aviso: t, ativo: 0 });
    if (proibido(j.x, j.y, 0) || !saidaSeca(j, [longe(3)], mare, { v })) continue;
    if (ataque === 'explode' && !(tita.ilhas = tita.acharIlhas())) continue; // aí ele não explode: escolhe outro golpe
    tita.ultimo = ataque;
    tita[ataque]();
    const copiar = () => perigos.lista.map((p) => ({ ...p, aoDisparar: null }));
    const primeiros = copiar();
    const fila = tita.agenda.map((m) => ({ falta: m.falta, mirar: (c) => {
      Object.assign(j, { x: c.x, y: c.y });
      if (tita.passo) Object.assign(tita.e, { x: tita.passo.x1, y: tita.passo.y1 });
      Object.assign(mare, previsto.quadros[Math.round(m.falta * 60)]);
      perigos.lista = primeiros.map((p) => ({ ...p, t: p.t + m.falta })).filter((p) => p.t < fimDoPerigo(p));
      const n = perigos.lista.length;
      m.faz();
      return copiar().slice(n);
    } }));
    tita.agenda = [];
    const fim = max(...primeiros.map((p) => fimDoPerigo(p) - p.t));
    if (haSaida({ perigos: [...primeiros, longe(fim + folga)], heroi, dir, v, reacao, proibido, fila, passo: passoNoFirme })) { ok++; total++; }
    // Quem já corria para dentro da lava se queimaria mesmo sem golpe: aí ele não tem culpa.
    else if (haSaida({ perigos: [longe(fim + folga)], heroi, dir, v, reacao, proibido, passo: passoNoFirme })) total++;
  }
  return ok / vezes;
}
const quase = (ataque, vezes, resto) => { const f = saidas(ataque, vezes, resto); assert.ok(f >= 0.99 || (1 - f) * vezes < 1.01, `${ataque} ${JSON.stringify(resto)}: saída em ${(f * 100).toFixed(1)}%`); };
const TAMANHOS = [1, 2, 3, 4, 5];

test('a ficha: avisos de 0,95 s ou mais, dicas e os números combinados', () => {
  assert.deepEqual([T.vida, T.nome, T.titulo, T.artigo], [62000, 'Titã de Magma', 'o Rio de Pé', 'o']);
  assert.deepEqual([T.punho.dano, T.explode.dano, T.explode.aviso, T.explode.volta, T.bebe.tempo, T.bebe.fragil], [15, 22, 1.6, 2, 3, 0.5]);
  assert.deepEqual(T.fases.map((f) => f.vida), [0.6, 0.3]);
  assert.equal(DICAS.tita, 'Bata sem parar: ele encolhe');
  assert.equal(T.ataques.filter((a) => a.ciclo === 1).length, 1);
  for (const { id } of T.ataques) {
    const pose = id === 'socos' ? 'punho' : id;
    for (const corpo of ['', 'grande_']) for (const quadro of [`${corpo}${pose}_aviso`, corpo + pose]) assert.ok(nomesDaPose('tita', quadro)?.length >= 2, quadro);
    const { cena, tita } = luta({ tamanho: id === 'explode' ? 5 : 3, vida: 0.2 });
    tita.fazer(id);
    for (const p of cena.perigos.lista) assert.ok(p.aviso >= 0.95, id);
    assert.equal(cena.perigos.lista.length > 0, id !== 'bebe', id);
  }
});

test('o tamanho muda o corpo e o alcance juntos, e os pés ficam no lugar', () => {
  const chao = [];
  let antes = null;
  for (const tamanho of TAMANHOS) {
    const { cena, tita } = luta({ tamanho });
    const { e } = tita;
    chao.push(66 * e.escala - e.sobe);
    tita.socar();
    const punho = cena.perigos.lista[0].raio;
    cena.perigos.lista.length = 0;
    tita.baterMaos(0, 1);
    const agora = { raio: e.raio, escala: e.escala, punho, faixa: cena.perigos.lista[0].largura, longe: hypot(cena.perigos.lista[0].x2 - cena.perigos.lista[0].x, cena.perigos.lista[0].y2 - cena.perigos.lista[0].y) };
    if (antes) for (const k of Object.keys(agora)) assert.ok(agora[k] > antes[k], `${k} no tamanho ${tamanho}`);
    antes = agora;
  }
  assert.ok(chao.every((v) => Math.abs(v - chao[0]) < 1e-9));
  assert.deepEqual([luta({ tamanho: 1 }).tita.e.escala, luta({ tamanho: 5 }).tita.e.escala], [0.75, 1.3]);
  const { cena, tita } = luta({ tamanho: 1 });
  tita.socar();
  assert.equal(cena.perigos.lista[0].raio, 30);
});

for (const v of [81, 90, 99]) {
  test(`todo golpe, em todo tamanho, tem saída a pé e no seco a ${v} px/s, com a maré em qualquer momento`, () => {
    for (const tamanho of TAMANHOS) {
      quase('punho', 14, { v, tamanho });
      quase('punho', 12, { v, tamanho, vida: 0.2 });
      quase('palmada', 16, { v, tamanho });
    }
    quase('socos', 14, { v, tamanho: 5, ciclo: 1 });
    quase('explode', 20, { v, tamanho: 5 });
    for (const evento of ['tempestade', 'fendas']) quase('absorvido', 16, { v, tamanho: 5, evento });
  });
}

test('também na hora em que a lava está subindo e na cheia', () => {
  for (const segundo of [11, 13, 14.4, 17]) { // baixa no fim, aviso, subindo e cheia
    for (const ataque of ['punho', 'palmada', 'explode']) quase(ataque, 12, { v: 81, tamanho: 5, vida: 0.2, segundo });
  }
  assert.ok(saidas('punho', 10, { v: 12, tamanho: 5 }) < 0.5, 'a conta sabe reprovar');
});

test('perto demais da lava ele encolhe o golpe em vez de fechar a saída', () => {
  const { cena, tita } = luta({ d: 60, tamanho: 5 });
  cena.mare = { ativa: true, fase: 'cheia', resta: 9, emLava: (x, y) => hypot(x, y - PES) > 24, vaiAlagar: (x, y) => hypot(x, y - PES) > 24 };
  tita.punho();
  assert.ok(!tocaPerigo(cena.perigos.lista[0], 2, 0, 0), 'você numa pedra só: o soco cai na frente dela');
  assert.equal(tita.acharIlhas(), null, 'e ele não explode');
});

test('quem fica parado leva o soco e a explosão', () => {
  for (const ataque of ['punho', 'explode']) for (let k = 0; k < 30; k++) {
    const { cena, tita } = luta({ tamanho: 5, d: 90, lava: null });
    tita.fazer(ataque);
    cena.correr(2.2);
    assert.ok(cena.jogador.golpes > 0, ataque);
  }
});

test('a explosão mostra três ilhas secas, uma perto de você, e gasta o tamanho todo', () => {
  let tres = 0;
  let vezes = 0;
  while (vezes < 60) {
    const { cena, tita } = luta({ tamanho: 5, onde: { x: sorte(0, 1024), y: sorte(0, 1024) }, d: sorte(50, 150) });
    girarMare(cena.mare);
    const { jogador: j, mare } = cena;
    if (mare.emLava(j.x, j.y + PES)) continue;
    const ilhas = tita.acharIlhas();
    if (!ilhas) continue;
    vezes++;
    if (ilhas.length === 3) tres++;
    assert.ok(hypot(ilhas[0].x - j.x, ilhas[0].y - j.y) - ilhas[0].raio <= 81 * (T.explode.aviso - 0.3), 'a primeira está ao seu alcance');
    const antes = futuro(mare, 2);
    for (const i of ilhas) assert.ok(!antes.lava(i.x, i.y, T.explode.aviso + 0.2), 'a ilha não alaga antes do estouro');
    for (const p of ilhas) for (const q of ilhas) assert.ok(p === q || hypot(p.x - q.x, p.y - q.y) > p.raio + q.raio);
  }
  assert.ok(tres / vezes >= 0.95, `três ilhas em ${tres} de ${vezes}`);
  const { cena, tita } = luta({ tamanho: 5, lava: null });
  tita.espera = 0;
  cena.quadro();
  assert.equal(tita.ultimo, 'explode', 'no tamanho 5 o próximo golpe é ela');
  const [p] = cena.perigos.lista;
  assert.equal(p.ilhas.length, 3);
  tita.espera = 1e9;
  cena.horda.vivos.push({ vivo: true, x: p.ilhas[1].x, y: p.ilhas[1].y, raio: 8, vidaMax: 10, tipo: {} }, { vivo: true, x: tita.e.x, y: tita.e.y + 40, raio: 8, vidaMax: 10, tipo: {} });
  Object.assign(cena.jogador, { x: p.ilhas[0].x, y: p.ilhas[0].y });
  cena.correr(T.explode.aviso + 0.2);
  assert.equal(cena.jogador.golpes, 0, 'na ilha não fere');
  assert.equal(cena.feridos.length, 1, 'nem a horda que está nela');
  cena.correr(1.6);
  assert.equal(tita.tamanho, 2);
});

test('nunca explode fora do maior tamanho', () => {
  for (const tamanho of [1, 2, 3, 4]) for (let k = 0; k < 20; k++) {
    const { tita } = luta({ tamanho });
    assert.ok(!tita.opcoes().includes('explode'));
    tita.atacar();
    assert.notEqual(tita.ultimo, 'explode');
  }
});

test('cresce sozinho a cada 7 s, e mostra a dica', () => {
  const { cena, tita } = luta({ tamanho: 1 });
  tita.proximoGole = 1e9;
  const quando = [];
  for (let i = 0, t = 1; i < 60 * 30; i++) { cena.quadro(); if (tita.tamanho > t) { t = tita.tamanho; quando.push(i / 60); } }
  assert.equal(tita.tamanho, 5);
  quando.forEach((s, i) => assert.ok(Math.abs(s - T.cresce.cada * (i + 1)) < 0.2, String(quando)));
  assert.ok(cena.dicas.vistas.includes('tita'));
  assert.ok(T.cresce.depressa.vida === 0.6 && T.cresce.depressa.cada < T.cresce.cada);
});

test('apanhar encolhe: um tamanho por vez, ele perde 0,6 s e não fere', () => {
  for (const tamanho of [2, 3, 4, 5]) {
    const { cena, tita } = luta({ tamanho });
    const parte = T.encolhe.parte[tamanho - 1];
    tita.e.vida -= tita.e.vidaMax * (parte - 0.005);
    cena.quadro();
    assert.equal(tita.tamanho, tamanho, 'ainda não');
    tita.e.vida -= tita.e.vidaMax * 0.006;
    cena.quadro();
    assert.equal(tita.tamanho, tamanho - 1);
    assert.ok(tita.ocupado > 0.55 && tita.ocupado <= 0.6 && tita.e.manso > 0);
    cena.correr(0.7);
    assert.ok(tita.ocupado <= 0 && Math.abs(tita.e.escala - tita.escalaDe(tamanho - 1)) < 1e-9);
  }
  const { cena, tita } = luta({ tamanho: 1 });
  tita.e.vida *= 0.7;
  cena.correr(0.1);
  assert.equal(tita.tamanho, 1, 'do 1 não passa');
});

test('no meio de um golpe ele espera a marca cair para mudar de tamanho', () => {
  const { cena, tita } = luta({ tamanho: 4 });
  tita.fazer('punho');
  tita.e.vida *= 0.8;
  tita.crescendo = 99;
  cena.correr(0.8);
  assert.equal(tita.tamanho, 4);
  cena.correr(1.4);
  assert.equal(tita.tamanho, 3);
});

test('beber: ajoelha na beira, seca em volta, abre o peito e cresce no fim', () => {
  for (let k = 0; k < 12; k++) {
    const { cena, tita } = luta({ tamanho: 2, onde: { x: sorte(0, 1024), y: sorte(0, 1024) } });
    tita.fazer('bebe');
    let passos = 0;
    while (tita.gole?.fase === 'anda' && passos++ < 300) { cena.quadro(); assert.ok(tita.e.manso > 0); }
    assert.ok(passos / 60 <= T.bebe.limite + 0.1);
    assert.equal(cena.goles.length, 1);
    cena.correr(T.bebe.aviso + 0.2);
    assert.equal(tita.gole.fase, 'bebe');
    assert.deepEqual(cena.frageis, [{ tempo: 3, forca: 0.5 }]);
    const { e } = tita;
    for (let i = 0; i < 8; i++) assert.ok(!cena.mare.emLava(e.x + cos(i) * 60, e.y + sin(i) * 60), 'dá para chegar no peito dele');
    tita.crescendo = 0;
    const [x, y] = [e.x, e.y];
    cena.correr(2.7);
    assert.ok(e.x === x && e.y === y && e.manso > 0 && cena.perigos.lista.length === 0);
    cena.correr(0.4);
    assert.ok(!tita.gole && tita.tamanho === 3);
  }
});

test('quem bate enquanto ele bebe o interrompe: ele encolhe e o peito fecha', () => {
  const { cena, tita } = luta({ tamanho: 3, lava: null });
  tita.fazer('bebe');
  cena.correr(T.bebe.aviso + 0.6);
  assert.equal(tita.gole.fase, 'bebe', 'sem lava por perto, abre a dele ali mesmo');
  tita.e.vida -= tita.e.vidaMax * (T.bebe.encolhe + 0.001);
  cena.quadro();
  assert.ok(!tita.gole && tita.tamanho === 2 && tita.encolhendo > 0);
  assert.ok(tita.e.fragilAte <= cena.estado.tempo);
  cena.correr(3);
  assert.equal(tita.tamanho, 2, 'e não cresce por aquele gole');
});

test('abaixo da metade da vida o soco deixa uma poça por 2 s', () => {
  for (const vida of [0.9, 0.45]) {
    const { cena, tita } = luta({ tamanho: 5, vida });
    tita.fazer('punho');
    cena.correr(1.6);
    assert.equal(cena.pocas.length, vida < 0.5 ? 1 : 0);
    if (cena.pocas.length) assert.equal(cena.pocas[0][3], 2);
  }
});

test('a palmada deixa o meio livre, e do tamanho 4 em diante vem o anel com brecha', () => {
  for (const tamanho of TAMANHOS) {
    const { cena, tita } = luta({ tamanho, lava: null, d: 100 });
    tita.fazer('palmada');
    const l = cena.perigos.lista;
    assert.equal(l.filter((p) => p.forma === 'faixa').length, 2);
    assert.equal(l.filter((p) => p.forma === 'anel').length, tamanho >= 4 ? 1 : 0);
    const [p, q] = l;
    const m = { x: (p.x + p.x2 + q.x + q.x2) / 4, y: (p.y + p.y2 + q.y + q.y2) / 4 };
    assert.ok(!tocaPerigo(p, 2, m.x, m.y) && !tocaPerigo(q, 2, m.x, m.y));
  }
});

test('os golpes ferem a horda comum e poupam elites e chefes', () => {
  for (const id of ['punho', 'palmada', 'explode']) {
    const { cena, tita } = luta({ tamanho: 5, lava: null, d: 90, a: 0 });
    for (let i = 0; i < 200; i++) cena.horda.vivos.push({ vivo: true, x: (i % 20) * 10 - 60, y: Math.floor(i / 20) * 14 - 70, raio: 8, vidaMax: 10, tipo: i % 7 ? {} : { chefe: true }, elite: i % 5 === 0 });
    tita.fazer(id);
    cena.correr(2.4);
    assert.ok(cena.feridos.length > 0, id);
    for (const f of cena.feridos) assert.ok(!f.e.elite && !f.e.tipo.chefe && f.fonte === 'gigantes', id);
  }
});

test('as fases avisam uma vez, e ao cair nada fica no chão', () => {
  const { cena, tita } = luta({});
  tita.e.vida *= 0.55;
  cena.correr(0.1);
  tita.e.vida *= 0.5;
  cena.correr(0.1);
  assert.deepEqual(cena.avisos, T.fases.map((f) => f.titulo));
  for (const id of ['punho', 'palmada', 'bebe', 'explode']) for (const antes of [0.4, 1.4]) {
    const l = luta({ tamanho: 5, vida: 0.2 });
    l.tita.fazer(id);
    l.cena.correr(antes);
    l.tita.cair();
    assert.ok(!l.cena.perigos.lista.length && !l.tita.agenda.length && !l.tita.gole, id);
  }
});

test('uma luta inteira, com a maré correndo, não trava nem perde a conta', () => {
  const { cena, tita } = luta({ evento: 'tempestade' });
  cena.jogador.x = 60;
  tita.espera = 0;
  const vistos = new Set();
  for (let i = 0; i < 60 * 90; i++) {
    cena.jogador.x += cos(i / 90) * 1.5;
    cena.jogador.y += sin(i / 90) * 1.5;
    tita.e.vida = max(1000, tita.e.vida - (i % 600 < 200 ? 9 : 1));
    cena.quadro();
    if (tita.ultimo) vistos.add(tita.ultimo);
    assert.ok(tita.tamanho >= 1 && tita.tamanho <= 5 && Number.isFinite(tita.e.x + tita.e.y + tita.e.raio + tita.escala));
  }
  assert.ok(vistos.size >= 4, [...vistos].join());
});

// Medição larga, fora dos testes: MEDIR=200 node testes/tita.test.js
if (process.env.MEDIR) {
  for (const ataque of ['punho', 'palmada', 'explode', 'absorvido']) for (const v of [81, 90, 99]) {
    const l = [];
    for (const tamanho of ataque === 'explode' ? [5] : TAMANHOS) for (const vida of ataque === 'punho' ? [1, 0.2] : [1]) l.push(`${tamanho}${vida < 1 ? ' duplo' : ''}: ${(100 * saidas(ataque, Number(process.env.MEDIR), { v, tamanho, vida, evento: ataque === 'absorvido' ? 'tempestade' : null })).toFixed(1)}`);
    console.log(ataque, v, l.join('  '));
  }
}
