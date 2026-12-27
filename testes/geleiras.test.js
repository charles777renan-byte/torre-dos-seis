import test from 'node:test';
import assert from 'node:assert/strict';
import { ANDARES, BLOCOS } from '../src/dados/andares/index.js';
import { FORTE } from '../src/dados/andares/forte.js';
import { NINHO } from '../src/dados/andares/ninho.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { CHEFES } from '../src/dados/chefes.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { RITMO } from '../src/dados/ritmo.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { andarDe, posicaoDe, minutoDaTorre, furiaDaTorre, vidaDoGuardiao, corpoDoAndar, vidaDaHorda, curvaDaHorda } from '../src/sistemas/torre.js';
import { multiplicadorDano, multiplicadorVida } from '../src/sistemas/surgimento.js';
import { Calendario } from '../src/sistemas/calendario.js';
import { pontosDaFormacao } from '../src/sistemas/formacoes.js';
import { Mundo } from '../src/sistemas/mundo.js';
import { andarDeInicio, blocoAberto, blocoMaisAlto } from '../src/sistemas/mapa.js';
import { carregar, escolherComeco, quemCompra, registrarAndar } from '../src/sistemas/salvamento.js';
import { fotografar, guardarSubida, lerSubida, voltarEstado } from '../src/sistemas/subida.js';
import { contaPerdida, venceu } from '../src/sistemas/conta.js';
import { moedasDoChefe } from '../src/sistemas/equipamentos.js';

