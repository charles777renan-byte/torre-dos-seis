// "Com você": a lista de magias nas cartas de nível e na pausa, do primeiro minuto até a partida lotada.
import test from 'node:test';
import assert from 'node:assert/strict';
import { larguraDe } from '../src/arte/fonte.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { PODERES } from '../src/dados/poderes.js';
import { GOLPES } from '../src/dados/golpes.js';
import { AMULETOS } from '../src/dados/amuletos.js';
import { RELIQUIAS, LIMITE_DE_RELIQUIAS } from '../src/dados/reliquias.js';
import { LIMITE_DE_PACTOS } from '../src/dados/pactos.js';
import { RUPTURAS } from '../src/dados/rupturas.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Pausa } = await import('../src/cenas/Pausa.js');
const { Cartas } = await import('../src/cenas/Cartas.js');
const { PEDRA } = await import('../src/cenas/pecas.js');

/** Uma tela de mentira que anota textos, imagens e retângulos. */
function tela(Cena, campos) {
  const cena = Object.assign(Object.create(Cena.prototype), { textos: [], imagens: [], rets: [], cores: [], lados: [], piscam: [], itens: [], children: { bringToTop() {} } });
  const nova = (dados) => { const eu = new Proxy(dados, { get: (o, k) => (k in o ? o[k] : k === 'then' ? undefined : (...a) => {
    if (k === 'setText') { o.text = String(a[0]); o.width = larguraDe(o.text); }
    if (k === 'setOrigin') [o.origem] = a;
    if (k === 'fillStyle') cena.cores.push(a[0]);
    if (k === 'fillRect') cena.rets.push({ x: a[0], y: a[1], l: a[2], a: a[3] });
    return eu;
  }) }); return eu; };
  cena.add = new Proxy({}, { get: (_, tipo) => (x, y) => { const o = nova({ x, y, width: 0, height: 13, origem: 0 }); if (tipo === 'bitmapText') cena.textos.push(o); if (tipo === 'image') cena.imagens.push(o); return o; } });
  cena.g = cena.add.graphics();
  return Object.assign(cena, campos);
}
const dentro = (cena, [x1, y1, x2, y2], caso) => {
  for (const t of cena.textos) { const x = t.x - t.width * t.origem; assert.ok(x >= x1 && x + t.width <= x2 && t.y + 1 >= y1 && t.y + 12 <= y2, `${caso}: "${t.text}" sai do painel (${x}, ${t.y})`); }
  for (const i of cena.imagens) assert.ok(i.x - 8 >= x1 && i.x + 8 <= x2 && i.y - 8 >= y1 - 1 && i.y + 8 <= y2, `${caso}: um desenho sai do painel (${i.x}, ${i.y})`);
};

const LARGAS = ['cerca', 'magma', 'luz', 'gelo', 'fogo'];
const lotado = (quantas, muda = {}) => {
  const poderes = Object.fromEntries(LARGAS.slice(0, quantas).map((id) => [id, FUSOES[id] ? 3 : 5]));
  const e = Object.assign(criarEstado(), { nivel: 90, andar: 8, poderes, rupturas: Object.fromEntries(Object.keys(poderes).map((id) => [id, { id: 'trinca', nivel: 4 }])), reliquias: Object.fromEntries(Object.keys(RELIQUIAS).slice(0, 4).map((k) => [k, {}])), ...muda });
  if (quantas > 4) e.equipamento.efeitos.quinta = { forca: 1 };
  e.danoPorPoder = { ...Object.fromEntries(Object.keys(poderes).map((id, i) => [id, 100 - i * 15])), [GOLPES[e.heroi].id]: 40 };
  return e;
};

test('cartas: magias, relíquias e o quadro de baixo ficam no painel, com qualquer carta e quantas magias houver', () => {
  const cartas = [...Object.keys(PODERES).map((id) => ({ tipo: 'poder', id, nivel: 1 })), ...Object.keys(FUSOES).map((id) => ({ tipo: 'fusao', id })), { tipo: 'amuleto', id: 'anel' }];
  for (let n = 0; n <= 5; n++) for (const carta of [...cartas, ...(n ? Object.keys(RUPTURAS).flatMap((id) => [1, 4].map((nivel) => ({ tipo: 'ruptura', id, magia: LARGAS[n - 1], nivel }))) : [])]) {
    const cena = tela(Cartas, { jogo: { estado: lotado(n) } });
    cena.comVoce(cena.g, carta);
    dentro(cena, [16, 41, 152, 281], `${n} magias, ${carta.tipo} ${carta.id}`);
  }
});

test('cartas: nada escreve por cima do quadro da Ruptura', () => {
  for (const n of [1, 5]) for (const id of Object.keys(RUPTURAS)) {
    const cena = tela(Cartas, { jogo: { estado: lotado(n) } });
    cena.comVoce(cena.g, { tipo: 'ruptura', id, magia: LARGAS[0], nivel: 4 });
    const t = cena.textos.map((o) => ({ x: o.x - o.width * o.origem, y: o.y, l: o.width, texto: o.text }));
    t.forEach((a, i) => { for (const b of t.slice(i + 1)) assert.ok(a.x + a.l <= b.x || b.x + b.l <= a.x || a.y + 11 <= b.y || b.y + 11 <= a.y, `"${a.texto}" e "${b.texto}"`); });
    assert.equal(t.filter((o) => RUPTURAS[id].valores.map(RUPTURAS[id].mostra).includes(o.texto)).length, RUPTURAS[id].valores.length);
  }
});

