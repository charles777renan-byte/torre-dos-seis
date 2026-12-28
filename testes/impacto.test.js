import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ACERTO, FINS, MARCAS, MARCAS_GRANDES, MARCA_DA_ANIMACAO, PEDACOS, RESTOS, TONS, corDoCorpo, elementosDaFonte } from '../src/dados/impacto.js';
import { PODERES } from '../src/dados/poderes.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { TECNICAS } from '../src/dados/tecnicas.js';
import { ESPECIAIS } from '../src/dados/especiais.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { GOLPES } from '../src/dados/golpes.js';
import { opcoes } from '../src/sistemas/opcoes.js';
import { Impacto } from '../src/sistemas/impacto.js';
import { Efeitos } from '../src/sistemas/efeitos.js';
import { Restos, caixaDe } from '../src/sistemas/restos.js';
import { BAQUE } from '../src/dados/impacto.js';

const ELEMENTOS = Object.keys(PODERES);

/** Imagem de mentira que lembra o que foi pedido. */
const imagem = () => {
  const s = { visible: true };
  return new Proxy(s, { get: (o, k) => (k in o ? o[k] : k === 'setVisible' ? (v) => { o.visible = v; return s.eu; } : (...a) => { o[`_${String(k)}`] = a; return s.eu; }) });
};
function cena() {
  const c = { add: { image: () => { const i = imagem(); i.eu = i; return i; } }, jogador: { x: 0, y: 0 } };
  c.impacto = new Impacto(c);
  return c;
}
const inimigo = (mais) => ({ x: 20, y: 0, raio: 8, sobe: 0, vidaMax: 100, kx: 0, ky: 0, proximoClarao: 0, proximoBranco: 0, proximaCor: 0, brilho: 0, aceso: 0, amassa: 0, tipo: { som: 'slime' }, ...mais });
const acesos = (lista) => lista.filter((q) => q.t >= 0);

test('toda fonte de dano tem elemento, e todo elemento tem cor, marca e tempo no chão', () => {
  const fontes = [...ELEMENTOS, ...Object.keys(FUSOES), ...Object.keys(TECNICAS), ...Object.keys(ESPECIAIS), ...Object.values(GOLPES).map((g) => g.id), 'fonteQueNaoExiste'];
  for (const f of fontes) for (const e of elementosDaFonte(f)) assert.ok(TONS[e], `${f} → ${e}`);
  for (const e of ELEMENTOS) assert.ok(TONS[e]?.fagulhas.length === 3 && MARCAS[e] > 0, e);
  assert.deepEqual(elementosDaFonte('tornado'), ['fogo', 'vento']);
  assert.deepEqual(elementosDaFonte(GOLPES.nagi.id), ['vento']);
  for (const [e, raio] of Object.values(MARCA_DA_ANIMACAO)) assert.ok(MARCAS[e] && raio > 0);
});

test('todo inimigo comum quebra na própria cor', () => {
  for (const id in INIMIGOS) assert.ok(PEDACOS[INIMIGOS[id].som], id);
});

test('num quadro só, poucos clarões; o mesmo inimigo não clareia duas vezes seguidas', () => {
  const { impacto } = cena();
  for (let i = 0; i < 60; i++) impacto.acertar(inimigo({ x: i * 5 }), 20, 'fogo', 0, 0, false);
  assert.equal(acesos(impacto.acertos).length, ACERTO.porQuadro);
  impacto.limpar();
  const e = inimigo();
  for (let i = 0; i < 4; i++) { impacto.avancar(1 / 60); impacto.acertar(e, 20, 'gelo', 0, 0, false); }
  assert.equal(acesos(impacto.acertos).length, 1);
  assert.ok(e.amassa > 0);
  assert.equal(e.elemento, 'gelo');
});

