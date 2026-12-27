import './apoio-do-sorteio.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Colosso } from '../src/chefes/Colosso.js';
import { Mare } from '../src/entidades/Mare.js';
import { Esteiras } from '../src/entidades/Esteiras.js';
import { Perigos } from '../src/entidades/Perigos.js';
import { CHEFES } from '../src/dados/chefes.js';
import { ORDEM_DAS_PECAS, PECAS } from '../src/dados/colosso.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { DICAS } from '../src/dados/dicas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { fereEm, fimDoPerigo } from '../src/sistemas/perigo.js';
import { passoNoFirme } from '../src/sistemas/gelo.js';
import { lavaDaqui, quandoSobe } from '../src/sistemas/saidaSeca.js';
import { saidaNaEsteira } from '../src/sistemas/saidaNaEsteira.js';
import { embalo, haSaida } from '../ferramentas/saida.js';
globalThis.Phaser ??= { TintModes: { MULTIPLY: 0, FILL: 1 } };

const C = CHEFES.colosso;
const DT = 1 / 60;
const TAU = Math.PI * 2;
const PES = 6;
const VIDA = 60000;
const { cos, sin, hypot, random, max, min, atan2, floor } = Math;
const sorte = (a, b) => a + random() * (b - a);
/** Toda ordem em que quatro das seis podem cair. */
const ORDENS = (function todas(l, n) { return n ? l.flatMap((x) => todas(l.filter((y) => y !== x), n - 1).map((r) => [x, ...r])) : [[]]; }(ORDEM_DAS_PECAS, 4));

