import test from 'node:test';
import assert from 'node:assert/strict';
import { larguraDe } from '../src/arte/fonte.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { quebrar } from '../src/sistemas/mudancas.js';
import { ANDARES, GELEIRAS_ALTAS } from '../src/dados/andares/index.js';
import { PODERES } from '../src/dados/poderes.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { CAMINHOS } from '../src/dados/caminhos.js';
import { CHEFES } from '../src/dados/chefes.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { LUME, REGRA, RUPTURAS } from '../src/dados/rupturas.js';
import { DICAS } from '../src/dados/dicas.js';
import { nomeDaRuptura, rupturaHerdada, textoDaRuptura, valorDaRuptura } from '../src/sistemas/relatorio.js';
import { descreverCarta } from '../src/sistemas/cartas.js';

// O mínimo do Phaser para montar as telas de verdade, sem desenhar nada.
globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };

globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Treino } = await import('../src/cenas/Treino.js');
const { Pausa } = await import('../src/cenas/Pausa.js');
const { Grimorio, LEGENDA_DA_RUPTURA } = await import('../src/cenas/Grimorio.js');
const { Cartas } = await import('../src/cenas/Cartas.js');
const { Interface } = await import('../src/cenas/Interface.js');
const { OUTRAS_FONTES } = await import('../src/cenas/Fim.js');
const { BRILHOS_NO_TREINO, LUMES_NO_TREINO, ModoTreino, andarDaSala, girarBrilho, girarLume, girarMagia, montarTreino, quemRompeu } = await import('../src/sistemas/treino.js');

/** Um objeto do Phaser de mentira: toda chamada devolve ele mesmo. Textos lembram o que dizem e onde estão. */
function peca(dados = {}) {
  return new Proxy(dados, { get: (o, k) => (k in o ? o[k] : k === 'then' ? undefined : (...a) => { if (k === 'setText') { o.text = a[0]; o.width = larguraDe(String(a[0])); } return peca.atual(o); }) });
}
peca.atual = (o) => o.eu;
const nova = (dados) => { const o = { width: 0, height: 13, ...dados }; o.eu = peca(o); return o.eu; };

/** A tela, com um "add" que só anota os textos. */
function tela(Cena, campos) {
  const cena = Object.create(Cena.prototype);
  cena.escritos = [];
  cena.g = nova();
  cena.add = new Proxy({}, { get: (_, tipo) => (...a) => { const o = nova({ x: a[0], y: a[1] }); if (tipo === 'bitmapText') cena.escritos.push(o); return o; } });
  return Object.assign(cena, campos);
}

const daSala = (muda = {}) => {
  const estado = Object.assign(criarEstado(), { andar: 6, nivel: 60, poderes: { fogo: 5, glaciar: 3 }, fusoesFeitas: ['glaciar'], rupturas: { fogo: { id: 'estouro', nivel: 2 } }, lumes: 2, brilhos: 20 }, muda);
  const treino = { ajustes: { ritmo: 1 }, quantos: 10, elite: false, comeco: 1, foto: () => ({}) };
  return { estado, treino, idEspecial: 'cargaChamas', mundo: { andar: ANDARES[5], chefes: [] } };
};

test('as abas da sala de testes cabem no painel, sem um item cobrir outro', () => {
  for (const [aba, andar, cenaDaVez] of [['heroi'], ['magias'], ['build'], ['torre'], ['inimigos'], ...GELEIRAS_ALTAS.flatMap((a) => [['torre', a, null], ['inimigos', a, 'Fileira de escudos'], ['inimigos', a, 'Escudeiro']])]) {
    const jogo = daSala();
    if (andar) { jogo.mundo.andar = andar; jogo.treino.cenaDaVez = cenaDaVez; }
    const cena = tela(Treino, { jogo, treino: jogo.treino, itens: [] });
    cena[aba]();
    assert.ok(cena.itens.length > 10, aba);
    cena.itens.forEach((q, i) => {
      const nome = `${aba}: ${q.titulo ?? q.nome}`;
      assert.ok(q.x >= 16 && q.x + q.l <= 624 && q.y >= 43 && q.y + q.a <= 303, `${nome} sai do painel`);
      if (q.nome && !q.dentro) assert.ok(larguraDe(q.nome) <= q.l - 6, `${nome} não cabe no botão`);
      for (const o of cena.itens.slice(i + 1)) assert.ok(q.x + q.l <= o.x || o.x + o.l <= q.x || q.y + q.a <= o.y || o.y + o.a <= q.y, `${nome} encosta em ${o.titulo ?? o.nome}`);
      // O pé da tela tem lugar para o nome e duas linhas.
      assert.ok(quebrar(q.titulo ?? q.nome, 600).length === 1 && quebrar(q.sobre ?? '', 600).length <= 2, `${nome}: explicação longa demais`);
    });
  }
});

