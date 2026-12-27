import test from 'node:test';
import assert from 'node:assert/strict';
import { Verme } from '../src/chefes/Verme.js';
import { CHEFES, AVISO_MINIMO } from '../src/dados/chefes.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { DICAS } from '../src/dados/dicas.js';
import { anguloDoAnel, fimDoPerigo, raioDoAnel, tocaPerigo } from '../src/sistemas/perigo.js';
import { diferencaDeAngulo } from '../src/sistemas/geometria.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { nomesDesenhados } from '../src/arte/folhas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { passoNoFirme } from '../src/sistemas/gelo.js';
import { embalo, haSaida } from '../ferramentas/saida.js';
globalThis.Phaser ??= { TintModes: { MULTIPLY: 0, FILL: 1 } };

const V = CHEFES.verme;
const DT = 1 / 60;
const RITMOS = [81, 90, 99];
const sorte = (a, b) => a + Math.random() * (b - a);
const barril = INIMIGOS.barril;

/** Cena falsa: chefe de verdade, com desenhos e sons de mentira. */
function luta({ ciclo = 0, inteira = false, d = 100, a = sorte(0, 6.28), vida = 1, mare = null } = {}) {
  const tudo = new Proxy(() => tudo, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : tudo) });
  const sprite = () => { const s = { visivel: true }; const p = new Proxy(s, { get: (o, k) => (k in o ? o[k] : (...v) => { if (k === 'setVisible') o.visivel = v[0]; if (k === 'destroy') o.fim = true; return p; }), set: (o, k, v) => { o[k] = v; return true; } }); return p; };
  const bicho = (tipo, x, y) => ({ x, y, kx: 0, ky: 0, vivo: true, vida: 100, vidaMax: 100, raio: tipo.raio, tipo, lento: 0, fase: 0, modo: 0, altura: 0, velocidade: tipo.velocidade, serie: ++cena.series, sprite: sprite() });
  const cena = {
    estado: Object.assign(criarEstado('asahi'), { andar: 9, tempo: 10 }), efeitos: tudo, especial: { ritmoDe: () => 1 }, lista: [], frageis: [], feridos: [], series: 0, faixas: [], mare, surgidos: [],
    add: { image: sprite, graphics: () => tudo }, dicas: { vistas: [], mostrar(k) { this.vistas.push(k); } }, mundo: { avisar: (t) => cena.faixas.push(t) },
    jogador: { x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, puxao: { x: 0, y: 0 }, golpes: 0, ferir() { this.golpes++; return true; }, arrastar(x, y) { this.puxao.x += x; this.puxao.y += y; } },
    horda: {
      vivos: [],
      criar(id, x, y) { const e = Object.assign(bicho(CHEFES[id], x, y), { vida: 1000, vidaMax: 1000 }); this.vivos.push(e); return e; },
      noCirculo(x, y, r, fn) { for (const o of [...this.vivos]) if (o.vivo && Math.hypot(o.x - x, o.y - y) <= r + o.raio) fn(o); },
      puxar(o, x, y, v, dt) { const k = Math.hypot(x - o.x, y - o.y); if (k < 6) return; const p = Math.min(k, v * dt) / k; o.x += (x - o.x) * p; o.y += (y - o.y) * p; },
      deslocar(o, dx, dy) { o.x += dx; o.y += dy; }, suspender(o) { o.suspenso = true; return true; }, soltar(o) { o.suspenso = false; o.altura = 0; }, largarBote() {},
      fragilizar: (e, tempo, forca) => cena.frageis.push({ e, tempo, forca }),
    },
    surgir(id, _, { x, y }) { const e = bicho(INIMIGOS[id], x, y); cena.horda.vivos.push(e); cena.surgidos.push(id); return e; },
    danificar: (e, dano, fonte) => { cena.feridos.push({ e, dano, fonte }); if (!e.intocavel && (e.vida -= dano) <= 0) e.vivo = false; },
    projeteis: { ativos: [], apagarDe() {}, disparar() {} },
  };
  cena.perigos = {
    criar: (p) => { const q = { t: -(p.atraso ?? 0), aviso: 0.8, ativo: 0.15, dano: 0, ...p }; cena.lista.push(q); return q; },
    get lista() { return cena.lista; }, apagarDe: (dono) => { cena.lista = cena.lista.filter((p) => p.dono !== dono); },
  };
  const chefe = new Verme(cena, 'verme', { ciclo });
  /** Um quadro do jogo, na ordem de Jogo.avancar. Os barris correm até você, como no jogo. */
  cena.quadro = () => {
    cena.estado.tempo += DT;
    const { jogador: j } = cena;
    j.puxao = { x: 0, y: 0 };
    chefe.avancar(DT);
    for (const o of cena.horda.vivos) if (o.vivo && o.tipo === barril && !o.suspenso) cena.horda.puxar(o, j.x, j.y, o.velocidade, DT);
    for (const p of [...cena.lista]) { p.t += DT; if (!p.disparou && p.t >= p.aviso) { p.disparou = true; p.aoDisparar?.(p); } }
    cena.lista = cena.lista.filter((p) => p.t < fimDoPerigo(p));
    chefe.desenhar(cena.estado.tempo);
  };
  cena.correr = (s, cada = () => {}) => { for (let i = 0; i < Math.round(s * 60); i++) { cena.quadro(); cada(); } };
  if (!inteira) {
    chefe.atacar = () => {}; // só o golpe pedido
    // Pula a chegada e põe você à distância pedida.
    cena.lista.length = 0;
    chefe.chegando = 0;
    chefe.emergir(0, 0);
    chefe.agenda.length = 0;
    chefe.saltou = -9;
    chefe.espera = 1e9;
    chefe.e.vida = 1000 * vida;
    Object.assign(cena.jogador, { x: Math.cos(a) * d, y: Math.sin(a) * d });
  }
  return { cena, chefe };
}

