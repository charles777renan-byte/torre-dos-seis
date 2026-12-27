import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ESPECIAIS, especialDe, especiaisDe } from '../src/dados/especiais.js';
import { PACTOS } from '../src/dados/pactos.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';
import { DESPERTAR } from '../src/dados/despertar.js';
import { MORADORES } from '../src/dados/vila.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { pactoSolto } from '../src/sistemas/pactos.js';
import { refletir } from '../src/sistemas/reliquias.js';
import { ativar, avancarDespertar, despertarNovo } from '../src/sistemas/despertar.js';
import { carregar } from '../src/sistemas/salvamento.js';
import { Cacadas } from '../src/entidades/Cacadas.js';
import { Contragolpe } from '../src/especiais/Contragolpe.js';
import { Sobrecarga } from '../src/especiais/Sobrecarga.js';

/** Um objeto que aceita qualquer chamada e devolve a si mesmo. */
const mudo = () => new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : mudo()), apply: () => mudo() });
const cenaDe = (mais = {}) => ({ add: mudo(), efeitos: mudo(), projeteis: mudo(), jogador: { x: 0, y: 0, invulneravel: 0, conjurar() {} }, estado: criarEstado(), atuais: { dano: 1, area: 1, recarga: 1 }, atributos: {}, mundo: mudo(), horda: { noCirculo() {} }, danificar() {}, ...mais });

test('cada presente da parte 2 aponta para um morador que existe, e ele aponta de volta', () => {
  for (const id of ['nara', 'mirela']) assert.equal(ESPECIAIS[MORADORES[id].ensina].morador, id);
  for (const id of ['vesna', 'haldo']) for (const q of MORADORES[id].mostra[1]) assert.equal((id === 'vesna' ? PACTOS : RELIQUIAS)[q].morador, id);
});

test('a habilidade da Vila só vale com quem ensina morando lá', () => {
  assert.ok(!especiaisDe('asahi', {}).includes('sobrecarga'));
  assert.ok(especiaisDe('asahi', { mirela: 1 }).includes('sobrecarga'));
  assert.equal(especialDe('asahi', 'contragolpe', { mirela: 1 }), especiaisDe('asahi')[0]);
  const lido = (moradores) => carregar({ getItem: () => JSON.stringify({ versao: 1, especial: 'contragolpe', vila: { moradores } }), setItem() {} }).especial;
  assert.equal(lido({ nara: 1 }), 'contragolpe');
  assert.notEqual(lido({}), 'contragolpe');
});

test('os pactos de Vesna esperam ela voltar, e os de sempre não', () => {
  const e = criarEstado();
  assert.ok(pactoSolto(e, 'sangue') && !pactoSolto({ ...e, vila: { moradores: {} } }, 'transe'));
  assert.ok(pactoSolto({ ...e, vila: { moradores: { vesna: 1 } } }, 'transe'));
});

test('Transe: 6 s a mais, por cima do limite do manto, e a exaustão em dobro', () => {
  const d = Object.assign(despertarNovo(), { pontos: 1e6 });
  assert.ok(ativar(d, 99, DESPERTAR.duracao + PACTOS.transe.despertar));
  assert.equal(d.ativo, DESPERTAR.duracao + DESPERTAR.extraMaximo + 6);
  assert.ok(avancarDespertar(d, 99, 1 + PACTOS.transe.exaustao));
  assert.equal(d.exaustao, DESPERTAR.exaustao * 2);
});

test('Sobrecarga: em dobro por 4 s, e depois volta ao normal', () => {
  const s = new Sobrecarga(cenaDe(), ESPECIAIS.sobrecarga);
  assert.equal(s.pressa, 1);
  s.ativar();
  s.avancar(3.9);
  assert.equal(s.pressa, 2);
  assert.ok(!s.pode(), 'não se acumula');
  s.avancar(0.2);
  assert.equal(s.pressa, 1);
});