test('cartas: magia nova aparece no primeiro espaço livre', () => {
  const nomes = (carta) => { const cena = tela(Cartas, { jogo: { estado: lotado(2) } }); cena.comVoce(cena.g, carta); return cena.textos.map((t) => t.text); };
  assert.equal(nomes({ tipo: 'poder', id: 'vento', nivel: 1 }).filter((t) => t === 'Espaço livre').length, 1);
  assert.ok(nomes({ tipo: 'poder', id: 'vento', nivel: 1 }).includes(PODERES.vento.nome));
  assert.equal(nomes({ tipo: 'amuleto', id: 'anel' }).filter((t) => t === 'Espaço livre').length, 2);
});

test('pausa: de zero a cinco magias, com a coleção vazia ou cheia, tudo cabe, nada se cobre e nenhuma casa fica achatada', () => {
  const item = (nome, nivel) => ({ nome, sobre: '', icone: 'x', cor: 0xffffff, nivel });
  const varios = (n, nome, nivel) => Array.from({ length: n }, () => item(nome, nivel));
  for (let n = 0; n <= 5; n++) for (const [tecnicas, pecas, tracos, reliquias, amuletos, pactos] of [[1, 0, 0, 0, 0, 0], [3, 4, 5, 4, 5, 1], [5, 4, 5, LIMITE_DE_RELIQUIAS, Object.keys(AMULETOS).length, LIMITE_DE_PACTOS]]) {
    const cena = tela(Pausa, { jogo: { estado: lotado(n) } });
    cena.poderes();
    assert.equal(cena.itens.length, n + 1, 'as magias e o golpe');
    [['Técnicas', varios(tecnicas, 't', 5)], ['Peças', varios(pecas, 'p')], ['Traços', varios(tracos, 'r')], ['Relíquias', varios(reliquias, 'q')], ['Amuletos', varios(amuletos, 'a', 5)], ['Pactos', varios(pactos, 'c')]].forEach(([t, lista], i) => cena.grupo(t, lista, i));
    const caso = `${n} magias, ${amuletos} amuletos, ${reliquias} relíquias e ${pactos} pactos`;
    dentro(cena, [16, 36, 254, 246], caso);
    cena.itens.forEach((q, i) => {
      assert.ok(q.x >= 16 && q.x + q.l <= 254 && q.y >= 57 && q.y + q.a <= 245, `${caso}: ${q.nome} sai do painel`);
      if (i > n) assert.ok(q.a >= 19 && Math.abs(q.l - q.a) <= 1, `${caso}: casa de ${q.l} por ${q.a}`);
      for (const o of cena.itens.slice(i + 1)) assert.ok(q.x + q.l <= o.x || o.x + o.l <= q.x || q.y + q.a <= o.y || o.y + o.a <= q.y, `${caso}: ${q.nome} encosta em ${o.nome}`);
    });
    const nomes = cena.textos.filter((t) => ['Técnicas', 'Peças', 'Traços', 'Relíquias', 'Amuletos', 'Pactos'].includes(t.text));
    for (const t of nomes) for (const q of cena.itens) assert.ok(t.x + t.width <= q.x || q.x + q.l <= t.x || t.y + 11 <= q.y || q.y + q.a <= t.y + 2, `${caso}: "${t.text}" encosta em ${q.nome}`);
  }
});

test('pausa: os blocos do nível acendem na conta certa', () => {
  const cena = tela(Pausa, { jogo: { estado: lotado(1) }, fimDasMagias: 137 });
  cena.grupo('Amuletos', [1, 3, 5].map((nivel) => ({ nome: 'a', sobre: '', icone: 'x', nivel })), 4);
  cena.itens.forEach((q, i) => { cena.rets.length = 0; cena.cores.length = 0; q.pintar(false); assert.equal(cena.cores.filter((c) => c === PEDRA.ouro).length, [1, 3, 5][i]); });
});

test('pausa: o nome e o caminho de toda fusão terminam antes da estrela', () => {
  for (const id of Object.keys(FUSOES)) {
    const [a, b] = FUSOES[id].par;
    const cena = tela(Pausa, { jogo: { estado: Object.assign(criarEstado(), { poderes: { [a]: 1, [b]: 1 } }) } });
    cena.fusoes();
    const meus = cena.textos.filter((t) => t.x === 308);
    assert.ok(meus.length >= 2);
    for (const t of meus) assert.ok(t.x + t.width <= 432, `"${t.text}" chega em ${t.x + t.width}`);
  }
});

test('pausa: o medidor enche com quem mais fere, e nome, cristais e número não se cobrem', () => {
  const estado = lotado(4);
  const cena = tela(Pausa, { jogo: { estado } });
  cena.poderes();
  const largura = (q) => { cena.rets.length = 0; q.pintar(false); return cena.rets[1].l; };
  const barras = cena.itens.map(largura);
  assert.equal(barras[0], 238);
  assert.ok(barras.every((l, i) => i === 0 || l < 238) && barras[1] > barras[2]);
  assert.ok(42 + Math.max(...[...Object.values(PODERES), ...Object.values(FUSOES), ...Object.values(GOLPES)].map((d) => larguraDe(d.nome))) <= 218 - 4 * 6, 'o nome mais largo termina antes de quatro cristais');
  assert.ok(244 - larguraDe('100%') >= 218);
});
