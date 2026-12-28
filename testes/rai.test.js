// Rai na luta: o Embalo Elétrico, o Par de Faíscas, o Circuito Fechado e o que as três peças dele fazem.
import test from 'node:test';
import assert from 'node:assert/strict';
import { EMBALO, HEROIS } from '../src/dados/herois.js';
import { GOLPES } from '../src/dados/golpes.js';
import { ESPECIAIS } from '../src/dados/especiais.js';
import { CONJUNTOS, EFEITOS, EPICO, LENDARIO, RARO } from '../src/dados/equipamentos.js';
import * as q from '../src/sistemas/equipamentos.js';
import { dentroDoPoligono, entreSegmentos, voltaDoFio } from '../src/sistemas/geometria.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { contaNova, contaPerdida } from '../src/sistemas/conta.js';
import { criarGolpe } from '../src/golpes/index.js';
import { criarEspecial } from '../src/especiais/index.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { PecasDeRai } = await import('../src/entidades/PecasDeRai.js');

const DADOS = GOLPES.rai;
const FIO = ESPECIAIS.circuitoFechado;

/** Cena de mentira: inimigos parados, com as feridas, os tontos e os presos anotados. Crítico só quando o golpe garante. */
function cena(inimigos = [], modelos = [], raridade = LENDARIO) {
  const nada = () => c;
  const imagem = () => new Proxy({}, { get: (a, k, eu) => (k in a ? a[k] : k === 'then' ? undefined : () => eu), set: (a, k, v) => { a[k] = v; return true; } });
  let serie = 0;
  const vivos = inimigos.map(([x, y, mais]) => ({ x, y, raio: 6, vida: 100, vivo: true, serie: ++serie, elite: false, tonto: 0, preso: 0, tipo: {}, ...mais }));
  const perto = (x, y, r) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  const pecas = modelos.map((modelo, n) => ({ n, modelo, raridade, nivel: 1 }));
  const estado = criarEstado('rai');
  Object.assign(estado, { equipamento: { ...q.bonusDe(pecas), conjunto: q.conjuntoDe(pecas) } });
  const c = {
    estado, pecas, feridas: [], poses: [], morrendo: -1, atuais: { dano: 1, area: 1, recarga: 1, efeitos: 1, velocidade: HEROIS.rai.velocidade },
    add: { image: imagem, graphics: imagem }, quadro: (nome) => nome, mundo: { avisar: nada, mensagem: null },
    efeitos: new Proxy({}, { get: (_, k) => (['luz', 'pedacos'].includes(k) ? { explode: nada } : nada) }),
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, rumo: { x: 1, y: 0 }, olhar: 1, invulneravel: 0, andado: 0, esquivando: 0, get parada() { return !this.dir.x && !this.dir.y; }, mirar(l) { this.olhar = l; }, posar(p) { c.poses.push(p); }, conjurar() {} },
    horda: {
      vivos, maisProximos: (x, y, r, n) => perto(x, y, r).slice(0, n), noCirculo: (x, y, r, fn) => perto(x, y, r + 6).forEach(fn),
      naFaixa: (x1, y1, x2, y2, l, fn) => { const m = Math.hypot(x2 - x1, y2 - y1) || 1; const [ux, uy] = [(x2 - x1) / m, (y2 - y1) / m]; vivos.filter((e) => { const k = (e.x - x1) * ux + (e.y - y1) * uy; return k >= -6 && k <= m + 6 && Math.abs((e.y - y1) * ux - (e.x - x1) * uy) <= l / 2 + e.raio; }).forEach(fn); },
      tontear: (e, t) => { if (!e.tipo.chefe) e.tonto = Math.max(e.tonto, t); }, prender: (e, t) => { if (!e.tipo.chefe) e.preso = Math.max(e.preso, t); },
    },
    danificar: (e, dano, fonte) => { const critico = Boolean(c.golpe?.certeiro && fonte === DADOS.id); if (critico) c.golpe.foiCritico = true; c.feridas.push({ e, dano, fonte, critico }); },
  };
  c.dons = { get efeitos() { return c.estado.equipamento.efeitos; }, dano: (id) => EFEITOS[id].dano * c.dons.efeitos[id].forca };
  c.dele = new PecasDeRai(c, c.dons);
  c.dons.doHeroi = c.dele;
  c.golpe = criarGolpe(c);
  c.especial = criarEspecial(c, 'circuitoFechado');
  c.quadro1 = (golpe = false) => {
    c.especial.avancar(1 / 60);
    if (golpe) c.golpe.avancar(1 / 60, c.atuais);
    c.dele.avancar(1 / 60);
    c.dele.desenhar(0);
    c.especial.desenhar(0);
    c.jogador.andado = 0;
  };
  c.esperar = (t, golpe = false) => { for (let i = 0; i < Math.round(t * 60); i++) c.quadro1(golpe); };
  /** Leva Rai até um ponto, em passos de um quadro. */
  c.ir = (x, y) => { const { jogador } = c; const d = Math.hypot(x - jogador.x, y - jogador.y); const n = Math.max(1, Math.ceil(d / 2.4)); const [x0, y0] = [jogador.x, jogador.y]; for (let i = 1; i <= n; i++) { jogador.x = x0 + ((x - x0) * i) / n; jogador.y = y0 + ((y - y0) * i) / n; jogador.andado = d / n; c.quadro1(); } };
  c.esquivar = (x, y) => { c.dele.aoEsquivar(c.jogador.x, c.jogador.y); Object.assign(c.jogador, { x, y }); c.quadro1(); };
  c.de = (fonte) => c.feridas.filter((f) => f.fonte === fonte);
  return c;
}
const bater = (c, batida = 0) => c.golpe.bater(batida, c.golpe.n, c.atuais, c.jogador);
const noGrau = (c, nivel) => { c.estado.nivel = nivel; c.golpe.evoluir(); return c; };

