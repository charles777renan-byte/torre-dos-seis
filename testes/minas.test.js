import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, a maré e as cenas do andar 9 de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { INIMIGOS, LIMITE_INIMIGOS } = await import('../src/dados/inimigos.js');
const { FORJA } = await import('../src/dados/andares/forja.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { Mare } = await import('../src/entidades/Mare.js');
const { Momentos } = await import('../src/entidades/Momentos.js');
const { FAIXAS_DAS_MINAS, MONTINHOS, TRILHO } = await import('../src/entidades/MomentosDasMinas.js');
const { fereEm } = await import('../src/sistemas/perigo.js');
const { OUTRAS_FONTES } = await import('../src/cenas/Fim.js');

const DT = 1 / 60;
const { toca: T } = INIMIGOS.kobold;
const { pavio: P } = INIMIGOS.barril;
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation', 'depth'].includes(k) ? 0 : () => imagem), set: () => true });

/** Uma luta sem tela, com a maré de verdade. danificar segue a mesma ordem de Jogo: o chute vem antes do dano. */
function partida({ lava = null, momentos = [] } = {}) {
  const cena = {
    estado: { tempo: 0, noAndar: 0, andar: 9, nivel: 5 }, atuais: { efeitos: 1 }, aliados: [], poderes: {}, golpes: [], abatidos: [], dicasVistas: [], mana: 0,
    add: { image: () => imagem, graphics: () => imagem }, energia: { soltar: (x, y, v) => { cena.mana += v; } },
    especial: { ritmoDe: () => 1 }, efeitos: { anim: nada, fagulhas: nada, queda: nada, marcar: nada, tremer: nada },
    mundo: { velocidade: 1, evento: null, chefes: [], vencido: false, faixas: [], avisar(t) { this.faixas.push(t); }, andar: { massa: 'kobold' } },
    chao: { em: () => 'firme', linhaDeGelo: () => [], escurecer: nada },
    dicas: { mostrar: (id) => cena.dicasVistas.push(id) },
  };
  cena.jogador = {
    cena, x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, olhar: 1, esquivando: 0, passo: 90, invulneravel: 0, feridas: [],
    onde(t) { return { x: this.x + this.vx * t, y: this.y + this.vy * t }; },
    ferir(dano, causa, contato) { if (contato && this.soMarcas) return false; if (this.invulneravel > 0) return false; this.invulneravel = 0.5; this.feridas.push({ dano, causa, contato, t: cena.estado.tempo }); return true; },
  };
  cena.perigos = new Perigos(cena);
  cena.horda = new Horda(cena);
  cena.mare = new Mare(cena);
  cena.mare.vestirAndar = nada; // sem a pintura do chão
  cena.mare.entrarNoAndar({ lava });
  cena.surgir = (id, extra = 1, p = { x: 100, y: 0 }, { elite = false, reserva = false } = {}) => (!reserva && !cena.horda.vagas ? null : cena.horda.criar(id, p.x, p.y, extra, 1, elite));
  cena.abater = (e, fonte) => { e.vivo = false; cena.abatidos.push({ e, fonte }); if (e.modo === 1) cena.perigos.apagarDe(e); };
  cena.danificar = (e, dano, fonte, ox, oy, empurrao, repetido = false) => {
    if (!e.vivo || e.intocavel) return;
    if (e.tipo.pavio && empurrao > 0 && fonte?.startsWith('golpe') && cena.barris.chutar(e, ox, oy)) return;
    cena.golpes.push({ e, dano, fonte, repetido });
    e.vida -= dano;
    if (e.vida <= 0) cena.abater(e, fonte);
  };
  cena.momentos = new Momentos(cena);
  cena.momentos.entrarNoAndar({ momentos });
  cena.quadro = () => {
    cena.estado.tempo += DT;
    cena.estado.noAndar += DT;
    cena.jogador.invulneravel -= DT;
    cena.jogador.x += cena.jogador.vx * DT;
    cena.jogador.y += cena.jogador.vy * DT;
    cena.horda.avancar(DT);
    cena.mare.avancar(DT);
    cena.perigos.avancar(DT);
    cena.momentos.avancar(DT);
  };
  cena.passar = (t, cada = nada) => { for (let i = 0; i < Math.round(t / DT); i++) { cena.quadro(); cada(i); } };
  cena.vivos = (id) => cena.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS[id]);
  return cena;
}
const perto = (a, b, folga = 1e-6) => assert.ok(Math.abs(a - b) <= folga, `${a} não é ${b}`);
const cavador = (c, x = 150, y = 0, opcoes = {}) => Object.assign(c.surgir('kobold', 1, { x, y }, opcoes), { espera: 0 });
const barril = (c, x = 70, y = 0, opcoes = {}) => c.surgir('barril', 1, { x, y }, opcoes);

