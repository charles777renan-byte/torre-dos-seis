import test from 'node:test';
import assert from 'node:assert/strict';
import { TELA, TAMANHOS, lugaresDaInterface, nitidez, tremorDe } from '../src/sistemas/tela.js';
import { lerOpcoes, opcoes } from '../src/sistemas/opcoes.js';
import { pontoDaSeta } from '../src/cenas/radar.js';
import { larguraDe } from '../src/arte/fonte.js';
import { CHEFES } from '../src/dados/chefes.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { ANDARES, GELEIRAS_ALTAS } from '../src/dados/andares/index.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { FAIXAS_DO_FORTE } from '../src/entidades/MomentosDoForte.js';
import { FAIXAS_DO_NINHO } from '../src/entidades/Ninho.js';
import { DICAS } from '../src/dados/dicas.js';
import { vidaEmNumero } from '../src/cenas/ui.js';
import { quebrar } from '../src/sistemas/mudancas.js';

const lugares = TAMANHOS.map(({ nome, escala }) => ({ nome, ...lugaresDaInterface(TELA.width / escala, TELA.height / escala) }));

test('o tamanho salvo só vale se for um dos três, e o padrão é o Normal', () => {
  const ler = (o) => lerOpcoes({ getItem: () => JSON.stringify(o) }).tamanho;
  assert.deepEqual([ler({}), ler({ tamanho: 0 }), ler({ tamanho: 2 })], [1, 0, 2]);
  for (const v of [3, -1, '2', null, 1.5, [0]]) assert.equal(ler({ tamanho: v }), 1);
  assert.equal(TAMANHOS[1].escala, 1);
  for (const { escala } of TAMANHOS) assert.ok(Math.abs(escala * 3 - Math.round(escala * 3)) < 1e-9, 'pontos inteiros na tela nítida');
});

test('no tamanho Normal tudo fica onde sempre esteve', () => {
  const n = lugares[1];
  assert.deepEqual([n.direita, n.radarX, n.base, n.faixa, n.barraDoChefe], [630, 597, 338, 239, 162]);
  assert.deepEqual(n.zonas, [[0, 0, 142, 178], [140, 0, 500, 68], [548, 0, 640, 104], [240, 288, 400, 360]]);
});

test('em cada tamanho, as partes da interface não se cobrem e o herói fica à vista', () => {
  for (const u of lugares) {
    assert.ok(u.meio - u.barraDoChefe >= 134 && u.meio + u.barraDoChefe <= u.radarX - 34, `${u.nome}: barra do chefe`);
    assert.ok(u.faixa >= u.a / 2 + 22, `${u.nome}: a faixa não cobre o herói`);
    assert.ok(u.faixa + 45 <= u.base - 40, `${u.nome}: a faixa não cobre as habilidades`);
    for (const { nome } of Object.values(CHEFES)) assert.ok(larguraDe(nome) <= u.barraDoChefe * 2 + 12, `${u.nome}: ${nome}`);
  }
});