test('queimadura fraca só pisca; com Clarões desligado, o corpo ainda cede e nada acende', () => {
  const { impacto } = cena();
  const fraco = inimigo();
  impacto.acertar(fraco, 2, 'fogo', 0, 0, false);
  assert.equal(fraco.amassa, 0);
  opcoes.claroes = false;
  try {
    const e = inimigo();
    impacto.acertar(e, 50, 'fogo', 0, 0, true);
    assert.ok(e.amassa > 0);
    assert.equal(acesos(impacto.acertos).length, 0);
    assert.ok(e.brilho === 0 && e.aceso > 0, 'sem clarões não há branco, só a cor');
  } finally { opcoes.claroes = true; }
});

test('chefe não amassa', () => {
  const { impacto } = cena();
  const e = inimigo({ tipo: { chefe: true, som: 'golem' } });
  impacto.acertar(e, 900, 'raio', 0, 0, true);
  assert.equal(e.amassa, 0);
  assert.ok(e.brilho === 0 && e.aceso === 0, 'o chefe pisca por conta própria, em Jogo.danificar');
});

test('marcas iguais no mesmo lugar não se empilham, somem no tempo certo e a troca de andar limpa tudo', () => {
  const { impacto } = cena();
  for (let i = 0; i < 20; i++) impacto.marcar('terra', i % 3, 0, 30);
  assert.equal(acesos(impacto.marcas).length, 1);
  impacto.marcar('gelo', 0, 0, 30);
  assert.equal(acesos(impacto.marcas).length, 2);
  for (let t = 0; t < MARCAS.gelo + 0.1; t += 1 / 60) impacto.avancar(1 / 60);
  assert.deepEqual(acesos(impacto.marcas).map((m) => m.elemento), ['terra']);
  impacto.quebrar(inimigo());
  impacto.limpar();
  assert.equal(acesos(impacto.marcas).length + acesos(impacto.pedacos).length, 0);
  assert.ok([...impacto.marcas, ...impacto.pedacos].every((q) => !q.sprite.visible));
});

test('o limite de marcas e de pedaços nunca cresce, e muita gente caindo junta faz o baque', () => {
  const { impacto } = cena();
  const antes = [impacto.marcas.length, impacto.pedacos.length, impacto.acertos.length];
  for (let i = 0; i < 300; i++) { impacto.marcar(ELEMENTOS[i % 10], (i % 20) * 30 - 300, Math.floor(i / 20) * 25 - 180, 20); impacto.quebrar(inimigo()); }
  assert.deepEqual([impacto.marcas.length, impacto.pedacos.length, impacto.acertos.length], antes);
  assert.equal(impacto.avancar(1 / 60), true);
  impacto.quebrar(inimigo());
  assert.equal(impacto.avancar(1 / 60), false);
});

/** Os efeitos do jogo, com tela de mentira. */
function efeitos() {
  globalThis.Phaser ??= { BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 } };
  const c = cena();
  const { image } = c.add;
  c.tremores = 0;
  Object.assign(c, { quadro: () => 'parada_0', cameras: { main: { shake: () => c.tremores++ } }, add: { image, bitmapText: image, graphics: image, particles: () => ({ setDepth() { return this; }, explode() {} }) } });
  c.efeitos = new Efeitos(c);
  return c;
}

test('quem cai voa para o lado do golpe, mas quem vira monte de ossos fica no lugar', () => {
  const { efeitos: f } = efeitos();
  const morto = (kx) => ({ ...inimigo(), kx, ky: 0, escala: 1, visual: { morte: ['a', 'b', 'c', 'd'] }, sprite: { x: 50, y: 0, flipX: false } });
  f.queda(morto(200));
  f.queda(morto(200), true);
  for (let i = 0; i < 12; i++) f.avancar(1 / 60);
  assert.ok(f.quedas[0].x > 60);
  assert.equal(f.quedas[1].x, 50);
});

