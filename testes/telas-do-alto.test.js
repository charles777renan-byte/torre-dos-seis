// O que a revisão dos andares 7 e 8 pediu às telas: a cena de Setsu, a subida paga uma vez, as dicas da luta, a escadaria e o Brilho com escolha.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ESCADARIA } from '../src/dados/andares/index.js';
import { DURACAO_DA_DICA, LIDA } from '../src/dados/dicas.js';
import { SOPRO } from '../src/dados/inimigosDoNinho.js';
import { AMULETOS, RESERVAS } from '../src/dados/amuletos.js';
import { CAMINHOS } from '../src/dados/caminhos.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { PODERES } from '../src/dados/poderes.js';
import { BRILHO, REGRA } from '../src/dados/rupturas.js';
import { calcularAtributos } from '../src/sistemas/atributos.js';
import { aplicarCarta, resolverNiveis, sortearCartas } from '../src/sistemas/cartas.js';
import { Dicas } from '../src/sistemas/dicas.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { Mundo } from '../src/sistemas/mundo.js';
import { carregar, cenaPorVer, conferirConquistas, registrarDica, registrarPartida } from '../src/sistemas/salvamento.js';
import { larguraDe } from '../src/arte/fonte.js';

globalThis.Phaser ??= { Scene: class {}, TintModes: { MULTIPLY: 0, FILL: 1 }, BlendModes: {}, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { Jogo } = await import('../src/cenas/Jogo.js');
const { Cartas } = await import('../src/cenas/Cartas.js');
const { Fim } = await import('../src/cenas/Fim.js');
const { Mapa } = await import('../src/cenas/Mapa.js');

const caixa = (p = null) => { let papel = p && JSON.stringify(p); return { getItem: () => papel, setItem: (_, v) => { papel = v; } }; };
const nada = new Proxy(() => nada, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : nada) });

test('quem encerrou a subida na escadaria do 8 vê a cena de Setsu na próxima vez, e uma vez só', () => {
  assert.equal(cenaPorVer(caixa()), null);
  assert.equal(cenaPorVer(caixa({ versao: 1, blocos: { ruinas: 1300 }, dicas: {} })), null);
  for (const geleiras of [1303, 0]) {
    const g = caixa({ versao: 1, blocos: { geleiras }, dicas: {} });
    assert.equal(cenaPorVer(g), 'Acolhida', 'vencido sem tempo também conta');
    registrarDica('resgate_setsu', g);
    assert.equal(cenaPorVer(g), null);
  }
  assert.equal(cenaPorVer(caixa({ versao: 1, blocos: { geleiras: 1303 }, dicas: { bloco_setsu: 1 } })), 'Acolhida', 'quem só a viu dormindo vê a cena nova');
  const nagi = caixa({ versao: 1, blocos: { geleiras: 1303 }, herois: { nagi: 1 }, dicas: {} });
  assert.equal(cenaPorVer(nagi), 'Resgate', 'Nagi vem antes');
  registrarDica('resgate_nagi', nagi);
  assert.equal(cenaPorVer(nagi), 'Acolhida');
});

test('o segundo toque, antes de a tela fechar, não entrega a peça outra vez', () => {
  const jogo = { estado: criarEstado(), achadas: [], premios: [], pecasPendentes: 1, teste: true, oferta: [], guardar() {}, get temEscolha() { return this.pecasPendentes > 0; } };
  const tela = Object.assign(Object.create(Cartas.prototype), { jogo, peca: true, pronto: 0, cartas: [{ peca: { modelo: 'juramento' } }], scene: { stop() {}, resume() {} } });
  tela.escolher(0); tela.escolher(0);
  assert.deepEqual([jogo.pecasPendentes, jogo.achadas.length], [0, 1]);
  // Uma subida que já foi guardada com o número negativo volta curada.
  const volta = Object.assign(Object.create(Jogo.prototype), { especial: {}, dons: {}, reliquias: {} });
  volta.retomar({ niveisPendentes: 2, reliquiasPendentes: -1, pecasPendentes: -1, energiaExtra: 0, premios: [], achadas: [], oferta: null });
  assert.deepEqual([volta.niveisPendentes, volta.reliquiasPendentes, volta.pecasPendentes, volta.pactosPendentes], [2, 0, 0, 0]);
});

