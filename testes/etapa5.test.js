import test from 'node:test';
import assert from 'node:assert/strict';
import { criarEstado } from '../src/sistemas/estado.js';
import { frenesiNovo, contarNoFrenesi, avancarFrenesi, quebrarFrenesi, energiaDoFrenesi, parteDoFrenesi } from '../src/sistemas/frenesi.js';
import { FRENESI } from '../src/dados/frenesi.js';
import { RELIQUIAS, LIMITE_DE_RELIQUIAS } from '../src/dados/reliquias.js';
import { sortearReliquias, guardarReliquia, cheia, forcaDasReliquias, contarNoColar, avancarPedra, gastarEscudo, avancarAmpulheta, ehDeFogo } from '../src/sistemas/reliquias.js';
import { SANTUARIOS } from '../src/dados/santuarios.js';
import { sortearSantuario } from '../src/entidades/Santuarios.js';
import { Jogador } from '../src/entidades/Jogador.js';
import { ESQUIVA } from '../src/dados/movimento.js';
import { DICAS } from '../src/dados/dicas.js';
import { Dicas } from '../src/sistemas/dicas.js';
import { carregar, registrarPartida } from '../src/sistemas/salvamento.js';
import { surgimentoPorSegundo } from '../src/sistemas/surgimento.js';
import { descreverCarta } from '../src/sistemas/cartas.js';

const caixa = (v = null) => ({ v, getItem() { return this.v; }, setItem(_, x) { this.v = x; } });

/** Abates por segundo durante "segundos". */
function matar(c, ritmo, segundos) {
  let sobra = 0;
  for (let i = 0; i < segundos * 60; i++) {
    sobra += ritmo / 60;
    while (sobra >= 1) { sobra--; contarNoFrenesi(c); }
    avancarFrenesi(c, 1 / 60);
  }
}

test('cada grau do Frenesi pede o ritmo de abates do GDD', () => {
  for (const [ritmo, grau] of [[1.5, 0], [2.4, 1], [5, 2], [8, 3], [13, 4]]) {
    const c = frenesiNovo();
    matar(c, ritmo, 150);
    assert.equal(c.grau, grau, `${ritmo}/s`);
  }
});

test('o Frenesi cai sem abates, e um golpe derruba um grau', () => {
  const c = frenesiNovo();
  matar(c, 13, 150);
  quebrarFrenesi(c);
  assert.equal(c.grau, 3);
  assert.ok(Math.abs(energiaDoFrenesi(c) - 1.3) < 1e-9);
  avancarFrenesi(c, 1 / 60);
  assert.equal(c.grau, 3, 'não perde dois graus com um golpe só');
  matar(c, 0, 60);
  assert.deepEqual([c.grau, c.pontos, c.melhor], [0, 0, 4]);
  assert.equal(energiaDoFrenesi(c), 1);
  for (let i = 0; i < 1000; i++) { contarNoFrenesi(c); avancarFrenesi(c, 0.01); const p = parteDoFrenesi(c); assert.ok(p >= 0 && p <= 1); }
  assert.ok(c.pontos <= FRENESI.maximo);
});

test('relíquias: duas diferentes por vez, até quatro, com troca', () => {
  const e = criarEstado();
  for (let i = 0; i < LIMITE_DE_RELIQUIAS; i++) {
    const [a, b] = sortearReliquias(e);
    assert.notEqual(a.id, b.id);
    assert.ok(!e.reliquias[a.id] && !e.reliquias[b.id]);
    assert.ok(guardarReliquia(e, a.id));
  }
  assert.ok(cheia(e));
  const nova = sortearReliquias(e)[0].id;
  assert.equal(guardarReliquia(e, nova), false, 'sem espaço, só trocando');
  const sai = Object.keys(e.reliquias)[0];
  assert.ok(guardarReliquia(e, nova, sai));
  assert.ok(e.reliquias[nova] && !e.reliquias[sai]);
  assert.equal(Object.keys(e.reliquias).length, 4);
  for (const id of Object.keys(RELIQUIAS)) assert.ok(descreverCarta({ tipo: 'reliquia', id }).linhas[0].length > 10);
});

test('Geada e Marionete só valem para quem devem', () => {
  const livre = { preso: 0, lento: 0 };
  const preso = { preso: 1, lento: 0 };
  assert.equal(forcaDasReliquias({}, 'sombra', preso), 1);
  assert.equal(forcaDasReliquias({ geada: {} }, 'fogo', livre), 1);
  assert.equal(forcaDasReliquias({ geada: {} }, 'fogo', preso), 1.35);
  assert.equal(forcaDasReliquias({ marionete: {} }, 'sombra', livre), 1.4);
  assert.equal(forcaDasReliquias({ marionete: {} }, 'fogo', livre), 1);
  assert.ok(ehDeFogo('fogo') && ehDeFogo('farol') && !ehDeFogo('gelo') && !ehDeFogo('badalada'));
});

