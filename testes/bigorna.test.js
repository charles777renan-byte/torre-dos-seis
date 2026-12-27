import test from 'node:test';
import assert from 'node:assert/strict';
import { criarEstado } from '../src/sistemas/estado.js';
import { aplicarCarta, dadosDoPoder, descreverCarta, podeBanir, resolverNiveis, sortearCartas, sortearNaBigorna } from '../src/sistemas/cartas.js';
import { emLinhas, mudancasDaCarta, quebrar } from '../src/sistemas/mudancas.js';
import { girarRuptura, lerCrescimento, ofertas, ofertasDaBigorna, romper, rupturaCom, rupturaDe, rupturasDe, segundaDe } from '../src/sistemas/rupturas.js';
import { nomesDasRupturas, rupturasHerdadas, textoDaRuptura, valorDaRuptura } from '../src/sistemas/relatorio.js';
import { voltarEstado } from '../src/sistemas/subida.js';
import { BIGORNA, SEGUNDA, valoresDe } from '../src/dados/bigorna.js';
import { REGRA, RUPTURAS } from '../src/dados/rupturas.js';
import { AMULETOS } from '../src/dados/amuletos.js';
import { PODERES } from '../src/dados/poderes.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { CAMINHOS } from '../src/dados/caminhos.js';
import { larguraDe } from '../src/arte/fonte.js';
import { Herancas } from '../src/entidades/Herancas.js';
import { Bigorna } from '../src/entidades/Bigorna.js';

globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} }, Core: { Events: {} } };
Phaser.BlendModes ??= {};
Phaser.TintModes ??= { MULTIPLY: 0, FILL: 1 };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { montarTreino, quemRompeu } = await import('../src/sistemas/treino.js');
const { Pausa } = await import('../src/cenas/Pausa.js');
const { Cartas } = await import('../src/cenas/Cartas.js');
const { Grimorio } = await import('../src/cenas/Grimorio.js');
const { Interface, marcasDaRuptura } = await import('../src/cenas/Interface.js');
const { duasFileiras } = await import('../src/cenas/pecas.js');

const IDS = Object.keys(RUPTURAS);
const cheio = (id) => dadosDoPoder(id).niveis.length;
/** Um herói na Forja, com estas magias no máximo e nenhuma carta comum para achar. */
function naForja(magias = ['fogo', 'gelo', 'raio'], mais = {}) {
  const e = Object.assign(criarEstado(), { andar: 9, nivel: 60, poderes: Object.fromEntries(magias.map((m) => [m, cheio(m)])), amuletos: Object.fromEntries(Object.keys(AMULETOS).map((id) => [id, 5])) }, mais);
  e.banidas = [...Object.keys(PODERES).filter((m) => !e.poderes[m]).map((m) => `poder:${m}`), ...Object.keys(FUSOES).map((f) => `fusao:${f}`)];
  for (const m of magias) if (PODERES[m]) e.caminhos[m] = Object.keys(CAMINHOS[m])[0];
  return e;
}
const por = (e, magia, id, nivel = 1, segunda = false) => romper(e, { id, magia, nivel, segunda });
const par = (e, magia) => rupturasDe(e, magia).map((r) => `${r.id} ${r.nivel}`);

test('a segunda Ruptura mora com a primeira, e uma não mexe na outra', () => {
  const e = naForja();
  por(e, 'fogo', 'estouro', 3);
  por(e, 'fogo', 'trinca', 1, true);
  assert.deepEqual(e.rupturas.fogo, { id: 'estouro', nivel: 3, outra: { id: 'trinca', nivel: 1, segunda: true } });
  por(e, 'fogo', 'trinca', 2, true);
  por(e, 'fogo', 'estouro', 4);
  assert.deepEqual(par(e, 'fogo'), ['estouro 4', 'trinca 2']);
  assert.equal(rupturaCom(e, 'fogo', 'trinca').segunda, true);
  assert.equal(rupturaCom(e, 'fogo', 'sede'), null);
  assert.equal(nomesDasRupturas(e, 'fogo'), 'Estouro, nível 4, e Trinca, nível 2');
  assert.equal(nomesDasRupturas(e, 'gelo'), '');
  assert.equal(quemRompeu(e, 'trinca'), 'fogo');
});

