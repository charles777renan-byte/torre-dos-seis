import test from 'node:test';
import assert from 'node:assert/strict';
import { TRACOS } from '../src/dados/tracos.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { analisar, aprenderTraco, avancarTracos, jaVisto, lembrarGolpe, tracosNoInstante } from '../src/sistemas/tracos.js';
import { Tracos } from '../src/entidades/Tracos.js';

globalThis.Phaser ??= { Scene: class {}, Scenes: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { Jogador } = await import('../src/entidades/Jogador.js');

const nada = () => {};
/** Cena de mentira com os traços pedidos e inimigos parados. */
function cena(ids, inimigos = []) {
  const estado = criarEstado();
  for (const id of ids) aprenderTraco(estado, id);
  let serie = 0;
  const vivos = inimigos.map(([x, y]) => ({ x, y, raio: 6, vivo: true, serie: ++serie, tipo: {}, elite: false }));
  const objeto = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => objeto), set: () => true });
  const c = {
    estado, atuais: { dano: 1, area: 1, recarga: 1, velocidade: 100 }, feridas: [], golpe: { dados: { id: 'golpe_asahi' } }, add: { image: () => objeto },
    efeitos: new Proxy({}, { get: (_, k) => (['luz', 'fogo', 'sombras'].includes(k) ? { explode: nada } : nada) }),
    jogador: { x: 0, y: 0 }, mundo: { chefes: [] },
    horda: { vivos, maisDenso: () => vivos[0] ?? null, noCirculo: (x, y, r, fn) => vivos.filter((e) => e.vivo && Math.hypot(e.x - x, e.y - y) <= r + e.raio).forEach(fn) },
    danificar: (e, dano, fonte, _x, _y, _f, repetido = false) => c.feridas.push({ x: e.x, dano, fonte, repetido }),
  };
  c.tracos = new Tracos(c);
  c.correr = (t) => { for (let i = 0; i < Math.round(t * 60); i++) { for (const f of avancarTracos(estado.tracos, 1 / 60)) if (f === 'exagero') c.tracos.exagerar(); c.tracos.avancar(1 / 60); } };
  return c;
}

test('são doze traços, cada um com nome e frase próprios', () => {
  assert.equal(Object.keys(TRACOS).length, 12);
  assert.equal(new Set(Object.values(TRACOS).map((t) => t.nome)).size, 12);
  const e = criarEstado();
  for (const id of Object.keys(TRACOS)) aprenderTraco(e, id);
  for (let i = 0; i < 600; i++) avancarTracos(e.tracos, 1 / 10);
});

test('Golpe Já Visto: cada golpe do mesmo inimigo dói menos, até 40%, e os outros não mudam', () => {
  const e = criarEstado();
  const orc = { nome: 'Orc' };
  lembrarGolpe(e.tracos, orc);
  assert.equal(jaVisto(e.tracos, orc), 1, 'sem o traço, nada muda');
  aprenderTraco(e, 'golpeVisto');
  const passa = [];
  for (let i = 0; i < 8; i++) { passa.push(Math.round(jaVisto(e.tracos, orc) * 100)); lembrarGolpe(e.tracos, orc); }
  assert.deepEqual(passa, [100, 92, 84, 76, 68, 60, 60, 60]);
  assert.equal(jaVisto(e.tracos, { nome: 'Slime' }), 1);
  assert.equal(jaVisto(e.tracos, undefined), 1);
  assert.deepEqual(JSON.parse(JSON.stringify(e.tracos)).golpeVisto, { vistos: { Orc: 5 } }, 'cabe na subida guardada');
});

test('Marcha Alta: a esquiva acelera por 3 s', () => {
  const e = criarEstado();
  aprenderTraco(e, 'marcha');
  const j = {
    guardadas: 1, esquivando: 0, esperaEsquiva: 0, invulneravel: 0, maximoDeEsquivas: 1, parada: false, dir: { x: 1, y: 0 }, rumo: {}, x: 0, y: 0,
    cena: { estado: e, atributos: { esquiva: 3 }, reliquias: { aoEsquivar: nada }, poderes: {} },
  };
  assert.ok(Jogador.prototype.esquivar.call(j));
  const com = () => { const a = { velocidade: 100, recarga: 1 }; tracosNoInstante(e.tracos, a); return [Math.round(a.velocidade), a.recarga]; };
  assert.deepEqual(com(), [120, 0.8]);
  avancarTracos(e.tracos, 2.9);
  assert.deepEqual(com(), [120, 0.8]);
  avancarTracos(e.tracos, 0.2);
  assert.deepEqual(com(), [100, 1]);
});

