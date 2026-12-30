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
import { abreviado, danoEmNumero } from '../src/sistemas/numeros.js';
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

test('a partir de 100 mil a vida é abreviada, cada lado no seu tamanho', () => {
  const ler = (vida, vidaMax) => vidaEmNumero({ parteDaVida: vida / vidaMax, vidaDaBarra: vidaMax });
  assert.equal(ler(25730, 62000), '25.730 / 62.000');
  assert.equal(ler(99999, 99999), '99.999 / 99.999');
  assert.equal(ler(100000, 100000), '100 mil / 100 mil');
  assert.equal(ler(48000, 130000), '48.000 / 130 mil');
  assert.equal(ler(189720, 612e6), '189,7 mil / 612 mi');
  assert.equal(ler(5518800000, 7560000000), '5,5 bi / 7,6 bi');
  assert.equal(ler(3, 2.5e12), '3 / 2,5 tri');
  assert.equal(ler(999999, 999999), '1 mi / 1 mi', 'nunca 1.000 mil');
  assert.equal(ler(999999, 1e6), '999,9 mil / 1 mi');
  assert.equal(abreviado(999999999, 1e5, Math.ceil), '1 bi');
});

test('ferido nunca parece cheio, vivo nunca é zero, e a vida que desce nunca sobe no número', () => {
  const valor = (t) => { const [n, nome] = t.split(' '); return Number(n.replaceAll('.', '').replace(',', '.')) * ({ mil: 1e3, mi: 1e6, bi: 1e9, tri: 1e12 }[nome] ?? 1); };
  for (const cheia of [99999, 100000, 100050, 104000, 130000, 999960, 1e6, 1234567, 612e6, 999999999, 7.56e9, 3.3e12]) {
    const partes = [1, ...[1, 2, 40, 900].map((n) => 1 - n / cheia), ...Array.from({ length: 400 }, (_, i) => 1 - (i + 1) / 401), 0.5 / cheia];
    let antes = Infinity;
    for (const parte of partes.sort((a, b) => b - a)) {
      const [atual, total] = vidaEmNumero({ parteDaVida: parte, vidaDaBarra: cheia }).split(' / ');
      assert.doesNotMatch(`${atual} ${total}`, /\d\.\d{3} (mil|mi|bi)|,0|,\d\d/);
      if (parte === 1) assert.equal(atual, total); else assert.ok(valor(atual) < valor(total), `${atual} de ${total}`);
      assert.ok(valor(atual) > 0 && valor(atual) <= antes);
      antes = valor(atual);
    }
  }
});

test('o número da vida cabe na barra em todo tamanho, inteiro ou abreviado', () => {
  for (const u of lugares) for (const n of ['99.999 / 99.999', '999,9 mil / 999,9 mil', '9.999,9 tri / 9.999,9 tri']) assert.ok(larguraDe(n) <= u.barraDoChefe * 2 - 12, u.nome);
});

test('o dano da luta abrevia a partir de 10 mil, e o da tela de fim a partir de 100 mil', () => {
  assert.deepEqual([0.6, 84.4, 9999.4, 9999.6, 12345, 100000, 999999, 1234567, 5.55e9].map(danoEmNumero), ['1', '84', '9.999', '10 mil', '12,3 mil', '100 mil', '999,9 mil', '1,2 mi', '5,5 bi']);
  assert.deepEqual([12345, 99999, 100000, 1234567].map((n) => abreviado(n)), ['12.345', '99.999', '100 mil', '1,2 mi']);
});