test('os números da segunda têm três níveis que crescem, e a primeira fica como era', () => {
  for (const id of IDS) {
    const dela = valoresDe({ id, segunda: true });
    assert.equal(dela.length, SEGUNDA.maximo);
    assert.equal(new Set(dela.map(RUPTURAS[id].mostra)).size, SEGUNDA.maximo, `${id}: cada nível mostra outro número`);
    const sobe = dela.map((v) => (id === 'anteparo' ? -v : v));
    assert.deepEqual(sobe, [...sobe].sort((a, b) => a - b), id);
    assert.equal(valoresDe({ id }), RUPTURAS[id].valores);
    for (const v of dela) { assert.doesNotMatch(RUPTURAS[id].texto(v) + RUPTURAS[id].mostra(v), /[—…]|\.\.\.|undefined|NaN|\d{5}/); assert.ok(quebrar(RUPTURAS[id].texto(v), 202).length <= 2, id); }
  }
});

test('a Bigorna só oferece a quem já rompeu, com tipos que ninguém usou', () => {
  for (let k = 0; k < 60; k++) {
    const e = naForja(['fogo', 'gelo', 'raio', 'vento']);
    por(e, 'fogo', 'estouro', 2); por(e, 'gelo', 'sede', 1); por(e, 'raio', 'mare', 4);
    e.banidas.push('ruptura:trinca');
    const mao = sortearNaBigorna(e);
    assert.equal(mao.length, BIGORNA.opcoes);
    assert.equal(new Set(mao.map((c) => c.magia)).size, 3, 'uma de cada magia');
    assert.equal(new Set(mao.map((c) => c.id)).size, 3);
    for (const c of mao) {
      assert.ok(c.segunda && c.bigorna && c.nivel === 1 && c.magia !== 'vento', JSON.stringify(c));
      assert.ok(!['estouro', 'sede', 'mare', 'trinca'].includes(c.id) && !RUPTURAS[c.id].fora.includes(c.magia));
    }
  }
});

test('com uma magia só para romper, as opções são tipos diferentes para ela', () => {
  const e = naForja(['fogo', 'gelo']);
  por(e, 'fogo', 'estouro', 1);
  const mao = sortearNaBigorna(e);
  assert.deepEqual([...new Set(mao.map((c) => c.magia))], ['fogo']);
  assert.equal(new Set(mao.map((c) => c.id)).size, 3);
});

test('sem nada rompido ela adianta a primeira, até no começo direto', () => {
  const novo = Object.assign(criarEstado(), { andar: 9, comeco: 9, nivel: 6, poderes: { fogo: 3, gelo: 2 } });
  assert.deepEqual(ofertas(novo), [], 'as cartas comuns ainda não têm Ruptura');
  const mao = sortearNaBigorna(novo);
  assert.ok(mao.length === 3 && mao.every((c) => c.magia === 'fogo' && c.nivel === 1 && !c.segunda), 'a magia mais alta');
  aplicarCarta(novo, mao[0]);
  assert.deepEqual(par(novo, 'fogo'), [`${mao[0].id} 1`]);
  assert.equal(novo.bigornaEm, 9);
  // Com uma no máximo, é ela.
  novo.rupturas = {}; novo.poderes = { fogo: 4, gelo: 5, raio: 5 };
  assert.ok(ofertasDaBigorna(novo).every((c) => c.magia !== 'fogo'));
});

test('quem já tem duas em tudo recebe um nível a mais; com tudo no fim, nada, e aí vem o Brilho', () => {
  const e = naForja(['fogo', 'gelo']);
  por(e, 'fogo', 'estouro', 4); por(e, 'fogo', 'sede', 3, true); por(e, 'gelo', 'mare', 4); por(e, 'gelo', 'trinca', 2, true);
  assert.deepEqual(sortearNaBigorna(e).map((c) => [c.magia, c.id, c.nivel, c.segunda]), [['gelo', 'trinca', 3, true]]);
  por(e, 'gelo', 'trinca', 3, true);
  assert.deepEqual(sortearNaBigorna(e), []);
});