/** Em quantas tentativas há saída andando, sem a esquiva e com 0,2 s de reação. */
function saidas(ataque, vezes, v, { de = 45, ate = 250, ...resto } = {}) {
  let ok = 0;
  for (let k = 0; k < vezes; k++) {
    const { cena, chefe } = luta({ d: sorte(de, ate), ciclo: 1, ...resto });
    const { jogador } = cena;
    const { dir, ...rumo } = embalo(v, 1);
    const heroi = { x: jogador.x, y: jogador.y, ...rumo };
    chefe[ataque]();
    const julgar = () => cena.lista.splice(0).map((p) => ({ ...p }));
    const perigos = julgar();
    // O salto só mira quando a rachadura para. As outras marcas da agenda não põem perigo no chão.
    const fila = ataque !== 'mergulho2' ? [] : chefe.agenda.filter((m) => m.falta > 1).map((m) => ({ falta: m.falta, mirar: (c) => { Object.assign(jogador, { x: c.x, y: c.y }); m.faz(); return julgar(); } }));
    if (ataque === 'mergulho2') assert.equal(fila.length, 1);
    // Na boca, o vento leva você enquanto ela está aberta.
    const { boca: n } = V;
    const { sorvo } = chefe;
    const leva = sorvo && ((p, t) => { if (t < n.aviso || t > n.aviso + n.dura || Math.hypot(p.x, p.y) > n.alcance || diferencaDeAngulo(Math.atan2(p.y, p.x), sorvo.angulo) > n.abertura) return null; const l = Math.hypot(p.x, p.y); return { x: (-p.x / l) * n.puxa, y: (-p.y / l) * n.puxa }; });
    if (haSaida({ perigos, heroi, dir, v, fila, passo: passoNoFirme, leva })) ok++;
  }
  return ok / vezes;
}
const quase = (ataque, vezes, resto) => { for (const v of RITMOS) { const f = saidas(ataque, vezes, v, resto); assert.ok(f >= 0.99 || (1 - f) * vezes <= 1, `${ataque} a ${v} px/s: saída em ${(f * 100).toFixed(1)}%`); } };

