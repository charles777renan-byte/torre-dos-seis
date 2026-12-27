import test from 'node:test';
import assert from 'node:assert/strict';
import { criarEstado } from '../src/sistemas/estado.js';
import { carregar, escolherEspecial, mudarColecao, registrarDica, registrarFusao, registrarPartida, travarProgresso } from '../src/sistemas/salvamento.js';
import { guardarSubida, largarSubida } from '../src/sistemas/subida.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';

globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { MAGIAS_NO_TREINO, alternar, fusoesProntas, girarAmuleto, girarMagia, montarTreino, nivelMaximo } = await import('../src/sistemas/treino.js');
const { COMECOS, ModoTreino, nomeDaCena } = await import('../src/sistemas/treino.js');
const { ANDARES, GELEIRAS_ALTAS } = await import('../src/dados/andares/index.js');
const { GELEIRAS } = await import('../src/dados/andares/geleiras.js');
const { FORJA } = await import('../src/dados/andares/forja.js');
const { ModoTeste } = await import('../src/sistemas/teste.js');
const { CHEFES } = await import('../src/dados/chefes.js');
const { Chao } = await import('../src/sistemas/chao.js');
const { passoNoGelo, passoNoFirme } = await import('../src/sistemas/gelo.js');
const { fereEm } = await import('../src/sistemas/perigo.js');

test('com o progresso travado, nada é escrito nem apagado', () => {
  let toques = 0;
  const guarda = { getItem: () => null, setItem() { toques++; }, removeItem() { toques++; } };
  const tudo = () => {
    escolherEspecial('pausa', guarda); registrarDica('mover', guarda); registrarFusao('tornado', guarda); registrarPartida(criarEstado(), 'pausa', guarda);
    mudarColecao((c) => { c.moedas = 999; return true; }, guarda);
    guardarSubida({ ponto: null, agora: { estado: criarEstado(), especial: 'pausa' } }, guarda); largarSubida(guarda);
  };
  travarProgresso(true);
  try { tudo(); assert.equal(toques, 0); } finally { travarProgresso(false); }
  tudo();
  assert.ok(toques >= 7, 'fora da sala, tudo volta a salvar');
  assert.equal(carregar(guarda).heroi, 'asahi');
});

test('clicar numa magia sobe até o máximo e depois tira', () => {
  const e = criarEstado();
  for (const id of ['fogo', 'tornado']) {
    for (let n = 1; n <= nivelMaximo(id); n++) assert.equal(girarMagia(e, id), n);
    assert.equal(girarMagia(e, id), 0);
    assert.equal(e.poderes[id], undefined);
  }
  for (const id of ['fogo', 'gelo', 'raio', 'tornado', 'luz']) girarMagia(e, id);
  assert.equal(Object.keys(e.poderes).length, MAGIAS_NO_TREINO);
  assert.equal(girarMagia(e, 'agua'), null);
  assert.equal(girarMagia(e, 'fogo'), 2, 'quem já está continua subindo');
  assert.deepEqual(e.fusoesFeitas, ['tornado']);
});

test('traços, emblemas e relíquias entram e saem; a quinta relíquia não cabe', () => {
  const e = criarEstado();
  assert.equal(alternar(e, 'tracos', 'teimosia'), true);
  assert.deepEqual(e.tracos.teimosia, { vezes: 0, espera: 0 });
  assert.equal(alternar(e, 'tracos', 'teimosia'), false);
  const r = Object.keys(RELIQUIAS);
  for (const id of r.slice(0, 4)) assert.equal(alternar(e, 'reliquias', id), true);
  assert.equal(alternar(e, 'reliquias', r[4]), null);
  for (let n = 1; n <= 5; n++) assert.equal(girarAmuleto(e, 'anel'), n);
  assert.equal(girarAmuleto(e, 'anel'), 0);
});

test('a sala volta como estava e, na primeira vez, traz uma magia', () => {
  const novo = criarEstado('nagi');
  montarTreino(novo);
  assert.deepEqual(novo.poderes, { vento: 1 });
  const e = criarEstado();
  const fusao = Object.keys(FUSOES)[0];
  montarTreino(e, { nivel: 24, poderes: { [fusao]: 2 }, tracos: ['refaz'], emblemas: ['raiz'], reliquias: ['colar'], amuletos: { anel: 3 } });
  assert.equal(e.nivel, 24);
  assert.deepEqual([e.poderes, e.fusoesFeitas, Object.keys(e.tracos), Object.keys(e.emblemas), Object.keys(e.reliquias), e.amuletos], [{ [fusao]: 2 }, [fusao], ['refaz'], ['raiz'], ['colar'], { anel: 3 }]);
  const vazio = criarEstado();
  montarTreino(vazio, { poderes: {} });
  assert.deepEqual(vazio.poderes, {}, 'dá para testar só o golpe');
});

test('duas magias no máximo deixam a fusão pronta, e a perseguida vem primeiro', () => {
  const e = criarEstado();
  e.poderes = { fogo: 5, vento: 4 };
  assert.deepEqual(fusoesProntas(e), []);
  e.poderes = { fogo: 5, vento: 5, gelo: 5 };
  const prontas = fusoesProntas(e);
  assert.equal(prontas.length, 3);
  e.alvo = prontas[2];
  assert.equal(fusoesProntas(e)[0], prontas[2]);
});