/** Cena falsa: Colosso, peças, perigos, maré e esteiras de verdade, com desenhos e sons de mentira. O tempo anda na ordem do jogo. */
function luta({ ciclo = 0, evento = null, lava = 'oficina', d = 90, a = sorte(0, TAU), onde = null, multVida = 1 } = {}) {
  const tudo = new Proxy(() => tudo, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : tudo) });
  const boneco = () => ({ flipX: false, visivel: true, setFlipX(v) { this.flipX = v; return this; }, setScale() { return this; }, setVisible(v) { this.visivel = v; return this; } });
  let serie = 0;
  const cena = {
    estado: Object.assign(criarEstado('asahi'), { andar: 11, tempo: 10 }), efeitos: tudo, especial: { ritmoDe: () => 1 }, avisos: [], curas: [], feridos: [], pesos: [],
    textures: { get: () => ({}) }, add: { graphics: () => new Proxy({ destruido: false }, { get: (o, k) => (k in o ? o[k] : k === 'destroy' ? () => { o.destruido = true; } : tudo) }), image: () => tudo, tileSprite: () => tudo },
    dicas: { vistas: new Set(), mostrar(k) { this.vistas.add(k); } }, mundo: { vencido: false, avisar: (titulo) => cena.avisos.push(titulo) },
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, golpes: [], ate: 0, passaPorCima: true, px: 0, py: 0, arrastar(vx, vy) { this.px = vx; this.py = vy; }, ferir() { if (cena.estado.tempo < this.ate) return false; this.ate = cena.estado.tempo + 0.6; const p = cena.perigos.lista.find((q) => q.dono && q.dano > 0 && fereEm(q, q.t, this.x, this.y)); this.golpes.push(p ? (p.dono === chefe ? (chefe.nucleo ? 'pulso' : chefe.ultimo) : `solta ${p.dono.tipo.peca}`) : 'corrida'); return true; } },
    energia: { ativos: [] }, projeteis: { ativos: [], apagarDe() {}, disparar() {} }, curarPontos: (n) => cena.curas.push(n),
    horda: {
      vivos: [], fragilizar: (e, tempo, forca) => { e.fragil = forca; e.fragilAte = cena.estado.tempo + tempo; },
      criar(t, x, y, multVida) {
        const tipo = typeof t === 'string' ? CHEFES[t] : t;
        const vida = (tipo === C ? VIDA : VIDA * C.solta.vida) * multVida;
        const e = { x, y, tipo, vivo: true, serie: ++serie, vida, vidaMax: vida, raio: tipo.raio, sobe: tipo.sobe, velocidade: tipo.velocidade, lento: 0, fase: 0, altura: 0, fragilAte: 0, preso: 0, sprite: boneco() };
        this.vivos.push(e);
        return e;
      },
      noCirculo(x, y, r, fn) { for (const e of this.vivos) if (hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); },
      naFaixa() {}, noLeque() {},
    },
  };
  cena.danificar = (e, dano, fonte, ox = cena.jogador.x, oy = cena.jogador.y) => {
    if (!e.vivo || e.intocavel) return;
    cena.feridos.push({ e, fonte });
    const passa = dano * (e.fragilAte > cena.estado.tempo ? 1 + e.fragil : 1);
    e.vida -= passa;
    e.controle?.aoLevar?.(passa, ox, oy);
    if (e.vida <= 0 && !e.controle?.resiste?.()) { e.vivo = false; if (e === chefe.e) { cena.mundo.vencido = true; chefe.cair(); } }
  };
  cena.perigos = new Perigos(cena);
  cena.mare = new Mare(cena);
  cena.mare.vestirAndar = () => {}; // aqui ninguém pinta o chão
  cena.mare.entrarNoAndar({ lava });
  cena.esteiras = new Esteiras(cena);
  Object.assign(cena.esteiras, { ativa: lava === 'oficina', ox: cena.mare.ox, oy: cena.mare.oy });
  const chefe = new Colosso(cena, 'colosso', { ciclo, evento, multVida });
  chefe.e.controle = chefe; // é o Mundo quem põe
  cena.quadro = () => {
    const j = cena.jogador;
    j.px = 0; j.py = 0;
    cena.estado.tempo += DT;
    if (chefe.e.vivo) chefe.avancar(DT);
    const { vivos } = cena.horda;
    for (const e of vivos) if (e.vivo && e.modulo) { e.modulo.mover(e, DT, hypot(j.x - e.x, j.y - e.y), 1); assert.ok(typeof e.modulo.quadro(e) === 'string' || !e.vivo); }
    if (chefe.e.vivo) chefe.desenhar(cena.estado.tempo);
    cena.mare.avancar(DT);
    cena.esteiras.avancar(DT);
    cena.perigos.avancar(DT);
    cena.horda.vivos = vivos.filter((e) => e.vivo);
    j.x += j.px * DT;
    j.y += j.py * DT;
  };
  cena.correr = (s) => { for (let i = 0; i < Math.round(s * 60); i++) cena.quadro(); };
  // Pula a chegada e põe você à distância pedida.
  cena.perigos.lista.length = 0;
  chefe.chegando = 0;
  chefe.espera = 1e9;
  const lugar = onde ?? { x: 0, y: 0 };
  Object.assign(cena.jogador, lugar);
  Object.assign(chefe.e, { x: lugar.x - cos(a) * d, y: lugar.y - sin(a) * d, intocavel: false, altura: 0 });
  return { cena, chefe };
}
/** Bate nele vindo do lado desta peça. */
const bater = ({ cena, chefe: { e } }, id, dano) => { const { angulo } = PECAS[id]; cena.danificar(e, dano, 'golpe', e.x + cos(angulo) * 60, e.y + sin(angulo) * 60); };
/** Arranca estas peças, na ordem, e deixa a luta pronta para seguir. */
function arrancar(l, ordem) {
  ordem.forEach((id) => { l.chefe.escolhida = id; l.chefe.e.vida = l.chefe.e.vidaMax * (C.quedas[l.chefe.ordem.length] - 0.001); l.chefe.semCair = 0; l.cena.quadro(); });
  assert.deepEqual(l.chefe.ordem, ordem);
}
const girarMare = (cena, s = sorte(0, 26)) => { for (let t = 0; t < s; t += DT) cena.mare.avancar(DT); };