test('ficha: nome, vida, avisos, poses e um só ataque da segunda volta', () => {
  assert.deepEqual([V.nome, V.titulo, V.artigo, V.vida], ['Verme das Minas', 'a Fome de Pedra', 'o', 15000]);
  assert.equal(V.ataques.filter((a) => a.ciclo === 1).length, 1);
  const desenhados = new Set(nomesDesenhados('verme'));
  for (const q of [...V.quadros, ...V.morte, 'verme_cabeca', 'verme_rabo', 'verme_gomo_sombra', ...[0, 1, 2].flatMap((i) => [`verme_gomo_${i}`, `verme_buraco_${i}`]), ...[0, 1, 2, 3].flatMap((i) => [`verme_racha_${i}`, `verme_pedra_${i}`])]) assert.ok(desenhados.has(q), q);
  for (const { id } of V.ataques) {
    assert.ok(nomesDaPose('verme', id)?.length >= 2 && nomesDaPose('verme', `${id}_aviso`)?.length >= 2, id);
    assert.ok(V[id].aviso >= AVISO_MINIMO, id);
    const { cena, chefe } = luta({ ciclo: 1, vida: 0.2 });
    chefe.fazer(id);
    for (let i = 0; i < 120 && !cena.lista.length; i++) cena.quadro();
    assert.ok(cena.lista.length, id);
    for (const p of cena.lista) assert.ok(p.aviso >= AVISO_MINIMO, id);
  }
  assert.ok(nomesDaPose('verme', V.tombo)?.length >= 2);
  assert.equal(DICAS.boca, 'Leve um barril até a boca aberta');
});

test('todo golpe tem saída andando a 81, 90 e 99 px/s', () => {
  quase('mergulho2', 200);
  quase('cuspe', 200);
  quase('salva', 100);
  quase('boca', 200);
  quase('anel', 100);
});

test('o vento da boca sempre perde para quem anda, até com 81 px/s, e só existe dentro do cone', () => {
  const { cena, chefe } = luta({ d: 120, a: 0 });
  chefe.fazer('boca');
  cena.correr(0.9);
  assert.equal(cena.jogador.puxao.x, 0, 'no aviso ainda não puxa');
  cena.correr(0.3);
  const { puxao } = cena.jogador;
  assert.ok(puxao.x < -20 && Math.hypot(puxao.x, puxao.y) <= 40, `puxa ${puxao.x}`);
  cena.jogador.x = 0; cena.jogador.y = 120;
  cena.quadro();
  assert.equal(Math.hypot(cena.jogador.puxao.x, cena.jogador.puxao.y), 0);
});

test('salta uma, duas e três vezes conforme a vida', () => {
  for (const [vida, vezes] of [[1, 1], [0.61, 1], [0.55, 2], [0.31, 2], [0.25, 3]]) {
    const { cena, chefe } = luta({ vida });
    let golpes = 0;
    const { criar } = cena.perigos;
    cena.perigos.criar = (p) => { golpes++; assert.deepEqual([p.raio, p.dano > 0], [36, true]); return criar(p); };
    chefe.fazer('mergulho2');
    cena.correr(9);
    assert.equal(golpes, vezes, `com ${vida} da vida`);
    assert.ok(!chefe.e.intocavel);
  }
});

test('a rachadura segue você, para, e ele salta 0,8 s depois no mesmo lugar', () => {
  const { cena, chefe } = luta({ d: 200, a: 0 });
  chefe.fazer('mergulho2');
  cena.correr(1.22, () => { cena.jogador.y += 1.5; });
  const [p] = cena.lista;
  assert.ok(p && Math.hypot(p.x - cena.jogador.x, p.y - cena.jogador.y) < 6, 'para embaixo de você');
  assert.equal(p.aviso, 0.8);
  cena.correr(0.7, () => { cena.jogador.y += 1.5; });
  assert.ok(chefe.e.intocavel);
  cena.correr(0.15);
  assert.ok(!chefe.e.intocavel && chefe.e.x === p.x && chefe.e.y === p.y);
});

test('nunca some por mais de 2 s seguidos, em nenhum golpe', () => {
  for (const { id } of V.ataques) for (const vida of [1, 0.5, 0.2]) {
    const { cena, chefe } = luta({ ciclo: 1, vida });
    chefe.fazer(id);
    let seguido = 0;
    let pior = 0;
    cena.correr(12, () => { seguido = chefe.e.intocavel ? seguido + DT : 0; pior = Math.max(pior, seguido); });
    assert.ok(pior <= 2, `${id}: ${pior.toFixed(2)} s`);
    assert.ok(!chefe.e.intocavel && chefe.submerso === 0, id);
  }
  // Interrompido no meio, com o golpe apagado, ele também volta.
  const { cena, chefe } = luta();
  chefe.fazer('mergulho2');
  cena.correr(0.5);
  chefe.agenda.length = 0;
  cena.lista.length = 0;
  cena.correr(3);
  assert.ok(!chefe.e.intocavel);
});

