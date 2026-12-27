import test from 'node:test';
import assert from 'node:assert/strict';
import { LAVA, MARE, PASSOS, REVEZA } from '../src/dados/lava.js';
import { ESTEIRA } from '../src/dados/esteiras.js';
import { CELULA, COLUNAS as N, DESVIO, ESTEIRAS, mapaDaLava } from '../src/sistemas/lava.js';
import { conterEmpurrao, Chao } from '../src/sistemas/chao.js';
import { quandoSobe } from '../src/sistemas/saidaSeca.js';
import { Mare } from '../src/entidades/Mare.js';
import { Esteiras } from '../src/entidades/Esteiras.js';
import { camadasDaLava } from '../src/arte/lava.js';
import { PISOS } from '../src/arte/pisos.js';
import { ENFEITES_DO_ANDAR, quadrosDosEnfeites } from '../src/arte/enfeites.js';

const DT = 1 / 60;
const LENTA = 81; // quem anda mais devagar
const imagem = () => new Proxy({ visible: true, texture: { key: '' } }, { get: (o, k, eu) => (k === 'then' ? undefined : k in o ? o[k] : k === 'setVisible' ? (v) => { o.visible = v; return eu; } : k === 'setTexture' ? (c) => { o.texture.key = c; return eu; } : k === 'setTilePosition' ? (x, y) => { o.tx = x; o.ty = y; return eu; } : () => eu) });
const feitas = new Set();
const textura = { getContext: () => ({ createImageData: (l, a) => ({ data: new Uint8ClampedArray(l * a * 4) }), putImageData() {}, getImageData: (x, y, l, a) => ({ data: new Uint8ClampedArray(l * a * 4) }) }), refresh() {}, add() {}, width: 336 };

function cena(lava = 'oficina', x = 0, y = 0) {
  const nada = () => {};
  const c = {
    textures: { exists: (k) => feitas.has(k), createCanvas: (k) => { feitas.add(k); return textura; }, remove: (k) => feitas.delete(k), get: () => textura },
    add: { tileSprite: imagem, image: imagem }, efeitos: { anim: nada }, ditos: [], feridas: 0,
    jogador: { x, y, px: 0, py: 0, invulneravel: 0, passaPorCima: false, arrastar(vx, vy) { this.px += vx; this.py += vy; }, ferir() { c.feridas++; this.invulneravel = 0.5; return true; } },
    horda: { vivos: [] }, energia: { ativos: [] }, danificar(e, d) { e.vida -= d; }, estado: { tempo: 0 }, tocas: { expulsar: nada },
  };
  c.mundo = { vencido: false, avisar: (...a) => c.ditos.push(a) };
  c.mare = new Mare(c);
  c.esteiras = new Esteiras(c);
  c.mare.entrarNoAndar({ lava });
  c.esteiras.entrarNoAndar({});
  return c;
}
const correr = (c, t, faz = null) => { for (let i = 0; i < Math.round(t / DT); i++) { faz?.(); c.esteiras.avancar(DT); c.mare.avancar(DT); } };
/** O meio de cada célula do mapa, no mundo. */
const pontos = (c) => Array.from({ length: N * N }, (_, i) => ({ x: c.mare.ox + ((i % N) + 0.5) * CELULA, y: c.mare.oy + (Math.floor(i / N) + 0.5) * CELULA }));
const vizinhos = (i) => { const x = i % N; const y = (i - x) / N; return [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => ((y + b) & (N - 1)) * N + ((x + a) & (N - 1))); };

