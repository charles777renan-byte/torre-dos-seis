import test from 'node:test';
import assert from 'node:assert/strict';
import { Gigante } from '../src/chefes/Gigante.js';
import { Barreiras } from '../src/entidades/Barreiras.js';
import { Perigos } from '../src/entidades/Perigos.js';
import { Botas, pisar, pontosDasPisadas } from '../src/entidades/Pisadas.js';
import { CHEFES } from '../src/dados/chefes.js';
import { SONS } from '../src/dados/sons.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { tocaPerigo } from '../src/sistemas/perigo.js';
import { diferencaDeAngulo } from '../src/sistemas/geometria.js';
import { passoNoGelo, passoNoFirme } from '../src/sistemas/gelo.js';
import { embalo, haSaida } from '../ferramentas/saida.js';
globalThis.Phaser ??= { TintModes: { MULTIPLY: 0, FILL: 1 } };

const G = CHEFES.gigante;
const DT = 1 / 60;
const TAU = Math.PI * 2;
const sorte = (a, b) => a + Math.random() * (b - a);
const { cos, sin, hypot, floor } = Math;

/** Cena falsa: Rei, perigos e crateras de verdade, com desenhos e sons de mentira. O tempo anda na ordem do jogo. */
function luta({ ciclo = 0, d = 100, a = sorte(0, TAU), vida = 1, evento = null } = {}) {
  const tudo = new Proxy(() => tudo, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : tudo) });
  const imagem = (x = 0, y = 0) => {
    const o = { x, y, visible: true, flipX: false, depth: 0, tintMode: 0, tintTopLeft: 0, fim: false };
    const faz = {
      setPosition(px, py) { o.x = px; o.y = py; }, setVisible(v) { o.visible = v; }, setFlipX(v) { o.flipX = v; }, setDepth(v) { o.depth = v; }, setFrame(q) { o.quadro = q; }, destroy() { assert.ok(!o.fim, 'destruída duas vezes'); o.fim = true; },
    };
    return new Proxy(o, { get: (alvo, k, eu) => (k in alvo ? alvo[k] : (...v) => { faz[k]?.(...v); return eu; }) });
  };
  const cena = {
    estado: Object.assign(criarEstado('asahi'), { andar: 7, tempo: 10 }), efeitos: tudo, especial: { ritmoDe: () => 1 }, frageis: [], feridos: [], quebrados: [], avisos: [], imagens: [],
    add: { image: (x, y) => { const i = imagem(x, y); cena.imagens.push(i); return i; }, graphics: () => tudo }, dicas: { vistas: [], mostrar(k) { this.vistas.push(k); } },
    mundo: { avisar: (titulo) => cena.avisos.push(titulo) },
    jogador: { x: 0, y: 0, vx: 0, vy: 0, esquivando: 0, dir: { x: 0, y: 0 }, golpes: 0, ferir() { this.golpes++; return true; } },
    horda: {
      vivos: [], fragilizar: (e, tempo, forca) => cena.frageis.push({ tempo, forca }), quebrarBroquel: (e) => { cena.quebrados.push(e); e.broquel = 0; return true; },
      criar: (_, x, y) => ({ x, y, vivo: true, vida: 1000, vidaMax: 1000, raio: G.raio, tipo: G, lento: 0, fase: 0, altura: 0, sprite: imagem() }),
      noCirculo(x, y, r, fn) { for (const e of this.vivos) if (e.vivo && hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); },
      noLeque(x, y, r, _a, _b, fn) { this.noCirculo(x, y, r, fn); },
      naFaixa(x, y, x2, y2, l, fn) { for (const e of this.vivos) if (e.vivo && tocaPerigo({ forma: 'faixa', x, y, x2, y2, largura: l }, 0, e.x, e.y, e.raio)) fn(e); },
    },
    danificar: (e, dano, fonte, _x, _y, _f, repetido) => { cena.feridos.push({ e, dano, fonte, repetido }); },
    projeteis: { ativos: [], apagarDe() {}, disparar() {} },
  };
  cena.perigos = new Perigos(cena);
  cena.barreiras = new Barreiras(cena);
  const rei = new Gigante(cena, 'gigante', { ciclo, evento });
  cena.quadro = () => {
    cena.estado.tempo += DT;
    rei.avancar(DT);
    cena.barreiras.avancar(DT, true);
    cena.perigos.avancar(DT);
    cena.barreiras.desenhar(cena.estado.tempo);
    rei.desenhar(cena.estado.tempo);
  };
  cena.correr = (s) => { for (let i = 0; i < Math.round(s * 60); i++) cena.quadro(); };
  cena.buraco = (x, y) => cena.barreiras.cratera(x, y, G.cratera);
  // Pula a chegada e põe você à distância pedida.
  cena.perigos.lista.length = 0;
  rei.chegando = 0;
  rei.espera = 1e9;
  Object.assign(rei.e, { x: 0, y: 0, vida: 1000 * vida, intocavel: false, altura: 0 });
  while (G.fases[rei.etapa] && vida <= G.fases[rei.etapa].vida) rei.etapa++;
  Object.assign(cena.jogador, { x: cos(a) * d, y: sin(a) * d });
  return { cena, rei };
}