// --- O Kobold

test('cava, some da horda, corre até perto de você, avisa 0,8 s e salta no meio da marca', () => {
  const c = partida();
  const e = cavador(c, 200);
  c.passar(DT * 2);
  assert.equal(e.modo, 1);
  c.passar(T.afunda + DT * 2);
  assert.deepEqual([e.vivo, e.debaixo, c.horda.vivos.length, c.tocas.lista.length], [false, true, 0, 1]);
  let alvo = false;
  c.passar(0.5, () => { alvo ||= c.horda.maisProximos(0, 0, 999, 9).length > 0; c.horda.noCirculo(0, 0, 999, () => { alvo = true; }); });
  assert.equal(alvo, false, 'nenhuma magia o vê');
  let marca = null;
  let quando = 0;
  c.passar(3, () => { if (!marca && c.perigos.lista.length) { [marca] = c.perigos.lista; quando = c.estado.tempo; assert.ok(!e.vivo); } });
  assert.ok(marca.aviso >= 0.8 && marca.raio === T.raio);
  assert.equal(e.vivo, true);
  perto(Math.hypot(e.x - marca.x, e.y - marca.y), 0, 60);
  assert.deepEqual([c.jogador.feridas[0].dano, c.jogador.feridas[0].causa.nome], [T.dano, 'Kobold']);
  perto(c.jogador.feridas[0].t - quando, T.aviso, 0.04);
});

test('volta com a vida, a série e o tamanho que tinha', () => {
  const c = partida();
  const e = cavador(c, 200, 0, { elite: true });
  e.vida *= 0.4;
  const { vida, serie, vidaMax } = e;
  c.passar(1);
  assert.equal(e.vivo, false);
  c.passar(6);
  assert.deepEqual([e.vivo, e.vida, e.vidaMax, e.serie, e.elite], [true, vida, vidaMax, serie, true]);
  assert.equal(c.horda.vivos.filter((o) => o === e).length, 1);
});

test('o elite surge duas vezes seguidas, cada uma com a sua marca; o comum, uma', () => {
  for (const [elite, vezes] of [[true, 2], [false, 1]]) {
    const c = partida();
    cavador(c, 150, 0, { elite });
    const marcas = new Set();
    c.passar(6, () => { for (const p of c.perigos.lista) marcas.add(p); });
    assert.equal(marcas.size, vezes);
    assert.ok([...marcas].every((p) => p.aviso >= 0.8));
  }
});

test('sempre volta: você fugindo, parado, com o guardião chegando ou com a marca apagada', () => {
  const casos = {
    fugindo: (c) => { c.jogador.vx = -140; }, parado: nada, guardiao: (c) => { c.mundo.chefes.push({}); }, apagada: (c) => { c.apaga = true; },
  };
  for (const [nome, faz] of Object.entries(casos)) {
    const c = partida();
    const lista = Array.from({ length: 20 }, (_, i) => cavador(c, 120 + i * 4, i * 6));
    c.passar(1.5);
    assert.ok(c.tocas.lista.length > 0, nome);
    faz(c);
    let pior = 0;
    const desde = new Map();
    c.passar(14, () => {
      if (c.apaga) c.perigos.lista.length = 0;
      for (const e of lista) { if (!e.debaixo) { desde.delete(e); continue; } desde.set(e, (desde.get(e) ?? 0) + DT); pior = Math.max(pior, desde.get(e)); }
    });
    assert.ok(pior < 7.5, `${nome}: ${pior}`);
    assert.equal(c.horda.livres.length + c.horda.vivos.length + c.tocas.lista.length, 308, 'nenhum corpo se perde');
  }
});

