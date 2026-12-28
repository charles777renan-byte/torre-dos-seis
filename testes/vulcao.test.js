import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, a maré e as cenas do andar 12 de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { INIMIGOS, LIMITE_INIMIGOS } = await import('../src/dados/inimigos.js');
const { CADEIA, ILHA, PONTE, RASTILHO } = await import('../src/dados/inimigosDoVulcao.js');
const { FORJA } = await import('../src/dados/andares/forja.js');
const { elementosDaFonte } = await import('../src/dados/impacto.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { Mare } = await import('../src/entidades/Mare.js');
const { Momentos } = await import('../src/entidades/Momentos.js');
const { OUTRAS_FONTES } = await import('../src/cenas/Fim.js');
const { manaDoNivel } = await import('../src/sistemas/niveis.js');

const DT = 1 / 60;
const PES = 6;
const HEROIS = [81, 90, 99];
const { rebites: R } = INIMIGOS.cinza;
const { estoura: E } = INIMIGOS.centelha;
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation', 'depth'].includes(k) ? 0 : () => imagem), set: () => true });

/** Uma luta sem tela, com a maré de verdade. danificar e abater seguem a ordem de Jogo. */
function partida({ lava = null, momentos = [] } = {}) {
  const cena = {
    estado: { tempo: 0, noAndar: 0, andar: 12, nivel: 5 }, atuais: { efeitos: 1 }, aliados: [], poderes: {}, golpes: [], abatidos: [], caidos: [], mana: 0,
    add: { image: () => imagem, graphics: () => imagem }, energia: { soltar: (x, y, v) => { cena.mana += v; cena.caidos.push({ x, y, v }); } },
    especial: { ritmoDe: () => 1 }, efeitos: { anim: nada, fagulhas: nada, queda: nada, marcar: nada, tremer: nada },
    mundo: { velocidade: 1, evento: null, agora: null, chefes: [], vencido: false, faixas: [], avisar(t) { this.faixas.push(t); }, andar: { massa: 'centelha' } },
    chao: { em: () => 'firme', linhaDeGelo: () => [], escurecer: nada }, dicas: { mostrar: nada }, curar: nada,
  };
  cena.jogador = {
    cena, x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, olhar: 1, invulneravel: 0, feridas: [],
    ferir(dano, causa) { if (this.invulneravel > 0) return false; this.invulneravel = 0.5; this.feridas.push({ dano, causa, t: cena.estado.tempo }); return true; },
  };
  cena.perigos = new Perigos(cena);
  cena.horda = new Horda(cena);
  cena.mare = new Mare(cena);
  cena.mare.vestirAndar = nada; // sem a pintura do chão
  cena.mare.entrarNoAndar({ lava });
  cena.surgir = (id, extra = 1, p = { x: 300, y: 0 }, { elite = false, reserva = false } = {}) => (!reserva && !cena.horda.vagas ? null : cena.horda.criar(id, p.x, p.y, extra, 1, elite));
  cena.abater = (e, fonte) => { e.vivo = false; if (e.tipo.estoura) cena.horda.centelhas.cair(e); cena.abatidos.push({ e, fonte, tipo: e.tipo, t: cena.estado.tempo }); if (e.modo === 1) cena.perigos.apagarDe(e); };
  cena.danificar = (e, dano, fonte) => {
    if (!e.vivo || e.intocavel) return;
    const passa = e.tipo.rebites ? cena.horda.cinzas.receber(e, dano, fonte) : dano;
    cena.golpes.push({ e, dano, passa, fonte });
    e.vida -= passa;
    if (e.vida <= 0) cena.abater(e, fonte);
  };
  cena.momentos = new Momentos(cena);
  cena.momentos.entrarNoAndar({ momentos });
  cena.quadro = () => {
    const { jogador } = cena;
    cena.estado.tempo += DT;
    cena.estado.noAndar += DT;
    jogador.invulneravel -= DT;
    jogador.x += jogador.vx * DT;
    jogador.y += jogador.vy * DT;
    cena.horda.avancar(DT);
    cena.mare.avancar(DT);
    cena.perigos.avancar(DT);
    cena.momentos.avancar(DT);
  };
  cena.passar = (t, cada = nada) => { for (let i = 0; i < Math.round(t / DT); i++) { cena.quadro(); if (cada(i) === false) return; } };
  cena.vivos = (id) => cena.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS[id]);
  return cena;
}
/** Parada, para a conta não depender de para onde ela anda. */
const centelha = (c, x, y = 0, opcoes = {}) => Object.assign(c.surgir('centelha', 1, { x, y }, opcoes), { velocidade: 0 });
const cavaleiro = (c, x = 200, y = 0, opcoes = {}) => Object.assign(c.surgir('cinza', 1, { x, y }, opcoes), { velocidade: 0 });
const deCentelha = (c) => c.jogador.feridas.filter((f) => f.causa === INIMIGOS.centelha);

