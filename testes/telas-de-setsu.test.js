// As telas com a terceira heroína e com os seis que o jogo terá: as conquistas de cada um, a sala de testes, o Grimório, a Loja e a cena em que Setsu acorda.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ESPECIAIS } from '../src/dados/especiais.js';
import { GOLPES } from '../src/dados/golpes.js';
import { HEROIS, HEROI_PADRAO, JOGAVEIS } from '../src/dados/herois.js';
import { COMBINA, CONJUNTOS, EFEITOS, MODELOS, RARO } from '../src/dados/equipamentos.js';
import { CONQUISTAS } from '../src/dados/conquistas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { carregar, cenaPorVer } from '../src/sistemas/salvamento.js';
import { quebrar } from '../src/sistemas/mudancas.js';
import { larguraDe } from '../src/arte/fonte.js';

const eventos = { Events: {} };
globalThis.Phaser ??= {};
Object.assign(globalThis.Phaser, { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: eventos, Core: eventos, Input: { Events: { POINTER_DOWN: 'pointerdown' } }, Math: { Clamp: (v, a, b) => Math.min(b, Math.max(a, v)), Between: (a) => a, FloatBetween: (a) => a } });
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Conquistas } = await import('../src/cenas/Conquistas.js');
const { Treino } = await import('../src/cenas/Treino.js');
const { Grimorio } = await import('../src/cenas/Grimorio.js');
const { Loja } = await import('../src/cenas/Loja.js');
const { ACOLHIDA, Acolhida } = await import('../src/cenas/Acolhida.js');

const gaveta = (inicio = null) => { let v = inicio && JSON.stringify(inicio); return { getItem: () => v, setItem: (_, x) => { v = x; } }; };

/** Um objeto do Phaser de mentira: toda chamada devolve ele mesmo. Lembra o texto, o quadro, se aparece e se foi embora. */
function peca(dados = {}) {
  const guarda = { setText: (o, t) => { o.text = String(t); o.width = larguraDe(o.text); }, setFrame: (o, f) => { o.quadro = f; }, setVisible: (o, v) => { o.visible = v; }, destroy: (o) => { o.fora = true; } };
  const o = { width: 0, height: 13, x: 0, y: 0, visible: true, fora: false, ...dados };
  const eu = new Proxy(o, { get: (a, k) => (k in a ? a[k] : k === 'then' ? undefined : (...q) => { guarda[k]?.(a, ...q); return eu; }), set: (a, k, v) => { a[k] = v; return true; } });
  return eu;
}

/** A tela, com um "add" que anota os textos e as imagens. */
function tela(Cena, campos) {
  const cena = Object.create(Cena.prototype);
  cena.escritos = [];
  cena.imagens = [];
  cena.add = new Proxy({}, { get: (_, tipo) => (...a) => {
    const o = peca({ x: a[0], y: a[1] });
    if (tipo === 'bitmapText') cena.escritos.push(o);
    if (tipo === 'image') { Object.assign(o, { textura: a[2], quadro: a[3] }); cena.imagens.push(o); }
    return o;
  } });
  const mudo = () => peca();
  return Object.assign(cena, { g: mudo(), fundo: mudo(), frente: mudo(), luz: mudo(), corpo: mudo(), cantos: { em() {} }, textures: { exists: () => true }, input: peca(), events: peca(), tweens: peca(), time: peca(), cameras: { main: peca() }, fila: null, partes: [] }, campos);
}

