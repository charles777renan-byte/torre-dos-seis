// Setsu na luta: o Abraço Frio, o Martelo de Geada, o Bloco Eterno e o que as três peças dela fazem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ABRACO, HEROIS } from '../src/dados/herois.js';
import { GOLPES } from '../src/dados/golpes.js';
import { ESPECIAIS } from '../src/dados/especiais.js';
import { CONJUNTOS, EFEITOS, EPICO, LENDARIO, RARO } from '../src/dados/equipamentos.js';
import * as q from '../src/sistemas/equipamentos.js';
import { carregar, escolherEspecial, escolherHeroi } from '../src/sistemas/salvamento.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { criarGolpe } from '../src/golpes/index.js';
import { criarEspecial } from '../src/especiais/index.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { PecasDeSetsu } = await import('../src/entidades/PecasDeSetsu.js');
const { Horda } = await import('../src/entidades/Horda.js');

const DADOS = GOLPES.setsu;
const BLOCO = ESPECIAIS.blocoEterno;

/** Cena de mentira: inimigos parados, com as feridas, as lentidões e as prisões anotadas. */
function cena(inimigos = [], modelos = [], raridade = LENDARIO) {
  const nada = () => c;
  const imagem = () => new Proxy({}, { get: (a, k, eu) => (k in a ? a[k] : k === 'then' ? undefined : () => eu), set: (a, k, v) => { a[k] = v; return true; } });
  let serie = 0;
  const vivos = inimigos.map(([x, y, mais]) => ({ x, y, raio: 6, vivo: true, serie: ++serie, elite: false, tonto: 0, preso: 0, lento: 0, tipo: {}, ...mais }));
  const perto = (x, y, r) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  const pecas = modelos.map((modelo, n) => ({ n, modelo, raridade, nivel: 1 }));
  const estado = criarEstado('setsu');
  Object.assign(estado, { equipamento: q.bonusDe(pecas) });
  const c = {
    estado, pecas, feridas: [], poses: [], devolvidas: 0, morrendo: -1, atuais: { dano: 1, area: 1, recarga: 1, efeitos: 1, velocidade: 81 },
    add: { image: imagem }, quadro: (nome) => nome, mundo: { avisar: nada, mensagem: null },
    efeitos: new Proxy({}, { get: (_, k) => (['luz', 'pedacos'].includes(k) ? { explode: nada } : nada) }),
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, rumo: { x: 1, y: 0 }, olhar: 1, invulneravel: 0, get parada() { return !this.dir.x && !this.dir.y; }, mirar(l) { this.olhar = l; }, posar(p) { c.poses.push(p); }, conjurar() {}, devolverEsquiva() { c.devolvidas++; } },
    horda: {
      vivos, maisProximos: (x, y, r, n) => perto(x, y, r).slice(0, n), noCirculo: (x, y, r, fn) => perto(x, y, r + 6).forEach(fn), maisDenso: (x, y, r) => perto(x, y, r)[0] ?? null,
      naFaixa: (x1, y1, x2, _y2, l, fn) => vivos.filter((e) => e.x >= Math.min(x1, x2) - 6 && e.x <= Math.max(x1, x2) + 6 && Math.abs(e.y - y1) <= l / 2 + e.raio).forEach(fn),
      tontear: (e, t) => { if (!e.tipo.chefe) e.tonto = Math.max(e.tonto, t); }, congelar: (e, t) => { e.gelo = true; c.horda.prender(e, t); }, prender: (e, t) => { if (!e.tipo.chefe) e.preso = Math.max(e.preso, t); }, deslocar: (e, dx, dy) => { e.x += dx; e.y += dy; },
    },
    danificar: (e, dano, fonte) => c.feridas.push({ e, dano, fonte }),
  };
  c.dons = { get efeitos() { return c.estado.equipamento.efeitos; }, dano: (id) => EFEITOS[id].dano * c.dons.efeitos[id].forca };
  c.pecasDela = new PecasDeSetsu(c, c.dons);
  c.dons.doHeroi = c.pecasDela;
  c.golpe = criarGolpe(c);
  c.especial = criarEspecial(c, 'blocoEterno');
  c.correr = (t, { golpe = true } = {}) => {
    for (let i = 0; i < Math.round(t * 60); i++) {
      c.especial.avancar(1 / 60);
      if (golpe) c.golpe.avancar(1 / 60, c.atuais);
      c.pecasDela.avancar(1 / 60);
      c.pecasDela.desenhar(i / 60);
      c.especial.desenhar(i / 60);
    }
  };
  c.de = (fonte) => c.feridas.filter((f) => f.fonte === fonte);
  return c;
}
/** Uma batida só, já no chão. */
const martelar = (c, angulo = 0) => { c.golpe.angulo = angulo; c.golpe.cair(c.golpe.n, c.atuais); };