// ---------- Dom ----------

test('Embalo Elétrico: 300 px de corrida garantem um golpe crítico, uma vez só, e parado ele não enche', () => {
  const c = cena([[430, 0]]);
  c.esperar(5);
  assert.ok(!c.dele.pronto);
  c.ir(290, 0);
  assert.ok(!c.dele.pronto);
  c.ir(302, 0); c.ir(400, 0);
  assert.ok(c.dele.pronto);
  assert.ok(HEROIS.rai.dom.texto.includes(`${EMBALO} px`), 'o texto diz a distância certa');
  bater(c); bater(c, 1); bater(c);
  assert.deepEqual(c.de('golpe_rai').map((f) => f.critico), [true, false, false]);
});

test('Embalo Elétrico: as Luvas de Cobre encurtam a corrida', () => {
  const c = cena([], ['cobre'], 0);
  c.ir(251, 0);
  assert.ok(c.dele.pronto);
});

// ---------- Golpe ----------

test('Par de Faíscas: três estocadas estreitas à frente, e ninguém atrás nem ao lado leva', () => {
  const c = cena([[30, 0], [30, 40], [-30, 0]]);
  c.esperar(1, true);
  assert.equal(c.feridas.length, 3);
  assert.ok(c.feridas.every((f) => f.e.x === 30 && f.e.y === 0 && f.dano === DADOS.niveis[0].dano));
  assert.deepEqual(c.poses.slice(0, 3), ['golpe_0', 'golpe_1', 'golpe_0']);
});

test('Par de Faíscas: só a primeira estocada crítica solta a faísca, que pula de um em um e não repete ninguém', () => {
  const c = cena([[30, 0], [100, 0], [170, 0], [240, 0]]);
  bater(c);
  assert.equal(c.feridas.length, 1, 'sem crítico, sem faísca');
  c.feridas.length = 0;
  c.dele.pronto = true;
  bater(c, 1);
  assert.equal(c.feridas.length, 1, 'a segunda não solta');
  c.feridas.length = 0;
  bater(c);
  assert.deepEqual(c.feridas.map((f) => f.e.x), [30, 100, 170]);
  assert.ok(c.feridas.every((f) => f.critico) && c.feridas[1].dano < c.feridas[0].dano);
  const terceiro = noGrau(cena([[30, 0], [100, 0], [170, 0], [240, 0]]), 10);
  terceiro.dele.pronto = true;
  bater(terceiro);
  assert.equal(terceiro.feridas.length, 4, 'no terceiro grau ela salta para mais um');
});