const subida = (mudar) => Object.assign(criarEstado(), { id: 77, tempo: 600, abates: 3000, chefes: 2, nivel: 30, andar: 3, tracos: { analise: {} } }, mudar);

test('duas abas não pagam a mesma subida duas vezes, e o que veio depois não se perde', () => {
  const uma = caixa(); const duas = caixa();
  const fim = () => { const e = subida({ tempo: 1400, abates: 9000, chefes: 4, vencidos: 4, andar: 4, reliquias: { cinza: {} } }); e.conta.comGolpe = 500; return e; };
  registrarPartida(fim(), 'badalada', uma);
  const antes = subida(); antes.conta.comGolpe = 100;
  const meio = registrarPartida(antes, 'badalada', duas); // a outra aba encerrou no meio
  assert.ok(meio.moedas > 0);
  assert.equal(registrarPartida(antes, 'badalada', duas).moedas, 0, 'e de novo, sem nada novo');
  const resto = registrarPartida(fim(), 'badalada', duas);
  const [a, b] = [carregar(uma), carregar(duas)];
  assert.equal(meio.moedas + resto.moedas, a.colecao.moedas);
  for (const k of ['vida', 'recordes', 'tracos', 'reliquias', 'especiais']) assert.deepEqual(b[k], a[k], k);
  assert.equal(b.colecao.moedas, a.colecao.moedas);
  assert.equal(b.vida.subidas, 1);
  // Outra subida, ou uma antiga, sem número, paga como sempre.
  assert.ok(registrarPartida(subida({ id: 78 }), 'badalada', duas).moedas > 0);
  for (let i = 0; i < 2; i++) assert.ok(registrarPartida(subida({ id: undefined }), 'badalada', duas).moedas > 0);
  assert.equal(carregar(duas).vida.subidas, 4);
});

test('a subida que segue depois de paga não chega às conquistas de soma antes da hora', () => {
  const g = caixa({ versao: 1, vida: { abates: 20000 } });
  registrarPartida(subida({ abates: 16000 }), 'badalada', g);
  assert.ok(!conferirConquistas(subida({ abates: 16001 }), false, g).includes('soma50'), 'são 36 mil, e não 52 mil');
  assert.equal(carregar(g).vida.abates, 36000, 'medir não mexe na soma');
});

test('o progresso lembra só as últimas subidas pagas, e lixo não entra', () => {
  const g = caixa({ versao: 1, pagas: [{ id: 'x' }, null, { id: 5, moedas: -1 }, 7] });
  assert.deepEqual(carregar(g).pagas, []);
  for (let id = 1; id <= 12; id++) registrarPartida(subida({ id }), 'badalada', g);
  assert.deepEqual(carregar(g).pagas.map((q) => q.id), [5, 6, 7, 8, 9, 10, 11, 12]);
});

test('a dica do golpe no ar passa na frente, e a que foi cortada volta', () => {
  const d = new Dicas(caixa({ versao: 1 }));
  d.mostrar('leque');
  d.mostrar('olho');
  assert.ok(d.temPressa);
  d.avancar(0.1);
  assert.deepEqual([d.atual, d.temPressa], ['olho', false]);
  d.avancar(DURACAO_DA_DICA);
  assert.equal(d.atual, 'leque', 'com o tempo inteiro');
  d.avancar(1);
  d.mostrar('abrigo');
  d.avancar(0.1);
  assert.equal(d.atual, 'abrigo');
  d.avancar(DURACAO_DA_DICA);
  assert.equal(d.atual, 'leque', 'só um segundo à vista não bastou');
  const lida = new Dicas(caixa({ versao: 1 }));
  lida.mostrar('leque'); lida.avancar(0.1); lida.avancar(LIDA + 0.5); lida.mostrar('olho'); lida.avancar(0.1); lida.avancar(DURACAO_DA_DICA);
  assert.equal(lida.atual, null, 'a que já foi lida não repete');
});