test('a ficha: os números combinados, poses para tudo, avisos de sobra e textos do jeito do jogo', () => {
  assert.deepEqual([C.nome, C.titulo, C.artigo, C.quedas.length], ['Colosso Sete', 'a Obra sem Dono', 'o', 4]);
  assert.ok(DICAS.colosso && DICAS.peca);
  for (const id of ['martelada', 'morsa', 'giro2', 'cravos', 'vapor']) for (const p of [id, `${id}_aviso`]) assert.ok(nomesDaPose('colosso', p)?.length >= 2, p);
  for (const p of ['abala', 'coracao_corre', 'coracao_cansa']) assert.ok(nomesDaPose('colosso', p)?.length >= 2, p);
  for (const [id, p] of Object.entries(PECAS)) {
    for (const g of ['anda', 'aviso', 'ataca', 'cansa']) assert.ok(nomesDaPose('colosso', `s_${id}_${g}`)?.length >= 2, `${id} ${g}`);
    assert.ok(p.golpe.aviso >= 0.85 && p.semElite && p.raro && p.porGolpe <= 0.25 && !p.chefe && p.peca === id);
    for (const t of p.aviso) assert.ok(!/[—–…]|\.\.\./.test(t) && t !== t.toUpperCase(), t);
  }
  for (const id of ['martelada', 'morsa', 'giro2', 'cravos', 'vapor']) assert.ok(C[id].aviso >= 0.9, id);
  assert.ok(!('rebites' in C), 'Jogo.danificar lê "rebites" na ficha: é o broquel do Cavaleiro de Cinza');
});

test('o lado de onde vem o golpe escolhe a peça, e só o corpo dela conta', () => {
  for (const id of ORDEM_DAS_PECAS) {
    const l = luta();
    bater(l, id, 100);
    l.cena.quadro();
    assert.equal(l.chefe.escolhida, id);
    assert.ok(l.cena.dicas.vistas.has('colosso'));
    l.chefe.e.vida = l.chefe.e.vidaMax * 0.8;
    l.cena.quadro();
    assert.deepEqual(l.chefe.ordem, [id]);
    assert.ok(!l.chefe.tem(id) && l.chefe.soltas.lista[0].id === id && l.chefe.faltam.has(id));
    assert.ok(l.chefe.pecaDoLado(cos(PECAS[id].angulo), sin(PECAS[id].angulo)) !== id, 'o lado aberto passa a valer para a vizinha');
  }
  const l = luta({ a: PECAS.morsa.angulo });
  l.cena.danificar(l.chefe.e, 100, 'raio', l.chefe.e.x, l.chefe.e.y); // nasceu em cima dele: vale o lado de quem joga
  l.cena.quadro();
  assert.equal(l.chefe.escolhida, 'morsa');
});

test('mudar de lado muda a escolha, sem ela pular a cada golpe', () => {
  const l = luta();
  for (let i = 0; i < 180; i++) { bater(l, 'martelo', 10); l.cena.quadro(); }
  assert.equal(l.chefe.escolhida, 'martelo');
  let t = 0;
  while (l.chefe.escolhida !== 'morsa' && t < 10) { bater(l, 'morsa', 10); l.cena.quadro(); t += DT; }
  assert.ok(t > 0.5 && t < 5, `levou ${t.toFixed(1)} s`);
  let trocas = 0; let antes = l.chefe.escolhida;
  for (let i = 0; i < 300; i++) { bater(l, i % 2 ? 'morsa' : 'engrenagem', 4); l.cena.quadro(); if (l.chefe.escolhida !== antes) { trocas++; antes = l.chefe.escolhida; } }
  assert.ok(trocas <= 1);
});

test('a cada quinto cai uma peça, o golpe marcado some, ele balança e perde o golpe dela', () => {
  const l = luta({ d: 60, a: PECAS.martelo.angulo });
  l.chefe.fazer('martelada');
  assert.ok(l.cena.perigos.lista.length > 0);
  arrancar(l, ['martelo']);
  assert.equal(l.cena.perigos.lista.length, 0);
  assert.ok(l.chefe.sacudindo > 0 && l.chefe.e.fragil === C.sacode.fragil && l.chefe.e.manso > 0);
  assert.deepEqual(l.cena.avisos, [PECAS.martelo.aviso[0]]);
  for (let i = 0; i < 200; i++) assert.ok(!l.chefe.opcoes().includes('martelada'));
  for (const id of ORDEM_DAS_PECAS) {
    const m = luta({ d: 60, a: sorte(0, TAU) });
    arrancar(m, [id]);
    const { ataques } = C;
    assert.ok(!m.chefe.opcoes().some((x) => ataques.find((q) => q.id === x).peca === id), id);
    assert.ok(m.chefe.opcoes().includes('vapor'));
  }
});

