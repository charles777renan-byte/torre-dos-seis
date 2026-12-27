import test from 'node:test';
import assert from 'node:assert/strict';
import { CONTRASTE, MODOS_DE_CONTRASTE } from '../src/dados/contraste.js';
import { lerOpcoes, opcoes } from '../src/sistemas/opcoes.js';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
const { Contraste, enchimento, alvoDoContraste } = await import('../src/sistemas/contraste.js');

/** Um objeto de tela que guarda o que lhe mandaram. */
function peca(depth = 0, type = 'Image') {
  const o = { depth, type, visible: true, alpha: 1, x: 0, y: 0, originX: 0.5, originY: 0.5, scaleX: 1, scaleY: 1, texture: { key: 't' }, frame: { name: 'q' } };
  const nada = ['setOrigin', 'setScrollFactor', 'setTintMode', 'setTexture', 'setCrop', 'setScale', 'setFlip', 'setRotation', 'setTint'];
  for (const n of nada) o[n] = () => o;
  o.setDepth = (v) => { o.depth = v; return o; };
  o.setVisible = (v) => { o.visible = v; return o; };
  o.setAlpha = (v) => { o.alpha = v; return o; };
  o.setPosition = (x, y) => { o.x = x; o.y = y; return o; };
  return o;
}
function lista() { const l = { list: [], add(o) { o.dona?.list.splice(o.dona.list.indexOf(o), 1); o.dona = l; l.list.push(o); return o; } }; return l; }

function cena(inimigos = []) {
  const children = lista();
  const por = (o) => children.add(o);
  const filtro = { ligado: null, setActive(v) { this.ligado = v; }, colorMatrix: { set(m) { filtro.alfa = m[18]; } } };
  const camada = Object.assign(peca(), { ...lista(), type: 'Layer', enableFilters() { return this; }, filters: { internal: { addColorMatrix: () => filtro } } });
  camada.add = (o) => { o.dona.list.splice(o.dona.list.indexOf(o), 1); o.dona = camada; camada.list.push(o); };
  const c = { children, filtro, camada, efeitos: {}, jogador: { x: 0, y: 0, sprite: peca(20) }, horda: { vivos: inimigos }, add: { rectangle: () => por(peca()), layer: () => por(camada), image: () => por(peca()) } };
  c.contraste = new Contraste(c);
  return c;
}
const bicho = (x, chefe = false) => ({ vivo: true, x, y: 0, tipo: { chefe }, sprite: peca(10) });
const noModo = (m, f) => { const era = opcoes.contraste; opcoes.contraste = m; try { f(); } finally { opcoes.contraste = era; } };

test('a opção começa no automático e um valor estranho volta a ele', () => {
  const ler = (o) => lerOpcoes({ getItem: () => JSON.stringify(o) }).contraste;
  assert.deepEqual([ler({}), ler({ contraste: 0 }), ler({ contraste: 2 }), ler({ contraste: 3 }), ler({ contraste: 9 }), ler({ contraste: 'sim' })], [1, 0, 2, 3, 1, 1]);
  assert.equal(MODOS_DE_CONTRASTE.length, 4);
});

test('o automático cresce com a tela cheia; desligado nunca age e forte age sempre', () => {
  assert.equal(enchimento(5, 5), 0);
  assert.ok(enchimento(20, 10) > 0 && enchimento(20, 10) < enchimento(30, 10));
  assert.equal(enchimento(200, 50), 1);
  assert.deepEqual([0, 1, 2, 3].map((m) => alvoDoContraste(m, 0.4)), [0, 0.4, 1, 0.4]);
});

test('com a tela cheia as magias clareiam aos poucos; com ela vazia, voltam', () => {
  noModo(1, () => {
    const c = cena(Array.from({ length: 60 }, (_, i) => bicho(i)));
    c.contraste.avancar(1 / 60); c.contraste.desenhar();
    assert.ok(c.filtro.alfa < 1 && c.filtro.alfa > 0.9, 'não muda de repente');
    for (let i = 0; i < 120; i++) c.contraste.avancar(1 / 60);
    c.contraste.desenhar();
    assert.ok(Math.abs(c.filtro.alfa - CONTRASTE.magias) < 1e-9 && c.filtro.ligado && c.efeitos.apertado);
    c.horda.vivos = [];
    for (let i = 0; i < 180; i++) c.contraste.avancar(1 / 60);
    c.contraste.desenhar();
    assert.deepEqual([c.filtro.alfa, c.filtro.ligado, c.efeitos.apertado], [1, false, false]);
  });
});