test('do andar 7 em diante o relógio da dica só anda com ela à vista', () => {
  const cena = (andar) => {
    const c = Object.assign(Object.create(Jogo.prototype), {
      estado: Object.assign(criarEstado(), { andar }), dicas: new Dicas(caixa({ versao: 1 })), energia: { ativos: [] }, contraste: { recado: '' }, recado: null, atributos: { vidaMax: 100 }, especial: { usos: 0 },
      mundo: { mensagem: { falta: 4 }, faixa() { return this.mensagem; }, encurtarFaixa: Mundo.prototype.encurtarFaixa },
    });
    c.dicas.mostrar('leque');
    return c;
  };
  const alto = cena(8);
  for (let i = 0; i < 40; i++) alto.aconselhar(0.1);
  assert.equal(alto.dicas.atual, null, 'com a faixa no ar, ela espera');
  assert.equal(alto.mundo.mensagem.falta, 4);
  alto.dicas.mostrar('olho');
  alto.aconselhar(0.1);
  assert.equal(alto.mundo.mensagem.falta, 0.5, 'a urgente apressa a faixa');
  alto.mundo.mensagem = null;
  alto.aconselhar(0.1);
  assert.equal(alto.dicas.atual, 'olho');
  const baixo = cena(6);
  baixo.aconselhar(0.1);
  assert.equal(baixo.dicas.atual, 'leque', 'nos andares de baixo nada muda');
});

/** O Mundo na hora em que o guardião cai em (x, y), com o herói em (0, 0). */
function queda(andar, x, y) {
  const abriu = [];
  const cena = { estado: { andar }, jogador: { x: 0, y: 0 }, nascimentos: [], perigos: { lista: [] }, escadaria: { escolha: 'bau', abrir: (...p) => abriu.push(p) } };
  for (const k of ['horda', 'ossadas', 'projeteis', 'energia']) cena[k] = nada;
  const mundo = Object.assign(Object.create(Mundo.prototype), { cena, andar: { numero: andar }, calendario: {}, desfaz: null, caiu: { x, y } });
  mundo.vencerAndar();
  return { mundo, cena, abriu };
}

test('no 7 e no 8 a escadaria espera o corpo se desfazer; de 1 a 6, abre na hora e no mesmo lugar', () => {
  for (const andar of [1, 6]) assert.deepEqual(queda(andar, 60, -6).abriu, [[60, -6]]);
  const { mundo, cena, abriu } = queda(7, 60, -6);
  assert.deepEqual([abriu, mundo.vencido, cena.escadaria.escolha], [[], true, null], 'o prêmio do andar de baixo não passa para este');
  assert.equal(mundo.desfaz.falta, ESCADARIA.corpo);
  mundo.abrirEscadaria();
  assert.deepEqual([abriu.length, mundo.desfaz], [1, null]);
});

test('nenhum prêmio nasce em cima de você, venha de onde vier o corpo', () => {
  for (let k = 0; k < 360; k += 3) for (const d of [0, 14, 44, 60, 80, 110, 200]) {
    const { mundo, abriu } = queda(8, Math.cos((k * Math.PI) / 180) * d, Math.sin((k * Math.PI) / 180) * d);
    mundo.abrirEscadaria();
    // A mesma conta de Escadaria.abrir.
    const [x, y] = abriu[0];
    const longe = Math.max(80, Math.min(130, Math.hypot(x, y)));
    const [ex, ey] = [(x / Math.hypot(x, y)) * longe, (y / Math.hypot(x, y)) * longe * 0.8];
    for (const lado of [-1, 1]) assert.ok(Math.hypot(ex + lado * ESCADARIA.afasta, ey + 12) > ESCADARIA.raio + 5, `${k} graus, a ${d} px`);
  }
});