test('Contragolpe: segura um golpe só, e devolve no quadro seguinte', () => {
  const levou = [];
  const alvo = { x: 20, y: 0 };
  const cena = cenaDe({ horda: { noCirculo: (_x, _y, _r, f) => f(alvo) }, danificar: (e, dano, fonte) => levou.push([e, dano, fonte]) });
  const c = new Contragolpe(cena, ESPECIAIS.contragolpe);
  assert.ok(!c.aparar(), 'sem a guarda, o golpe entra');
  c.ativar();
  assert.ok(c.aparar());
  assert.ok(!c.aparar(), 'a guarda já se foi');
  assert.ok(cena.jogador.invulneravel >= 0.4, 'dá tempo de sair');
  assert.equal(levou.length, 0, 'nunca no meio da busca que trouxe o golpe');
  c.avancar(0.016);
  assert.deepEqual(levou, [[alvo, 200, 'contragolpe']]);
  c.avancar(0.016);
  assert.equal(levou.length, 1);
  c.ativar();
  c.avancar(0.5);
  assert.ok(!c.aparar(), 'errou o tempo');
});

test('Espelho Rachado: só fusões, 20%, e a conta não passa para quem nasceu no mesmo corpo', () => {
  const r = new Map();
  const e = { serie: 1 };
  refletir(r, e, 100, 'fogo');
  assert.equal(r.size, 0);
  refletir(r, e, 100, 'tornado');
  refletir(r, e, 50, 'tornado');
  assert.equal(r.get(e).dano, 30);
  e.serie = 2;
  refletir(r, e, 10, 'tornado');
  assert.equal(r.get(e).dano, 2);
});

test('Promessa: um caçador a cada 2 min, no máximo dois juntos, e cada um vale uma carta uma vez só', () => {
  const nascidos = [];
  let vaga = true;
  const cena = cenaDe({ niveisPendentes: 0, mundo: { vencido: false, sortear: () => 'slime', avisar() {} }, surgirElite: () => { if (!vaga) return null; const e = { vivo: true, serie: nascidos.length + 1, velocidade: 10, x: 0, y: 0 }; nascidos.push(e); return e; } });
  const c = new Cacadas(cena);
  c.avancar(500);
  assert.equal(nascidos.length, 0, 'sem o pacto, nada');
  cena.estado.pactos.promessa = 1;
  c.avancar(119);
  assert.equal(nascidos.length, 0);
  vaga = false; c.avancar(2); vaga = true; c.avancar(1.1);
  assert.equal(nascidos.length, 1, 'sem lugar na horda, ele tenta de novo logo');
  for (let i = 0; i < 6; i++) c.avancar(121);
  assert.equal(nascidos.length, 2, 'quem não caça não é soterrado');
  c.aoAbater(nascidos[0]); c.aoAbater(nascidos[0]); c.aoAbater({});
  assert.equal(cena.niveisPendentes, 1);
  nascidos[0].vivo = false;
  c.avancar(121);
  assert.equal(nascidos.length, 3);
  cena.mundo.vencido = true;
  nascidos.forEach((e) => { e.vivo = false; });
  c.avancar(500);
  assert.equal(nascidos.length, 3, 'com a escadaria aberta, a caça descansa');
});

test('a guarda usa a pose de magia inteira, sem pedir um quadro que não existe', () => {
  const cena = cenaDe();
  cena.jogador.conjurar = (n) => { cena.pose = n; };
  new Contragolpe(cena, ESPECIAIS.contragolpe).ativar();
  assert.equal(cena.pose, 0, 'erguer a guarda não protege de tudo: só do golpe que vier');
});

test('um pacto só dá os bônus que o texto dele diz', () => {
  const soltos = (id) => Object.entries(PACTOS[id]).filter(([, v]) => typeof v === 'number').map(([k]) => k).filter((k) => k !== 'cor').sort();
  assert.deepEqual(soltos('promessa'), [], 'os números do caçador não podem virar força de quem aceitou');
  assert.deepEqual(soltos('transe'), ['despertar', 'exaustao']);
});