test('Pedra, Ampulheta e Colar contam certo', () => {
  const e = criarEstado();
  for (const id of ['pedra', 'metronomo', 'colar']) guardarReliquia(e, id);
  const { pedra, metronomo } = e.reliquias;
  assert.equal(avancarPedra(pedra, 1.4, true), false);
  assert.equal(avancarPedra(pedra, 0.01, false), false, 'andar zera');
  assert.equal(avancarPedra(pedra, 1.5, true), true);
  assert.ok(gastarEscudo(pedra));
  assert.equal(gastarEscudo(pedra), false);
  assert.equal(avancarPedra(pedra, 6, true), false, 'espera 12 s');
  assert.equal(avancarPedra(pedra, 6, true), true);
  assert.equal(gastarEscudo(undefined), false);
  let ligado = 0;
  for (let i = 0; i < 6000; i++) { avancarAmpulheta(metronomo, 0.01); if (metronomo.ativo > 0) ligado += 0.01; }
  assert.ok(Math.abs(ligado - 10) < 0.6, String(ligado)); // 5 vezes 2 s, a sexta só começa
  let cura = 0;
  for (let i = 0; i < 149; i++) cura += contarNoColar(e.reliquias);
  assert.equal(cura, 6);
});

/** Asahi numa cena de mentira, só com o que a esquiva usa. */
function asahi() {
  const nada = () => cena.add;
  const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => imagem) });
  const cena = {
    quadro: (pose) => `asahi_${pose}`,
    add: { image: () => imagem, graphics: () => imagem }, estado: criarEstado(), atributos: { vidaMax: 100, esquiva: ESQUIVA.recarga }, events: { emit: nada }, impulso: 0, lento: 0,
    efeitos: { imagem: nada, anim: nada, tremer: nada, luz: { explode: nada } }, reliquias: { aoEsquivar() { this.usos = (this.usos ?? 0) + 1; } },
    desacelerar(t) { this.lento = t; }, mundo: { avisar: nada }, recalcular: nada,
  };
  return new Jogador(cena);
}
const andar = (j, t) => { for (let i = 0; i < Math.round(t * 120); i++) j.avancar(1 / 120, { velocidade: 90 }); };

test('a esquiva anda 60 px, protege e recarrega em 3 s', () => {
  const j = asahi();
  j.dir.x = 1;
  assert.ok(j.esquivar());
  assert.equal(j.esquivar(), false);
  andar(j, ESQUIVA.duracao);
  assert.ok(Math.abs(j.x - 60) < 2, String(j.x));
  assert.equal(j.ferir(50, null), false, 'ainda protegida');
  j.dir.x = 0;
  andar(j, 0.2);
  assert.equal(j.ferir(50, null), true);
  assert.equal(j.esquivar(), false);
  andar(j, 2.7);
  assert.ok(j.esquivar());
  assert.equal(j.cena.reliquias.usos, 2);
});

test('Por um Fio devolve a esquiva, mas não em sequência', () => {
  const j = asahi();
  j.esquivar();
  j.ferir(10, null);
  assert.equal(j.cena.estado.fios, 1);
  assert.equal(j.cena.estado.vida, 100);
  assert.ok(j.cena.lento > 0 && j.cena.impulso > 0);
  andar(j, 0.3);
  assert.ok(j.esquivar(), 'voltou na hora');
  j.ferir(10, null);
  assert.equal(j.cena.estado.fios, 1, 'intervalo de 5 s');
  const k = asahi();
  k.esquivar();
  andar(k, 0.12);
  k.ferir(10, null, true);
  assert.equal(k.cena.estado.fios, 0, 'atravessar a horda no fim da esquiva não conta');
});

test('santuários surgem com os pesos certos', () => {
  const n = { bau: 0, fonte: 0 };
  for (let i = 0; i < 1000; i++) n[sortearSantuario(() => i / 1000)]++;
  assert.deepEqual(n, { bau: 600, fonte: 400 });
  assert.ok(SANTUARIOS.vida * 90 > SANTUARIOS.longe * 2, 'dá para chegar a pé com folga');
});

test('dicas aparecem uma vez só, uma por vez', () => {
  const g = caixa();
  const d = new Dicas(g);
  d.mostrar('mover'); d.mostrar('energia'); d.mostrar('mover');
  d.avancar(0.1);
  assert.equal(d.texto, DICAS.mover);
  d.avancar(5.1);
  assert.equal(d.texto, DICAS.energia);
  d.avancar(5.1);
  assert.equal(d.texto, '');
  const depois = new Dicas(g);
  depois.mostrar('mover');
  depois.avancar(0.1);
  assert.equal(depois.texto, '');
});

test('progresso antigo ganha relíquias e dicas sem perder nada', () => {
  const g = caixa('{"versao":1,"fusoes":{"tornado":2},"especial":"pausa","recordes":{"tempo":90}}');
  const p = carregar(g);
  assert.deepEqual([p.fusoes.tornado, p.especial, p.recordes.tempo, p.reliquias, p.dicas], [2, 'pausa', 90, {}, {}]);
  const e = criarEstado();
  guardarReliquia(e, 'cinza');
  registrarPartida(e, 'pausa', g);
  assert.equal(carregar(g).reliquias.cinza, 1);
});

test('o alívio do meio da partida não faz a horda diminuir', () => {
  for (let m = 0; m < 30; m += 0.25) assert.ok(surgimentoPorSegundo(m + 0.25) >= surgimentoPorSegundo(m), String(m));
  assert.ok(surgimentoPorSegundo(7) < 7);
});
