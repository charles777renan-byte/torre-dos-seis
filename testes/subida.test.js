import test from 'node:test';
import assert from 'node:assert/strict';
import { criarEstado } from '../src/sistemas/estado.js';
import { bonusDe } from '../src/sistemas/equipamentos.js';
import { carregar } from '../src/sistemas/salvamento.js';
import { fotografar, guardarSubida, lerSubida, largarSubida, encerrarPendente, voltarEstado } from '../src/sistemas/subida.js';

/** Gaveta com várias chaves, como a do navegador. */
const gaveta = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k), chaves: () => [...m.keys()] }; };

/** Só o que a fotografia lê da cena. */
function cena(mudar = {}) {
  const estado = Object.assign(criarEstado('nagi'), { tempo: 700, andar: 3, vencidos: 2, nivel: 14, vida: 51, abates: 900, chefes: 2, poderes: { vento: 4, tornado: 2 }, sorteios: 0, ...mudar });
  estado.tracos.golpeUnico = { abates: 7 };
  return {
    estado, idEspecial: 'recinto', pecas: [{ n: 1, modelo: 'forja', raridade: 3, nivel: 2, extra: null }],
    niveisPendentes: 1, reliquiasPendentes: 1, pecasPendentes: 1, energiaExtra: 12, premios: [], achadas: [], oferta: null,
    chefesVencidos: new Set(['Rei Slime']), especial: { usos: 0, recarga: 9 }, dons: { renasceu: true }, reliquias: { voltou: true },
    mundo: { calendario: { ordem: ['a', 'b', 'c'] }, vencido: false, caiu: null }, escadaria: { escolha: null },
  };
}
const resumo = (c) => ({ estado: c.estado, especial: c.idEspecial });

test('a subida guardada volta igual: herói, magias, vida, escolhas pendentes e o que só vale uma vez', () => {
  const g = gaveta();
  const c = cena();
  Object.assign(c.estado.despertar, { ativo: 3, usos: 2 });
  guardarSubida({ ponto: fotografar(c), agora: resumo(c) }, g);
  const { ponto } = lerSubida(g);
  const e = voltarEstado(ponto);
  assert.deepEqual([e.heroi, e.andar, e.nivel, e.vida, e.sorteios], ['nagi', 3, 14, 51, 0]);
  assert.deepEqual(e.poderes, { vento: 4, tornado: 2 });
  assert.deepEqual(e.tracos, { golpeUnico: { abates: 7 } });
  assert.deepEqual([e.despertar.ativo, e.despertar.usos], [0, 2], 'ninguém volta no meio de um Despertar');
  assert.deepEqual(e.equipamento, bonusDe(ponto.pecas, 2), 'as peças são as de quando a subida começou');
  assert.deepEqual([ponto.niveisPendentes, ponto.reliquiasPendentes, ponto.pecasPendentes, ponto.energiaExtra], [1, 1, 1, 12]);
  assert.deepEqual([ponto.especial, ponto.usos, ponto.recarga, ponto.renasceu, ponto.voltou], ['recinto', 0, 9, true, true]);
  assert.deepEqual([ponto.chefesVencidos, ponto.ordem], [['Rei Slime'], ['a', 'b', 'c']]);
});

test('a fotografia não muda junto com a partida', () => {
  const c = cena();
  const p = fotografar(c);
  c.estado.poderes.fogo = 1;
  c.estado.vida = 1;
  assert.deepEqual([p.estado.poderes, p.estado.vida], [{ vento: 4, tornado: 2 }, 51]);
});

test('com o guardião vencido, a volta é na escadaria, e o prêmio já pego não se repete', () => {
  const c = cena();
  assert.equal(fotografar(c).escadaria, null);
  c.mundo.caiu = { x: 0, y: 0 };
  assert.deepEqual(fotografar(c).escadaria, { escolha: null });
  Object.assign(c.mundo, { caiu: null, vencido: true });
  c.escadaria.escolha = 'bau';
  assert.deepEqual(fotografar(c).escadaria, { escolha: 'bau' });
});

test('encerrar o que ficou pendente guarda os ganhos uma vez só', () => {
  const g = gaveta();
  const c = cena();
  guardarSubida({ ponto: null, agora: resumo(c) }, g);
  const r = encerrarPendente(g);
  assert.ok(r.moedas > 0);
  assert.deepEqual(carregar(g).recordes, { tempo: 700, abates: 900, nivel: 14, andar: 3 });
  assert.equal(carregar(g).tracos.golpeUnico, 1);
  assert.equal(encerrarPendente(g), null);
  assert.equal(carregar(g).colecao.moedas, r.moedas);
});

test('largar apaga só a subida, nunca o progresso', () => {
  const g = gaveta();
  const c = cena();
  guardarSubida({ ponto: null, agora: resumo(c) }, g);
  encerrarPendente(g);
  guardarSubida({ ponto: fotografar(c), agora: resumo(c) }, g);
  largarSubida(g);
  assert.equal(lerSubida(g), null);
  assert.equal(carregar(g).recordes.andar, 3);
});

test('dados estragados não travam: sem ponto, sobram os ganhos; sem nada legível, não há subida', () => {
  const g = gaveta();
  const c = cena();
  const estragos = [
    (p) => { p.estado.heroi = 'ninguem'; }, (p) => { p.estado.poderes = { inventado: 2 }; }, (p) => { p.estado.poderes = { vento: 99 }; }, (p) => { p.estado.poderes = {}; },
    (p) => { p.estado.vida = 0; }, (p) => { p.estado.andar = 0; }, (p) => { p.especial = 'nada'; }, (p) => { p.pecas = [{ modelo: 'nada' }]; }, (p) => { p.estado.reliquias = { nada: {} }; }, (p) => { p.estado.tempo = null; },
  ];
  for (const estragar of estragos) {
    const ponto = fotografar(c);
    estragar(ponto);
    guardarSubida({ ponto, agora: resumo(c) }, g);
    assert.equal(lerSubida(g).ponto, null, String(estragar));
    assert.equal(lerSubida(g).agora.estado.abates, 900);
  }
  for (const [chave] of g.chaves().map((k) => [k])) g.setItem(chave, '{quebrado');
  assert.equal(lerSubida(g), null);
  assert.equal(encerrarPendente(g), null);
  assert.equal(lerSubida({ getItem() { throw new Error('bloqueado'); } }), null);
});

test('uma partida que mal começou não vira recorde nem aviso', () => {
  const g = gaveta();
  const c = cena({ tempo: 0, abates: 0, nivel: 1, andar: 1, vencidos: 0, chefes: 0 });
  c.estado.tracos = {};
  guardarSubida({ ponto: null, agora: resumo(c) }, g);
  assert.equal(encerrarPendente(g), null);
  assert.equal(lerSubida(g), null);
});