test('a trava do dano vale na Bigorna, e cede se só sobra quem está presa', () => {
  const e = naForja(['fogo', 'gelo', 'raio']);
  por(e, 'fogo', 'estouro'); por(e, 'gelo', 'sede');
  e.danoPorPoder = { fogo: 90, gelo: 5, raio: 5 };
  assert.ok(ofertasDaBigorna(e).every((c) => c.magia === 'gelo'));
  por(e, 'gelo', 'mare', 1, true);
  assert.ok(ofertasDaBigorna(e).every((c) => c.magia === 'fogo') && ofertasDaBigorna(e).length);
});

test('o nível da segunda sobe pelas cartas comuns, até o três', () => {
  const e = naForja(['fogo']);
  por(e, 'fogo', 'estouro', 4); por(e, 'fogo', 'mare', 1, true);
  assert.deepEqual(ofertas(e).map((c) => [c.id, c.nivel, c.segunda]), [['mare', 2, true]]);
  const carta = sortearCartas(e).find((c) => c.tipo === 'ruptura');
  assert.equal(podeBanir(carta, Object.assign(e, { banimentos: 3 })), false, 'o que já é seu não se bane');
  const [m] = mudancasDaCarta(carta, e);
  assert.deepEqual([m.antes, m.depois], valoresDe(carta).slice(0, 2).map(RUPTURAS.mare.mostra));
  assert.deepEqual(resolverNiveis(e, 1).aplicadas.map((c) => c.id), ['mare'], 'sozinha, entra sem abrir tela');
  resolverNiveis(e, 1);
  assert.deepEqual([par(e, 'fogo'), ofertas(e)], [['estouro 4', 'mare 3'], []]);
});

test('sem a segunda, as cartas comuns são as mesmas de sempre', () => {
  const e = naForja(['fogo', 'gelo', 'raio']);
  por(e, 'fogo', 'estouro', 2); por(e, 'gelo', 'sede', 1);
  assert.ok(ofertas(e).every((c) => !('segunda' in c) && !('bigorna' in c)));
  assert.deepEqual(e.rupturas, { fogo: { id: 'estouro', nivel: 2 }, gelo: { id: 'sede', nivel: 1 } });
});

test('a fusão herda a mais alta de cada, sem repetir tipo', () => {
  const [a, b] = FUSOES.tornado.par;
  const fundir = (preparar, id = 'tornado') => { const e = naForja(FUSOES[id].par); preparar(e); aplicarCarta(e, { tipo: 'fusao', id, nivel: 1 }); return e; };
  let e = fundir((x) => { por(x, a, 'estouro', 2); por(x, a, 'trinca', 3, true); por(x, b, 'mare', 4); por(x, b, 'sede', 1, true); });
  assert.deepEqual(e.rupturas, { tornado: { id: 'mare', nivel: 4, outra: { id: 'trinca', nivel: 3, segunda: true } } });
  assert.deepEqual(rupturasHerdadas(e, 'tornado').map((h) => h.frase), ['Herda a Ruptura Maré Alta, nível 4', 'E também Trinca, nível 3']);
  // Um pai só com duas: passam as duas.
  e = fundir((x) => { por(x, b, 'mare', 1); por(x, b, 'sede', 1, true); });
  assert.deepEqual(par(e, 'tornado'), ['mare 1', 'sede 1']);
  // Sem segunda em ninguém, passa uma, como sempre.
  e = fundir((x) => { por(x, a, 'estouro', 2); por(x, b, 'mare', 1); });
  assert.deepEqual(e.rupturas, { tornado: { id: 'estouro', nivel: 2 } });
  assert.equal(rupturasHerdadas(e, 'tornado').length, 1);
  // O tipo não se repete, nem num estado que não deveria existir.
  e = fundir((x) => { x.rupturas = { [a]: { id: 'mare', nivel: 3 }, [b]: { id: 'sede', nivel: 1, outra: { id: 'mare', nivel: 3, segunda: true } } }; });
  assert.deepEqual(par(e, 'tornado'), ['mare 3']);
  // A primeira não serve para a fusão: a segunda toma o lugar, com o nível mais alto.
  const [c] = FUSOES.glaciar.par;
  e = fundir((x) => { por(x, c, 'mare', 4); por(x, c, 'sede', 2, true); }, 'glaciar');
  assert.deepEqual([e.rupturas, e.creditoDeRuptura], [{ glaciar: { id: 'sede', nivel: 4 } }, {}]);
  // A segunda não serve: o nível dela fica guardado para a próxima Bigorna.
  e = fundir((x) => { por(x, c, 'sede', 4); por(x, c, 'mare', 3, true); }, 'glaciar');
  assert.deepEqual([e.rupturas, e.creditoDeRuptura], [{ glaciar: { id: 'sede', nivel: 4 } }, { glaciar: 3 }]);
  assert.equal(rupturasHerdadas(e, 'glaciar')[1].frase, 'A segunda Ruptura dela já virá no nível 3');
  por(e, 'glaciar', 'sede', 4);
  assert.deepEqual(e.creditoDeRuptura, { glaciar: 3 }, 'subir a primeira não gasta o que a segunda guardou');
  const [forja] = sortearNaBigorna(e);
  assert.deepEqual([forja.magia, forja.nivel, forja.segunda], ['glaciar', 3, true]);
  aplicarCarta(e, forja);
  assert.deepEqual([segundaDe(e, 'glaciar').nivel, e.creditoDeRuptura], [3, {}]);
});