/** Faz de conta que os seis já existem, só enquanto "fazer" corre. */
function comSeis(fazer) {
  const novos = Object.keys(HEROIS).filter((h) => !HEROIS[h].vida);
  const antes = novos.map((h) => [h, { ...HEROIS[h] }]);
  try {
    for (const h of novos) {
      Object.assign(HEROIS[h], { ...HEROIS.nagi, nome: HEROIS[h].nome, andar: HEROIS[h].andar });
      JOGAVEIS.push(h);
      GOLPES[h] ??= GOLPES.nagi;
      ESPECIAIS[`falso_${h}`] = { ...ESPECIAIS.oitoVentos, dono: h };
      CONJUNTOS[h] ??= CONJUNTOS.nagi;
      for (const id of ['veleiro', 'vendaval', 'mensageiro']) { MODELOS[`${h}_${id}`] = { ...MODELOS[id], dono: h }; EFEITOS[`${h}_${id}`] = EFEITOS[id]; COMBINA[`${h}_${id}`] = COMBINA[id]; }
    }
    return fazer(novos);
  } finally {
    for (const [h, era] of antes) {
      for (const k of Object.keys(HEROIS[h])) delete HEROIS[h][k];
      Object.assign(HEROIS[h], era);
      JOGAVEIS.splice(JOGAVEIS.indexOf(h), 1);
      delete ESPECIAIS[`falso_${h}`];
      if (GOLPES[h] === GOLPES.nagi) delete GOLPES[h];
      if (CONJUNTOS[h] === CONJUNTOS.nagi) delete CONJUNTOS[h];
      for (const id of ['veleiro', 'vendaval', 'mensageiro']) for (const de of [MODELOS, EFEITOS, COMBINA]) delete de[`${h}_${id}`];
    }
  }
}

const salvo = (mudar = {}) => carregar(gaveta({ versao: 1, ...mudar }));
const lista = (p, heroi = HEROI_PADRAO) => tela(Conquistas, { p, aba: 'herois', heroi, foco: 0, fala: '', casas: [] });

test('a aba Heróis mostra só as cinco de quem está escolhido, e os presos não se escolhem', () => {
  const p = salvo({ herois: { nagi: 1 } });
  for (const id of JOGAVEIS) {
    const cinco = lista(p, id).lista;
    assert.equal(cinco.length, 5, id);
    assert.ok(cinco.every((c) => c.heroi === id));
  }
  assert.deepEqual(lista(p).livres, ['asahi', 'nagi']);
  assert.deepEqual(lista(salvo({ herois: { nagi: 1, setsu: 1 } })).livres, ['asahi', 'nagi', 'setsu']);
  // Outra aba não olha o herói.
  assert.equal(Object.assign(lista(p, 'nagi'), { aba: 'guardioes' }).lista.length, 12);
});

test('o seletor diz em quem há prêmio, e a aba abre nele', () => {
  const p = salvo({ herois: { nagi: 1, setsu: 1 }, conquistas: { feitas: { setsuBloco: 1, setsuNeve: 1, asahiCarga: 2 } } });
  const cena = lista(p);
  assert.deepEqual(cena.esperam, { setsu: 2 });
  assert.equal(cena.quemEspera, 'setsu');
  Object.assign(cena, { aba: 'torre' }).trocarAba('herois');
  assert.equal(cena.heroi, 'setsu');
  assert.ok(cena.escritos.some((t) => t.text === '2'), 'o número no rosto dela');
  // Trocar de herói para em cima do que está pronto, e as setas só passam por quem está livre.
  cena.trocarHeroi('asahi'); cena.trocarHeroi('setsu');
  assert.equal(cena.lista[cena.foco].id, Object.keys(CONQUISTAS).find((id) => p.conquistas.feitas[id] === 1 && CONQUISTAS[id].heroi === 'setsu'));
  cena.andarHeroi(1);
  assert.equal(cena.heroi, 'asahi', 'depois da última, a primeira');
});

test('na sala de cada herói, as cinco casas cabem, e o nome e o título não passam por baixo do corpo', () => {
  for (const heroi of JOGAVEIS) {
    const cena = lista(salvo({ herois: { nagi: 1, setsu: 1, rai: 1 } }), heroi);
    cena.montar();
    assert.equal(cena.casas.length, 5);
    cena.casas.forEach((q, i) => {
      assert.ok(q.x >= 320 && q.x + q.l <= 626 && q.y >= 60 && q.y + q.a <= 312, `${heroi} ${i}`);
      if (i) assert.ok(q.y >= cena.casas[i - 1].y + cena.casas[i - 1].a);
    });
    assert.ok(larguraDe(HEROIS[heroi].nome, 2) <= 130 && larguraDe(HEROIS[heroi].titulo) <= 130, heroi);
    assert.ok(!cena.escritos.some((t) => /preso na torre/.test(t.text)));
  }
});