const [gruta, lago] = [andarDe(5), andarDe(6)];
const perto = (a, b, folga = 1e-6) => assert.ok(Math.abs(a - b) <= folga, `${a} não é ${b}`);
const gaveta = (inicio = null) => { const m = new Map(inicio ? [['acorde.progresso', JSON.stringify(inicio)]] : []); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const subindo = (mudar) => Object.assign(criarEstado(), mudar);

test('os dados das Geleiras se encaixam: ids que existem, tempos em ordem e antes do guardião', () => {
  assert.deepEqual([gruta.id, lago.id], ['gruta', 'lago']);
  for (const a of [gruta, lago]) {
    assert.ok(CHEFES[a.chefe] && INIMIGOS[a.massa].placa);
    for (const id of a.eventos) assert.ok(EVENTOS[id], id);
    for (const lista of [a.horda.map(([t]) => t), a.momentos.map((m) => m.em), a.formacoes.map((f) => f.em), a.elites, (a.saltos ?? []).map(([t]) => t)]) {
      assert.deepEqual(lista, [...lista].sort((x, y) => x - y), a.id);
      assert.ok(lista.every((t) => t <= 300));
    }
    for (const m of a.momentos) if (m.id) assert.ok(INIMIGOS[m.id], m.id);
  }
});

test('o minuto, a Fúria e a posição contam do andar em que a subida começou', () => {
  const direto = subindo({ comeco: 5, andar: 5, noAndar: 60 });
  assert.deepEqual([posicaoDe(direto), minutoDaTorre(direto)], [1, 1]);
  assert.equal(minutoDaTorre(subindo({ andar: 5, noAndar: 60 })), 21, 'quem vem das Ruínas continua a conta');
  assert.equal(minutoDaTorre({ andar: 3, noAndar: 0, comeco: 5 }), 0, 'nunca abaixo de zero');
  const semFim = (comeco, minuto) => subindo({ semFim: true, comeco, andar: comeco + Math.floor(minuto / 5), noAndar: (minuto % 5) * 60 });
  for (const [comeco, minuto] of [1, 5].map((c) => [c, (ANDARES.length - c + 1) * 5 + RITMO.furia])) {
    assert.equal(minutoDaTorre(semFim(comeco, minuto)), minuto);
    assert.equal(furiaDaTorre(semFim(comeco, minuto)), 0);
    perto(furiaDaTorre(semFim(comeco, minuto + 1)), 1);
  }
  assert.equal(furiaDaTorre({ ...semFim(1, 60), semFim: false }), 0);
});

test('o dano da horda alivia só depois do minuto 22', () => {
  const antigo = (m) => 1 + 0.03 * m + 0.22 * Math.max(0, m - 10);
  for (let m = 0; m <= 22; m += 0.5) perto(multiplicadorDano(m), antigo(m));
  perto(multiplicadorDano(30), 5.5);
  perto(multiplicadorDano(45), 7.75);
});

test('a vida do guardião: a da ficha nos quatro primeiros andares, a da posição depois', () => {
  const vida = (id, e) => Math.round(CHEFES[id].vida * vidaDoGuardiao(id, e));
  for (const a of ANDARES.slice(0, 4)) assert.equal(vidaDoGuardiao(a.chefe, { andar: ANDARES.indexOf(a) + 1 }), 1);
  assert.deepEqual([vida('urso', { andar: 5 }), vida('serpente', { andar: 6 })], [150313, 205562]);
  // Direto nas Geleiras são os dois primeiros da subida.
  perto(vidaDoGuardiao('urso', { andar: 5, comeco: 5 }), RITMO.vidaDireta);
  perto(vidaDoGuardiao('serpente', { andar: 6, comeco: 5 }), RITMO.vidaDireta);
  assert.deepEqual([vida('urso', { andar: 7 }), vida('urso', { andar: 8 }), vida('urso', { andar: 9 })], [377650, 617175, 637406], 'o sétimo, o oitavo e os seguintes aguentam mais, seja quem for');
  assert.deepEqual([vida('gigante', { andar: 7 }), vida('dragao', { andar: 8 })], [377650, 617175]);
  if (ANDARES.length >= 8) assert.deepEqual([vida('gigante', { andar: 7, comeco: 5 }), vida('dragao', { andar: 8, comeco: 5 })], [108750, 188500]);
  for (const comeco of [1, 5]) {
    let antes = 0;
    for (let n = comeco; n < 16; n++) { const { chefe } = andarDe(n); const v = CHEFES[chefe].vida * vidaDoGuardiao(chefe, { andar: n, comeco }); assert.ok(v > antes, `começo ${comeco}, andar ${n}`); antes = v; }
  }
});

test('do quinto andar da subida em diante a vida média da horda chega a 30', () => {
  const inteira = ({ vida, remonta, divide, broquel }) => vida * (1 + (remonta?.vida ?? 0)) + (divide ? divide.quantos * INIMIGOS[divide.id].vida : 0) + (broquel ? broquel.vida / 2 : 0);
  const media = (a) => { let [n, v] = [0, 0]; for (const [id, { peso }] of Object.entries(a.inimigos)) { const g = peso * (INIMIGOS[id].grupo ?? 1); n += g; v += g * inteira(INIMIGOS[id]); } return v / n; };
  for (const n of [5, 6, 7, 8, 12]) perto(media(andarDe(n)) * corpoDoAndar(andarDe(n)), RITMO.corpo);
  perto(media(FORTE) * corpoDoAndar(FORTE), RITMO.corpo);
  for (let n = 1; n <= 4; n++) assert.equal(vidaDaHorda({ andar: n }, andarDe(n)), 1, 'as Ruínas não mudam');
  for (const n of [5, 6, 7, 8]) assert.equal(vidaDaHorda({ andar: n, comeco: 5 }, andarDe(n)), RITMO.vidaDireta);
  assert.ok(vidaDaHorda({ andar: 9, comeco: 5 }, andarDe(9)) >= RITMO.vidaDireta);
  perto(vidaDaHorda({ andar: 5 }, gruta), corpoDoAndar(gruta));
  // Do nível 1, um golpe ainda derruba quem deixa a pista.
  assert.ok(INIMIGOS.slimeGlacial.vida * multiplicadorVida(0) * RITMO.vidaDireta < 18);
});

test('a curva da horda muda em cada marca e termina normal, para o guardião aliviar sozinho', () => {
  for (const a of [gruta, lago]) for (const [i, [t, x]] of a.horda.entries()) {
    assert.equal(curvaDaHorda(a, t), x);
    if (i) assert.equal(curvaDaHorda(a, t - 0.01), a.horda[i - 1][1]);
  }
  assert.deepEqual([curvaDaHorda(gruta, 400), curvaDaHorda(lago, 400), curvaDaHorda(andarDe(1), 90)], [1, 1, 1]);
  const media = (a) => a.horda.reduce((s, [t, x], i) => s + x * ((a.horda[i + 1]?.[0] ?? 300) - t), 0) / 300;
  for (const a of [gruta, lago]) assert.ok(media(a) > 0.92 && media(a) < 1.15, `a mana do andar não cai: ${media(a)}`);
});

test('o evento do 5 é sempre o Degelo, e o 6 não repete a Nevasca nem o que acabou de passar', () => {
  const vistos = new Set();
  for (let k = 0; k < 300; k++) {
    const c = new Calendario();
    const n = ANDARES.length;
    c.idDe(n * 3);
    for (const volta of [0, n, n * 2]) {
      assert.equal(new Set(c.ordem.slice(volta, volta + 4)).size, 4);
      assert.equal(c.ordem[volta + 4], 'degelo');
      assert.ok(lago.eventos.includes(c.ordem[volta + 5]) && c.ordem[volta + 5] !== c.ordem[volta + 3]);
      vistos.add(c.ordem[volta + 5]);
      if (n < 8) continue;
      assert.ok(FORTE.eventos.includes(c.ordem[volta + 6]) && c.ordem[volta + 6] !== c.ordem[volta + 5], 'o 7 não repete o do 6');
      assert.equal(c.ordem[volta + 7], 'nevasca', 'o 8 é sempre a Nevasca');
    }
  }
  assert.ok(!FORTE.eventos.includes('nevasca') && NINHO.convergencia);
  assert.equal(vistos.size, 3);
  // A ordem guardada vale como está; o que falta é sorteado.
  const c = new Calendario();
  c.ordem = ['lua', 'fendas', 'nevasca', 'tempestade'];
  assert.deepEqual([c.idDe(2), c.idDe(5)], ['fendas', 'degelo']);
  assert.notEqual(c.idDe(6), 'tempestade');
});

test('a parede no sentido dos corredores nasce fora da tela, anda reto e mantém o vão', () => {
  for (const graus of [-20, -9, 0, 9, 20]) for (let k = 0; k < 60; k++) {
    const angulo = (graus * Math.PI) / 180;
    const quantos = 18 + (k % 27);
    const p = pontosDaFormacao('parede', 40, -30, quantos, Math.random, angulo);
    assert.equal(p.length, quantos);
    const [c, s] = [Math.cos(angulo), Math.sin(angulo)];
    for (const q of p) {
      assert.ok(Math.max(Math.abs(q.x - 40) / 320, Math.abs(q.y + 30) / 180) > 1.02, `${graus}: ${q.x - 40}, ${q.y + 30}`);
      perto(Math.abs(q.vx * c + q.vy * s), 1);
      assert.ok((40 - q.x) * q.vx + (-30 - q.y) * q.vy > 0, 'vem na sua direção');
    }
    const fila = p.map((q) => (q.y + 30) * c - (q.x - 40) * s).sort((a, b) => a - b);
    const vao = Math.max(...fila.slice(1).map((y, i) => y - fila[i]));
    assert.ok(vao >= 74, `vão de ${vao}`);
  }
});

test('as Geleiras abrem com o andar 4 vencido, inclusive em progresso antigo', () => {
  const novo = carregar(gaveta());
  assert.deepEqual([blocoAberto(novo, 'ruinas'), blocoAberto(novo, 'geleiras'), blocoAberto(novo, 'forja'), blocoAberto(novo, 'nada')], [true, false, false, false]);
  const venceuAntes = carregar(gaveta({ versao: 1, andares: { espelhos: 0 }, recordes: { andar: 4 } }));
  assert.ok(blocoAberto(venceuAntes, 'geleiras'));
  assert.deepEqual([1, 4, 5, 6, 9, undefined, 'x'].map((n) => andarDeInicio(venceuAntes, n)), [1, 1, 5, 1, 1, 1, 1]);
  assert.equal(andarDeInicio(novo, 5), 1, 'nem pedindo');
  assert.deepEqual([blocoMaisAlto(novo), blocoMaisAlto(venceuAntes), blocoMaisAlto()], [1, 2, 1]);
  assert.deepEqual([quemCompra(novo).bloco, quemCompra(venceuAntes).bloco], [1, 2]);
});

test('a escolha de onde começar fica guardada, e um bloco fechado volta para o andar 1', () => {
  const g = gaveta();
  assert.equal(carregar(g).comeco, 1);
  escolherComeco(5, g);
  assert.equal(carregar(g).comeco, 1);
  registrarAndar('espelhos', 300, 'ruinas', 1300, g);
  escolherComeco(5, g);
  assert.equal(carregar(g).comeco, 5);
  escolherComeco(1, g);
  assert.equal(carregar(g).comeco, 1);
  assert.equal(carregar(gaveta({ versao: 1, comeco: 5, recordes: { andar: 2 } })).comeco, 1);
});

/** Só o que a fotografia lê da cena. */
function foto(mudar, escadaria = false, ordem = ['lua', 'nevasca', 'fendas', 'tempestade', 'nevasca', 'lua', 'fendas', 'tempestade']) {
  const estado = subindo({ tempo: 1500, nivel: 60, vida: 90, poderes: { fogo: 5 }, ...mudar });
  return fotografar({
    estado, idEspecial: 'cargaChamas', pecas: [], niveisPendentes: 0, reliquiasPendentes: 0, pecasPendentes: 0, pactosPendentes: 0, energiaExtra: 0, premios: [], achadas: [], oferta: null,
    chefesVencidos: new Set(), especial: { usos: 0, recarga: 0 }, dons: {}, reliquias: {}, mundo: { calendario: { ordem }, vencido: escadaria, caiu: null }, escadaria: { escolha: null },
  });
}
const NOVOS = ['comeco', 'rupturas', 'creditoDeRuptura', 'lumes', 'brilhos'];
/** Como uma versão de antes das Geleiras teria guardado. */
function antiga(mudar, escadaria) {
  const ponto = foto({ semFim: true, vencidos: mudar.andar - 1, ...mudar }, escadaria);
  for (const k of NOVOS) delete ponto.estado[k];
  const g = gaveta();
  guardarSubida({ ponto, agora: { especial: ponto.especial, estado: ponto.estado } }, g);
  const lida = lerSubida(g).ponto;
  return { ponto: lida, e: voltarEstado(lida) };
}

test('uma subida sem fim de antes vira a subida para as Geleiras no 5 e no 6; num andar que agora existe, vira comum, e acima do último continua sem fim', () => {
  const cinco = antiga({ andar: 5 });
  assert.deepEqual([cinco.e.comeco, cinco.e.semFim, cinco.e.lumes], [1, false, 1]);
  assert.deepEqual(cinco.ponto.ordem, ['lua', 'nevasca', 'fendas', 'tempestade'], 'o evento do 5 é sorteado de novo');
  const seis = antiga({ andar: 6 }, true);
  assert.deepEqual([seis.e.semFim, seis.e.lumes], [false, 3], 'parada na escadaria, o guardião de lá já caiu');
  const nove = antiga({ andar: 9 });
  assert.deepEqual([nove.e.semFim, nove.e.lumes], [false, 5]);
  assert.equal(antiga({ andar: ANDARES.length + 1 }).e.semFim, true);
  assert.equal(antiga({ andar: 3, semFim: false }).e.lumes, 0);
});

test('uma subida de agora volta com o começo dela, e um começo impossível vira 1', () => {
  const volta = (mudar) => { const g = gaveta(); const ponto = foto(mudar, false, ['lua', 'fendas', 'nevasca', 'tempestade', 'degelo', 'lua']); guardarSubida({ ponto, agora: { especial: ponto.especial, estado: ponto.estado } }, g); const lida = lerSubida(g).ponto; return { e: voltarEstado(lida), ordem: lida.ordem }; };
  const direto = volta({ comeco: 5, andar: 6, vencidos: 1 });
  assert.deepEqual([direto.e.comeco, direto.e.semFim, direto.ordem.length], [5, false, 6]);
  assert.equal(volta({ comeco: 1, andar: 8, semFim: true }).e.semFim, true);
  for (const comeco of [3, 0, 'x', null, 9]) assert.equal(volta({ comeco, andar: 6 }).e.comeco, 1, String(comeco));
  assert.equal(volta({ comeco: 5, andar: 2 }).e.comeco, 1);
});

test('vencer as Ruínas é uma coisa só, mesmo com mais andares prontos', () => {
  assert.ok(venceu(subindo({ vencidos: 4 })) && venceu(subindo({ vencidos: 6 })));
  assert.ok(!venceu(subindo({ vencidos: 3 })));
  assert.ok(!venceu(subindo({ comeco: 5, vencidos: 5 })), 'começar nas Geleiras não vence as Ruínas');
  assert.ok(contaPerdida({ chefes: 4, vencidos: 4 }).antes.venceu, 'a subida de antes já tinha contado a dela');
  assert.equal(BLOCOS.geleiras.ate, 8);
});

/** Cena de mentira: o Mundo só manda, e cada objeto anota o que ouviu. */
function cena(mudar = {}) {
  const ouviu = [];
  const anota = (nome) => new Proxy({ quieto: false, corredores: null, vivos: [] }, { get: (o, k) => (k in o ? o[k] : (...a) => { ouviu.push([`${nome}.${String(k)}`, ...a]); return anota(nome); }), set: (o, k, v) => { o[k] = v; return true; } });
  const c = { estado: subindo(mudar), jogador: { x: 0, y: 0 }, atributos: { vidaMax: 100 }, chefesVencidos: new Set(), premios: [], ossadas: anota('ossadas'), nascimentos: [], perigos: { lista: [] }, criados: [] };
  for (const k of ['cenario', 'chao', 'barreiras', 'buracos', 'momentos', 'lume', 'horda', 'projeteis', 'energia', 'escadaria']) c[k] = anota(k);
  Object.assign(c, {
    teste: {}, reliquiasPendentes: 0, pecasPendentes: 0, energiaExtra: 0, ouviu, elites: 0,
    recalcular() { ouviu.push(['recalcular']); }, registrarSubida() { ouviu.push(['guardou', c.estado.lumes]); }, fortalecer() {}, curar() {},
    surgir(id, _v, p) { const e = { id, ...p }; c.criados.push(e); return e; }, chamarElites() { c.elites++; },
  });
  c.mundo = new Mundo(c);
  return c;
}
const chamadas = (c) => c.ouviu.map(([k]) => k);

test('ao entrar num andar, o mundo arruma o chão, os blocos, os buracos e os momentos', () => {
  const c = cena({ andar: 5, comeco: 5 });
  assert.deepEqual(chamadas(c).slice(0, 5), ['cenario.mudarDeAndar', 'chao.entrarNoAndar', 'barreiras.limpar', 'buracos.limpar', 'momentos.entrarNoAndar']);
  assert.equal(c.mundo.corpo, RITMO.vidaDireta);
  assert.equal(c.mundo.calendario.idDe(c.mundo.calendario.andar), 'degelo', 'começar no 5 já vem com o evento do 5');
  assert.equal(c.mundo.surgimento, 1);
  c.estado.noAndar = 61;
  assert.equal(c.mundo.surgimento, 0.7);
  c.momentos.quieto = true;
  assert.equal(c.mundo.quieto, true);
});

test('as formações marcadas usam o tipo delas, e a parede segue os corredores que houver', () => {
  const c = cena({ andar: 5 });
  c.mundo.avancarHorda(121);
  assert.equal(c.elites, 1);
  assert.ok(c.criados.length >= 18 && c.criados.every((e) => e.id === 'slimeGlacial' && !e.atravessa), 'o cerco de 2:00');
  c.criados.length = 0;
  c.chao.corredores = { angulo: 0.3 };
  c.mundo.avancarHorda(251);
  assert.ok(c.criados.every((e) => e.atravessa && Math.abs(Math.abs(e.vx) - Math.cos(0.3)) < 1e-9));
  c.criados.length = 0;
  c.mundo.avancarHorda(299);
  assert.equal(c.criados.length, 0);
});

test('pular para um segundo tira das filas o que já passou, com ou sem tipo marcado', () => {
  const c = cena({ andar: 5 });
  c.mundo.pularPara(130);
  assert.deepEqual([c.mundo.elites, c.mundo.formacoes.map((f) => f.em)], [[270], [250]]);
  assert.deepEqual(c.ouviu.at(-1), ['momentos.pular', 130]);
  const antigo = cena({ andar: 2 });
  antigo.mundo.pularPara(60);
  assert.deepEqual(antigo.mundo.formacoes, [200]);
});

const cair = (c, id) => { const e = { x: 3, y: 4, controle: { dados: CHEFES[id], relogio: 40, cair() {} } }; c.mundo.chefes.push(e.controle); c.mundo.derrotarChefe(e); return e; };

test('do quarto guardião em diante vem o Lume, antes de guardar e só com o último deles', () => {
  const c = cena({ andar: 5, vencidos: 4 });
  cair(c, 'urso');
  assert.equal(c.estado.lumes, 1);
  assert.deepEqual(c.ouviu.find(([k]) => k === 'guardou'), ['guardou', 1]);
  assert.deepEqual(c.ouviu.find(([k]) => k === 'lume.nascer'), ['lume.nascer', 3, 4]);
  assert.equal(c.mundo.depois.titulo, 'Lume');
  assert.ok(c.mundo.depois.falta > 0);
  c.mundo.avisar('Fonte', 'Escolheu', 0);
  assert.equal(c.mundo.depois.titulo, 'Lume', 'escolher o prêmio depressa não apaga a faixa');
  c.mundo.vencerAndar();
  for (const k of ['buracos.limpar', 'barreiras.limpar', 'momentos.limpar', 'escadaria.abrir']) assert.ok(chamadas(c).lastIndexOf(k) > chamadas(c).indexOf('guardou'), k);
  const cedo = cena({ andar: 5, comeco: 5 });
  cair(cedo, 'urso');
  assert.deepEqual([cedo.estado.lumes, cedo.mundo.depois], [0, null], 'o primeiro guardião de quem começou no 5 ainda não');
  // Com dois chefes na sala, a luz é uma só.
  const dois = cena({ andar: 6 });
  dois.mundo.chefes.push({});
  cair(dois, 'serpente');
  assert.equal(dois.estado.lumes, 0);
});

test('o aviso de moedas segue o número do andar, e não quantos guardiões caíram', () => {
  const c = cena({ andar: 5, comeco: 5 });
  c.teste = null;
  cair(c, 'urso');
  assert.match(c.mundo.mensagem.texto, new RegExp(`^\\+${moedasDoChefe(5)} moedas`));
  assert.equal(moedasDoChefe(5), 90);
});