test('Par de Faíscas: no quinto grau são cinco, a última vai longe, e o Cajado põe mais uma', () => {
  const c = noGrau(cena([[30, 0], [125, 0]]), 24);
  assert.equal(c.golpe.quantas, 5);
  for (let i = 0; i < 4; i++) bater(c, i);
  assert.ok(!c.feridas.some((f) => f.e.x === 125));
  bater(c, 4);
  assert.ok(c.feridas.some((f) => f.e.x === 125));
  assert.equal(c.poses.at(-1), 'golpe_2');
  assert.equal(noGrau(cena([], ['paraRaios'], 0), 24).golpe.quantas, 6);
});

test('Par de Faíscas: fugindo da horda, ele se vira para quem vai levar', () => {
  const c = cena([[-30, 0]]);
  c.jogador.dir.x = 1;
  bater(c);
  assert.deepEqual([c.jogador.olhar, c.feridas.length], [-1, 1]);
});

// ---------- Habilidade ----------

const quadrado = (c, l = 80) => { c.ir(l, 0); c.ir(l, l); c.ir(0, l); c.ir(0, -12); };

test('Circuito Fechado: a volta descarrega em tudo dentro, prende quem sobra e acaba ali', () => {
  const c = cena([[40, 40], [20, 60], [200, 40], [84, 40]]);
  assert.ok(c.especial.usar());
  assert.equal(c.especial.corrida, FIO.corre);
  quadrado(c);
  const pegos = c.de('circuitoFechado').map((f) => f.e.x).sort((a, b) => a - b);
  assert.deepEqual(pegos, [20, 40, 84], 'os de dentro e o que está em cima do fio');
  assert.ok(c.horda.vivos[0].preso > 0 && !c.horda.vivos[2].preso);
  assert.ok(!c.especial.emCircuito && c.especial.corrida === 1);
  assert.equal(c.feridas[0].dano, FIO.dano);
});

test('Circuito Fechado: ir e voltar não fecha, nem uma voltinha no lugar', () => {
  const c = cena([[60, 0]]);
  c.especial.usar();
  c.ir(120, 0); c.ir(10, 0);
  c.ir(16, 6); c.ir(10, 10); c.ir(6, 4);
  assert.ok(c.especial.emCircuito && !c.feridas.length);
});

test('Circuito Fechado: aberto, o fio inteiro estoura no fim do tempo, mais fraco', () => {
  const c = cena([[60, 4], [60, 90]]);
  c.especial.usar();
  c.ir(150, 0);
  c.esperar(FIO.duracao);
  assert.ok(!c.especial.emCircuito);
  assert.deepEqual(c.feridas.map((f) => [f.e.y, f.dano]), [[4, FIO.dano * FIO.solto]]);
});

test('Circuito Fechado: sem sair do lugar não acontece nada, e trocar de andar apaga o fio', () => {
  const c = cena([[4, 0]]);
  c.especial.usar();
  c.esperar(FIO.duracao + 0.1);
  assert.equal(c.feridas.length, 0);
  const outro = cena();
  outro.especial.usar(); outro.ir(100, 0);
  outro.especial.aoTrocarDeAndar();
  assert.deepEqual([outro.especial.emCircuito, outro.especial.fio.length], [false, 0]);
});

test('Volta Dupla: com as três peças Raras ou melhores dá para fechar duas voltas', () => {
  const tres = ['paraRaios', 'bobinas', 'cobre'];
  const c = cena([[40, 40]], tres, RARO);
  c.especial.usar();
  quadrado(c);
  assert.ok(c.especial.emCircuito && c.especial.falta >= CONJUNTOS.rai.folego - 0.3);
  c.ir(0, 0); quadrado(c, 56);
  assert.equal(c.de('circuitoFechado').length, 2);
  assert.ok(!c.especial.emCircuito);
  const comum = cena([[40, 40]], tres, 0);
  comum.especial.usar(); quadrado(comum);
  assert.ok(!comum.especial.emCircuito);
});

test('o fio: a maior volta vale, e o ponto de dentro se sabe dentro', () => {
  const roda = Array.from({ length: 48 }, (_, i) => ({ x: Math.cos((i / 47) * Math.PI * 2) * 45, y: Math.sin((i / 47) * Math.PI * 2) * 45 }));
  const volta = voltaDoFio(roda, FIO);
  assert.ok(volta && dentroDoPoligono(volta, 0, 0) && !dentroDoPoligono(volta, 60, 0));
  assert.equal(voltaDoFio(roda.slice(0, 30), FIO), null);
  assert.equal(entreSegmentos({ x1: 0, y1: 0, x2: 10, y2: 10 }, { x1: 0, y1: 10, x2: 10, y2: 0 }), 0);
  assert.equal(entreSegmentos({ x1: 0, y1: 0, x2: 10, y2: 0 }, { x1: 0, y1: 7, x2: 10, y2: 7 }), 7);
});