test('na luta inteira, fica escondido menos de um quarto do tempo, com os golpes misturados', () => {
  const vistos = {};
  let pior = 0;
  for (let k = 0; k < 12; k++) {
    const { cena, chefe } = luta({ inteira: true, d: 100 });
    let escondido = 0;
    const T = 90;
    const andar = k % 3; // parado, em roda e fugindo em linha reta
    let i = 0;
    chefe.e.vida = chefe.e.vidaMax;
    cena.correr(T, () => {
      i++;
      chefe.e.vida = chefe.e.vidaMax * Math.max(0.05, 1 - i / (T * 60));
      if (andar === 1) { cena.jogador.x += Math.cos(i / 90) * 1.5; cena.jogador.y += Math.sin(i / 90) * 1.5; }
      if (andar === 2) cena.jogador.x += 1.5;
      if (chefe.e.intocavel) escondido += DT;
      if (chefe.tempoDePose < DT) vistos[chefe.ultimo] = (vistos[chefe.ultimo] ?? 0) + 1;
    });
    pior = Math.max(pior, escondido / T);
    assert.ok(Number.isFinite(chefe.e.x + chefe.e.y));
  }
  assert.ok(pior <= 0.25, `escondido ${(pior * 100).toFixed(1)}%`);
  for (const id of ['mergulho2', 'cuspe', 'anel', 'boca']) assert.ok(vistos[id] >= 3, `${id}: ${vistos[id]}`);
});

test('cinco marcas em leque, com um vão entre cada duas em que você cabe', () => {
  for (const d of [30, 60, 100, 180, 250]) {
    const { cena, chefe } = luta({ d });
    chefe.cuspe();
    const l = cena.lista;
    assert.equal(l.length, 5);
    for (let i = 0; i < l.length; i++) for (let k = i + 1; k < l.length; k++) assert.ok(Math.hypot(l[i].x - l[k].x, l[i].y - l[k].y) - l[i].raio - l[k].raio >= 16, `a ${d} px`);
  }
});

test('o anel: a saída gira devagar, é larga, e o meio também cai no fim', () => {
  const { cena, chefe } = luta({ d: 100, vida: 0.5 });
  chefe.fazer('anel');
  const anel = cena.lista.find((p) => p.forma === 'anel');
  const meio = cena.lista.find((p) => p.forma === 'circulo');
  assert.equal(anel.x, cena.jogador.x);
  const girou = diferencaDeAngulo(anguloDoAnel(anel, 2), anguloDoAnel(anel, 1));
  assert.ok(girou > 0.2 && girou < 0.45, `gira ${girou}`);
  assert.ok(raioDoAnel(anel, anel.aviso + 1) < raioDoAnel(anel, anel.aviso));
  // Na metade do aperto, a passagem ainda tem três vezes a largura do seu corpo.
  assert.ok(2 * anel.brecha * raioDoAnel(anel, anel.aviso + anel.ativo / 2) > 60);
  assert.ok(!tocaPerigo(anel, 2, anel.x + Math.cos(anguloDoAnel(anel, 2)) * raioDoAnel(anel, 2), anel.y + Math.sin(anguloDoAnel(anel, 2)) * raioDoAnel(anel, 2)));
  assert.ok(Math.abs(meio.aviso - fimDoPerigo(anel)) < 0.01);
  assert.ok(raioDoAnel(anel, fimDoPerigo(anel)) <= meio.raio + 1);
  // A cabeça corre a volta toda durante o aviso, sempre à mostra, e termina encostada na saída.
  let sumiu = false;
  cena.correr(1.4, () => { sumiu ||= chefe.e.intocavel; });
  assert.ok(!sumiu);
  const cabeca = Math.atan2(chefe.e.y - anel.y, chefe.e.x - anel.x);
  assert.ok(Math.abs(diferencaDeAngulo(cabeca, anguloDoAnel(anel, anel.t)) - anel.brecha) < 0.05);
  assert.equal(chefe.e.quadroFixo, 'verme_cabeca');
  assert.ok(chefe.e.manso > 0, 'o corpo só fere no que está marcado');
  cena.correr(3);
  assert.ok(!chefe.volta && chefe.e.sobe === V.sobe);
});