// --- Cavaleiro de Cinza

test('seis acertos fracos abrem o escudo; o mesmo ataque no mesmo instante é um só', () => {
  const c = partida();
  const e = cavaleiro(c);
  for (let k = 0; k < 20; k++) c.danificar(e, 1, 'fogo');
  assert.equal(e.rebites, R.acertos - 1, 'vinte no mesmo quadro contam como um');
  c.danificar(e, 1, 'raio'); c.danificar(e, 1, 'gelo');
  assert.equal(e.rebites, R.acertos - 3, 'ataques diferentes contam cada um');
  assert.equal(e.vida, e.vidaMax, 'nada chega à vida');
  for (let k = 0; k < 3; k++) { c.passar(R.instante + 0.02); c.danificar(e, 1, 'fogo'); }
  assert.ok(e.quebrado && e.rebites === 0);
  assert.equal(e.modo, 3, 'primeiro tomba');
  c.passar(R.tomba + 0.05);
  assert.equal(e.modo, 2, 'depois corre');
});

test('um golpe forte vale dois, um que o derrubaria vale três, e o que quebra passa inteiro', () => {
  const quantos = (parte) => { const c = partida(); const e = cavaleiro(c); let n = 0; while (e.vivo && n < 40) { c.danificar(e, e.vidaMax * parte, 'golpe_setsu'); n++; if (e.quebrado && !e.contou) e.contou = n; c.passar(1); } const { contou } = e; e.contou = 0; return [contou, n]; };
  assert.equal(quantos(0.1)[0], 6);
  assert.deepEqual(quantos(0.3)[0], 3);
  assert.deepEqual(quantos(1), [2, 2], 'dois golpes que o derrubariam bastam');
  const [abre, cai] = quantos(0.5);
  assert.ok(abre === 3 && cai <= 4, `meio Cavaleiro por golpe: abre em ${abre}, cai em ${cai}`);
});

test('poucos golpes fortes nunca ficam muito atrás de muitos fracos com o mesmo dano por segundo', () => {
  // Quem bate uma vez a cada 1,5 s contra quem bate oito vezes por segundo, os dois com o mesmo dano por segundo.
  const tempo = (porSegundo, entre) => { const c = partida(); const e = cavaleiro(c); let falta = 0; c.passar(40, () => { if ((falta -= DT) <= 0) { falta += entre; c.danificar(e, e.vidaMax * porSegundo * entre, 'x'); } return e.vivo; }); return c.estado.tempo; };
  for (const dps of [0.4, 0.8, 1.5]) {
    const forte = tempo(dps, 1.5);
    const fraco = tempo(dps, 0.125);
    if (process.env.MOSTRA) console.log(`${dps} vidas por segundo: forte ${forte.toFixed(1)} s, fraco ${fraco.toFixed(1)} s`);
    assert.ok(forte <= fraco + 2.6 && forte < 6.2, `${dps}: ${forte} contra ${fraco}`);
  }
});

