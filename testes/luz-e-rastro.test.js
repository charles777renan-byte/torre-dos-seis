import test from 'node:test';
import assert from 'node:assert/strict';
import { ANDARES } from '../src/dados/andares/index.js';
import { CONTRASTE } from '../src/dados/contraste.js';
import { GOLPES } from '../src/dados/golpes.js';
import { ACESOS, DEITADOS, LUZ, LUZ_DO_ANDAR, LUZ_DO_EVENTO } from '../src/dados/luz.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { ENFEITES_DO_ANDAR } from '../src/arte/enfeites.js';

globalThis.Phaser ??= {};
Object.assign(Phaser, { Scene: Phaser.Scene ?? class {}, BlendModes: { NORMAL: 0, ADD: 1, MULTIPLY: 2 }, TintModes: Phaser.TintModes ?? { MULTIPLY: 0, FILL: 1, SCREEN: 4 }, Scenes: Phaser.Scenes ?? { Events: {} }, Core: Phaser.Core ?? { Events: {} } });
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Luz, porteDaSombra } = await import('../src/sistemas/luz.js');
const { SOMBRAS } = await import('../src/arte/luz.js');
const { Cajadada } = await import('../src/golpes/Cajadada.js');
const { MarteloDeGeada } = await import('../src/golpes/MarteloDeGeada.js');

function imagem(x, y, textura, quadro) {
  const s = { x, y, textura, quadro, visible: true, alpha: 1, originY: 0.5 };
  const faz = { setDepth: 'depth', setAlpha: 'alpha', setVisible: 'visible', setTint: 'tint', setFrame: 'quadro', setBlendMode: 'mistura' };
  for (const [n, campo] of Object.entries(faz)) s[n] = (v) => { s[campo] = v; return s; };
  s.setPosition = (a, b) => { s.x = a; s.y = b; return s; };
  s.setScrollFactor = s.setScale = () => s;
  return s;
}
const bicho = (mais, quadro) => ({ vivo: true, x: 100, y: 50, altura: 0, sobe: 0, raio: 8, escala: 1, tipo: {}, sprite: { visible: true, alpha: 1, originY: 0.5, texture: { has: () => false }, frame: { width: 20, height: 20, customData: {}, ...quadro } }, ...mais });
const enfeite = (nome) => ({ visible: true, x: 10, y: 20, frame: { name: `chao_${nome}`, width: 20, height: 20 } });
function cena(vivos = [], enfeites = []) {
  const c = { add: { image: imagem }, jogador: { x: 0, y: 0 }, cameras: { main: { scrollX: -320, scrollY: -180 } }, horda: { vivos }, cenario: { andar: 'masmorra', coluna: 0, linha: 0, versao: 0, enfeites } };
  c.luz = new Luz(c);
  c.luz.desenhar(0);
  return c;
}
const visiveis = (l) => l.filter((s) => s.visible);

test('todo andar tem a sua luz, e os enfeites acesos e deitados existem', () => {
  for (const a of ANDARES) assert.ok(LUZ_DO_ANDAR[a.id], a.id);
  const todos = new Set(Object.values(ENFEITES_DO_ANDAR).flat());
  for (const n of [...Object.keys(ACESOS), ...DEITADOS]) assert.ok(todos.has(n), n);
});

test('o escuro nunca passa por cima dos avisos de perigo, e mal toca a horda', () => {
  assert.ok(LUZ.corpos < 17.5 && LUZ.corpos >= CONTRASTE.ate, 'os sinais dos guardiões começam em 17.5');
  assert.ok(LUZ.camada < CONTRASTE.veu.camada && LUZ.parteDosCorpos <= 0.35);
  assert.ok(LUZ.sombra.camada < 10, 'a sombra fica por baixo da horda');
});

test('a luz segue você, até o limite da folha dela', () => {
  const c = cena();
  assert.deepEqual([c.luz.escuros[0].x, c.luz.escuros[0].y], [320, 180]);
  c.jogador.x = 60; c.luz.desenhar(0);
  assert.equal(c.luz.escuros[0].x, 380);
  c.jogador.x = 900; c.luz.desenhar(0);
  assert.equal(c.luz.escuros[0].x, 320 + LUZ.folga);
});

test('cada um da horda faz sombra; quem voa faz menor, guardião já cuida da sua, e quem some a leva', () => {
  const andando = bicho();
  const voando = bicho({ altura: 60 });
  const c = cena([andando, voando, bicho({ tipo: { chefe: true } }), bicho({ vivo: false })]);
  const [a, b, ...resto] = visiveis(c.luz.pes);
  assert.equal(resto.length, 0);
  assert.ok(b.quadro < a.quadro && b.alpha < a.alpha && a.y === b.y, 'a sombra fica no chão');
  andando.vivo = false; c.luz.desenhar(0);
  assert.equal(visiveis(c.luz.pes).length, 1);
});

