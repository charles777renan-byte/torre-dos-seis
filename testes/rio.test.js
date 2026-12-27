import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, a maré e as cenas do Rio de Lava de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { INIMIGOS, LIMITE_INIMIGOS, VAGAS_RESERVADAS } = await import('../src/dados/inimigos.js');
const { CERCA, RASTRO, VAZANTE } = await import('../src/dados/inimigosDoRio.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { Rastros } = await import('../src/entidades/Rastros.js');
const { Magmas } = await import('../src/entidades/Magmas.js');
const { Mare } = await import('../src/entidades/Mare.js');
const { Momentos } = await import('../src/entidades/Momentos.js');
const { Jogo } = await import('../src/cenas/Jogo.js');

const DT = 1 / 60;
const PES = 6;
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation'].includes(k) ? 0 : () => imagem), set: () => true });
const SECO = { momentos: [], massa: 'magma' };

/** Uma luta sem tela, com a horda, o fogo no chão, a maré e as cenas de verdade. */
export function partida(andar = SECO) {
  const add = { image: () => imagem, graphics: () => imagem, tileSprite: () => imagem, rectangle: () => imagem };
  const cena = {
    estado: { tempo: 0, noAndar: 0, andar: 2, comeco: 1, nivel: 5, feitos: {} }, atuais: { efeitos: 1 }, atributos: { vidaMax: 100 }, aliados: [], poderes: {}, nascimentos: [], add,
    especial: { ritmoDe: () => 1 }, efeitos: { anim: nada, fagulhas: nada, tremer: nada, queda: nada, numero: nada, pedacos: { explode: nada } },
    mundo: { velocidade: 1, evento: null, chefes: [], vencido: false, faixas: [], avisar(t) { this.faixas.push(t); }, esperar: nada, encurtarFaixa: nada, andar },
    dicas: { mostrar: nada }, energia: { caidos: [], soltar(x, y, v) { this.caidos.push({ x, y, v }); } }, danificar: nada,
  };
  cena.jogador = {
    x: 0, y: 0, vx: 0, vy: 0, olhar: 1, esquivando: 0, invulneravel: 0, dir: { x: 0, y: 0 }, feridas: [],
    onde(t) { return { x: this.x + this.vx * t, y: this.y + this.vy * t }; },
    ferir(dano, causa) { if (this.invulneravel > 0) return false; this.invulneravel = 0.5; this.feridas.push({ dano, causa, t: cena.estado.tempo }); return true; }, arrastar: nada,
  };
  cena.mare = new Mare(cena);
  cena.mare.vestirAndar = nada; // o desenho dela não interessa aqui
  cena.perigos = new Perigos(cena);
  cena.horda = new Horda(cena);
  cena.rastros = new Rastros(cena);
  cena.magmas = new Magmas(cena);
  cena.momentos = new Momentos(cena);
  cena.surgir = (id, extra = 1, p = { x: 300, y: 0 }, { elite = false, reserva = false } = {}) => (!reserva && !cena.horda.vagas ? null : cena.horda.criar(id, p.x, p.y, extra, 1, elite));
  cena.nascer = Jogo.prototype.nascer;
  cena.mare.entrarNoAndar(andar);
  cena.momentos.entrarNoAndar(andar);
  cena.andar = (t, cada = nada) => {
    for (let i = 0; i < Math.round(t / DT); i++) {
      cena.estado.tempo += DT;
      cena.jogador.x += cena.jogador.vx * DT;
      cena.jogador.y += cena.jogador.vy * DT;
      cena.jogador.invulneravel = Math.max(0, cena.jogador.invulneravel - DT);
      cena.horda.avancar(DT);
      cena.nascer(DT);
      cena.momentos.avancar(DT);
      cena.mare.avancar(DT);
      cena.magmas.avancar(DT);
      cena.rastros.avancar(DT);
      if (cada(i) === false) return;
    }
  };
  cena.cair = (e) => { e.vivo = false; cena.magmas.partir(e); };
  return cena;
}
const queimaduras = (c) => c.jogador.feridas.filter((f) => f.causa === RASTRO.causa);

// --- O fogo no chão

test('o fogo avisa meio segundo e queima 5 a cada meio segundo, por mais círculos que haja embaixo de você', () => {
  const c = partida();
  for (let i = 0; i < 4; i++) c.rastros.por(i * 6 - 9, PES, 16, 3);
  assert.ok(c.rastros.acesos >= 2, 'há mais de um embaixo dos pés');
  c.andar(0.45);
  assert.equal(queimaduras(c).length, 0, 'ainda só avisa');
  c.andar(2.6);
  const f = queimaduras(c);
  assert.ok(f.length === 5 || f.length === 6, `${f.length} queimaduras em 2,5 s`);
  assert.ok(f.every((q) => q.dano === 5));
  for (let i = 1; i < f.length; i++) assert.ok(f[i].t - f[i - 1].t >= 0.49);
  assert.equal(c.rastros.acesos, 0, 'e some no tempo pedido');
});

test('esquivando não queima, e o fogo não serve de escudo contra os outros golpes', () => {
  const c = partida();
  c.rastros.por(0, PES, 16, 3);
  c.jogador.esquivando = 1;
  c.andar(1.5);
  assert.equal(c.jogador.feridas.length, 0);
  c.jogador.esquivando = 0;
  c.andar(0.05);
  assert.equal(queimaduras(c).length, 1);
  assert.ok(c.jogador.invulneravel <= RASTRO.protege);
});

test('o fogo não fere a horda', () => {
  const c = partida();
  let golpes = 0;
  c.danificar = () => golpes++;
  const e = Object.assign(c.surgir('orc', 1, { x: 80, y: 0 }), { velocidade: 0 });
  c.rastros.por(80, 0, 16, 3);
  c.andar(2.5);
  assert.equal(golpes, 0);
  assert.equal(e.vida, e.vidaMax);
});

test('são 96 lugares: quem volta ao mesmo ponto renova, e sem lugar o mais velho dá a vez', () => {
  const c = partida();
  c.rastros.por(100, 0, 11, 3); c.rastros.por(102, 1, 11, 5);
  assert.equal(c.rastros.acesos, 1);
  assert.equal(c.rastros.lista[0].resta, 5);
  for (let i = 0; i < 150; i++) c.rastros.por(1000 + i * 30, 0, 11, 3);
  assert.equal(c.rastros.acesos, RASTRO.quantos);
  assert.equal(c.rastros.lista.length, 96);
  c.rastros.limpar();
  assert.equal(c.rastros.acesos, 0);
  assert.equal(c.rastros.pocas, 0);
});

test('fogo novo nunca fecha você: um anel inteiro deixa a última fatia aberta', () => {
  for (const raio of [40, 90, 150, 220]) {
    const c = partida();
    const n = Math.ceil((raio * 2 * Math.PI) / 13);
    let negados = 0;
    for (let i = 0; i < n; i++) if (!c.rastros.por(Math.cos((i / n) * 2 * Math.PI) * raio, PES + Math.sin((i / n) * 2 * Math.PI) * raio, 11, 9)) negados++;
    assert.ok(negados > 0, `raio ${raio}`);
    // Alguém que anda reto por algum rumo sai sem tocar em nada, com folga de 7 px de cada lado.
    let livre = false;
    for (let k = 0; k < 360 && !livre; k++) { const a = (k * Math.PI) / 180; livre = c.rastros.lista.every((f) => { if (f.resta <= 0) return true; const p = f.x * Math.cos(a) + (f.y - PES) * Math.sin(a); return p < 0 || Math.abs(-f.x * Math.sin(a) + (f.y - PES) * Math.cos(a)) > f.raio + 6.5; }); }
    assert.ok(livre, `raio ${raio}: sobrou por onde sair`);
  }
});

// --- Salamandra

test('a Salamandra anda em curva entre 90 e 150 px, risca, e avisa antes de virar para o outro lado', () => {
  const c = partida();
  const e = c.surgir('salamandra', 1, { x: 260, y: 40 });
  let gestos = 0; let antes = 0; let lado = 0; let trocas = 0; let parada = 0; const longe = [];
  c.andar(40, () => {
    if (e.modo === 1) { parada += DT; if (antes !== 1) { gestos++; lado = e.curva.lado; } } else if (antes === 1) { trocas += e.curva.lado !== lado ? 1 : 0; }
    antes = e.modo;
    if (c.estado.tempo > 6) longe.push(Math.hypot(e.x, e.y));
  });
  assert.ok(gestos >= 7 && trocas >= gestos - 1, `${gestos} gestos, ${trocas} trocas`);
  assert.ok(parada / gestos > 0.4, 'o gesto dura o bastante para ser visto');
  longe.sort((a, b) => a - b);
  assert.ok(longe[Math.floor(longe.length * 0.05)] > 80 && longe[Math.floor(longe.length * 0.95)] < 165, `${longe[0]} a ${longe.at(-1)}`);
  assert.equal(queimaduras(c).length, 0, 'parado no meio, o rastro de uma só nunca pega você');
});

test('uma só nunca fecha um círculo, nem a Crescida com o rastro de 5 s', () => {
  for (const elite of [false, true]) {
    for (let k = 0; k < 6; k++) {
      const c = partida();
      c.surgir('salamandra', 1, { x: 200, y: k * 20 }, { elite });
      let pior = 0;
      c.andar(30, (i) => {
        if (i % 12) return;
        const a = c.rastros.lista.filter((f) => f.resta > 0).map((f) => Math.atan2(f.y - PES, f.x)).sort((p, q) => p - q);
        if (a.length < 2) return;
        let vao = a[0] + Math.PI * 2 - a.at(-1);
        for (let i2 = 1; i2 < a.length; i2++) vao = Math.max(vao, a[i2] - a[i2 - 1]);
        pior = Math.max(pior, Math.PI * 2 - vao);
      });
      assert.ok(pior > 0.8 && pior < (elite ? 4.4 : 3.2), `${elite ? 'Crescida' : 'comum'}: o fogo ocupou ${((pior * 180) / Math.PI).toFixed(0)} graus`);
    }
  }
});

test('com seis, mesmo Crescidas e com pressa, quem fica parado sempre tem por onde sair andando reto', () => {
  for (const elite of [false, true]) {
    for (let k = 0; k < 4; k++) {
      const c = partida();
      c.mundo.velocidade = 1.2;
      for (let i = 0; i < 6; i++) c.surgir('salamandra', 1, { x: 330 * Math.cos(i * 1.05 + k), y: 200 * Math.sin(i * 1.05 + k) }, { elite });
      let mais = 0;
      c.andar(40, (i) => {
        if (i % 15) return;
        const fogos = c.rastros.lista.filter((f) => f.resta > 0);
        mais = Math.max(mais, fogos.length);
        let livre = false;
        for (let g = 0; g < 180 && !livre; g++) {
          const a = (g * Math.PI) / 90;
          livre = fogos.every((f) => { const y = f.y - PES; const p = f.x * Math.cos(a) + y * Math.sin(a); return p < 0 || p > 250 || Math.abs(y * Math.cos(a) - f.x * Math.sin(a)) > f.raio + 5; });
        }
        assert.ok(livre, `${fogos.length} fogos e nenhuma saída`);
      });
      assert.ok(mais > 30, `${mais}`);
    }
  }
});

test('a Crescida deixa o rastro por 5 s; a comum, por 3', () => {
  for (const [elite, dura] of [[false, 3], [true, 5]]) {
    const c = partida();
    c.surgir('salamandra', 1, { x: 150, y: 0 }, { elite });
    let maior = 0;
    c.andar(8, () => { for (const f of c.rastros.lista) maior = Math.max(maior, f.resta); });
    assert.ok(Math.abs(maior - dura) < 0.1);
  }
});

test('ela atravessa a lava sem se queimar, não risca em cima dela e não fecha o caminho de quem foge da maré', () => {
  const c = partida({ momentos: [], massa: 'magma', lava: 'rio' });
  let golpes = 0;
  c.danificar = () => golpes++;
  for (let i = 0; i < 6; i++) c.surgir('salamandra', 1, { x: 200 * Math.cos(i), y: 200 * Math.sin(i) });
  const { mare, jogador } = c;
  for (let i = 0; i < 400 && !(mare.vaiAlagar(jogador.x, jogador.y) && !mare.emLava(jogador.x, jogador.y)); i++) jogador.x += 4;
  assert.ok(mare.vaiAlagar(jogador.x, jogador.y), 'você está onde a lava vai subir');
  let naLava = 0; let fogos = 0; let noAviso = 0;
  const por = c.rastros.por.bind(c.rastros);
  c.rastros.por = (x, y, ...r) => { const pos = por(x, y, ...r); if (pos) { fogos++; if (mare.emLava(x, y)) naLava++; if (mare.fase === 'aviso' || mare.fase === 'sobe') noAviso++; } return pos; };
  let dentro = false;
  c.andar(25, () => { for (const e of c.horda.vivos) if (mare.emLava(e.x, e.y + 3)) dentro = true; });
  assert.ok(dentro, 'elas passaram pela lava');
  assert.equal(golpes, 0);
  assert.ok(fogos > 30);
  assert.equal(naLava, 0);
  assert.equal(noAviso, 0);
});

test('a primeira da subida não cai antes de fazer o gesto da faixa; a horda desfeita leva o fogo e os slimes que se abriam', () => {
  const c = partida();
  c.momentos.agir({ tipo: 'solo', id: 'salamandra', faixa: true });
  const [e] = c.horda.vivos;
  assert.deepEqual(c.mundo.faixas, ['Salamandra']);
  c.andar(1);
  assert.ok(e.vida > e.vidaMax);
  let riscou = 0;
  c.andar(12, () => { if (e.estreia) riscou = Math.max(riscou, c.rastros.acesos); return e.estreia; });
  assert.equal(e.estreia, false);
  assert.equal(e.vida, e.vidaMax);
  assert.ok(riscou > 8, 'o rastro apareceu antes do gesto');
  c.cair(c.surgir('magma', 1, { x: 60, y: 0 }));
  c.horda.dissipar();
  c.andar(1);
  assert.equal(c.rastros.acesos, 0);
  assert.equal(c.horda.vivos.length, 0);
});

// --- Slime de Magma

test('o Slime de Magma se parte em dois que pulam para lados opostos, sem ferir no ar; a poça avisa 0,5 s e some em 2 s', () => {
  const c = partida();
  const e = c.surgir('magma', 1, { x: 30, y: 0 });
  c.cair(e);
  const p = c.rastros.lista.find((f) => f.resta > 0);
  assert.equal(p.raio, 16);
  assert.ok(Math.abs(p.resta - 2) < 0.01 && Math.abs(p.t + 0.5) < 0.01);
  c.andar(0.25);
  const filhos = c.horda.vivos.filter((q) => q.tipo === INIMIGOS.magminha);
  assert.equal(filhos.length, 2);
  assert.ok(filhos.every((f) => f.altura > 2 && f.manso > 0), 'estão no ar');
  assert.ok((filhos[0].y - 0) * (filhos[1].y - 0) < 0 && (filhos[0].x - 30) * (filhos[1].x - 30) < 0, 'um para cada lado');
  assert.ok(filhos.every((f) => Math.hypot(f.x, f.y) > 14), 'nenhum caiu em cima de você');
  c.andar(0.5);
  assert.ok(filhos.every((f) => f.altura === 0));
  c.andar(1.3);
  assert.equal(c.rastros.acesos, 0);
  assert.equal(INIMIGOS.magminha.divide, undefined, 'e eles não se partem de novo');
});

test('o Crescido se parte em três', () => {
  const c = partida();
  c.cair(c.surgir('magma', 1, { x: 60, y: 0 }, { elite: true }));
  c.andar(0.3);
  assert.equal(c.horda.vivos.filter((q) => q.tipo === INIMIGOS.magminha).length, 3);
});

test('partir com a tela cheia não passa dos 300 nem gasta as vagas dos guardiões, e o fogo não passa de 96', () => {
  const c = partida();
  for (let i = 0; i < 400; i++) c.surgir('magma', 1, { x: 200 + (i % 20) * 12, y: Math.floor(i / 20) * 12 - 120 });
  assert.equal(c.horda.vivos.length, LIMITE_INIMIGOS);
  let mais = 0;
  for (let k = 0; k < 20; k++) {
    const vivos = c.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS.magma).slice(0, 15);
    for (const e of vivos) c.cair(e);
    c.andar(0.2, () => { mais = Math.max(mais, c.horda.vivos.length); assert.ok(c.horda.livres.length >= VAGAS_RESERVADAS); });
    while (c.surgir('magma', 1, { x: 300, y: 0 }));
  }
  assert.ok(mais <= LIMITE_INIMIGOS, `${mais}`);
  assert.ok(c.rastros.pocas <= INIMIGOS.magma.parte.juntas && c.rastros.acesos <= RASTRO.quantos);
});