test('por mais forte que se bata, as peças caem uma de cada vez, com tempo entre elas, e nada o derruba antes do coração', () => {
  const l = luta();
  bater(l, 'morsa', VIDA * 3);
  assert.ok(l.chefe.e.vivo && Math.abs(l.chefe.e.vida - l.chefe.e.vidaMax * C.quedas[0]) < 1);
  const quando = [];
  for (let i = 0; i < 60 * 30 && !l.chefe.nucleo; i++) { const n = l.chefe.ordem.length; bater(l, 'morsa', VIDA * 3); l.cena.quadro(); if (l.chefe.ordem.length > n) quando.push(i * DT); }
  assert.equal(quando.length, 4);
  for (let i = 1; i < 4; i++) assert.ok(quando[i] - quando[i - 1] >= C.entreQuedas - DT);
  assert.ok(l.chefe.nucleo && l.chefe.e.vivo);
  bater(l, 'cabeca', VIDA);
  assert.ok(!l.chefe.e.vivo && l.cena.mundo.vencido);
});

test('o dano guardado no Tempo Parado também derruba uma peça só, e a vida nunca sobe', () => {
  const l = luta(); const { e } = l.chefe;
  e.vida -= e.vidaMax * 0.7; l.chefe.segurar(); // é o que Jogo.descontar faz
  assert.ok(Math.abs(e.vida - e.vidaMax * C.quedas[0]) < 1);
  let antes = e.vida;
  for (let i = 0; i < 90; i++) { l.cena.quadro(); if (i % 10 === 0) bater(l, 'morsa', 5); assert.ok(e.vida <= antes + 1e-6); antes = e.vida; }
  assert.equal(l.chefe.ordem.length, 1);
});

test('quebrar a peça cura e limpa o aviso dela; prendê-la no meio do golpe também limpa', () => {
  for (const id of ORDEM_DAS_PECAS) {
    const l = luta({ d: 90 });
    arrancar(l, [id]);
    const p = l.chefe.soltas.lista[0];
    assert.ok(p.e.estreia && p.e.manso, 'no voo ninguém a segura');
    for (let i = 0; i < 60 * 12 && p.fase !== 'avisa'; i++) { Object.assign(l.cena.jogador, { x: p.e.x + 50, y: p.e.y }); l.cena.quadro(); }
    assert.equal(p.fase, 'avisa', id);
    assert.ok(l.cena.perigos.lista.some((q) => q.dono === p.e));
    l.chefe.soltas.largar(p.e);
    assert.ok(p.fase === 'cansa' && !l.cena.perigos.lista.some((q) => q.dono === p.e), id);
    for (let i = 0; i < 60 * 12 && p.fase !== 'avisa'; i++) { Object.assign(l.cena.jogador, { x: p.e.x + 50, y: p.e.y }); l.cena.quadro(); }
    l.cena.danificar(p.e, 1e9, 'golpe');
    l.cena.quadro();
    assert.ok(!l.cena.perigos.lista.some((q) => q.dono === p.e) && !l.chefe.soltas.lista.length, id);
    assert.deepEqual(l.cena.curas, [C.solta.cura]);
  }
});

test('o que é do evento e o que é da segunda volta também cabem na luta', () => {
  for (const evento of ['lua', 'nevasca', 'tempestade', 'fendas', 'degelo', 'erupcao']) {
    const l = luta({ evento, d: 100 });
    l.cena.mundo.evento = null;
    l.chefe.fazer('absorvido');
    l.cena.correr(4);
    assert.ok(l.chefe.e.vivo, evento);
  }
  assert.ok(!luta().chefe.opcoes().includes('serao'));
  const l = luta({ ciclo: 1, d: 80 });
  assert.ok(l.chefe.opcoes().includes('serao'));
  assert.ok(l.chefe.fazer('serao') && l.chefe.agenda.length === 1);
  l.cena.correr(C.serao.depois + 0.1);
  assert.equal(l.chefe.agenda.length, 0);
});

test('ao cair, em qualquer momento, nada dele fica: marcas, golpes guardados, peças, desenhos', () => {
  for (let k = 0; k < 40; k++) {
    const l = luta({ d: 70 });
    arrancar(l, ORDENS[k * 3].slice(0, k % 5));
    l.chefe.espera = 0;
    l.cena.correr(sorte(1, 7));
    l.chefe.cair();
    assert.equal(l.cena.perigos.lista.length + l.chefe.agenda.length + l.chefe.soltas.lista.length, 0);
    assert.ok(l.cena.horda.vivos.every((e) => !e.modulo || (!e.vivo && !e.sprite.visivel)));
    assert.ok(l.chefe.sinais.destruido && !l.chefe.nucleo && l.chefe.e.altura === 0 && !l.chefe.e.sprite.flipX);
  }
});