// ---------- Dom ----------

test('Abraço Frio: só com Setsu, as Luvas alongam, e chefe não fica lento', () => {
  const abraco = (heroi) => Object.getOwnPropertyDescriptor(Horda.prototype, 'abraco').get.call({ cena: { estado: { heroi } } });
  assert.equal(abraco('setsu'), ABRACO.lento);
  assert.deepEqual([abraco('asahi'), abraco('nagi')], [0, 0]);
  assert.ok(HEROIS.setsu.dom.texto.includes(`${String(ABRACO.lento).replace('.', ',')} s`), 'o texto diz o tempo certo');
  const comLuvas = q.bonusDe([{ modelo: 'bolaDeNeve', raridade: 0, nivel: 1 }]);
  const tontear = (e, equipamento) => { Horda.prototype.tontear.call({ cena: { atuais: { efeitos: 1 }, estado: { equipamento } } }, e, 1.5); return e.tonto; };
  assert.equal(tontear({ tonto: 0, tipo: {} }, q.bonusDe([])), 1.5);
  assert.ok(Math.abs(tontear({ tonto: 0, tipo: {} }, comLuvas) - 2.1) < 1e-9);
  assert.equal(tontear({ tonto: 0, tipo: { chefe: true } }, comLuvas), 0);
});

// ---------- Golpe ----------

test('Martelo: cai pouco depois do gesto, e dói 40% a mais em quem está lento, preso ou é chefe esfriado', () => {
  const c = cena([[30, 0], [34, 6, { tonto: 1 }], [26, -6, { preso: 1 }], [30, 12, { lento: 1, tipo: { chefe: true } }], [-60, 0]]);
  c.correr(0.65);
  assert.equal(c.feridas.length, 0, 'o martelo ainda está no ar');
  assert.ok(c.poses.includes('baque'));
  c.correr(DADOS.demora);
  const porX = Object.fromEntries(c.feridas.map((f) => [`${f.e.x},${f.e.y}`, f.dano]));
  assert.deepEqual(Object.keys(porX).length, 4, 'e quem está atrás fica de fora');
  const base = DADOS.niveis[0].dano;
  assert.equal(porX['30,0'], base);
  for (const k of ['34,6', '26,-6', '30,12']) assert.ok(Math.abs(porX[k] - base * 1.4) < 1e-9, k);
});

test('Martelo: as pontas brotam no quarto grau, a segunda martelada vem no quinto, e o Cajado põe mais uma', () => {
  const c = cena([[30, 0], [120, 0]]);
  martelar(c);
  c.correr(0.5, { golpe: true });
  assert.ok(!c.feridas.some((f) => f.e.x === 120));
  const quarto = cena([[120, 0]]);
  quarto.estado.nivel = 16;
  quarto.golpe.evoluir();
  martelar(quarto);
  quarto.correr(0.5);
  assert.ok(quarto.feridas.length >= 1, 'a fila alcança quem está adiante');
  assert.equal(quarto.golpe.quantas, 1);
  const quinto = cena([], ['quebraGelo'], 0);
  quinto.estado.nivel = 24;
  quinto.golpe.evoluir();
  assert.equal(quinto.golpe.quantas, 3);
  assert.equal(DADOS.niveis[4].marteladas, 2);
});