test('sem escudo ele corre a 74, leva 50% a mais e nunca alcança quem anda a 81', () => {
  const c = partida();
  const e = c.surgir('cinza', 1, { x: 150, y: 0 });
  e.velocidade = INIMIGOS.cinza.velocidade;
  c.horda.quebrarBroquel(e);
  assert.ok(e.quebrado, 'o que parte broquéis parte este também');
  c.passar(R.tomba + 0.05);
  const x = e.x;
  c.passar(0.5);
  assert.ok(Math.abs((x - e.x) / 0.5 - R.corre) < 2, String((x - e.x) / 0.5));
  const vida = e.vida;
  c.danificar(e, 10, 'fogo');
  assert.ok(Math.abs(vida - e.vida - 15) < 1e-6);
  for (const v of HEROIS) assert.ok(R.corre < v);
});

test('o escudo do elite pede dez e estoura: fere quem está em volta e acende as Centelhas', () => {
  const c = partida();
  const e = cavaleiro(c, 200, 0, { elite: true });
  assert.equal(e.rebites, R.elite);
  const orc = Object.assign(c.surgir('orc', 1, { x: 230, y: 0 }), { velocidade: 0 });
  centelha(c, 170);
  c.quadro();
  c.horda.quebrarBroquel(e);
  c.quadro();
  assert.ok(e.vivo && e.vida === e.vidaMax, 'ele mesmo não se fere');
  c.passar(0.5);
  assert.ok(orc.vida <= orc.vidaMax * (1 - R.estilhaca.parte) + 1);
  assert.equal(c.vivos('centelha').length, 0);
});

test('o primeiro não cai antes de abrir o escudo e correr', () => {
  const c = partida();
  c.momentos.agir({ tipo: 'solo', id: 'cinza', faixa: true });
  const [e] = c.vivos('cinza');
  assert.deepEqual(c.mundo.faixas, ['Cavaleiro de Cinza']);
  let correu = false;
  c.passar(12, () => { if (e.vivo && e.estreia) c.danificar(e, e.vidaMax * 2, `x${Math.floor(c.estado.tempo * 3)}`); if (e.modo === 2) correu = true; return !correu; });
  assert.ok(correu && e.vivo, 'correu antes de cair');
  c.passar(0.1);
  assert.ok(!e.estreia && e.vida <= e.vidaMax);
});

// --- Centelha

test('uma que cai estoura 0,15 s depois, e a fila inteira vai junto, sem ferir você', () => {
  const c = partida();
  const fila = Array.from({ length: 30 }, (_, i) => centelha(c, 60 + (i % 10) * 24, Math.floor(i / 10) * 24)); // três filas coladas: mais longe que isso, a horda os traria de volta
  c.quadro();
  c.danificar(fila[0], 99, 'fogo');
  c.passar(E.pavio - 0.03);
  assert.equal(c.vivos('centelha').length, 29, 'ainda não');
  c.passar(6);
  assert.equal(c.vivos('centelha').length, 0);
  assert.equal(c.abatidos.filter((a) => a.fonte === 'centelha').length, 29, 'todas contam como suas');
  assert.equal(c.jogador.feridas.length, 0);
  assert.equal(c.horda.centelhas.recorde, 30);
  assert.ok(c.mana > 0.9 * manaDoNivel(c.estado) * 30 * CADEIA.porElo, 'cadeia comprida dá cristais');
});