test('a subida guardada volta com as duas e sabe em que andar a Bigorna já foi usada', () => {
  const e = naForja(['fogo', 'gelo']);
  por(e, 'fogo', 'estouro', 4); por(e, 'fogo', 'trinca', 2, true);
  e.bigornaEm = 9;
  const volta = voltarEstado({ estado: JSON.parse(JSON.stringify({ ...e, equipamento: undefined })), pecas: [], escadaria: { escolha: null } });
  assert.deepEqual([par(volta, 'fogo'), volta.bigornaEm, segundaDe(volta, 'fogo').segunda], [['estouro 4', 'trinca 2'], 9, true]);
  // O que está ruim sai sozinho, e uma subida antiga não tem nada disto.
  const ler = (rupturas, mais = {}) => { const x = Object.assign(naForja(['fogo', 'gelo']), { rupturas }, mais); lerCrescimento(x, { ...x }); return x; };
  for (const outra of [{ id: 'nada', nivel: 1 }, { id: 'sede', nivel: 4 }, { id: 'estouro', nivel: 1 }, { id: 'mare', nivel: 1 }, 7, [], null]) assert.deepEqual(par(ler({ fogo: { id: 'estouro', nivel: 1, outra }, gelo: { id: 'mare', nivel: 1 } }), 'fogo'), ['estouro 1'], JSON.stringify(outra));
  assert.deepEqual([undefined, -1, 10, 'x', 9].map((bigornaEm) => ler({}, { bigornaEm }).bigornaEm), [0, 0, 0, 0, 9]);
});

test('sala de testes: a segunda sobe e sai sem levar a primeira, e volta na foto', () => {
  const e = Object.assign(criarEstado(), { andar: 9, poderes: { fogo: 5 } });
  por(e, 'fogo', 'estouro', 2); por(e, 'fogo', 'sede', 2, true);
  assert.deepEqual(girarRuptura(e, 'sede'), { magia: 'fogo', nivel: 3 });
  const outro = criarEstado();
  montarTreino(outro, { poderes: e.poderes, rupturas: structuredClone(e.rupturas) });
  assert.deepEqual(par(outro, 'fogo'), ['estouro 2', 'sede 3']);
  assert.deepEqual(girarRuptura(e, 'sede'), { magia: 'fogo', nivel: 0 });
  assert.deepEqual(e.rupturas, { fogo: { id: 'estouro', nivel: 2 } });
  por(e, 'fogo', 'sede', 1, true); por(e, 'fogo', 'estouro', 4);
  girarRuptura(e, 'estouro');
  assert.deepEqual(e.rupturas, { fogo: { id: 'sede', nivel: 1 } }, 'sai a primeira: a segunda toma o lugar');
});

// ---------- Na luta ----------