/** Buracos espalhados em volta de você, sem encostar uns nos outros. */
function esburacar(cena, quantos, de = 28, ate = 130) {
  for (let t = 0; t < 300 && cena.barreiras.crateras < quantos; t++) { const a = sorte(0, TAU); const d = sorte(de, ate); cena.buraco(cena.jogador.x + cos(a) * d, cena.jogador.y + sin(a) * d); }
}

/** Em quantas tentativas há saída, entrando no golpe no topo do gelo. */
function saidas(ataque, vezes, { de = 60, ate = 250, buracos = 0, longe = 130, reacao = 0.2, v = 90, ...resto } = {}) {
  let ok = 0;
  for (let k = 0; k < vezes; k++) {
    const { cena, rei } = luta({ d: sorte(de, ate), ciclo: 1, ...resto });
    const { jogador, barreiras } = cena;
    esburacar(cena, buracos, 28, longe);
    const { dir, ...e } = embalo(v);
    rei[ataque]();
    const julgar = () => cena.perigos.lista.splice(0).map((p) => ({ ...p, aoDisparar: null, dano: p.dano || (p.fraca ? 1 : 0) }));
    const perigos = julgar();
    // Os buracos que a própria Caminhada abre também entram no caminho, cada um na sua hora.
    const abrem = ataque === 'caminhada' ? perigos.filter((p, i) => perigos.length === G.caminhada.pisadas && G.caminhada.abre.includes(i)) : [];
    const livrar = (p, t) => {
      let tocou = barreiras.desviar(p);
      for (const b of abrem) if (t >= b.aviso - b.t && barreiras.foraDoBloco({ x: b.x, y: b.y, raio: G.cratera.raio }, p, 5)) tocou = true;
      return tocou;
    };
    const fila = rei.agenda.map((m) => ({ falta: m.falta, mirar: () => { cena.perigos.lista.length = 0; m.faz(); return julgar(); } }));
    if (haSaida({ perigos, heroi: { x: jogador.x, y: jogador.y, ...e }, dir, v, reacao, livrar, fila })) ok++;
  }
  return ok / vezes;
}
const quase = (ataque, vezes, resto) => { const f = saidas(ataque, vezes, resto); assert.ok(f >= 0.99 || (1 - f) * vezes <= 1, `${ataque} ${JSON.stringify(resto)}: saída em ${(f * 100).toFixed(1)}%`); };