test('a cadeia nunca passa de três estouros por quadro, nem com cem coladas em você, e não fere', () => {
  const c = partida();
  for (let i = 0; i < 100; i++) centelha(c, (i % 10) * 9 - 40, Math.floor(i / 10) * 9 - 40).manso = 99;
  c.horda.centelhas.semInchar = 99;
  c.quadro();
  c.danificar(c.vivos('centelha')[0], 99, 'fogo');
  let antes = c.horda.centelhas.livres.length; let mais = 0; let quadros = 0; let abates = c.abatidos.length;
  c.passar(3, () => { mais = Math.max(mais, c.abatidos.length - abates); abates = c.abatidos.length; if (c.vivos('centelha').length) quadros++; });
  assert.ok(mais <= E.porQuadro, String(mais));
  assert.equal(c.vivos('centelha').length, 0);
  assert.equal(c.jogador.feridas.length, 0);
  assert.equal(c.horda.centelhas.livres.length, 340, 'todos os lugares voltam');
  assert.ok(quadros / 60 < 1.5 && antes > 0, `${quadros} quadros`);
});

test('o estouro tira 30 mais um quarto da vida de quem não é Centelha, uma vez por instante; chefe, nada', () => {
  const c = partida();
  const orc = Object.assign(c.surgir('orc', 20, { x: 130, y: 0 }), { velocidade: 0 });
  const chefe = Object.assign(c.surgir('orc', 20, { x: 130, y: 10 }), { velocidade: 0 });
  chefe.tipo = { ...chefe.tipo, chefe: true };
  for (let i = 0; i < 12; i++) centelha(c, 110 + (i % 4) * 12, Math.floor(i / 4) * 12 - 12);
  c.horda.centelhas.semInchar = 9;
  c.quadro();
  c.danificar(c.vivos('centelha')[0], 99, 'fogo');
  c.passar(0.17);
  const um = E.dano + orc.vidaMax * E.parte;
  assert.ok(Math.abs(orc.vidaMax - orc.vida - um) < 1e-6, `${orc.vidaMax - orc.vida} em vez de ${um}`);
  c.passar(1);
  assert.ok(orc.vivo, 'doze estouros em volta não o derrubam sozinhos');
  assert.ok(orc.vida < orc.vidaMax * 0.6, 'mas ele sai bem machucado');
  assert.equal(chefe.vida, chefe.vidaMax);
});

test('perto de você ela para, incha 0,7 s com marca rosa e estoura; derrubada antes, a marca some e o estouro não fere', () => {
  for (const cai of [false, true]) {
    const c = partida();
    const e = c.surgir('centelha', 1, { x: 60, y: 0 });
    c.passar(3, () => e.modo !== 1);
    assert.equal(e.modo, 1);
    const [p] = c.perigos.lista;
    assert.ok(p.aviso >= 0.7 && p.raio === E.incha.raio);
    c.passar(0.4);
    if (cai) { c.danificar(e, 99, 'fogo'); assert.equal(c.perigos.lista.length, 0); }
    c.passar(1);
    assert.equal(deCentelha(c).length, cai ? 0 : 1);
    if (!cai) assert.equal(deCentelha(c)[0].dano, E.incha.dano);
    assert.equal(c.abatidos.length, cai ? 1 : 0, 'a que estoura sozinha não dá prêmio');
    assert.equal(e.vivo, false);
  }
});

test('no máximo três incham ao mesmo tempo, uma de cada vez, e as outras esperam', () => {
  const c = partida();
  c.jogador.ferir = () => false;
  for (let i = 0; i < 40; i++) c.surgir('centelha', 1, { x: Math.cos(i) * (80 + i), y: Math.sin(i) * (80 + i) });
  let mais = 0;
  let antes = 0; let juntas = 0;
  c.passar(6, () => { const n = c.perigos.lista.filter((p) => !p.disparou).length; mais = Math.max(mais, n); if (n > antes + 1) juntas++; antes = n; });
  assert.ok(mais <= E.incha.juntas && mais >= 1, String(mais));
  assert.equal(juntas, 0, 'nunca duas marcas novas no mesmo quadro');
});