test('um jogo está sempre cheio; o outro avisa, enche enquanto ele esvazia, e os dois trocam', () => {
  const c = cena(); const { mare } = c; const visto = []; let antes = null; let t = 0;
  for (let i = 0; i < 26 * 60; i++) { mare.avancar(DT); t += DT; if (mare.fase !== antes) { visto.push([mare.fase, mare.jogo, Math.round(t * 10) / 10]); antes = mare.fase; } }
  assert.deepEqual(visto, [['baixa', 0, 0], ['aviso', 0, 9], ['sobe', 0, 11.5], ['baixa', 1, 12.5], ['aviso', 1, 21.5], ['sobe', 1, 24], ['baixa', 0, 25]]);
  assert.equal(REVEZA.aviso, MARE.aviso, 'saidaSeca conta com o mesmo aviso nos dois');
  assert.equal(c.ditos.length, 1);
});

test('as perguntas respondem pelos dois jogos', () => {
  const c = cena(); const { mare } = c; const todos = pontos(c);
  const cheios = todos.filter((p) => mare.emLava(p.x, p.y)); const canais = todos.filter((p) => mare.vaiAlagar(p.x, p.y));
  assert.ok(cheios.length > 5000 && canais.length > cheios.length * 1.8);
  assert.ok(cheios.every((p) => mare.vaiAlagar(p.x, p.y) && !mare.seco(p.x, p.y)));
  for (const p of canais) assert.ok(mare.fundura(p.x, p.y) >= 0 && mare.fundura(p.x, p.y) <= 34);
  mare.forcar('cheia', 5); assert.equal(mare.fase, 'aviso'); correr(c, MARE.aviso + MARE.sobe + 0.05);
  assert.equal(mare.jogo, 1); assert.ok(mare.resta < 5 && mare.resta > 4.8);
  const agora = todos.filter((p) => mare.emLava(p.x, p.y)); assert.equal(agora.length, cheios.length);
  for (const p of cheios) assert.ok(mare.emLava(p.x + DESVIO, p.y + DESVIO));
  for (const p of todos) { // beira: zero ou quase na borda, e nunca longe do que emLava diz
    const d = mare.beira(p.x, p.y); if (d > 6 && d < 58) { const e = mare.emLava(p.x, p.y); for (const a of [0, 1.57, 3.14, 4.71]) assert.equal(mare.emLava(p.x + Math.cos(a) * (d - 5), p.y + Math.sin(a) * (d - 5)), e); }
  }
});

test('forcar, segurar e a escadaria aberta', () => {
  const c = cena(); const { mare } = c;
  mare.forcar('aviso'); correr(c, 1); mare.forcar('desce'); assert.deepEqual([mare.fase, mare.jogo], ['baixa', 0]); assert.equal(quandoSobe(mare), mare.resta + MARE.aviso);
  mare.forcar('aviso', 0.1); assert.ok(mare.resta >= 1.5); mare.forcar('baixa', 30); assert.equal(mare.fase, 'baixa'); assert.equal(mare.resta, 30);
  mare.segurar(3); correr(c, 2.9); assert.equal(mare.resta, 30); correr(c, 0.2);
  mare.forcar('sobe'); correr(c, MARE.aviso + 0.5); assert.equal(mare.fase, 'sobe'); mare.forcar('desce'); assert.equal(mare.fase, 'sobe', 'quem já enche termina'); correr(c, 0.6); assert.equal(mare.jogo, 1);
  c.mundo.vencido = true; mare.forcar('aviso'); correr(c, 40); assert.deepEqual([mare.fase, mare.jogo], ['baixa', 1]);
  assert.equal(c.esteiras.forca, 0, 'a oficina para quando o guardião cai');
});

test('de qualquer grade, quem anda a 81 chega ao seco muito antes de a lava encher', () => {
  const c = cena(); const { mare } = c; let pior = 0;
  for (const p of pontos(c)) {
    if (!mare.vaiAlagar(p.x, p.y)) continue;
    let melhor = Infinity;
    for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2; for (let d = 2; d < 80; d += 2) if (!mare.vaiAlagar(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d)) { melhor = Math.min(melhor, d); break; } }
    pior = Math.max(pior, melhor);
  }
  const tempo = 0.3 + pior / LENTA;
  assert.ok(tempo < 0.8 && tempo < 1.5, `o pior lugar pede ${tempo.toFixed(2)} s, com 0,3 s de reação`);
});