test('a ficha: um golpe da segunda volta, avisos de 0,95 s, poses e sons', () => {
  assert.equal(G.ataques.filter((a) => a.ciclo === 1).length, 1);
  for (const { id } of G.ataques) {
    assert.ok(G[id].aviso >= 0.95, id);
    assert.ok(nomesDaPose('gigante', `${id}_aviso`)?.length >= 2 && nomesDaPose('gigante', id)?.length >= 2, id);
    assert.ok(SONS[`chefe_${id}`], `som de ${id}`);
    const { cena, rei } = luta({ ciclo: 1, vida: 0.2, d: 100 });
    esburacar(cena, 3, 40, 110);
    rei.fazer(id);
    assert.ok(cena.perigos.lista.length && rei.ocupado >= 0.95, id);
    for (const p of cena.perigos.lista) assert.ok(p.aviso >= 0.95, id);
  }
  for (const som of ['passoDoRei', 'crateraAbre', 'crateraFecha', 'coroaRacha', 'reiAtola']) assert.ok(SONS[som], som);
  assert.ok(nomesDaPose('gigante', G.tombo)?.length >= 2);
});

test('sempre há dois golpes ou mais para escolher, e cada um só na sua hora', () => {
  for (const vida of [1, 0.5, 0.2]) for (const d of [30, 89, 91, 109, 111, 250]) for (const n of [0, 1, 4]) {
    const { cena, rei } = luta({ ciclo: 1, vida, d });
    esburacar(cena, n, 30, 120);
    const o = rei.opcoes();
    assert.ok(o.length >= 2, `${vida} ${d} ${n}`);
    assert.equal(o.includes('onda'), n > 0);
    assert.equal(o.includes('eco'), n >= 2);
    assert.equal(o.includes('caminhada'), vida <= 0.6);
    assert.equal(o.includes('varrida'), d <= 110);
    assert.equal(o.includes('pedra'), d > 90);
  }
});

test('todo golpe do Rei tem saída entrando a 1,4 da sua velocidade, também com 0,3 s de reação', () => {
  for (const reacao of [0.2, 0.3]) {
    quase('pisao', 60, { reacao });
    quase('pisao', 60, { reacao, buracos: 3 });
    quase('varrida', 60, { reacao, de: 40, ate: 110 });
    quase('varrida', 40, { reacao, de: 40, ate: 110, buracos: 3 });
    quase('pedra', 40, { reacao, de: 90 });
    quase('pedra', 40, { reacao, de: 90, buracos: 3 });
    quase('caminhada', 60, { reacao, buracos: 3, vida: 0.5 });
    quase('caminhada', 60, { reacao, buracos: 6, vida: 0.5 });
    quase('eco', 60, { reacao, buracos: 5 });
    quase('onda', 40, { reacao, buracos: 1 });
  }
  for (const v of [81, 99]) quase('pisao', 40, { v, buracos: 2 });
  assert.ok(saidas('pisao', 40, { v: 12 }) < 0.5, 'a conta sabe reprovar');
});

test('a onda dupla tem saída e gira em volta do mesmo buraco', () => {
  for (const v of [81, 90, 99]) quase('onda', 40, { v, buracos: 1, vida: 0.2 });
  quase('onda', 40, { reacao: 0.3, buracos: 1, vida: 0.2 });
  for (let k = 0; k < 40; k++) {
    const { cena, rei } = luta({ vida: 0.2, d: 100 });
    esburacar(cena, 1, 30, 120);
    const b = cena.barreiras.blocos.find((o) => o.vivo);
    rei.fazer('onda');
    const [p] = cena.perigos.lista;
    cena.correr(2);
    const q = cena.perigos.lista.find((o) => o !== p && o.forma === 'anel');
    for (const o of [p, q]) {
      assert.ok(Math.abs(hypot(o.x - b.x, o.y - b.y) - G.onda.longe) < 0.01, 'bate a 100 px do buraco');
      assert.ok(!tocaPerigo(o, o.aviso + (G.onda.longe + 30 - G.onda.r0) / G.onda.velocidade, b.x + cos(o.angulo) * 30, b.y + sin(o.angulo) * 30), 'atrás do buraco não fere');
    }
    const giro = diferencaDeAngulo(p.angulo, q.angulo);
    assert.ok(giro >= 1.2 - 1e-6 && giro <= 1.8 + 1e-6);
    assert.ok(b.vivo && b.acesa);
    assert.equal(rei.ondas.length, 2);
    cena.correr(3);
    assert.ok(b.vivo && !b.acesa, 'o azul apaga quando a onda acaba');
  }
});

