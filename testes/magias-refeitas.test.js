import test from 'node:test';
import assert from 'node:assert/strict';
import { PODERES } from '../src/dados/poderes.js';
import { CONTRASTE } from '../src/dados/contraste.js';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1, SCREEN: 4 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { PassoRelampago } = await import('../src/poderes/PassoRelampago.js');
const { GuardaDePedra } = await import('../src/poderes/GuardaDePedra.js');
const { Sequito } = await import('../src/poderes/Sequito.js');

const QUADRO = { width: 20, height: 18, cutWidth: 16, cutHeight: 14, realWidth: 20, realHeight: 18, data: { trim: true, spriteSourceSize: { x: 2, y: 3 } } };
function imagem(x, y, textura, quadro) {
  const s = { textura, quadro, frame: QUADRO, visible: false, scaleX: 1, scaleY: 1, x: 0, y: 0, depth: 0, isCropped: false, corte: null };
  const faz = { setDepth: (d) => { s.depth = d; }, setVisible: (v) => { s.visible = v; }, setPosition: (a, b) => { s.x = a; s.y = b; }, setY: (b) => { s.y = b; }, setScale: (k) => { s.scaleX = s.scaleY = k; }, setCrop: (...c) => { s.isCropped = c.length > 0; s.corte = c.length ? c : null; } };
  for (const n of ['setFrame', 'setFlipX', 'setRotation', 'setAlpha', 'setTint', 'destroy']) faz[n] = () => {};
  for (const n in faz) s[n] = (...a) => { faz[n](...a); return s; };
  return s;
}
const inimigo = (x, y = 0, mais) => ({ vivo: true, x, y, raio: 8, serie: 1, elite: false, tipo: { sombra: ['slime_s0'] }, ...mais });

function cena(vivos = []) {
  const c = { feridos: [], anims: [], cortes: [], aliados: [], add: { image: imagem }, jogador: { x: 0, y: 0 }, atributos: { aliados: 1 } };
  const perto = (x, y, r) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y));
  c.horda = { vivos, prender() {}, maisProximos: (x, y, r, n) => perto(x, y, r).slice(0, n), noCirculo: (x, y, r, f) => perto(x, y, r).forEach(f), maisDenso: () => vivos[0] ?? null };
  c.danificar = (e, dano) => c.feridos.push([e, dano]);
  const nada = () => {};
  c.efeitos = { anim: (nome, q, x, y, d) => c.anims.push({ nome, x, y, ...d }), corte: (...a) => c.cortes.push(a), raio: nada, imagem: nada, marcar: nada, fagulhas: nada, tremer: nada, sombras: { explode: nada, emitParticleAt: nada }, pedacos: { explode: nada } };
  return c;
}
const base = { recarga: 1, area: 1, dano: 1 };

test('Passo Relâmpago: um corte por salto, e no fim todos os alvos estouram juntos, sem ferir de novo', () => {
  const alvos = [30, 60, 90, 120, 150].map((x) => inimigo(x));
  const c = cena(alvos);
  const p = new PassoRelampago(c, PODERES.raio);
  p.espera = 0;
  const n = { ...PODERES.raio.niveis[0], alvos: 5 };
  p.avancar(0.01, n, base);
  assert.ok(p.corrente && !c.anims.length, 'enquanto ela salta, nada estoura');
  let feridos = 0;
  for (let i = 0; i < 60 && p.corrente; i++) { feridos = c.feridos.length; p.avancar(1 / 60, n, base); }
  const estouros = c.anims.filter((a) => a.nome === 'estouro_raio');
  assert.deepEqual(estouros.map((a) => a.x), alvos.map((e) => e.x));
  assert.deepEqual([c.cortes.length, c.feridos.length], [5, feridos]);
});

test('Guarda de Pedra: a rocha que rola levanta o chão atrás dela, e a Avalanche levanta menos', () => {
  const rolar = (caminho) => {
    const c = cena([inimigo(400)]);
    const g = new GuardaDePedra(c, PODERES.terra);
    g.caminho = caminho;
    assert.ok(g.arremessar());
    const [n] = PODERES.terra.niveis;
    for (let i = 0; i < 60; i++) g.rolar(g.rolando[0], 1 / 60, n, base);
    return [c.anims.filter((a) => a.nome === 'chao_ergue'), g.rolando[0]];
  };
  const [lajes, r] = rolar(null);
  assert.ok(lajes.length >= 8 && lajes.every((a) => a.x < r.x));
  assert.ok(new Set(lajes.map((a) => Math.sign(a.y + 6))).size === 2, 'dos dois lados do caminho');
  assert.ok(rolar({ leque: 0.4 })[0].length <= lajes.length / 2);
});

test('Séquito: o soldado sai do poço aos poucos e fica inteiro no fim', () => {
  const c = cena();
  const s = new Sequito(c, PODERES.sombra);
  s.contagem = s.nivel.abates - 1;
  s.aoAbater(inimigo(50, 20));
  assert.deepEqual(c.anims.map((a) => [a.nome, a.x]), [['poco_sombra', 50]]);
  const { sprite } = s.soldados[0];
  const altos = [];
  for (let i = 0; i < 40; i++) { s.avancar(1 / 60, s.nivel, base); s.desenhar(i / 60); altos.push(sprite.isCropped ? sprite.corte[3] : 99); }
  assert.ok(altos[0] < 6 && altos.every((a, i) => !i || a >= altos[i - 1]), 'só cresce');
  assert.equal(sprite.isCropped, false);
});

test('as formas finas ficam acima da horda e fora do que o contraste clareia', () => {
  assert.ok(CONTRASTE.nitida > 11.2 && CONTRASTE.nitida < CONTRASTE.de, 'os chefes ficam em 11');
  const g = new GuardaDePedra(cena(), PODERES.terra);
  assert.ok([...g.blocos, ...g.rolando].every((b) => b.sprite.depth === CONTRASTE.nitida && b.sprite.textura === 'rocha_viva'));
});