test('com qualquer dos jogos cheio, dá para ir a qualquer lugar seco sem pisar na lava', () => {
  const c = cena(); const { mare } = c; const todos = pontos(c);
  const secas = (extra) => todos.map((p) => !mare.emLava(p.x, p.y) && !(extra && mare.vaiAlagar(p.x, p.y)));
  for (const tudo of [false, true]) { // e até com os dois jogos cheios ao mesmo tempo: as esteiras são pontes
    const livre = secas(tudo); const visto = new Uint8Array(N * N); const fila = [livre.indexOf(true)]; visto[fila[0]] = 1;
    for (let q = 0; q < fila.length; q++) for (const k of vizinhos(fila[q])) if (livre[k] && !visto[k]) { visto[k] = 1; fila.push(k); }
    assert.equal(fila.length, livre.filter(Boolean).length);
  }
});

test('a esteira nunca leva ninguém para a lava, nem ao contrário: parado nela, você dá a volta', () => {
  const c = cena(); const { mare, esteiras } = c; const todos = pontos(c).filter((p) => esteiras.em(p.x, p.y));
  assert.ok(todos.length > 20000); assert.ok(todos.every((p) => mare.seco(p.x, p.y)));
  for (const lado of [1, -1]) {
    esteiras.lado = lado;
    for (let i = 0; i < todos.length; i += 97) {
      const o = { ...todos[i] };
      for (let q = 0; q < 30 * 15; q++) { esteiras.levar(o, 1 / 15); assert.ok(mare.seco(o.x, o.y), 'foi parar num canal'); }
    }
    // no meio de uma delas, o carrossel fecha
    const o = { x: mare.ox + 192, y: mare.oy + 192 }; const volta = (DESVIO * 4) / ESTEIRA.v; const de = { ...o }; let longe = 0;
    for (let q = 0; q < Math.round(volta * 60); q++) { esteiras.levar(o, DT); longe = Math.max(longe, Math.hypot(o.x - de.x, o.y - de.y)); }
    assert.ok(Math.hypot(o.x - de.x, o.y - de.y) < 12, `sobrou ${Math.hypot(o.x - de.x, o.y - de.y)}`); assert.ok(longe > 340 && longe < 380);
  }
});

test('o chão seguro da Erupção e o buraco do Titã também valem nos canais, e tudo se desenha', () => {
  const c = cena(); const { mare, esteiras } = c; const [x, y] = [mare.ox + 64, mare.oy + 130]; assert.ok(mare.emLava(x, y));
  mare.secar(x, y, 30, 3); correr(c, 0.5); assert.ok(!mare.emLava(x, y)); mare.beber(x, y + 256, 40, 3); correr(c, 1); assert.ok(!mare.emLava(x, y + 256)); assert.ok(Math.abs(mare.beira(x, y + 256) - 40) < 3);
  for (const fase of ['aviso', 'sobe']) { mare.forcar(fase); for (let i = 0; i < 4; i++) { correr(c, 1); mare.desenhar({ scrollX: i * 90 - 200, scrollY: -300 }); esteiras.desenhar({ scrollX: i * 90 - 200, scrollY: -300 }); } }
  assert.ok(esteiras.emPe.length >= 2 && esteiras.emPe.length <= 4 && esteiras.cantos.length <= 12, 'poucas faixas, qualquer que seja a tela');
  mare.maior?.(true); correr(c, 20); assert.ok(mare.nivel <= 1);
});

test('entrar num canal cheio queima pouco; ser pego pela troca, muito', () => {
  const c = cena(); const { mare } = c; const novo = (x, y) => ({ x, y: y - 3, vivo: true, vida: 100, vidaMax: 100, tipo: {}, elite: false, queimouNa: 0 });
  const [noCheio, noVazio] = c.horda.vivos = [novo(mare.ox + 64, mare.oy + 120), novo(mare.ox + 320, mare.oy + 120)];
  correr(c, 8); assert.deepEqual([noCheio.vida, noVazio.vida], [100 - LAVA.canal * 100, 100]);
  correr(c, 6); assert.equal(noVazio.vida, 100 - LAVA.horda * 100);
});

