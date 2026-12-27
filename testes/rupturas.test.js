import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { criarEstado } from '../src/sistemas/estado.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { aplicarCarta, banirCarta, dadosDoPoder, descreverCarta, podeBanir, resolverNiveis, sortearCartas } from '../src/sistemas/cartas.js';
import { emLinhas, fichaCom, fichaDeAtributos, mudancasDaCarta, quebrar } from '../src/sistemas/mudancas.js';
import { darLume, girarRuptura, herancaDaFusao, lerCrescimento, maximoDaRuptura, ofertas, romper, rupturaDe } from '../src/sistemas/rupturas.js';
import { BRILHO, LUME, REGRA, RUPTURAS } from '../src/dados/rupturas.js';
import { AMULETOS } from '../src/dados/amuletos.js';
import { PODERES } from '../src/dados/poderes.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { CAMINHOS } from '../src/dados/caminhos.js';
import { larguraDe } from '../src/arte/fonte.js';
import { Herancas } from '../src/entidades/Herancas.js';
import { Lume } from '../src/entidades/Lume.js';

globalThis.Phaser ??= { BlendModes: {}, Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { marcasDaRuptura } = await import('../src/cenas/Interface.js');

const IDS = Object.keys(RUPTURAS);
const cheios = () => Object.fromEntries(Object.keys(AMULETOS).map((id) => [id, 5]));
const cheio = (id) => dadosDoPoder(id).niveis.length;
/** Um herói no andar 5, nível 40, com estas magias no máximo, os amuletos cheios e nenhuma magia nova para achar. */
function alto(magias = ['fogo', 'gelo', 'raio', 'vento'], mais = {}) {
  const e = criarEstado();
  const { comFusao, ...resto } = mais;
  Object.assign(e, { andar: 5, nivel: 40, poderes: Object.fromEntries(magias.map((m) => [m, cheio(m)])), amuletos: cheios() }, resto);
  e.banidas = [...Object.keys(PODERES).filter((m) => !e.poderes[m]).map((m) => `poder:${m}`), ...(comFusao ? [] : Object.keys(FUSOES).map((f) => `fusao:${f}`))];
  for (const m of magias) if (PODERES[m]) e.caminhos[m] = Object.keys(CAMINHOS[m])[0]; // já escolheu: ninguém espera caminho
  return e;
}
const tipos = (cartas) => cartas.map((c) => (c.id === 'brilho' ? 'brilho' : c.tipo)).sort().join(' ');
/** Um sorteio que se repete igual. */
function dado(semente) { let s = semente; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; }
const romperEm = (e, magia, id, nivel = 1) => romper(e, { id, magia, nivel });

test('cada Ruptura tem três níveis e mais um do andar 7 em diante, textos limpos e uma cor que não é de perigo', () => {
  assert.equal(IDS.length, 8);
  for (const [id, r] of Object.entries(RUPTURAS)) {
    assert.equal(r.valores.length, REGRA.maximoNoAlto, id);
    for (const m of r.fora) assert.ok(dadosDoPoder(m), `${id}: ${m} não existe`);
    assert.notEqual(r.cor, 0xff4f9a);
    const rubro = (r.cor >> 16) > 200 && ((r.cor >> 8) & 255) < 110;
    assert.ok(!rubro, `${id} parece vermelho`);
    for (const v of r.valores) {
      assert.doesNotMatch(r.texto(v), /[—…]|\.\.\.|undefined|NaN/, id);
      assert.match(r.texto(v), /\.$/);
      assert.ok(quebrar(r.texto(v), 202).length <= 2, `${id}: o texto passa de duas linhas`);
    }
    assert.equal(new Set(r.valores.map(r.mostra)).size, 4, id);
    const sobe = r.valores.map((v) => (id === 'anteparo' ? -v : v));
    assert.deepEqual(sobe, [...sobe].sort((a, b) => a - b), `${id}: cada nível dá mais`);
  }
  assert.equal(new Set(Object.values(RUPTURAS).map((r) => r.cor)).size, 8);
});

test('o texto da carta fala o número daquele nível', () => {
  assert.equal(descreverCarta({ tipo: 'ruptura', id: 'mare', magia: 'fogo', nivel: 1 }).linhas[0], 'Alcança uma área 15% maior.');
  assert.equal(RUPTURAS.anteparo.texto(20), 'A cada 20 s, segura um golpe inteiro por você.');
  assert.equal(RUPTURAS.sede.texto(0.03), 'Os acertos dela curam 3% da sua vida, a cada 4 s.');
});

test('nada muda antes do andar 5 nem antes do nível 30', () => {
  const e = alto();
  assert.ok(ofertas(e).length);
  assert.deepEqual(ofertas({ ...e, andar: 4 }), []);
  assert.deepEqual(ofertas({ ...e, nivel: 29 }), []);
  assert.equal(tipos(sortearCartas({ ...e, andar: 4 })), 'reserva reserva reserva');
  assert.deepEqual(resolverNiveis({ ...e, andar: 4 }, 3), { pendentes: 3, aplicadas: [], brilhos: 0 });
  assert.equal(darLume(Object.assign(criarEstado(), { andar: 3 })), false);
});

/** Subidas inteiras com semente fixa. As marcas foram tiradas do jogo antes das Rupturas. */
test('nos andares 1 a 4 o sorteio é o mesmo de antes, carta por carta', () => {
  const marca = (semente, passos, andar, nivel) => {
    const r = dado(semente);
    const e = Object.assign(criarEstado(semente % 2 ? 'asahi' : 'nagi'), { andar, nivel });
    const t = [];
    for (let i = 0; i < passos; i++) {
      const c = sortearCartas(e, r);
      t.push(c.map((x) => `${x.tipo}:${x.id}:${x.nivel}`).join(','));
      if (i % 7 === 3) banirCarta(e, c, 2, r);
      if (i % 40 === 0) e.banimentos++;
      aplicarCarta(e, c[Math.floor(r() * c.length)]);
    }
    t.push(JSON.stringify([e.poderes, e.amuletos, e.extras, e.vida, e.banidas]));
    return createHash('sha1').update(t.join('|')).digest('hex').slice(0, 16);
  };
  assert.deepEqual([1, 2, 3, 4, 5, 6].map((s) => marca(s * 7919, 220, 1 + (s % 4), 20 * s)),
    ['b529e2c5aefd7abc', 'f5f2553030bf034e', 'b24463cb1a907c0e', 'c1e21605ad824d63', '9f41f9077df2018f', '244434c414f6dfc2']);
});

test('só rompe magia no máximo, fora das que não servem, e cada Ruptura uma vez por subida', () => {
  const e = alto(['fogo', 'glaciar', 'cerca'], {});
  e.poderes.gelo = 4;
  const lista = ofertas(e);
  assert.ok(!lista.some((o) => o.magia === 'gelo'));
  assert.ok(lista.some((o) => o.magia === 'glaciar') && !lista.some((o) => o.magia === 'glaciar' && o.id === 'mare'));
  assert.ok(!lista.some((o) => o.magia === 'cerca' && o.id === 'galope'));
  romperEm(e, 'fogo', 'estouro');
  assert.ok(!ofertas(e).some((o) => o.id === 'estouro' && o.magia !== 'fogo'));
  assert.deepEqual(ofertas(e).filter((o) => o.magia === 'fogo').map((o) => [o.id, o.nivel]), [['estouro', 2]], 'quem rompeu só sobe a mesma');
  romperEm(e, 'fogo', 'estouro', 3);
  assert.ok(!ofertas(e).some((o) => o.magia === 'fogo'), 'no máximo não há mais o que oferecer');
});

test('do andar 7 em diante há um quarto nível, que abaixo dele não aparece', () => {
  const e = alto(['fogo']);
  romperEm(e, 'fogo', 'estouro', 3);
  for (const [andar, maximo, passos] of [[5, 3, []], [6, 3, []], [7, 4, [4]], [12, 4, [4]]]) {
    e.andar = andar;
    assert.equal(maximoDaRuptura(e), maximo);
    assert.deepEqual(ofertas(e).map((o) => o.nivel), passos, `andar ${andar}`);
  }
  romperEm(e, 'fogo', 'estouro', 4);
  assert.deepEqual(ofertas(e), [], 'e ele é o último');
  assert.match(descreverCarta({ tipo: 'ruptura', id: 'estouro', magia: 'fogo', nivel: 4 }).selo, /nível 4/);
  const voltar = (nivel) => { const novo = Object.assign(criarEstado(), { andar: 8, poderes: { fogo: 5 } }); lerCrescimento(novo, { andar: 8, rupturas: { fogo: { id: 'sede', nivel } } }); return novo.rupturas; };
  assert.deepEqual([voltar(4), voltar(5)], [{ fogo: { id: 'sede', nivel: 4 } }, {}], 'a subida guardada o aceita, e nada além dele');
});

test('as marcas da Ruptura cabem na casa de 22, uma por nível', () => {
  for (let nivel = 1; nivel <= REGRA.maximoNoAlto; nivel++) {
    const [xs, luzes] = [[], []];
    const g = { fillStyle(cor) { this.cor = cor; return this; }, fillRect(x, _y, l) { xs.push(x, x + l); if (this.cor === 0xffffff) luzes.push(x); return this; } };
    marcasDaRuptura(g, 100, 40, 22, { id: 'mare', nivel });
    assert.equal(luzes.length, nivel);
    assert.ok(Math.min(...xs) >= 100 && Math.max(...xs) <= 122, `${nivel}: ${Math.min(...xs)} a ${Math.max(...xs)}`);
  }
});

test('equilíbrio: uma magia não passa de dois níveis à frente da mais baixa', () => {
  const e = alto(['fogo', 'gelo']);
  romperEm(e, 'fogo', 'estouro', 1);
  assert.ok(ofertas(e).some((o) => o.magia === 'fogo'));
  romperEm(e, 'fogo', 'estouro', 2);
  assert.ok(!ofertas(e).some((o) => o.magia === 'fogo'));
  romperEm(e, 'gelo', 'sede');
  assert.ok(ofertas(e).some((o) => o.magia === 'fogo'));
  // Uma magia sem nada para receber não segura as outras.
  delete e.rupturas.gelo;
  e.banidas = IDS.filter((id) => id !== 'estouro').map((id) => `ruptura:${id}`);
  assert.deepEqual(ofertas(e).map((o) => o.magia), ['fogo']);
});

test('trava: com três magias, quem passa de 40% do dano espera, e a trava cede se só ela sobra', () => {
  const e = alto(['fogo', 'gelo', 'raio']);
  e.danoPorPoder = { fogo: 60, gelo: 20, raio: 20, golpe: 900 };
  assert.ok(!ofertas(e).some((o) => o.magia === 'fogo'), 'o golpe comum não entra na conta');
  e.poderes = { fogo: 5, gelo: 2, raio: 2 };
  assert.ok(ofertas(e).length && ofertas(e).every((o) => o.magia === 'fogo'), 'só ela está aberta: recebe');
  e.poderes = { fogo: 5, gelo: 5 };
  assert.ok(ofertas(e).some((o) => o.magia === 'fogo'), 'com duas magias a trava não vale');
  // A trava vem antes do equilíbrio: a presa, no zero, não impede as outras de subir.
  e.poderes = { fogo: 5, gelo: 5, raio: 5 };
  e.danoPorPoder = { fogo: 60, gelo: 20, raio: 20 };
  romperEm(e, 'gelo', 'sede', 2); romperEm(e, 'raio', 'mare', 2);
  assert.deepEqual(ofertas(e).map((o) => o.magia).sort(), ['gelo', 'raio']);
});

test('a mão: 2 Rupturas e 1 comum; sem comum, 3; com fusão, só 1', () => {
  for (let k = 0; k < 200; k++) {
    const r = dado(k * 37 + 5);
    const e = alto();
    assert.equal(tipos(sortearCartas(e, r)), 'ruptura ruptura ruptura');
    e.amuletos.anel = 3; e.amuletos.ima = 2;
    const mao = sortearCartas(e, r);
    assert.equal(tipos(mao), 'amuleto ruptura ruptura');
    const [a, b] = mao.filter((c) => c.tipo === 'ruptura');
    assert.ok(a.id !== b.id && a.magia !== b.magia);
    const f = alto(['fogo', 'vento', 'gelo'], { comFusao: true });
    const mista = sortearCartas(f, r).map((c) => c.tipo);
    assert.equal(mista.filter((t) => t === 'fusao').length, 2);
    assert.equal(mista.filter((t) => t === 'ruptura').length, 1);
  }
});

test('a mão: com pouco para oferecer entra um Brilho só, e nunca uma reserva antiga', () => {
  const e = alto(['fogo']);
  romperEm(e, 'fogo', 'estouro');
  assert.equal(tipos(sortearCartas(e)), 'brilho ruptura');
  e.amuletos.anel = 4;
  assert.equal(tipos(sortearCartas(e)), 'amuleto brilho ruptura');
  romperEm(e, 'fogo', 'estouro', 3);
  e.amuletos.anel = 5;
  assert.equal(tipos(sortearCartas(e)), 'brilho');
  // Uma magia só, inteira: as três são dela, mas de Rupturas diferentes.
  const u = sortearCartas(alto(['fogo']));
  assert.equal(new Set(u.map((c) => c.id)).size, 3);
});

test('uma magia inteira tem oito opções e não toma o sorteio das outras', () => {
  const e = alto(['fogo', 'gelo']);
  romperEm(e, 'fogo', 'estouro');
  e.amuletos.anel = 1;
  const r = dado(99);
  const primeira = Array.from({ length: 2000 }, () => sortearCartas(e, r, 1)[0].magia);
  const parte = primeira.filter((m) => m === 'fogo').length / 2000;
  assert.ok(parte > 0.44 && parte < 0.56, String(parte));
});

test('banir: só a do nível 1, e ela some de todas as magias', () => {
  for (let k = 1; k < 120; k++) {
    const r = dado(k * 101);
    const e = alto(['fogo', 'gelo', 'raio'], { banimentos: 5 });
    e.amuletos.anel = 1;
    const mao = sortearCartas(e, r);
    const i = mao.findIndex((c) => c.tipo === 'ruptura');
    const { id } = mao[i];
    assert.ok(banirCarta(e, mao, i, r));
    assert.ok(e.banidas.includes(`ruptura:${id}`));
    assert.ok(!ofertas(e).some((o) => o.id === id));
    assert.equal(tipos(mao), 'amuleto ruptura ruptura');
    assert.equal(new Set(mao.filter((c) => c.tipo === 'ruptura').map((c) => c.id)).size, 2);
    // Banir a comum não enche a mão de Rupturas enquanto houver outra comum, e sem outra entra a terceira.
    assert.ok(banirCarta(e, mao, mao.findIndex((c) => c.tipo === 'amuleto'), r));
    assert.equal(tipos(mao), 'ruptura ruptura ruptura');
  }
  const e = alto(['fogo'], { banimentos: 5 });
  assert.equal(podeBanir({ tipo: 'ruptura', id: 'mare', magia: 'fogo', nivel: 2 }, e), false);
  assert.equal(podeBanir({ tipo: 'reserva', id: 'brilho', nivel: 0 }, e), false);
});

test('a fusão herda a Ruptura mais alta dos pais, e a outra volta ao sorteio', () => {
  const nova = () => alto(['fogo', 'vento', 'gelo'], { comFusao: true });
  const fundir = (e, id) => aplicarCarta(e, { tipo: 'fusao', id, nivel: 1 });
  const [a, b] = FUSOES.tornado.par;
  let e = nova();
  romperEm(e, a, 'sede', 1); romperEm(e, b, 'estouro', 2);
  assert.equal(herancaDaFusao(e, 'tornado').id, 'estouro');
  fundir(e, 'tornado');
  assert.deepEqual(e.rupturas, { tornado: { id: 'estouro', nivel: 2 } });
  assert.ok(ofertas(e).some((o) => o.id === 'sede' && o.magia === 'gelo'));
  assert.ok(!ofertas(e).some((o) => o.magia === 'tornado'), 'no nível 1 a fusão ainda não sobe a que herdou');
  e = nova();
  romperEm(e, a, 'sede', 2); romperEm(e, b, 'estouro', 2);
  fundir(e, 'tornado');
  assert.equal(rupturaDe(e, 'tornado').id, 'sede', 'empate: a do primeiro do par');
  e = nova();
  fundir(e, 'tornado');
  assert.deepEqual([e.rupturas, e.creditoDeRuptura], [{}, {}]);
});

test('Ruptura que não serve para a fusão vira crédito, e a próxima já vem nesse nível', () => {
  const [a] = FUSOES.glaciar.par;
  const e = alto(FUSOES.glaciar.par, { comFusao: true });
  romperEm(e, a, 'mare', 3);
  aplicarCarta(e, { tipo: 'fusao', id: 'glaciar', nivel: 1 });
  assert.deepEqual(e.rupturas, {});
  assert.deepEqual(e.creditoDeRuptura, { glaciar: 3 });
  e.poderes.glaciar = 3;
  const lista = ofertas(e).filter((o) => o.magia === 'glaciar');
  assert.ok(lista.length && lista.every((o) => o.nivel === 3 && o.id !== 'mare'));
  const carta = lista.find((o) => o.id === 'anteparo');
  assert.deepEqual(descreverCarta(carta).linhas, ['A cada 12 s, segura um golpe inteiro por você.'], 'é nova: a carta explica');
  assert.deepEqual(mudancasDaCarta(carta, e), []);
  assert.equal(podeBanir(carta, e), true, 'é nova para você, então pode sair');
  assert.equal(resolverNiveis(e, 1).pendentes, 1, 'é uma escolha: a tela abre');
  aplicarCarta(e, carta);
  assert.deepEqual([e.rupturas.glaciar, e.creditoDeRuptura], [{ id: 'anteparo', nivel: 3 }, {}]);
});

test('quem mantém os pais na fusão mantém as Rupturas com eles', () => {
  const e = alto(['fogo', 'vento'], { comFusao: true });
  e.equipamento.efeitos.avesso = { segunda: false };
  romperEm(e, 'fogo', 'sede', 2);
  aplicarCarta(e, { tipo: 'fusao', id: 'tornado', nivel: 1 });
  assert.deepEqual(e.rupturas, { fogo: { id: 'sede', nivel: 2 } });
  assert.ok(e.poderes.fogo && e.poderes.tornado);
});

test('a carta mostra antes e depois igual ao que ela faz', () => {
  const e = alto(['fogo', 'glaciar']);
  romperEm(e, 'fogo', 'estouro');
  const carta = { tipo: 'ruptura', id: 'estouro', magia: 'fogo', nivel: 2 };
  assert.deepEqual(mudancasDaCarta(carta, e), [{ nome: 'Explosão', antes: '10%', depois: '14% da vida de quem caiu' }]);
  assert.deepEqual(descreverCarta(carta).linhas, []);
  for (const [id, r] of Object.entries(RUPTURAS)) for (const nivel of [2, 3]) {
    romperEm(e, 'fogo', id, nivel - 1);
    const linhas = emLinhas(mudancasDaCarta({ tipo: 'ruptura', id, magia: 'fogo', nivel }, e), 212);
    assert.equal(linhas.length, 1, `${id} ${nivel}`);
    const f = linhas[0].at(-1);
    assert.ok(f.x + larguraDe(f.t) <= 202, `${id} ${nivel} passa da borda`);
  }
  for (const m of [...Object.keys(PODERES), ...Object.keys(FUSOES)]) assert.ok(larguraDe(descreverCarta({ tipo: 'ruptura', id: 'sede', magia: m, nivel: 3 }).selo) <= 202, m);
  assert.equal(descreverCarta({ tipo: 'ruptura', id: 'sede', magia: 'glaciar', nivel: 1 }).selo, 'Ruptura de Glaciar');
  // Brilho: a prévia da ficha é o resultado, com a cura junto.
  e.vida = 40; e.lumes = 2; e.brilhos = 7;
  const brilho = { tipo: 'reserva', id: 'brilho', nivel: 0 };
  const previa = fichaCom(brilho, e);
  assert.ok(mudancasDaCarta(brilho, e).some((m) => m.nome === 'Dano'));
  aplicarCarta(e, brilho);
  assert.deepEqual(fichaDeAtributos(e), previa);
  assert.equal(e.brilhos, 8);
});

test('Lume e Brilho são fatores próprios, e sem eles nada muda', () => {
  const e = criarEstado();
  const antes = calcularAtributos(e);
  for (const k of ['lumes', 'brilhos', 'rupturas', 'creditoDeRuptura', 'comeco']) delete e[k];
  assert.deepEqual(calcularAtributos(e), antes, 'estado antigo, sem os campos novos');
  Object.assign(e, { lumes: 2, brilhos: 10, amuletos: { anel: 5, coracao: 5 } });
  const a = calcularAtributos(e);
  assert.ok(Math.abs(a.dano - 1.4 * 1.4 * 1.2) < 1e-9);
  assert.equal(a.vidaMax, Math.round((100 + 75 + 30) * 1.3));
});

test('Lume: do 4º guardião da subida em diante, com a vida nova cheia', () => {
  const e = Object.assign(criarEstado(), { andar: 4, vida: 50 });
  assert.equal(darLume(e), true);
  assert.deepEqual([e.lumes, e.vida, calcularAtributos(e).vidaMax], [1, 65, 115]);
  assert.equal(darLume(Object.assign(criarEstado(), { andar: 4, vida: 0 })), false, 'caiu junto com o guardião');
  assert.equal(darLume(Object.assign(criarEstado(), { andar: 6, comeco: 5 })), false, 'começo direto: é só o segundo');
  assert.equal(darLume(Object.assign(criarEstado(), { andar: 8, comeco: 5 })), true);
  assert.match(LUME.faixa.texto, new RegExp(`${LUME.dano * 100}%.*${LUME.vida * 100}%`));
});

test('nível sem escolha não abre tela: nenhuma carta, uma e duas', () => {
  const e = alto(['fogo']);
  romperEm(e, 'fogo', 'estouro', 3);
  e.vida = 50;
  assert.deepEqual(resolverNiveis(e, 3), { pendentes: 0, aplicadas: [], brilhos: 3 });
  assert.equal(e.brilhos, 3);
  assert.ok(e.vida > 50);
  // Uma só, que melhora algo seu: entra sozinha, e o que sobra vira Brilho.
  romperEm(e, 'fogo', 'estouro', 2);
  const r = resolverNiveis(e, 2);
  assert.deepEqual([r.pendentes, r.aplicadas.map((c) => `${c.id} ${c.nivel}`), r.brilhos], [0, ['estouro 3'], 1]);
  // Um amuleto que falta também.
  e.amuletos.anel = 4;
  assert.deepEqual(resolverNiveis(e, 1).aplicadas.map((c) => c.id), ['anel']);
  // Duas de verdade, ou uma escolha nova: a tela abre.
  e.amuletos = { ...cheios(), anel: 3, ima: 3 };
  assert.equal(resolverNiveis(e, 1).pendentes, 1);
  const novo = alto(['fogo']);
  delete novo.amuletos.ima;
  novo.nivel = 20; // sem Ruptura ainda
  assert.equal(resolverNiveis(novo, 1).pendentes, 1, 'amuleto novo é escolha');
  // Um caminho esperando vem antes.
  const c = alto(['fogo']);
  romperEm(c, 'fogo', 'estouro', 3);
  c.caminhos = {};
  assert.deepEqual(resolverNiveis(c, 2), { pendentes: 2, aplicadas: [], brilhos: 0 });
});

test('uma subida longa rompe as quatro magias por inteiro e nunca abre tela vazia', () => {
  for (let k = 0; k < 60; k++) {
    const r = dado(k * 77 + 3);
    const e = alto();
    let telas = 0;
    for (let i = 0; i < 40; i++) {
      const { pendentes } = resolverNiveis(e, 1);
      if (!pendentes) continue;
      telas++;
      const mao = sortearCartas(e, r);
      assert.ok(mao.length >= 2 && mao.some((c) => c.tipo === 'ruptura'));
      aplicarCarta(e, mao[Math.floor(r() * mao.length)]);
      assert.equal(new Set(Object.values(e.rupturas).map((x) => x.id)).size, Object.keys(e.rupturas).length);
    }
    assert.ok(Object.values(e.rupturas).filter((x) => x.nivel === 3).length === 4, JSON.stringify(e.rupturas));
    assert.ok(telas <= 24 && e.brilhos >= 16);
  }
});

test('subida guardada: lê o que vale, limpa o que não vale e paga os Lumes que faltavam', () => {
  const ler = (antigo, escada) => { const e = Object.assign(criarEstado(), { poderes: { fogo: 5, gelo: 5, glaciar: 2 } }, antigo); lerCrescimento(e, antigo, escada); return e; };
  let e = ler({ andar: 6, lumes: 2, brilhos: 9, comeco: 1, rupturas: { fogo: { id: 'sede', nivel: 3 } }, creditoDeRuptura: { glaciar: 2 } });
  assert.deepEqual([e.lumes, e.brilhos, e.rupturas, e.creditoDeRuptura], [2, 9, { fogo: { id: 'sede', nivel: 3 } }, { glaciar: 2 }]);
  e = ler({ andar: 6, lumes: -1, brilhos: 1.5, comeco: 9, rupturas: { fogo: { id: 'sede', nivel: 1 }, gelo: { id: 'sede', nivel: 2 }, glaciar: { id: 'nada', nivel: 1 }, raio: { id: 'mare', nivel: 1 } }, creditoDeRuptura: { fogo: 1, glaciar: 7 } });
  assert.deepEqual([e.lumes, e.brilhos, e.comeco, e.rupturas, e.creditoDeRuptura], [0, 0, 1, { fogo: { id: 'sede', nivel: 1 } }, {}]);
  for (const ruim of [null, 7, 'x', [], [null]]) assert.deepEqual(ler({ andar: 5, lumes: 1, rupturas: ruim, creditoDeRuptura: ruim }).rupturas, {});
  assert.deepEqual([[1, false], [4, false], [4, true], [5, false], [5, true], [9, false], [40, true]].map(([andar, escada]) => ler({ andar }, escada).lumes), [0, 0, 1, 1, 2, 5, 6]);
});

test('sala de testes: cada clique sobe e, no fim, tira', () => {
  const e = Object.assign(criarEstado(), { poderes: { cerca: 1, fogo: 1 } });
  assert.deepEqual([1, 2, 3, 4, 5].map(() => girarRuptura(e, 'galope')), [{ magia: 'fogo', nivel: 1 }, { magia: 'fogo', nivel: 2 }, { magia: 'fogo', nivel: 3 }, { magia: 'fogo', nivel: 0 }, { magia: 'fogo', nivel: 1 }]);
  assert.equal(girarRuptura(e, 'sede').magia, 'cerca');
  assert.equal(girarRuptura(e, 'mare'), null, 'todas já romperam');
  delete e.poderes.fogo;
  e.poderes.gelo = 1;
  assert.deepEqual(girarRuptura(e, 'galope'), { magia: 'gelo', nivel: 1 }, 'a magia que saiu não segura a Ruptura');
});

/** Uma luta de mentira, na mesma ordem do jogo: força, ferida, avisos. */
function luta(rupturas, inimigos = [[30, 0]], poderes = { fogo: 5, gelo: 5 }) {
  const nada = () => {};
  const e = Object.assign(criarEstado(), { poderes, rupturas });
  const vivos = inimigos.map(([x, y, mais = {}]) => ({ x, y, raio: 6, vida: 1e4, vidaMax: 1e4, vivo: true, acumulado: 0, elite: false, tipo: {}, ...mais }));
  const c = {
    estado: e, atuais: { dano: 1, area: 1, recarga: 1 }, atributos: { vidaMax: 200 }, jogador: { x: 0, y: 0 }, ferida: 0, feridas: [], curas: [], aneis: 0,
    curarPontos: (p) => c.curas.push(p),
    efeitos: new Proxy({}, { get: (_, k) => (k === 'anim' ? () => { c.aneis++; } : nada) }),
    horda: { noCirculo: (x, y, r, fn) => vivos.filter((q) => q.vivo && Math.hypot(q.x - x, q.y - y) <= r + q.raio).forEach(fn) },
    danificar(q, dano, fonte, _x, _y, _f, repetido = false) {
      const v = repetido ? dano : dano * c.herancas.forca(fonte, q) * c.herancas.trinca(fonte, q);
      c.feridas.push({ q, v, fonte });
      q.vida -= v;
      if (!c.ardendo && !repetido) c.herancas.aoFerir(q, v, fonte);
      if (q.vida <= 0 && q.vivo) { q.vivo = false; c.herancas.aoAbater(q, fonte); }
      return v;
    },
    vivos,
  };
  c.herancas = new Herancas(c);
  c.herancas.sincronizar();
  c.bater = (dano = 10, i = 0, fonte = 'fogo') => c.danificar(vivos[i], dano, fonte, 0, 0, 0);
  c.andar = (t) => { for (let i = 0; i < Math.round(t * 60); i++) { e.tempo += 1 / 60; c.herancas.avancar(1 / 60); } };
  return c;
}
const em = (id, nivel = 1) => ({ fogo: { id, nivel } });

test('Maré Alta cresce só a área daquela magia, sem criar objeto por quadro', () => {
  const c = luta(em('mare', 2));
  const meus = c.herancas.atributos('fogo', c.atuais);
  assert.ok(Math.abs(meus.area - 1.22) < 1e-9 && meus.dano === 1);
  assert.equal(c.herancas.atributos('fogo', c.atuais), meus);
  assert.equal(c.herancas.atributos('gelo', c.atuais), c.atuais);
});

test('Arremate triplica abaixo do limite e conta o dano guardado', () => {
  const c = luta(em('arremate'), [[0, 0, { vida: 3100 }], [0, 0, { vida: 2900 }], [0, 0, { vida: 5000, acumulado: 2500 }]]);
  assert.deepEqual([0, 1, 2].map((i) => c.bater(10, i)), [10, 30, 30]);
  assert.equal(c.bater(10, 1, 'gelo'), 10, 'a outra magia não aproveita');
});

test('Insistência soma 8% por acerto, para no limite, zera em 4 s e ignora dano repetido', () => {
  const c = luta(em('insistencia'), [[0, 0], [9, 0]]);
  const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} e ${b}`);
  perto(c.bater(), 10); perto(c.bater(), 10.8);
  c.danificar(c.vivos[0], 10, 'fogo', 0, 0, 0, true);
  perto(c.bater(), 11.6);
  perto(c.bater(10, 1), 10); // cada alvo tem a sua conta
  for (let i = 0; i < 20; i++) c.bater();
  perto(c.bater(), 14);
  c.andar(3.9); perto(c.bater(), 14);
  c.andar(4.1); perto(c.bater(), 10); perto(c.bater(), 10.8);
});

test('Trinca vale para as outras magias, não para quem trincou nem para o golpe comum', () => {
  const c = luta(em('trinca', 3));
  assert.equal(c.bater(), 10);
  assert.equal(c.bater(), 10);
  assert.equal(c.bater(10, 0, 'gelo'), 13);
  assert.equal(c.bater(10, 0, 'golpe'), 10);
  c.andar(3.1);
  assert.equal(c.bater(10, 0, 'gelo'), 10);
});

test('Sede cura pela vida máxima, uma vez a cada 4 s, e nunca menos que 1', () => {
  const c = luta(em('sede'));
  for (let i = 0; i < 5; i++) c.bater();
  assert.deepEqual(c.curas, [4]);
  c.andar(4.05); c.bater();
  assert.equal(c.curas.length, 2);
  c.atributos.vidaMax = 20; c.andar(4.05); c.bater();
  assert.equal(c.curas[2], 1);
});

test('Estouro fere até 6 vizinhos com parte da vida de quem caiu, e não encadeia', () => {
  const roda = Array.from({ length: 9 }, (_, i) => [Math.cos(i) * 20, Math.sin(i) * 20, { vida: 50, vidaMax: 1000 }]);
  const c = luta(em('estouro'), [[0, 0, { vida: 5, vidaMax: 1000 }], ...roda, [200, 0]]);
  c.bater();
  assert.equal(c.feridas.length, 1, 'espera o golpe terminar');
  c.andar(0.5);
  const estouro = c.feridas.slice(1);
  assert.equal(estouro.length, 6);
  assert.ok(estouro.every((f) => f.v === 100 && f.fonte === 'fogo'));
  assert.ok(c.vivos.filter((q) => !q.vivo).length === 7, 'os seis caíram e nenhum explodiu');
  // Quem morre pela mão de outra magia não explode.
  const d = luta(em('estouro'), [[0, 0, { vida: 5 }], [5, 0]]);
  d.bater(10, 0, 'gelo'); d.andar(0.2);
  assert.equal(d.feridas.length, 1);
});

test('Galope dobra por 3 s a cada 12 s, contados do começo', () => {
  const c = luta(em('galope'));
  let dobrou = 0;
  const comecos = [];
  let antes = false;
  for (let i = 0; i < 60 * 25; i++) {
    const agora = c.herancas.dobra('fogo');
    if (agora && !antes) comecos.push(i / 60);
    antes = agora;
    if (agora) dobrou++;
    assert.equal(c.herancas.dobra('gelo'), false);
    c.andar(1 / 60);
  }
  assert.ok(Math.abs(dobrou / 60 - 7) < 0.1, String(dobrou / 60)); // 3 + 3 + 1 do terceiro
  assert.deepEqual(comecos.map(Math.round), [0, 12, 24]);
  assert.equal(c.aneis, 3);
});

test('Anteparo começa pronto, segura um golpe e volta depois do tempo dele', () => {
  const c = luta(em('anteparo', 3));
  assert.equal(c.herancas.gastarAnteparo(), true);
  assert.equal(c.herancas.gastarAnteparo(), false);
  c.andar(11.9); assert.equal(c.herancas.gastarAnteparo(), false);
  c.andar(0.2); assert.equal(c.herancas.gastarAnteparo(), true);
  assert.equal(luta({}).herancas.gastarAnteparo(), false);
});

test('subir a Ruptura não desfaz os soldados herdados, e magia comum nível 5 não lê número que não existe', () => {
  const c = luta({}, [[30, 0]], { tornado: 1, fogo: 5 });
  const { herancas, estado } = c;
  estado.caminhos = { vento: 'rajada' };
  herancas.sincronizar();
  const h = herancas.ativas.tornado;
  assert.ok(h.lista.length);
  estado.rupturas = { tornado: { id: 'sede', nivel: 1 }, fogo: { id: 'estouro', nivel: 1 } };
  herancas.sincronizar();
  assert.equal(herancas.ativas.tornado, h, 'o mesmo objeto, com os mesmos relógios e a mesma tropa');
  assert.equal(h.rup.id, 'sede');
  romper(estado, { id: 'sede', magia: 'tornado', nivel: 2 });
  herancas.sincronizar();
  assert.equal(h.valor, RUPTURAS.sede.valores[1]);
  assert.ok(herancas.ativas.fogo);
  c.bater();
  delete estado.rupturas.fogo;
  delete estado.rupturas.tornado;
  herancas.sincronizar();
  assert.equal(herancas.ativas.fogo, undefined, 'sem herança e sem Ruptura, sai');
  assert.equal(h.rup, null);
});

test('a luz do guardião chega ao herói em 0,8 s, mesmo se ele anda, e some', () => {
  const luzes = [];
  const imagem = () => { const o = { visivel: false }; for (const [k, fn] of Object.entries({ setDepth: () => {}, setVisible: (v) => { o.visivel = v; }, setFrame: (f) => { o.quadro = f; }, setScale: () => {}, setTint: () => {}, setAlpha: () => {}, setBlendMode: () => {}, setPosition: (x, y) => { o.x = x; o.y = y; } })) o[k] = (...a) => { fn(...a); return o; }; luzes.push(o); return o; };
  const cena = { add: { image: imagem }, aneis: 0, jogador: { x: 0, y: 0 }, efeitos: { anim: () => { cena.aneis++; }, luz: { explode() {} } } };
  const lume = new Lume(cena);
  assert.equal(luzes.length, 5, 'o halo e as quatro luzes');
  lume.nascer(200, -100);
  let ultima;
  for (let i = 0; i < 47; i++) { cena.jogador.x += 1; lume.avancar(1 / 60); lume.desenhar(i / 60); const v = luzes.filter((l) => l.visivel && l.quadro); if (v.length) ultima = v.at(-1); for (const l of v) assert.match(l.quadro, /^lume_[0-3]$/); }
  assert.ok(Math.hypot(ultima.x - cena.jogador.x, ultima.y - cena.jogador.y) < 40, `${ultima.x},${ultima.y}`);
  assert.equal(cena.aneis, 1);
  lume.avancar(1 / 30); lume.desenhar(1); assert.ok(luzes[0].visivel, 'o halo fica em volta de quem recebeu'); lume.avancar(1);
  assert.equal(cena.aneis, 2, 'um anel ao chegar, uma vez só');
  assert.ok(luzes.every((l) => !l.visivel));
});

test('Brilho: a carta não repete os números, que aparecem na linha de baixo', () => {
  assert.equal(BRILHO.texto, `Um pouco de dano, de vida máxima e cura ${BRILHO.cura * 100}%.`);
});