// ---------- As cenas dos andares das Geleiras ----------

/** A sala parada num andar, com uma torre de mentira que só anota as cenas pedidas. */
function sala(andar, { chefes = 0, semLugar = false } = {}) {
  const vieram = [];
  const momentos = { pendente: null, agir(m) { vieram.push(m); this.pendente = semLugar ? m : null; } };
  const mundo = { andar, chefes: Array(chefes).fill({}), vencido: false, caiu: null };
  return Object.assign(Object.create(ModoTreino.prototype), { vieram, vezDaCena: 0, cena: { mundo, momentos, chao: { tipo: andar.gelo } } });
}

test('cada clique chama a próxima cena do andar, pelo nome, e no fim volta à primeira', () => {
  for (const andar of [...GELEIRAS, ...GELEIRAS_ALTAS, ...FORJA]) {
    const s = sala(andar);
    const cenas = andar.momentos.filter((m) => m.tipo !== 'ninho' && m.tipo !== 'quietude');
    for (let volta = 0; volta < 2; volta++) cenas.forEach((m, i) => {
      assert.ok(nomeDaCena(m), `${andar.id}: ${m.tipo} sem nome`);
      assert.equal(s.cenaDaVez, nomeDaCena(m));
      assert.equal(s.proximaCena(), `${nomeDaCena(m)}: cena ${i + 1} de ${cenas.length} deste andar.`);
    });
    assert.deepEqual(s.vieram, [...cenas, ...cenas]);
  }
});

test('a sala diz quando a cena não vem: sem cenas, com o guardião em cena ou sem lugar agora', () => {
  assert.match(sala(ANDARES[0]).proximaCena(), /não tem cenas/);
  assert.equal(sala(ANDARES[0]).cenaDaVez, null);
  const comChefe = sala(GELEIRAS_ALTAS[0], { chefes: 1 });
  assert.match(comChefe.proximaCena(), /não vêm/);
  assert.equal(comChefe.vieram.length, 0);
  assert.match(sala(GELEIRAS_ALTAS[1], { semLugar: true }).proximaCena(), /tenta por mais 8 segundos/);
});

test('o cardume e a sombra pedem gelo no chão, e o começo direto vai do andar 5 ao último pronto', () => {
  const ninho = sala(GELEIRAS_ALTAS[1]);
  for (const tipo of ['cardume', 'sombra']) assert.match(ninho.momento(tipo), /não há gelo no chão/);
  const forte = sala(GELEIRAS_ALTAS[0]);
  for (const tipo of ['cardume', 'sombra']) assert.doesNotMatch(forte.momento(tipo), /não há gelo/);
  assert.equal(forte.vieram.length, 2);
  assert.deepEqual(COMECOS, [1, 5, 9]);
  assert.match(sala(ANDARES[0]).comecoDireto(3), new RegExp(`do andar 5 ao ${ANDARES.length}`));
});

test('na sala, cada toque muda de onde a subida conta, sem passar do andar em que você está', () => {
  const s = (andar, comeco = 1) => Object.assign(sala(ANDARES[andar - 1]), { irPara() {}, cena: { estado: { andar, comeco, noAndar: 0 } } });
  const volta = (andar) => { const q = s(andar); return Array.from({ length: 4 }, () => { q.comecoDireto(andar); return q.cena.estado.comeco; }); };
  assert.deepEqual([volta(3), volta(6), volta(9)], [[1, 1, 1, 1], [5, 1, 5, 1], [5, 9, 1, 5]]);
  assert.match(s(10, 5).comecoDireto(10), /andar 9.*na Forja/);
});

test('a maré e a Bigorna da sala só respondem onde há lava', () => {
  const s = (cena) => Object.assign(Object.create(ModoTreino.prototype), { cena });
  assert.match(s({}).mare(), /Não há lava/);
  assert.match(s({ mare: { ativa: false }, bigorna: { surgir() { throw new Error('não'); } } }).bigorna(), /só surge onde há lava/);
  const pedidos = [];
  const mare = { ativa: true, fase: 'baixa', forcar(f) { pedidos.push(f); } };
  for (const fase of ['baixa', 'aviso', 'sobe', 'cheia', 'desce']) { mare.fase = fase; assert.ok(s({ mare }).mare()); }
  assert.deepEqual(pedidos, ['aviso', 'desce', 'desce', 'desce', 'aviso']);
  assert.match(s({ mare, bigorna: { surgir() {} } }).bigorna(), /surgiu/);
  assert.match(s({ mare, bigorna: { surgir: () => false } }).bigorna(), /Ande um pouco/);
});

// ---------- O robô ----------

