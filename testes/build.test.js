import test from 'node:test';
import assert from 'node:assert/strict';
import { criarEstado } from '../src/sistemas/estado.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { EMBLEMAS, NIVEIS_DE_EMBLEMA } from '../src/dados/emblemas.js';
import { emblemasDevidos, aprenderEmblema, avancarEmblemas, enraizada, emblemasNoInstante, abateNosEmblemas, golpeNosEmblemas, forcaDosEmblemas, parteDaFonte } from '../src/sistemas/emblemas.js';
import { sortearCartas, sortearEmblemas, aplicarCarta, banirCarta, podeBanir, fusoesDisponiveis, parceiros, descreverCarta } from '../src/sistemas/cartas.js';
import { BANIMENTOS } from '../src/dados/jogador.js';
import { ELEMENTOS } from '../src/dados/poderes.js';
import { FUSOES, fusaoDoPar } from '../src/dados/fusoes.js';
import { CLASSES } from '../src/poderes/index.js';
import { GuardaDePedra } from '../src/poderes/GuardaDePedra.js';
import { Jogador } from '../src/entidades/Jogador.js';
import { Horda } from '../src/entidades/Horda.js';
import { carregar, registrarPartida } from '../src/sistemas/salvamento.js';

const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);
const com = (...ids) => { const e = criarEstado(); for (const id of ids) aprenderEmblema(e, id); return e; };
const inimigo = (extra = {}) => ({ vivo: true, elite: false, preso: 0, queima: 0, lento: 0, molhado: 0, forcaMolhado: 0, tonto: 0, firmeza: 0, tipo: {}, ...extra });
const chave = (c) => `${c.tipo}:${c.id}`;

test('emblemas vêm nos níveis 5 e 25: três opções, sem repetir', () => {
  assert.deepEqual(NIVEIS_DE_EMBLEMA, [5, 25]);
  assert.equal(Object.keys(EMBLEMAS).length, 12);
  const e = criarEstado();
  e.nivel = 4;
  assert.equal(emblemasDevidos(e), 0);
  e.nivel = 26;
  assert.equal(emblemasDevidos(e), 2);
  for (let i = 0; i < 2; i++) {
    const cartas = sortearEmblemas(e);
    assert.equal(new Set(cartas.map(chave)).size, 3);
    assert.ok(cartas.every((c) => !e.emblemas[c.id]));
    aplicarCarta(e, cartas[0]);
  }
  assert.equal(emblemasDevidos(e), 0);
  for (const id of Object.keys(EMBLEMAS)) {
    const d = descreverCarta({ tipo: 'emblema', id, nivel: 0 });
    assert.ok(d.linhas[0] && d.preco, `${id} mostra o ganho e o preço`);
  }
});

test('emblemas de atributo mudam os números certos', () => {
  const base = calcularAtributos(criarEstado());
  const vidro = calcularAtributos(com('vidro'));
  perto(vidro.dano, base.dano * 1.4);
  assert.equal(vidro.vidaMax, base.vidaMax - 30);
  const muralha = calcularAtributos(com('muralha'));
  assert.equal(muralha.vidaMax, base.vidaMax + EMBLEMAS.muralha.vidaMax);
  perto(muralha.defesa, 1 - EMBLEMAS.muralha.defesa);
  perto(muralha.dano, base.dano * 0.9);
  perto(muralha.velocidade, base.velocidade * 0.9);
  const e = com('eremita');
  e.poderes = { fogo: 1 };
  perto(calcularAtributos(e).dano, base.dano * 1.54);
  e.poderes = { fogo: 1, gelo: 1, raio: 1, luz: 1 };
  perto(calcularAtributos(e).dano, base.dano);
  perto(calcularAtributos(com('alquimista')).efeitos, 1.5);
  perto(calcularAtributos(com('falcao')).forcaCritica, 2.5);
  const m = criarEstado();
  m.vida = 60;
  aplicarCarta(m, { tipo: 'emblema', id: 'muralha', nivel: 0 });
  assert.equal(m.vida, 60 + EMBLEMAS.muralha.vidaMax, 'a vida máxima nova vem cheia');
});