test('quem fica parado leva a onda; quem está atrás do buraco, não', () => {
  const ferido = (atras) => {
    const { cena, rei } = luta({ d: 150 });
    const j = cena.jogador;
    const b = cena.buraco(j.x + 30, j.y);
    rei.fazer('onda');
    const [p] = cena.perigos.lista;
    const a = atras ? p.angulo : p.angulo + 1.6;
    Object.assign(j, { x: b.x + cos(a) * 32, y: b.y + sin(a) * 32 });
    cena.correr(3.2);
    return j.golpes > 0;
  };
  assert.equal(ferido(true), false);
  assert.equal(ferido(false), true);
});

/** Uma mão simples: vai para o ponto, escolhendo entre oito direções. */
function guiar(cena, alvo, gelo) {
  const { jogador: j, barreiras } = cena;
  let melhor = Infinity;
  for (let i = 0; i <= 8; i++) {
    const [dx, dy] = i ? [cos(i * TAU / 8), sin(i * TAU / 8)] : [0, 0];
    const c = { x: j.x, y: j.y, vx: j.vx, vy: j.vy };
    for (let q = 0; q < 15; q++) { (gelo ? passoNoGelo : passoNoFirme)(c, dx, dy, 90, DT); c.x += c.vx * DT; c.y += c.vy * DT; barreiras.desviar(c); }
    const d = hypot(c.x - alvo.x, c.y - alvo.y);
    if (d < melhor) { melhor = d; Object.assign(j.dir, { x: dx, y: dy }); }
  }
}

test('a abertura ensina o truque: quem ficou no abrigo prende o pé dele em 90% ou mais', () => {
  let presos = 0;
  let vivos = 0;
  const vezes = 120;
  for (let k = 0; k < vezes; k++) {
    const { cena, rei } = luta({ d: sorte(80, 200) });
    const { jogador: j } = cena;
    const gelo = k % 2 === 0;
    const golpes = [];
    const fazer = rei.fazer.bind(rei);
    rei.fazer = (id) => { golpes.push(id); fazer(id); };
    rei.espera = 0;
    let desde = 0;
    for (let i = 0; i < 60 * 12 && golpes.length < 4 && !rei.tombada; i++) {
      if (golpes.length !== desde) { desde = golpes.length; j.vez = i + 15; } // reação
      const b = cena.barreiras.blocos.find((o) => o.vivo && o.cratera);
      const onda = cena.perigos.lista.find((p) => p.forma === 'anel');
      if (i % 6 === 0 && i >= (j.vez ?? 0)) {
        if (golpes.length === 1 && !b) guiar(cena, { x: j.x + 60, y: j.y }, gelo); // sai do primeiro Pisão
        else if (onda) guiar(cena, { x: b.x + cos(onda.angulo) * 40, y: b.y + sin(onda.angulo) * 40 }, gelo);
        else Object.assign(j.dir, { x: 0, y: 0 });
      }
      (gelo ? passoNoGelo : passoNoFirme)(j, j.dir.x, j.dir.y, 90, DT);
      j.x += j.vx * DT;
      j.y += j.vy * DT;
      cena.quadro();
      if (golpes.length === 3 && rei.agenda.length === 0) j.golpesAntes ??= j.golpes;
    }
    assert.deepEqual(golpes.slice(0, 3), ['pisao', 'onda', 'pisao']);
    if (!(j.golpesAntes ?? j.golpes)) vivos++;
    if (rei.tombada > 0) presos++;
  }
  assert.ok(presos / vezes >= 0.9, `prendeu ${presos} de ${vezes}`);
  assert.ok(vivos / vezes >= 0.9, `passou ileso até ali em ${vivos} de ${vezes}`);
});