test('o coração foge, para no seco e se cansa: sempre dá para alcançá-lo a pé', () => {
  for (let k = 0; k < 60; k++) {
    const l = luta({ onde: { x: sorte(0, 1024), y: sorte(0, 1024) }, d: 80 });
    girarMare(l.cena);
    arrancar(l, ORDENS[k * 6]);
    l.chefe.e.vida = l.chefe.e.vidaMax * 0.09; l.chefe.semCair = 0; l.cena.quadro();
    const { e, nucleo } = l.chefe; const { jogador: j, mare } = l.cena;
    let longe = 0;
    for (let i = 0; i < 60 * 16; i++) {
      const d = hypot(e.x - j.x, e.y - j.y) || 1;
      j.x += ((e.x - j.x) / d) * min(81 * DT, d); j.y += ((e.y - j.y) / d) * min(81 * DT, d);
      l.cena.quadro(); longe = max(longe, d);
      if (nucleo.fase === 'ofega' && nucleo.t < DT * 2) assert.ok(!mare.vaiAlagar(e.x, e.y + PES), 'parou onde a lava chega');
    }
    assert.ok(longe < 330, `foi longe demais: ${longe.toFixed(0)}`);
    assert.ok(nucleo.dura > C.coracao.foge && hypot(e.x - j.x, e.y - j.y) < 40);
  }
});

// ---------- Saídas

/** Para onde o piloto corre: ele vê o aviso 0,3 s depois de acender, anda a pé e nunca esquiva. */
function rumoSeguro(cena, v, quer, atual, reacao = 0.3) {
  const { jogador: j, perigos, mare, esteiras } = cena;
  // Com folga, como gente faz: um pouco antes, um pouco depois e um passo mais longe da borda.
  const vistos = perigos.lista.filter((p) => (p.dano > 0 || p.fraca) && p.t >= reacao).map((p) => ({ ...p, dano: 1, aviso: p.aviso - 0.08, ativo: p.ativo + 0.16, abertura: p.abertura ? p.abertura + 0.1 : undefined }));
  const sobe = quandoSobe(mare);
  const naLava = lavaDaqui(mare, j.x, j.y, 0, sobe);
  let fim = 0.5;
  for (const p of vistos) fim = max(fim, fimDoPerigo(p) - p.t);
  const testa = (dx, dy, para) => {
    let { x, y } = j;
    for (let t = 0; t <= fim; t += 0.05) {
      if (!naLava && lavaDaqui(mare, x, y, t, sobe)) return t;
      for (const p of vistos) if (fereEm(p, p.t + t, x, y, 8)) return t;
      const e = esteiras.em(x, y + PES);
      const anda = t < para ? v : 0;
      x += (dx * anda + (e ? e.ux * e.v : 0)) * 0.05;
      y += (dy * anda + (e ? e.uy * e.v : 0)) * 0.05;
    }
    return Infinity;
  };
  // De tudo que é seguro, o que leva para mais perto de onde ele quer ir.
  let melhor = null; let nota = -Infinity;
  const l = hypot(quer.x, quer.y);
  const olhar = (x, y, para) => {
    const f = testa(x, y, para);
    const n = f === Infinity ? 100 + (l ? (x * quer.x + y * quer.y) * min(1, para) : -hypot(x, y)) + (atual && x * atual.x + y * atual.y > 0.9 ? 0.15 : 0) : f;
    if (n > nota) { nota = n; melhor = { x, y }; }
  };
  // Ainda não viu o aviso que acabou de acender: segue como ia.
  if (atual && vistos.length < perigos.lista.length && testa(atual.x, atual.y, 9) > reacao) return atual;
  olhar(0, 0, 0);
  if (l) olhar(quer.x, quer.y, 9);
  if (nota > 100.9) return melhor;
  for (const para of [9, 1, 0.5, 0.25]) for (let i = 0; i < 16; i++) olhar(cos((i / 16) * TAU), sin((i / 16) * TAU), para);
  return melhor;
}