test('nunca mais de oito debaixo da terra, nem mais de três marcas; com a horda cheia, todos têm para onde voltar', () => {
  const c = partida();
  c.estado.noAndar = 250; // no degrau mais alto
  for (let i = 0; i < LIMITE_INIMIGOS; i++) cavador(c, 100 + (i % 20) * 6, (i / 20) * 8 - 60);
  let fundo = 0; let marcas = 0; let vistos = 0;
  c.passar(25, () => {
    fundo = Math.max(fundo, c.tocas.quantos);
    marcas = Math.max(marcas, c.perigos.lista.filter((p) => !p.disparou).length);
    while (c.horda.vagas) { c.surgir('goblin', 1, { x: 300, y: 0 }); vistos++; }
    assert.ok(c.horda.livres.length >= 8, 'as vagas do guardião continuam livres');
  });
  assert.ok(fundo <= T.juntos && fundo >= 3 && marcas <= T.marcas, `${fundo} ${marcas}`);
  assert.equal(vistos, 0, 'quem cava guarda a vaga');
});

test('sem marca, nunca surge a menos de 24 px de você', () => {
  for (let v = 0; v < 60; v++) {
    const c = partida({ lava: 'minas' });
    for (let i = 0; i < 6; i++) cavador(c, 100 + i * 9, i * 9);
    c.passar(0.6 + Math.random() * 3);
    const fundo = c.tocas.lista.map((o) => o.e);
    c.tocas.expulsar();
    c.quadro(); c.quadro();
    for (const e of fundo) {
      assert.ok(e.vivo && e.modo === 3);
      assert.ok(Math.hypot(e.x - c.jogador.x, e.y - c.jogador.y) >= T.folga - 2, 'longe o bastante');
    }
    assert.equal(c.perigos.lista.filter((p) => !p.disparou).length, 0, 'a marca dele some');
  }
});

test('a lava encheu: quem estava enterrado sai tonto por 1,5 s, em chão seco, e não morde', () => {
  const c = partida({ lava: 'minas' });
  c.passar(12.2);
  let saiu = 0;
  const nele = [];
  for (let i = 0; i < 6; i++) { const e = cavador(c, 60 + i * 20, 40); c.tocas.enterrar(e); nele.push(e); }
  c.mare.entrar('sobe');
  c.quadro(); c.quadro();
  for (const e of nele) { assert.ok(e.vivo && e.tonto > 1.3 && e.manso > 1.3); assert.ok(c.mare.seco(e.x, e.y)); saiu++; }
  assert.equal(saiu, 6);
  c.passar(5, () => assert.equal(c.tocas.quantos, 0, 'com a lava no alto, ninguém cava'));
});

test('em duas marés inteiras, ninguém surge dentro da lava', () => {
  const c = partida({ lava: 'minas' });
  for (let i = 0; i < 60; i++) c.surgir('kobold', 1, { x: 90 + (i % 10) * 12, y: i * 3 - 90 });
  let surgidas = 0;
  const { devolver } = c.tocas;
  c.tocas.devolver = function volta(o, x, y) { surgidas++; assert.ok(!c.mare.emLava(x, y), 'surgiu na lava'); return devolver.call(this, o, x, y); };
  c.passar(51, () => { c.jogador.vx = Math.cos(c.estado.tempo) * 90; c.jogador.vy = Math.sin(c.estado.tempo * 0.7) * 90; for (const e of c.horda.vivos) e.vida = e.vidaMax; });
  assert.ok(surgidas > 10, String(surgidas));
});

test('preso no meio do gesto, ele fica em cima da terra', () => {
  const c = partida();
  const e = cavador(c);
  c.passar(0.1);
  c.horda.prender(e, 1);
  assert.equal(e.modo, 0);
  c.passar(1);
  assert.equal(e.vivo, true);
});

test('o andar acabou com gente debaixo da terra: os corpos voltam todos para a pilha', () => {
  const c = partida();
  for (let i = 0; i < 12; i++) cavador(c, 120 + i * 5, i * 5);
  c.passar(0.8);
  assert.ok(c.tocas.lista.length > 0);
  c.horda.dissipar();
  c.quadro();
  assert.deepEqual([c.horda.livres.length, new Set(c.horda.livres).size, c.horda.contagem.get(INIMIGOS.kobold)], [308, 308, 0]);
});

