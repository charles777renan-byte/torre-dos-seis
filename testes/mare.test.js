import test from 'node:test';
import assert from 'node:assert/strict';
import { LAVA, MARE, PASSOS, TEMPERA } from '../src/dados/lava.js';
import { CELULA, COLUNAS as N, RELEVOS, TRILHO, mapaDaLava } from '../src/sistemas/lava.js';
import { Mare } from '../src/entidades/Mare.js';
import { Tempera } from '../src/entidades/Tempera.js';
import { Santuarios } from '../src/entidades/Santuarios.js';
import { Escadaria } from '../src/entidades/Escadaria.js';
import { camadasDaLava, nomesDaLava } from '../src/arte/lava.js';
import { DICAS } from '../src/dados/dicas.js';

const DT = 1 / 60;
const TIPOS = Object.keys(RELEVOS);
const imagem = () => new Proxy({ visible: true, texture: { key: '' } }, { get: (o, k, eu) => (k === 'then' ? undefined : k in o ? o[k] : k === 'setVisible' ? (v) => { o.visible = v; return eu; } : k === 'setTexture' ? (c) => { o.texture.key = c; return eu; } : () => eu) });
const pintadas = new Set();
const textura = { getContext: () => ({ createImageData: (l, a) => ({ data: new Uint8ClampedArray(l * a * 4) }), putImageData() {}, getImageData: (x, y, l, a) => ({ data: new Uint8ClampedArray(l * a * 4) }) }), refresh() {}, add() {}, width: 336 };

function cena(lava = 'minas') {
  const nada = () => {};
  const c = {
    textures: { exists: (k) => pintadas.has(k), createCanvas: (k) => { pintadas.add(k); return textura; }, remove: (k) => pintadas.delete(k), get: () => textura },
    add: { tileSprite: imagem, image: imagem, graphics: imagem, rectangle: imagem },
    efeitos: { anim: nada, luz: { explode: nada }, fogo: { explode: nada } }, ditos: [], expulsos: 0, feridas: [],
    jogador: { x: 0, y: 0, andado: 0, invulneravel: 0, esquivando: 0, dir: { x: 0, y: 0 }, parada: true, get passaPorCima() { return this.esquivando > 0; }, ferir(d, causa) { if (this.invulneravel > 0) return false; c.feridas.push([d, causa.nome, causa.artigo]); this.invulneravel = 0.5; return true; } },
    horda: { vivos: [] }, danos: [], danificar(e, d, fonte) { c.danos.push([e, d, fonte]); e.vida -= d; },
    estado: { tempo: 0 },
  };
  c.mundo = { vencido: false, avisar: (...a) => c.ditos.push(a) };
  c.tocas = { expulsar: () => { c.expulsos++; } };
  c.mare = new Mare(c);
  c.tempera = new Tempera(c);
  c.mare.entrarNoAndar({ lava });
  return c;
}
const correr = (c, t, faz = null) => { for (let i = 0; i < Math.round(t / DT); i++) { faz?.(); c.jogador.invulneravel = Math.max(0, c.jogador.invulneravel - DT); c.mare.avancar(DT); } };
/** Um ponto do mundo cuja célula serve. */
function achar(c, serve) {
  for (let i = 0; i < N * N; i++) { const x = c.mare.ox + ((i % N) + 0.5) * CELULA; const y = c.mare.oy + (Math.floor(i / N) + 0.5) * CELULA; if (serve(x, y, i)) return { x, y }; }
  return null;
}

test('você começa no seco, longe da marca da cheia, e o trilho nunca alaga', () => {
  for (const tipo of TIPOS) {
    const c = cena(tipo);
    assert.ok(c.mare.seco(0, 0) && c.mare.beira(0, 0) > 40, tipo);
    c.mare.forcar('cheia'); correr(c, 4);
    assert.ok(c.mare.beira(0, 0) > 40, `${tipo} na cheia`);
  }
  const { degrau } = mapaDaLava('minas');
  for (let y = 0; y < N; y++) { const d = ((y * CELULA) % TRILHO.cada) - TRILHO.y; if (Math.abs(d) < 30) for (let x = 0; x < N; x++) assert.ok(degrau[y * N + x] > PASSOS); }
});