/** Quem chegou ao alto com tudo no máximo: não há mais carta nenhuma. */
function pleno(andar) {
  const e = Object.assign(criarEstado(), { andar, nivel: 80, poderes: { fogo: 5 }, amuletos: Object.fromEntries(Object.keys(AMULETOS).map((id) => [id, 5])), rupturas: { fogo: { id: 'estouro', nivel: 4 } }, vida: 40 });
  e.caminhos.fogo = Object.keys(CAMINHOS.fogo)[0];
  e.banidas = [...Object.keys(PODERES).filter((m) => m !== 'fogo').map((m) => `poder:${m}`), ...Object.keys(FUSOES).map((f) => `fusao:${f}`)];
  return e;
}

test('do andar 7 em diante, o primeiro Brilho do andar e depois um em cada três vêm com uma escolha', () => {
  const baixo = pleno(6);
  assert.deepEqual(resolverNiveis(baixo, 7), { pendentes: 0, aplicadas: [], brilhos: 7 }, 'antes disso, nenhum');
  const e = pleno(REGRA.alto);
  e.brilhos = 9; // o que veio de antes não adia a primeira escolha do andar
  assert.deepEqual(resolverNiveis(e, 5), { pendentes: 5, aplicadas: [], brilhos: 0 });
  const mao = sortearCartas(e);
  assert.deepEqual(mao.map((c) => c.id).sort(), Object.keys(RESERVAS).sort(), 'três prêmios diferentes');
  const { vidaMax } = calcularAtributos(e);
  aplicarCarta(e, mao.find((c) => c.id === 'folego'));
  assert.equal(e.brilhos, 10, 'o Brilho do nível vem junto');
  assert.ok(calcularAtributos(e).vidaMax >= vidaMax + RESERVAS.folego.vidaMax + BRILHO.vidaMax);
  assert.deepEqual(resolverNiveis(e, 2), { pendentes: 0, aplicadas: [], brilhos: 2 });
  assert.equal(resolverNiveis(e, 1).pendentes, 1, 'e o terceiro depois dele abre outra vez');
  e.andar++;
  assert.equal(resolverNiveis(e, 1).pendentes, 1, 'andar novo, escolha nova');
  aplicarCarta(e, sortearCartas(e)[0]);
  assert.deepEqual(resolverNiveis(e, 2), { pendentes: 0, aplicadas: [], brilhos: 2 });
});

test('na mão dos prêmios do Brilho não se gasta troca, e banir a última carta abre os três', () => {
  const e = pleno(REGRA.alto);
  e.sorteios = 2;
  const tela = Object.assign(Object.create(Cartas.prototype), { jogo: { estado: e }, pronto: 0, cartas: sortearCartas(e), distribuir() { this.dada = true; }, seguir() { this.seguiu = true; }, clarao() {} });
  assert.ok(tela.soPremios);
  tela.novoSorteio();
  assert.deepEqual([e.sorteios, tela.dada], [2, undefined]);
  delete e.amuletos.anel;
  tela.cartas = [{ tipo: 'amuleto', id: 'anel', nivel: 1 }];
  tela.foco = 0;
  e.banimentos = 1;
  tela.banirFoco();
  assert.ok(tela.seguiu);
  assert.deepEqual(resolverNiveis(e, 1), { pendentes: 1, aplicadas: [], brilhos: 0 });
  assert.equal(sortearCartas(e).length, 3);
  e.andar = 6;
  assert.equal(tela.soPremios, false, 'de 1 a 6 nada muda');
});

