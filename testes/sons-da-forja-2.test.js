import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { SONS, LUGARES, variacoes } from '../src/dados/sons.js';
import { DA_FORJA } from '../src/dados/sonsDaForja.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { MUSICA } from '../src/dados/musica.js';
import { ALVO, fabricar, fabricarEco, sonoridade, TAXA } from '../src/som/oficina.js';
import { agendarPasso } from '../src/sistemas/musica.js';

const palavras = (s) => s.split(/\s+/);
// Os nomes combinados com quem faz os andares 11 e 12, os inimigos, os chefes, o evento e o resgate.
const COMBINADOS = palavras(`esteiraVira canalEnche canalVaza passo_oficina erupcaoRonca pedraCai pedraEsfria passo_vulcao automatoVira torretaMira torretaAtira prensaBate prensaQuebra luzApaga luzAcende
  cinzaRebite cinzaQuebra centelhaIncha centelhaEstoura ponteAfunda colossoSurge colossoPasso colossoCai colossoPeca colossoCoracao chefe_martelada chefe_morsa chefe_giro2 chefe_vapor
  fenixSurge fenixCai fenixOvo fenixTrinca fenixNasce chefe_rasante2 chefe_penas chefe_mergulho3 chefe_grito raiCabos raiAcorda`);
const LUGAR = ['oficina', 'vulcao'].flatMap((id) => [`passo_${id}`, `chao_${id}`, `detalhe_${id}`]);
const NOVOS = Object.keys(DA_FORJA).slice(Object.keys(DA_FORJA).indexOf('passo_oficina'));
/** O que avisa um perigo ou um tempo que corre. */
const AVISOS = ['canalEnche', 'torretaMira', 'centelhaIncha', 'esteiraVira', 'erupcaoRonca', 'luzApaga', 'fenixOvo', 'fenixVira', 'fenixNasce', 'colossoPeca'];
/** O que toca dezenas de vezes por minuto. */
const MUITOS = ['automatoVira', 'abate_automato', 'abate_centelha', 'cinzaRebite', 'centelhaEstoura', 'passo_oficina', 'passo_vulcao', 'pedraEsfria'];
const pico = (c) => c.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
const forca = (c, de, ate) => { let s = 0; let n = 0; for (let i = Math.floor(de * TAXA); i < ate * TAXA; i++, n++) s += (c[i] ?? 0) ** 2; return s / n; };

