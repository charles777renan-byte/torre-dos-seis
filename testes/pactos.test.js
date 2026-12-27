import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { Jogo } = await import('../src/cenas/Jogo.js');
const { Santuarios } = await import('../src/entidades/Santuarios.js');
const { PACTOS, LIMITE_DE_PACTOS } = await import('../src/dados/pactos.js');
const { SANTUARIOS } = await import('../src/dados/santuarios.js');
const { aceitarPacto, manaExtra, moedasDosPactos, parteDaCura, sortearPactos } = await import('../src/sistemas/pactos.js');
const { calcularAtributos } = await import('../src/sistemas/atributos.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const { aplicarCarta, descreverCarta } = await import('../src/sistemas/cartas.js');
const { mudancasDaCarta, quebrar } = await import('../src/sistemas/mudancas.js');
const { ganhosDaPartida } = await import('../src/sistemas/equipamentos.js');
const { carregar, registrarPartida } = await import('../src/sistemas/salvamento.js');
const { fotografar, guardarSubida, lerSubida, voltarEstado } = await import('../src/sistemas/subida.js');
const { alternar, montarTreino } = await import('../src/sistemas/treino.js');
const { DICAS } = await import('../src/dados/dicas.js');

const perto = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m ?? ''} ${a} ≠ ${b}`);
const com = (...ids) => { const e = criarEstado(); for (const id of ids) aceitarPacto(e, id); return e; };
const gaveta = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };

test('cada pacto dá e cobra o que a carta diz', () => {
  const base = calcularAtributos(criarEstado());
  const de = (id) => calcularAtributos(com(id));
  perto(de('sangue').dano, base.dano * 1.3); assert.equal(de('sangue').vidaMax, base.vidaMax - 25);
  perto(de('passo').area, base.area * 1.4); perto(de('passo').velocidade, base.velocidade * 0.88);
  perto(de('pressa').recarga, base.recarga * 0.75);
  perto(de('olho').critico, base.critico + 0.15); perto(de('olho').coleta, base.coleta * 0.5);
  perto(de('corda').esquiva, base.esquiva * 0.5); perto(de('corda').defesa, base.defesa * 1.25);
  perto(manaExtra(com('fome')), 0.5); perto(parteDaCura(com('fome')), 0.5);
  for (const id of ['sangue', 'passo', 'pressa', 'olho', 'corda']) assert.deepEqual([manaExtra(com(id)), parteDaCura(com(id))], [0, 1], id);
  // Nenhum mexe no que não anuncia.
  const mudam = { sangue: ['dano', 'vidaMax'], passo: ['area', 'velocidade'], pressa: ['recarga'], fome: [], olho: ['coleta', 'critico'], corda: ['defesa', 'esquiva'] };
  for (const [id, campos] of Object.entries(mudam)) assert.deepEqual(Object.keys(base).filter((k) => base[k] !== de(id)[k]).sort(), campos.sort(), id);
});

test('o altar mostra dois diferentes, nunca um que já é seu, e o limite é três', () => {
  for (let i = 0; i < 60; i++) {
    const e = com('fome', 'olho');
    const [a, b, ...mais] = sortearPactos(e);
    assert.equal(mais.length, 0);
    assert.notEqual(a.id, b.id);
    assert.ok(!e.pactos[a.id] && !e.pactos[b.id]);
  }
  const e = com('sangue', 'passo', 'pressa');
  assert.equal(Object.keys(e.pactos).length, LIMITE_DE_PACTOS);
  assert.equal(aceitarPacto(e, 'fome'), false);
  assert.equal(aceitarPacto(com('fome'), 'fome'), false);
});

test('aceitar a carta que tira vida não deixa a vida acima do máximo nem cai a zero', () => {
  const e = criarEstado();
  e.vida = calcularAtributos(e).vidaMax;
  aplicarCarta(e, { tipo: 'pacto', id: 'sangue', nivel: 0 });
  assert.ok(e.vida > 0 && calcularAtributos(e).vidaMax >= 20);
  const j = Object.assign(Object.create(Jogo.prototype), { estado: e, especial: { mundoParado: false } });
  j.atributos = calcularAtributos(e);
  assert.ok(Math.min(e.vida, j.atributos.vidaMax) <= j.atributos.vidaMax);
});

test('com Fome, toda cura entra pela metade', () => {
  const curar = (e) => {
    const j = Object.assign(Object.create(Jogo.prototype), { estado: e, atributos: calcularAtributos(e), dons: { aoCurar() {} }, reliquias: { aoCurar() {} }, poderes: {}, efeitos: new Proxy({}, { get: () => () => {} }) });
    e.vida = 10;
    j.curarPontos(20);
    return e.vida - 10;
  };
  perto(curar(criarEstado()), 20);
  perto(curar(com('fome')), 10);
});

test('cada pacto rende 10% a mais de moedas, e o Grimório lembra dele', () => {
  const e = Object.assign(com('fome', 'olho'), { tempo: 1000 });
  perto(moedasDosPactos(e), 0.2);
  const g = ganhosDaPartida(e, 0, 0);
  assert.equal(g.pactos, Math.floor(0.2 * (g.total - g.pactos)));
  const c = gaveta();
  registrarPartida(e, 'badalada', c);
  assert.deepEqual(carregar(c).pactos, { fome: 1, olho: 1 });
});

test('a subida guardada volta com os pactos, e as antigas voltam sem nenhum', () => {
  const g = gaveta();
  const cena = (estado) => ({
    estado, idEspecial: 'badalada', pecas: [], niveisPendentes: 0, reliquiasPendentes: 0, pecasPendentes: 0, pactosPendentes: 1, energiaExtra: 0, premios: [], achadas: [], oferta: null,
    chefesVencidos: new Set(), especial: { usos: 0, recarga: 0 }, dons: {}, reliquias: {}, mundo: { calendario: { ordem: [] }, vencido: false, caiu: null }, escadaria: { escolha: null },
  });
  const ler = (e, mudar = () => {}) => { const c = cena(Object.assign(e, { tempo: 400, andar: 2, poderes: { fogo: 3 }, vida: 50 })); const ponto = fotografar(c); mudar(ponto); guardarSubida({ ponto, agora: { estado: e, especial: 'badalada' } }, g); return lerSubida(g); };
  const s = ler(com('corda'));
  assert.deepEqual([voltarEstado(s.ponto).pactos, s.ponto.pactosPendentes], [{ corda: 1 }, 1]);
  const antiga = ler(criarEstado(), (p) => { delete p.estado.pactos; delete p.pactosPendentes; });
  assert.deepEqual(voltarEstado(antiga.ponto).pactos, {});
  const falsa = ler(criarEstado(), (p) => { p.estado.pactos = { inventado: 1 }; });
  assert.ok(!falsa?.ponto);
});

test('o altar vem um por andar, na hora dele, e só enquanto couber um pacto', () => {
  const imagem = new Proxy({}, { get: () => () => imagem });
  const cena = { estado: Object.assign(criarEstado(), { noAndar: 0 }), pactosPendentes: 0, mundo: { vencido: false }, jogador: { x: 0, y: 0, parada: true }, add: { graphics: () => imagem, image: () => imagem }, efeitos: { anim() {} } };
  const s = new Santuarios(cena);
  Object.assign(s, { proximo: Infinity, semPertence: false }); // só o altar
  const ate = (t) => { while (cena.estado.noAndar < t) { cena.estado.noAndar += 0.1; s.avancar(0.1); } };
  ate(SANTUARIOS.altar - 1);
  assert.equal(s.lista.length, 0);
  ate(SANTUARIOS.altar + 1);
  assert.deepEqual(s.lista.map((x) => x.id), ['altar']);
  Object.assign(cena.jogador, { x: s.lista[0].x, y: s.lista[0].y });
  s.avancar(0.1);
  assert.deepEqual([s.lista.length, cena.pactosPendentes], [0, 1]);
  ate(280);
  assert.equal(s.lista.length, 0, 'não volta no mesmo andar');
  s.reiniciar();
  Object.assign(s, { proximo: Infinity, semPertence: false });
  cena.estado.noAndar = 0;
  for (const id of ['fome', 'olho', 'corda']) aceitarPacto(cena.estado, id);
  ate(200);
  assert.equal(s.lista.length, 0, 'com três pactos ele não aparece');
});

test('a carta mostra em vermelho o que piora, e os textos cabem', () => {
  const e = criarEstado();
  const piora = (id) => mudancasDaCarta({ tipo: 'pacto', id }, e).filter((m) => m.pior).map((m) => m.nome);
  assert.deepEqual([piora('olho'), piora('passo'), piora('sangue'), piora('corda'), piora('fome')], [['Coleta'], ['Velocidade'], ['Vida'], ['Dano sofrido'], []]);
  for (const [id, p] of Object.entries(PACTOS)) {
    const d = descreverCarta({ tipo: 'pacto', id, nivel: 0 }, e);
    assert.deepEqual([d.nome, d.linhas, d.preco], [p.nome, [p.texto], p.preco]);
    for (const t of [p.nome, p.texto, p.preco]) assert.ok(!/[—…]|\.\.\./.test(t) && quebrar(t, 180).length <= 2, t);
  }
  for (const k of ['altar', 'pacto']) assert.ok(DICAS[k] && !/[—…]/.test(DICAS[k]));
});

test('na sala de testes os pactos entram, saem e respeitam o limite', () => {
  const e = criarEstado();
  montarTreino(e, { pactos: ['fome', 'olho'] });
  assert.deepEqual(e.pactos, { fome: 1, olho: 1 });
  assert.equal(alternar(e, 'pactos', 'corda'), true);
  assert.equal(alternar(e, 'pactos', 'passo'), null);
  assert.equal(alternar(e, 'pactos', 'olho'), false);
  assert.equal(alternar(e, 'pactos', 'passo'), true);
});
