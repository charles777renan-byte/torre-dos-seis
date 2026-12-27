import test from 'node:test';
import assert from 'node:assert/strict';
import { Calendario, avisoDoChefe, bonusDoEvento, ataquesLiberados } from '../src/sistemas/calendario.js';
import { pontosDaFormacao } from '../src/sistemas/formacoes.js';
import { tocaPerigo, fereEm, raioDoAnel } from '../src/sistemas/perigo.js';
import { despertarNovo, pontuar, pronto, ativar, avancarDespertar, atributosDoInstante, poderDominante } from '../src/sistemas/despertar.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { ANDARES } from '../src/dados/andares/index.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { CHEFES, ATAQUES_DE_EVENTO, AVISO_MINIMO } from '../src/dados/chefes.js';
import { HEROIS } from '../src/dados/herois.js';
import { misturarCor } from '../src/sistemas/geometria.js';

test('um evento por andar, no minuto 3, com 8 s de aviso e 60 s de duração', () => {
  const c = new Calendario();
  assert.equal(c.em(180), null, 'fora da torre não há evento');
  c.proximoAndar();
  assert.equal(c.em(0), null);
  assert.equal(c.em(171), null);
  assert.equal(c.em(172).fase, 'aviso');
  assert.ok(Math.abs(c.em(176).forca - 0.5) < 1e-9);
  assert.equal(c.em(180).fase, 'ativo');
  assert.equal(c.em(239.9).fase, 'ativo');
  assert.equal(c.em(241).fase, 'saida');
  assert.equal(c.em(243), null);
  assert.equal(c.em(360), null);
  c.proximoAndar();
  assert.equal(c.em(200).id, c.idDe(2));
});

test('nenhum evento se repete antes de todos aparecerem, nem duas vezes seguidas', () => {
  for (let k = 0; k < 200; k++) {
    const c = new Calendario();
    c.idDe(ANDARES.length * 3);
    for (let i = 0; i < c.ordem.length; i += ANDARES.length) assert.equal(new Set(c.ordem.slice(i, i + 4)).size, 4, 'nas Ruínas, os quatro');
    for (let i = 1; i < c.ordem.length; i++) assert.notEqual(c.ordem[i], c.ordem[i - 1]);
  }
});

test('elementos favorecidos ganham 40%, fusões com os dois ganham 60%', () => {
  assert.equal(bonusDoEvento('fendas', 'luz'), 1.4);
  assert.equal(bonusDoEvento('fendas', 'fogo'), 1);
  assert.equal(bonusDoEvento('fendas', 'eclipse'), 1.6);
  assert.equal(bonusDoEvento('lua', 'tornado'), 1.4);
  assert.equal(bonusDoEvento('lua', 'badalada'), 1);
  assert.equal(bonusDoEvento('fendas', 'terra'), 1.4);
  assert.equal(bonusDoEvento('tempestade', 'enguias'), 1.6);
  assert.equal(bonusDoEvento('degelo', 'enguias'), 1.6);
  assert.equal(bonusDoEvento('erupcao', 'magma'), 1.6);
  assert.equal(Object.keys(EVENTOS).length, 6);
});

test('o chefe chega no minuto 5 do andar, com 5 s de aviso', () => {
  assert.equal(avisoDoChefe(294), null);
  assert.equal(avisoDoChefe(296), 4);
  assert.equal(avisoDoChefe(300), null);
  assert.ok(180 + 60 + 3 < 300, 'o evento acaba antes');
});

test('ataques liberados dependem da vida e da volta', () => {
  assert.deepEqual(ataquesLiberados(CHEFES.golem, 0, 1), ['golpe', 'giro']);
  assert.deepEqual(ataquesLiberados(CHEFES.golem, 0, 0.4), ['golpe', 'giro', 'investida']);
  assert.equal(ataquesLiberados(CHEFES.golem, 1, 0.2).length, 4);
  for (const c of Object.values(CHEFES)) assert.equal(ataquesLiberados(c, 1, 0).length, ataquesLiberados(c, 0, 0).length + 1, c.nome);
});

test('todo ataque é avisado por pelo menos 0,7 s, mesmo no andamento rápido', () => {
  const golpes = [];
  for (const c of Object.values(CHEFES)) for (const v of Object.values(c)) if (v?.aviso) golpes.push(v.aviso);
  for (const v of Object.values(ATAQUES_DE_EVENTO)) golpes.push(v.aviso);
  assert.ok(golpes.length >= 10);
  for (const g of golpes) assert.ok(g >= AVISO_MINIMO, String(g));
});