test('o corpo deitado é parede para a horda: quem está fora fica fora, quem está dentro vai com ele', () => {
  const { cena, chefe } = luta({ d: 100, vida: 0.5 });
  chefe.fazer('anel');
  const anel = cena.lista.find((p) => p.forma === 'anel');
  const { x, y } = anel;
  const tipo = { raio: 8, velocidade: 40 };
  const por = (a, r) => { const o = { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r, vivo: true, vidaMax: 10, vida: 10, raio: 8, tipo }; cena.horda.vivos.push(o); return o; };
  cena.correr(1.3);
  const a = anguloDoAnel(anel, anel.t) + Math.PI;
  const dentro = por(a, 120);
  const fora = por(a + 0.3, 172);
  const d = (o) => Math.hypot(o.x - x, o.y - y);
  for (let i = 0; i < 90; i++) { cena.quadro(); const k = d(fora); fora.x -= ((fora.x - x) / k) * 0.6; fora.y -= ((fora.y - y) / k) * 0.6; }
  const r = raioDoAnel(anel, anel.t);
  assert.ok(d(dentro) < r && d(fora) > r, `${d(dentro)} < ${r} < ${d(fora)}`);
});

test('um barril no cone: ele engole, explode por dentro e fica 2,5 s levando 40% a mais', () => {
  const { cena, chefe } = luta({ d: 110, a: 0 });
  chefe.fazer('boca');
  assert.ok(cena.dicas.vistas.includes('boca'));
  const longe = cena.surgir('kobold', 1, { x: 150, y: 10 });
  cena.correr(4);
  assert.equal(chefe.brechas, 1);
  assert.deepEqual([cena.frageis[0].tempo, cena.frageis[0].forca], [2.5, 0.4]);
  assert.ok(chefe.tombada > 0 && !chefe.e.intocavel && !longe.vivo, 'e quem já estava lá dentro cai junto');
  assert.equal(cena.jogador.golpes, 0);
  assert.equal(cena.horda.vivos.filter((o) => o.vivo && o.tipo === barril).length, 0);
  assert.equal(cena.lista.length, 0, 'não sobra marca no chão');
  // Durante 12 s ele não abre a boca outra vez.
  assert.ok(!chefe.opcoes().includes('boca'));
  cena.correr(9.5);
  assert.ok(!chefe.opcoes().includes('boca'));
  cena.correr(1.5);
  assert.ok(chefe.opcoes().includes('boca'));
});

test('sem barril por perto, um entra pela borda do lado oposto, a tempo de chegar com você no cone', () => {
  for (const a of [0, Math.PI / 2, 2.5, -0.7, -Math.PI / 2]) for (const d of [60, 110, 180]) {
    const { cena, chefe } = luta({ d, a });
    chefe.fazer('boca');
    let onde = null;
    cena.correr(3.4, () => { if (!onde && cena.surgidos.length) { const o = cena.horda.vivos.at(-1); onde = { x: o.x - cena.jogador.x, y: o.y - cena.jogador.y, protegido: o.intocavel }; } });
    assert.deepEqual(cena.surgidos, ['barril']);
    assert.ok(onde.protegido && Math.cos(Math.atan2(onde.y, onde.x) - a) > 0.99, 'do lado oposto ao dele');
    assert.equal(chefe.brechas, 1, `a ${d} px, no rumo ${a}`);
  }
  // Com um barril já por perto, nenhum outro nasce.
  const { cena, chefe } = luta({ d: 110, a: 0 });
  cena.surgir('barril', 1, { x: 230, y: 40 });
  chefe.fazer('boca');
  cena.correr(3);
  assert.equal(cena.surgidos.length, 1);
  assert.equal(chefe.brechas, 1);
});