test('o pé afunda num buraco que já existia: 2,4 s com mais 80% de dano, e o buraco se gasta', () => {
  const { cena, rei } = luta({ d: 100, a: 0 });
  const j = cena.jogador;
  const b = cena.buraco(j.x + 45, j.y);
  rei.fazer('pisao');
  assert.ok(b.racha && cena.dicas.vistas.includes('buraco'));
  cena.correr(1.1);
  assert.ok(rei.tombada > 0 && j.golpes > 0, 'e ainda fere quem ficou embaixo');
  assert.deepEqual(cena.frageis, [{ tempo: 2.4, forca: 0.8 }]);
  assert.equal(cena.barreiras.crateras, 1, 'nenhum buraco novo');
  cena.correr(2.3);
  assert.ok(b.vivo && rei.e.manso > 0);
  cena.correr(0.2);
  assert.ok(!b.vivo && rei.tombada <= 0 && rei.e.altura === 0);
  // Fora dos 50 px, ele não cai.
  const l = luta({ d: 100, a: 0 });
  const c = l.cena.buraco(l.cena.jogador.x + 64, l.cena.jogador.y);
  l.rei.fazer('pisao');
  assert.ok(!c.racha);
  l.cena.correr(1.2);
  assert.ok(!(l.rei.tombada > 0));
  assert.equal(l.cena.barreiras.crateras, 2, 'e abre outro');
});

test('na Caminhada só a pisada do meio afunda; ela apaga as marcas que faltavam, e as outras pulam os buracos', () => {
  const { cena, rei } = luta({ d: 100, a: 0, vida: 0.5 });
  const j = cena.jogador;
  cena.buraco(j.x, j.y + 40);
  rei.fazer('caminhada');
  assert.equal(cena.perigos.lista.length, 5);
  cena.correr(G.caminhada.aviso + 2 * G.caminhada.cada + 0.05);
  assert.ok(rei.tombada > 0);
  assert.ok(cena.perigos.lista.length <= 1, 'só a que acabou de cair');
  cena.correr(0.2);
  assert.equal(cena.perigos.lista.length, 0);
  // Um buraco na linha, longe de você: aquela pisada não existe.
  const l = luta({ d: 160, a: 0, vida: 0.5 });
  const pontos = pontosDasPisadas({ x: 160, y: 0, angulo: 0, ...G.caminhada });
  l.cena.buraco(pontos[0].x, pontos[0].y);
  l.rei.fazer('caminhada');
  assert.equal(l.cena.perigos.lista.length, 4);
  l.cena.correr(3.2);
  assert.ok(!(l.rei.tombada > 0) && l.rei.ocupado <= 0);
  assert.equal(l.cena.barreiras.crateras, 3, 'a segunda e a quarta abriram buracos');
});

test('crateras: seis no máximo, 62 px entre elas, e nunca some a que serve de abrigo ou vai prender o pé', () => {
  const { cena } = luta({ d: 0 });
  const { barreiras } = cena;
  const primeira = cena.buraco(0, 0);
  const segunda = cena.buraco(100, 0);
  primeira.acesa = true;
  assert.equal(cena.buraco(61, 0), null);
  for (let i = 0; i < 12; i++) { cena.estado.tempo += 0.01; assert.ok(cena.buraco(i * 70, 200)); assert.ok(barreiras.crateras <= 6); }
  assert.ok(primeira.vivo && !segunda.vivo);
  const abertas = barreiras.blocos.filter((b) => b.vivo);
  assert.equal(abertas.length, 6);
  for (const p of abertas) for (const q of abertas) assert.ok(p === q || hypot(p.x - q.x, p.y - q.y) >= 62);
  // Uma luta inteira também respeita os dois limites.
  const l = luta({ ciclo: 1, vida: 0.5, d: 80 });
  l.rei.espera = 0;
  for (let i = 0; i < 60 * 60; i++) {
    if (i % 50 === 0) l.cena.jogador.dir = { x: cos(i), y: sin(i) };
    l.cena.jogador.x += l.cena.jogador.dir.x * 1.5;
    l.cena.jogador.y += l.cena.jogador.dir.y * 1.5;
    l.cena.quadro();
    assert.ok(l.cena.barreiras.crateras <= 6);
    assert.ok(Number.isFinite(l.rei.e.x + l.rei.e.y + l.rei.e.altura) && l.rei.e.altura >= 0);
  }
});