test('Martelo: vale qualquer lentidão, também a do Recinto e a da Distância Infinita', () => {
  const dano = (muda) => { const c = cena([[30, 0]]); muda(c); martelar(c); return c.feridas[0].dano; };
  const base = DADOS.niveis[0].dano;
  assert.equal(dano(() => {}), base);
  assert.ok(Math.abs(dano((c) => { c.especial = { ritmoDe: () => 0.5 }; }) - base * 1.4) < 1e-9);
  assert.ok(Math.abs(dano((c) => { c.poderes = { distancia: { ritmoEm: () => 0.87 } }; }) - base * 1.4) < 1e-9);
});

test('Martelo: fugindo da horda, ela se vira para quem vai levar, e o gelo nasce desse lado', () => {
  const c = cena([[-30, 0]]);
  c.jogador.dir.x = 1;
  c.correr(0.9);
  assert.equal(c.jogador.olhar, -1);
  assert.equal(c.feridas.length, 1);
  const cima = cena([[0, -34]]);
  cima.correr(0.9);
  assert.equal(cima.feridas.length, 1, 'bem acima, ainda alcança');
});

test('a primeira vez que se escolhe um herói já traz a habilidade só dele; depois vale a sua escolha', () => {
  const m = new Map(); const g = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  g.setItem('acorde.progresso', JSON.stringify({ ...carregar(g), herois: { setsu: 1 } }));
  escolherHeroi('setsu', g);
  assert.equal(carregar(g).especial, 'blocoEterno');
  escolherEspecial('badalada', g);
  escolherHeroi('asahi', g);
  escolherHeroi('setsu', g);
  assert.equal(carregar(g).especial, 'badalada');
});

// ---------- Habilidade ----------

test('Bloco Eterno: desliza com as setas, atropela sem se ferir e estoura no fim, com o golpe parado', () => {
  const c = cena([[90, 0], [92, 5], [4000, 0]]);
  c.jogador.dir.x = 1;
  assert.ok(c.especial.usar());
  assert.ok(c.especial.dentro && c.especial.correndo && c.especial.volta > 0);
  c.correr(0.6);
  assert.ok(c.jogador.x > 60 && c.jogador.invulneravel > 0);
  assert.equal(c.de('golpe_setsu').length, 0, 'sem martelo dentro do gelo');
  assert.equal(c.de('blocoEterno').length, 2, 'cada um só uma vez a cada passagem');
  assert.equal(c.especial.juntos, 2);
  // Solta as teclas: o bloco continua, cada vez mais devagar.
  c.jogador.dir.x = 0;
  const antes = c.especial.vx;
  c.correr(0.5);
  assert.ok(c.especial.vx < antes && c.especial.vx > antes * 0.5);
  c.correr(BLOCO.duracao);
  assert.ok(!c.especial.dentro);
  assert.equal(c.especial.volta, 0);
});

test('Bloco Eterno: Espaço de novo estoura na hora, mais forte com quem foi atropelado, e um toque só não abre e fecha', () => {
  const estouro = (n) => {
    const c = cena([[40, 0], ...Array.from({ length: n }, (_, i) => [2, i * 0.1])]);
    c.especial.usar();
    assert.equal(c.especial.usar(), false, 'ainda é o mesmo toque');
    c.correr(0.4);
    c.feridas.length = 0;
    assert.ok(c.especial.usar());
    assert.ok(!c.especial.dentro);
    const f = c.feridas.find((x) => x.e.x === 40);
    assert.ok(f.e.preso > 0, 'quem sobrevive fica preso');
    return f.dano;
  };
  const so = estouro(0);
  assert.equal(so, BLOCO.estouro);
  assert.ok(Math.abs(estouro(10) / so - 1.35) < 1e-9);
  assert.ok(Math.abs(estouro(40) / so - 1.7) < 1e-9, 'conta até 20');
});

