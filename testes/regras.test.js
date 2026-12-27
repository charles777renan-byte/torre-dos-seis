import test from 'node:test';
import assert from 'node:assert/strict';
import { energiaParaSubir, ganharEnergia } from '../src/sistemas/niveis.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { sortearCartas, sortearIniciais, aplicarCarta, descreverCarta, candidatas, fusoesDisponiveis, dicaDeFusao } from '../src/sistemas/cartas.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { Surgimento, pontoDeSurgimento, surgimentoPorSegundo, multiplicadorVida, multiplicadorDano, pressaDaHorda } from '../src/sistemas/surgimento.js';
import { Grade } from '../src/sistemas/grade.js';
import { AMULETOS } from '../src/dados/amuletos.js';
import { PODERES, ELEMENTOS } from '../src/dados/poderes.js';
import { FUSOES, NIVEL_MAX_FUSAO, fusaoDoPar } from '../src/dados/fusoes.js';
import { carregar, registrarFusao } from '../src/sistemas/salvamento.js';
import { distanciaAoSegmento, diferencaDeAngulo, melhorDirecao } from '../src/sistemas/geometria.js';

const chave = (c) => `${c.tipo}:${c.id}`;

test('custo de energia segue a tabela do GDD', () => {
  assert.deepEqual([1, 2, 5, 10, 20, 30].map(energiaParaSubir), [5, 10, 28, 72, 201, 378]);
});

test('muita energia de uma vez sobe vários níveis e guarda a sobra', () => {
  const e = criarEstado();
  assert.equal(ganharEnergia(e, 17), 2);
  assert.equal(e.nivel, 3);
  assert.equal(e.energia, 2);
});

test('sempre há 3 cartas diferentes, do começo ao fim da partida', () => {
  const e = criarEstado();
  for (let i = 0; i < 300; i++) {
    const cartas = sortearCartas(e);
    assert.equal(new Set(cartas.map(chave)).size, 3);
    for (const c of cartas) assert.ok(descreverCarta(c).linhas.length > 0, chave(c));
    aplicarCarta(e, cartas[i % 3]);
  }
  assert.equal(candidatas(e).length, 0);
  assert.ok(sortearCartas(e).every((c) => c.tipo === 'reserva'));
});

test('nada passa do nível máximo e poder novo exige espaço', () => {
  const e = criarEstado();
  e.poderes = { fogo: 5 };
  assert.ok(!candidatas(e).some((c) => c.tipo === 'poder' && c.id === 'fogo'));
  e.poderes = { fogo: 5, gelo: 5, raio: 5, sombra: 5 };
  assert.ok(!candidatas(e).some((c) => c.tipo === 'poder'));
});

test('sorteio funciona nos extremos do gerador aleatório', () => {
  for (const v of [0, 0.999999999]) assert.equal(new Set(sortearCartas(criarEstado(), () => v).map(chave)).size, 3);
});

test('amuletos no máximo dão os bônus do GDD', () => {
  const e = criarEstado();
  for (const id of Object.keys(AMULETOS)) e.amuletos[id] = 5;
  const a = calcularAtributos(e);
  const perto = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, `${x} != ${y}`);
  perto(a.dano, 1.4); perto(a.velocidade, 112.5); perto(a.recarga, 0.75);
  perto(a.area, 1.4); perto(a.vidaMax, 175); perto(a.coleta, 72);
});

test('cura nunca passa da vida máxima', () => {
  const e = criarEstado();
  aplicarCarta(e, { tipo: 'reserva', id: 'alivio', nivel: 0 });
  assert.equal(e.vida, 100);
  e.vida = 10;
  aplicarCarta(e, { tipo: 'amuleto', id: 'coracao', nivel: 1 });
  assert.equal(e.vida, 25);
  assert.equal(calcularAtributos(e).vidaMax, 115);
});

test('descrição compara os níveis', () => {
  assert.deepEqual(descreverCarta({ tipo: 'poder', id: 'raio', nivel: 5 }).linhas,
    ['Dano 18 → 21', 'Ritmo 1,5 → 1,2 s', 'Alvos 7 → 10', 'Paralisa 0,55 → 0,7 s']);
  assert.equal(descreverCarta({ tipo: 'poder', id: 'fogo', nivel: 2 }).linhas[0], 'Dano 10/8/16 → 13/10/21');
});

