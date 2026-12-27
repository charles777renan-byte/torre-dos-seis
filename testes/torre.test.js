import { contaNova } from '../src/sistemas/conta.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { andarDe, minutoDaTorre, furiaDaTorre, sortearDoAndar, hordaNaLuta, vidaDoGuardiao } from '../src/sistemas/torre.js';
import { RITMO } from '../src/dados/ritmo.js';
import { ANDARES, ESCADARIA } from '../src/dados/andares/index.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { CHEFES, AGENDA } from '../src/dados/chefes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { Escadaria } from '../src/entidades/Escadaria.js';

const vistos = (andar, t) => new Set(Array.from({ length: 3000 }, () => sortearDoAndar(andar, t)));

test('cada andar usa só inimigos e chefes que existem, e nenhum chefe se repete', () => {
  for (const a of ANDARES) {
    assert.ok(CHEFES[a.chefe], a.id);
    assert.ok(a.inimigos[a.massa], a.id);
    assert.equal(a.inimigos[a.massa].entra ?? 0, 0, 'a massa está lá desde o começo');
    for (const [id, i] of Object.entries(a.inimigos)) { assert.ok(INIMIGOS[id] && !INIMIGOS[id].raro, id); assert.ok((i.entra ?? 0) * 60 < AGENDA.chega, id); }
    for (const t of [...a.elites, ...a.formacoes.map((f) => f.em ?? f)]) assert.ok(t < AGENDA.chega);
    assert.ok(a.nome && a.texto);
  }
  assert.equal(new Set(ANDARES.map((a) => a.chefe)).size, ANDARES.length);
});

test('os inimigos entram na hora certa de cada andar', () => {
  const [um, dois] = [andarDe(1), andarDe(2)];
  assert.deepEqual([...vistos(um, 0)], ['slime']);
  assert.ok(!vistos(um, 180).has('orc') && vistos(um, 230).has('orc'));
  assert.ok(!vistos(um, 299).has('goblin'), 'goblins só na floresta');
  assert.ok(vistos(dois, 0).has('goblin') && !vistos(dois, 20).has('xama') && !vistos(dois, 80).has('javali'));
  assert.equal(vistos(dois, 200).size, Object.keys(dois.inimigos).length);
  const conta = {};
  for (let i = 0; i < 4000; i++) { const id = sortearDoAndar(dois, 250); conta[id] = (conta[id] ?? 0) + 1; }
  assert.equal(Object.entries(conta).sort((a, b) => b[1] - a[1])[0][0], 'goblin');
});

test('depois do último andar pronto, eles voltam misturados', () => {
  const n = ANDARES.length;
  const a = andarDe(n + 1);
  assert.deepEqual([a.id, a.volta, a.numero], [ANDARES[0].id, 1, n + 1]);
  const altos = new Set(ANDARES.slice(-4).flatMap((x) => Object.keys(x.inimigos)));
  const noLago = n + ANDARES.findIndex((x) => x.id === 'lago') + 1;
  assert.equal(andarDe(noLago).id, 'lago');
  assert.deepEqual(new Set(Object.keys(andarDe(noLago).inimigos)), altos, 'no Lago, os quatro últimos andares inteiros');
  assert.ok(!altos.has('peixe'), 'os quatro últimos já são todos da Forja');
  assert.deepEqual(new Set(Object.keys(a.inimigos)), altos, 'fora dele, sem quem só vive embaixo do gelo');
  assert.ok(vistos(a, 0).has('automato') && vistos(a, 0).has('centelha') && !vistos(a, 0).has('slime'));
  assert.equal(andarDe(n).volta, 0);
});

test('a dificuldade segue o andar, não o tempo gasto na luta', () => {
  const e = criarEstado();
  assert.equal(minutoDaTorre(e), 0);
  Object.assign(e, { andar: 2, noAndar: 60, tempo: 2000 });
  assert.equal(minutoDaTorre(e), 6);
  assert.equal(furiaDaTorre(Object.assign(e, { andar: ANDARES.length })), 0, 'a Fúria é só da subida sem fim');
  e.andar = ANDARES.length + 1;
  Object.assign(e, { semFim: true });
  assert.equal(furiaDaTorre(e), 0, 'quem segue sem fim não leva a Fúria inteira de uma vez');
  const quando = ANDARES.length * 5 + RITMO.furia; // 5 minutos depois do último andar pronto
  assert.equal(furiaDaTorre(Object.assign(e, { andar: quando / 5 + 1, noAndar: 0 })), 0, `só no minuto ${quando}`);
  assert.ok(furiaDaTorre(Object.assign(e, { noAndar: 60 })) > 0);
});

