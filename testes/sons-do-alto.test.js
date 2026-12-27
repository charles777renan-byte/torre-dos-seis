import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SONS, LUGARES, variacoes } from '../src/dados/sons.js';
import { MUSICA } from '../src/dados/musica.js';
import { DICAS } from '../src/dados/dicas.js';
import { CHEFES } from '../src/dados/chefes.js';
import { GELEIRAS_ALTAS } from '../src/dados/andares/index.js';
import { ALVO, fabricar, fabricarEco, sonoridade, TAXA } from '../src/som/oficina.js';
import { agendarPasso } from '../src/sistemas/musica.js';
import { TAMANHOS, TELA, lugaresDaInterface } from '../src/sistemas/tela.js';
import { quebrar } from '../src/sistemas/mudancas.js';
import { fimDoPerigo } from '../src/sistemas/perigo.js';
import { haSaida } from '../ferramentas/saida.js';

// Quem toca cada um está no plano: Escudeiro e Arremessador, Rei, Filhote e Cultista, o ninho, Dragão e o lugar.
const DO_FORTE = ['broquel', 'broquelQuebra', 'avancoAvisa', 'avancoCorre', 'rochaErgue', 'rochaCai', 'fileiraMarcha', 'muralhaSobe', 'muralhaDesce', 'passoLonge', 'passoDoRei', 'crateraAbre', 'crateraFecha', 'coroaRacha', 'reiAtola'];
const DO_NINHO = ['filhotePuxa', 'filhoteSopra', 'filhoteCansa', 'ritoLiga', 'ritoCura', 'fioEstala', 'asasNoAlto', 'sombraSopra', 'ninhoTrinca', 'ninhoAbre', 'olhoVenta', 'escamaCrava', 'escamaVolta', 'dragaoPatina', 'dragaoCai', 'soproVarre'];
const DOS_CHEFES = ['gigante', 'dragao'].flatMap((id) => CHEFES[id].ataques.map((a) => `chefe_${a.id}`));
const DO_LUGAR = GELEIRAS_ALTAS.flatMap(({ id }) => [`passo_${id}`, `chao_${id}`, `detalhe_${id}`]);
const ABATES = ['escudeiro', 'arremessador', 'filhote', 'cultista'].map((id) => `abate_${id}`);
// A Rasante em cruz divide o nome com o golpe do Lich, que já existia.
const NOVOS = [...DO_FORTE, ...DO_NINHO, ...DOS_CHEFES.filter((id) => id !== 'chefe_cruz'), ...DO_LUGAR, ...ABATES];

const pico = (c) => c.reduce((m, x) => Math.max(m, Math.abs(x)), 0);

test('todo som dos andares 7 e 8 existe e tem receita só dele', () => {
  for (const id of [...NOVOS, ...DOS_CHEFES, 'resgate']) assert.ok(SONS[id], id);
  const donos = new Map();
  for (const [id, r] of Object.entries(SONS)) { assert.ok(!donos.has(r), `${id} é o mesmo som que ${donos.get(r)}`); donos.set(r, id); }
  assert.ok(!/EMPRESTADOS/.test(readFileSync('src/dados/sons.js', 'utf8')));
});

test('os sons novos saem no volume pedido, sem estourar e sem buraco no começo', () => {
  for (const id of NOVOS) for (let k = 1; k <= Math.min(3, variacoes(SONS[id])); k++) {
    const r = SONS[id];
    const canais = fabricar(r, k);
    const p = Math.max(...canais.map(pico));
    assert.ok(p > 0.004 && p < 0.99, `${id}: pico ${p}`);
    assert.ok(Math.abs(sonoridade(canais) / (ALVO * r.v) - 1) < 0.15, `${id}: volume fora do pedido`);
    if (r.volta) continue;
    // O ouvido liga o som ao que vê: ele começa junto com o golpe.
    assert.ok(pico(canais[0].slice(0, TAXA * 0.14)) > p * 0.04, `${id}: demora a começar`);
    assert.ok(canais[0].length > r.d * TAXA * 0.2, `${id}: quase tudo é vazio`);
  }
});

test('o que mais repete varia, é curto e discreto', () => {
  for (const id of ['broquel', ...ABATES.slice(0, 1), 'abate_filhote', 'escamaCrava', 'passo_forte', 'passo_ninho']) {
    const r = SONS[id];
    assert.ok(variacoes(r) >= 5 && r.v <= 0.32 && r.d <= 0.5 && r.mono, id);
  }
  // O escudo segura vários golpes por segundo.
  assert.ok(SONS.broquel.v <= 0.2 && SONS.broquel.cada === 0.05 && SONS.broquel.d <= 0.15);
  for (const { id } of GELEIRAS_ALTAS) assert.ok(SONS[`chao_${id}`].volta && SONS[`chao_${id}`].v <= 0.06, id);
});

test('o que decide a luta nunca é cortado e abre espaço na música', () => {
  for (const id of ['reiAtola', 'dragaoCai', 'coroaRacha', 'ninhoTrinca', 'ninhoAbre', 'muralhaSobe', 'asasNoAlto', 'sombraSopra', 'fileiraMarcha', 'passoLonge']) assert.ok(SONS[id].forte && SONS[id].abaixa > 0, id);
  assert.ok(SONS.reiAtola.v >= 0.85 && SONS.dragaoCai.v >= 0.85);
});

test('a voz de cada golpe dos dois guardiões acaba perto da hora em que ele cai', () => {
  for (const id of ['gigante', 'dragao']) for (const { id: ataque } of CHEFES[id].ataques) {
    if (ataque === 'cruz' || ataque === 'sopro') continue;
    const { aviso } = CHEFES[id][ataque];
    const dura = fabricar(SONS[`chefe_${ataque}`], 1)[0].length / TAXA;
    assert.ok(dura > aviso * 0.75 && dura < aviso + (CHEFES[id][ataque].intervalo ?? 0) + 0.95, `${ataque}: ${dura.toFixed(2)} s para um aviso de ${aviso}`);
  }
});