test('a sala de testes tem lugar para os seis na mesma fileira', () => {
  comSeis(() => {
    assert.equal(JOGAVEIS.length, 6);
    const jogo = { estado: criarEstado('setsu'), idEspecial: 'blocoEterno', treino: { ajustes: { ritmo: 1 }, foto: () => ({}) } };
    const cena = tela(Treino, { jogo, treino: jogo.treino, itens: [] });
    cena.heroi();
    const nomes = JOGAVEIS.map((id) => cena.itens.find((q) => q.nome === HEROIS[id].nome));
    assert.ok(nomes.every(Boolean));
    nomes.forEach((q) => assert.ok(larguraDe(q.nome) <= q.l - 6 && q.y === nomes[0].y, q.nome));
    cena.itens.forEach((q, i) => {
      assert.ok(q.x >= 16 && q.x + q.l <= 624);
      for (const o of cena.itens.slice(i + 1)) assert.ok(q.x + q.l <= o.x || o.x + o.l <= q.x || q.y + q.a <= o.y || o.y + o.a <= q.y, `${q.nome ?? q.titulo} encosta em ${o.nome ?? o.titulo}`);
    });
  });
  assert.equal(JOGAVEIS.length, Object.values(HEROIS).filter((h) => h.vida).length, 'o faz de conta acabou');
});

test('o Grimório mostra cinco heróis por vez e rola até o sexto, e as habilidades de todos cabem na página', () => {
  comSeis(() => {
    const p = carregar(gaveta({ versao: 1, herois: Object.fromEntries(JOGAVEIS.map((id) => [id, 1])) }));
    const daPagina = (aba, topo) => { const cena = tela(Grimorio, { aba, topo, escondidos: 0, salvo: p, usos: {}, estado: null, nav: { foco: 3 } }); return Object.assign(cena, cena.colecao()); };
    const cima = daPagina(6, 0);
    assert.deepEqual([cima.itens.length, cima.escondidos], [20, 1]);
    for (const q of cima.itens) assert.ok(q.x >= 16 && q.x + q.l <= 310 && q.y + q.a <= 342);
    const tem = (cena, id) => cena.escritos.some((t) => t.text === HEROIS[id].nome);
    const ultimo = Object.keys(HEROIS).at(-1);
    assert.ok(!tem(cima, ultimo));
    const idas = [];
    cima.scene = { restart: (d) => idas.push([d.topo, d.foco]) };
    cima.rolar(-1); cima.rolar(1);
    assert.deepEqual(idas, [[1, 3]], 'na ponta não anda; para baixo, desce uma linha com o mesmo foco');
    const baixo = daPagina(6, 1);
    assert.ok(tem(baixo, ultimo) && !tem(baixo, HEROI_PADRAO));
    assert.equal(daPagina(6, 9).topo, 1);
    // Uma habilidade a mais por herói.
    for (const q of daPagina(2, 0).itens) assert.ok(q.y + q.a <= 342, q.nome);
  });
  // Hoje, com três, nada rola.
  const cena = tela(Grimorio, { aba: 6, topo: 0, escondidos: 0, salvo: salvo({ herois: { nagi: 1, setsu: 1 } }), usos: {}, estado: null });
  assert.equal(cena.colecao().itens.length, 12);
  assert.equal(cena.escondidos, 0);
});

test('na Loja, a peça de um herói leva o rosto de quem veste, no canto da casa, e nenhuma letra', () => {
  for (const [modelo, dono] of [['quebraGelo', 'setsu'], ['amanhecer', 'asahi'], ['veleiro', 'nagi']]) {
    const p = salvo({ herois: { nagi: 1, setsu: 1 } });
    const cena = tela(Loja, { salvo: p, colecao: p.colecao, loja: p.loja, foco: 0, lugar: () => [100, 50] });
    const partes = [];
    const q = cena.casa({ peca: { modelo, raridade: RARO, vendida: false } }, 0, partes, cena.g);
    const rosto = cena.imagens.find((i) => i.quadro === `${dono}_parada_0`);
    assert.ok(rosto, modelo);
    // O recorte de 16x12 começa em (29, 23) do quadro.
    const [x, y] = [rosto.x + 29, rosto.y + 23];
    assert.ok(x >= q.x && y >= q.y && x + 16 <= q.x + q.l && y + 12 <= q.y + q.a);
    assert.ok(!cena.escritos.some((t) => /^[A-Z]$/.test(t.text)));
  }
});