test('sem fim, cada chefe tem mais vida que o anterior', () => {
  const no = (andar) => ({ andar });
  assert.equal(vidaDoGuardiao('reflexo', no(4)), 1);
  let antes = CHEFES.reflexo.vida;
  for (let n = 5; n < ANDARES.length + 4; n++) { const { chefe } = andarDe(n); const v = CHEFES[chefe].vida * vidaDoGuardiao(chefe, no(n)); assert.ok(v > antes, `andar ${n}`); antes = v; }
});

test('durante o chefe a horda alivia; se a luta demora, aperta', () => {
  assert.equal(hordaNaLuta(0), 0.5);
  assert.equal(hordaNaLuta(119), 0.5);
  assert.equal(hordaNaLuta(125), 1);
  assert.ok(hordaNaLuta(200) > 1 && hordaNaLuta(9999) === 2);
});

/** Cena de mentira, só com o que a escadaria usa. */
function cena(vida = 100) {
  const nada = () => c;
  const c = new Proxy({
    scale: { width: 640, height: 360 }, estado: { vida, sorteios: 0, conta: contaNova() }, atributos: { vidaMax: 100 }, jogador: { x: 0, y: 0, invulneravel: 0 },
    efeitos: { anim: nada, luz: { explode: nada } }, mundo: { avisar: nada }, curado: 0, subiu: 0,
    curar(p) { this.curado += p; }, chegarAoTopoDosDegraus() { this.subiu++; },
  }, { get: (o, k) => (k in o ? o[k] : k === 'then' ? undefined : k === 'add' ? new Proxy({}, { get: () => nada }) : nada) });
  return c;
}
const correr = (e, t) => { for (let i = 0; i < t * 60; i++) e.avancar(1 / 60); };

test('escadaria: um prêmio só, e os degraus levam ao próximo andar', () => {
  const c = cena();
  const e = new Escadaria(c);
  e.abrir(300, 0);
  assert.ok(Math.hypot(e.x, e.y) <= 130, 'perto de quem luta');
  Object.assign(c.jogador, { x: e.premios.fonte.x, y: e.premios.fonte.y });
  correr(e, 0.1);
  assert.equal(c.curado, ESCADARIA.cura);
  Object.assign(c.jogador, { x: e.premios.bau.x, y: e.premios.bau.y });
  correr(e, 2);
  assert.equal(c.estado.sorteios, 0, 'o outro prêmio se fecha');
  assert.equal(c.subiu, 0);
  Object.assign(c.jogador, { x: e.x, y: e.y });
  correr(e, ESCADARIA.escuro + 0.1);
  assert.equal(c.subiu, 1);
  assert.equal(e.aberta, false);
});

test('escadaria: o que abre debaixo de você só vale depois que você sair e voltar', () => {
  const c = cena();
  c.mare = { ativa: true, seco: () => false, lavaNoCaminho: () => true, ilhaPerto: (x, y) => ({ x: x + 5, y }) };
  const e = new Escadaria(c);
  e.abrir(300, 0);
  assert.ok(Math.hypot(e.x, e.y) < ESCADARIA.raio);
  correr(e, 5);
  assert.equal(c.subiu, 0);
  c.jogador.x = 60; correr(e, 0.1); c.jogador.x = 0; correr(e, ESCADARIA.escuro + 0.2);
  assert.equal(c.subiu, 1);
});

test('escadaria: quem espera sobe sozinho e recebe o prêmio que mais ajuda', () => {
  for (const [vida, cura, sorteios] of [[30, ESCADARIA.cura, 0], [90, 0, ESCADARIA.sorteios]]) {
    const c = cena(vida);
    const e = new Escadaria(c);
    e.abrir(100, 0);
    Object.assign(c.jogador, { x: 900, y: 900 });
    correr(e, ESCADARIA.tempo + ESCADARIA.escuro + 0.2);
    assert.deepEqual([c.curado, c.estado.sorteios, c.subiu], [cura, sorteios, 1]);
  }
});

/** Ids antigos que ficam no código só para o progresso salvo valer. */
const SALVOS = /\b(badalada|sininho|metronomo|contratempo)\b|'acorde\.(progresso|opcoes)'/g;

test('nenhum texto do jogo lembra o tema antigo', () => {
  const antigo = /suzu|amagane|badal|\bsinos?\b|acorde|dissonan|sil[eê]ncio|murm[uú]rio|bonsho|maestro|metr[oô]nomo|diapas|lanterna|compasso|madrugada|resson|rufar/i;
  const ver = (pasta) => {
    for (const f of readdirSync(pasta)) {
      const p = `${pasta}/${f}`;
      if (statSync(p).isDirectory()) { ver(p); continue; }
      const limpo = readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(SALVOS, '');
      for (const [, , t] of limpo.matchAll(/(['`"])((?:(?!\1).)*)\1/g)) assert.ok(!antigo.test(t), `${p}: ${t}`);
    }
  };
  ver('src');
  assert.ok(!antigo.test(readFileSync('index.html', 'utf8')));
});