test('ritmo e vida da horda seguem o GDD', () => {
  assert.equal(surgimentoPorSegundo(0), 1.2);
  assert.equal(surgimentoPorSegundo(60), 14);
  assert.ok(Math.abs(multiplicadorVida(10) - 4.7) < 1e-9);
  assert.equal(pressaDaHorda(0), 1);
  assert.ok(pressaDaHorda(8) > 1.2 && pressaDaHorda(78) === 1.6);
  assert.ok(multiplicadorVida(12, 3) > multiplicadorVida(12) * 1.4 && multiplicadorDano(12, 3) > multiplicadorDano(12) + 0.5);
  for (let m = 1; m < 40; m++) assert.ok(multiplicadorVida(m) > multiplicadorVida(m - 1) && multiplicadorDano(m) > multiplicadorDano(m - 1));
});

test('inimigos surgem sempre fora da tela', () => {
  for (let i = 0; i < 2000; i++) {
    const p = pontoDeSurgimento(500, -300, i % 2, i % 3 ? 0 : -1);
    const dx = Math.abs(p.x - 500);
    const dy = Math.abs(p.y + 300);
    assert.ok(dx > 340 || dy > 200, `${dx},${dy}`);
    assert.ok(dx < 360 && dy < 215);
  }
});

test('tela cheia vira vida extra, de até 2 vezes', () => {
  const s = new Surgimento();
  assert.equal(s.avancar(10, 0, 0).length, 0);
  assert.equal(s.reserva, 12);
  const novos = s.avancar(10, 0, 300);
  assert.equal(novos.length, 12);
  assert.ok(novos.every((v) => v === 2));
  assert.equal(s.reserva, 0);
});

test('grade encontra os mesmos vizinhos que a busca completa', () => {
  const g = new Grade(24, 48, 36, 300);
  const p = Array.from({ length: 300 }, () => ({ x: 1000 + (Math.random() - 0.5) * 1100, y: -500 + (Math.random() - 0.5) * 800 }));
  g.limpar(1000, -500);
  p.forEach((q, i) => g.inserir(i, q.x, q.y));
  const saida = new Int32Array(300);
  for (let k = 0; k < 200; k++) {
    const x = 1000 + (Math.random() - 0.5) * 900;
    const y = -500 + (Math.random() - 0.5) * 600;
    const r = Math.random() * 110;
    const dentro = (i) => Math.hypot(p[i].x - x, p[i].y - y) <= r;
    const n = g.consultar(x, y, r, saida);
    const achados = [...saida.slice(0, n)].filter(dentro).sort((a, b) => a - b);
    assert.deepEqual(achados, p.map((_, i) => i).filter(dentro));
  }
});

test('todos os pares de elementos têm fusão, sem repetir', () => {
  const ids = new Set();
  const n = ELEMENTOS.length;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) ids.add(fusaoDoPar(ELEMENTOS[i], ELEMENTOS[j]));
  assert.equal(ids.size, (n * (n - 1)) / 2);
  assert.ok(!ids.has(undefined));
  assert.equal(fusaoDoPar('vento', 'fogo'), 'tornado');
  for (const id of ids) assert.ok(FUSOES[id].classe && FUSOES[id].icone && FUSOES[id].resumo, id);
});

test('fusão exige os dois no máximo, é garantida e abre um espaço', () => {
  const e = criarEstado();
  e.poderes = { luz: 2, fogo: 5, gelo: 3, vento: 4 };
  assert.deepEqual(fusoesDisponiveis(e), []);
  e.poderes.vento = 5;
  for (let i = 0; i < 50; i++) assert.equal(sortearCartas(e).filter((c) => c.tipo === 'fusao').length, 1);
  aplicarCarta(e, { tipo: 'fusao', id: 'tornado', nivel: 1 });
  assert.deepEqual(e.poderes, { luz: 2, tornado: 2, gelo: 3 }, 'Dom de Asahi: a primeira nasce no nível 2');
  assert.ok(candidatas(e).some((c) => c.id === 'fogo' && c.nivel === 1), 'o elemento volta ao sorteio');
  e.poderes.fogo = 5;
  delete e.poderes.gelo;
  e.poderes.vento = 5;
  assert.deepEqual(fusoesDisponiveis(e), [], 'não repete na mesma partida');
  Object.assign(e.poderes, { gelo: 5 });
  aplicarCarta(e, sortearCartas(e).find((c) => c.tipo === 'fusao'));
  assert.equal(e.poderes[e.fusoesFeitas[1]], 1, 'só a primeira ganha o nível a mais');
  const n = criarEstado('nagi');
  n.poderes = { fogo: 5, vento: 5 };
  assert.equal(sortearCartas(n).find((c) => c.tipo === 'fusao').nivel, 1);
  aplicarCarta(n, { tipo: 'fusao', id: 'tornado', nivel: 1 });
  assert.equal(n.poderes.tornado, 1, 'o Dom é só de Asahi');
});