test('a sombra fica nos pés de quem anda e longe do corpo de quem voa', () => {
  const alto = { height: 60, width: 30 };
  const c = cena([bicho({ sobe: 9 }, alto), bicho({ sobe: 9, raio: 6 })]);
  const [anda, voa] = visiveis(c.luz.pes);
  assert.equal(anda.y, 50 + 30 - 9 - 4);
  assert.equal(voa.y, 50 + 6 + LUZ.sombra.abaixo);
});

test('nenhuma sombra é esticada: há um porte para cada largura', () => {
  assert.equal(porteDaSombra(1), 0);
  assert.equal(porteDaSombra(SOMBRAS[3]), 3);
  assert.equal(porteDaSombra(999), SOMBRAS.length - 1);
});

test('enfeite aceso brilha, enfeite deitado não faz sombra, e a troca de andar troca as cores', () => {
  const c = cena([], [enfeite('braseiro'), enfeite('grade')]);
  assert.deepEqual(c.luz.doChao.map((s) => s.visible), [true, false]);
  assert.deepEqual(visiveis(c.luz.acesos).map((s) => s.tint), [ACESOS.braseiro]);
  c.cenario.andar = 'minas'; c.luz.desenhar(0);
  assert.equal(c.luz.escuros[0].tint, LUZ_DO_ANDAR.minas.borda);
});

test('no evento a luz cede o lugar aos poucos, toma a cor dele e depois volta', () => {
  assert.deepEqual(Object.keys(LUZ_DO_EVENTO).sort(), Object.keys(EVENTOS).sort(), 'evento novo precisa da sua linha');
  const c = cena();
  const forcas = [];
  for (const forca of [0, 0.5, 1]) { c.mundo = { agora: { id: 'nevasca', forca } }; c.luz.desenhar(0); forcas.push(c.luz.escuros[0].alpha); }
  assert.ok(forcas[0] === 1 && forcas[0] > forcas[1] && forcas[1] > forcas[2]);
  assert.ok(Math.abs(forcas[2] - LUZ_DO_EVENTO.nevasca.escuro) < 1e-9);
  assert.equal(c.luz.escuros[0].tint, LUZ_DO_EVENTO.nevasca.borda);
  c.mundo.agora = null; c.luz.desenhar(0);
  assert.deepEqual([c.luz.escuros[0].alpha, c.luz.escuros[0].tint, c.luz.halo.alpha], [1, LUZ_DO_ANDAR.masmorra.borda, LUZ.halo.forca]);
});

test('na queda do guardião o escuro sai de cima dos corpos e volta no fim', () => {
  const c = cena();
  c.luz.desenhar(0);
  assert.equal(c.luz.escuros[1].alpha, LUZ.parteDosCorpos);
  c.desfecho = { ativo: true, t: 0.6 }; c.luz.desenhar(0);
  assert.deepEqual([c.luz.escuros[1].alpha, c.luz.escuros[0].alpha], [0, 1]);
  c.desfecho = { ativo: false, t: -1 }; c.luz.desenhar(0);
  assert.equal(c.luz.escuros[1].alpha, LUZ.parteDosCorpos);
});

function luta() {
  const c = { anims: [], jogador: { x: 0, y: 0, olhar: 1, posar() {}, mirar() {} }, atuais: { dano: 1 }, estado: { nivel: 1, heroi: 'asahi', equipamento: { golpe: 0, batidas: 0 }, vestidas: [], pecas: [] } };
  const nada = () => {};
  c.efeitos = { anim: (nome, q, x, y, d) => c.anims.push({ nome, ...d }), fagulhas: nada, coice: nada, tremer: nada, peso: nada };
  c.horda = { maisProximos: () => [{ x: 40, y: 0 }], noLeque: (x, y, alcance) => { c.leque = alcance; }, noCirculo: nada };
  return c;
}

test('o rastro vai até onde o golpe alcança e fica fora do que o contraste apaga', () => {
  const c = luta();
  const g = new Cajadada(c, GOLPES.asahi);
  g.bater(0, g.n, { area: 1 }, c.jogador);
  const [r] = c.anims;
  assert.equal(r.nome, 'arco_cajado');
  assert.ok(Math.abs(r.escala * 60 - c.leque) < 0.001);
  assert.equal(r.camada, CONTRASTE.nitida);
  const m = new MarteloDeGeada(c, GOLPES.setsu);
  m.angulo = Math.PI; c.anims.length = 0;
  m.cair(m.n, { area: 1 });
  assert.ok(c.anims.some((a) => a.nome === 'arco_martelo' && a.espelhar), 'virada para a esquerda, a martelada também desce');
});