test('o resumo diz quantas coisas não couberam, e a última linha de moedas não encosta nas peças', () => {
  const tela = (quantas, pactos) => {
    const ditos = []; let imagens = 0;
    const objeto = (y) => { const o = new Proxy(() => o, { get: (_, k) => (k === 'setText' ? (s) => { ditos.push([y, String(s)]); return o; } : k === 'width' ? 20 : k === 'x' ? 0 : o) }); return o; };
    const some = objeto(0);
    const cena = Object.assign(Object.create(Fim.prototype), {
      g: some, scene: { get: () => ({ treino: null }) },
      add: new Proxy({}, { get: (_, tipo) => (...a) => { if (tipo === 'image' && a[1] > 200) imagens++; return objeto(a[1]); } }),
    });
    const e = Object.assign(criarEstado(), { fusoesFeitas: Array.from({ length: quantas }, () => Object.keys(FUSOES)[0]) });
    cena.ganhos(e, [], { tempo: 1, bloco: 1, guardioes: 1, novidades: 1, bolso: 0, pactos, total: 4 }, 9);
    return { imagens, linhas: ditos.filter(([y]) => y >= 100 && y < 140).map(([y]) => y), mais: ditos.map(([, t]) => t).filter((t) => /^\+\d+$/.test(t) && t !== '+4') };
  };
  assert.deepEqual([tela(21, 0).imagens, tela(21, 0).mais], [21, []]);
  assert.deepEqual([tela(26, 0).imagens, tela(26, 0).mais], [20, ['+6']]);
  assert.equal(Math.max(...tela(3, 1).linhas), 129);
  assert.equal(Math.min(...tela(3, 0).linhas), 110);
});

test('vencer sem tempo marcado não aparece no Mapa como nenhuma subida completa', () => {
  const frase = (blocos) => { const ditos = []; const m = Object.assign(Object.create(Mapa.prototype), { g: nada, partes: [], salvo: { herois: {}, blocos }, escrever: (_x, _y, t) => ditos.push(t) }); m.bloco('geleiras', 8); return ditos.at(-1); };
  assert.equal(frase({}), 'Nenhuma subida completa');
  assert.equal(frase({ geleiras: 0 }), 'Vencidas, sem tempo marcado');
  assert.match(frase({ geleiras: 1303 }), /^Melhor subida: /);
  assert.ok(larguraDe(frase({ geleiras: 0 })) <= 150);
});

test('a onda da fusão não para no broquel, e o congelado pelo sopro quase não fere o guardião', () => {
  const feridos = [];
  const c = Object.assign(Object.create(Jogo.prototype), {
    jogador: { x: 0, y: 0 }, scene: { resume() {} }, efeitos: { ondaDeMagia() {}, anim() {} }, atuais: { area: 1 }, estilhacos: [],
    sincronizarPoderes() {}, resolverNiveis() {}, danificar(e, dano) { feridos.push([e.nome, dano, e.broquel]); },
  });
  Object.defineProperties(c, { seis: { value: false }, temEscolha: { value: false } });
  const alvo = (nome, mais) => ({ nome, tipo: {}, vida: 300, vidaMax: 300, broquel: 40, ...mais });
  c.horda = { noCirculo: (_x, _y, _r, f) => [alvo('comum'), alvo('elite', { elite: true })].forEach(f) };
  c.concluirFusao('glaciar');
  assert.deepEqual(feridos, [['comum', 300, 0], ['elite', 80, 40]]);

  feridos.length = 0;
  c.horda = { noCirculo: (_x, _y, _r, f) => [alvo('comum'), alvo('chefe', { tipo: { chefe: true }, vidaMax: 1e6 })].forEach(f) };
  for (const [fonte, dano] of [['sopro', 9e5], ['gelo', 9e5], ['sopro', 10]]) c.estilhacos.push({ x: 0, y: 0, dano, fonte });
  c.avancarEstilhacos();
  assert.deepEqual(feridos.map(([nome, dano]) => [nome, dano]), [['comum', 9e5], ['chefe', 1e6 * SOPRO.noChefe], ['comum', 9e5], ['chefe', 9e5], ['comum', 10], ['chefe', 10]]);
});