/** O robô de verdade, numa sala vazia, com o corpo obedecendo às regras do chão. */
function robo({ x = 0, y = 0, chefes = [], perigos = [], gelo = () => 'firme', chao = {}, noGelo = false } = {}) {
  const jogador = { x, y, vx: 0, vy: 0, sobra: 0, perde: 0, dir: { x: 0, y: 0 }, noGelo, levado: { x: 0, y: 0 }, disparada: { acesa: false, faiscas: 0, travada: false } };
  const cena = {
    jogador, chao: { tipo: null, em: gelo, ...chao }, atuais: { velocidade: 90 }, atributos: { vidaMax: 100 }, poderes: {}, projeteis: { ativos: [] }, horda: { vivos: [] }, energia: { ativos: [] },
    perigos: { lista: perigos }, mundo: { chefes, ativo: false }, santuarios: { lista: [] }, escadaria: { aberta: false }, estado: { tempo: 0, vida: 100, despertar: { pontos: 0, custo: 9 }, reliquias: {} }, esquivar() {}, usarEspecial() {},
  };
  const r = Object.assign(Object.create(ModoTeste.prototype), { cena, corpo: { vx: 0, vy: 0, sobra: 0, perde: 0 }, pontos: Array.from({ length: 6 }, () => ({ x: 0, y: 0 })) });
  r.correr = (segundos) => {
    let golpes = 0;
    for (let i = 0; i < segundos * 60; i++) {
      if (i % 7 === 0) r.pilotar('cuidadoso');
      (gelo(jogador.x, jogador.y) === 'gelo' ? passoNoGelo : passoNoFirme)(jogador, jogador.dir.x, jogador.dir.y, 90, 1 / 60);
      jogador.x += jogador.vx / 60;
      jogador.y += jogador.vy / 60;
      cena.estado.tempo += 1 / 60;
      for (const p of cena.perigos.lista) { p.t += 1 / 60; if (fereEm(p, p.t, jogador.x, jogador.y)) golpes++; }
    }
    return golpes;
  };
  return r;
}
const guardiao = (id, muda = {}) => ({ dados: CHEFES[id], e: { x: 0, y: 0, raio: CHEFES[id].raio, manso: 0, tipo: CHEFES[id], ...muda } });

test('o robô corre para o Olho durante o aviso e não fica na ventania', () => {
  const { aviso, rajadas, intervalo, ativo, olho, ate, dano } = CHEFES.dragao.absorvido.nevasca;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2 + 0.1;
    const perigos = Array.from({ length: rajadas }, (_, i) => ({ forma: 'anel', parado: true, x: 0, y: 0, r0: olho + 405, velocidade: 0, espessura: 800, brecha: 0, angulo: 0, aviso, ativo, dano, t: -i * intervalo }));
    const r = robo({ x: Math.cos(a) * ate, y: Math.sin(a) * ate, chefes: [guardiao('dragao', { manso: 1 })], perigos });
    assert.equal(r.correr(aviso + rajadas * intervalo), 0, `saindo de ${Math.round((a * 180) / Math.PI)} graus`);
  }
});

test('o anel que anda continua sem pesar antes de sair: só o Olho pesa durante o aviso', () => {
  const anel = (muda) => robo({ perigos: [{ forma: 'anel', x: 0, y: 0, r0: 535, velocidade: 0, espessura: 800, brecha: 0, angulo: 0, aviso: 2, ativo: 0.2, dano: 10, t: 0.5, ...muda }] });
  assert.equal(anel({}).risco(200, 5, 0.1), 0);
  assert.ok(anel({ parado: true }).risco(200, 5, 0.1) > 3);
  assert.equal(anel({ parado: true }).risco(80, 5, 0.1), 0, 'dentro do olho não venta');
});

test('o robô não foge do corpo do Rei e do Dragão enquanto eles não ferem; dos outros chefes, sempre', () => {
  for (const id of ['gigante', 'dragao']) {
    assert.ok(robo({ chefes: [guardiao(id)] }).risco(20, 0, 0) > 0, id);
    assert.equal(robo({ chefes: [guardiao(id, { manso: 1 })] }).risco(20, 0, 0), 0, id);
  }
  assert.ok(robo({ chefes: [guardiao('urso', { manso: 1 })] }).risco(20, 0, 0) > 0);
});

test('no Ninho, o robô conta com o embalo só perto das estradas e do leque', () => {
  const peca = new Proxy({}, { get: (_, k) => (k === 'visible' ? false : () => peca) });
  const estado = { tempo: 0 };
  const chao = new Chao({ estado, add: { image: () => peca, tileSprite: () => peca, graphics: () => peca }, jogador: { x: 0, y: 0 }, textures: { exists: () => true } });
  const em = (x, y) => { const r = robo({ x, y }); r.cena.chao = chao; return r.escorregadio; };
  assert.equal(em(0, 0), false);
  chao.porEstrada(0, 0, 200, 0, 40, 5);
  assert.deepEqual([em(100, 0), em(100, 90), em(100, 140), em(-300, 0)], [true, true, false, false]);
  estado.tempo = 5.1;
  assert.equal(em(100, 0), false, 'a estrada derreteu');
  chao.porLeque(0, 0, 210, 0, 1.047, 8);
  assert.equal(em(100, 0), false, 'ainda não foi soprado');
  chao.soprarFatia(0);
  assert.deepEqual([em(100, 0), em(0, 280), em(0, 320)], [true, true, false]);
});
