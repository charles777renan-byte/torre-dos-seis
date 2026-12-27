import test from 'node:test';
import assert from 'node:assert/strict';
import { CHEFES } from '../src/dados/chefes.js';
import { DESFECHO, RESTOS } from '../src/dados/impacto.js';
import { opcoes } from '../src/sistemas/opcoes.js';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1, SCREEN: 4 }, Scenes: { Events: {} }, Core: { Events: {} } };
Phaser.TintModes.SCREEN ??= 4;
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Desfecho } = await import('../src/sistemas/desfecho.js');
const { Restos } = await import('../src/sistemas/restos.js');
const { Chefe } = await import('../src/chefes/Chefe.js');
const { Mundo } = await import('../src/sistemas/mundo.js');
const { Jogo } = await import('../src/cenas/Jogo.js');

const QUADRO = { name: 'x', width: 60, height: 70 };
/** Desenho de mentira: aceita qualquer pedido e lembra se está à vista. */
function desenho() {
  const s = { visible: false, frame: QUADRO, scaleY: 1, originX: 0.5, originY: 0.5, flipX: false, texture: { key: 'arte' }, x: 0, y: 0 };
  const eu = new Proxy(s, { get: (o, k) => (k in o ? o[k] : k === 'setVisible' ? (v) => { o.visible = v; return eu; } : k === 'setPosition' ? (x, y) => { o.x = x; o.y = y; return eu; } : () => eu), set: (o, k, v) => { o[k] = v; return true; } });
  return eu;
}
const inimigo = (x, mais) => ({ vivo: true, x, y: 0, escala: 1, elite: false, kx: 0, ky: 0, preso: 0, tipo: {}, sprite: Object.assign(desenho(), { visible: true, x }), ...mais });

function luta({ longe = 60, teste = null, caiu = true } = {}) {
  const c = { teste, chamadas: [], add: { image: desenho, graphics: desenho, rectangle: desenho }, textures: { get: () => ({ get: () => QUADRO }) }, jogador: { x: 0, y: 0 }, olho: { x: 0, y: 0, ceu: 0 } };
  c.horda = { vivos: [inimigo(80), inimigo(-200, { elite: true }), inimigo(300)] };
  c.perigos = { lista: [1, 2], apagarDe() {} };
  c.projeteis = { apagarDe() {}, apagarNoCirculo: () => c.chamadas.push('tiros') };
  c.mundo = { caiu: caiu ? { x: longe, y: 0 } : null };
  c.efeitos = { restos: new Restos(c), quedas: [], congelado: 0, tremer() {}, luz: { explode() {} }, avancar(dt) { this.restos.avancar(dt); } };
  c.desfecho = new Desfecho(c);
  const e = inimigo(longe, { vivo: false, tipo: { chefe: true }, visual: { morte: ['golem_morte_0', 'golem_morte_1'] } });
  c.efeitos.quedas.push({ t: 0, quadros: e.visual.morte, sprite: Object.assign(desenho(), { visible: true }) });
  c.chefe = Object.assign(Object.create(Chefe.prototype), { cena: c, e, desabar: () => c.chamadas.push('desabou') });
  c.passar = (s) => { for (let i = 0; i < Math.round(s * 60); i++) { c.desfecho.avancar(1 / 60); c.desfecho.desenhar(); } };
  return c;
}

test('o guardião racha, estoura uma vez e a onda leva a horda antes de as cartas abrirem', () => {
  const c = luta();
  c.chefe.cair();
  assert.ok(c.desfecho.ativo && !c.efeitos.quedas[0].sprite.visible, 'a queda desenhada dá lugar à cena');
  assert.deepEqual(c.chamadas, []);
  c.passar(0.5);
  assert.deepEqual([c.perigos.lista.length, c.chamadas], [0, ['tiros']], 'a luta acabou: nenhum aviso aceso');
  assert.ok(c.desfecho.corpo.visible && c.horda.vivos.every((e) => e.vivo));
  c.passar(DESFECHO.estouro - 0.5 + 0.05);
  assert.deepEqual(c.chamadas, ['tiros', 'desabou']);
  assert.ok(!c.desfecho.corpo.visible && c.efeitos.restos.emUso > 36);
  c.passar(0.9);
  assert.ok(c.horda.vivos.every((e) => !e.vivo && !e.sprite.visible));
  c.passar(0.2);
  assert.deepEqual([c.desfecho.ativo, c.desfecho.olhar.x, c.chamadas.filter((q) => q === 'desabou').length], [false, 0, 1]);
  assert.ok(DESFECHO.fim <= 2, 'ninguém espera mais que isso pelas cartas');
});

test('com outro guardião de pé, a horda e os avisos ficam', () => {
  const c = luta({ caiu: false });
  c.chefe.cair();
  c.passar(2);
  assert.ok(!c.desfecho.ativo && c.horda.vivos.every((e) => e.vivo) && c.perigos.lista.length === 2);
});

