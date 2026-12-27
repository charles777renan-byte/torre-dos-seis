import test from 'node:test';
import assert from 'node:assert/strict';
import { CELEBRACAO, DESFECHO } from '../src/dados/impacto.js';
import { opcoes } from '../src/sistemas/opcoes.js';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1, SCREEN: 4 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Celebracao } = await import('../src/sistemas/celebracao.js');
const { Jogo } = await import('../src/cenas/Jogo.js');

/** Lápis de mentira: conta o que foi pedido. */
function lapis() {
  const feito = {};
  const eu = new Proxy(feito, { get: (o, k) => (k === 'feito' ? o : (...a) => { (o[k] ??= []).push(a); return eu; }) });
  return eu;
}

function partida({ niveis = 1, tempo = 60, teste = null, marcante = false } = {}) {
  const c = Object.create(Jogo.prototype);
  Object.defineProperty(c, 'nivelMarcante', { value: marcante });
  c.chamadas = [];
  return Object.assign(c, {
    add: { graphics: lapis }, teste, niveisPendentes: niveis, estado: { tempo }, jogador: { x: 10, y: 20 }, desfecho: { ativo: false, terminou: -Infinity },
    efeitos: { luz: { explode() {} }, avancar() {} }, scene: { pause: () => c.chamadas.push('pausa'), launch: (n) => c.chamadas.push(n) },
    premios: [], celebracao: null,
  }, {}) && Object.assign(c, { celebracao: new Celebracao(c) });
}
const passar = (c, s) => { for (let i = 0; i < Math.round(s * 60) && c.celebracao.ativo; i++) { c.celebracao.avancar(1 / 60); c.celebracao.desenhar(); } };

test('subir de nível mostra a coluna, e as cartas abrem uma vez só quando ela acaba', () => {
  const c = partida();
  c.abrirCartas();
  assert.ok(c.celebracao.ativo && c.emCena);
  c.abrirCartas();
  passar(c, CELEBRACAO.comum - 0.05);
  assert.deepEqual(c.chamadas, []);
  passar(c, 0.2);
  assert.deepEqual([c.celebracao.ativo, c.chamadas], [false, ['pausa', 'Cartas']]);
});

test('o nível marcante ganha a onda e a mana, e dura um pouco mais', () => {
  const [comum, marcante] = [partida(), partida({ marcante: true })];
  for (const c of [comum, marcante]) { c.abrirCartas(); passar(c, 0.2); }
  assert.ok(!comum.celebracao.chao.feito.strokeEllipse && marcante.celebracao.chao.feito.strokeEllipse.length > 0);
  passar(marcante, CELEBRACAO.comum - 0.2 + 0.05);
  assert.ok(marcante.celebracao.ativo);
  assert.ok(CELEBRACAO.marcante < 0.8 && CELEBRACAO.comum < 0.5, 'acontece muitas vezes: nunca pode cansar');
});

test('sem nível, na escolha inicial, com os robôs e nas medições, as cartas não esperam', () => {
  const pacto = partida({ niveis: 0 });
  pacto.abrirCartas();
  const inicial = partida();
  inicial.abrirCartas(true);
  for (const c of [pacto, inicial]) assert.deepEqual([c.celebracao.ativo, c.chamadas], [false, ['pausa', 'Cartas']]);
  let escolheu = 0;
  const robo = partida({ teste: { robo: true, escolherCartas: () => escolheu++ } });
  robo.abrirCartas();
  const mede = partida({ teste: { medicao: true } });
  mede.abrirCartas();
  assert.deepEqual([escolheu, robo.celebracao.ativo, mede.celebracao.ativo, mede.niveisPendentes], [1, false, false, 0]);
});

test('níveis muito juntos e o que vem logo depois de um guardião não repetem a festa', () => {
  const c = partida();
  c.abrirCartas();
  passar(c, 1);
  c.estado.tempo += CELEBRACAO.descanso - 0.5;
  c.abrirCartas();
  assert.deepEqual([c.celebracao.ativo, c.chamadas.length], [false, 4]);
  c.estado.tempo += 1;
  c.abrirCartas();
  assert.ok(c.celebracao.ativo);
  const g = partida();
  g.desfecho.terminou = 59.9;
  g.abrirCartas();
  assert.deepEqual([g.celebracao.ativo, g.chamadas], [false, ['pausa', 'Cartas']]);
});

test('enquanto a coluna dura, a habilidade, a esquiva e o Despertar esperam', () => {
  const c = partida();
  const usou = [];
  Object.assign(c, { morrendo: -1, especial: { volta: 0, usar: () => usou.push('habilidade') } });
  c.jogador.esquivar = () => usou.push('esquiva');
  c.abrirCartas();
  c.usarEspecial();
  c.esquivar();
  c.despertar();
  assert.deepEqual(usou, []);
});

test('ela fica acima da horda e do contraste, e abaixo do que fere e do herói', () => {
  for (const k in CELEBRACAO.camadas) assert.ok(CELEBRACAO.camadas[k] > 17 && CELEBRACAO.camadas[k] < 18, k);
  assert.ok(CELEBRACAO.marcante < DESFECHO.fim / 2, 'a festa do guardião é sempre a maior');
});

test('com Clarões desligado, a coluna fica mais fraca', () => {
  const forte = () => { const c = partida(); c.abrirCartas(); passar(c, 0.2); return Math.max(...c.celebracao.chao.feito.fillStyle.map(([, alfa]) => alfa)); };
  const antes = forte();
  opcoes.claroes = false;
  try { assert.ok(forte() <= antes / 2 + 0.01); } finally { opcoes.claroes = true; }
});