test('a mana do slime inteiro fica perto da de um Slime Glacial', () => {
  const { magma, magminha, slimeGlacial } = INIMIGOS;
  const total = magma.energia + magma.divide.quantos * magminha.energia;
  assert.ok(Math.abs(total / slimeGlacial.energia - 1) <= 0.25, `${total}`);
});

// --- Cenas

const RIO = { momentos: [], massa: 'magma', lava: 'rio' };

test('vazante: a lava fica embaixo por 10 s, com dois veios de cristais no leito seco', () => {
  for (const espera of [2, 13.5, 15.3, 18, 24]) { // na baixa, no aviso, subindo, na cheia e descendo
    const c = partida(RIO);
    c.andar(espera);
    assert.notEqual(c.momentos.vazante({}), false);
    let seco = 0;
    const antes = c.energia.caidos.length;
    c.andar(18, () => { if (c.mare.fase === 'baixa' && c.momentos.doRio.seca > 0) { seco += DT; assert.equal(c.mare.nivel, 0); } });
    assert.ok(seco > VAZANTE.dura - 0.2, `${espera}: ${seco}`);
    const caidos = c.energia.caidos.slice(antes);
    assert.equal(caidos.length, 16);
    assert.ok(caidos.filter((p) => c.mare.vaiAlagar(p.x, p.y)).length >= 14, 'os cristais estão no leito');
    c.mare.passo = 0;
    assert.ok(caidos.every((p) => !c.mare.emLava(p.x, p.y)), 'nenhum caiu na lava');
  }
});