test('presa enquanto incha, ela murcha e a marca some', () => {
  const c = partida();
  const e = c.surgir('centelha', 1, { x: 40, y: 0 });
  c.passar(2, () => e.modo !== 1);
  c.horda.prender(e, 1);
  assert.equal(e.modo, 0);
  assert.equal(c.perigos.lista.length, 0);
  c.passar(0.9);
  assert.equal(c.jogador.feridas.length, 0);
});

test('a Crescida é um rojão: a roda de estouros acende quem está mais longe', () => {
  const c = partida();
  const e = centelha(c, 200, 0, { elite: true });
  const longe = centelha(c, 200 + E.elite.longe + 30);
  c.quadro();
  c.danificar(e, 1e4, 'fogo');
  c.passar(1.2);
  assert.equal(longe.vivo, false);
  assert.ok(c.horda.centelhas.recorde >= E.elite.roda);
});

test('as marcas têm saída a pé, sem esquiva, para os três passos, mesmo com três em volta e 0,3 s de reação', () => {
  const { incha } = E;
  for (const v of HEROIS) {
    let pior = Infinity;
    // Três marcas ao redor, a "perto" de distância, com os intervalos de verdade entre elas; a última é a que menos tempo dá.
    for (let k = 0; k < 400; k++) {
      const m = [0, 1, 2].map((i) => { const a = Math.random() * Math.PI * 2; return { x: Math.cos(a) * incha.perto * Math.random(), y: Math.sin(a) * incha.perto * Math.random(), t: i * incha.entre + incha.tempo }; });
      let melhor = -Infinity;
      for (let g = 0; g < 48; g++) {
        const a = (g / 48) * Math.PI * 2;
        let folga = Infinity;
        for (const p of m) { const d = Math.max(0, Math.min(p.t, 1.6) - 0.3) * v; folga = Math.min(folga, Math.hypot(Math.cos(a) * d - p.x, Math.sin(a) * d - p.y) - incha.raio - 5); }
        melhor = Math.max(melhor, folga);
      }
      pior = Math.min(pior, melhor);
    }
    assert.ok(pior > 0, `${v} px/s: faltaram ${(-pior).toFixed(1)} px`);
  }
});

test('a horda se desfez: nada mais estoura', () => {
  const c = partida();
  for (let i = 0; i < 30; i++) centelha(c, 60 + i * 9);
  c.quadro();
  c.danificar(c.vivos('centelha')[0], 99, 'fogo');
  c.passar(0.3);
  c.horda.dissipar();
  const n = c.abatidos.length;
  c.passar(1);
  assert.equal(c.abatidos.length, n);
  assert.equal(c.horda.vivos.length, 0);
  assert.equal(c.horda.centelhas.fila.length, 0);
});

test('com 300 na tela e uma cadeia de cem, o módulo custa pouco', () => {
  const c = partida();
  let pior = 0; let soma = 0; let n = 0;
  for (let vez = 0; vez < 6; vez++) {
    for (const e of c.horda.vivos) e.vivo = false;
    c.quadro();
    c.golpes.length = 0;
    for (let i = 0; i < LIMITE_INIMIGOS; i++) Object.assign(c.surgir(i % 3 ? 'orc' : 'centelha', 50, { x: 60 + (i % 20) * 11, y: Math.floor(i / 20) * 11 - 80 }), { velocidade: 0 });
    c.quadro();
    c.danificar(c.vivos('centelha')[0], 1e4, 'fogo');
    c.passar(2.2, () => { const t = performance.now(); c.horda.centelhas.avancar(0); const ms = performance.now() - t; pior = Math.max(pior, vez ? ms : 0); soma += ms; n++; });
    assert.equal(c.vivos('centelha').length, 0);
  }
  if (process.env.MOSTRA) console.log(`cadeia de ${c.horda.centelhas.recorde}: ${(soma / n).toFixed(3)} ms por quadro, pior ${pior.toFixed(2)}`);
  assert.ok(soma / n < 1.5);
});

// --- Rastilho