/** Com tudo o que está no chão agora, dá para sair andando, sem esquiva e sem queimar, com a esteira levando? Responde quem procura todos os caminhos. */
function temSaida({ jogador: j, perigos, mare, esteiras }, v, reacao = 0.3) {
  const lista = perigos.lista.filter((p) => p.dano > 0 || p.fraca).map((p) => ({ ...p, dano: 1 }));
  const leva = ({ x, y }) => { const e = esteiras.em(x, y + PES); return e && { x: e.ux * e.v, y: e.uy * e.v }; };
  const heroi = { x: j.x, y: j.y, vx: j.dir.x * v, vy: j.dir.y * v };
  const naLava = lavaDaqui(mare, j.x, j.y, 0, quandoSobe(mare)); // quem já queima ali não culpa o golpe
  return haSaida({ perigos: lista, heroi, dir: [j.dir.x, j.dir.y], v, reacao, passo: passoNoFirme, leva, mare: naLava ? null : mare });
}

/** Uma luta inteira com um piloto que só anda. "ordem" são as peças que ele procura; "quebra" diz se ele vai atrás das soltas. */
function pilotar({ ordem, v = 81, quebra = random() < 0.5, dps = 1 / 48, limite = 150, prova = false, ...resto }) {
  const l = luta({ d: 130, onde: { x: sorte(0, 1024), y: sorte(0, 1024) }, ...resto });
  const { cena, chefe } = l;
  const { jogador: j, perigos, mare } = cena;
  girarMare(cena);
  for (let k = 0; k < 400 && (mare.vaiAlagar(j.x, j.y + PES)); k++) { j.x += 7; j.y += 3; }
  Object.assign(chefe.e, { x: j.x + 120, y: j.y });
  chefe.espera = 1;
  const provas = { sim: 0, nao: [] };
  if (prova) { const de = chefe.comSaida.bind(chefe); chefe.comSaida = (formas) => { const qual = de(formas); if (qual >= 0) { if (temSaida(cena, v)) provas.sim++; else provas.nao.push(chefe.ultimo); } return qual; }; }
  const usou = {}; let maisDonos = 0; let rumo = { x: 0, y: 0 }; let t = 0; let soltasMax = 0; let nucleoEm = 0; let semGolpe = 0; let maiorPausa = 0;
  for (let q = 0; !cena.mundo.vencido && t < limite; q++, t += DT) {
    const { e } = chefe;
    if (q % 4 === 0) {
      const alvoPeca = quebra && chefe.soltas.lista.find((p) => p.fase !== 'voa');
      const alvo = alvoPeca ? alvoPeca.e : e;
      const id = ordem.find((p) => chefe.tem(p));
      const quero = alvo === e && !chefe.nucleo && id ? { x: e.x + cos(PECAS[id].angulo) * 58, y: e.y + sin(PECAS[id].angulo) * 58 } : { x: alvo.x, y: alvo.y + 20 };
      const [dx, dy] = [quero.x - j.x, quero.y - j.y]; const d = hypot(dx, dy);
      const ir = d > 8 ? { x: dx / d, y: dy / d } : { x: 0, y: 0 };
      rumo = rumoSeguro(cena, v, ir, rumo);
      const perto = hypot(alvo.x - j.x, alvo.y - j.y);
      const dano = VIDA * dps * 4 * DT * (chefe.nucleo ? 0.8 : 1);
      if (perto < 95) cena.danificar(alvo, dano, 'golpe', j.x, j.y);
      if (alvo !== e && hypot(e.x - j.x, e.y - j.y) < 160) cena.danificar(e, dano * 0.5, 'magia', j.x, j.y); // as magias não param
    }
    j.dir.x = rumo.x; j.dir.y = rumo.y;
    j.x += rumo.x * v * DT; j.y += rumo.y * v * DT;
    const antes = chefe.ultimo;
    cena.quadro();
    if (cena.mundo.vencido) break;
    if (chefe.ultimo && chefe.ultimo !== antes) usou[chefe.ultimo] = (usou[chefe.ultimo] ?? 0) + 1;
    maisDonos = max(maisDonos, new Set(perigos.lista.map((p) => p.dono)).size);
    soltasMax = max(soltasMax, chefe.soltas.lista.length);
    if (chefe.nucleo && !nucleoEm) nucleoEm = t;
    if (perigos.lista.length) semGolpe = 0; else maiorPausa = max(maiorPausa, semGolpe += DT);
    assert.ok(Number.isFinite(e.x + e.y + e.vida + e.altura) && typeof e.quadroFixo === 'string');
  }
  return { t, venceu: cena.mundo.vencido, golpes: j.golpes.length, quem: j.golpes, ordem: chefe.ordem, usou, maisDonos, soltasMax, nucleoEm, maiorPausa, quebradas: chefe.soltas.quebradas, provas, l };
}