test('com várias fusões prontas aparecem no máximo duas', () => {
  const e = criarEstado();
  e.poderes = Object.fromEntries(ELEMENTOS.map((id) => [id, 5]));
  const c = sortearCartas(e);
  assert.equal(c.filter((x) => x.tipo === 'fusao').length, 2);
  assert.equal(new Set(c.map(chave)).size, 3);
});

test('partidas inteiras nunca passam de 4 espaços nem de 3 fusões', () => {
  for (let k = 0; k < 200; k++) {
    const e = criarEstado();
    aplicarCarta(e, sortearIniciais()[k % 3]);
    for (let i = 0; i < 120; i++) {
      const cartas = sortearCartas(e);
      assert.equal(new Set(cartas.map(chave)).size, 3);
      aplicarCarta(e, cartas.find((c) => c.tipo === 'fusao') ?? cartas[Math.floor(Math.random() * 3)]);
      assert.ok(Object.keys(e.poderes).length <= 4);
    }
    assert.ok(e.fusoesFeitas.length <= 3);
    for (const id of e.fusoesFeitas) assert.ok(e.poderes[id] <= NIVEL_MAX_FUSAO);
  }
});

test('todas as cartas de poder têm texto em todos os níveis', () => {
  for (const [grupo, tabela] of [[PODERES, 5], [FUSOES, 3]]) {
    for (const [id, p] of Object.entries(grupo)) {
      if (!p.niveis) continue;
      assert.equal(p.niveis.length, tabela, id);
      for (let n = 1; n <= tabela; n++) {
        const d = descreverCarta({ tipo: 'poder', id, nivel: n });
        assert.ok(d.linhas.length >= 1 && d.linhas.length <= 5, `${id} ${n}`);
        assert.ok(!d.linhas.join().includes('undefined'), `${id} ${n}`);
      }
    }
  }
});

test('progresso salvo resiste a dados estragados', () => {
  const caixa = (v) => ({ v, getItem() { return this.v; }, setItem(_, x) { this.v = x; } });
  for (const ruim of [null, '', '{', '[]', '{"versao":9}', '{"versao":1,"fusoes":{"tornado":"x","hacker":3}}']) {
    assert.deepEqual(carregar(caixa(ruim)).fusoes, {}, String(ruim));
  }
  const g = caixa(null);
  assert.equal(registrarFusao('tornado', g), true);
  assert.equal(registrarFusao('tornado', g), false);
  assert.deepEqual(carregar(g).fusoes, { tornado: 2 });
  assert.equal(registrarFusao('cerca', { getItem() { throw new Error('bloqueado'); }, setItem() { throw new Error('bloqueado'); } }), true);
});

test('geometria dos golpes', () => {
  assert.equal(distanciaAoSegmento(5, 3, 0, 0, 10, 0), 3);
  assert.equal(distanciaAoSegmento(13, 4, 0, 0, 10, 0), 5);
  assert.equal(distanciaAoSegmento(3, 4, 0, 0, 0, 0), 5);
  assert.ok(Math.abs(diferencaDeAngulo(3.1, -3.1) - (Math.PI * 2 - 6.2)) < 1e-9);
  const p = (x, y) => ({ x, y, raio: 8, vivo: true });
  assert.ok(diferencaDeAngulo(melhorDirecao([p(0, 50), p(0, 90), p(-50, 0)], 0, 0, 260, 10), Math.PI / 2) < 0.2);
  assert.equal(melhorDirecao([p(900, 0)], 0, 0, 260, 10), null);
});

test('a carta avisa com quem o poder se funde', () => {
  const e = criarEstado();
  const vento = { tipo: 'poder', id: 'vento', nivel: 1 };
  assert.deepEqual(dicaDeFusao(vento, e), { texto: 'Funde com outros poderes', pronta: false });
  e.poderes = { fogo: 2 };
  assert.equal(dicaDeFusao(vento, e).pronta, true);
  assert.equal(dicaDeFusao(vento, e).texto, 'Funde com Fogo');
  e.poderes = { fogo: 2, gelo: 1, luz: 1 };
  assert.equal(dicaDeFusao(vento, e).texto, 'Funde com Fogo ou Gelo e +1');
  e.fusoesFeitas = Object.keys(FUSOES);
  assert.equal(dicaDeFusao(vento, e), null);
  assert.equal(dicaDeFusao({ tipo: 'amuleto', id: 'ampla', nivel: 1 }, e), null);
});
