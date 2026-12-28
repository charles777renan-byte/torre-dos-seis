import test from 'node:test';
import assert from 'node:assert/strict';
import { CONQUISTAS, GRUPOS, MEDALHAS, medalhaDe } from '../src/dados/conquistas.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { TECNICAS } from '../src/dados/tecnicas.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';
import { MODELOS } from '../src/dados/equipamentos.js';
import { MORADORES } from '../src/dados/vila.js';
import { HEROIS, JOGAVEIS } from '../src/dados/herois.js';
import { CHEFES } from '../src/dados/chefes.js';
import { ANDARES, BLOCOS } from '../src/dados/andares/index.js';
import { larguraDe } from '../src/arte/fonte.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { contaNova, contarAndarNovo, contarEsquiva, contarFerida, contarGuardiao, contarQueda, contarUso } from '../src/sistemas/conta.js';
import { aoConquistar, anunciar, avisosNaFila, calarAvisos, conferir, estaPronta, foiRecebida, juntarAvisos, largarAvisos, maisPerto, medir, moedasDe, proximoAviso, prontas } from '../src/sistemas/conquistas.js';
import { carregar, conferirConquistas, ensaiar, mudarColecao, receberConquistas, registrarAndar, registrarFusao, registrarPartida, travarProgresso } from '../src/sistemas/salvamento.js';
import { fotografar, guardarSubida, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { quebrar } from '../src/sistemas/mudancas.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {} };
globalThis.document ??= { addEventListener() {} };
const { ModoTreino } = await import('../src/sistemas/treino.js');

const caixa = (dados = null) => { let papel = dados && JSON.stringify(dados); return { getItem: () => papel, setItem: (_, v) => { papel = v; }, ler: () => JSON.parse(papel) }; };
const cheio = (tabela, v = 1) => Object.fromEntries(Object.keys(tabela).map((id) => [id, v]));
const partida = (mudar = {}, conta = {}) => { const e = Object.assign(criarEstado(mudar.heroi ?? 'asahi'), mudar); Object.assign(e.conta, conta); return e; };
const todas = Object.values(CONQUISTAS);
const UMA = Object.keys(FUSOES)[0];

const QUANTAS = { torre: 6, guardioes: ANDARES.length, vila: 3, herois: 5 * JOGAVEIS.length };
test('são 81 conquistas: uma por guardião, dez por grupo, seis da torre, três da Vila e cinco por herói, cada uma com nome, pedido e prêmio próprios', () => {
  assert.equal(todas.length, 81);
  for (const [id, g] of Object.entries(GRUPOS)) assert.equal(Object.keys(g.lista).length, QUANTAS[id] ?? 10, id);
  // Cada guardião da torre tem a sua casa, na ordem da subida, e o prêmio cresce com a altura.
  assert.deepEqual(Object.keys(GRUPOS.guardioes.lista), ANDARES.map((a) => a.chefe));
  assert.deepEqual(Object.values(GRUPOS.guardioes.lista).map((c) => c.premio), ANDARES.map((_, i) => 25 * (i + 1)));
  for (const [id, g] of Object.entries(GRUPOS)) if (id !== 'guardioes') assert.ok(Object.values(g.lista).filter((c) => !c.heroi).length <= 10, g.nome);
  for (const h of JOGAVEIS) assert.equal(todas.filter((c) => c.heroi === h).length, 5, h);
  assert.equal(new Set(todas.map((c) => c.nome)).size, 81);
  assert.equal(new Set(todas.map((c) => c.texto)).size, 81);
  for (const c of todas) assert.ok(c.premio.skin ? HEROIS[c.premio.skin] : (c.premio % 25 === 0 && c.premio <= 500), c.id);
  // Três skins por herói. As moedas pagam boa parte da loja, não ela inteira.
  for (const h of JOGAVEIS) assert.equal(todas.filter((c) => c.premio.skin === h).length, 3, h);
  const soma = moedasDe(Object.keys(CONQUISTAS));
  assert.ok(soma >= 6000 && soma <= 11000, `soma ${soma}`);
  // Do prêmio menor ao maior, a medalha nunca fica mais simples.
  const graus = Object.keys(MEDALHAS);
  assert.deepEqual([25, 50, 75, 100, 150, 300, 500].map((premio) => graus.indexOf(medalhaDe({ premio }))), [0, 0, 1, 1, 2, 2, 3]);
});

test('os textos cabem na lista, no aviso e no início, e os ícones existem', async () => {
  const { LARGURA_DO_TEXTO } = await import('../src/cenas/Conquistas.js');
  const { montarDesenhos } = await import('../src/arte/desenhos.js');
  const d = montarDesenhos();
  assert.ok(d.icone_skin);
  for (const c of todas) {
    assert.ok(d[c.icone], `${c.id}: ${c.icone}`);
    assert.ok(quebrar(c.texto, LARGURA_DO_TEXTO).length <= 2, c.texto);
    assert.ok(quebrar(c.texto, 116).length <= 4, c.texto);
    assert.ok(larguraDe(c.nome) <= 158, `${c.nome}: ${larguraDe(c.nome)}`);
    assert.ok(!/[—…]|\.\.\./.test(c.nome + c.texto), c.id);
    const premio = c.premio.skin ? `skin de ${HEROIS[c.premio.skin].nome}` : `${c.premio} moedas`;
    assert.ok(larguraDe(`Conquista de ${MEDALHAS[medalhaDe(c)].nome}: ${premio}`) <= 162, c.id);
  }
});

test('ninguém começa com conquista feita, e todas dá para fazer', () => {
  const novo = carregar(caixa());
  for (const c of todas) assert.ok(medir(c, novo, criarEstado()) < c.total, c.id);
  // Em caso extremo, cada uma sai de algum lugar: nenhum id errado, nenhum limite impossível.
  const p = carregar(caixa());
  Object.assign(p, { fusoes: cheio(FUSOES), tecnicas: cheio(TECNICAS), reliquias: cheio(RELIQUIAS), andares: Object.fromEntries(ANDARES.map((a) => [a.id, 300])), blocos: { ruinas: 1200 }, recordes: { tempo: 3000, abates: 25000, nivel: 80, andar: 8 }, herois: { nagi: 1 } });
  Object.assign(p.vida, { abates: 300000, chefes: 60, forjas: 1, compras: 5, vitorias: { asahi: 8, nagi: 7 }, golpes: { asahi: 5000, nagi: 5000, setsu: 5000, rai: 5000 } });
  p.modelos = cheio(MODELOS, 4);
  Object.assign(p.modelos, { forja: 6, tear: 5, ...Object.fromEntries(Object.entries(MODELOS).filter(([, m]) => m.fixa).map(([id, m]) => [id, m.fixa + 1])) });
  p.colecao.pecas[0].nivel = 10;
  p.vila.moradores = cheio(MORADORES);
  const fogo = Object.keys(FUSOES).filter((id) => FUSOES[id].par.includes('fogo')).slice(0, 3);
  const vento = Object.keys(FUSOES).filter((id) => FUSOES[id].par.includes('vento')).slice(0, 3);
  const equipamento = { ...criarEstado().equipamento, conjunto: { quantas: 3, tres: true } };
  const base = { equipamento, emblemas: { vidro: 1, raiz: 1 }, fios: 25, andar: 4, vencidos: 4, chefes: 4, tecnicas: { a: { final: true }, b: { final: true } } };
  const perfeita = { rajada: 150, luta: 9, intactos: 1, fusaoAos: 200, baus: 4, ruinasAos: 1300 };
  const subidas = [
    partida({ ...base, poderes: Object.fromEntries(fogo.map((id) => [id, 3])) }, { ...perfeita, melhorUso: 20 }),
    partida({ ...base, heroi: 'nagi', poderes: Object.fromEntries(vento.map((id) => [id, 3])) }, { ...perfeita, melhorUso: 20 }),
    partida({ ...base }, { golpes: 40 }),
  ];
  for (const e of subidas) e.frenesi.melhor = 4;
  for (const e of subidas) conferir(p, e, true);
  const gelo = Object.keys(FUSOES).filter((id) => FUSOES[id].par.includes('gelo')).slice(0, 3);
  conferir(p, partida({ ...base, heroi: 'setsu', andar: 8, vencidos: 8, poderes: Object.fromEntries(gelo.map((id) => [id, 3])) }, { melhorUso: 20, esquivas: 20 }), 'geleiras');
  const raio = Object.keys(FUSOES).filter((id) => FUSOES[id].par.includes('raio')).slice(0, 3);
  conferir(p, partida({ ...base, heroi: 'rai', andar: 12, vencidos: 12, poderes: Object.fromEntries(raio.map((id) => [id, 3])) }, { melhorUso: 25, parado: 60 }), 'forja');
  assert.deepEqual(Object.keys(CONQUISTAS).filter((id) => !p.conquistas.feitas[id]), []);
});

test('quem já jogava recebe o que já fez, uma vez só', () => {
  const g = caixa({ versao: 1, recordes: { tempo: 1400, abates: 16000, nivel: 60, andar: 4 }, andares: { masmorra: 200, floresta: 210, cripta: 220, espelhos: 260 }, blocos: { ruinas: 1390 }, herois: { nagi: 1 }, fusoes: { [UMA]: 2 }, especiais: { badalada: 7 } });
  const novas = conferirConquistas(null, false, g);
  assert.deepEqual(novas.sort(), ['abates5', 'aranha', 'fusao1', 'golem', 'lich', 'reflexo']);
  assert.deepEqual(conferirConquistas(null, false, g), []);
  const p = carregar(g);
  assert.deepEqual([p.vida.abates, p.vida.chefes, p.vida.subidas, p.vida.vitorias], [16000, 4, 7, { asahi: 1 }]);
  assert.equal(medir(CONQUISTAS.soma50, p), 16000);
  assert.equal(medir(CONQUISTAS.volta5, p), 1);
});

test('as somas juntam o que está salvo com a subida, sem contar nada duas vezes', () => {
  const g = caixa();
  registrarPartida(partida({ tempo: 900, abates: 48000, chefes: 3 }, { comGolpe: 4000 }), 'badalada', g);
  assert.deepEqual([carregar(g).vida.abates, carregar(g).vida.golpes.asahi], [48000, 4000]);
  const e = partida({ tempo: 600, abates: 1999, vencidos: 4, chefes: 4 }, { comGolpe: 999 });
  assert.ok(!conferirConquistas(e, false, g).includes('soma50'));
  Object.assign(e, { abates: 2001 }); e.conta.comGolpe = 1000;
  const novas = conferirConquistas(e, false, g);
  assert.ok(novas.includes('soma50') && novas.includes('asahiGolpe'));
  const fim = registrarPartida(e, 'badalada', g);
  assert.ok(!fim.conquistas.includes('soma50'), 'não sai de novo no fim');
  const { vida } = carregar(g);
  assert.deepEqual([vida.abates, vida.chefes, vida.subidas, vida.vitorias, vida.golpes], [50001, 7, 2, { asahi: 1 }, { asahi: 5000 }]);
});

test('o que é de vencer as Ruínas só sai na hora da vitória', () => {
  const g = caixa();
  const e = partida({ tempo: 1400, andar: 4, vencidos: 4 }, { ruinasAos: 1300 });
  const deVencer = todas.filter((c) => c.vencendo).map((c) => c.id);
  assert.ok(deVencer.length >= 14);
  assert.deepEqual(conferirConquistas(e, false, g).filter((id) => deVencer.includes(id)), []);
  const novas = conferirConquistas(e, true, g);
  for (const id of ['semDespertar', 'semHabilidade', 'semEsquiva', 'semPecas', 'soBaus', 'poucos', 'asahiFirme']) assert.ok(novas.includes(id), id);
  for (const id of ['levar40', 'vidro', 'raiz', 'nagiPrazo', 'asahiSol']) assert.ok(!novas.includes(id), id);
});

test('as de Setsu pedem as Geleiras, e vencer um bloco não vale pelo outro', () => {
  const vento = { heroi: 'setsu', tempo: 2600, vencidos: 8 };
  const limpa = () => partida({ ...vento, andar: 8 }, { esquivas: 20 });
  assert.ok(!conferirConquistas(limpa(), true, caixa()).includes('setsuFirme'), 'nas Ruínas ainda não');
  const novas = conferirConquistas(limpa(), 'geleiras', caixa());
  assert.ok(novas.includes('setsuFirme'));
  for (const id of ['semDespertar', 'semHabilidade', 'semPecas', 'poucos', 'soBaus']) assert.ok(!novas.includes(id), `${id} é das Ruínas`);
  assert.ok(!conferirConquistas(partida({ ...vento, andar: 8 }, { esquivas: 21 }), 'geleiras', caixa()).includes('setsuFirme'));
  assert.ok(!conferirConquistas(partida({ ...vento, heroi: 'asahi', andar: 8 }), 'geleiras', caixa()).includes('setsuFirme'), 'só com ela');
});

test('subida guardada antes das conquistas não ganha o que ninguém contou', () => {
  const e = Object.assign(criarEstado(), { andar: 4, vencidos: 4 });
  const volta = voltarEstado({ estado: { ...JSON.parse(JSON.stringify(e)), conta: undefined, conquistas: undefined }, pecas: [], melhorias: {} });
  assert.deepEqual(volta.conquistas, []);
  const novas = conferirConquistas(volta, true, caixa());
  for (const id of ['semHabilidade', 'semEsquiva', 'semPecas', 'soBaus', 'poucos', 'asahiFirme', 'levar40', 'cedo', 'intacto', 'luta', 'nagiPrazo']) assert.ok(!novas.includes(id), id);
  // O que ela já tinha vencido entrou no começo das somas, e não entra de novo quando ela termina.
  const g = caixa({ versao: 1, recordes: { tempo: 900, abates: 900, nivel: 20, andar: 4 }, andares: { masmorra: 200, floresta: 210, cripta: 220, espelhos: 260 }, blocos: { ruinas: 1390 } });
  assert.equal(medir(CONQUISTAS.volta5, carregar(g), Object.assign(volta, { chefes: 4 })), 1);
  registrarPartida({ ...e, chefes: 4, conta: undefined, conquistas: undefined }, 'badalada', g);
  assert.deepEqual([carregar(g).vida.chefes, carregar(g).vida.vitorias], [4, { asahi: 1 }]);
  // Uma conta guardada pela metade ganha o que faltar.
  const meia = voltarEstado({ estado: { ...JSON.parse(JSON.stringify(e)), conta: { golpes: 3 } }, pecas: [], melhorias: {} });
  assert.deepEqual(meia.conta, { ...contaNova(), parado: 9999, golpes: 3 });
});

test('a melhor marca de uma subida só fica guardada para a barra', () => {
  const g = caixa();
  registrarPartida(partida({ tempo: 300, fios: 7 }, { rajada: 90 }), 'badalada', g);
  registrarPartida(partida({ tempo: 300, fios: 3 }, { rajada: 120 }), 'badalada', g);
  const p = carregar(g);
  assert.deepEqual([medir(CONQUISTAS.fio10, p), medir(CONQUISTAS.fio25, p), medir(CONQUISTAS.rajada, p)], [7, 7, 120]);
  registrarPartida(partida({ tempo: 300, fios: 12 }), 'badalada', g);
  assert.ok(estaPronta(carregar(g), 'fio10'));
  assert.equal(carregar(g).conquistas.marcas.fio10, undefined);
});

test('o prêmio é pago uma vez, e só o que saiu', () => {
  const g = caixa();
  registrarFusao(UMA, g);
  conferirConquistas(null, false, g);
  assert.deepEqual(prontas(carregar(g)), ['fusao1']);
  assert.deepEqual(receberConquistas(['fusao1', 'mitica', 'nada'], g).recebidas, ['fusao1']);
  assert.equal(carregar(g).colecao.moedas, 25);
  assert.ok(foiRecebida(carregar(g), 'fusao1'));
  assert.deepEqual(receberConquistas(['fusao1'], g).recebidas, []);
  assert.equal(carregar(g).colecao.moedas, 25);
  assert.equal(moedasDe(['fusao1', 'asahiSol']), 25, 'skin não vira moeda');
});

test('dados estragados não dão conquista nem travam', () => {
  const g = caixa({ versao: 1, conquistas: { feitas: { golem: 7, lich: '1', reflexo: true, nada: 1, aranha: 2 }, marcas: { fio10: 9999, rajada: -3, fio25: 'x' } }, vida: { abates: 'muitos', chefes: -2, compras: Infinity, golpes: { asahi: NaN, ninguem: 5 }, vitorias: null } });
  const p = carregar(g);
  assert.deepEqual(p.conquistas, { feitas: { aranha: 2 }, marcas: { fio10: 10 } });
  assert.deepEqual([p.vida.abates, p.vida.chefes, p.vida.compras, p.vida.golpes, p.vida.vitorias], [0, 0, 0, {}, {}]);
  assert.doesNotThrow(() => conferir(p, { conta: null, tempo: 1 }, true));
  assert.doesNotThrow(() => conferir(p, {}, true));
});

test('forjar e comprar contam; a trava da sala de testes segura tudo menos a gaveta dela', () => {
  const g = caixa();
  mudarColecao(() => true, g, 'forjas');
  mudarColecao(() => false, g, 'forjas');
  for (let i = 0; i < 5; i++) mudarColecao(() => true, g, 'compras');
  assert.deepEqual([carregar(g).vida.forjas, carregar(g).vida.compras], [1, 5]);
  assert.deepEqual(prontas(carregar(g)), ['forja', 'kuri']);
  assert.deepEqual(mudarColecao((c) => { c.pecas.push({ n: 99, modelo: 'forja', raridade: 3, nivel: 1, extra: null }); return true; }, g).conquistas, ['epica'], 'quem chamou fica sabendo, para a faixa do fim');
  const antes = g.getItem();
  travarProgresso(true);
  try {
    assert.deepEqual(conferirConquistas(partida({ abates: 9000 }), false, g), []);
    assert.deepEqual(receberConquistas(['forja'], g).recebidas, []);
    assert.equal(g.getItem(), antes);
    // A loja da sala mexe numa cópia e não anuncia nada.
    const loja = ensaiar(9999, caixa());
    for (let i = 0; i < 6; i++) assert.deepEqual(mudarColecao(() => true, loja, 'compras').conquistas, []);
    const caderno = ensaiar(0, { getItem: () => null });
    assert.deepEqual(conferirConquistas(partida({ abates: 9000 }), false, caderno), ['abates5']);
    assert.deepEqual(receberConquistas(['abates5'], caderno).recebidas, ['abates5']);
    assert.equal(carregar(caderno).colecao.moedas, 25);
  } finally { travarProgresso(false); }
});

test('a conta da luta: rajada de 3 s, golpe, habilidade, guardião e andar novo', () => {
  const e = partida({ heroi: 'nagi', tempo: 0 });
  const horas = [];
  for (let i = 0; i < 10; i++) { e.tempo = i * 0.5; contarQueda(e, i % 2 ? 'golpe_nagi' : 'vento', horas); }
  assert.equal(e.conta.rajada, 7, 'de 1,5 s a 4,5 s');
  assert.equal(e.conta.comGolpe, 5);
  contarUso(e.conta); contarQueda(e, 'oitoVentos', horas); contarQueda(e, 'oitoVentos', horas);
  contarUso(e.conta); contarQueda(e, 'oitoVentos', horas); contarQueda(e, 'cargaChamas', horas);
  assert.deepEqual([e.conta.especiais, e.conta.melhorUso], [2, 2]);
  // Ida e volta são a mesma carga.
  contarUso(e.conta, true); contarQueda(e, 'oitoVentos', horas); contarQueda(e, 'oitoVentos', horas);
  assert.deepEqual([e.conta.especiais, e.conta.melhorUso], [3, 3]);
  contarEsquiva(e.conta);
  contarGuardiao(e, 'golem', 20.2);
  assert.deepEqual([e.conta.intactos, e.conta.semEsquiva, e.conta.luta, e.conta.ruinasAos], [1, 0, 21, 0]);
  contarAndarNovo(e.conta); contarFerida(e.conta);
  Object.assign(e, { andar: 4, tempo: 1300.9 });
  contarGuardiao(e, 'reflexo', 40);
  assert.deepEqual([e.conta.intactos, e.conta.semEsquiva, e.conta.luta, e.conta.ruinasAos, e.conta.golpes, e.conta.esquivas], [1, 1, 21, 1300, 1, 1]);
  for (const { chefe } of ANDARES.slice(0, BLOCOS.ruinas.ate)) assert.ok(CONQUISTAS[chefe], `todo guardião das Ruínas tem a sua: ${chefe}`);
  // Quem começou nas Geleiras não passou pelas Ruínas: o relógio delas não anda.
  const direto = partida({ comeco: 5, andar: 4, tempo: 900 });
  contarGuardiao(direto, 'urso', 30);
  assert.equal(direto.conta.ruinasAos, 0);
});

test('o tempo recorde das Ruínas vale mesmo se a página fechar antes da escadaria', () => {
  const g = caixa();
  registrarAndar('espelhos', 300, 'ruinas', 1349, g);
  assert.ok(conferirConquistas(null, false, g).includes('rapida'));
  const lento = caixa();
  registrarAndar('espelhos', 300, 'ruinas', 1351, lento);
  assert.ok(!conferirConquistas(null, false, lento).includes('rapida'));
});

test('a subida guardada leva a conta e as conquistas dela', () => {
  const e = partida({ andar: 2, vencidos: 1, conquistas: ['golem'] }, { golpes: 8, guardioes: { golem: 1 } });
  const cena = { estado: e, idEspecial: 'badalada', pecas: [], niveisPendentes: 0, reliquiasPendentes: 0, pecasPendentes: 0, energiaExtra: 0, premios: [], achadas: [], oferta: null, chefesVencidos: new Set(), especial: { usos: 1, recarga: 0 }, dons: {}, reliquias: {}, mundo: { calendario: { ordem: [] }, vencido: false, caiu: null }, escadaria: { escolha: null } };
  const volta = voltarEstado(JSON.parse(JSON.stringify(fotografar(cena))));
  assert.deepEqual([volta.conta.golpes, volta.conta.guardioes, volta.conquistas], [8, { golem: 1 }, ['golem']]);
});

test('o início mostra as mais perto, sem falar de quem ainda está preso', () => {
  const p = carregar(caixa());
  Object.assign(p.vida, { abates: 45000, golpes: { nagi: 4900 } });
  assert.equal(maisPerto(p)[0].id, 'soma50');
  assert.ok(!maisPerto(p, 60).some((c) => c.heroi === 'nagi'));
  p.herois.nagi = 1;
  assert.deepEqual(maisPerto(p).map((c) => c.id), ['nagiGolpe', 'soma50']);
  assert.deepEqual(maisPerto(carregar(caixa())).length, 2);
  p.conquistas.feitas = cheio(CONQUISTAS, 2);
  assert.deepEqual(maisPerto(p), []);
});

test('os avisos esperam a vez, e sem ninguém ouvindo não se acumulam', () => {
  anunciar(['golem']);
  assert.equal(avisosNaFila(), 0);
  let chamou = 0;
  aoConquistar(() => { chamou++; });
  try {
    // Três anúncios antes de a tela abrir chamam uma vez só: chamar de novo reabriria a tela e apagaria o primeiro.
    anunciar([]); anunciar(['golem', 'lich']); anunciar(['forja']); anunciar(['kuri']);
    assert.deepEqual([chamou, proximoAviso(), avisosNaFila(), juntarAvisos()], [1, 'golem', 3, 3]);
    // Um aviso que chega enquanto o último ainda está na tela não chama; depois do fim, chama.
    anunciar(['epica']);
    assert.deepEqual([chamou, proximoAviso(), proximoAviso()], [1, 'epica', null]);
    // Chega bem quando a tela está fechando: ela reabre.
    anunciar(['nivel10']);
    assert.equal(chamou, 1);
    largarAvisos();
    assert.deepEqual([chamou, proximoAviso(), proximoAviso()], [2, 'nivel10', null]);
    // Calados, eles não voltam; o seguinte chama normalmente.
    anunciar(['lich']); calarAvisos(); largarAvisos();
    assert.deepEqual([chamou, avisosNaFila()], [2, 0]);
    anunciar(['lich']);
    assert.equal(chamou, 3);
  } finally { aoConquistar(null); }
});

test('a sala de testes abre com um prêmio de cada medalha e não conta se você pedir', () => {
  const cena = { add: { bitmapText: () => new Proxy({}, { get: (_, k, eu) => (k === 'then' ? undefined : () => eu), set: () => true }) }, events: { once() {} }, estado: criarEstado() };
  const sala = new ModoTreino(cena);
  const p = carregar(sala.caderno);
  assert.deepEqual([...new Set(prontas(p).map((id) => medalhaDe(CONQUISTAS[id])))].sort(), Object.keys(MEDALHAS).sort());
  assert.deepEqual(conferirConquistas(criarEstado(), false, sala.caderno), [], 'nada sai só de entrar');
  sala.ajustes.contar = false;
  assert.equal(sala.caderno, null);
});

test('a página fecha e a subida volta: o que saiu depois do último ponto ainda é dela', () => {
  const m = new Map();
  const g = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  const ponto = { estado: partida({ andar: 2, vencidos: 1, poderes: { fogo: 1 }, conquistas: ['golem'] }), especial: 'badalada', pecas: [] };
  guardarSubida({ ponto, agora: { especial: 'badalada', estado: partida({ andar: 2, tempo: 400, conquistas: ['golem', 'fusao1'] }) } }, g);
  assert.deepEqual(voltarEstado(lerSubida(g).ponto).conquistas, ['golem', 'fusao1']);
});

test('no prazo: 21:59 no relógio vale, 22:00 não', () => {
  for (const [tempo, sai] of [[1319.9, true], [1320, false]]) {
    const e = partida({ heroi: 'nagi', andar: 4, vencidos: 4, tempo });
    contarGuardiao(e, 'reflexo', 40);
    assert.equal(conferirConquistas(e, true, caixa()).includes('nagiPrazo'), sai, String(tempo));
  }
});