test('de qualquer ponto que alaga dá para chegar ao seco a pé antes de a lava subir', () => {
  for (const tipo of TIPOS) {
    const { degrau } = mapaDaLava(tipo);
    const d = new Float64Array(N * N).fill(Infinity);
    const fila = [];
    degrau.forEach((k, i) => { if (k > PASSOS) { d[i] = 0; fila.push(i); } });
    for (let q = 0; q < fila.length; q++) {
      const o = fila[q]; const x = o % N; const y = (o - x) / N;
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) {
        const k = ((y + b) & (N - 1)) * N + ((x + a) & (N - 1));
        if (degrau[k] === 0) continue; // o que já é lava não serve de caminho
        const custo = d[o] + Math.hypot(a, b) * CELULA;
        if (custo < d[k] - 0.01) { d[k] = custo; fila.push(k); }
      }
    }
    let pior = 0;
    degrau.forEach((k, i) => { if (k > 0 && k <= PASSOS) { assert.ok(d[i] < Infinity, `${tipo}: preso na célula ${i}`); pior = Math.max(pior, d[i]); } });
    const tempo = 0.3 + pior / 81;
    assert.ok(tempo < 1.5, `${tipo}: o pior lugar pede ${tempo.toFixed(2)} s`); // cabe até no menor aviso que um golpe pode pedir
    assert.ok(tempo < MARE.aviso);
  }
});

test('a maré segue a ordem e os tempos, e só o degrau inteiro queima', () => {
  const c = cena(); const { mare } = c;
  const visto = []; let antes = null; let t = 0;
  for (let i = 0; i < 27 * 60; i++) { mare.avancar(DT); t += DT; if (mare.fase !== antes) { visto.push([mare.fase, Math.round(t * 10) / 10]); antes = mare.fase; } assert.ok(mare.passo <= mare.nivel * PASSOS + 1e-6 && mare.nivel >= 0 && mare.nivel <= 1); }
  assert.deepEqual(visto, [['baixa', 0], ['aviso', 12], ['sobe', 14.5], ['cheia', 15.5], ['desce', 22.5], ['baixa', 25.5]]);
  assert.equal(c.expulsos, 1);
  assert.equal(c.ditos.length, 1, 'a faixa vem só no primeiro aviso');
});

test('pedir a cheia passa pelo aviso; pedir a baixa faz a lava descer; segurar para o relógio', () => {
  const c = cena(); const { mare } = c;
  mare.forcar('cheia', 3);
  assert.equal(mare.fase, 'aviso'); assert.equal(mare.nivel, 0);
  correr(c, MARE.aviso + MARE.sobe + 0.1); assert.equal(mare.fase, 'cheia'); assert.ok(mare.resta < 3 && mare.resta > 2.7);
  mare.forcar('baixa', 20); assert.equal(mare.fase, 'desce');
  correr(c, MARE.desce + 0.1); assert.equal(mare.fase, 'baixa'); assert.ok(mare.resta > 19);
  mare.forcar('aviso', 0.1); assert.ok(mare.resta >= 1.5, 'ninguém encurta o aviso demais');
  const { resta } = mare; mare.segurar(2); correr(c, 1.9); assert.ok(Math.abs(mare.resta - resta) < 0.03);
  correr(c, 1); assert.ok(mare.resta < resta - 0.8);
  mare.forcar('cheia'); correr(c, 1); mare.forcar('desce'); correr(c, 4); assert.equal(mare.nivel, 0);
  c.mundo.vencido = true; mare.forcar('cheia'); correr(c, 40); assert.equal(mare.fase, 'baixa', 'com a escadaria aberta ela fica embaixo');
});