test('a estreia do Kobold acaba quando ele cava, e ele volta com a vida de um comum', () => {
  const c = partida({ momentos: [{ em: 0, tipo: 'solo', id: 'kobold', faixa: true }] });
  c.quadro();
  const [e] = c.vivos('kobold');
  assert.ok(e.vida > e.vidaMax);
  Object.assign(e, { x: 150, y: 0, espera: 0 });
  c.passar(7);
  assert.deepEqual([e.estreia, e.vivo, e.vida], [false, true, e.vidaMax]);
});

// --- O Barril

test('a 90 px acende, corre 1,6 s com a roda no chão e explode: 16 em você, 60% nos comuns, nada nos elites', () => {
  const c = partida();
  const e = barril(c, 85);
  const goblin = Object.assign(c.surgir('goblin', 50, { x: 40, y: 10 }), { velocidade: 0 });
  const elite = Object.assign(c.surgir('orc', 1, { x: 40, y: -20 }, { elite: true }), { velocidade: 0 });
  c.passar(DT * 2);
  assert.equal(e.modo, 1);
  const [p] = c.perigos.lista;
  assert.deepEqual([p.raio, p.aviso, p.dano], [52, 1.6, 16]);
  c.passar(1, () => { if (!p.disparou) perto(Math.hypot(p.x - e.x, p.y - e.y), 0, 2); });
  c.passar(0.8);
  assert.equal(e.vivo, false);
  assert.ok(c.jogador.feridas.some((f) => f.dano === 16 && f.causa === INIMIGOS.barril));
  assert.deepEqual(c.golpes.map((g) => [g.e, g.fonte, g.repetido]), [[goblin, 'barril', true]]);
  perto(c.golpes[0].dano, goblin.vidaMax * 0.6);
  assert.equal(elite.vida, elite.vidaMax);
  assert.equal(c.abatidos.length, 0, 'explodiu sozinho: não é prêmio seu');
});

test('no máximo oito vivos e dois correndo atrás de você', () => {
  const c = partida();
  for (let i = 0; i < 30; i++) if (c.horda.cabe('barril')) barril(c, 80 + i, i * 4);
  assert.equal(c.vivos('barril').length, 8);
  let maior = 0;
  c.jogador.vx = -30;
  c.passar(3, () => { maior = Math.max(maior, c.barris.lista.filter((r) => !r.seu && r.dura === P.dura).length); });
  assert.equal(maior, P.juntos);
});

test('o golpe corpo a corpo chuta: ele voa na direção do golpe, já aceso, não fere você e o prêmio é seu', () => {
  for (const [x, y] of [[20, 0], [0, 20], [-14, -14]]) {
    for (const aceso of [false, true]) {
      const c = partida();
      const e = barril(c, x, y);
      if (aceso) c.barris.acender(e);
      c.horda.avancar(0);
      c.danificar(e, 50, 'golpe_nagi', 0, 0, 90);
      assert.deepEqual([e.vivo, e.modo, c.golpes.length, c.perigos.lista.length], [true, 2, 0, 0]);
      const d = Math.hypot(x, y);
      c.passar(0.5);
      perto(Math.atan2(e.y, e.x), Math.atan2(y, x), 1e-3);
      assert.ok(Math.hypot(e.x, e.y) > d + 120);
      c.passar(0.25);
      assert.deepEqual([e.vivo, c.jogador.feridas.length, c.abatidos.length], [false, 0, 1]);
    }
  }
});

test('queimadura do golpe não chuta, e magia só o derruba', () => {
  const c = partida();
  const e = barril(c, 200);
  c.danificar(e, 1, 'golpe_asahi', e.x, e.y, 0);
  assert.equal(e.modo, 0);
  c.barris.acender(e);
  c.danificar(e, 999, 'fogo', 0, 0, 50);
  c.passar(2);
  assert.deepEqual([e.vivo, c.golpes.length, c.perigos.lista.length, c.barris.lista.length], [false, 2, 0, 0]);
});

test('chutado, explode ao bater em alguém, e nunca em cima de você', () => {
  const c = partida();
  const goblin = Object.assign(c.surgir('goblin', 50, { x: 110, y: 0 }), { velocidade: 0 });
  const colado = Object.assign(c.surgir('goblin', 50, { x: 24, y: 0 }), { velocidade: 0 });
  const e = barril(c, 16);
  c.horda.avancar(0);
  c.danificar(e, 5, 'golpe_setsu', 0, 0, 120);
  c.passar(0.6);
  assert.equal(e.vivo, false);
  perto(c.golpes.find((g) => g.e === goblin).dano, goblin.vidaMax * 0.6);
  assert.ok(e.x > 80, `${e.x}: passou por cima de quem estava colado em você`);
  assert.ok(colado.vivo);
});

