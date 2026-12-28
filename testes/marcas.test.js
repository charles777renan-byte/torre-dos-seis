import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1, SCREEN: 2 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { MARCAS, REGRAS_DAS_MARCAS: R, TIPOS_DE_INIMIGO, tipoDoInimigo } = await import('../src/dados/marcas.js');
const { INIMIGOS } = await import('../src/dados/inimigos.js');
const { CHEFES } = await import('../src/dados/chefes.js');
const { FUSOES } = await import('../src/dados/fusoes.js');
const { FICHAS } = await import('../src/marcas/index.js');
const { Marcas } = await import('../src/entidades/Marcas.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Jogo } = await import('../src/cenas/Jogo.js');
const { SONS } = await import('../src/dados/sons.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const { quebrar } = await import('../src/sistemas/mudancas.js');
const { larguraDe } = await import('../src/arte/fonte.js');

const TIPOS = Object.keys(TIPOS_DE_INIMIGO);
const DOS_TIPOS = { moles: 'slime', bichos: 'lobo', gente: 'goblin', duros: 'esqueleto' };
/** Uma luta de verdade, sem tela: a horda, o golpe e a queda são os do jogo. */
function luta({ andar = 1 } = {}) {
  const cena = Object.create(Jogo.prototype);
  const nada = () => {};
  const nova = () => { const o = { x: 0, y: 0, depth: 0, alpha: 1, visible: false, flipX: false, rotation: 0 }; const q = new Proxy(o, { get: (t, k) => (k in t ? t[k] : (...v) => { if (k === 'setVisible') t.visible = v[0]; if (k === 'setPosition') [t.x, t.y] = v; if (k === 'setTexture') t.textura = v[0]; return q; }), set: (t, k, v) => { t[k] = v; return true; } }); return q; };
  const estado = Object.assign(criarEstado(), { andar });
  Object.assign(cena, {
    estado, add: { image: nova, graphics: nova, particles: nova, sprite: nova, layer: nova, rectangle: nova, text: nova, container: nova, bitmapText: nova, tileSprite: nova },
    atributos: { critico: 0, forcaCritica: 1.5, vidaMax: 100, aliados: 1 }, atuais: { dano: 1, area: 1, recarga: 1, efeitos: 1, aliados: 1 },
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, olhar: 1, levou: 0, ferir(d) { this.levou += d; return true; }, posar: nada },
    mundo: { velocidade: 1, bonus: () => 1, energia: 1, chefes: [], evento: null, derrotarChefe: nada },
    especial: { critico: () => false, ritmoDe: () => 1, mundoParado: false }, poderes: {}, aliados: [], estilhacos: [], nascimentos: [], brilhosDeAgora: { quantos: 0, ate: 0 },
    efeitos: new Proxy({}, { get: (_, k) => (['fogo', 'pedacos', 'luz', 'sombras', 'gelo'].includes(k) ? { explode: nada } : nada) }),
    reliquias: { aoFerir: nada, aoAbater: nada, aoCair: nada }, dons: { forcaNoAlvo: () => 1, aoFerir: nada, aoAbater: nada }, tracos: { aoFerir: nada }, herancas: { agindo: false, soldado: false, critico: () => 0, aoFerir: nada, aoAbater: nada, trinca: () => 1, forca: () => 1 },
    ossadas: { guardar: () => false }, magmas: { partir: nada, limpar: nada }, energia: { soltar: nada }, perigos: { apagarDe: nada, criar: nada, lista: [] }, projeteis: { disparar: nada }, curado: 0,
    curarPontos(p) { this.curado += p; }, golpeUnico: nada, corDoGolpe: () => null,
  });
  cena.horda = new Horda(cena);
  cena.marcas = new Marcas(cena);
  cena.passar = (seg) => { for (let i = 0; i < Math.round(seg * 60); i++) { estado.tempo += 1 / 60; cena.horda.avancar(1 / 60); cena.marcas.avancar(1 / 60); cena.marcas.desenhar(estado.tempo); } };
  cena.chamar = (id, x, y, vida = 1000) => { const e = cena.horda.criar(id, x, y, 1, 1); e.vida = e.vidaMax = vida; e.estreia = false; return e; };
  return cena;
}

const guardiao = (cena) => {
  const e = cena.horda.criar('golem', 60, 0, 1, 1);
  Object.assign(e, { vida: 1e6, vidaMax: 1e6, controle: { e, ultimo: null, ocupado: 0 } });
  cena.mundo.chefes.push(e.controle);
  return e;
};
const prontas = Object.keys(FICHAS);

test('toda fusão tem marca com nome e efeito próprios, e todo inimigo tem tipo', () => {
  assert.deepEqual(Object.keys(MARCAS).sort(), Object.keys(FUSOES).sort());
  const ditos = Object.values(MARCAS).flatMap((m) => [m.nome, ...TIPOS.map((t) => m[t])]);
  assert.equal(new Set(ditos).size, ditos.length, 'nenhum texto repetido');
  for (const t of ditos) assert.ok(t && !/[—…]|\.\.\.|\.$/.test(t) && !/\b[A-ZÀ-Ü]{3,}\b/.test(t), t);
  const postos = Object.values(TIPOS_DE_INIMIGO).flatMap((t) => t.ids);
  assert.deepEqual([...postos].sort(), Object.keys(INIMIGOS).sort());
  for (const c of Object.values(CHEFES)) assert.equal(tipoDoInimigo(c), 'guardioes');
});

test('cada ficha age nos cinco tipos', () => {
  for (const id of prontas) for (const t of TIPOS) { const f = FICHAS[id][t]; assert.ok(f && (f.marca || f.cai || f.golpe || f.passo || f.apanha || f.guarda), `${id} ${t}`); }
});

test('cada marca muda alguma coisa em cada tipo, e nada quebra', () => {
  for (const id of prontas) for (const [tipo, bicho] of Object.entries(DOS_TIPOS)) {
    const roda = (marcada) => {
      const c = luta();
      if (!marcada) c.marcas.aoFerir = () => {};
      const e = c.chamar(bicho, 70, 0);
      const outros = [c.chamar('orc', 88, 6), c.chamar('orc', 60, 16), c.chamar('orc', 76, -18)];
      const { random } = Math;
      let s = 7;
      let corpo;
      Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647;
      try {
        for (const o of [e, ...outros]) { o.fase = 0; o.espera = 1; o.buscaAlvo = 9; }
        c.passar(0.05);
        c.danificar(e, 40, id, 0, 0, 0);
        c.passar(0.6);
        c.jogador.x = e.x; c.jogador.y = e.y;
        c.passar(0.5);
        c.jogador.x = 0; c.jogador.y = 0;
        c.danificar(e, 40, 'fogo', 0, 0, 0);
        corpo = [e.x, e.y, e.vida, e.manso > 0, e.fragil, e.tonto > 0, e.firmeza, c.marcas.ritmoDe(e)].map(Number);
        c.danificar(e, 2000, id, 0, 0, 0);
        c.passar(3.6);
      } finally { Math.random = random; }
      return JSON.stringify([corpo, c.jogador.levou, outros.map((o) => [Math.round(o.x), Math.round(o.y), Math.round(o.vida)]), Math.round(c.curado)]);
    };
    assert.notEqual(roda(true), roda(false), `${id} ${tipo}`);
  }
});

test('o que as marcas somam nunca passa da parte combinada', () => {
  for (const id of prontas) {
    const c = luta();
    const ids = Object.values(DOS_TIPOS);
    for (let i = 0; i < 40; i++) c.chamar(ids[i % 4], 40 + (i % 8) * 12, (i % 5) * 14 - 28, 120);
    let causou = 0;
    for (let k = 0; k < 20; k++) {
      for (const e of [...c.horda.vivos]) if (e.vivo) { const antes = Math.min(e.vida, 12); c.danificar(e, 12, id, 0, 0, 0); causou += antes; }
      c.passar(0.4);
    }
    assert.ok((c.marcas.somado[id] ?? 0) <= causou * R.parte + 1, `${id}: ${c.marcas.somado[id]} de ${causou}`);
  }
});

test('no guardião a barra enche com o tempo, solta um golpe só dela e descansa', () => {
  for (const id of prontas) {
    const c = luta();
    const e = guardiao(c);
    let causou = 0;
    for (let k = 0; k < 28; k++) { c.danificar(e, 100, id, 0, 0, 0); causou += 100 * (FUSOES[id].noChefe ?? 1); c.passar(0.5); }
    c.passar(5);
    assert.equal(c.marcas.contas.guardiao, 1, id);
    const s = c.marcas.somado[id];
    assert.ok(s > 0 && s <= causou * R.parte * 1.01, `${id}: ${s} de ${causou}`);
    assert.equal(e.jeito, null);
    assert.ok(e.preso <= 0 && !(e.tonto > 0), 'guardião não fica preso');
  }
});

test('a última fusão troca a marca; o guardião guarda uma barra de cada', () => {
  const c = luta();
  const e = c.chamar('orc', 70, 0);
  c.danificar(e, 10, 'tornado', 0, 0, 0);
  c.danificar(e, 10, 'choque', 0, 0, 0);
  assert.equal(e.marca, 'choque');
  const g = guardiao(c);
  c.danificar(g, 10, 'tornado', 0, 0, 0);
  c.danificar(g, 10, 'choque', 0, 0, 0);
  assert.deepEqual([...g.barras.keys()], ['tornado', 'choque']);
});

test('marca não gera marca: quem cai pelo golpe de uma marca não solta outra', () => {
  const c = luta();
  const a = c.chamar('slime', 60, 0, 10);
  for (let i = 0; i < 6; i++) { const o = c.chamar('slime', 60 + i * 6, 8, 60); c.danificar(o, 30, 'tornado', 0, 0, 0); o.vida = 1; }
  c.passar(0.05);
  const antes = c.marcas.contas.queda;
  c.danificar(a, 30, 'tornado', 0, 0, 0);
  c.passar(1.5);
  assert.equal(c.marcas.contas.queda, antes + 1);
});

test('quem não anda leva dano no lugar; elite sente metade do tempo; quem está na estreia, nada', () => {
  const c = luta();
  const t = c.chamar('torreta', 70, 0);
  c.danificar(t, 40, 'tornado', 0, 0, 0);
  c.passar(0.1);
  assert.equal(t.jeito, null);
  assert.ok(c.marcas.somado.tornado > 0);
  const [l, el] = [c.chamar('lobo', -70, 0), c.chamar('lobo', -70, 40)];
  el.elite = true;
  c.danificar(l, 40, 'tornado', 0, 0, 0);
  c.danificar(el, 40, 'tornado', 0, 0, 0);
  c.passar(1.2);
  assert.ok(l.jeito && !el.jeito);
  const s = c.chamar('lobo', 0, 90);
  s.estreia = true;
  c.danificar(s, 40, 'tornado', 0, 0, 0);
  c.passar(0.3);
  assert.equal(s.jeito, null);
});

test('o corpo volta ao normal depois da marca, e quem renasce no mesmo corpo vem limpo', () => {
  const c = luta();
  const m = c.chamar('morcego', 80, 0);
  const { sobe } = m;
  c.danificar(m, 10, 'vazio', 0, 0, 0);
  c.passar(0.3);
  assert.ok(m.sobe < sobe);
  c.passar(2.2);
  assert.equal(m.sobe, sobe);
  c.danificar(m, 9999, 'vazio', 0, 0, 0);
  c.passar(0.1);
  const n = c.chamar('morcego', 80, 0);
  assert.ok(n.marca === null && n.jeito === null && n.barras === null && n.sobe === sobe);
});

test('Sentença Celeste parte ao meio o Duro quase sem vida, e só quando a verba cobre', () => {
  const c = luta();
  const e = c.chamar('esqueleto', 70, 0, 400);
  e.vida = 80;
  c.danificar(e, 40, 'sentenca', 0, 0, 0);
  c.passar(0.1);
  assert.ok(e.vivo, 'a verba ainda não cobre');
  c.marcas.verba.sentenca = 100;
  c.passar(0.7);
  assert.ok(!e.vivo);
});

test('o guarda segura metade de um golpe do guardião, uma vez só', () => {
  const c = luta();
  c.marcas.anteparo = { ate: 5, segura: 0.5 };
  assert.equal(c.marcas.amortecer(20, { nome: 'Slime' }), 20);
  assert.equal(c.marcas.amortecer(20, { chefe: true }), 10);
  assert.equal(c.marcas.amortecer(20, { chefe: true }), 20);
});

test('todo som que uma marca pede tem receita', () => {
  for (const f of readdirSync('src/marcas')) for (const [, nome] of readFileSync(`src/marcas/${f}`, 'utf8').matchAll(/m\.som\('(\w+)'/g)) assert.ok(SONS[nome], nome);
});

test('trocar de andar tira tudo o que as marcas deixaram', () => {
  const c = luta();
  for (const id of prontas) for (const b of Object.values(DOS_TIPOS)) { const e = c.chamar(b, 60, 20); c.danificar(e, 30, id, 0, 0, 0); c.danificar(e, 2000, id, 0, 0, 0); }
  c.passar(0.3);
  c.horda.dissipar();
  const { zonas, ecos, fila, adiados, fios } = c.marcas;
  assert.deepEqual([zonas, ecos, fila, adiados, fios].map((l) => l.length), [0, 0, 0, 0, 0]);
});

test('com a sala cheia, as marcas custam pouco por quadro', () => {
  const c = luta();
  const ids = Object.values(DOS_TIPOS);
  for (let i = 0; i < 300; i++) c.chamar(ids[i % 4], ((i * 37) % 560) - 280, ((i * 53) % 340) - 170, 1e6);
  c.passar(0.1);
  let melhor = 1e9;
  for (let v = 0; v < 4; v++) {
    let soma = 0;
    for (let q = 0; q < 60; q++) {
      if (q % 15 === 0) for (const id of prontas.slice(0, 5)) for (const e of c.horda.vivos) c.marcas.aoFerir(e, 20, 20, id, false);
      c.estado.tempo += 1 / 60;
      c.horda.avancar(1 / 60);
      const t = performance.now();
      c.marcas.avancar(1 / 60);
      c.marcas.desenhar(c.estado.tempo);
      soma += performance.now() - t;
    }
    melhor = Math.min(melhor, soma / 60);
  }
  assert.ok(melhor < 1.5, `${melhor.toFixed(2)} ms`);
});

test('dois golpes espaçados bastam para uma fusão lenta encher a barra, e um só nunca basta', () => {
  for (const id of ['instante', 'obelisco', 'divida', 'exercito', 'magma']) {
    const c = luta();
    const e = guardiao(c);
    c.danificar(e, 100, id, 0, 0, 0);
    c.passar(8);
    assert.equal(c.marcas.contas.guardiao, 0, id);
    c.danificar(e, 100, id, 0, 0, 0);
    c.passar(8);
    c.danificar(e, 100, id, 0, 0, 0);
    c.passar(1);
    assert.equal(c.marcas.contas.guardiao, 1, id);
  }
});

test('todo texto de marca cabe em duas linhas da página do Grimório', () => {
  for (const [id, m] of Object.entries(MARCAS)) {
    assert.ok(larguraDe(m.nome) * 2 <= 226, `${id}: ${m.nome}`);
    for (const tipo of TIPOS) assert.ok(quebrar(`${m[tipo]}.`, 268).length <= 2, `${id} ${tipo}: ${m[tipo]}`);
  }
});

test('duas fusões no mesmo instante: a marca atrasada não mexe na memória da outra', () => {
  // Era assim que um inimigo ficava sem lugar no mapa, e a partida parava mais tarde, nos cristais de mana.
  for (const antes of prontas) for (const depois of prontas) for (const bicho of Object.values(DOS_TIPOS)) {
    if (antes === depois) continue;
    const cena = luta();
    const e = cena.chamar(bicho, 40, 0);
    for (let vez = 0; vez < 2; vez++) {
      cena.marcas.aoFerir(e, 40, 40, antes);
      cena.marcas.aoFerir(e, 40, 40, depois);
      cena.passar(0.1);
    }
    for (const campo of ['x', 'y', 'vida', 'arrasto', 'manso', 'tonto']) assert.ok(Number.isFinite(e[campo]), `${antes} e ${depois} em ${bicho}: ${campo} = ${e[campo]}`);
  }
});