test('contra a esteira ainda se anda, a favor se corre, e a horda não fica parada', () => {
  assert.equal(conterEmpurrao(ESTEIRA.v, 0), 1, 'o jogo não corta o empurrão');
  assert.ok(LENTA - ESTEIRA.v >= 40);
  const c = cena(); const { esteiras, mare, jogador } = c;
  const meio = { x: mare.ox + 192, y: mare.oy + 300 }; Object.assign(jogador, { x: meio.x, y: meio.y - 6 });
  esteiras.avancar(DT); assert.deepEqual([jogador.px, jogador.py], [0, ESTEIRA.v]);
  // atravessar um canal cheio pela ponte, contra a esteira
  assert.ok((26 * 2) / (LENTA - ESTEIRA.v) < MARE.aviso);
  const novo = (velocidade, tipo = {}, extra = {}) => ({ ...meio, vivo: true, velocidade, preso: 0, tipo, ...extra });
  const [comum, lento, preso, voa, chefe, parada] = c.horda.vivos = [novo(60), novo(30), novo(30, {}, { preso: 1 }), novo(60, { voa: true }), novo(20, { chefe: true }), novo(0)];
  for (let i = 0; i < 60; i++) esteiras.avancar(DT);
  const foi = (e) => Math.round(e.y - meio.y); assert.deepEqual([comum, lento, preso, voa, chefe, parada].map(foi), [40, 24, 40, 0, 0, 0]);
});

test('ela traz os cristais, não os some no horizonte e não segura os que já voam até você', () => {
  const c = cena(); const { esteiras, mare, jogador, energia } = c; const { ox, oy } = mare; Object.assign(jogador, { x: ox + 192, y: oy + 300 });
  const [vem, some, voa] = energia.ativos = [{ x: ox + 192, y: oy + 250, vel: 0 }, { x: ox + 192, y: oy + 530, vel: 0 }, { x: ox + 192, y: oy + 250, vel: 60 }]; const y = some.y;
  for (let i = 0; i < 60; i++) esteiras.avancar(DT);
  assert.ok(Math.abs(vem.y - oy - 290) < 1); assert.equal(some.y, y); assert.equal(voa.y, oy + 250);
});

test('virar avisa, para, inverte e volta sozinho', () => {
  const c = cena(); const { esteiras, mare } = c; const p = [mare.ox + 192, mare.oy + 300]; const v = () => { const e = esteiras.em(...p); return e.uy * e.v; };
  assert.equal(v(), ESTEIRA.v); esteiras.virar(2);
  correr(c, ESTEIRA.aviso / 2); assert.ok(v() > 0 && v() < ESTEIRA.v * 0.6); correr(c, ESTEIRA.aviso / 2 + 0.5); assert.equal(v(), -ESTEIRA.v);
  correr(c, 1); assert.equal(v(), -ESTEIRA.v); correr(c, 0.6 + ESTEIRA.aviso + 0.5); assert.equal(v(), ESTEIRA.v);
  correr(c, 10); assert.equal(v(), ESTEIRA.v);
});