test('a sala mostra todos os andares, eventos, chefes, inimigos e Rupturas', () => {
  const jogo = daSala();
  const nomes = (aba) => { const cena = tela(Treino, { jogo, treino: jogo.treino, itens: [] }); cena[aba](); return cena.itens.map((q) => q.titulo ?? q.nome); };
  const torre = nomes('torre');
  ANDARES.forEach((a, i) => assert.ok(torre.includes(`${i + 1}. ${a.nome}`), a.nome));
  for (const d of [...Object.values(EVENTOS), ...Object.values(CHEFES)]) assert.ok(torre.includes(d.nome), d.nome);
  const bichos = nomes('inimigos');
  for (const d of Object.values(INIMIGOS)) assert.ok(bichos.includes(d.nome), d.nome);
  assert.ok(bichos.includes('Cena do andar') && Object.keys(INIMIGOS).length <= 30 && Object.keys(CHEFES).length === ANDARES.length);
  const build = nomes('build');
  for (const d of Object.values(RUPTURAS)) assert.ok(build.some((n) => n.startsWith(`${d.nome}: `)), d.nome);
  assert.ok(build.includes(`Estouro: em Dança das Brasas, nível 2 de ${REGRA.maximo}`) && build.includes('Lume: 2') && build.includes('Brilho: 20'));
});

test('a sala volta como estava, com Rupturas, Lume, Brilho e o começo direto', () => {
  const estado = Object.assign(criarEstado(), { andar: 6, comeco: 5, nivel: 40, poderes: { fogo: 5, raio: 5 }, rupturas: { fogo: { id: 'sede', nivel: 3 } }, lumes: 3, brilhos: 30 });
  const sala = Object.assign(Object.create(ModoTreino.prototype), { cena: { estado, idEspecial: 'pausa' }, ajustes: {}, veste: {} });
  const foto = sala.foto();
  estado.rupturas.fogo.nivel = 1; // a foto não muda junto com a luta
  const volta = criarEstado();
  montarTreino(volta, foto);
  assert.deepEqual([foto.andar, volta.comeco, volta.rupturas, volta.lumes, volta.brilhos], [6, 5, { fogo: { id: 'sede', nivel: 3 } }, 3, 30]);
  // Uma Ruptura sem a magia dela não volta, e uma foto antiga não tem nada disto.
  const outra = criarEstado();
  montarTreino(outra, { poderes: { gelo: 5 }, rupturas: { fogo: { id: 'sede', nivel: 3 } } });
  assert.deepEqual([outra.rupturas, outra.lumes, outra.brilhos, outra.comeco], [{}, 0, 0, 1]);
});

test('o começo direto não vale antes do andar 5, e a subida longa volta ao andar igual', () => {
  assert.deepEqual([1, ANDARES.length, ANDARES.length + 1].map(andarDaSala), [1, ANDARES.length, 1]);
  const comecoEm = (andar, comeco) => Object.assign(Object.create(ModoTreino.prototype), { cena: { estado: { andar, comeco } } }).comeco;
  assert.deepEqual([comecoEm(6, 5), comecoEm(5, 5), comecoEm(3, 5), comecoEm(6, undefined)], [5, 5, 1, 1]);
});

test('Lume e Brilho sobem a cada clique e voltam a nenhum', () => {
  const e = criarEstado();
  for (let n = 1; n <= LUMES_NO_TREINO; n++) assert.equal(girarLume(e), n);
  assert.equal(girarLume(e), 0);
  const { passo, maximo } = BRILHOS_NO_TREINO;
  for (let n = passo; n <= maximo; n += passo) assert.equal(girarBrilho(e), n);
  assert.equal(girarBrilho(e), 0);
  e.brilhos = 14; // vindo de uma luta
  assert.equal(girarBrilho(e), 20);
});

test('tirar a magia da sala leva a Ruptura junto', () => {
  const e = Object.assign(criarEstado(), { poderes: { fogo: 5 }, rupturas: { fogo: { id: 'mare', nivel: 2 } } });
  assert.equal(quemRompeu(e, 'mare'), 'fogo');
  assert.equal(girarMagia(e, 'fogo'), 0);
  assert.equal(quemRompeu(e, 'mare'), null);
});

test('toda fonte de dano nova tem nome, cor e ícone na tela de fim', () => {
  for (const id of ['disparada', 'degelo', 'lago', 'feras', 'gigantes', 'sopro']) {
    const f = OUTRAS_FONTES[id];
    assert.ok(f && f.nome && f.icone === `icone_${id}` && Number.isInteger(f.cor), id);
    assert.ok(larguraDe(f.nome) + larguraDe('123.456.789   45%') < 184, `${f.nome} encosta no número`);
  }
});