test('o sopro do Dragão dura a varrida inteira e acaba com ela, sem puxar para um lado', () => {
  const { aviso, varre, fatias } = CHEFES.dragao.sopro;
  const forca = (c, de, ate) => { let s = 0; for (let i = Math.floor(de * TAXA); i < Math.min(c.length, ate * TAXA); i++) s += c[i] ** 2; return s / (ate - de); };
  for (const [id, comeco] of [['chefe_sopro', aviso], ['soproVarre', 0]]) {
    const [e, d] = fabricar(SONS[id], 1);
    const cada = Array.from({ length: fatias }, (_, i) => forca(e, comeco + (i * varre) / fatias, comeco + ((i + 1) * varre) / fatias));
    assert.ok(Math.min(...cada) > Math.max(...cada) * 0.2, `${id}: falha no meio (${cada.map((v) => v.toFixed(4))})`);
    assert.ok(forca(e, comeco + varre + 0.2, comeco + varre + 0.4) < Math.max(...cada) * 0.1, `${id}: sobra som`);
    const [x, y] = [forca(e, 0, 3), forca(d, 0, 3)];
    assert.ok(Math.abs(x - y) / (x + y) < 0.15, `${id} puxa para um lado`); // a varrida tanto vai para cá como para lá
  }
});

test('o Forte ecoa largo e tarde; o Ninho, aberto em cima, quase não devolve', () => {
  const { forte, ninho, gruta } = LUGARES;
  for (const l of [forte, ninho]) for (const c of fabricarEco(l)) assert.ok(c.every(Number.isFinite));
  assert.ok(forte.cauda > gruta.cauda && forte.paredes[0][0] > gruta.paredes[0][0] && ninho.cauda < forte.cauda);
  assert.ok(ninho.paredes.length < forte.paredes.length);
});

test('a trilha ganha um toque só nos andares 7 e 8, e o resto continua igual', () => {
  /** Quantas vozes a trilha agenda em quatro compassos. */
  const vozes = (c) => {
    let n = 0;
    const no = new Proxy(() => no, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : no), apply: () => no, set: () => true });
    const ctx = { currentTime: 0, createGain: () => no, createBiquadFilter: () => no, createOscillator: () => { n++; return no; }, createBufferSource: () => { n++; return no; } };
    for (let i = 0; i < 64; i++) agendarPasso({ ctx, musica: no, ruido: null }, i, i * 0.1, 0.1, c);
    return n;
  };
  assert.deepEqual(Object.keys(MUSICA.lugares).slice(0, 2), GELEIRAS_ALTAS.map((a) => a.id)); // os da Forja vêm depois
  const base = vozes({ perigo: 0.5 });
  for (const andar of ['masmorra', 'gruta', 'lago', undefined]) assert.equal(vozes({ perigo: 0.5, andar }), base, String(andar));
  for (const { id } of GELEIRAS_ALTAS) {
    assert.equal(MUSICA.lugares[id].quando.length, 16);
    assert.ok(vozes({ perigo: 0.5, andar: id }) > base, id);
    assert.equal(vozes({ perigo: 0.05, andar: id }), vozes({ perigo: 0.05 }), 'com a sala vazia, só a harpa');
    assert.equal(vozes({ perigo: 0.5, andar: id, quieto: true }), vozes({ perigo: 0.5, quieto: true }), 'antes do guardião, ninguém marcha');
  }
});

test('as dicas novas cabem em duas linhas até no tamanho Grande', () => {
  const { l } = lugaresDaInterface(TELA.width / TAMANHOS[2].escala, TELA.height / TAMANHOS[2].escala);
  for (const id of ['guarda', 'abrigo', 'buraco', 'filhote', 'fio', 'leque', 'olho']) {
    assert.ok(DICAS[id] && quebrar(DICAS[id], l - 48).length <= 2, id);
    assert.doesNotMatch(DICAS[id], /[—…!]|\.\.\.|[A-ZÀ-Ú]{3}/, id);
  }
});

test('a procura acha a saída do Olho: ir para perto do Dragão e parar', () => {
  const { aviso, rajadas, intervalo, ativo, olho, ate } = CHEFES.dragao.absorvido.nevasca;
  const perigos = Array.from({ length: rajadas }, (_, i) => ({ forma: 'anel', parado: true, x: 0, y: 0, r0: olho + 405, velocidade: 0, espessura: 800, brecha: 0, angulo: 0, aviso: aviso + i * intervalo, ativo, dano: 10, t: 0 }));
  assert.ok(perigos.every((p) => fimDoPerigo(p) > p.aviso));
  let ok = 0;
  const vezes = 60;
  for (let k = 0; k < vezes; k++) {
    const a = (k / vezes) * Math.PI * 2;
    const g = k * 2.4;
    ok += haSaida({ perigos, heroi: { x: Math.cos(a) * ate, y: Math.sin(a) * ate, vx: Math.cos(g) * 126, vy: Math.sin(g) * 126 }, dir: [Math.cos(Math.round(g) * Math.PI / 4), Math.sin(Math.round(g) * Math.PI / 4)] });
  }
  assert.ok(ok / vezes >= 0.99, `${ok} de ${vezes}`);
  assert.equal(haSaida({ perigos, heroi: { x: olho + 400, y: 60, vx: 0, vy: 0 }, dir: [0, 0] }), false, 'de longe demais não dá');
});
