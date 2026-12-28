import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { PREMIO_DO_DIA, REGRAS, REGRAS_DO_DIA } = await import('../src/dados/dia.js');
const { PROVACOES } = await import('../src/dados/provacoes.js');
const { ANDARES, BLOCOS, blocoCompleto } = await import('../src/dados/andares/index.js');
const { JOGAVEIS } = await import('../src/dados/herois.js');
const { ELEMENTOS } = await import('../src/dados/poderes.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const { daTorreNoDia, diaDe, doDia, filaDe, hoje, levarDia, sorteDoAndar, sorteDoDia, tentarDia, voltarDia } = await import('../src/sistemas/dia.js');
const { calcularAtributos } = await import('../src/sistemas/atributos.js');
const { manaExtra, parteDaCura } = await import('../src/sistemas/pactos.js');
const { elitesNaProvacao, eventoNaProvacao, moedasDaProvacao, pressaNaProvacao, vidaNaProvacao } = await import('../src/sistemas/provacoes.js');
const { sortearCartas, sortearIniciais, sortearTracos, sortearEmblemas } = await import('../src/sistemas/cartas.js');
const { sortearTecnicas } = await import('../src/sistemas/tecnicas.js');
const { Calendario } = await import('../src/sistemas/calendario.js');
const { carregar, comecarDia, registrarPartida } = await import('../src/sistemas/salvamento.js');
const { voltarEstado } = await import('../src/sistemas/subida.js');
const { larguraDe } = await import('../src/arte/fonte.js');

const gaveta = (dados = {}) => { const m = new Map(Object.entries(dados)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const com = (progresso) => gaveta({ 'acorde.progresso': JSON.stringify({ versao: 1, ...progresso }) });
const TUDO = { herois: { nagi: 1, setsu: 1, rai: 1 }, andares: Object.fromEntries(ANDARES.map((a) => [a.id, 300])), blocos: { ruinas: 1300, geleiras: 1400, forja: 1500 } };
const datas = Array.from({ length: 730 }, (_, i) => hoje(new Date(2026, 11, 28 + i)));
const doDiaCom = (regras, mais = {}) => Object.assign(criarEstado(), { dia: levarDia({ data: '2026-12-28', bloco: 'ruinas', regras }) }, mais);
const vencida = (d, id, mais = {}) => Object.assign(criarEstado(d.heroi), { id, comeco: BLOCOS[d.bloco].de, andar: BLOCOS[d.bloco].ate, vencidos: 4, tempo: 1300, dia: levarDia(d) }, mais);

test('a data é a do relógio de quem joga', () => {
  assert.equal(hoje(new Date(2026, 11, 28, 23, 59)), '2026-12-28');
  assert.equal(hoje(new Date(2027, 0, 5, 0, 1)), '2027-01-05');
});

test('a mesma data dá sempre o mesmo dia, e em dois anos aparece de tudo, por igual', () => {
  const p = carregar(com(TUDO));
  const conta = {};
  for (const data of datas) {
    const d = diaDe(p, data);
    assert.deepEqual(d, diaDe(p, data));
    assert.ok(blocoCompleto(d.bloco) && JOGAVEIS.includes(d.heroi));
    assert.ok(Object.hasOwn(REGRAS_DO_DIA.aperta, d.regras[0]) && Object.hasOwn(REGRAS_DO_DIA.ajuda, d.regras[1]));
    const mexe = d.regras.map((id) => Object.keys({ ...REGRAS[id].torre, ...REGRAS[id].heroi }));
    assert.ok(!mexe[0].some((c) => mexe[1].includes(c)), d.regras.join());
    for (const k of [d.bloco, d.heroi, ...d.regras]) conta[k] = (conta[k] ?? 0) + 1;
  }
  const justo = (ids) => { for (const id of ids) assert.ok(conta[id] > (datas.length / ids.length) * 0.6 && conta[id] < (datas.length / ids.length) * 1.45, `${id}: ${conta[id]}`); };
  justo(['ruinas', 'geleiras', 'forja']); justo(JOGAVEIS); justo(Object.keys(REGRAS_DO_DIA.aperta)); justo(Object.keys(REGRAS_DO_DIA.ajuda));
});

test('só entram blocos abertos e heróis livres, e o dia tentado não muda quando a torre se abre', () => {
  const g = com({ blocos: { ruinas: 1300 }, andares: Object.fromEntries(ANDARES.slice(0, 3).map((a) => [a.id, 300])) });
  for (const data of datas.slice(0, 60)) { const d = diaDe(carregar(g), data); assert.deepEqual([d.bloco, d.heroi], ['ruinas', 'asahi']); }
  const data = datas.find((q) => { const d = diaDe(carregar(com(TUDO)), q); return d.bloco !== 'ruinas' && d.heroi !== 'asahi'; });
  const p = carregar(g);
  tentarDia(p, data);
  Object.assign(p, carregar(com(TUDO)), { dias: p.dias });
  assert.deepEqual([diaDe(p, data).bloco, diaDe(p, data).heroi, diaDe(p, data).tentativas], ['ruinas', 'asahi', 1]);
});

test('as regras mexem no que dizem, e só no Andar do Dia', () => {
  const a = (regras) => calcularAtributos(doDiaCom(regras));
  const sem = calcularAtributos(criarEstado());
  const perto = (x, y) => assert.ok(Math.abs(x - y) < 1e-9, `${x} e ${y}`);
  perto(a(['fragil', 'forca']).vidaMax, sem.vidaMax - 20); perto(a(['fragil', 'forca']).dano, sem.dano * 1.25);
  perto(a(['pesado', 'alcance']).esquiva, sem.esquiva * 1.3); perto(a(['pesado', 'alcance']).area, sem.area * 1.3);
  perto(a(['exposto', 'ritmo']).defesa, sem.defesa * 1.1); perto(a(['exposto', 'ritmo']).recarga, sem.recarga * 0.8);
  perto(a(['couro', 'mira']).critico, sem.critico + 0.12); perto(a(['couro', 'ima']).coleta, sem.coleta * 1.6);
  perto(a(['couro', 'vento']).velocidade, sem.velocidade * 1.12); perto(a(['couro', 'leve']).esquiva, sem.esquiva * 0.65);
  // "A horda anda mais rápido" não mexe em quem sobe, e o contrário também não.
  perto(a(['pressa', 'forca']).velocidade, sem.velocidade); perto(pressaNaProvacao(doDiaCom(['pressa', 'forca'])), 1.12); perto(pressaNaProvacao(doDiaCom(['couro', 'vento'])), 1);
  perto(vidaNaProvacao(doDiaCom(['couro', 'forca'])), 1.15);
  assert.equal(eventoNaProvacao(doDiaCom(['evento', 'forca']), 60), 90);
  assert.deepEqual(elitesNaProvacao(doDiaCom(['cacada', 'forca']), []), [60, 120, 180, 240]);
  perto(parteDaCura(doDiaCom(['seca', 'mana'])), 0.7); perto(manaExtra(doDiaCom(['seca', 'mana'])), 0.4);
  assert.ok(parteDaCura(doDiaCom(['seca', 'mana'], { pactos: { fome: 1 } })) > 0, 'com o pacto Fome ainda se cura');
  assert.equal(doDia(doDiaCom(['seca', 'luz']), 'despertar'), 5);
  assert.equal(moedasDaProvacao(doDiaCom(['couro', 'forca'])), 0);
  assert.equal(doDia(criarEstado(), 'dano'), 0); assert.equal(daTorreNoDia(criarEstado(), 'vida', 1), 1);
  assert.ok(PROVACOES.length); // os campos da torre são os das Provações
  for (const r of Object.values(REGRAS)) for (const k of Object.keys(r.torre ?? {})) assert.ok(PROVACOES.some((q) => k in q), k);
});

test('duas tentativas com as mesmas escolhas veem as mesmas cartas; outro dia, outras', () => {
  const jogar = (data) => {
    const e = Object.assign(criarEstado(), { dia: levarDia({ data, bloco: 'ruinas', regras: ['couro', 'forca'] }) });
    const visto = [sortearIniciais(sorteDoDia(e, 'inicial'))];
    e.poderes = { [visto[0][0].id]: 1 };
    for (let i = 0; i < 12; i++) { const mao = sortearCartas(e, sorteDoDia(e, 'cartas')); visto.push(mao); if (mao[0].tipo === 'poder') e.poderes[mao[0].id] = mao[0].nivel; }
    visto.push(sortearTecnicas(e, sorteDoDia(e, 'tecnica')), sortearTracos(e, sorteDoDia(e, 'traco')), sortearEmblemas(e, sorteDoDia(e, 'emblema')));
    return JSON.stringify(visto);
  };
  assert.equal(jogar('2026-12-28'), jogar('2026-12-28'));
  assert.notEqual(jogar('2026-12-28'), jogar('2026-12-29'));
  assert.equal(new Set(datas.slice(0, 60).map((data) => JSON.stringify(sortearIniciais(filaDe(`${data}:inicial:1`)).map((c) => c.id)))).size > 40, true);
  assert.ok(ELEMENTOS.length);
});

test('continuar uma subida guardada do dia não muda os sorteios que faltam, e fora dele a sorte é a de sempre', () => {
  const e = doDiaCom(['couro', 'forca']);
  sorteDoDia(e, 'cartas'); sorteDoDia(e, 'cartas');
  const volta = voltarEstado({ estado: JSON.parse(JSON.stringify(e)), pecas: [] });
  assert.deepEqual(volta.dia, e.dia);
  assert.equal(sorteDoDia(volta, 'cartas')(), sorteDoDia(e, 'cartas')());
  assert.equal(sorteDoAndar(e, 'horda')(), sorteDoAndar(volta, 'horda')());
  assert.equal(sorteDoDia(criarEstado(), 'cartas'), Math.random);
  assert.equal(sorteDoAndar(criarEstado(), 'horda'), Math.random);
  for (const ruim of [null, 3, {}, { data: 'x', bloco: 'ruinas', regras: ['couro', 'forca'] }, { data: '2026-12-28', bloco: 'ruinas', regras: ['forca', 'couro'] }, { data: '2026-12-28', bloco: 'toString', regras: ['couro', 'forca'] }]) assert.equal(voltarDia(ruim), null);
  const [a, b] = [0, 1].map(() => { const c = new Calendario(filaDe('2026-12-28:eventos')); c.idDe(12); return c.ordem; });
  assert.deepEqual(a, b);
});

test('a primeira vitória do dia paga o prêmio, as outras só melhoram o tempo, e perder não custa nada', () => {
  const g = com(TUDO);
  const [hojeE, amanha] = datas;
  comecarDia(hojeE, g);
  const caiu = Object.assign(vencida(diaDe(carregar(g), hojeE), 1), { vencidos: 1, andar: 2 });
  assert.equal(registrarPartida(caiu, 'badalada', g).ganhos.dia, 0);
  assert.equal(diaDe(carregar(g), hojeE).pago, false);
  comecarDia(hojeE, g);
  const e = vencida(diaDe(carregar(g), hojeE), 2);
  const r = registrarPartida(e, 'badalada', g);
  assert.equal(r.ganhos.dia, PREMIO_DO_DIA);
  assert.equal(registrarPartida(e, 'badalada', g).moedas, 0, 'a mesma subida, em outra aba');
  assert.equal(registrarPartida(vencida(e.dia && diaDe(carregar(g), hojeE), 3, { tempo: 1200 }), 'badalada', g).ganhos.dia, 0);
  assert.deepEqual([diaDe(carregar(g), hojeE).tentativas, diaDe(carregar(g), hojeE).melhor, diaDe(carregar(g), hojeE).pago], [2, 1200, true]);
  const outro = diaDe(carregar(g), amanha);
  assert.deepEqual([outro.tentativas, outro.melhor, outro.pago], [0, 0, false]);
  // Pular uma semana não tira nada nem muda o prêmio.
  comecarDia(datas[8], g);
  assert.equal(registrarPartida(vencida(diaDe(carregar(g), datas[8]), 9), 'badalada', g).ganhos.dia, PREMIO_DO_DIA);
});

test('dados estragados do dia não travam nem dão prêmio', () => {
  for (const dias of [null, 4, { tentado: 3, pago: 9 }, { tentado: { data: '2026-12-28', bloco: 'ceus', heroi: 'asahi', regras: ['couro', 'forca'] } }, { tentado: { data: '2026-12-28', bloco: 'ruinas', heroi: 'yoru', regras: ['couro', 'forca'] } }]) assert.deepEqual(carregar(com({ dias })).dias, { tentado: null, pago: '' });
});

test('os textos das regras cabem na tela e na faixa, sem travessão', async () => {
  const { LARGURA_DA_REGRA, porExtenso } = await import('../src/cenas/AndarDoDia.js');
  assert.equal(porExtenso('2027-03-05'), '5 de março');
  for (const r of Object.values(REGRAS)) { assert.ok(larguraDe(r.texto) <= LARGURA_DA_REGRA, r.texto); assert.doesNotMatch(r.texto, /[—…]|\.\.\./); }
  assert.equal(new Set(Object.values(REGRAS).map((r) => r.texto)).size, Object.keys(REGRAS).length);
});

test('na tela de fim, o prêmio do dia cabe com o resto', async () => {
  const { linhasDosGanhos } = await import('../src/cenas/Fim.js');
  const cheio = { tempo: 100, guardioes: 90, bloco: 50, novidades: 30, bolso: 80, pactos: 20, provacao: 25, missoes: 45, dia: 60 };
  for (let bits = 0; bits < 512; bits++) {
    const g = Object.fromEntries(Object.entries(cheio).map(([k, v], i) => [k, bits & (1 << i) ? v : 0]));
    const l = linhasDosGanhos(g);
    assert.ok(l.length <= 6);
    assert.equal(l.reduce((s, [, v]) => s + v, 0), Object.values(g).reduce((s, v) => s + v, 0));
  }
});
