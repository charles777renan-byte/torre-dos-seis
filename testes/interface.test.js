import test from 'node:test';
import assert from 'node:assert/strict';
import { alisar, mapaDaLetra, montarGlifos, larguraDe, ALTURA } from '../src/arte/fonte.js';
import { lerOpcoes } from '../src/sistemas/opcoes.js';
import { extrasPara, resumoDoValor, valoresDaPeca, temNovidade, novaPeca, colecaoInicial, numeroDoValor, nomeDoValor } from '../src/sistemas/equipamentos.js';
import { MODELOS, RARIDADE_MAXIMA, NIVEL_MAX_PECA } from '../src/dados/equipamentos.js';
import { ESPECIAIS } from '../src/dados/especiais.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';
import { EMBLEMAS } from '../src/dados/emblemas.js';
import { TRACOS } from '../src/dados/tracos.js';
import { pontosDoRadar, pontoDaSeta } from '../src/cenas/radar.js';

const guarda = (texto = null) => ({ getItem: () => texto, setItem() {} });

test('alisar dobra o desenho, apara só as pontas de um bloco e arredonda uma escada', () => {
  const bloco = alisar({ l: 2, a: 2, p: new Uint8Array([1, 1, 1, 1]) });
  assert.deepEqual([bloco.l, bloco.a, bloco.p.reduce((s, v) => s + v)], [4, 4, 12]);
  const escada = { l: 3, a: 3, p: new Uint8Array([1, 0, 0, 1, 1, 0, 1, 1, 1]) };
  assert.notDeepEqual([...alisar(escada).p], [...escada.p].flatMap((v) => [v, v, v, v]));
});

test('toda letra existe nos três tamanhos e guarda tinta', () => {
  for (const [letra, g] of Object.entries(montarGlifos())) {
    for (const e of [1, 2, 4]) {
      const m = mapaDaLetra(g, e);
      assert.deepEqual([m.l, m.a], [g.largura * e, ALTURA * e], letra);
      assert.equal(m.p.some(Boolean), g.pontos.length > 0, `${letra} no tamanho ${e}`);
    }
  }
});

test('opções salvas antes da Festa continuam valendo', () => {
  const o = lerOpcoes(guarda('{"musica":2,"efeitos":0,"som":false,"tremor":false}'));
  assert.deepEqual([o.musica, o.efeitos, o.som, o.tremor, o.festa], [2, 0, false, false, true]);
  assert.equal(lerOpcoes(guarda('{"festa":false}')).festa, false);
});

test('nomes e valores de toda peça cabem no painel da preparação', () => {
  const ESPACO = 124;
  for (const [id, m] of Object.entries(MODELOS)) {
    assert.ok(larguraDe(m.nome) <= ESPACO, m.nome);
    for (const raridade of m.fixa ? [m.fixa] : Array.from({ length: RARIDADE_MAXIMA + 1 }, (_, i) => i)) {
      for (const extra of [null, ...(m.fixa || !raridade ? [] : extrasPara(id))]) {
        const v = valoresDaPeca({ modelo: id, raridade, nivel: NIVEL_MAX_PECA, extra });
        for (const q of [...v.ganha, ...v.paga, ...(v.extra ? [v.extra] : [])]) {
          const t = resumoDoValor(q, id);
          assert.ok(larguraDe(t) <= ESPACO, `${t}: ${larguraDe(t)}`);
          assert.ok(t.includes(numeroDoValor(q).replace(/^\+/, '')) && !t.includes('undefined'), t);
        }
      }
    }
  }
  for (const e of Object.values(ESPECIAIS)) assert.ok(larguraDe(e.nome) <= 83, e.nome);
});

test('o aviso do Arsenal só acende quando há o que fazer', () => {
  const c = colecaoInicial();
  assert.equal(temNovidade(c, 'asahi'), false);
  assert.equal(temNovidade({ ...c, moedas: 9999 }, 'asahi'), true);
  for (let i = 0; i < 2; i++) novaPeca(c, 'raiz', 0);
  assert.equal(temNovidade(c, 'asahi'), true, 'duas livres da mesma raridade já dão uma forja');
});

test('o radar põe cada alvo no lugar certo e esquece quem está longe', () => {
  const eu = { x: 100, y: 50 };
  const ver = (alvo) => pontosDoRadar(eu, [alvo], 420, 28)[0];
  assert.deepEqual([ver({ x: 100, y: 50 }).x, ver({ x: 100, y: 50 }).y], [0, 0]);
  assert.deepEqual([ver({ x: 310, y: 50 }).x, ver({ x: 310, y: 50 }).y], [14, 0]);
  assert.equal(ver({ x: 900, y: 50 }), undefined);
  const preso = ver({ x: 100, y: -5000, fixo: true });
  assert.ok(Math.abs(preso.y + 25) < 1e-9 && preso.x === 0, 'chefes e baús longe ficam na beirada');
});

test('as setas da borda só aparecem para quem está fora e nunca caem sobre a interface', () => {
  assert.equal(pontoDaSeta(100, 50, 640, 360), null);
  const zonas = [[0, 0, 142, 178], [140, 0, 500, 68], [548, 0, 640, 104], [240, 288, 400, 360]];
  for (let i = 0; i < 360; i++) {
    const a = (i / 180) * Math.PI;
    const p = pontoDaSeta(Math.cos(a) * 900, Math.sin(a) * 900, 640, 360, zonas);
    assert.ok(p.x >= 0 && p.x <= 640 && p.y >= 0 && p.y <= 360);
    assert.ok(!zonas.some(([x1, y1, x2, y2]) => p.x > x1 + 1 && p.x < x2 - 1 && p.y > y1 + 1 && p.y < y2 - 1), `${i} graus caiu em ${p.x}, ${p.y}`);
  }
});

test('todo valor de peça tem nome, número e resumo que cabem no Arsenal', () => {
  for (const [modelo, m] of Object.entries(MODELOS)) for (const raridade of m.fixa ? [m.fixa] : [0, 1, 2, 3, 4, 5]) for (const extra of m.fixa ? [null] : extrasPara(modelo)) {
    const { ganha, paga, extra: e } = valoresDaPeca({ modelo, raridade, nivel: 10, extra });
    for (const v of [...ganha, ...paga, ...(e ? [e] : [])]) {
      const nome = nomeDoValor(v, modelo);
      assert.ok(!/undefined|NaN/.test(nome + numeroDoValor(v) + resumoDoValor(v, modelo)), `${modelo}: ${nome}`);
      assert.ok(larguraDe(nome) + larguraDe(numeroDoValor(v)) < 168, `${nome} encosta no número`);
    }
  }
  assert.equal(resumoDoValor(['sorteios', 3], 'ferreiro'), '+3 trocas de cartas');
  assert.equal(resumoDoValor(['banimentos', 1], 'escriba'), '+1 banimento');
});

test('nomes de peças, fusões e itens cabem nas páginas do Arsenal e do Grimório', () => {
  for (const { nome } of Object.values(MODELOS)) assert.ok(larguraDe(nome) <= 176, nome);
  for (const { nome } of [MODELOS, FUSOES, TRACOS, EMBLEMAS, RELIQUIAS, ESPECIAIS].flatMap(Object.values)) assert.ok(larguraDe(nome) * 2 <= 290, nome);
});