test('o baque de muita gente caindo segura e treme uma vez só por intervalo', () => {
  const c = efeitos();
  for (let i = 0; i < 60; i++) {
    for (let k = 0; k < BAQUE.quedas; k++) c.efeitos.quebrar(inimigo());
    c.efeitos.avancar(1 / 60);
  }
  assert.equal(c.tremores, 1);
});

test('no último nível o golpe ganha um reflexo; quem pede sem eco ou sem marca é atendido', () => {
  const { efeitos: f } = efeitos();
  const conta = () => [f.anims.filter((a) => a.t >= 0).length, acesos(f.impacto.marcas).length];
  f.anim('nova_gelo', 7, 0, 0);
  assert.deepEqual(conta(), [1, 1]);
  f.apice = true;
  f.anim('nova_gelo', 7, 200, 0, { marca: false });
  assert.deepEqual(conta(), [3, 1]);
  f.anim('nova_gelo', 7, 200, 0, { eco: false, marca: false });
  assert.deepEqual(conta(), [4, 1]);
});

test('o tranco da tela respeita a opção Tremor e volta a zero', () => {
  const { impacto } = cena();
  impacto.coice(0, 3);
  impacto.avancar(0.02);
  assert.ok(impacto.desvio.x > 1);
  for (let i = 0; i < 12; i++) impacto.avancar(1 / 60);
  assert.deepEqual({ ...impacto.desvio }, { x: 0, y: 0 });
  opcoes.tremor = false;
  try { impacto.coice(0, 3); impacto.avancar(0.01); assert.equal(impacto.desvio.x, 0); } finally { opcoes.tremor = true; }
});

test('nenhuma textura de efeito usa um nome que já existe', async () => {
  const pasta = new URL('../src/arte/', import.meta.url);
  const donos = new Map();
  const contexto = { createImageData: (l, a) => ({ data: new Uint8ClampedArray(l * a * 4) }), putImageData() {} };
  // efeitosDePecas.js já chama os de Setsu e de Rai: contados outra vez, pareceriam repetidos.
  for (const arquivo of readdirSync(pasta).filter((f) => f.startsWith('efeitosDe') && !['efeitosDeSetsu.js', 'efeitosDeRai.js', 'efeitosDeFusaoRefeita2.js'].includes(f))) {
    const m = await import(new URL(arquivo, pasta));
    const textures = {
      createCanvas(chave) {
        assert.ok(!donos.has(chave), `${chave} está em ${donos.get(chave)} e em ${arquivo}`);
        donos.set(chave, arquivo);
        return { getContext: () => new Proxy(contexto, { get: (o, k) => o[k] ?? (() => ({ addColorStop() {} })), set: () => true }), add() {}, refresh() {} };
      },
    };
    for (const [nome, gerar] of Object.entries(m)) if (nome.startsWith('gerarEfeitos')) gerar({ textures }, Math.random);
  }
  for (const t of ['martelada_gelo', 'ponta_gelo', 'bloco_eterno', 'bloco_estoura', 'bloco_menor', 'bola_neve', 'bola_estoura', 'gigante_branco', 'gigante_punho', 'gigante_cai', 'floco_carga', 'par', 'par_cobre', 'estalo_raio', 'faisca_embalo', 'bobinas', 'haste_raio', 'raio_chamado', 'anel_choque']) assert.ok(donos.has(t), t);
  for (const e of ELEMENTOS) assert.ok(donos.has(`acerto_${e}`) && donos.has(`chao_${e}`), e);
  for (const e of MARCAS_GRANDES) assert.ok(donos.has(`chao_${e}_g`), e);
  for (const t of Object.keys(MARCA_DA_ANIMACAO)) assert.ok(donos.has(t), t);
});

test('nenhum som está escrito duas vezes na lista', () => {
  const [, texto] = readFileSync(new URL('../src/dados/sons.js', import.meta.url), 'utf8').split('export const SONS = {');
  const vistos = new Set();
  for (const [, nome] of texto.split('\n};')[0].matchAll(/^ {2}([\wÀ-ú]+): /gm)) { assert.ok(!vistos.has(nome), nome); vistos.add(nome); }
  assert.ok(vistos.size > 50);
});

