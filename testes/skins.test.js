import test from 'node:test';
import assert from 'node:assert/strict';
import { SKINS, skinDaConquista, skinsDe } from '../src/dados/skins.js';
import { CONQUISTAS } from '../src/dados/conquistas.js';
import { JOGAVEIS } from '../src/dados/herois.js';
import { LOJA } from '../src/dados/loja.js';
import { VESTIARIO, paletaDaSkin, quadrosDaSkin } from '../src/arte/vestir.js';
import { arrumar } from '../src/arte/gerar.js';
import { montarDesenhos } from '../src/arte/desenhos.js';
import { PALETA } from '../src/arte/paleta.js';
import { carregar, ensaiar, mudarColecao, receberConquistas, travarProgresso, vestir } from '../src/sistemas/salvamento.js';
import { comprarSkin, impedimentoDaSkin, skinVestida, temSkin } from '../src/sistemas/skins.js';

const CHAVE = 'acorde.progresso';
const gaveta = (inicio) => { const m = new Map(inicio ? [[CHAVE, JSON.stringify({ versao: 1, ...inicio })]] : []); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const comMoedas = (moedas, mais = {}) => gaveta({ herois: { nagi: 1 }, colecao: { ...carregar(gaveta()).colecao, moedas }, ...mais });

test('sete skins por herói: quatro na loja, de 300 a 2.500, e três só por conquista', () => {
  for (const h of JOGAVEIS) {
    const ids = skinsDe(h);
    assert.equal(ids.length, 7, h);
    assert.deepEqual(ids.map((id) => SKINS[id].preco).filter(Boolean), [300, 700, 1400, 2500], h);
    assert.equal(ids.filter((id) => SKINS[id].conquista).length, 3, h);
    for (const id of ids) {
      const s = SKINS[id];
      assert.ok(Boolean(s.preco) !== Boolean(s.conquista), `${id}: loja ou conquista, nunca os dois`);
      assert.ok(s.nome && s.texto && Number.isInteger(s.cor) && (!s.preco || s.fala), id);
      if (s.conquista) assert.deepEqual(CONQUISTAS[s.conquista].premio, { skin: h }, id);
    }
  }
  // Toda conquista que promete uma skin entrega uma.
  for (const c of Object.values(CONQUISTAS)) assert.equal(Boolean(c.premio.skin), Boolean(skinDaConquista(c.id)), c.id);
  assert.equal(new Set(Object.values(SKINS).map((s) => s.nome)).size, 7 * JOGAVEIS.length);
  assert.ok(LOJA.precos.at(-1) >= 2500);
});

const igual = (a, b) => a.length === b.length && a.every((l, y) => l.every((c, x) => c === b[y][x]));
for (const h of JOGAVEIS) {
  test(`skins de ${h}: todas as poses, na mesma tela, só com cores conhecidas e sem parecer perigo`, () => {
    assert.deepEqual(Object.keys(VESTIARIO[h].skins), skinsDe(h), 'cada skin tem o seu desenho');
    const base = Object.fromEntries(Object.entries(montarDesenhos()).filter(([n]) => n.startsWith(`${h}_`) && !/_(preso|acorda)_|_retrato$/.test(n))); // sem as cenas do resgate, que só existem na roupa de sempre
    for (const id of skinsDe(h)) {
      const q = quadrosDaSkin(h, id);
      const cores = paletaDaSkin(h, id);
      assert.deepEqual(Object.keys(q).sort(), Object.keys(base).sort(), id);
      let vermelho = 0;
      let borda = 0;
      const usadas = new Set();
      for (const [nome, m] of Object.entries(q)) {
        assert.ok(m.length === 76 && m[0].length === 76, `${id} ${nome}`);
        assert.ok(!igual(m, base[nome]), `${id} ${nome}: igual à roupa de sempre`);
        m.forEach((l, y) => l.forEach((c, x) => {
          if (c === '.') return;
          usadas.add(c);
          if (c === 'r' || c === 'R' || c === 'q') vermelho++;
          if (x < 1 || y < 1 || x > 74 || y > 74) borda++;
        }));
      }
      for (const c of usadas) assert.match(cores[c] ?? '', /^#[0-9a-f]{6,8}$/, `${id}: cor ${c}`);
      // O pano vermelho é o que diz "este é você" no meio de 300 inimigos.
      assert.ok(vermelho / Object.keys(q).length > 25, `${id}: pouco vermelho, ${vermelho / Object.keys(q).length}`);
      assert.deepEqual(['r', 'R', 'q', 'K'].map((c) => cores[c]), ['r', 'R', 'q', 'K'].map((c) => PALETA[c]), id);
      assert.ok(borda < 40, `${id}: ${borda} pontos na beira da tela`);
      // Rosa vivo é só dos ataques inimigos.
      for (const c of Object.values(VESTIARIO[h].skins[id].cores)) {
        const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
        assert.ok(!(r > 200 && b > 110 && g < b - 40 && b < r), `${id}: ${c} parece perigo`);
      }
      const lugares = arrumar(q, 512);
      assert.ok(lugares.every(({ p, r }) => p.x + r.l < 512 && p.y + r.a < 1024), id);
    }
  });
}

test('comprar gasta uma vez, já veste e conta como compra', () => {
  const g = comMoedas(1000);
  const comprar = (id) => mudarColecao((c) => comprarSkin(c, id), g, 'compras').feito;
  assert.equal(impedimentoDaSkin(carregar(g), 'cavaleira'), 'moedas');
  assert.equal(impedimentoDaSkin(carregar(g), 'sol'), 'conquista');
  assert.ok(!comprar('cavaleira') && !comprar('sol'));
  assert.ok(comprar('bruxa'));
  let p = carregar(g);
  assert.deepEqual([p.colecao.moedas, p.colecao.skins, skinVestida(p, 'asahi'), skinVestida(p, 'nagi'), p.vida.compras], [300, { bruxa: 1 }, 'bruxa', null, 1]);
  assert.ok(!comprar('bruxa'), 'a mesma não se compra de novo');
  assert.ok(comprar('chuva'));
  p = carregar(g);
  assert.deepEqual([p.colecao.moedas, p.colecao.veste], [0, { asahi: 'bruxa', nagi: 'chuva' }]);
});

test('vestir só o que é seu, no herói certo, e voltar à roupa de sempre', () => {
  const g = comMoedas(700);
  mudarColecao((c) => comprarSkin(c, 'bruxa'), g);
  assert.ok(!vestir('nagi', 'bruxa', g) && !vestir('asahi', 'sol', g) && !vestir('asahi', 'inventada', g));
  assert.equal(skinVestida(carregar(g), 'asahi'), 'bruxa');
  assert.ok(vestir('asahi', null, g));
  assert.deepEqual(carregar(g).colecao.veste, {});
  assert.ok(vestir('asahi', 'bruxa', g));
});

test('skin de conquista: só depois de receber o prêmio, e quem recebeu antes de as skins existirem já tem', () => {
  const g = comMoedas(0, { conquistas: { feitas: { asahiSol: 1, nagiVento: 2 }, marcas: {} } });
  assert.ok(!temSkin(carregar(g), 'sol') && temSkin(carregar(g), 'ventania'));
  assert.ok(!vestir('asahi', 'sol', g));
  receberConquistas(['asahiSol'], g);
  assert.ok(vestir('asahi', 'sol', g) && vestir('nagi', 'ventania', g));
  assert.deepEqual(carregar(g).colecao.veste, { asahi: 'sol', nagi: 'ventania' });
});

test('salvamento estragado ou antigo não trava nem dá skin de graça', () => {
  for (const colecao of [undefined, { moedas: 5 }, { moedas: 5, skins: 3, veste: 'x' }, { moedas: 5, skins: { inventada: 1, toString: 1 }, veste: { asahi: 'sol', nagi: 'bruxa', constructor: 'bruxa' } }, { skins: null, veste: null }, { skins: { sol: 1, nevasca: 'nao', bruxa: -3, dragoa: {}, cavaleira: true }, veste: { asahi: 'sol' } }, { veste: { asahi: ['bruxa'] } }]) {
    const p = carregar(gaveta({ colecao }));
    assert.deepEqual([p.colecao.skins, p.colecao.veste], [{}, {}], JSON.stringify(colecao));
  }
});

test('a sala de testes não mexe no guarda-roupa de verdade', () => {
  const g = comMoedas(5000);
  const antes = g.getItem(CHAVE);
  // Na sala, as raras podem ficar soltas; a mesma marca no progresso de verdade não vale nada.
  const solta = ensaiar(0, g, (p) => { p.colecao.skins.sol = 1; });
  assert.ok(temSkin(carregar(solta), 'sol') && vestir('asahi', 'sol', solta));
  g.setItem('x', solta.getItem());
  assert.ok(!temSkin(carregar({ getItem: () => g.getItem('x') }), 'sol'));
  travarProgresso(true);
  try {
    assert.ok(mudarColecao((c) => comprarSkin(c, 'dragoa'), g).feito);
    assert.equal(g.getItem(CHAVE), antes);
    const falsa = ensaiar(9999, g);
    mudarColecao((c) => comprarSkin(c, 'dragoa'), falsa, 'compras');
    assert.ok(vestir('asahi', null, falsa));
    assert.deepEqual([carregar(falsa).colecao.skins, carregar(falsa).colecao.veste, carregar(falsa).colecao.moedas], [{ dragoa: 1 }, {}, 7499]);
    assert.equal(g.getItem(CHAVE), antes);
  } finally { travarProgresso(false); }
});