function luta(rupturas) {
  const estado = Object.assign(criarEstado(), { poderes: { fogo: 5, gelo: 5 }, rupturas });
  const c = { estado, atuais: { area: 1, recarga: 1 }, atributos: { vidaMax: 200 }, jogador: { x: 0, y: 0 }, ferida: 0, curas: [], curarPontos: (p) => c.curas.push(p), efeitos: new Proxy({}, { get: () => () => {} }), horda: { noCirculo() {} } };
  c.herancas = new Herancas(c);
  c.herancas.sincronizar();
  return c;
}
const alvo = (vida = 1000) => ({ x: 0, y: 0, vida, vidaMax: 1000, acumulado: 0, elite: false, tipo: {} });
const duas = (a, b, na = 1, nb = 1) => ({ fogo: { id: a, nivel: na, outra: { id: b, nivel: nb, segunda: true } } });
const dela = (id, nivel = 1) => valoresDe({ id, segunda: true })[nivel - 1];

test('as duas valem juntas na luta, cada uma com o seu número', () => {
  let c = luta(duas('arremate', 'insistencia', 2, 3));
  let e = alvo(100);
  assert.equal(c.herancas.forca('fogo', e), 3);
  c.herancas.aoFerir(e, 1, 'fogo');
  assert.ok(Math.abs(c.herancas.forca('fogo', e) - 3 * 1.08) < 1e-9);
  for (let i = 0; i < 40; i++) c.herancas.aoFerir(e, 1, 'fogo');
  assert.ok(Math.abs(c.herancas.forca('fogo', e) - 3 * (1 + dela('insistencia', 3))) < 1e-9);
  c = luta(duas('mare', 'trinca', 2, 2));
  e = alvo();
  assert.ok(Math.abs(c.herancas.atributos('fogo', c.atuais).area - (1 + RUPTURAS.mare.valores[1])) < 1e-9);
  c.herancas.aoFerir(e, 1, 'fogo');
  assert.ok(Math.abs(c.herancas.trinca('gelo', e) - (1 + dela('trinca', 2))) < 1e-9);
  c = luta(duas('estouro', 'sede'));
  c.herancas.aoFerir(alvo(), 1, 'fogo');
  assert.ok(Math.abs(c.curas[0] - 200 * dela('sede')) < 1e-9);
  c.herancas.aoAbater(alvo(), 'fogo');
  assert.equal(c.herancas.fila[0].dano, 1000 * RUPTURAS.estouro.valores[0]);
  c = luta(duas('anteparo', 'galope'));
  assert.equal(c.herancas.gastarAnteparo(), true);
  assert.equal(c.herancas.gastarAnteparo(), false);
  assert.equal(c.herancas.dobra('fogo'), true);
});

test('ganhar a segunda no meio da luta não zera os relógios da primeira', () => {
  const c = luta({ fogo: { id: 'anteparo', nivel: 1 } });
  assert.equal(c.herancas.gastarAnteparo(), true);
  por(c.estado, 'fogo', 'mare', 1, true);
  c.herancas.sincronizar();
  assert.equal(c.herancas.gastarAnteparo(), false);
  assert.ok(c.herancas.atributos('fogo', c.atuais).area > 1);
});

// ---------- A Bigorna no andar ----------

function andar(muda = {}) {
  const imagem = () => { const o = { visivel: false }; const eu = new Proxy(o, { get: (_, k) => (k === 'visivel' ? o.visivel : k === 'then' ? undefined : (...a) => { if (k === 'setVisible') o.visivel = a[0]; return eu; }) }); return eu; };
  const c = {
    add: { graphics: imagem, image: imagem }, estado: Object.assign(naForja(['fogo', 'gelo']), { noAndar: 0 }), jogador: { x: 500, y: 300, parada: true, dir: { x: 0, y: 0 } },
    mundo: { andar: { lava: 'minas' }, chefes: [], faixas: [], avisar: (t) => c.mundo.faixas.push(t), esperar: (f) => c.mundo.faixas.push(f.titulo) }, escadaria: { aberta: false, subindo: 0 }, santuarios: { lista: [] },
    mare: { secoPerto: (x, y) => ({ x, y }) }, efeitos: { anim() {}, luz: { explode() {} } }, bigornasPendentes: 0, brilhos: 0, somarBrilho: () => c.brilhos++, recalcular() {}, ...muda,
  };
  c.b = new Bigorna(c);
  c.passar = (t) => { for (let i = 0; i < Math.round(t * 60); i++) { c.estado.noAndar += 1 / 60; c.b.avancar(1 / 60); } };
  c.encostar = () => { c.jogador.x = c.b.x; c.jogador.y = c.b.y; };
  return c;
}