test('Bloco Eterno: trocar de andar no meio dele não deixa ninguém preso no gelo', () => {
  const c = cena();
  c.especial.usar();
  c.especial.aoTrocarDeAndar();
  assert.ok(!c.especial.dentro);
  c.correr(0.1);
});

// ---------- Peças ----------

test('Fenda Branca: 30 acertos em lentos abrem na martelada seguinte; no Lendário as pontas ficam e estouram com o martelo', () => {
  const lentos = Array.from({ length: 10 }, (_, i) => [28 + (i % 5), i, { tonto: 99 }]);
  const c = cena([...lentos, [150, 0]], ['quebraGelo']);
  for (let i = 0; i < 3; i++) martelar(c);
  assert.equal(c.pecasDela.acertos, 30);
  assert.equal(c.pecasDela.brotos.length, 0);
  martelar(c);
  assert.equal(c.pecasDela.brotos.length, EFEITOS.quebraGelo.pontas);
  assert.equal(c.pecasDela.acertos, 10, 'o que esta martelada pegou já vale para a próxima');
  c.correr(0.4, { golpe: false });
  assert.ok(c.de('peca_quebraGelo').some((f) => f.e.x === 150), 'a fila vai longe');
  assert.equal(c.pecasDela.dePe.length, EFEITOS.quebraGelo.pontas);
  c.feridas.length = 0;
  martelar(c);
  assert.ok(c.de('peca_quebraGelo').length > 0 && c.pecasDela.dePe.length < EFEITOS.quebraGelo.pontas);
  c.correr(EFEITOS.quebraGelo.dura + 0.1, { golpe: false });
  assert.equal(c.pecasDela.dePe.length, 0, 'as outras somem sozinhas');
  const soltos = cena(lentos.map(([x, y]) => [x, y]), ['quebraGelo']);
  for (let i = 0; i < 9; i++) { soltos.horda.vivos.forEach((e) => { e.tonto = 0; }); martelar(soltos); }
  assert.equal(soltos.pecasDela.acertos, 0, 'em quem não está lento não conta');
  const comum = cena(lentos, ['quebraGelo'], RARO);
  for (let i = 0; i < 9; i++) martelar(comum);
  assert.equal(comum.pecasDela.acertos, 0, 'antes do Épico só mudam os números');
});

test('Costas Largas: elite ergue por 5 s a cada 12, o Despertar sempre, e no Lendário o gigante cai para a frente', () => {
  const c = cena([[60, 0]], ['giganteBranco'], EPICO);
  c.pecasDela.aoAbater({ elite: false });
  assert.equal(c.pecasDela.transformada, false);
  c.pecasDela.aoAbater({ elite: true });
  c.correr(4.8, { golpe: false });
  const socos = c.de('peca_giganteBranco').length;
  assert.ok(socos >= 5 && socos <= 7, `${socos} socos`);
  c.correr(1.5, { golpe: false });
  assert.equal(c.pecasDela.transformada, false);
  assert.equal(c.horda.vivos[0].preso, 0, 'no Épico ele só vai embora');
  c.pecasDela.aoAbater({ elite: true });
  assert.equal(c.pecasDela.transformada, false, 'ainda na espera');
  for (const lado of [1, -1]) {
    const d = cena([[lado * 150, 0], [-lado * 60, 0]], ['giganteBranco']);
    d.jogador.olhar = lado;
    d.estado.despertar.ativo = 10;
    d.pecasDela.aoDespertar();
    d.correr(0.2, { golpe: false });
    d.feridas.length = 0;
    d.estado.despertar.ativo = 0;
    d.pecasDela.aoAdormecer();
    d.correr(1, { golpe: false });
    const caidos = d.feridas.filter((f) => f.dano >= EFEITOS.giganteBranco.danoDaQueda);
    assert.deepEqual(caidos.map((f) => f.e.x), [lado * 150], `para o lado ${lado}`);
    assert.ok(d.horda.vivos[0].preso > 0);
  }
});