test('Andarilho enche correndo e zera parado; Raiz só vale parada', () => {
  const { emblemas } = com('andarilho', 'raiz');
  const agora = () => { const a = { dano: 1, area: 1 }; emblemasNoInstante(emblemas, a); return a; };
  for (let i = 0; i < 400; i++) avancarEmblemas(emblemas, 0.01, false);
  perto(agora().dano, 1.3);
  assert.equal(enraizada(emblemas), false);
  avancarEmblemas(emblemas, 0.2, true);
  perto(agora().dano, 1.3); // uma parada curta não custa nada
  avancarEmblemas(emblemas, 0.2, true);
  assert.ok(enraizada(emblemas));
  perto(agora().dano, 1.25);
  perto(agora().area, 1.25);
});

test('Ceifador cresce até 30% e perde 3% por golpe; Sanguessuga cura a cada 30', () => {
  const { emblemas } = com('ceifador', 'sanguessuga');
  let cura = 0;
  for (let i = 0; i < 2000; i++) cura += abateNosEmblemas(emblemas);
  assert.equal(emblemas.ceifador.bonus, 30);
  assert.equal(cura, 66 * 2);
  golpeNosEmblemas(emblemas);
  assert.equal(emblemas.ceifador.bonus, 27);
  assert.equal(parteDaFonte(emblemas), 0.5);
  assert.equal(parteDaFonte({}), 1);
});

test('emblemas de alvo e de fonte valem para quem devem', () => {
  const comum = inimigo();
  const chefe = inimigo({ tipo: { chefe: true } });
  const f = (id, fonte, e, critico = false) => forcaDosEmblemas(com(id).emblemas, fonte, e, critico);
  perto(f('carrasco', 'fogo', chefe), 1.4);
  perto(f('carrasco', 'fogo', comum), 0.9);
  perto(f('invocador', 'legiao', comum), 1.4);
  perto(f('invocador', 'tumular', comum), 1.4);
  perto(f('invocador', 'fogo', comum), 0.9);
  perto(f('invocador', 'cinza', comum), 1); // relíquias ficam de fora
  perto(f('alquimista', 'fogo', inimigo({ molhado: 1 })), 1.12);
  perto(f('alquimista', 'fogo', comum), 0.92);
  perto(f('falcao', 'fogo', comum, true), 1);
  perto(f('falcao', 'fogo', comum), 0.92);
  perto(f('forjador', 'fogo', comum), 0.9);
  perto(f('forjador', 'magma', comum), 1);
});

test('Forjador libera a fusão no nível 4', () => {
  const e = criarEstado();
  e.poderes = { terra: 4, agua: 4 };
  assert.deepEqual(fusoesDisponiveis(e), []);
  aprenderEmblema(e, 'forjador');
  assert.deepEqual(fusoesDisponiveis(e), ['bosque']);
});

test('banir: troca a carta, ela não volta e a conta acaba', () => {
  const e = criarEstado();
  e.poderes = { fogo: 2 };
  assert.equal(e.banimentos, BANIMENTOS);
  const cartas = [{ tipo: 'poder', id: 'gelo', nivel: 1 }, { tipo: 'amuleto', id: 'coracao', nivel: 2 }, { tipo: 'poder', id: 'fogo', nivel: 3 }];
  assert.equal(podeBanir(cartas[2], e), false, 'um poder que já é seu não pode sair');
  assert.equal(banirCarta(e, cartas, 2), false);
  assert.ok(banirCarta(e, cartas, 0));
  assert.ok(banirCarta(e, cartas, 1));
  assert.equal(cartas.length, 3);
  assert.equal(new Set(cartas.map(chave)).size, 3);
  assert.equal(e.banimentos, BANIMENTOS - 2);
  for (let i = 0; i < 400; i++) for (const c of sortearCartas(e)) assert.ok(!['poder:gelo', 'amuleto:coracao'].includes(chave(c)));
  assert.ok(!parceiros('fogo', e).includes('gelo'), 'a dica não promete um poder banido');
  e.banimentos = 0;
  assert.equal(podeBanir({ tipo: 'amuleto', id: 'ima', nivel: 1 }, e), false);
});