test('a explosão acende os outros barris, com pavio próprio, e poucos explodem por quadro', () => {
  const c = partida();
  c.jogador.x = -400;
  const todos = Array.from({ length: 8 }, (_, i) => Object.assign(barril(c, 0, i * 34), { velocidade: 0 }));
  c.quadro();
  c.barris.explodir(todos[0]);
  assert.equal(todos[1].modo, 1);
  let maior = 0;
  let antes = c.vivos('barril').length;
  c.passar(8, () => { const n = c.vivos('barril').length; maior = Math.max(maior, antes - n); antes = n; for (const p of c.perigos.lista) assert.ok(p.aviso >= 0.7); });
  assert.ok(antes <= 5, `sobraram ${antes}`);
  assert.ok(maior <= P.porQuadro);
  // Oito acesos no mesmo instante também se espalham.
  const o = partida();
  o.jogador.x = -400;
  const juntos = Array.from({ length: 8 }, (_, i) => barril(o, i * 3));
  for (const b of juntos) o.barris.acender(b, 1);
  let pior = 0; let vivos = 8;
  o.passar(1.3, () => { const n = o.vivos('barril').length; pior = Math.max(pior, vivos - n); vivos = n; });
  assert.deepEqual([pior <= P.porQuadro, vivos], [true, 0]);
});

test('na lava ele acende com 0,7 s de aviso; chutado para dentro dela, explode na hora', () => {
  const c = partida({ lava: 'minas' });
  let lava = null;
  for (let d = 20; d < 900 && !lava; d += 4) for (let a = 0; a < 6.28; a += 0.1) { const x = Math.cos(a) * d; const y = Math.sin(a) * d; if (c.mare.emLava(x, y) && c.mare.beira(x, y) > 10) { lava = { x, y }; break; } }
  c.jogador.x = lava.x + 200;
  c.jogador.y = lava.y;
  const e = Object.assign(c.surgir('barril', 1, lava), { velocidade: 0 });
  c.passar(DT * 2);
  assert.equal(e.modo, 1);
  assert.ok(c.perigos.lista[0].aviso >= 0.7);
  c.passar(0.8);
  assert.equal(e.vivo, false);
});

test('preso ou erguido, o pavio continua; apagada a marca, ele explode mesmo assim', () => {
  for (const faz of [(c, e) => c.horda.prender(e, 5), (c, e) => c.horda.suspender(e), (c) => { c.perigos.lista.length = 0; }]) {
    const c = partida();
    const e = barril(c, 85);
    c.passar(0.1);
    faz(c, e);
    c.passar(1.8);
    assert.equal(e.vivo, false);
  }
});

test('o elite solta dois menores, com a marca onde caem, um para cada lado de você', () => {
  const c = partida();
  const e = barril(c, 60, 0, { elite: true });
  c.jogador.x = -60;
  c.barris.explodir(e);
  const dois = c.vivos('barril');
  assert.deepEqual([dois.length, dois.every((o) => o.menor && o.modo === 1)], [2, true]);
  assert.ok(c.perigos.lista.every((p) => p.raio === P.menor.raio && p.aviso >= 0.7));
  const marcas = c.perigos.lista.map((p) => ({ x: p.x, y: p.y }));
  c.passar(P.menor.salta + 0.05);
  dois.forEach((o, i) => perto(Math.hypot(o.x - marcas[i].x, o.y - marcas[i].y), 0, 1));
  c.passar(1);
  assert.equal(c.vivos('barril').length, 0, 'os menores não soltam outros');
});