test('todo aviso da luta cabe na largura, até no tamanho Grande', () => {
  const l = lugares[2].l;
  const faixas = [
    ...Object.values(ANDARES).map((a) => [`Andar ${a.numero}: ${a.nome}`, a.texto]),
    ...Object.values(CHEFES).flatMap((c) => [[`${c.nome}, ${c.titulo}`, c.fala], ['O guardião desperta em 10 s', `${c.nome}, ${c.titulo}`], [`${c.nome} caiu`, '+240 moedas. Escolha a Fonte ou o Baú e suba a escadaria']]),
    ...Object.values(EVENTOS).map((e) => [`${e.nome} em 10 s`, e.texto, e.favorece]),
    ...GELEIRAS_ALTAS.map((a) => [`Andar 8: ${a.nome}`, a.texto]),
    ...GELEIRAS_ALTAS.flatMap((a) => Object.entries(a.avisos ?? {}).map(([id, t]) => [`${EVENTOS[id].nome} em 10 s`, t, EVENTOS[id].favorece])),
    ...Object.values(INIMIGOS).filter((d) => d.faixa).map((d) => d.faixa.slice(0, 2)),
    ...[...Object.values(FAIXAS_DO_FORTE), ...Object.values(FAIXAS_DO_NINHO)].map((f) => f.slice(0, 2)),
    ...Object.values(CHEFES).flatMap((c) => (c.fases ?? []).filter((f) => f?.titulo).map((f) => [f.titulo, f.texto])),
    ['A torre está quieta', 'O bloco se abriu'],
    ['Fúria da torre', 'Os monstros ficam mais fortes e rápidos a cada minuto'],
  ];
  for (const [titulo, texto, favorece] of faixas) {
    const larga = Math.max(larguraDe(titulo) * 2, larguraDe(texto ?? '')) + 28 + (favorece ? 40 : 0);
    assert.ok(larga <= l, `${titulo}: ${larga} de ${l}`);
  }
  for (const d of Object.values(DICAS)) for (const { a, base, faixa } of lugares) {
    if (typeof d !== 'string') continue;
    assert.ok(faixa + 19 + quebrar(d, l - 48).length * 14 + 8 <= base - 40, `${d} (${a})`);
  }
});

test('as setas da borda ficam dentro da tela e fora da interface nos três tamanhos', () => {
  for (const { nome, l, a, zonas } of lugares) for (let i = 0; i < 360; i++) {
    const g = (i / 180) * Math.PI;
    const p = pontoDaSeta(Math.cos(g) * 1500, Math.sin(g) * 1500, l, a, zonas);
    assert.ok(p.x >= 0 && p.x <= l && p.y >= 0 && p.y <= a);
    assert.ok(!zonas.some(([x1, y1, x2, y2]) => p.x > x1 + 1 && p.x < x2 - 1 && p.y > y1 + 1 && p.y < y2 - 1), `${nome}, ${i} graus: ${p.x}, ${p.y}`);
  }
});

test('o tremor anda os mesmos pontos nos três tamanhos', () => {
  const era = opcoes.tamanho;
  for (const t of [0, 1, 2]) {
    opcoes.tamanho = t;
    const k = nitidez();
    // O Phaser: força vezes a largura da câmera, vezes a lente, sobre uma matriz já ampliada. Dividir por k volta a pontos do jogo.
    assert.ok(Math.abs((tremorDe(4 / 640) * TELA.width * k * k * k) / k - 4) < 1e-9, TAMANHOS[t].nome);
  }
  opcoes.tamanho = era;
});

test('em Normal e em Pequena, a coluna cheia termina antes da faixa', () => {
  const fim = 75 + 30 + 25 + 25 + 25 + 1 + 18; // técnicas, relíquias, regras, alvo e missão
  assert.ok(fim <= lugares[0].faixa && fim <= lugares[1].faixa);
});

test('a barra do chefe diz a vida em número, sem zero com ele de pé, sem negativo e sem passar da cheia', () => {
  const ler = (vida, vidaMax) => vidaEmNumero({ parteDaVida: vida / vidaMax, vidaDaBarra: vidaMax });
  assert.equal(ler(30000, 30000), '30.000 / 30.000');
  assert.equal(ler(12449.2, 30000), '12.450 / 30.000');
  assert.equal(ler(0.2, 30000), '1 / 30.000');
  assert.equal(ler(-900, 30000), '0 / 30.000');
  assert.equal(ler(9100.4, 9100.4), '9.101 / 9.101');
  for (let v = 1; v < 3000; v++) assert.equal(ler(v, 2999.5), `${v < 1000 ? v : `${Math.floor(v / 1000)}.${String(v % 1000).padStart(3, '0')}`} / 3.000`);
});

test('o número da vida cabe na barra em todo tamanho, até na casa dos bilhões', () => {
  for (const u of lugares) assert.ok(larguraDe('9.999.999.999 / 9.999.999.999') <= u.barraDoChefe * 2 - 12, u.nome);
});
