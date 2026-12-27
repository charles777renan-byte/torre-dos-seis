// As marcas que Jogo e Horda leem na ficha ("t.rebites", "t.porGolpe"...) não podem ter o nome de um golpe de chefe: com o nome repetido, a vida dele vira NaN.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CHEFES } from '../src/dados/chefes.js';
import { INIMIGOS } from '../src/dados/inimigos.js';

const ler = (f) => readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');

test('nenhum chefe tem, por acaso, uma marca de inimigo', () => {
  const horda = /moduloDe\(t\) \{([^}]*)\}/.exec(ler('entidades/Horda.js'))[1];
  const marcas = new Set([...horda.matchAll(/\bt\.(\w+)/g)].map((m) => m[1]));
  for (const m of ler('cenas/Jogo.js').matchAll(/\be\.tipo\.(\w+)/g)) marcas.add(m[1]);
  // Estas os chefes têm de propósito; "sopro" já vem com !t.chefe.
  for (const ok of ['chefe', 'sopro', 'som', 'queda', 'raro', 'daLava', 'voa', 'vida', 'dano', 'raio', 'nome', 'energia', 'sobe']) marcas.delete(ok);
  assert.ok(marcas.has('rebites') && marcas.has('porGolpe') && marcas.has('pavio'), [...marcas].join());
  for (const [id, c] of Object.entries(CHEFES)) for (const m of marcas) assert.equal(c[m], undefined, `${id}.${m}`);
});

test('quem tem limite de dano por golpe o traz em número', () => {
  for (const [id, f] of [...Object.entries(CHEFES), ...Object.entries(INIMIGOS)]) assert.ok(['undefined', 'number'].includes(typeof f.porGolpe), id);
});
