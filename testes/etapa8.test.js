import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, os golpes e as curas de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { Jogo } = await import('../src/cenas/Jogo.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Jogador } = await import('../src/entidades/Jogador.js');
const { Reliquias } = await import('../src/entidades/Reliquias.js');
const { Dons } = await import('../src/entidades/Dons.js');
const { Herancas } = await import('../src/entidades/Herancas.js');
const { criarPoder } = await import('../src/poderes/index.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const { calcularAtributos } = await import('../src/sistemas/atributos.js');
const { atributosDoInstante } = await import('../src/sistemas/despertar.js');
const { guardarReliquia } = await import('../src/sistemas/reliquias.js');
const { bonusDe } = await import('../src/sistemas/equipamentos.js');
const { PODERES, ELEMENTOS, PISO_DO_SANGUE } = await import('../src/dados/poderes.js');
const { FUSOES, fusaoDoPar } = await import('../src/dados/fusoes.js');
const { RELIQUIAS } = await import('../src/dados/reliquias.js');
const { EVENTOS } = await import('../src/dados/eventos.js');
const { EFEITOS, LENDARIO } = await import('../src/dados/equipamentos.js');

const perto = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m ?? ''} ${a} ≠ ${b}`);
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'scaleX'].includes(k) ? 0 : () => imagem), set: () => true });

/** Uma partida sem tela: horda, golpes, curas, relíquias e peças são os do jogo. */
function partida(poderes = {}, { reliquias = [], pecas = [] } = {}) {
  const cena = Object.create(Jogo.prototype);
  const estado = criarEstado();
  estado.poderes = { ...poderes };
  estado.equipamento = bonusDe(pecas);
  for (const r of reliquias) guardarReliquia(estado, r);
  Object.assign(cena, {
    ossadas: { guardar: () => false }, estado, pecas, idEspecial: 'badalada', aliados: [], estilhacos: [], nascimentos: [], poderes: {}, atuais: {},
    add: { image: () => imagem, graphics: () => imagem, rectangle: () => imagem, bitmapText: () => imagem }, scale: { width: 640, height: 360 },
    events: { emit: nada }, energia: { soltar: nada }, perigos: { apagarDe: nada, lista: [] },
    projeteis: { ativos: [], apagarNoCirculo: nada }, especial: { mundoParado: false, critico: () => false, ritmoDe: () => 1 },
    efeitos: new Proxy({}, { get: (_, k) => (['luz', 'fogo', 'sombras', 'pedacos'].includes(k) ? { explode: nada, emitParticleAt: nada } : nada) }),
    mundo: { bonus: () => 1, velocidade: 1, evento: null, energia: 1, avisar: nada, andar: { id: 'masmorra' } }, desacelerar: nada,
  });
  cena.atributos = { ...calcularAtributos(estado), critico: 0 };
  estado.vida = cena.atributos.vidaMax;
  atributosDoInstante(cena.atributos, estado.despertar, false, cena.atuais);
  cena.jogador = new Jogador(cena);
  Object.assign(cena.jogador, { x: 0, y: 0 });
  cena.horda = new Horda(cena);
  cena.reliquias = new Reliquias(cena);
  cena.dons = new Dons(cena);
  cena.tracos = { aoFerir: nada };
  cena.herancas = new Herancas(cena);
  cena.recalcular = nada;
  for (const id of Object.keys(poderes)) cena.poderes[id] = criarPoder(cena, id);
  cena.por = (x, y = 0, vida = 1e5, extra = {}) => Object.assign(cena.horda.criar('slime', x, y, 1, 1), { vida, vidaMax: vida, velocidade: 0, dano: 0 }, extra);
  cena.andar = (t, cada = nada) => {
    for (let i = 0; i < Math.round(t * 60); i++) {
      const dt = 1 / 60;
      estado.tempo += dt;
      cena.horda.avancar(dt);
      for (const [id, p] of Object.entries(cena.poderes)) { p.apice = poderes[id] >= p.dados.niveis.length; p.avancar(dt, p.dados.niveis[poderes[id] - 1], cena.atuais); }
      cena.reliquias.avancar(dt, 0);
      cena.dons.avancar(dt);
      cada(i);
    }
  };
  return cena;
}
const feito = (c, id) => c.estado.danoPorPoder[id] ?? 0;

test('Séquito no último nível: o soldado que mata pode ser chamado de volta no mesmo golpe', () => {
  const c = partida({ sombra: 5 });
  const p = c.poderes.sombra;
  p.nivel = p.dados.niveis[4];
  for (let i = 0; i < p.nivel.soldados; i++) p.aoAbater(c.por(300, i * 20, 1, { elite: true }));
  assert.equal(c.aliados.length, p.nivel.soldados);
  // O mais antigo golpeia um elite com um fio de vida: a morte dele chama o próprio soldado de novo.
  const s = c.aliados[0];
  for (const outro of c.aliados) Object.assign(outro, { nasce: 0, tempo: outro === s ? 5 : 9, golpe: 9 });
  const alvo = c.por(200, 0, 1, { elite: true });
  Object.assign(s, { x: 195, y: 0, golpe: 0, busca: 9, alvo });
  p.apice = true;
  assert.doesNotThrow(() => p.avancarSoldado(s, 1 / 60, p.nivel, c.atuais, 0));
  assert.equal(alvo.vivo, false);
  assert.ok(s.nasce > 0, 'voltou a nascer');
});

test('toda magia e fusão no último nível aguenta meio minuto de horda caindo', () => {
  for (const id of [...ELEMENTOS, ...Object.keys(FUSOES)]) {
    const nivel = ELEMENTOS.includes(id) ? 5 : 3;
    const c = partida({ [id]: nivel });
    let volta = 0;
    assert.doesNotThrow(() => c.andar(30, (i) => {
      c.jogador.dir.x = Math.cos(i / 60);
      c.jogador.dir.y = Math.sin(i / 60);
      while (c.horda.vivos.length < 40) { volta++; const e = c.por(Math.cos(volta) * (30 + volta % 90), Math.sin(volta) * (30 + volta % 70), 20 + volta % 60, { elite: volta % 9 === 0 }); if (!e) break; }
      if (i % 90 === 0) for (const p of Object.values(c.poderes)) { p.amortecer(5); p.aoReceberGolpe(5, false); }
    }), id);
  }
});

test('dez magias e quarenta e cinco fusões: todo par tem a sua, e nenhuma se repete', () => {
  assert.equal(ELEMENTOS.length, 10);
  assert.equal(Object.keys(FUSOES).length, 45);
  const vistas = new Set();
  ELEMENTOS.forEach((a, i) => ELEMENTOS.slice(i + 1).forEach((b) => vistas.add(fusaoDoPar(a, b))));
  assert.equal(vistas.size, 45);
  assert.ok(!vistas.has(undefined));
  for (const e of ['sangue', 'tempo']) assert.equal(Object.values(FUSOES).filter((f) => f.par.includes(e)).length, 9);
  assert.ok(EVENTOS.lua.favorece.includes('sangue') && EVENTOS.nevasca.favorece.includes('tempo'));
});

test('todo poder novo fere, some sem deixar nada para trás e continua são com os inimigos morrendo', () => {
  const novos = ['sangue', 'tempo', ...Object.keys(FUSOES).filter((id) => FUSOES[id].par.some((e) => e === 'sangue' || e === 'tempo'))];
  assert.equal(novos.length, 19);
  for (const id of novos) {
    const ultimo = (PODERES[id] ?? FUSOES[id]).niveis.length;
    for (const nivel of [1, ultimo]) {
      const c = partida({ [id]: nivel });
      const lugar = () => { const a = Math.random() * 6.28; const d = 25 + Math.random() * 70; return { x: Math.cos(a) * d, y: Math.sin(a) * d }; };
      const repor = () => { while (c.horda.vivos.filter((e) => e.vivo).length < 24) { const { x, y } = lugar(); c.por(x, y, 60, { velocidade: 25 }); } };
      repor();
      c.andar(20, repor);
      for (let volta = 0; volta < 8 && feito(c, id) <= 300; volta++) {
        // O Rio só fere no leito: com todos parados no miolo, ninguém morre nem nasce. Espalhar de novo destrava.
        for (const e of c.horda.vivos) if (e.vivo) Object.assign(e, lugar());
        c.andar(20, repor);
      }
      assert.ok(feito(c, id) > 300, `${id} ${nivel}: feriu ${feito(c, id)}`);
      assert.ok(c.horda.vivos.every((e) => Number.isFinite(e.x + e.y + e.vida)), id);
      assert.ok(Number.isFinite(c.estado.vida) && c.estado.vida > 0, id);
      c.poderes[id].destruir();
      assert.ok(c.horda.vivos.every((e) => !e.vivo || (!e.suspenso && !e.foraDoTempo && !e.pedra)), `${id} solta quem prendeu`);
      assert.equal(c.aliados.length, 0, id);
    }
  }
});

test('Lança Carmesim: custa 1 de vida, nunca mata, e fica até duas vezes mais forte', () => {
  const golpe = (vida) => { const c = partida({ sangue: 1 }); c.estado.vida = vida; c.por(60); c.andar(0.6); return [feito(c, 'sangue'), c.estado.vida]; };
  const [cheia, sobrou] = golpe(100);
  assert.equal(sobrou, 99);
  perto(cheia, PODERES.sangue.niveis[0].dano);
  const [ferida, livre] = golpe(100 * PISO_DO_SANGUE);
  perto(ferida, cheia * 2);
  assert.equal(livre, 25, 'abaixo de um quarto, sai de graça');
  const c = partida({ sangue: 1 });
  c.por(60);
  c.andar(200);
  assert.ok(c.estado.vida >= 25);
});

test('os mortos pela lança deixam gotas, e recolher cura', () => {
  const c = partida({ sangue: 1 });
  c.estado.vida = 50;
  c.por(60, 0, 1);
  c.andar(0.5);
  const [gota] = c.poderes.sangue.atrativos();
  assert.ok(gota);
  const antes = c.estado.vida;
  Object.assign(c.jogador, { x: gota.x, y: gota.y });
  c.andar(0.1);
  assert.equal(c.estado.vida, antes + 1);
  assert.equal(c.poderes.sangue.atrativos().length, 0);
});

test('Relógio Partido repete parte do dano dos outros, uma vez só', () => {
  const c = partida({ tempo: 1 });
  const e = c.por(40);
  c.danificar(e, 1000, 'fogo', 0, 0, 0);
  const longe = c.por(400);
  c.danificar(longe, 1000, 'fogo', 0, 0, 0);
  const n = PODERES.tempo.niveis[0];
  c.andar(n.volta + 0.1);
  perto(feito(c, 'tempo'), n.dano + 1000 * n.repete / 100, 'ponteiro + eco de quem estava dentro');
  c.andar(n.volta);
  perto(feito(c, 'tempo'), 2 * n.dano + 250, 'o eco não vira outro eco');
});

test('toda cura passa pelo mesmo lugar: Martírio, Bando e Cálice aproveitam', () => {
  const c = partida({ martirio: 1, bando: 1 }, { reliquias: ['calice'] });
  c.estado.vida = 95;
  c.curarPontos(12);
  assert.equal(c.estado.vida, 100);
  assert.equal(c.poderes.martirio.pontos, 5);
  assert.equal(c.poderes.bando.sobra, 6);
  assert.equal(c.estado.reliquias.calice.escudo, 7);
  c.curar(1);
  assert.equal(c.estado.reliquias.calice.escudo, RELIQUIAS.calice.maximo);
  // O escudo leva o golpe antes da vida.
  assert.equal(c.jogador.ferir(15, { nome: 'Slime' }), false);
  assert.equal(c.estado.vida, 100);
  c.jogador.invulneravel = 0;
  assert.equal(c.jogador.ferir(15, { nome: 'Slime' }), true);
  assert.equal(c.estado.vida, 90);
  assert.equal(c.poderes.martirio.pontos, 15);
});

test('Ponteiro Perdido volta 5 s, uma vez por partida, mesmo trocando a relíquia', () => {
  const c = partida({}, { reliquias: ['ponteiro'] });
  c.estado.vida = 80;
  c.andar(3);
  Object.assign(c.jogador, { x: 200, y: 50 });
  c.estado.vida = 10;
  c.andar(4);
  c.jogador.ferir(999, { nome: 'Orc' });
  assert.equal(c.estado.vida, 80);
  assert.equal(c.jogador.x, 0);
  assert.ok(c.jogador.invulneravel >= 1.9);
  delete c.estado.reliquias.ponteiro;
  guardarReliquia(c.estado, 'ponteiro');
  c.andar(3);
  c.jogador.invulneravel = 0;
  c.jogador.ferir(999, { nome: 'Orc' });
  assert.equal(c.estado.vida, 0);
});

test('Instante Zero: o dano espera, e cai de uma vez com 30% a mais', () => {
  const c = partida({ instante: 1 });
  const e = c.por(50);
  c.andar(1);
  assert.ok(e.foraDoTempo);
  const antes = e.vida;
  c.danificar(e, 1000, 'fogo', 0, 0, 200);
  assert.equal(e.vida, antes);
  const p = { x: 50, y: 0, vx: 100, vy: 0, vida: 3 };
  c.projeteis.ativos.push(p);
  c.andar(0.2, () => { p.x += p.vx / 60; });
  perto(p.x, 50, 'projétil parado');
  c.andar(1.5);
  assert.equal(e.foraDoTempo, false);
  perto(antes - e.vida, 1300 + FUSOES.instante.niveis[0].dano);
});

test('Trovão Adiado soma os golpes do caminho; Retrocesso desanda a trilha', () => {
  const t = partida({ adiado: 1 });
  const e = t.por(60);
  t.andar(0.6);
  t.danificar(e, 400, 'fogo', 0, 0, 0);
  t.andar(1.4);
  const n = FUSOES.adiado.niveis[0];
  perto(feito(t, 'adiado'), n.dano + 400 * n.soma / 100);

  const r = partida({ retrocesso: 1 });
  const dois = [r.por(300, 0), r.por(300, 20)];
  let i = 0;
  r.andar(1.1, () => { for (const x of dois) x.x -= 3; i++; });
  r.andar(3);
  assert.ok(dois.every((x) => x.x > 230), `voltaram: ${dois.map((x) => x.x)}`);
  assert.ok(feito(r, 'retrocesso') > FUSOES.retrocesso.niveis[0].dano);
});

test('Dívida de Sangue: segura o golpe, cobra metade sem matar, e a horda paga', () => {
  const c = partida({ divida: 1 });
  const e = c.por(50);
  c.andar(1.5);
  c.estado.vida = 12;
  assert.equal(c.jogador.ferir(40, { nome: 'Orc' }), false);
  assert.equal(c.estado.vida, 12);
  c.andar(3.7);
  assert.equal(c.estado.vida, 5, 'paga até 5% da vida, e não morre');
  assert.ok(1e5 - e.vida > FUSOES.divida.niveis[0].dano + 40 * 2);
  c.jogador.invulneravel = 0;
  assert.equal(c.jogador.ferir(4, { nome: 'Orc' }), true, 'fora dos 4 s, o golpe entra');
});

test('Maré Rubra enche com abates, e os da própria onda não contam', () => {
  const c = partida({ mareRubra: 1 });
  for (let k = 0; k < 60; k++) c.por(150 + (k % 10) * 6, -60 + k * 2, 20);
  c.horda.avancar(1 / 60);
  c.poderes.mareRubra.cheia = 1;
  c.andar(1.5);
  assert.ok(c.estado.abates > 50);
  assert.ok(c.poderes.mareRubra.cheia < 0.2, `encheu ${c.poderes.mareRubra.cheia}`);
});

test('Trono cresce com Asahi parada, murcha ao correr e segura parte do golpe', () => {
  const c = partida({ trono: 1 });
  c.por(40);
  c.andar(2);
  const t = c.poderes.trono;
  assert.equal(t.forca, 3);
  perto(t.amortecer(10), 8);
  c.jogador.dir.x = 1;
  c.andar(2);
  assert.ok(t.forca < 1.1);
  perto(t.amortecer(10) >= 8, true);
});

test('Exército de Ontem ergue quem morreu nos últimos 5 s e os dispensa no fim', () => {
  const c = partida({ exercito: 1 });
  c.por(100);
  c.andar(4);
  for (let i = 0; i < 9; i++) c.danificar(c.por(60 + i), 1e6, 'fogo', 0, 0, 0);
  c.andar(1.5);
  assert.equal(c.aliados.length, 9);
  c.andar(6.2);
  assert.equal(c.aliados.length, 0);
});

test('Cajado do Juramento: perder vida, até por magia, acende a Palavra Dada', () => {
  const c = partida({}, { pecas: [{ n: 1, modelo: 'juramento', raridade: LENDARIO, nivel: 1, extra: null }] });
  const forca = () => { const a = { dano: 1 }; c.dons.noInstante(a); return a.dano; };
  assert.equal(forca(), 1);
  c.estado.vida = 60;
  c.pagarVida(1);
  assert.ok(forca() >= 1 + EFEITOS.juramento.dano);
  c.andar(2);
  assert.ok(c.estado.vida > 59.9 && c.estado.vida < 60.2);
  c.andar(3);
  assert.equal(forca(), 1);
});

test('os jorros da Nascente não enchem a Maré Rubra, mas os outros abates sim', () => {
  const c = partida({ mareRubra: 1 });
  const p = c.poderes.mareRubra;
  c.estado.caminhos = { agua: 'nascente' };
  c.herancas.sincronizar();
  const cheia = () => Math.round(p.cheia * p.nivel.abates);
  p.nivel = p.dados.niveis[0];
  p.cheia = 0;
  c.danificar(c.por(300, 0, 1), 10, 'fogo', 0, 0, 0);
  assert.equal(cheia(), 1);
  c.herancas.ferir(c.por(300, 40, 1), 10, 'mareRubra', 0, 0, 0);
  assert.equal(cheia(), 1);
});

test('soldado herdado conta como aliado, e a soma do Trovão Adiado também leva a herança', () => {
  const dano = (reliquias, soldado) => { const c = partida({ eclipse: 1 }, { reliquias }); c.herancas.soldado = soldado; const e = c.por(50); c.danificar(e, 10, 'eclipse', 0, 0, 0); return Math.round(1e5 - e.vida); };
  assert.deepEqual([dano([], true), dano(['marionete'], true), dano(['marionete'], false)], [10, 14, 10]);
  const adiado = (caminhos) => {
    const c = partida({ adiado: 1 });
    c.estado.caminhos = caminhos;
    c.herancas.sincronizar();
    const e = c.por(60, 0, 1e6, { elite: true });
    c.andar(1.9, (i) => { if (i === 60) c.danificar(e, 5000, 'fogo', 0, 0, 0); });
    return feito(c, 'adiado');
  };
  assert.ok(adiado({}) > 500);
  perto(adiado({ raio: 'descarga' }) / adiado({}), 1.4);
});