test('o rastilho traz a fila inteira até você, e a primeira leva todas', () => {
  const c = partida();
  assert.equal(c.momentos.rastilho({ faixa: true }), true);
  assert.deepEqual(c.mundo.faixas, ['Centelha']);
  assert.equal(c.vivos('centelha').length, RASTILHO.quantos);
  let perto = null;
  c.passar(8, () => { perto = c.vivos('centelha').sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))[0]; return Math.hypot(perto.x, perto.y) > 110; });
  c.danificar(perto, 99, 'fogo');
  c.passar(3);
  assert.ok(c.horda.centelhas.recorde >= RASTILHO.quantos - 1, `foram ${c.horda.centelhas.recorde}`);
  assert.ok(c.vivos('centelha').length <= 1);
  assert.equal(c.momentos.doVulcao.bichos.length, 0);
});

// --- Ponte

/** Um lugar qualquer do Vulcão em que você possa estar. */
const emAlgumLugar = (c) => { for (;;) { c.jogador.x = Math.random() * 1024; c.jogador.y = Math.random() * 1024; if (!c.mare.emLava(c.jogador.x, c.jogador.y + PES)) return; } };

test('ponte: de quase todo lugar ela acha outra ilha, e quem atravessa andando não se queima', () => {
  let achou = 0;
  const N = 45;
  for (let k = 0; k < N; k++) {
    const c = partida({ lava: 'vulcao' });
    c.passar(Math.random() * 8);
    emAlgumLugar(c);
    if (c.momentos.ponte({}) !== true) continue;
    achou++;
    const { via, quantas } = c.momentos.doVulcao;
    assert.ok(quantas <= PONTE.lajes);
    assert.ok(via.longe / (quantas - 1) <= PONTE.passo + 4, `lajes a ${via.longe / (quantas - 1)} px`);
    const { mare, jogador } = c;
    c.passar(9, () => mare.fase !== 'cheia');
    // Atravessa pelo meio, com a lava no alto, e olha para trás.
    Object.assign(jogador, { x: via.x, y: via.y - PES, vx: via.ux * HEROIS[k % 3], vy: via.uy * HEROIS[k % 3] });
    jogador.feridas.length = 0;
    const cruza = [];
    c.passar(via.longe / HEROIS[k % 3] + 0.3, () => cruza.push(mare.emLava(jogador.x, jogador.y + PES)));
    assert.ok(!cruza.includes(true), 'pisou na lava no meio da ponte');
    jogador.vx = jogador.vy = 0;
    c.passar(2.5);
    assert.equal(mare.fase, 'cheia', 'a cheia dura mais que a travessia');
    for (let d = 0; d < via.longe; d += 6) { const [x, y] = [via.x + via.ux * d, via.y + via.uy * d]; if (mare.vaiAlagar(x, y)) assert.ok(mare.emLava(x, y), 'ela afundou atrás de você'); }
    assert.ok(mare.seco(jogador.x, jogador.y + PES), 'e você está em chão que nunca alaga');
    assert.equal(jogador.feridas.length, 0);
    const naIlha = c.caidos.filter((p) => !mare.vaiAlagar(p.x, p.y));
    assert.ok(naIlha.length >= PONTE.cristais, `${naIlha.length} cristais em chão seco`);
  }
  if (process.env.MOSTRA) console.log(`ponte: achou em ${achou} de ${N}`);
  assert.ok(achou >= N * 0.85, `achou ${achou} de ${N}`);
});