test('as frases da Ruptura trazem o nível e o número certos', () => {
  assert.equal(nomeDaRuptura({ id: 'estouro', nivel: 2 }), 'Estouro, nível 2');
  assert.equal(valorDaRuptura({ id: 'estouro', nivel: 2 }), 'Explosão: 14% da vida de quem caiu');
  assert.match(textoDaRuptura({ id: 'arremate', nivel: 3 }), /50%/);
  assert.deepEqual([nomeDaRuptura(null), valorDaRuptura(null), textoDaRuptura({ id: 'naoExiste', nivel: 1 })], ['', '', '']);
  const e = Object.assign(criarEstado(), { rupturas: { tornado: { id: 'galope', nivel: 2 } }, creditoDeRuptura: { glaciar: 2, pira: 1 } });
  assert.equal(rupturaHerdada(e, 'tornado').frase, 'Herda a Ruptura Galope, nível 2');
  assert.equal(rupturaHerdada(e, 'glaciar').frase, 'A primeira Ruptura dela já vem no nível 2');
  assert.equal(rupturaHerdada(e, 'pira'), null);
  assert.equal(rupturaHerdada({ rupturas: undefined }, 'pira'), null, 'subidas antigas não têm isto');
});

test('os textos das Rupturas cabem na carta, na coluna ao lado e no Grimório', () => {
  for (const [id, d] of Object.entries(RUPTURAS)) {
    d.valores.forEach((v, i) => {
      for (const magia of [...Object.keys(PODERES), ...Object.keys(FUSOES)]) {
        const { selo } = descreverCarta({ tipo: 'ruptura', id, magia, nivel: i + 1 });
        assert.ok(larguraDe(selo) <= 202, selo);
      }
      assert.ok(quebrar(d.texto(v), 202).length <= 2, d.nome);
      assert.ok(larguraDe(d.mostra(v)) + larguraDe('Nível 3') <= 82, `${d.nome}: a coluna dos níveis`);
    });
    assert.ok(larguraDe(d.rotulo) <= 90, d.rotulo);
    assert.ok(larguraDe(d.nome) <= 47, `${d.nome} na ficha do Grimório`);
    assert.ok(LEGENDA_DA_RUPTURA[id] && larguraDe(LEGENDA_DA_RUPTURA[id]) <= 268, id);
  }
  // A coluna da esquerda: nome da magia e a frase do pé.
  for (const d of [...Object.values(PODERES), ...Object.values(FUSOES)]) assert.ok(larguraDe(d.nome) <= 124, d.nome);
});

test('a explicação da pausa cabe no pé da tela, por mais que a magia tenha', () => {
  const casos = [];
  for (const [magia, dois] of Object.entries(CAMINHOS)) for (const id of [null, ...Object.keys(dois)]) casos.push([magia, id ? { [magia]: id } : {}]);
  for (const id of Object.keys(FUSOES)) { const [a, b] = FUSOES[id].par; casos.push([id, { [a]: Object.keys(CAMINHOS[a])[0], [b]: Object.keys(CAMINHOS[b])[1] }]); }
  for (const [magia, caminhos] of casos) for (const ruptura of Object.keys(RUPTURAS)) {
    const estado = Object.assign(criarEstado(), { nivel: 60, poderes: { [magia]: FUSOES[magia] ? 3 : 5 }, caminhos, rupturas: { [magia]: { id: ruptura, nivel: 3 } } });
    const cena = tela(Pausa, { jogo: { estado }, itens: [] });
    cena.poderes();
    const { nome, sobre } = cena.itens[0]; // as magias vêm antes do golpe
    assert.match(nome, /Rompeu com .+, nível 3$/);
    assert.ok(larguraDe(nome) <= 600, nome);
    assert.ok(quebrar(sobre, 598).length <= 3, `${nome}: ${sobre}`);
  }
});

test('com Lume e Brilho, os atributos da pausa continuam dentro do painel', () => {
  for (const [lumes, brilhos] of [[0, 0], [2, 0], [0, 7], [12, 345]]) {
    const cena = tela(Pausa, { jogo: { estado: Object.assign(criarEstado(), { lumes, brilhos }) }, itens: [] });
    cena.atributos();
    const fim = Math.max(...cena.escritos.map((t) => t.y));
    assert.ok(fim + 13 <= 246, `${lumes} e ${brilhos}: ${fim}`);
    assert.deepEqual(cena.itens.map((q) => q.nome), [...(lumes ? [`Lume: ${lumes}`] : []), ...(brilhos ? [`Brilho: ${brilhos}`] : [])]);
    for (const q of cena.itens) assert.ok(quebrar(q.sobre, 598).length <= 3);
  }
});