/* O golpe e o fim de cada um */

test('quem apanha sem parar não fica branco: um branco curto, descanso e a cor em pulsos', () => {
  const { impacto } = cena();
  const e = inimigo();
  let brancos = 0;
  let cores = 0;
  for (let i = 0; i < 60; i++) {
    impacto.avancar(1 / 60);
    impacto.acertar(e, 20, 'raio', 0, 0, false);
    if (e.brilho > 0) brancos++; else if (e.aceso > 0) cores++;
    e.brilho -= 1 / 60;
    e.aceso -= 1 / 60;
  }
  assert.ok(brancos >= 6 && brancos <= 18, `${brancos} de 60 quadros em branco`);
  assert.ok(cores > 20 && brancos + cores < 60, 'o desenho próprio volta entre um pulso e outro');
});

test('com a horda inteira ferida, só alguns brancos por vez; os outros ganham a cor', () => {
  const { impacto } = cena();
  const horda = Array.from({ length: 200 }, () => inimigo());
  for (let i = 0; i < 40; i++) {
    impacto.avancar(1 / 60);
    for (const e of horda) impacto.acertar(e, 20, 'fogo', 0, 0, false);
    assert.ok(horda.filter((e) => e.brilho > 1e-9).length <= ACERTO.brancos);
    if (i === 0) assert.ok(horda.every((e) => e.aceso > 0));
    for (const e of horda) { e.brilho -= 1 / 60; e.aceso -= 1 / 60; }
  }
});

test('todo elemento tem um fim próprio, curto, e uma cor para o corpo', () => {
  const vistos = new Set();
  for (const el of ELEMENTOS) {
    assert.ok(FINS[el]?.length, el);
    assert.ok(corDoCorpo(el) > 0, el);
    vistos.add(JSON.stringify(FINS[el]));
    for (const p of FINS[el]) {
      const fim = (p.espera ?? 0) + (p.dura + (p.faixas ?? 0) * (p.entre ?? 0)) * (p.partes ? 1.15 : 1);
      assert.ok(p.dura > 0 && fim <= 0.85, `${el}: ${fim}`);
      if (p.modo) assert.ok(['cheio', 'luz', 'tinge'].includes(p.modo), el);
      assert.ok(!(p.camada >= 11.7), `${el} não entra na camada do contraste`);
    }
  }
  assert.equal(vistos.size, ELEMENTOS.length);
  assert.deepEqual(Object.keys(FINS).sort(), [...ELEMENTOS].sort());
});

/** Quem caiu, com um desenho de 24 por 20. */
const caido = (mais) => ({ ...inimigo(), escala: 1, gelo: false, preso: 0, pedra: false, elemento: null, elite: false, sprite: { x: 20, y: 0, flipX: false, texture: { key: 'arte' }, frame: { name: 'orc_1', width: 24, height: 20 } }, ...mais });
function comRestos() {
  globalThis.Phaser ??= { BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1, SCREEN: 4 } };
  const c = { jogador: { x: 0, y: 0 }, add: { image: () => { const i = imagem(); i.eu = i; i.frame = { width: 24, height: 20 }; return i; } } };
  return new Restos(c);
}
const passar = (r, s) => { for (let i = 0; i < Math.round(s * 60); i++) { r.avancar(1 / 60); r.desenhar(); } };

test('cada fim começa no desenho de quem caiu, acaba sozinho e devolve tudo', () => {
  for (const elemento of ELEMENTOS) for (const elite of [false, true]) {
    const r = comRestos();
    r.cair(caido({ elemento, elite, kx: 300, ky: 0 }));
    assert.ok(r.emUso > 0 && acesos(r.lista).every((q) => q.quadro === 'orc_1'), elemento);
    passar(r, 1.2);
    assert.equal(r.emUso, 0, elemento);
    assert.ok(r.lista.every((q) => q.t < 0 && !q.s.visible), elemento);
  }
});