test('o chão diz esteira, e nada se planta em cima dela nem dos canais', () => {
  const c = cena(); const { mare, esteiras } = c; const chao = Object.create(Chao.prototype); Object.assign(chao, { cena: c, tipo: null, mascara: null, faixas: [], placas: [], pistas: [], estradas: [], leque: { ate: -1, nasceu: [] }, clareira: null });
  chao.correnteza = () => null; chao.postoEm = () => false;
  assert.equal(chao.em(mare.ox + 192, mare.oy + 300), 'esteira'); assert.equal(chao.em(0, 0), 'firme'); assert.equal(chao.em(mare.ox + 64, mare.oy + 130), 'lava');
  let cabem = 0;
  for (const p of pontos(c)) if (mare.cabeEnfeite(p.x, p.y)) { cabem++; assert.ok(!esteiras.em(p.x, p.y) && mare.seco(p.x, p.y)); }
  assert.ok(cabem > 1500);
  for (const p of pontos(c).filter((_, i) => i % 211 === 0)) { const s = mare.secoPerto(p.x, p.y, 160, 30); assert.ok(s && mare.seco(s.x, s.y)); if (s.x !== p.x) assert.ok(!esteiras.em(s.x, s.y)); }
  const q = esteiras.perto(mare.ox + 230, mare.oy + 300); assert.deepEqual([q.x - mare.ox, q.uy, q.d], [192, 1, 38]);
});

test('você começa longe dos canais e das esteiras, com as chapas alinhadas, onde quer que esteja', () => {
  for (let i = 0; i < 130; i++) { const c = cena('oficina', i * 1.37, -i * 2.71); const { x, y } = c.jogador; assert.ok(c.mare.beira(x, y) >= 38 && !c.esteiras.em(x, y), `${x} ${y}: ${c.mare.beira(x, y)}`); assert.ok(c.mare.ox % 64 === 0 && c.mare.oy % 64 === 0); }
});

test('nos outros andares as esteiras não existem, e nada é sorteado', () => {
  const sorte = Math.random; Math.random = () => { throw new Error('sorteio'); };
  try {
    for (const lava of ['minas', 'rio', null]) { const c = cena(lava); c.esteiras.virar(3); correr(c, 2); c.esteiras.desenhar({ scrollX: 0, scrollY: 0 }); assert.ok(!c.esteiras.ativa && c.esteiras.em(192, 300) === null && c.esteiras.perto(0, 0) === null && !c.esteiras.levar({ x: 0, y: 0 }, 1)); assert.equal(c.mare.reveza, false); }
    const c = cena(); correr(c, 30); // nem na Oficina a luta sorteia
  } finally { Math.random = sorte; }
});

test('rosa só no contorno, e nenhuma pintura de lava em cima das esteiras', () => {
  const { leito, brasas, contorno, niveis } = camadasDaLava('oficina'); const { esteira, degrau } = mapaDaLava('oficina');
  assert.ok(![leito, brasas, ...niveis].some((l) => l.includes(24) || l.includes(25)) && contorno.includes(24));
  for (let i = 0; i < N * N; i++) { const o = (Math.floor(i / N) * CELULA + 2) * 1024 + (i % N) * CELULA + 2; if (esteira[i]) assert.ok(!brasas[o] && !contorno[o] && niveis.every((l) => !l[o])); else assert.equal(niveis[PASSOS][o] >= 13 && niveis[PASSOS][o] <= 21, degrau[i] <= PASSOS); }
  assert.ok(PISOS.oficina && ENFEITES_DO_ANDAR.oficina.every((e) => quadrosDosEnfeites()[`chao_${e}`]));
  assert.equal(ESTEIRAS.em[1] - ESTEIRAS.em[0], DESVIO);
});

test('o laço da Oficina com 300 inimigos e 250 cristais custa pouco', () => {
  const c = cena(); c.horda.vivos = Array.from({ length: 300 }, (_, i) => ({ x: (i * 37) % 700, y: (i * 53) % 500, vivo: true, vida: 1e9, vidaMax: 100, velocidade: 50, preso: 0, tipo: {}, queimouNa: 0 })); c.energia.ativos = Array.from({ length: 250 }, (_, i) => ({ x: (i * 41) % 700, y: (i * 29) % 400, vel: 0 }));
  correr(c, 20); const t = performance.now(); correr(c, 10); const cada = (performance.now() - t) / 600;
  assert.ok(cada < 0.5, `${cada.toFixed(3)} ms por quadro`); assert.equal(LAVA.horda, 0.35);
});