test('surge aos 90 s, uma vez, só onde há lava, perto e fora do alcance dos pés', () => {
  for (let k = 0; k < 30; k++) {
    const c = andar();
    c.passar(BIGORNA.aos - 1);
    assert.equal(c.b.espera, false);
    c.passar(1.1);
    assert.equal(c.b.espera, true);
    const d = Math.hypot(c.b.x - 500, c.b.y - 300);
    assert.ok(d > BIGORNA.raio && d <= BIGORNA.longe + 1, String(d));
    assert.deepEqual(c.mundo.faixas, ['Bigorna']);
  }
  const neve = andar();
  neve.mundo.andar = {};
  neve.passar(100);
  assert.equal(neve.b.noAndar, false);
});

test('encostar um segundo abre a escolha; sair antes esvazia', () => {
  const c = andar();
  por(c.estado, 'fogo', 'sede');
  c.passar(91);
  c.encostar(); c.passar(0.6);
  assert.equal(c.bigornasPendentes, 0);
  c.jogador.x += 80; c.passar(1);
  assert.equal(c.b.feito, 0);
  c.encostar(); c.passar(1.05);
  assert.deepEqual([c.bigornasPendentes, c.b.espera, c.b.noAndar], [1, false, true]);
  c.passar(5);
  assert.equal(c.bigornasPendentes, 1, 'uma vez só');
  // Usada, ela sai quando o guardião chega, e não volta neste andar.
  c.mundo.chefes = [{}]; c.passar(0.1);
  assert.equal(c.b.noAndar, false);
  c.mundo.chefes = []; c.passar(60);
  assert.equal(c.b.noAndar, false);
  // No andar seguinte há outra.
  c.estado.andar++; c.estado.noAndar = 0; c.b.reiniciar(); c.passar(91);
  assert.equal(c.b.espera, true);
});

test('sem usar, ela dorme durante a luta e espera você depois, perto', () => {
  const c = andar();
  por(c.estado, 'fogo', 'sede');
  c.passar(91);
  c.mundo.chefes = [{}];
  c.encostar(); c.passar(3);
  assert.deepEqual([c.b.espera, c.b.noAndar, c.bigornasPendentes], [false, true, 0]);
  c.mundo.chefes = [];
  c.jogador.x += 2000;
  Object.assign(c.escadaria, { aberta: true, x: c.jogador.x + 120, y: c.jogador.y });
  c.passar(0.1);
  assert.equal(c.b.espera, true);
  assert.ok(Math.hypot(c.b.x - c.jogador.x, c.b.y - c.jogador.y) < 120 && Math.hypot(c.b.x - c.escadaria.x, c.b.y - c.escadaria.y) > 110);
  assert.ok(c.mundo.faixas.includes('A Bigorna espera'));
  c.encostar(); c.passar(1.1);
  assert.equal(c.bigornasPendentes, 1);
});

test('voltar na escadaria: a que já foi usada não volta, a que ficou volta', () => {
  for (const usou of [true, false]) {
    const c = andar({ escadaria: { aberta: true, subindo: 0, x: 620, y: 300 } });
    Object.assign(c.estado, { noAndar: 320, bigornaEm: usou ? 9 : 0 });
    c.passar(0.2);
    assert.equal(c.b.espera, !usou);
  }
});

test('sem nada para forjar, ela dá um Brilho', () => {
  const c = andar();
  c.estado.poderes = { fogo: 5 };
  por(c.estado, 'fogo', 'sede', 4); por(c.estado, 'fogo', 'mare', 3, true);
  c.passar(91); c.encostar(); c.passar(1.1);
  assert.deepEqual([c.bigornasPendentes, c.estado.brilhos, c.brilhos, c.estado.bigornaEm], [0, 1, 1, 9]);
});

test('a sala de testes a põe ao lado, quantas vezes quiser', () => {
  const c = andar();
  c.estado.bigornaEm = 9;
  c.b.surgir();
  assert.ok(c.b.espera && Math.hypot(c.b.x - 500, c.b.y - 300) <= 57);
  c.encostar(); c.passar(1.1); c.b.surgir();
  assert.equal(c.b.espera, true);
});

// ---------- Nas telas ----------