test('o último elemento decide o fim; gelo preso quebra, estátua esmigalha, e sem elemento vale a fonte', () => {
  const r = comRestos();
  assert.equal(r.elementoDe(caido({ elemento: 'agua' }), 'fogo'), 'agua');
  assert.equal(r.elementoDe(caido({ elemento: 'fogo', gelo: true, preso: 1 })), 'gelo');
  assert.equal(r.elementoDe(caido({ elemento: 'fogo', gelo: true, preso: 0 })), 'fogo');
  assert.equal(r.elementoDe(caido({ elemento: 'fogo', pedra: true })), 'terra');
  assert.equal(r.elementoDe(caido(), 'barril'), 'fogo');
  assert.equal(r.elementoDe(caido(), null), 'luz');
});

test('a horda inteira caindo junta não passa do limite, e quem cai fora da tela não gasta nada', () => {
  const r = comRestos();
  for (let k = 0; k < 30; k++) {
    for (let i = 0; i < 40; i++) r.cair(caido({ elemento: ELEMENTOS[i % 10] }));
    assert.ok(r.emUso <= RESTOS.total && r.emUso === acesos(r.lista).length);
    passar(r, 1 / 60);
  }
  r.limpar();
  assert.equal(r.emUso, 0);
  r.cair(caido({ x: 900, elemento: 'fogo' }));
  assert.equal(r.emUso, 0);
});

test('os pedaços voam para o lado do golpe; sem empurrão, o vento leva para longe de você', () => {
  const r = comRestos();
  r.cair(caido({ elemento: 'gelo', kx: 400, ky: 0 }));
  const media = (l) => l.reduce((s, q) => s + q.vx, 0) / l.length;
  assert.ok(media(acesos(r.lista).filter((q) => q.corte)) > 40);
  r.limpar();
  r.cair(caido({ elemento: 'vento', x: -50 }));
  assert.ok(acesos(r.lista)[0].vx < -100);
});

test('com Clarões desligado, ninguém vira um vulto aceso ao cair', () => {
  opcoes.claroes = false;
  try {
    for (const elemento of ELEMENTOS) {
      const r = comRestos();
      r.cair(caido({ elemento }));
      assert.ok(acesos(r.lista).filter((q) => !q.corte).every((q) => q.modo === 'tinge'), elemento);
    }
  } finally { opcoes.claroes = true; }
});

test('o corte usa só a parte visível do desenho, e o espelhado parte do mesmo lugar', () => {
  const frame = { name: 'orc_1', width: 45, height: 44, cutWidth: 45, cutHeight: 44, realWidth: 66, realHeight: 62, data: { trim: true, spriteSourceSize: { x: 9, y: 16 } } };
  assert.deepEqual(caixaDe(frame), { x: 9, y: 16, l: 45, a: 44, L: 66, A: 62 });
  for (const flipX of [false, true]) {
    const r = comRestos();
    r.cair(caido({ elemento: 'gelo', sprite: { x: 100, y: 50, flipX, originX: 0.5, originY: 0.5, texture: { key: 'arte' }, frame } }));
    const partes = acesos(r.lista).filter((q) => q.corte);
    const cortes = partes.map((q) => q.s._setCrop);
    assert.equal(cortes.reduce((s, [, , l, a]) => s + l * a, 0), 45 * 44, 'os pedaços cobrem o corpo inteiro, sem sobra');
    assert.ok(cortes.every(([x, y, l, a]) => x >= 9 && y >= 16 && x + l <= 54 && y + a <= 60));
    const meio = partes.reduce((s, q) => s + q.x, 0) / partes.length;
    assert.ok(Math.abs(meio - (100 + (flipX ? 1.5 : -1.5))) < 0.01, 'o meio do corpo fica onde estava');
  }
});
