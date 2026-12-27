import test from 'node:test';
import assert from 'node:assert/strict';
import { FUSOES } from '../src/dados/fusoes.js';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
const { RosaDeRubi } = await import('../src/poderes/RosaDeRubi.js');

const D = FUSOES.rosa;
const A = { dano: 1, area: 1, recarga: 1 };

/** Uma rosa e uma horda parada, com tudo o que ela pede da cena. */
function luta(inimigos, nivel = 3) {
  const imagem = new Proxy({}, { get: () => () => imagem });
  const vivos = inimigos.map(([x, y, mais], i) => ({ serie: i + 1, vivo: true, x, y, raio: 8, ...mais }));
  const c = { golpes: [], curas: 0, presos: new Set(), jogador: { x: 0, y: 0 }, add: { image: () => imagem }, efeitos: { anim() {} }, vivos };
  c.horda = {
    noCirculo: (x, y, r, f) => { for (const e of vivos) if (e.vivo && Math.hypot(e.x - x, e.y - y) <= r + e.raio) f(e); },
    maisDenso: () => vivos.find((e) => e.vivo) ?? null,
    prender: (e) => c.presos.add(e.serie),
  };
  c.curarPontos = (n) => { c.curas += n; };
  c.danificar = (e, dano) => c.golpes.push({ e, dano });
  c.rosa = new RosaDeRubi(c, D);
  c.n = D.niveis[nivel - 1];
  c.andar = (t, cada = () => {}) => { for (let i = 0; i < Math.round(t * 60); i++) { c.rosa.avancar(1 / 60, c.n, A); cada(); } };
  return c;
}
const emPe = (c) => c.rosa.rosas.filter((r) => r.t > 0);
const voando = (c) => c.rosa.petalas.filter((p) => p.t > 0);

test('a rosa nasce no caminho da horda, espera armada e só explode quando alguém pisa', () => {
  const c = luta([[140, 0]]);
  c.andar(1.2);
  const [r] = emPe(c);
  assert.ok(r.x > 0 && r.x < 140 && Math.hypot(r.x, r.y) <= D.longe + 1);
  c.jogador.x = r.x; c.jogador.y = r.y;
  c.rosa.espera = 99;
  c.andar(1);
  assert.deepEqual([emPe(c).length, c.golpes.length, c.curas], [1, 0, 0], 'você pode passar por cima dela');
  Object.assign(c.vivos[0], { x: r.x, y: r.y });
  c.rosa.avancar(1 / 60, c.n, A);
  assert.deepEqual([emPe(c).length, c.curas, c.presos.size], [0, D.cura, 1]);
  assert.ok(c.golpes.length >= 1);
});

test('sem ninguém, a rosa murcha quieta, e nunca há mais que o limite no chão', () => {
  const c = luta([[140, 0]]);
  let maior = 0;
  c.andar(D.recarga * 12, () => { maior = Math.max(maior, emPe(c).length); });
  assert.equal(maior, c.n.rosas);
  c.vivos[0].vivo = false;
  c.andar(D.dura + 0.5);
  assert.deepEqual([emPe(c).length, c.golpes.length], [0, 0]);
});

test('a pétala que acerta se parte em duas menores e mais fracas, até o limite do nível', () => {
  for (const nivel of [1, 2, 3]) {
    // Uma fileira de alvos grandes: tudo o que voa acerta alguém.
    const c = luta(Array.from({ length: 40 }, (_, i) => [30 + i * 12, 0, { raio: 60 }]), nivel);
    c.rosa.espera = 99;
    c.rosa.soltar(0, 0, 0, 0, null);
    c.andar(3);
    const forcas = c.golpes.map((g) => +(g.dano / c.n.dano).toFixed(4));
    const conta = {};
    for (const f of forcas) conta[f] = (conta[f] ?? 0) + 1;
    const esperado = Object.fromEntries(Array.from({ length: c.n.vezes + 1 }, (_, v) => [+(D.menor ** v).toFixed(4), 2 ** v]));
    assert.deepEqual(conta, esperado, `nível ${nivel}`);
    assert.equal(voando(c).length, 0);
  }
});

test('as divisões não voltam a ferir quem a pétala mãe já cortou: num alvo só, cada uma acerta uma vez', () => {
  const c = luta([[20, 0, { raio: 40 }]]);
  c.rosa.espera = 99;
  c.rosa.soltar(0, 0, 0, 0, null);
  c.andar(2);
  assert.equal(c.golpes.length, 1);
});

test('nem a horda mais cheia passa do limite de pétalas', () => {
  const c = luta(Array.from({ length: 300 }, (_, i) => [(i % 20) * 14 - 140, Math.floor(i / 20) * 14 - 105]));
  let maior = 0;
  c.andar(8, () => { maior = Math.max(maior, voando(c).length); });
  assert.ok(maior > 20 && maior <= c.rosa.petalas.length, String(maior));
});