test('quem é só retirado da sala, os robôs e uma segunda queda não abrem outra cena', () => {
  const vivo = luta();
  vivo.chefe.e.vivo = true;
  vivo.chefe.cair();
  const robo = luta({ teste: { robo: true } });
  robo.chefe.cair();
  for (const c of [vivo, robo]) assert.deepEqual([c.desfecho.ativo, c.chamadas], [false, ['desabou']]);
  const c = luta();
  c.chefe.cair();
  c.passar(0.2);
  c.chefe.cair();
  assert.deepEqual(c.chamadas, ['tiros', 'desabou'], 'o segundo desaba na hora');
});

test('dá para pular, mas não no primeiro instante; pular ou avançar por fora ainda estoura', () => {
  const c = luta();
  c.chefe.cair();
  c.desfecho.pular();
  assert.ok(c.desfecho.ativo);
  c.passar(DESFECHO.pula + 0.05);
  c.desfecho.pular();
  assert.deepEqual([c.desfecho.ativo, c.chamadas], [false, ['tiros', 'desabou']]);
  c.desfecho.terminar();
  assert.equal(c.chamadas.length, 2, 'sem cena, terminar não faz nada');
});

test('a tela só sai do lugar por quem caiu longe, chega até ele e volta', () => {
  const perto = luta({ longe: 140 });
  perto.chefe.cair();
  perto.passar(0.5);
  assert.equal(perto.desfecho.olhar.x, 0);
  const c = luta({ longe: 500 });
  c.chefe.cair();
  c.passar(0.5);
  assert.ok(Math.abs(500 - c.desfecho.olhar.x - DESFECHO.folga.x) < 1);
  c.passar(DESFECHO.fim - 0.5 - 0.02);
  assert.ok(Math.abs(c.desfecho.olhar.x) < 20, 'sem salto quando a luta segue');
});

test('as cartas, a habilidade e a esquiva esperam a cena; a faixa também', () => {
  const chamou = [];
  const j = Object.assign(Object.create(Jogo.prototype), { desfecho: { ativo: true }, morrendo: -1, scene: { pause: () => chamou.push('pausa') }, especial: { usar: () => chamou.push('habilidade') }, jogador: { esquivar: () => chamou.push('esquiva') } });
  Jogo.prototype.abrirCartas.call(j);
  Jogo.prototype.usarEspecial.call(j);
  Jogo.prototype.esquivar.call(j);
  Jogo.prototype.despertar.call(j);
  assert.deepEqual(chamou, []);
  const m = Object.assign(Object.create(Mundo.prototype), { cena: j, chamou: true, mensagem: { titulo: 'Golem caiu' } });
  assert.equal(m.faixa(), null);
  j.desfecho.ativo = false;
  assert.equal(m.faixa().titulo, 'Golem caiu');
});

test('todo guardião tem o desenho da queda, e as camadas ficam entre o contraste e os avisos', () => {
  for (const id in CHEFES) assert.ok(CHEFES[id].morte?.length >= 2, id);
  for (const k in DESFECHO.camadas) assert.ok(DESFECHO.camadas[k] > 17 && DESFECHO.camadas[k] < 18, k);
  const [n, m] = DESFECHO.cacos.partes;
  assert.ok(n * m + DESFECHO.premio.quantos < RESTOS.total / 2);
  assert.ok(DESFECHO.estouro + DESFECHO.cacos.dura <= DESFECHO.fim + 0.01);
});

test('o corpo da cena fica de pé no lugar dele, mesmo se o último desenho estava deitado', () => {
  const c = luta();
  Object.assign(c.chefe.e, { y: 50, sobe: 28 });
  c.chefe.e.sprite.y = 47; // deitado: ainda sem subir
  c.chefe.cair();
  assert.deepEqual([c.desfecho.y, c.desfecho.pe], [19, 50]);
});

test('na volta do controle há um fôlego sem dano, e ele não encurta um maior', () => {
  const c = luta();
  c.chefe.cair();
  c.passar(DESFECHO.fim + 0.05);
  assert.equal(c.jogador.invulneravel, DESFECHO.folego);
  const d = luta();
  d.jogador.invulneravel = 3;
  d.chefe.cair();
  d.passar(DESFECHO.fim + 0.05);
  assert.equal(d.jogador.invulneravel, 3);
});

test('com Clarões desligado não há disco branco', () => {
  opcoes.claroes = false;
  try {
    const c = luta();
    let discos = 0;
    c.desfecho.frente = new Proxy({}, { get: (_, k) => (...a) => { if (k === 'fillCircle') discos++; return c.desfecho.frente; } });
    c.chefe.cair();
    c.passar(1.6);
    assert.equal(discos, 0);
  } finally { opcoes.claroes = true; }
});