test('todo som da parte 2 existe com o nome combinado, e nada no jogo toca um nome sem receita', () => {
  for (const id of [...COMBINADOS, ...LUGAR, 'chao_erupcao', 'pavioCurto', 'pavioEstoura', 'cascaQuente']) assert.ok(DA_FORJA[id]?.faz, id);
  for (const [id, { som }] of Object.entries(INIMIGOS)) if (som !== 'prensa') assert.ok(SONS[`abate_${som}`], `${id}: ${som}`); // a prensa tem o prensaQuebra
  const faltam = [];
  for (const a of readdirSync('src', { recursive: true })) {
    if (!a.endsWith('.js')) continue;
    for (const [, id] of readFileSync(`src/${a}`, 'utf8').matchAll(/\btocar\??\.?\('([A-Za-z_0-9]+)'/g)) if (!SONS[id]) faltam.push(`${id} em ${a}`);
  }
  assert.deepEqual(faltam, []);
});

test('saem no volume pedido, sem estourar e sem buraco no começo', () => {
  for (const id of NOVOS) for (let k = 1; k <= Math.min(3, variacoes(SONS[id])); k++) {
    const r = SONS[id];
    const canais = fabricar(r, k);
    const p = Math.max(...canais.map(pico));
    assert.ok(p > 0.004 && p < 0.99, `${id}: pico ${p}`);
    assert.ok(Math.abs(sonoridade(canais) / (ALVO * r.v) - 1) < 0.15, `${id}: volume fora do pedido`);
    if (r.volta) continue;
    assert.ok(pico(canais[0].slice(0, TAXA * 0.14)) > p * 0.04, `${id}: demora a começar`);
    assert.ok(canais[0].length > r.d * TAXA * 0.2, `${id}: quase tudo é vazio`);
  }
});

test('o aviso de perigo nunca é cortado e fica acima do que é muito', () => {
  for (const id of AVISOS) assert.ok(SONS[id].forte, id);
  for (const id of MUITOS) { const r = SONS[id]; assert.ok(!r.forte && !r.abaixa && r.mono && r.v <= 0.24 && r.d <= 0.8 && variacoes(r) >= 3, id); }
  const maisAlto = Math.max(...MUITOS.map((id) => SONS[id].v));
  for (const id of AVISOS) assert.ok(SONS[id].v > maisAlto, id);
  assert.ok(SONS.canalEnche.v > SONS.canalVaza.v * 2, 'encher é o perigo; esvaziar é só notícia');
  assert.ok(SONS.abate_automato.v < SONS.abate_torreta.v && SONS.abate_centelha.v < SONS.centelhaEstoura.v);
  for (const id of ['chao_oficina', 'chao_vulcao']) assert.ok(SONS[id].volta && SONS[id].v <= SONS.chao_forte.v, id);
});

test('a mira da torreta e o inchaço da centelha duram o aviso inteiro e crescem até o fim', () => {
  for (const [id, aviso] of [['torretaMira', 0.9], ['centelhaIncha', 0.7]]) for (let k = 1; k <= variacoes(SONS[id]); k++) {
    const [c] = fabricar(SONS[id], k);
    const dura = c.length / TAXA;
    assert.ok(dura > aviso * 0.9 && dura < aviso + 0.12, `${id}: ${dura}`);
    assert.ok(forca(c, aviso * 0.6, aviso) > forca(c, 0, aviso * 0.4), `${id} cresce`);
  }
});

/** Altura mais forte entre 180 e 900 Hz. */
const altura = (c) => {
  let melhor = [0, 0];
  for (let f = 180; f <= 900; f += 3) {
    let a = 0; let b = 0;
    for (let i = Math.floor(0.03 * TAXA); i < Math.min(c.length, 0.15 * TAXA); i++) { a += c[i] * Math.cos((2 * Math.PI * f * i) / TAXA); b += c[i] * Math.sin((2 * Math.PI * f * i) / TAXA); }
    const m = Math.hypot(a, b);
    if (m > melhor[0]) melhor = [m, f];
  }
  return melhor[1];
};

test('a centelha tem altura firme: o tom que sobe com a cadeia é ouvido, e não some no sorteio', () => {
  const r = SONS.centelhaEstoura;
  const alturas = Array.from({ length: variacoes(r) }, (_, k) => altura(fabricar(r, k + 1)[0]));
  assert.ok(Math.max(...alturas) / Math.min(...alturas) < 1.04, alturas.join());
  assert.ok(r.gira <= 0.02 && r.cada <= 0.04);
});

test('na Oficina tudo bate e cala: nenhum ferro fica vibrando', () => {
  for (const [id, bate] of [['prensaBate', 0], ['torretaAtira', 0], ['automatoVira', 0.05], ['passo_oficina', 0], ['cinzaRebite', 0]]) for (let k = 1; k <= variacoes(SONS[id]); k++) {
    const [c] = fabricar(SONS[id], k);
    assert.ok(forca(c, bate + 0.4, bate + 0.55) < forca(c, bate, bate + 0.06) * 0.01, `${id} ${k}`);
  }
});

test('a voz de cada golpe do Colosso e da Fênix acaba perto da hora em que ele cai', async () => {
  const { CHEFES } = await import('../src/dados/chefes.js');
  for (const id of ['colosso', 'fenix']) {
    if (!CHEFES[id]) continue; // a ficha ainda não chegou
    const { pouso, queda, passada, ataques } = CHEFES[id];
    for (const som of [pouso, queda, passada?.som]) if (som) assert.ok(SONS[som], `${id}: ${som}`);
    for (const a of ataques) {
      if (a.id === 'serao') continue; // são dois golpes seguidos: quem fala é cada um deles
      const r = SONS[`chefe_${CHEFES[id].vozes?.[a.id] ?? a.id}`];
      assert.ok(r, a.id);
      const { aviso } = CHEFES[id][a.id] ?? {};
      if (!Number.isFinite(aviso)) continue;
      const dura = fabricar(r, 1)[0].length / TAXA;
      assert.ok(dura > aviso * 0.7 && dura < aviso + 0.95, `${a.id}: ${dura.toFixed(2)} s para um aviso de ${aviso}`);
    }
  }
});

test('o eco da Oficina morre logo; o do Vulcão é o mais longo e o mais escuro', () => {
  const { oficina, vulcao, minas, rio } = LUGARES;
  for (const l of [oficina, vulcao]) for (const c of fabricarEco(l)) assert.ok(c.every(Number.isFinite));
  assert.ok(oficina.cauda < minas.cauda && vulcao.cauda > rio.cauda && vulcao.brilho < minas.brilho);
  assert.ok(oficina.paredes[0][0] < vulcao.paredes[0][0]);
  for (const id of ['prensaBate', 'torretaAtira', 'chefe_martelada']) assert.ok(SONS[id].eco < 0.3, id);
  for (const id of ['chefe_grito', 'fenixSurge', 'pedraCai']) assert.ok(SONS[id].eco > 0.3, id);
});

/** O que a trilha agenda em quatro compassos: os volumes de cada toque. */
function toques(c) {
  const lista = [];
  const no = (volume) => new Proxy({}, { get: (_, k) => (k === 'connect' ? (o) => o : k === 'gain' ? { setValueAtTime() {}, exponentialRampToValueAtTime(v) { if (v > 0.0002) lista.push(v); } } : k === 'frequency' || k === 'Q' ? { setValueAtTime() {}, exponentialRampToValueAtTime() {} } : () => {}), set: () => true });
  const ctx = { createGain: no, createBiquadFilter: no, createOscillator: no, createBufferSource: no };
  for (let i = 0; i < 64; i++) agendarPasso({ ctx, musica: {}, ruido: null }, i, i * 0.1, 0.1, c);
  return lista;
}

test('os andares 11 e 12 têm batida própria: a Oficina é cheia e curta, o Vulcão é raro e longo', () => {
  const { oficina, vulcao } = MUSICA.lugares;
  for (const [andar, l] of Object.entries({ oficina, vulcao })) {
    for (const d of [l.quando, l.contra.quando, l.chefe.quando, ...l.baixo, l.bumbo, l.caixa, l.chimbal]) assert.equal(d.length, 16);
    assert.ok(toques({ perigo: 0.5, andar, chefe: true }).length > toques({ perigo: 0.5, andar }).length);
    assert.equal(toques({ perigo: 0.05, andar }).length, toques({ perigo: 0.05 }).length, 'com a sala vazia, só a harpa');
    assert.deepEqual(toques({ perigo: 0, andar, cena: 'titulo' }), toques({ perigo: 0, cena: 'titulo' }), 'no título, a trilha de sempre');
    for (const t of [...l.toques, ...l.contra.toques, ...l.chefe.toques]) assert.ok(t.f <= 900 && (t.o !== 'triangle' || t.d <= 0.08));
  }
  assert.ok(toques({ perigo: 0.5, andar: 'oficina' }).length > toques({ perigo: 0.5, andar: 'vulcao' }).length * 1.3);
  assert.ok(Math.max(...oficina.toques.map((t) => t.d)) < 0.2 && Math.max(...vulcao.toques.map((t) => t.d)) > 0.8);
});

test('os andares de batida cheia tocam mais baixo, para não passarem do Forte', () => {
  for (const id of ['minas', 'rio', 'oficina']) assert.ok(MUSICA.lugares[id].forca < 0.95, id);
  // Gravado no navegador, com o Forte em 100: Minas 101, Rio 102, Oficina 101 e Vulcão 93, no meio da luta. Aqui só se segura o número que faz isso.
  assert.ok(Math.max(...toques({ perigo: 0.5, andar: 'oficina' })) < Math.max(...toques({ perigo: 0.5, andar: 'forte' })));
});

test('os sons novos não pesam na abertura: quem fabrica é o operário, e o total é pequeno', () => {
  const inicio = performance.now();
  for (const id of NOVOS) for (let k = 1; k <= variacoes(SONS[id]); k++) fabricar(SONS[id], k);
  const ms = performance.now() - inicio;
  assert.ok(ms < 3000, `${ms.toFixed(0)} ms`); // folga larga: o computador dos testes é dividido
});