test('mesmo com tudo banido ainda há 3 cartas', () => {
  const e = criarEstado();
  e.poderes = { fogo: 5, gelo: 5 };
  e.banimentos = 99;
  for (let k = 0; k < 40; k++) {
    const cartas = sortearCartas(e);
    const i = cartas.findIndex((c) => podeBanir(c, e));
    if (i < 0) break;
    banirCarta(e, cartas, i);
    assert.equal(cartas.length, 3);
  }
});

test('toda fusão tem classe registrada e par único', () => {
  const pares = new Set();
  for (const [id, f] of Object.entries(FUSOES)) {
    assert.ok(CLASSES[f.classe], `${id}: ${f.classe}`);
    assert.equal(fusaoDoPar(...f.par), id);
    pares.add([...f.par].sort().join());
  }
  assert.equal(pares.size, (ELEMENTOS.length * (ELEMENTOS.length - 1)) / 2);
});

test('encharcado dura mais com o Alquimista, guarda a maior força e recomeça do zero', () => {
  const h = { cena: { atuais: { efeitos: 1.5 } } };
  const e = inimigo();
  Horda.prototype.molhar.call(h, e, 2, 0.3);
  Horda.prototype.molhar.call(h, e, 1, 0.2);
  assert.equal(e.molhado, 3);
  assert.equal(e.forcaMolhado, 0.3);
  e.molhado = 0;
  Horda.prototype.molhar.call(h, e, 1, 0.2);
  assert.equal(e.forcaMolhado, 0.2);
});

test('chefes não são suspensos, arrastados nem atordoados', () => {
  const h = { cena: { atuais: { efeitos: 1 } } };
  const chefe = inimigo({ tipo: { chefe: true }, x: 5, y: 5 });
  assert.equal(Horda.prototype.suspender.call(h, chefe), false);
  Horda.prototype.tontear.call(h, chefe, 3);
  Horda.prototype.deslocar.call(h, chefe, 10, 10);
  assert.deepEqual([chefe.x, chefe.y, chefe.tonto], [5, 5, 0]);
});

test('Guarda de Pedra segura parte do golpe e gasta uma rocha por vez', () => {
  const bloco = () => ({ inteiro: true, sprite: { setVisible() {} } });
  const g = { blocos: [bloco(), bloco()], quebras: [], nivel: { aguenta: 14 }, cena: { jogador: { x: 0, y: 0 } } };
  const levar = (d) => GuardaDePedra.prototype.amortecer.call(g, d);
  assert.equal(levar(10), 0);
  assert.equal(levar(20), 6);
  assert.equal(levar(20), 20, 'sem rochas, o golpe entra inteiro');
  assert.equal(g.quebras.length, 2);
});

test('emblemas usados ficam no Grimório, e o progresso antigo continua valendo', () => {
  const g = { v: '{"versao":1,"fusoes":{"tornado":2}}', getItem() { return this.v; }, setItem(_, x) { this.v = x; } };
  assert.deepEqual(carregar(g).emblemas, {});
  const e = com('vidro', 'raiz');
  registrarPartida(e, 'badalada', g);
  assert.deepEqual(carregar(g).emblemas, { vidro: 1, raiz: 1 });
  assert.deepEqual(carregar(g).fusoes, { tornado: 2 });
});

test('a Semente de Pedra brota mesmo quando uma rocha segura o golpe inteiro', () => {
  const golpes = [];
  const j = {
    invulneravel: 0, esquivando: 0, x: 3, y: 4,
    cena: {
      estado: criarEstado(), atributos: { defesa: 1 }, efeitos: {}, poderes: { terra: { amortecer: () => 0, aoReceberGolpe: () => {} } },
      reliquias: { aoSofrer: (x, y) => golpes.push([x, y]) },
    },
  };
  assert.equal(Jogador.prototype.ferir.call(j, 10, { nome: 'Slime' }), false);
  assert.deepEqual(golpes, [[3, 4]]);
  assert.equal(j.cena.estado.vida, 100);
  assert.ok(j.invulneravel > 0);
});