test('o Verme acha o barril mais perto, de preferência um aceso, e o engole sem prêmio', () => {
  const c = partida();
  const a = barril(c, 300);
  const b = barril(c, 340);
  assert.equal(c.barris.noAlcance(0, 0, 100), null);
  assert.equal(c.barris.noAlcance(280, 0, 100), a);
  c.barris.acender(b);
  assert.equal(c.barris.noAlcance(280, 0, 100), b);
  assert.equal(c.barris.engolir(b), true);
  c.passar(2);
  assert.deepEqual([b.vivo, c.perigos.lista.length, c.golpes.length, c.abatidos.length, c.barris.lista.length], [false, 0, 0, 0, 0]);
  assert.equal(c.barris.engolir(b), false);
  // O caminho do Verme: erguer o barril e deixá-lo intocável apaga o pavio.
  c.barris.acender(a);
  c.horda.suspender(a);
  c.perigos.apagarDe(a);
  a.intocavel = true;
  c.passar(3);
  assert.deepEqual([a.vivo, c.golpes.length], [true, 0]);
});

// --- As cenas

test('vagonete: o trilho do mapa avisa 1,2 s e ele cruza a tela; fere você, tira metade dos comuns uma vez e solta cristais', () => {
  const c = partida({ lava: 'minas', momentos: [{ em: 0, tipo: 'vagonete' }] });
  const y = c.mare.trilhoPerto(0);
  c.jogador.y = y;
  const goblin = Object.assign(c.surgir('goblin', 50, { x: 60, y: y + 4 }), { velocidade: 0 });
  const elite = Object.assign(c.surgir('orc', 9, { x: 90, y }, { elite: true }), { velocidade: 0 });
  c.passar(DT * 2);
  assert.deepEqual(c.mundo.faixas, [FAIXAS_DAS_MINAS.vagonete[0]]);
  const [p] = c.perigos.lista;
  assert.deepEqual([p.y, p.y2, p.aviso, p.dano], [y, y, 1.2, 0]);
  c.passar(1.1);
  assert.equal(c.jogador.feridas.length, 0);
  c.passar(3);
  assert.deepEqual(c.jogador.feridas.filter((f) => f.causa === TRILHO.causa).length, 1);
  assert.equal(c.golpes.length, 1);
  perto(goblin.vidaMax - goblin.vida, goblin.vidaMax * 0.5);
  assert.equal(elite.vida, elite.vidaMax);
  assert.equal(c.momentos.dasMinas.passa, null);
  assert.ok(c.mana > 0);
});

test('longe do trilho, o vagonete espera você chegar perto; o guardião cancela a espera', () => {
  const c = partida({ lava: 'minas' });
  const y = c.mare.trilhoPerto(0);
  c.jogador.y = y + 250;
  c.momentos.agir({ tipo: 'vagonete' });
  c.passar(5);
  assert.equal(c.momentos.dasMinas.passa, null);
  c.jogador.y = y + 100;
  c.passar(0.5);
  assert.ok(c.momentos.dasMinas.passa);
  c.momentos.agir({ tipo: 'trem' });
  c.mundo.chefes.push({});
  c.passar(8);
  assert.deepEqual([c.momentos.dasMinas.passa, c.momentos.dasMinas.pedidos.length], [null, 0]);
});

test('trem: cinco vagonetes, e quem anda a 81 px/s cruza o trilho pelo vão sem se ferir', () => {
  for (const v of [81, 90, 99]) {
    for (let vez = 0; vez < 40; vez++) {
      const c = partida({ lava: 'minas', momentos: [{ em: 0, tipo: 'trem' }] });
      const y = c.mare.trilhoPerto(0);
      const de = Math.random() < 0.5 ? 1 : -1;
      c.jogador.y = y + de * 30;
      c.jogador.x = (Math.random() - 0.5) * 100;
      const m = c.momentos.dasMinas;
      let andando = false;
      c.passar(7, () => {
        // Vê o terceiro passar, reage em 0,2 s e atravessa.
        if (!m.passa || andando) return;
        const passou = (m.lugar(2) - c.jogador.x) * m.rumo;
        if (m.saiu && passou > TRILHO.corpo + 5 + 0.2 * m.passa.velocidade) { andando = true; c.jogador.vy = -de * v; }
      });
      assert.ok(andando);
      assert.equal(c.jogador.feridas.filter((f) => f.causa === TRILHO.causa).length, 0, `${v} px/s`); // mais longe há poços de lava
    }
  }
});