test('andar novo ou subida retomada: a maré volta em baixa, inteira', () => {
  const c = cena(); c.mare.forcar('cheia'); correr(c, 5); assert.equal(c.mare.nivel, 1);
  c.mare.entrarNoAndar({ lava: 'rio' });
  assert.deepEqual([c.mare.fase, c.mare.nivel, c.mare.passo, c.mare.resta], ['baixa', 0, 0, MARE.baixa]);
});

test('sem lava no andar, ela não faz nada e não sorteia nada', () => {
  const c = cena(null); const sorte = Math.random; Math.random = () => { throw new Error('sorteio'); };
  try {
    c.mare.forcar('cheia'); c.mare.beber(0, 0, 50, 3); correr(c, 20); c.tempera.avancar(DT); c.mare.desenhar({ scrollX: 0, scrollY: 0 });
    assert.ok(!c.mare.ativa && !c.mare.emLava(3, 4) && !c.mare.vaiAlagar(3, 4) && c.mare.seco(3, 4) && c.mare.cabeEnfeite(3, 4));
    assert.deepEqual(c.mare.secoPerto(3, 4, 50), { x: 3, y: 4 }); assert.equal(c.mare.beira(3, 4), 60); assert.equal(c.ditos.length, 0);
  } finally { Math.random = sorte; }
});

test('pisar na lava queima na hora e a cada meio segundo; esquivando, não', () => {
  const c = cena(); const { jogador, mare } = c;
  const p = achar(c, (x, y) => mare.emLava(x, y) && mare.beira(x, y) > 14);
  Object.assign(jogador, { x: p.x, y: p.y - 6, esquivando: 1 }); correr(c, 1); assert.equal(c.feridas.length, 0);
  jogador.esquivando = 0; correr(c, 1.45);
  assert.deepEqual(c.feridas, [[LAVA.dano, 'Lava', 'a'], [LAVA.dano, 'Lava', 'a'], [LAVA.dano, 'Lava', 'a']]);
  assert.ok(jogador.invulneravel <= 0.2, 'a lava não vira escudo');
});

test('cada maré queima cada comum uma vez; elite leva metade; chefe e quem nasceu no fogo, nada', () => {
  const c = cena(); const { mare } = c;
  const p = achar(c, (x, y) => mare.vaiAlagar(x, y) && !mare.emLava(x, y) && mare.beira(x, y) > 10);
  const novo = (tipo = {}, extra = {}) => ({ x: p.x, y: p.y - 3, vivo: true, vida: 100, vidaMax: 100, tipo, elite: false, queimouNa: 0, ...extra });
  const [comum, elite, chefe, deFogo, morcego] = c.horda.vivos = [novo(), novo({}, { elite: true }), novo({ chefe: true }), novo({ daLava: true }), novo({ voa: true })];
  correr(c, 12); assert.equal(c.danos.length, 0);
  correr(c, 13.5); assert.equal(comum.vida, 65); assert.equal(elite.vida, 82.5);
  assert.deepEqual([chefe.vida, deFogo.vida, morcego.vida], [100, 100, 100]);
  assert.ok(c.danos.every((d) => d[2] === 'lava'));
  correr(c, 25.5); assert.equal(comum.vida, 30, 'na maré seguinte, de novo');
});

test('o buraco do Titã seca um círculo por um tempo', () => {
  const c = cena('rio'); const { mare } = c;
  mare.forcar('cheia'); correr(c, 4); mare.segurar(99);
  const p = achar(c, (x, y) => mare.emLava(x, y) && mare.beira(x, y) > 40);
  mare.beber(p.x, p.y, 40, 3); assert.ok(mare.emLava(p.x, p.y), 'abre aos poucos');
  correr(c, 1); assert.ok(!mare.emLava(p.x, p.y) && !mare.emLava(p.x + 30, p.y)); assert.ok(mare.vaiAlagar(p.x, p.y)); assert.ok(Math.abs(mare.beira(p.x, p.y) - 40) < 2);
  mare.desenhar({ scrollX: 0, scrollY: 0 });
  correr(c, 2.2); assert.ok(mare.emLava(p.x, p.y));
});