const nova = (dados) => { const o = { width: 0, height: 13, ...dados }; const eu = new Proxy(o, { get: (_, k) => (k in o ? o[k] : k === 'then' ? undefined : (...a) => { if (k === 'setText') { o.text = a[0]; o.width = larguraDe(String(a[0])); } if (k === 'fillRect') (o.rets ??= []).push(a); if (k === 'setOrigin') o.ox = a[0]; return eu; }) }); return eu; };
function tela(Cena, campos) {
  const cena = Object.create(Cena.prototype);
  cena.escritos = [];
  cena.g = nova();
  cena.add = new Proxy({}, { get: (_, tipo) => (...a) => { const o = nova({ x: a[0], y: a[1] }); if (tipo === 'bitmapText') cena.escritos.push(o); return o; } });
  return Object.assign(cena, campos);
}
const PARES = IDS.flatMap((a) => IDS.filter((b) => b !== a).map((b) => [a, b]));

test('a explicação da Pausa cabe no pé da tela com as duas', () => {
  const casos = [];
  for (const [magia, dois] of Object.entries(CAMINHOS)) for (const id of Object.keys(dois)) casos.push([magia, { [magia]: id }]);
  for (const id of Object.keys(FUSOES)) { const [a, b] = FUSOES[id].par; casos.push([id, { [a]: Object.keys(CAMINHOS[a])[0], [b]: Object.keys(CAMINHOS[b])[1] }]); }
  const longas = [];
  for (const [magia, caminhos] of casos) for (const [a, b] of PARES) {
    const estado = Object.assign(criarEstado(), { nivel: 60, poderes: { [magia]: FUSOES[magia] ? 3 : 5 }, caminhos, rupturas: { [magia]: { id: a, nivel: 4, outra: { id: b, nivel: 3, segunda: true } } } });
    const cena = tela(Pausa, { jogo: { estado }, itens: [] });
    cena.poderes();
    const { nome, sobre } = cena.itens[0];
    assert.ok(larguraDe(nome) <= 600, nome);
    if (quebrar(sobre, 598).length > 3) longas.push(`${magia} ${a} ${b}: ${sobre}`);
  }
  assert.equal(longas.length, 0, `${longas.length}: ${longas[0]}`);
});

test('as duas fileiras cabem na linha mais baixa da Pausa, sem tocar o nome da magia', () => {
  const g = nova();
  duasFileiras(g, 218, 0, [{ id: 'mare', nivel: 4 }, { id: 'sede', nivel: 3 }]);
  const [xs, ys] = [g.rets.flatMap(([x, , l]) => [x, x + l]), g.rets.flatMap(([, y, , a]) => [y, y + a])];
  assert.ok(Math.max(...ys) - Math.min(...ys) <= 14, 'com cinco magias, a linha tem 14 px');
  const nome = Math.max(...[...Object.values(PODERES), ...Object.values(FUSOES)].map((d) => larguraDe(d.nome)));
  assert.ok(Math.min(...xs) > 42 + nome && Math.max(...xs) <= 218);
});

test('na luta, a segunda desce pela borda da casa sem sair dela', () => {
  const g = nova();
  marcasDaRuptura(g, 100, 40, 22, { id: 'mare', nivel: 4, outra: { id: 'sede', nivel: 3, segunda: true } });
  const luzes = g.rets.filter(([, , l, a]) => l === 1 && a === 1);
  assert.equal(luzes.length, 7);
  assert.ok(g.rets.every(([x, y, l, a]) => x >= 98 && x + l <= 122 && y >= 38 && y + a <= 62));
});