test('vazante sem maré não faz nada', () => { const c = partida(); assert.notEqual(c.momentos.vazante({}), false); c.andar(1); assert.equal(c.mundo.faixas.length, 0); });

test('cerca: cinco cruzam a tela em fila, o fogo pega a linha toda menos o vão, e quem sai da tela vai embora', () => {
  for (let k = 0; k < 12; k++) {
    const c = partida();
    assert.equal(c.momentos.cerca({ quantos: 5 }), true);
    const f = c.momentos.doRio.fila;
    let feitos = 0; let menor = Infinity; let maisLonga = 0;
    c.andar(1.3);
    assert.equal(c.horda.vivos.length, 0, 'primeiro o aviso');
    c.andar(12, () => {
      feitos = Math.max(feitos, c.horda.vivos.length);
      let n = 0;
      for (const q of c.rastros.lista) {
        if (q.resta <= 0) continue;
        n++;
        menor = Math.min(menor, Math.abs((q.x - f.x) * f.ux + (q.y - f.y) * f.uy - f.vao) - q.raio);
      }
      maisLonga = Math.max(maisLonga, n);
    });
    assert.equal(feitos, 5);
    assert.ok(maisLonga > 35 && maisLonga < 70, `${maisLonga} fogos`);
    assert.ok(menor >= 33, `meio vão de ${menor}`);
    assert.equal(c.horda.vivos.filter((e) => e.vivo).length, 0);
    assert.equal(c.momentos.doRio.fila, null);
  }
});