test('secoPerto acha o seco mais perto e respeita a folga', () => {
  const c = cena('rio'); const { mare } = c;
  const p = achar(c, (x, y) => mare.emLava(x, y) && mare.beira(x, y) > 14);
  const s = mare.secoPerto(p.x, p.y, 200); assert.ok(mare.seco(s.x, s.y));
  const f = mare.secoPerto(p.x, p.y, 300, 40); assert.ok(mare.seco(f.x, f.y) && Math.hypot(f.x - p.x, f.y - p.y) > Math.hypot(s.x - p.x, s.y - p.y));
  for (let a = 0; a < 6.28; a += 0.3) assert.ok(mare.seco(f.x + Math.cos(a) * 32, f.y + Math.sin(a) * 32));
  assert.equal(mare.secoPerto(p.x, p.y, 8), null);
});

test('correr rente à lava acende a Têmpera; parado ou longe, não', () => {
  const c = cena(); const { mare, tempera, jogador } = c;
  const p = achar(c, (x, y) => !mare.emLava(x, y) && mare.beira(x, y) > 12 && mare.beira(x, y) < 30);
  const andar = (t) => { for (let i = 0; i < Math.round(t / DT); i++) tempera.avancar(DT); };
  Object.assign(jogador, { x: p.x, y: p.y - 6, andado: 0 }); andar(10); assert.equal(tempera.cheias, 0);
  jogador.andado = 1.5; andar(TEMPERA.enche * 2 + 0.1); assert.equal(tempera.cheias, 2); assert.equal(tempera.forca, 1);
  andar(TEMPERA.enche); assert.ok(tempera.acesa); assert.equal(tempera.forca, 1 + TEMPERA.dano);
  Object.assign(jogador, { x: 0, y: 0 }); andar(TEMPERA.dura + 0.1); assert.ok(!tempera.acesa);
  Object.assign(jogador, { x: p.x, y: p.y - 6 }); andar(TEMPERA.enche * 2 + 0.1); Object.assign(jogador, { x: 0, y: 0 }); andar(6); assert.equal(tempera.cheias, 0, 'longe, as faíscas se apagam');
  Object.assign(jogador, { x: p.x, y: p.y - 6 }); andar(5); mare.entrarNoAndar({}); tempera.avancar(DT); assert.ok(!tempera.acesa);
});

test('santuários e escadaria nascem onde a lava nunca chega', () => {
  for (const tipo of TIPOS) {
    const c = cena(tipo); const { mare, jogador } = c;
    const s = Object.create(Santuarios.prototype); s.cena = c; s.lista = [];
    const e = Object.create(Escadaria.prototype); e.cena = c;
    for (let i = 0; i < 60; i++) {
      Object.assign(jogador, { x: Math.random() * 2000, y: Math.random() * 2000 });
      const p = s.sortearPonto(jogador);
      for (let a = 0; a < 6.28; a += 0.5) assert.ok(mare.seco(p.x + Math.cos(a) * 12, p.y + Math.sin(a) * 12), `${tipo}: santuário`);
      Object.assign(e, { x: jogador.x + 90, y: jogador.y + 60 }); e.sairDaLava(mare, 0.6);
      assert.ok(mare.seco(e.x, e.y) && mare.seco(e.x - e.afasta, e.y + 12) && mare.seco(e.x + e.afasta, e.y + 12), `${tipo}: escadaria`);
    }
  }
});