test('Análise: a terceira fonte diferente expõe, uma vez só', () => {
  const e = criarEstado();
  aprenderTraco(e, 'analise');
  const slime = {};
  assert.deepEqual(['fogo', 'fogo', 'gelo', 'gelo', 'golpe_asahi', 'raio'].map((f) => analisar(e.tracos, slime, f)), [false, false, false, false, true, false]);
  assert.equal(slime.exposto, true);
  assert.equal(analisar({}, {}, 'fogo'), false);
});

test('Clarão Negro: o crítico explode em volta, sem ferir de novo quem levou, e um clarão não puxa outro', () => {
  const c = cena(['clarao'], [[0, 0], [20, 0], [200, 0]]);
  const [alvo] = c.horda.vivos;
  c.tracos.aoFerir(alvo, 50, 'fogo', false);
  c.correr(0.1);
  assert.equal(c.feridas.length, 0);
  c.tracos.aoFerir(alvo, 50, 'fogo', true);
  c.tracos.aoFerir(alvo, 50, 'fogo', true);
  c.correr(0.1);
  assert.deepEqual(c.feridas, [{ x: 20, dano: 30, fonte: 'clarao', repetido: true }]);
});

test('Sombra Fiel: só o golpe corpo a corpo é repetido, com metade do dano, e nunca em outro inimigo', () => {
  const c = cena(['sombraFiel'], [[10, 0], [20, 0]]);
  const [a, b] = c.horda.vivos;
  c.tracos.aoFerir(a, 40, 'fogo', false, 90);
  c.tracos.aoFerir(a, 40, 'golpe_asahi', false, 90);
  c.tracos.aoFerir(b, 40, 'golpe_asahi', false, 90);
  c.tracos.aoFerir(a, 6, 'golpe_asahi', false, 0); // a brasa que a Cajadada deixou no chão
  b.serie = 99; // caiu, e o mesmo objeto virou outro inimigo
  c.correr(0.1);
  assert.equal(c.feridas.length, 0);
  c.correr(0.2);
  assert.deepEqual(c.feridas, [{ x: 10, dano: 20, fonte: 'sombraFiel', repetido: true }]);
});

test('Exagero: espera um grupo, explode uma vez e deixa o herói lento por 2 s', () => {
  const d = TRACOS.exagero;
  const c = cena(['exagero'], [[50, 0], [60, 0]]);
  c.correr(d.estreia + 5);
  assert.equal(c.feridas.length, 0, 'dois inimigos não valem');
  const chegando = cena(['exagero'], [[50, 0]]);
  chegando.mundo.chefes.push({});
  chegando.horda.vivos[0].intocavel = true;
  chegando.correr(d.estreia + 3);
  assert.equal(chegando.feridas.length, 0, 'o chefe ainda está caindo do céu');
  chegando.horda.vivos[0].intocavel = false;
  chegando.correr(2);
  assert.ok(chegando.tracos.queda || chegando.feridas.length);
  const e = cena(['exagero'], [[50, 0], [60, 0], [70, 0], [50, 20], [60, 20], [400, 0]]);
  e.estado.nivel = 11;
  e.correr(d.estreia + d.preparo + 0.1);
  assert.equal(e.feridas.length, 5);
  assert.equal(e.feridas[0].dano, d.dano + d.porNivel * 10);
  const lento = () => { const a = { velocidade: 100 }; tracosNoInstante(e.estado.tracos, a); return a.velocidade; };
  assert.equal(lento(), 65);
  e.correr(2);
  assert.equal(lento(), 100);
  e.correr(d.intervalo - 6);
  assert.equal(e.feridas.length, 5);
  // Trocar de andar no meio do preparo cancela a queda.
  e.estado.tracos.exagero.espera = 0;
  e.correr(0.2);
  assert.ok(e.tracos.queda);
  e.tracos.aoTrocarDeAndar();
  e.correr(1);
  assert.equal(e.feridas.length, 5);
});