test('nas 360 ordens possíveis ele perde quatro, se parte e mostra o coração, sem travar', () => {
  assert.equal(ORDENS.length, 360);
  for (const ordem of ORDENS) {
    const l = luta({ d: 60 });
    l.chefe.espera = 0.2;
    let t = 0;
    for (; !l.cena.mundo.vencido && t < 40; t += DT) {
      bater(l, ordem.find((id) => l.chefe.tem(id)) ?? 'cabeca', (VIDA * DT) / 9);
      l.cena.quadro();
      if (l.chefe.nucleo) assert.equal(Object.keys(l.chefe.batido).length, 0);
    }
    assert.ok(l.cena.mundo.vencido, `travou: ${ordem}`);
    assert.deepEqual(l.chefe.ordem, ordem);
    assert.ok(l.cena.avisos.includes('Sobrou o coração') && !l.cena.perigos.lista.length);
  }
});

test('lutas inteiras com quem só anda, a 81 e sem esquivar: chegam ao fim, com no máximo três perigos juntos, e com poucas feridas', () => {
  let golpes = 0; let tempo = 0; const usou = {}; const quem = {}; let limpas = 0; const lutas = process.env.MEDIR ? 180 : 48; let pausa = 0; const nucleo = [];
  const pulo = floor(random() * 360);
  for (let k = 0; k < lutas; k++) {
    const ordem = ORDENS[(pulo + k * 7) % 360];
    const r = pilotar({ ordem });
    assert.ok(r.venceu, `travou: ${ordem} em ${r.ordem}, ${r.t.toFixed(0)} s, ${JSON.stringify(r.l.chefe.nucleo)}`);
    assert.ok(r.maisDonos <= 3, 'nunca mais de três perigos diferentes no chão');
    assert.equal(r.ordem.length, 4);
    golpes += r.golpes; tempo += r.t; if (!r.golpes) limpas++;
    pausa = max(pausa, r.maiorPausa); nucleo.push(r.t - r.nucleoEm);
    for (const q of r.quem) quem[q] = (quem[q] ?? 0) + 1;
    for (const q in r.usou) usou[q] = (usou[q] ?? 0) + r.usou[q];
  }
  if (process.env.MEDIR) console.log({ golpesPorMinuto: golpes / (tempo / 60), media: tempo / lutas, limpas, usou, quem, pausa, nucleo: nucleo.sort((a, b) => a - b).filter((_, i) => i % 30 === 0) });
  for (const id of ['martelada', 'morsa', 'giro2', 'cravos', 'vapor']) assert.ok(usou[id] > lutas / 6, `${id}: ${usou[id]}`);
  assert.ok(golpes / (tempo / 60) < 4.5, `${golpes} golpes em ${tempo.toFixed(0)} s`);
});

test('todo golpe, dele e das peças, com tudo o mais que está no chão, deixa saída a pé a 81, 90 e 99 px/s', () => {
  for (const v of [81, 90, 99]) {
    let sim = 0; const nao = [];
    for (let k = 0; k < (process.env.MEDIR ? 60 : 14); k++) { const r = pilotar({ ordem: ORDENS[floor(random() * 360)], v, prova: true, ciclo: k % 3 === 0 ? 1 : 0, evento: k % 4 === 1 ? 'erupcao' : k % 4 === 3 ? 'tempestade' : null }); sim += r.provas.sim; nao.push(...r.provas.nao); }
    if (process.env.MEDIR) console.log(v, sim, nao);
    assert.ok(nao.length <= max(4, sim * 0.005), `${v}: ${nao.length} de ${sim + nao.length} sem saída: ${nao}`); // medido em 13 mil golpes: 0,11% sem saída a pé; com 500 por passo, três deles podem cair juntos
  }
});