test('de onde quer que você vença, a escadaria e os prêmios se abrem no seco e longe dos seus pés', () => {
  for (const tipo of TIPOS) {
    const c = cena(tipo); const { mare, jogador } = c; let vezes = 0; let emCima = 0;
    const e = Object.create(Escadaria.prototype); e.cena = c;
    for (let i = 0; i < N * N; i += 37) {
      const x = mare.ox + ((i % N) + 0.5) * CELULA; const y = mare.oy + (Math.floor(i / N) + 0.5) * CELULA; if (!mare.seco(x, y)) continue;
      Object.assign(jogador, { x, y }); Object.assign(e, { x: x + 90 * Math.cos(i), y: y + 70 * Math.sin(i), afasta: 66 }); e.sairDaLava(mare, i); vezes++;
      assert.ok(mare.seco(e.x - e.afasta, e.y + 12) && mare.seco(e.x + e.afasta, e.y + 12) && mare.seco(e.x, e.y), `${tipo} ${x},${y}`);
      if ([[0, 0], [-e.afasta, 12], [e.afasta, 12]].some(([a, b]) => Math.hypot(e.x + a - x, e.y + b - y) < 19)) emCima++;
    }
    if (process.env.MOSTRA) console.log(tipo, vezes, emCima);
    assert.equal(emCima, 0, `${tipo}: ${emCima} de ${vezes}`);
  }
});

test('a pintura bate com a conta, e rosa só no contorno', () => {
  for (const tipo of TIPOS) {
    const { niveis, contorno, leito, brasas } = camadasDaLava(tipo); const { degrau } = mapaDaLava(tipo);
    const ehLava = (c) => c >= 13 && c <= 21;
    for (let k = 0; k <= PASSOS; k++) {
      let fora = 0;
      for (let i = 0; i < N * N; i++) { const o = (Math.floor(i / N) * CELULA + 2) * 1024 + (i % N) * CELULA + 2; if (ehLava(niveis[k][o]) !== degrau[i] <= k) fora++; }
      assert.ok(fora < 4, `${tipo} ${k}: ${fora} células fora do lugar`);
    }
    assert.ok(![leito, brasas, ...niveis].some((l) => l.includes(24) || l.includes(25))); assert.ok(contorno.includes(24));
  }
});

test('só as folhas do andar de agora ficam na memória', () => {
  pintadas.clear(); const c = cena('minas'); const de = (t) => [...pintadas].filter((k) => k.startsWith(`lava_${t}_`)).length; const todas = Object.keys(nomesDaLava('minas')).length - 1 + PASSOS + 1;
  assert.equal(de('minas'), todas);
  c.mare.entrarNoAndar({ lava: 'rio' }); assert.deepEqual([de('minas'), de('rio')], [0, todas]);
  c.mare.entrarNoAndar({}); assert.deepEqual([de('minas'), de('rio')], [0, 0]);
});

test('perguntar pela lava para 300 inimigos quase não custa', () => {
  const { mare } = cena('rio'); mare.forcar('cheia'); let n = 0;
  for (let i = 0; i < 3e5; i++) n += mare.emLava(i % 977, i % 613);
  const t = performance.now(); for (let q = 0; q < 200; q++) for (let i = 0; i < 300; i++) n += mare.emLava(i * 7 - q, i * 3 + q);
  const cada = (performance.now() - t) / 200; assert.ok(n > 0); assert.ok(cada < 0.3, `${cada.toFixed(3)} ms por quadro`);
});

test('os textos da lava são simples', () => { for (const id of ['mare', 'tempera']) assert.ok(DICAS[id] && !/[—…]|\.\.\./.test(DICAS[id])); });

test('pedir que ela desça durante o aviso cancela a subida', () => {
  const c = cena();
  c.mare.forcar('aviso');
  correr(c, 1);
  c.mare.forcar('desce');
  assert.deepEqual([c.mare.fase, c.mare.nivel], ['baixa', 0]);
  correr(c, MARE.aviso + 1);
  assert.deepEqual([c.mare.fase, c.mare.nivel], ['baixa', 0]);
});