test('um barril no trilho acende, em vez de sumir', () => {
  const c = partida({ lava: 'minas', momentos: [{ em: 0, tipo: 'vagonete' }] });
  const y = c.mare.trilhoPerto(0);
  c.jogador.y = y + 110;
  const e = Object.assign(barril(c, 0, y), { velocidade: 0 });
  let acendeu = false;
  c.passar(4, () => { acendeu ||= e.modo === 1; });
  assert.ok(acendeu && !e.vivo);
});

test('montinhos: a fila corre junta, salta com 0,8 s de aviso, e o vão deixa passar', () => {
  for (let vez = 0; vez < 20; vez++) {
    const c = partida({ momentos: [{ em: 0, tipo: 'montinhos' }] });
    const marcas = [];
    c.passar(6, () => { for (const p of c.perigos.lista) if (!marcas.includes(p)) marcas.push(p); });
    assert.equal(marcas.length, 8);
    assert.ok(marcas.every((p) => p.aviso >= 0.8));
    const ao = marcas.map((p) => Math.hypot(p.x - marcas[0].x, p.y - marcas[0].y)).sort((a, b) => a - b);
    const vaos = ao.slice(1).map((d, i) => d - ao[i]);
    const maior = Math.max(...vaos);
    perto(maior, MONTINHOS.passo * 3, 1);
    assert.ok(maior - 2 * (T.raio + 5) > 60, 'cabe você com folga');
    assert.equal(c.vivos('kobold').length, 8);
  }
});

test('os montinhos esperam a lava descer, e com a horda cheia abrem lugar', () => {
  const c = partida({ lava: 'minas' });
  c.mare.forcar('cheia');
  while (c.horda.vagas) Object.assign(c.surgir('kobold', 1, { x: 420, y: 0 }), { velocidade: 0 });
  c.passar(3);
  c.momentos.agir({ tipo: 'montinhos' });
  let quando = null;
  c.passar(16, () => { if (quando === null && c.tocas.lista.some((o) => o.parado)) quando = c.mare.fase; });
  assert.ok(quando === 'desce' || quando === 'baixa', String(quando));
});

// --- Justiça: a 81, 90 e 99 px/s, com 0,2 s de reação e sem a esquiva

const RUMOS = Array.from({ length: 16 }, (_, i) => [Math.cos((i * Math.PI) / 8), Math.sin((i * Math.PI) / 8)]);
/** Parte das vezes em que quem segue num rumo só, depois de reagir, sai inteiro. O jogo roda de verdade em cada rumo, com a mesma sorte. */
function justica(v, vezes, montar, dura) {
  let ok = 0;
  const { random } = Math;
  for (let i = 0; i < vezes; i++) {
    const semente = (i + 1) * 7919;
    const passa = RUMOS.some((r) => {
      let n = semente;
      Math.random = () => { n = (n * 1664525 + 1013904223) >>> 0; return n / 4294967296; };
      const c = partida();
      const antes = RUMOS[i % 16];
      c.jogador.soMarcas = true; // esbarrar num comum não é golpe avisado
      c.jogador.vx = antes[0] * v;
      c.jogador.vy = antes[1] * v;
      const comeca = montar(c) ?? 0;
      c.passar(dura, () => { if (c.viu === undefined && c.perigos.lista.length >= 1) c.viu = c.estado.tempo; if (c.viu !== undefined && c.estado.tempo >= c.viu + 0.2 + comeca) { c.jogador.vx = r[0] * v; c.jogador.vy = r[1] * v; } });
      return c.jogador.feridas.length === 0;
    });
    if (passa) ok++; else if (process.env.MOSTRA) console.log('sem saída', v, i, montar.name || String(montar).slice(0, 60));
  }
  Math.random = random;
  return ok / vezes;
}
const emVolta = (a, d) => ({ x: Math.cos(a) * d, y: Math.sin(a) * d });
const golpes = {
  'um Kobold': [(c) => { cavador(c, 120, 0); }, 5],
  'três Kobolds': [(c) => { for (let i = 0; i < 3; i++) { const p = emVolta(Math.random() * 6.28, 120); cavador(c, p.x, p.y); } }, 7],
  'o Kobold elite': [(c) => { cavador(c, 120, 0, { elite: true }); }, 7],
  'um Barril': [(c) => { const p = emVolta(Math.random() * 6.28, 88); barril(c, p.x, p.y); }, 2],
  'dois Barris': [(c) => { for (let i = 0; i < 2; i++) { const p = emVolta(Math.random() * 6.28, 88); barril(c, p.x, p.y); } }, 3.5],
  'o Barril elite': [(c) => { const p = emVolta(Math.random() * 6.28, 88); barril(c, p.x, p.y, { elite: true }); }, 3.5],
  'barril aceso ao lado': [(c) => { const p = emVolta(Math.random() * 6.28, 30); c.barris.acender(barril(c, p.x, p.y), 0.8); }, 1.2],
  montinhos: [(c) => { c.momentos.agir({ tipo: 'montinhos' }); }, 4.5],
  vagonete: [(c) => { c.jogador.y = 0; c.momentos.dasMinas.trilho = () => 0; c.momentos.agir({ tipo: 'vagonete' }); }, 4],
};
test('todo golpe do andar tem saída sem a esquiva', () => {
  const linhas = [];
  for (const [nome, [montar, dura]] of Object.entries(golpes)) {
    const r = [81, 90, 99].map((v) => justica(v, 32, montar, dura));
    linhas.push(`${nome}: ${r.map((q) => `${Math.round(q * 100)}%`).join(', ')}`);
    assert.ok(r.every((q) => q >= 0.99), linhas.at(-1));
  }
  if (process.env.MOSTRA) console.log(linhas.join('\n'));
});