/** Abre a cena de Setsu e deixa passar o tempo em passos de um quadro. */
function acolher(guarda) {
  const antes = globalThis.localStorage;
  globalThis.localStorage = guarda;
  try {
    const idas = [];
    let apertar = null;
    const cena = tela(Acolhida, { scene: { start: (...a) => idas.push(a), isActive: () => true } });
    cena.input = { on: (_, f) => { apertar = f; } };
    cena.create({ jogo: null, volta: 'Preparo' });
    return { cena, idas, apertar: () => apertar(), passar: (s) => { for (let i = 0; i < Math.round(s * 60); i++) cena.update(0, 1000 / 60); }, vistos: () => cena.escritos.filter((t) => !t.fora).map((t) => t.text.replaceAll('\n', ' ')) };
  } finally { globalThis.localStorage = antes; }
}

test('Setsu acorda, se levanta com o próprio corpo e se apresenta, e a cena não volta mais', () => {
  const g = gaveta({ versao: 1, blocos: { geleiras: 1300 }, dicas: { bloco_setsu: 1 } });
  assert.equal(cenaPorVer(g), 'Acolhida', 'quem só a viu dormindo');
  const { cena, idas, apertar, passar, vistos } = acolher(g);
  const { dicas } = carregar(g);
  assert.deepEqual([dicas.bloco_setsu > 0, dicas.resgate_setsu > 0], [true, true], 'as duas, logo ao abrir');
  assert.equal(cenaPorVer(g), null);

  passar(5);
  assert.match(cena.quem.quadro, /^ninho_setsu_\d$/);
  assert.ok(vistos().includes(ACOLHIDA.fim) && !vistos().includes(HEROIS.setsu.titulo));
  apertar();
  assert.deepEqual(idas, [], 'o primeiro Seguir a acorda');
  passar(1.1);
  assert.match(cena.quem.quadro, /^setsu_parada_[0-5]$/);
  assert.ok(cena.cama.visible, 'a cama fica vazia');
  const { titulo, fala, dom, vida, velocidade } = HEROIS.setsu;
  for (const t of [ACOLHIDA.nome, titulo, fala, `Dom: ${dom.nome}`, dom.texto, String(vida), String(velocidade), ACOLHIDA.livre]) assert.ok(vistos().includes(t), t);
  for (const t of [ACOLHIDA.linha, ...ACOLHIDA.paineis, ACOLHIDA.fim]) assert.ok(!vistos().includes(t), `ficou na tela: ${t}`);
  apertar();
  assert.deepEqual(idas, [], 'um toque apressado não pula a apresentação');
  passar(0.5); apertar();
  assert.deepEqual(idas.map((a) => a[0]), ['Preparo']);
});

test('quem tem pressa passa a cena de Setsu com quatro toques', () => {
  const { cena, idas, apertar, passar } = acolher(gaveta({ versao: 1, blocos: { geleiras: 0 } }));
  passar(0.4); apertar(); passar(0.1);
  assert.equal(cena.etapa, 0, 'do gelo para a loja');
  apertar(); passar(0.5);
  assert.equal(cena.etapa, 3, 'todos os textos');
  apertar(); passar(0.45); apertar(); passar(0.05);
  assert.ok(cena.dePe);
  passar(0.45); apertar();
  assert.equal(idas.length, 1);
});

test('os textos da cena de Setsu cabem e seguem o jeito do jogo', () => {
  const { titulo, fala, dom } = HEROIS.setsu;
  assert.ok(quebrar(fala, 274).length <= 2 && larguraDe(titulo) <= 274);
  assert.ok(larguraDe(dom.texto) <= 276 && larguraDe(`Dom: ${dom.nome}`) <= 276);
  for (const t of [ACOLHIDA.livre, ACOLHIDA.fim]) assert.ok(larguraDe(t) <= 300, t);
  for (const t of [ACOLHIDA.nome, ACOLHIDA.linha, ...ACOLHIDA.paineis, ACOLHIDA.fim, ACOLHIDA.livre, ACOLHIDA.botao, titulo, fala]) {
    assert.doesNotMatch(t, /[—…]|\.\.\.|\b\p{Lu}{2,}\b/u, t);
    assert.doesNotMatch(t, /\bKuri\b.*\b(ele|ela|dele|dela)\b/i, 'Kuri não tem gênero');
  }
  assert.match(ACOLHIDA.livre, /subir com você.*Preparação/);
});