test('Bola de Neve: cresce com quem pega, estoura no fim ou em alguém grande, e com 8 dentro devolve a esquiva', () => {
  const c = cena(Array.from({ length: 9 }, (_, i) => [50 + i * 14, 0]), ['bolaDeNeve']);
  c.pecasDela.aoEsquivar(0, 0);
  const [b] = c.pecasDela.bolas;
  const antes = c.pecasDela.tamanhoDaBola(b);
  c.correr(0.6, { golpe: false });
  assert.ok(c.pecasDela.tamanhoDaBola(b) > antes);
  c.correr(1, { golpe: false });
  assert.equal(c.pecasDela.bolas.length, 0);
  assert.equal(c.devolvidas, 1);
  assert.ok(Math.max(...c.de('peca_bolaDeNeve').map((f) => f.dano)) > EFEITOS.bolaDeNeve.dano * 1.5);
  c.horda.vivos.forEach((e, i) => { e.x = 50 + i * 14; });
  c.pecasDela.aoEsquivar(0, 0);
  c.correr(1.6, { golpe: false });
  assert.equal(c.devolvidas, 1, 'volta só depois de 6 s');
  const chefe = cena([[70, 0, { tipo: { chefe: true } }]], ['bolaDeNeve']);
  chefe.pecasDela.aoEsquivar(0, 0);
  chefe.correr(0.4, { golpe: false });
  assert.equal(chefe.pecasDela.bolas.length, 0, 'estoura ali mesmo');
  assert.equal(chefe.horda.vivos[0].x, 70, 'sem empurrar o chefe');
});

test('Peças: com o tempo parado a bola não arrasta ninguém, e nada do andar de antes segue para o novo', () => {
  const c = cena([[60, 0]], ['bolaDeNeve', 'quebraGelo', 'giganteBranco']);
  c.especial = { ...c.especial, mundoParado: true, avancar() {}, desenhar() {} };
  c.pecasDela.aoEsquivar(0, 0);
  c.correr(0.4, { golpe: false });
  assert.equal(c.horda.vivos[0].x, 60);
  const p = c.pecasDela;
  p.acertos = 30;
  c.especial = null;
  martelar(c);
  c.correr = null;
  for (let i = 0; i < 30; i++) p.avancar(1 / 60);
  p.aoEsquivar(0, 0);
  p.gigante.tomba = 0.2;
  assert.ok(p.dePe.length && p.bolas.length);
  p.aoTrocarDeAndar();
  assert.deepEqual([p.dePe.length, p.bolas.length, p.brotos.length, p.socos.length, p.gigante.tomba], [0, 0, 0, 0, 0]);
});

test('Primeira Neve: com as três, o estouro solta três blocos menores que buscam a horda; com duas, nenhum', () => {
  const soltar = (modelos) => { const c = cena([[120, 40]], modelos, RARO); c.especial.usar(); c.correr(0.4, { golpe: false }); c.feridas.length = 0; c.especial.usar(); const n = c.especial.menores.length; c.correr(2.2, { golpe: false }); return [n, c.de('blocoEterno').length, c.especial.menores.length]; };
  const [n, acertos, sobraram] = soltar(CONJUNTOS.setsu && ['quebraGelo', 'giganteBranco', 'bolaDeNeve']);
  assert.equal(n, CONJUNTOS.setsu.blocos);
  assert.ok(acertos >= 1);
  assert.equal(sobraram, 0);
  assert.equal(soltar(['quebraGelo', 'bolaDeNeve'])[0], 0);
});