test('o Grimório mostra as oito Rupturas dentro da página e conta as desta subida', () => {
  const estado = Object.assign(criarEstado(), { poderes: { fogo: 5 }, rupturas: { fogo: { id: 'trinca', nivel: 2 } } });
  const salvo = { fusoes: {}, caminhos: {}, tecnicas: {}, especiais: {}, colecao: { pecas: [] }, vila: { moradores: {} } };
  for (const e of [estado, null]) {
    const cena = tela(Grimorio, { aba: 2, salvo, usos: {}, estado: e });
    const { itens } = cena.colecao();
    const fichas = itens.filter((q) => q.valores);
    assert.equal(fichas.length, Object.keys(RUPTURAS).length);
    for (const q of itens) assert.ok(q.x >= 16 && q.x + q.l <= 312 && q.y + q.a <= 342, q.nome);
    assert.ok(cena.escritos.some((t) => t.text === `Rupturas: ${e ? 1 : 0} de 8 ativas`));
    assert.equal(fichas.find((q) => q.id === 'trinca').onde, e ? 'Nesta subida: Dança das Brasas' : null);
    for (const q of fichas) assert.ok(quebrar(q.falta, 268).length <= 2 && q.valores.length === REGRA.maximoNoAlto);
    // Os níveis, lado a lado, param antes da borda da página, e nenhum valor sai da sua casa.
    cena.escritos.length = 0;
    cena.partes = [];
    Object.assign(cena, { titulo: nova(), pagina: () => nova() });
    for (const q of fichas) cena.paginaDaRuptura(q);
    for (const t of cena.escritos.filter((t) => /^Nível \d$/.test(t.text))) assert.ok(t.x - larguraDe(t.text) / 2 >= 344 && t.x + larguraDe(t.text) / 2 <= 616, t.text);
    for (const q of fichas) for (const v of q.valores) assert.ok(larguraDe(v) <= 61, `${q.nome}: ${v}`);
  }
});

test('os avisos novos cabem na faixa do meio, até no tamanho Grande', () => {
  const GRANDE = 480;
  assert.ok(larguraDe(LUME.faixa.texto) <= GRANDE - 28, 'a faixa do Lume');
  for (const id of ['gelo', 'disparada', 'peixe', 'ondina', 'patada', 'mergulho', 'romper']) assert.ok(DICAS[id] && quebrar(DICAS[id], GRANDE - 48).length <= 2, id);
  // Abates, Lume e Brilho dividem a linha de cima e param antes do relógio.
  assert.ok(23 + larguraDe('123.456 abates') + 14 + 7 + larguraDe('12') + 11 + 7 + larguraDe('123') < GRANDE / 2 - 34);
});

test('um aviso curto passa na frente das dicas, e o contraste na frente dele', () => {
  const dizer = (contraste, recado, dica) => Interface.prototype.dicaDaVez.call({ jogo: { scene: { isActive: () => true }, contraste: { recado: contraste }, recado, dicas: { texto: dica } } }, null);
  assert.equal(dizer('', null, 'dica'), 'dica');
  assert.equal(dizer('', { texto: 'Estouro, nível 3', falta: 1 }, 'dica'), 'Estouro, nível 3');
  assert.equal(dizer('Contraste', { texto: 'Estouro', falta: 1 }, 'dica'), 'Contraste');
});

test('fechar as cartas resolve os níveis sem escolha antes de guardar', () => {
  const feito = [];
  const jogo = { temEscolha: false, resolverNiveis: () => feito.push('resolver'), guardar: () => feito.push('guardar') };
  Cartas.prototype.seguir.call({ jogo, scene: { stop: () => feito.push('fechar'), resume() {} } });
  assert.deepEqual(feito, ['resolver', 'guardar', 'fechar']);
});

test('a nota das Rupturas ensina uma vez na vida, conta a história uma vez por subida e depois lembra a regra', () => {
  const vistas = {};
  const estado = criarEstado();
  const cena = Object.assign(Object.create(Cartas.prototype), { cartas: [{ tipo: 'ruptura', id: 'mare', magia: 'fogo', nivel: 1 }], jogo: { estado, dicas: { vistas, umaVez: (id) => (vistas[id] ? '' : ((vistas[id] = 1), DICAS[id])) } } });
  const nota = () => cena.conselho() || cena.avisoDaRuptura();
  assert.equal(nota(), DICAS.romper);
  assert.equal(nota(), 'O frio das Geleiras racha o que já está cheio');
  estado.rupturas.fogo = { id: 'mare', nivel: 1 };
  assert.equal(nota(), 'Cada Ruptura só acontece uma vez por subida');
});