test('ponte: ir ver o caminho com o chão seco e voltar não gasta as primeiras lajes', () => {
  let foram = 0;
  for (let k = 0; k < 30; k++) {
    const c = partida({ lava: 'vulcao' });
    emAlgumLugar(c);
    if (c.momentos.ponte({}) !== true) continue;
    foram++;
    const { via } = c.momentos.doVulcao;
    const { mare, jogador } = c;
    const v = HEROIS[k % 3];
    const anda = (lado) => Object.assign(jogador, { vx: via.ux * v * lado, vy: via.uy * v * lado });
    Object.assign(jogador, { x: via.x, y: via.y - PES });
    jogador.feridas.length = 0;
    // Mais de 74 px adiante, a distância em que ela começa a afundar atrás de você. Depois, de volta à margem.
    const ida = (90 + Math.random() * 30) / v;
    anda(1); c.passar(ida);
    anda(-1); c.passar(ida);
    anda(0);
    c.passar(9, () => mare.fase !== 'cheia');
    c.passar(0.5 + Math.random());
    anda(1);
    c.passar(via.longe / v + 0.3, () => assert.ok(!mare.emLava(jogador.x, jogador.y + PES), 'a laje já tinha afundado'));
    assert.equal(jogador.feridas.length, 0);
  }
  assert.ok(foram > 20);
});

test('ponte: quem para no meio, ou volta, nunca fica preso', () => {
  for (let k = 0; k < 24; k++) {
    const c = partida({ lava: 'vulcao' });
    emAlgumLugar(c);
    if (c.momentos.ponte({}) !== true) continue;
    const { via } = c.momentos.doVulcao;
    const { mare, jogador } = c;
    const v = HEROIS[k % 3];
    c.passar(9, () => mare.fase !== 'cheia');
    const ate = via.longe * (0.25 + Math.random() * 0.6);
    Object.assign(jogador, { x: via.x, y: via.y - PES, vx: via.ux * v, vy: via.uy * v });
    c.passar(ate / v);
    jogador.vx = jogador.vy = 0;
    if (k % 2) { // para ali até a lava descer
      c.passar(24, () => { assert.ok(!mare.emLava(jogador.x, jogador.y + PES), 'a laje sob os pés afundou'); return !(mare.fase === 'baixa'); });
    } else { // dá meia-volta por meio segundo, desiste e segue
      Object.assign(jogador, { vx: -via.ux * v, vy: -via.uy * v });
      c.passar(0.5);
      Object.assign(jogador, { vx: via.ux * v, vy: via.uy * v });
      c.passar((via.longe - ate) / v + 0.6, () => assert.ok(!mare.emLava(jogador.x, jogador.y + PES)));
    }
  }
});

test('ponte: sem lava não faz nada, na Erupção espera, e na travessia nenhuma Centelha incha', () => {
  const seca = partida();
  assert.notEqual(seca.momentos.ponte({}), false);
  assert.equal(seca.mundo.faixas.length, 0);
  const c = partida({ lava: 'vulcao' });
  c.mundo.agora = { id: 'erupcao' };
  assert.equal(c.momentos.ponte({}), false);
  c.mundo.agora = null;
  assert.equal(c.momentos.ponte({}), true);
  const { via } = c.momentos.doVulcao;
  Object.assign(c.jogador, { x: via.x + via.ux * via.longe * 0.5, y: via.y + via.uy * via.longe * 0.5 - PES });
  for (let i = 0; i < 6; i++) c.surgir('centelha', 1, { x: c.jogador.x + 40 + i, y: c.jogador.y });
  c.quadro();
  for (const p of c.perigos.lista) c.perigos.apagarDe(p.dono);
  let marcas = 0;
  c.passar(3, () => { marcas += c.perigos.lista.length; });
  assert.equal(marcas, 0);
});

// --- Ilha