// ---------- Peças ----------

test('Raio Chamado: a cada 6 golpes do Embalo cai no mais forte da tela; no Lendário a haste liga uma corrente', () => {
  const c = cena([[30, 0], [150, 0, { vida: 900 }], [170, 6], [600, 0, { vida: 5000 }]], ['paraRaios']);
  for (let i = 0; i < 6; i++) { assert.equal(c.de('peca_paraRaios').length, 0); c.dele.pronto = true; bater(c); }
  const [raio, emVolta] = c.de('peca_paraRaios');
  assert.deepEqual([raio.e.x, raio.dano, emVolta.e.x], [150, c.dons.dano('paraRaios'), 170], 'quem está fora da tela não atrai');
  assert.equal(emVolta.dano, c.dons.dano('paraRaios') * EFEITOS.paraRaios.parteEmVolta);
  c.feridas.length = 0;
  c.esperar(EFEITOS.paraRaios.dura + 0.2);
  assert.ok(c.de('peca_paraRaios').some((f) => f.e.x === 30), 'a corrente fere quem está no caminho');
  assert.equal(c.dele.haste, null);
  const epico = cena([[30, 0]], ['paraRaios'], EPICO);
  for (let i = 0; i < 6; i++) { epico.dele.pronto = true; bater(epico); }
  assert.ok(epico.de('peca_paraRaios').length === 1 && !epico.dele.haste);
});

test('Bobina Acesa: um elite vencido liga, ela descarrega nos 4 mais próximos e, no Lendário, solta um anel ao desligar', () => {
  const c = cena([[20, 0], [30, 0], [40, 0], [50, 0], [60, 0]], ['bobinas']);
  c.esperar(1);
  assert.equal(c.feridas.length, 0);
  c.dele.aoAbater({ elite: true });
  c.esperar(0.3);
  assert.deepEqual(c.de('peca_bobinas').map((f) => f.e.x), [20, 30, 40, 50]);
  c.esperar(EFEITOS.bobinas.dura);
  assert.ok(!c.dele.transformada);
  assert.ok(c.de('peca_bobinas').some((f) => f.e.x === 60 && f.dano === EFEITOS.bobinas.danoDoAnel * c.dons.efeitos.bobinas.forca));
  assert.ok(c.horda.vivos.every((e) => e.tonto > 0));
});

test('Fio Solto: a esquiva deixa um fio que dá choque; no Lendário, dois que se tocam prendem quem está no meio', () => {
  const c = cena([[40, 0], [40, 30]], ['cobre']);
  c.esquivar(80, 0);
  assert.deepEqual(c.de('peca_cobre').map((f) => f.e.y), [0]);
  assert.ok(c.horda.vivos[0].tonto > 0);
  c.esperar(0.3);
  assert.equal(c.de('peca_cobre').length, 1, 'o mesmo inimigo espera entre um choque e outro');
  c.esquivar(20, 60);
  assert.ok(c.horda.vivos[1].preso > 0, 'preso no vão entre os dois fios');
  c.esperar(EFEITOS.cobre.duraMais + 0.1);
  assert.equal(c.dele.fios.length, 0);
  const rara = cena([[40, 0]], ['cobre'], RARO);
  rara.esquivar(80, 0);
  assert.equal(rara.feridas.length, 0, 'antes do Épico é só enfeite');
});

test('trocar de andar apaga a haste e os fios', () => {
  const c = cena([[30, 0]], ['paraRaios', 'cobre']);
  c.dele.haste = { x: 0, y: 0, t: 3, ritmo: 0 };
  c.esquivar(80, 0);
  c.dele.aoTrocarDeAndar();
  assert.deepEqual([c.dele.haste, c.dele.fios.length], [null, 0]);
});

test('o tempo parado se conta para a conquista, e o que ninguém contou não vale como "não parou"', () => {
  assert.equal(contaNova().parado, 0);
  assert.ok(contaPerdida().parado > 60);
});