test('a carta da Bigorna diz a magia, a que ela tem e a nova, com números, e cabe', () => {
  for (const magia of [...Object.keys(PODERES), ...Object.keys(FUSOES)]) assert.ok(larguraDe(descreverCarta({ tipo: 'ruptura', id: 'sede', magia, nivel: 1, segunda: true }).selo) <= 202, magia);
  for (const [a, b] of PARES) {
    const e = naForja(['fogo']);
    por(e, 'fogo', a, 4);
    const carta = { tipo: 'ruptura', id: b, magia: 'fogo', nivel: 1, segunda: true, bigorna: true };
    const d = descreverCarta(carta);
    const linhas = emLinhas(mudancasDaCarta(carta, e), 202);
    assert.equal(linhas.length, 1);
    assert.ok(quebrar(d.linhas.join(' '), 202).length + linhas.length <= 3, `${b}: passa do pé da carta`);
    assert.equal(linhas[0].at(-1).t.startsWith(RUPTURAS[b].mostra(dela(b))), true);
    const cena = tela(Cartas, { jogo: { estado: e } });
    cena.asDuas(carta, 276);
    assert.deepEqual(cena.escritos.map((t) => t.text), [RUPTURAS[a].nome, RUPTURAS[b].nome]);
    for (const t of cena.escritos) assert.ok(t.x - larguraDe(t.text) > 74 + larguraDe(d.nome) * 2, `${a} encosta no nome ${d.nome}`);
    assert.deepEqual(cena.asDuas({ ...carta, magia: 'gelo', segunda: undefined }, 276), [], 'quem ficaria com uma só não mostra nada');
  }
});

test('escolher na Bigorna gasta a Bigorna, e não o nível que espera', () => {
  const e = naForja(['fogo', 'gelo']);
  por(e, 'fogo', 'estouro', 1);
  const jogo = { estado: e, bigornasPendentes: 1, pactosPendentes: 0, niveisPendentes: 2, recalcular() {} };
  const cena = tela(Cartas, { jogo, inicial: false, montar() {}, seguir() {}, raios: { pintar() {} } });
  cena.distribuir();
  assert.ok(cena.bigorna && !cena.deNivel && cena.cartas.length === 3);
  assert.ok([cena.titulo, cena.nota, cena.ladoDoTitulo].every((t) => t && !/[—…]|\.\.\./.test(t)));
  assert.equal(quebrar(cena.nota, 284).length <= 2, true, cena.nota);
  cena.pronto = 0;
  cena.escolher(1);
  assert.deepEqual([jogo.bigornasPendentes, jogo.niveisPendentes, rupturasDe(e, 'fogo').length, e.bigornaEm], [0, 2, 2, 9]);
});

test('o Grimório conta a segunda, com os números dela', () => {
  const estado = Object.assign(criarEstado(), { poderes: { fogo: 5 }, rupturas: duas('trinca', 'sede', 2, 3) });
  const salvo = { fusoes: {}, caminhos: {}, tecnicas: {}, especiais: {}, colecao: { pecas: [] }, vila: { moradores: {} } };
  const cena = tela(Grimorio, { aba: 2, salvo, usos: {}, estado });
  const fichas = cena.colecao().itens.filter((q) => q.valores);
  const f = fichas.find((q) => q.id === 'sede');
  assert.deepEqual([f.nivel, f.valores.length, f.onde], [3, SEGUNDA.maximo, `Nesta subida: ${PODERES.fogo.nome}, a segunda dela`]);
  assert.ok(cena.escritos.some((t) => t.text === 'Rupturas: 2 de 8 ativas'));
  assert.equal(fichas.find((q) => q.id === 'trinca').valores.length, REGRA.maximoNoAlto);
});

test('as frases da segunda trazem o número dela', () => {
  const r = { id: 'trinca', nivel: 2, segunda: true };
  assert.equal(valorDaRuptura(r), `Dano das outras: ${RUPTURAS.trinca.mostra(dela('trinca', 2))}`);
  assert.ok(textoDaRuptura(r).includes(`${Math.round(dela('trinca', 2) * 100)}%`));
});

test('a Bigorna acordada tem seta; usada ou dormindo, não', () => {
  for (const espera of [true, false]) {
    const usadas = [];
    const seta = () => { const o = {}; const eu = new Proxy(o, { get: (_, k) => (...a) => { if (k === 'setTint') usadas.push(a[0]); return eu; } }); return eu; };
    Interface.prototype.desenharSetas.call({ lugar: { l: 640, a: 360, zonas: [] }, escala: 1, setas: Array.from({ length: 8 }, seta), jogo: { jogador: { x: 0, y: 0 }, escadaria: {}, santuarios: { lista: [] }, bigorna: { x: 900, y: 0, espera } } }, { chefes: [], ativo: false });
    assert.deepEqual(usadas, espera ? [BIGORNA.cor] : []);
  }
});