// --- Custo e registro

test('nada é criado depois que o andar começa, e 40 Kobolds com 8 barris custam pouco', () => {
  const c = partida({ lava: 'minas' });
  let criados = 0;
  c.add.image = c.add.graphics = () => { criados++; return imagem; };
  for (let i = 0; i < 40; i++) c.surgir('kobold', 1, { x: 100 + (i % 8) * 12, y: (i / 8) * 14 });
  c.momentos.agir({ tipo: 'trem' });
  c.jogador.y = c.mare.trilhoPerto(0) + 60;
  const t0 = performance.now();
  c.passar(20, () => { if (c.horda.cabe('barril')) barril(c, c.jogador.x + 150, c.jogador.y); c.horda.desenhar(); c.momentos.desenhar(c.estado.tempo); });
  const ms = (performance.now() - t0) / 1200;
  if (process.env.MOSTRA) console.log(`${ms.toFixed(3)} ms por quadro`);
  assert.equal(criados, 0);
  assert.ok(ms < 4, String(ms));
});

test('fichas, faixas e fontes das Minas existem', () => {
  const [minas] = FORJA;
  for (const m of minas.momentos) assert.ok(m.tipo === 'quietude' || typeof partida().momentos[m.tipo] === 'function', m.tipo);
  for (const id of ['kobold', 'barril']) assert.equal(INIMIGOS[id].faixa.length, 3);
  assert.equal(OUTRAS_FONTES.barril.icone, 'icone_barril');
  assert.ok(!fereEm({ forma: 'circulo', x: 0, y: 0, raio: 5, aviso: 1, ativo: 1, dano: 0 }, 1.5, 0, 0));
});

test('os saltos crescem com o andar: no começo, uma marca por vez', () => {
  let antes = [0, 0, 0, Infinity];
  for (const d of T.cresce) {
    assert.ok(d[1] >= antes[1] && d[2] >= antes[2] && d[3] < antes[3] && d[1] <= T.juntos && d[2] <= T.marcas);
    antes = d;
  }
  const c = partida();
  c.estado.noAndar = 30;
  for (let i = 0; i < 40; i++) cavador(c, 100 + (i % 20) * 6, (i / 20) * 8 - 60);
  let marcas = 0;
  c.passar(12, () => { c.estado.noAndar = 30; marcas = Math.max(marcas, c.perigos.lista.filter((p) => !p.disparou).length); });
  assert.equal(marcas, 1);
});

test('com a lava no alto, nem o elite mergulha pela segunda vez', () => {
  for (const [fase, embaixo] of [['baixa', true], ['aviso', false], ['cheia', false]]) {
    const c = partida({ lava: 'minas' });
    const e = elitePousado(c);
    c.mare.fase = fase;
    c.tocas.levantar(e);
    assert.equal(e.debaixo, embaixo, fase);
  }
});
/** Um Kobold elite que acabou de pousar e ainda tem um mergulho. */
function elitePousado(c) { return Object.assign(cavador(c, 60, 0, { elite: true }), { modo: 3, mergulhos: 1, espera: 0 }); }