test('dá para sair andando de todo golpe parado dos chefes', () => {
  const corpo = 5;
  const v = HEROIS.asahi.velocidade;
  const g = CHEFES.golem;
  const y = CHEFES.aranha;
  // Distância do pior ponto até a saída, comparada com o que Asahi anda durante o aviso.
  assert.ok((g.giro.raio - g.raio + corpo) <= v * g.giro.aviso, 'giro');
  assert.ok((g.golpe.raio + corpo) <= v * g.golpe.aviso, 'golpe');
  for (const f of [g.investida, y.bote]) assert.ok(f.largura / 2 + corpo <= v * f.aviso, 'investida');
  assert.ok(y.veneno.raio + corpo <= v * y.veneno.aviso, 'veneno');
  const e = ATAQUES_DE_EVENTO;
  assert.ok(e.lua.largura / 2 + corpo <= v * e.lua.aviso);
  assert.ok(e.tempestade.raio + corpo <= v * e.tempestade.aviso);
  assert.ok(e.fendas.raio + corpo <= v * e.fendas.aviso);
});

test('a brecha do anel do Golem é alcançável de qualquer distância', () => {
  const { aviso, anel } = CHEFES.golem.golpe;
  for (let d = CHEFES.golem.golpe.raio; d <= anel.alcance; d += 5) {
    const chegada = aviso + (d - 10) / anel.velocidade;
    const caminho = Math.max(0, anel.desvio - anel.brecha) * d + 6;
    assert.ok(caminho <= HEROIS.asahi.velocidade * chegada, `a ${d} px`);
  }
});

test('formas de perigo', () => {
  const c = { forma: 'circulo', x: 0, y: 0, raio: 20, aviso: 1, ativo: 0.5, dano: 5 };
  assert.ok(tocaPerigo(c, 0, 24, 0));
  assert.ok(!tocaPerigo(c, 0, 26, 0));
  assert.ok(!fereEm(c, 0.9, 0, 0), 'o aviso não fere');
  assert.ok(fereEm(c, 1, 0, 0));
  assert.ok(!fereEm(c, 1.5, 0, 0));
  const a = { forma: 'anel', x: 0, y: 0, r0: 0, velocidade: 100, espessura: 10, angulo: 0, brecha: 0.5, aviso: 1, ativo: 2, dano: 5 };
  assert.equal(raioDoAnel(a, 0.5), 0);
  assert.equal(raioDoAnel(a, 2), 100);
  assert.ok(!fereEm(a, 2, 100, 0), 'na brecha');
  assert.ok(fereEm(a, 2, -100, 0));
  assert.ok(!fereEm(a, 2, -50, 0), 'o anel já passou');
  const f = { forma: 'faixa', x: 0, y: 0, x2: 100, y2: 0, largura: 20, aviso: 1, ativo: 1, dano: 5 };
  assert.ok(tocaPerigo(f, 0, 50, 14) && !tocaPerigo(f, 0, 50, 16));
  const l = { forma: 'leque', x: 0, y: 0, raio: 100, angulo: Math.PI, abertura: 0.4 };
  assert.ok(tocaPerigo(l, 0, -50, 5) && !tocaPerigo(l, 0, 50, 5));
});

test('formações nascem fora da tela e deixam uma saída', () => {
  for (const tipo of ['cerco', 'parede']) {
    for (let k = 0; k < 100; k++) {
      const p = pontosDaFormacao(tipo, 100, -50, 24);
      assert.equal(p.length, 24);
      for (const q of p) {
        const fora = Math.max(Math.abs(q.x - 100) / 320, Math.abs(q.y + 50) / 180);
        assert.ok(fora > 1.02, `${tipo} ${fora}`);
      }
    }
  }
});

test('Despertar: enche, dura 10 s, cansa e fica mais caro', () => {
  const d = despertarNovo();
  assert.equal(ativar(d), false);
  for (let i = 0; i < 14; i++) pontuar(d, 'elite');
  pontuar(d, 'chefe');
  for (let i = 0; i < 30; i++) pontuar(d, 'comum');
  assert.ok(pronto(d));
  assert.equal(d.pontos, 200);
  assert.equal(ativar(d), true);
  assert.equal(d.custo, 300);
  pontuar(d, 'chefe');
  assert.equal(d.pontos, 0, 'não enche enquanto está ativo');
  const base = calcularAtributos(criarEstado());
  const a = atributosDoInstante(base, d, false);
  assert.equal(a.dano, 1.5); assert.equal(a.velocidade, 112.5); assert.equal(a.recarga, 0.7);
  assert.equal(base.dano, 1, 'os atributos de base não mudam');
  assert.equal(avancarDespertar(d, 9), false);
  assert.equal(avancarDespertar(d, 1.1), true);
  assert.equal(atributosDoInstante(base, d, false).velocidade, 72);
  avancarDespertar(d, 3);
  assert.equal(atributosDoInstante(base, d, false).velocidade, 90);
  assert.equal(atributosDoInstante(base, d, true).recarga, 2);
});

test('a aura usa o poder que mais causou dano entre os atuais', () => {
  const e = criarEstado();
  e.poderes = { luz: 1, tornado: 1 };
  e.danoPorPoder = { fogo: 900, luz: 10, tornado: 50 };
  assert.equal(poderDominante(e), 'tornado');
});

test('mistura de cores', () => {
  assert.equal(misturarCor(0x000000, 0xffffff, 1), 0xffffff);
  assert.equal(misturarCor(0x102030, 0x304050, 0.5), 0x203040);
});