test('nasce com você em cima, e a borda empurra para fora', () => {
  const { cena } = luta({ d: 0 });
  const j = Object.assign(cena.jogador, { x: 4, y: 3 });
  assert.ok(cena.buraco(0, 0));
  for (let i = 0; i < 15; i++) cena.barreiras.avancar(DT, true);
  assert.ok(hypot(j.x, j.y) >= G.cratera.raio + 4.5);
});

test('a pedra e a faixa param no primeiro buraco, que fica tapado; atrás dele ninguém se fere', () => {
  const rolar = (buraco) => {
    const { cena, rei } = luta({ d: 200, a: 0 });
    const b = buraco && cena.buraco(120, 5);
    rei.fazer('pedra');
    const [p] = cena.perigos.lista;
    cena.correr(3);
    assert.equal(rei.rolando, null);
    return { b, fim: p.x2, golpes: cena.jogador.golpes };
  };
  const livre = rolar(false);
  assert.ok(livre.golpes > 0 && Math.abs(livre.fim - G.pedra.distancia) < 1);
  const tapada = rolar(true);
  assert.ok(!tapada.golpes && !tapada.b.vivo && tapada.fim < 125);
});

test('com a pedra rolando ele não salta até quem foge: ela para junto com a faixa', () => {
  const { cena, rei } = luta({ d: 250, a: 0 });
  const j = cena.jogador;
  rei.fazer('pedra');
  let saltou = 0;
  for (let i = 0; i < 4 * 60; i++) {
    j.x += 99 * DT;
    cena.quadro();
    if (rei.chegando > 0) saltou ||= i * DT;
    if (rei.rolando) assert.ok(!(rei.chegando > 0) && cena.perigos.lista.includes(rei.rolando.faixa), 'pedra sem marca no chão');
  }
  assert.ok(saltou > 1.5, 'depois dela, ele vai buscar você');
});

test('os golpes levam a horda comum e partem broquéis, mas poupam elites e chefes', () => {
  for (const { id } of G.ataques) {
    const { cena, rei } = luta({ ciclo: 1, vida: 0.5, d: 100, a: 0 });
    cena.buraco(60, 60);
    cena.buraco(170, 10);
    const bicho = (extra) => ({ vivo: true, x: 100, y: 0, raio: 9, vida: 50, vidaMax: 50, tipo: {}, broquel: 0, ...extra });
    cena.horda.vivos = [];
    for (let i = 0; i < 90; i++) cena.horda.vivos.push(bicho({ x: 20 + (i % 10) * 20, y: -80 + floor(i / 10) * 20, broquel: 5 }));
    cena.horda.vivos.push(bicho({ elite: true, broquel: 5 }), bicho({ tipo: { chefe: true } }));
    rei.fazer(id);
    rei.espera = 1e9;
    cena.correr(4);
    assert.ok(cena.feridos.length, id);
    for (const f of cena.feridos) assert.ok(!f.e.elite && !f.e.tipo.chefe && f.fonte === 'gigantes' && f.repetido, id);
    const vezes = new Map();
    for (const f of cena.feridos) vezes.set(f.e, (vezes.get(f.e) ?? 0) + 1);
    if (id !== 'caminhada' && id !== 'eco') assert.ok([...vezes.values()].every((n) => n === 1), `${id} fere cada um uma vez`);
    assert.equal(cena.quebrados.length > 0, id === 'pisao' || id === 'caminhada', id);
  }
});

test('durante todo o golpe o corpo dele não fere', () => {
  for (const { id } of G.ataques) {
    const { cena, rei } = luta({ ciclo: 1, vida: 0.2, d: 100 });
    esburacar(cena, 3, 40, 110);
    rei.fazer(id);
    cena.quadro();
    for (; rei.ocupado > DT * 2;) { assert.ok(rei.e.manso > 0, id); cena.quadro(); }
    cena.correr(0.1);
    assert.ok(!(rei.tombada > 0) && rei.e.altura === 0 && !rei.passo, id);
  }
});