test('fugindo para o lado, o barril não entra, e ele devolve a horda em poucas marcas', () => {
  const { cena, chefe } = luta({ d: 110, a: 0 });
  Object.assign(cena.jogador, { x: 110, y: 0 });
  chefe.fazer('boca');
  Object.assign(cena.jogador, { x: -160, y: 0 }); // atrás dele: o barril vai para lá
  const comuns = Array.from({ length: 14 }, (_, i) => cena.surgir('kobold', 1, { x: 60 + i * 5, y: (i % 5) * 6 - 12 }));
  chefe.chamarIsca(Math.PI);
  chefe.agenda = chefe.agenda.slice(-1);
  cena.correr(2.4);
  const dentro = chefe.engolidos.length;
  assert.ok(dentro > 0 && dentro <= V.boca.cabem, `engoliu ${dentro}`);
  assert.ok(comuns.filter((o) => o.intocavel).every((o) => o.suspenso && !o.sprite.visivel));
  cena.correr(0.9);
  assert.equal(chefe.brechas, 0);
  const marcas = cena.lista.filter((p) => p.dono === chefe);
  assert.ok(marcas.length >= 1 && marcas.length <= V.boca.marcas && marcas.every((p) => p.aviso >= 0.7));
  cena.correr(1.6);
  assert.equal(chefe.engolidos.length, 0);
  assert.ok(comuns.every((o) => !o.suspenso && !o.intocavel && o.sprite.visivel));
});

test('se ele cai no meio de um golpe, ninguém fica preso e nada sobra', () => {
  for (const [id, t] of [['boca', 2], ['boca', 1.2], ['anel', 2], ['mergulho2', 0.9], ['cuspe', 0.5]]) {
    const { cena, chefe } = luta({ d: 110, a: 0, vida: 0.5 });
    const comuns = Array.from({ length: 6 }, (_, i) => cena.surgir('kobold', 1, { x: 50 + i * 8, y: 0 }));
    chefe.fazer(id);
    cena.correr(t);
    chefe.cair();
    assert.ok(comuns.every((o) => !o.suspenso && !o.intocavel), id);
    assert.equal(cena.lista.length, 0);
    assert.equal(chefe.agenda.length, 0);
    assert.equal(chefe.e.sobe, V.sobe);
    chefe.desenhar(1);
  }
});

test('o salto nunca sai dentro da lava nem do que vai alagar', () => {
  const mare = { ativa: true, fase: 'cheia', emLava: (x) => x > 50, vaiAlagar: (x) => x > 50, secoPerto: (_x, y) => ({ x: 40, y }) };
  const { cena, chefe } = luta({ d: 100, a: 0, mare });
  chefe.fazer('mergulho2');
  cena.correr(1.3);
  assert.equal(cena.lista[0].x, 40);
  mare.fase = 'baixa';
  mare.emLava = () => false;
  const l = luta({ d: 100, a: 0, mare });
  l.chefe.fazer('mergulho2');
  l.cena.correr(1.3);
  assert.equal(l.cena.lista[0].x, 100, 'com a lava baixa, ele sai embaixo de você');
});

test('duas faixas curtas, a 60% e a 30%', () => {
  const { cena, chefe } = luta({ vida: 0.7 });
  cena.quadro();
  assert.equal(cena.faixas.length, 0);
  chefe.e.vida = 590;
  cena.quadro();
  assert.equal(cena.faixas.length, 1);
  assert.ok(chefe.opcoes().includes('anel'));
  chefe.e.vida = 290;
  cena.quadro();
  assert.equal(cena.faixas.length, 2);
});

test('longe demais, ele cava até você em vez de pular, com um salto só', () => {
  const { cena, chefe } = luta({ d: 600, vida: 0.2 });
  chefe.relogio = 60;
  chefe.espera = 0;
  cena.quadro();
  assert.equal(chefe.ultimo, 'mergulho2');
  assert.equal(chefe.chegando, 0);
  cena.correr(2.1);
  assert.ok(Math.hypot(chefe.e.x - cena.jogador.x, chefe.e.y - cena.jogador.y) < 5 && !chefe.e.intocavel);
  assert.equal(chefe.vezes, 0);
});

test('se outro barril entra na boca primeiro, a isca volta a ser um barril comum', () => {
  const { cena, chefe } = luta({ a: 0, d: 120 });
  const isca = cena.surgir('barril', 1, { x: 160, y: 200 });
  chefe.ultimo = 'boca';
  chefe.boca();
  assert.equal(isca.intocavel, true, 'enquanto é a isca, nada a derruba');
  const outro = cena.surgir('barril', 1, { x: 100, y: 0 });
  chefe.engolirBarril(outro);
  assert.deepEqual([outro.vivo, isca.vivo, isca.intocavel, chefe.isca], [false, true, false, null]);
});