test('ilha: quatro ondas dos quatro lados sobre a cheia, com os cantos livres, e o prêmio no fim', () => {
  for (const lava of ['vulcao', null]) {
    const c = partida({ lava });
    c.jogador.ferir = () => false;
    assert.equal(c.momentos.ilha({}), true);
    const v = c.momentos.doVulcao;
    let ondas = 0; let naBaixa = 0; const lados = new Set();
    c.passar(26, () => {
      if (v.ondas > ondas) {
        ondas = v.ondas;
        if (lava && c.mare.fase !== 'cheia') naBaixa++;
        for (const e of v.bichos.slice(-24)) { lados.add(`${Math.round(e.vx)},${Math.round(e.vy)}`); { const x = Math.abs(e.x - c.jogador.x); const y = Math.abs(e.y - c.jogador.y); if (Math.hypot(x, y) > 205) assert.ok(Math.abs(x - y) > 100, 'ninguém nasce num canto'); } }
        for (const e of [...c.horda.vivos]) if (e.vivo && !e.daCena) { e.vivo = false; } // a onda de antes já caiu
      }
    });
    assert.equal(ondas, ILHA.ondas);
    assert.equal(naBaixa, 0);
    assert.equal(lados.size, 4);
    assert.ok(c.caidos.filter((p) => Math.abs(p.v - (manaDoNivel(c.estado) * ILHA.barra) / ILHA.cristais) < 1e-9).length === ILHA.cristais, 'o prêmio inteiro caiu');
    assert.deepEqual(c.mundo.faixas.filter((f) => f !== 'A lava vai subir'), ['Ilha cercada', 'A ilha é sua']);
    assert.ok(c.horda.vivos.every((e) => !e.daCena));
  }
});

test('ilha: de qualquer ponto dela há por onde escapar de uma onda inteira, sem bater e sem esquiva, nos três passos', (t) => {
  let semente = 12; // o mesmo sorteio toda vez: a busca tenta caminhos ao acaso, e com azar não acharia o que existe
  t.mock.method(Math, 'random', () => { semente = (semente * 1664525 + 1013904223) % 4294967296; return semente / 4294967296; });
  const plano = (v, x, y, sorteio) => {
    const c = partida({ lava: 'vulcao' });
    c.mare.forcar('cheia', 60); c.passar(5);
    const { jogador, mare } = c;
    Object.assign(jogador, { x, y });
    const centro = mare.ilhaPerto(x, y);
    jogador.x = centro.x + x; jogador.y = centro.y + y;
    c.momentos.doVulcao.enfileirar(0);
    let naLava = false;
    c.passar(5.5, (i) => {
      if (i % 24 === 0) { const a = sorteio[i / 24]; const anda = i >= 18 && a !== null; jogador.vx = anda ? Math.cos(a) * v : 0; jogador.vy = anda ? Math.sin(a) * v : 0; }
      if (mare.emLava(jogador.x, jogador.y + PES)) naLava = true;
      return !naLava && !jogador.feridas.length;
    });
    return !naLava && !jogador.feridas.length;
  };
  for (const v of HEROIS) {
    for (const [x, y] of [[0, 0], [60, 20], [-50, -40]]) {
      let achou = 0; let tentou = 0;
      for (; tentou < 1500 && !achou; tentou++) if (plano(v, x, y, Array.from({ length: 15 }, () => (Math.random() < 0.15 ? null : (Math.floor(Math.random() * 8) * Math.PI) / 4)))) achou = 1;
      if (process.env.MOSTRA) console.log(`${v} px/s de ${x},${y}: saída no plano ${tentou}`);
      assert.ok(achou, `${v} px/s, saindo de ${x},${y}`);
    }
  }
});

// --- Fichas

test('fichas, faixas, fontes e cenas do Vulcão existem', () => {
  const andar = FORJA.find((a) => a.id === 'vulcao');
  const c = partida();
  for (const m of andar.momentos) assert.equal(typeof c.momentos[m.tipo === 'quietude' ? 'acalmar' : m.tipo], 'function', m.tipo);
  for (const id of ['cinza', 'centelha']) { assert.equal(INIMIGOS[id].faixa.length, 3); assert.ok(INIMIGOS[id].daLava && INIMIGOS[id].artigo); }
  assert.equal(OUTRAS_FONTES.centelha.icone, 'icone_centelha');
  assert.deepEqual(elementosDaFonte('centelha'), ['fogo']);
});