test('cerca: quem passa reto pelo meio do vão não se queima, a 81, 90 e 99 px/s; fora dele, sim', () => {
  for (const v of [81, 90, 99]) for (const desvio of [-18, 0, 18, 75]) {
    const c = partida();
    c.momentos.cerca({ quantos: 5 });
    const f = c.momentos.doRio.fila;
    const lado = Math.sign((f.y + f.uy * f.vao) - c.jogador.y);
    c.andar(CERCA.aviso + (f.vao + 80 + 4 * CERCA.entre) / CERCA.velocidade + 0.2); // a última acabou de passar, e o fogo está inteiro
    const px = -f.uy * lado * Math.sign(f.ux); const py = f.ux * lado * Math.sign(f.ux);
    Object.assign(c.jogador, { x: f.x + f.ux * (f.vao + desvio) - px * 70, y: f.y - PES + f.uy * (f.vao + desvio) - py * 70, vx: px * v, vy: py * v });
    c.andar(1.5);
    assert.equal(queimaduras(c).length > 0, desvio === 75, `${v} px/s, a ${desvio} px do meio`);
  }
});

test('cerca: com salamandras demais em volta ela espera, e nunca passam de seis', () => {
  const c = partida();
  for (let i = 0; i < 4; i++) c.surgir('salamandra', 1, { x: 150, y: i * 30 });
  assert.equal(c.momentos.cerca({}), false);
  c.horda.vivos[0].vivo = false; c.andar(DT);
  assert.equal(c.momentos.cerca({}), true);
  c.andar(3);
  assert.equal(c.horda.contagem.get(INIMIGOS.salamandra), 6);
  c.momentos.limpar();
  assert.ok(c.horda.vivos.every((e) => !e.daCena && !e.curva?.fila));
});

test('o fogo no chão só tem tamanhos inteiros: cada tamanho é um desenho guardado', () => {
  const c = partida();
  for (let i = 0; i < 40; i++) c.rastros.por(1000 + i * 100, 0, 16 + i / 40, 2);
  const tamanhos = new Set(c.rastros.lista.filter((f) => f.resta > 0).map((f) => f.raio));
  assert.deepEqual([...tamanhos].sort(), [16, 17]);
});
