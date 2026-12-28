import test from 'node:test';
import assert from 'node:assert/strict';
import { HEROIS, JOGAVEIS } from '../src/dados/herois.js';
import { ANDARES, BLOCOS, GELEIRAS_ALTAS } from '../src/dados/andares/index.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { carregar, escolherHeroi, registrarAndar, libertar, porApresentar, registrarDica } from '../src/sistemas/salvamento.js';
import { Ossadas } from '../src/entidades/Ossadas.js';
import { andarDe } from '../src/sistemas/torre.js';

const gaveta = (inicio = null) => { let v = inicio && JSON.stringify(inicio); return { getItem: () => v, setItem: (_, x) => { v = x; }, ler: () => JSON.parse(v) }; };

test('Nagi joga diferente de Asahi: menos vida, mais velocidade e duas esquivas', () => {
  const [a, n] = ['asahi', 'nagi'].map((h) => calcularAtributos(criarEstado(h)));
  assert.deepEqual([a.vidaMax, a.velocidade, a.esquivas], [100, 90, 1]);
  assert.deepEqual([n.vidaMax, n.velocidade, n.esquivas], [80, 99, 2]);
  assert.equal(criarEstado('nagi').vida, 80);
  assert.equal(HEROIS.nagi.magia, 'vento');
});

test('os blocos cobrem os 20 andares, e cada um guarda um herói', () => {
  const lista = Object.values(BLOCOS);
  lista.forEach((b, i) => { assert.equal(b.de, i * 4 + 1); assert.equal(b.ate, b.de + 3); assert.equal(HEROIS[b.heroi].andar, b.ate); });
  const altos = GELEIRAS_ALTAS.map((a) => a.id);
  assert.deepEqual(altos, ['forte', 'ninho']);
  assert.deepEqual(ANDARES.slice(BLOCOS.geleiras.de - 1, BLOCOS.geleiras.ate).map((a) => a.id), ['gruta', 'lago', ...altos]);
  assert.deepEqual(ANDARES.slice(BLOCOS.forja.de - 1).map((a) => a.id), ['minas', 'rio', 'oficina', 'vulcao'], 'a Forja está completa');
  assert.deepEqual(ANDARES.flatMap((a, i) => (a.convergencia ? [i + 1] : [])), [4, 8, 12], 'só no último andar de cada bloco');
});

test('progresso antigo ganha os andares vencidos, sem tempo, e nada se perde', () => {
  const antigo = { versao: 1, fusoes: { tornado: 3 }, recordes: { tempo: 700, abates: 900, nivel: 20, andar: 3 }, especial: 'badalada' };
  const p = carregar(gaveta(antigo));
  assert.deepEqual(p.andares, { masmorra: 0, floresta: 0 });
  assert.deepEqual([p.heroi, p.herois, p.blocos], ['asahi', {}, {}]);
  assert.equal(p.fusoes.tornado, 3);
  assert.equal(p.recordes.andar, 3);
  assert.deepEqual(carregar(gaveta({ ...antigo, recordes: { ...antigo.recordes, andar: 1 } })).andares, {});
});

test('guarda o melhor tempo de cada andar e do bloco', () => {
  const g = gaveta({ versao: 1, recordes: { andar: 2 } });
  assert.deepEqual(registrarAndar('masmorra', 340.7, null, 0, g), { andar: true, bloco: false }, 'o 0 não vale como tempo');
  assert.deepEqual(registrarAndar('masmorra', 400, null, 0, g), { andar: false, bloco: false });
  assert.deepEqual(registrarAndar('espelhos', 350, 'ruinas', 1400, g), { andar: true, bloco: true });
  registrarAndar('espelhos', 360, 'ruinas', 1300, g);
  assert.deepEqual(carregar(g).andares, { masmorra: 340, espelhos: 350 });
  assert.deepEqual(carregar(g).blocos, { ruinas: 1300 });
});

test('só dá para escolher quem já foi resgatado', () => {
  const g = gaveta();
  escolherHeroi('nagi', g);
  assert.equal(carregar(g).heroi, 'asahi');
  assert.equal(libertar('nagi', g), true);
  assert.equal(libertar('nagi', g), false);
  assert.equal(porApresentar(g), 'nagi');
  registrarDica('resgate_nagi', g);
  assert.equal(porApresentar(g), null, 'a tela aparece uma vez só, mesmo se a partida for fechada antes');
  escolherHeroi('nagi', g);
  assert.equal(carregar(g).heroi, 'nagi');
  const adulterado = g.ler();
  delete adulterado.herois;
  assert.equal(carregar(gaveta(adulterado)).heroi, 'asahi', 'sem o resgate, volta para Asahi');
  assert.deepEqual(JOGAVEIS, ['asahi', 'nagi', 'setsu', 'rai']);
});

function cripta({ vagas = 10 } = {}) {
  const criados = [];
  const imagem = new Proxy({}, { get: () => () => imagem });
  const cena = { add: { image: () => imagem }, horda: { vagas, criar(id, x, y, vida, dano) { if (!this.vagas) return null; const e = { id, x, y, vida: INIMIGOS[id].vida * vida, dano: INIMIGOS[id].dano * dano }; criados.push(e); return e; } } };
  const o = new Ossadas(cena);
  const cair = (extra = {}) => o.guardar({ x: 5, y: 6, tipo: INIMIGOS.esqueleto, vidaMax: 32, dano: 18, elite: false, remontado: false, sprite: { flipX: false }, ...extra });
  return { o, cena, criados, cair };
}

test('o esqueleto se remonta uma vez, com metade da vida', () => {
  const { o, criados, cair } = cripta();
  assert.ok(cair());
  o.avancar(1.9);
  assert.equal(criados.length, 0);
  o.avancar(0.2);
  assert.equal(criados.length, 1);
  assert.deepEqual([criados[0].vida, criados[0].dano, criados[0].remontado], [16, 18, true]);
  assert.equal(o.lista.length, 0);
  assert.equal(cair({ remontado: true }), false, 'na segunda queda, cai de vez');
  assert.equal(cair({ elite: true }), false);
  assert.equal(cair({ tipo: INIMIGOS.slime }), false);
});

test('com a horda cheia o monte espera, e o Lich pode adiantar todos', () => {
  const { o, cena, criados, cair } = cripta({ vagas: 0 });
  cair();
  o.avancar(3);
  assert.equal(criados.length, 0);
  cena.horda.vagas = 1;
  o.avancar(0.5);
  assert.equal(criados.length, 0, 'a vaga não faz ninguém surgir sem aviso');
  cena.horda.vagas = 0;
  o.avancar(1);
  assert.equal(criados.length, 0, 'quem começou a se erguer espera de pé');
  cena.horda.vagas = 1;
  o.avancar(0.02);
  assert.equal(criados.length, 1);
  assert.ok(criados[0].manso >= 0.4, 'e não fere assim que volta');
  cair();
  o.erguer();
  o.avancar(0.7);
  assert.equal(criados.length, 1, 'mesmo com o Lich há 0,7 s de aviso');
  o.avancar(0.4);
  assert.equal(criados.length, 2);
});

test('com uma vaga só, um monte se ergue e os outros continuam no chão', () => {
  const { o, cena, criados, cair } = cripta({ vagas: 0 });
  for (let i = 0; i < 12; i++) cair();
  o.avancar(3);
  cena.horda.vagas = 1;
  for (let i = 0; i < 70 && !criados.length; i++) o.avancar(1 / 60);
  assert.equal(criados.length, 1);
  assert.ok(o.lista.every((m) => m.t <= m.tempo - 0.9 + 1e-9), 'nenhum fica de pé esperando');
});