test('só as magias por cima da horda vão para a camada, e desligar devolve todas', () => {
  const c = cena();
  const chao = c.children.add(peca(4.6)); const aliado = c.children.add(peca(11.5)); const magia = c.children.add(peca(13)); const perigo = c.children.add(peca(18));
  noModo(1, () => c.contraste.desenhar());
  assert.deepEqual(c.camada.list, [magia]);
  assert.ok([chao, aliado, perigo].every((o) => o.dona === c.children));
  noModo(1, () => { magia.setDepth(4.6); c.contraste.desenhar(); });
  assert.equal(c.camada.list.length, 0, 'a magia que desceu para o chão sai da camada');
  magia.setDepth(13);
  noModo(1, () => c.contraste.desenhar());
  noModo(0, () => { c.contraste.avancar(1 / 60); c.contraste.desenhar(); });
  assert.deepEqual([c.camada.list.length, magia.dona === c.children, c.contraste.veu.visible, c.contraste.linhas.flat().some((l) => l.visible)], [0, true, false, false]);
});

test('você e os chefes ganham contorno; a horda comum não', () => {
  const c = cena([bicho(10), bicho(20, true), bicho(30)]);
  noModo(1, () => c.contraste.desenhar());
  assert.equal(c.contraste.linhas.filter((l) => l[0].visible).length, 2);
  assert.ok(c.contraste.linhas[0][0].depth < c.jogador.sprite.depth);
});

test('a tecla passa pelos quatro modos e avisa qual ficou', () => {
  const c = cena();
  noModo(1, () => {
    const vistos = [0, 1, 2, 3].map(() => { c.contraste.alternar(); return [opcoes.contraste, c.contraste.recado]; });
    assert.deepEqual(vistos, [2, 3, 0, 1].map((m) => [m, MODOS_DE_CONTRASTE[m].recado]));
    c.contraste.avancar(CONTRASTE.recado + 0.1);
    assert.equal(c.contraste.recado, '');
  });
});

test('no Vivo, com a tela cheia, as magias descem para baixo da horda quase com toda a cor, e voltam sem ficar trocando', () => {
  noModo(3, () => {
    const c = cena(Array.from({ length: 60 }, (_, i) => bicho(i)));
    const magia = c.children.add(peca(13)); const estrelas = c.children.add(Object.assign(peca(12.5), { porCima: true }));
    const passar = (s) => { for (let i = 0; i < s * 60; i++) c.contraste.avancar(1 / 60); c.contraste.desenhar(); };
    passar(1 / 60);
    assert.deepEqual([c.camada.depth, c.filtro.ligado, c.camada.list.includes(estrelas)], [CONTRASTE.camada, false, true], 'com a tela ainda vazia, tudo igual');
    passar(2);
    assert.deepEqual([c.camada.depth, c.filtro.ligado, c.camada.list], [CONTRASTE.vivo.camada, true, [magia]], 'as estrelas do inimigo tonto ficam por cima dele');
    assert.ok(c.filtro.alfa > CONTRASTE.magias && CONTRASTE.vivo.camada < 9.5, 'abaixo dos pedaços e da horda (10)');
    c.contraste.forca = (CONTRASTE.vivo.entra + CONTRASTE.vivo.sai) / 2;
    c.contraste.avancar(0);
    assert.ok(c.contraste.porBaixo, 'no meio do caminho, fica como estava');
    c.horda.vivos = [];
    passar(3);
    assert.deepEqual([c.camada.depth, c.filtro.ligado, c.camada.list.includes(estrelas)], [CONTRASTE.camada, false, true]);
  });
});