test('as fases: a coroa racha, depois cai, e a pressa entra no fim', () => {
  const { cena, rei } = luta({});
  rei.e.vida = 590;
  cena.correr(0.1);
  assert.deepEqual(cena.avisos, ['A coroa rachou']);
  assert.equal(rei.coroa.quadro, 'coroa_1');
  rei.e.vida = 240;
  cena.correr(0.1);
  assert.deepEqual(cena.avisos, ['A coroa rachou', 'A coroa caiu']);
  assert.ok(rei.coroa.visible && rei.coroaCai > 0);
  cena.correr(1);
  assert.ok(!rei.coroa.visible);
  assert.equal(rei.andamento.descanso, G.pressa.descanso);
});

test('ao cair, no meio de qualquer golpe, nada fica no chão', () => {
  for (const { id } of G.ataques) for (const antes of [0.5, 1.3]) {
    const { cena, rei } = luta({ ciclo: 1, vida: 0.2, d: 100 });
    esburacar(cena, 4, 40, 120);
    rei.fazer(id);
    cena.correr(antes);
    rei.cair();
    assert.equal(cena.perigos.lista.length, 0, id);
    assert.equal(cena.barreiras.crateras, 0, id);
    assert.ok(!rei.agenda.length && !rei.rolando && !rei.aneis.length && rei.coroa.fim && rei.rocha.fim, id);
    for (let i = 0; i < 60; i++) { cena.estado.tempo += DT; cena.barreiras.desenhar(cena.estado.tempo); }
    assert.ok(cena.imagens.every((i) => i.fim || !i.visible), id);
  }
});

test('sem buraco por perto, a Onda e o Eco viram um Pisão', () => {
  for (const id of ['onda', 'eco']) {
    const { cena, rei } = luta({ ciclo: 1, d: 100 });
    rei.fazer(id);
    assert.equal(cena.perigos.lista[0].forma, 'circulo');
    assert.equal(rei.ultimo, 'pisao');
  }
});

test('as botas: caem na hora marcada, somem depois e nada nasce por quadro', () => {
  const { cena } = luta({});
  const antes = cena.imagens.length;
  const botas = new Botas(cena);
  const criadas = cena.imagens.length;
  assert.ok(criadas > antes);
  for (let i = 0; i < 7; i++) botas.descer(i * 58, 0, 1.1 + i * 0.35, i % 2 === 1);
  const [primeira] = botas.lista;
  for (let t = 0; t < 1.05; t += DT) { botas.avancar(DT); botas.desenhar(t); }
  assert.ok(primeira.sombra.visible && primeira.bota.visible && primeira.bota.y < 12);
  for (let t = 0; t < 0.1; t += DT) { botas.avancar(DT); botas.desenhar(t); }
  assert.equal(primeira.bota.quadro, 'bota_1');
  for (let t = 0; t < 3; t += DT) { botas.avancar(DT); botas.desenhar(t); }
  assert.ok(botas.lista.every((b) => !b.viva && !b.bota.visible && !b.sombra.visible));
  for (let i = 0; i < 40; i++) botas.descer(0, 0, 1);
  assert.equal(cena.imagens.length, criadas);
  botas.limpar();
  assert.ok(botas.lista.every((b) => !b.viva));
});

test('pisar abre o buraco pedido e o devolve', () => {
  const { cena } = luta({ d: 300 });
  const n = { raio: 34, parte: 0.6 };
  assert.equal(pisar(cena, 0, 0, n), null);
  const b = pisar(cena, 0, 0, { ...n, cratera: { raio: 22, dura: 12, entre: 62, maximo: 6 } });
  assert.ok(b.vivo && b.cratera && b.x === 0);
  assert.equal(pisar(cena, 30, 0, { ...n, cratera: { raio: 22, dura: 12, entre: 62, maximo: 6 } }), null);
  cena.estado.tempo += 12.1;
  cena.barreiras.avancar(DT, true);
  assert.ok(!b.vivo);
});
