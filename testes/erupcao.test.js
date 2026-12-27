import test from 'node:test';
import assert from 'node:assert/strict';
import { Mare } from '../src/entidades/Mare.js';
import { Perigos } from '../src/entidades/Perigos.js';
import { Pedras } from '../src/entidades/Pedras.js';
import { Chefe } from '../src/chefes/Chefe.js';
import { saidaSeca } from '../src/sistemas/saidaSeca.js';
import { criarEvento } from '../src/eventos/index.js';
import { bonusDoEvento } from '../src/sistemas/calendario.js';
import { fereEm } from '../src/sistemas/perigo.js';
import { opcoes } from '../src/sistemas/opcoes.js';
import { EVENTOS, CICLO } from '../src/dados/eventos.js';
import { ATAQUES_DE_EVENTO } from '../src/dados/chefes.js';
import { LAJE, LAVA, PASSOS } from '../src/dados/lava.js';
import { elementosDaFonte } from '../src/dados/impacto.js';
import { readFileSync } from 'node:fs';
import { SONS } from '../src/dados/sons.js';

const DT = 1 / 60;
const PES = 6;
const D = EVENTOS.erupcao;
const nada = () => {};
const imagem = () => new Proxy({ visible: true, texture: { key: '' } }, { get: (o, k, eu) => (k === 'then' ? undefined : k in o ? o[k] : k === 'setVisible' ? (v) => { o.visible = v; return eu; } : k === 'setAlpha' ? (v) => { o.alpha = v; return eu; } : k === 'destroy' ? () => { o.morto = true; } : () => eu) });

/** Uma luta de mentira com a maré, os perigos e as pedras de verdade. */
function cena(lava = 'vulcao', { x = 0, y = 0, horda = [] } = {}) {
  const c = {
    add: { image: imagem, tileSprite: imagem, graphics: imagem, rectangle: imagem },
    cameras: { main: { scrollX: 0, scrollY: 0 } },
    efeitos: { tremer: nada, anim: nada, pedacos: { explode: nada } },
    estado: { tempo: 0, andar: 1, noAndar: 0, nivel: 10 }, feridas: [], danos: [], cristais: [],
    jogador: { x: 0, y: 0, invulneravel: 0, passaPorCima: false, dir: { x: 0, y: 0 }, ferir(d, causa) { if (this.invulneravel > 0) return false; c.feridas.push(causa.nome); this.invulneravel = 0.5; return true; } },
    horda: { vivos: horda, noCirculo(px, py, r, fn) { for (const e of [...this.vivos]) if (e.vivo && Math.hypot(e.x - px, e.y - py) < r + e.raio) fn(e); } },
    danificar(e, d, fonte) { c.danos.push([e, d, fonte]); e.vida -= d; if (e.vida <= 0) e.vivo = false; },
    energia: { soltar: (...a) => c.cristais.push(a) },
    mundo: { vencido: false, avisar: nada, agora: { fase: 'ativo', falta: CICLO.duracao } },
  };
  c.mare = new Mare(c);
  c.mare.vestirAndar = nada;
  c.mare.entrarNoAndar({ lava });
  Object.assign(c.jogador, { x, y });
  c.perigos = new Perigos(c);
  c.pedras = new Pedras(c);
  c.quadro = () => {
    c.estado.tempo += DT;
    c.jogador.invulneravel -= DT;
    c.evento?.avancar(DT);
    if (c.evento?.ativo) c.mundo.agora.falta -= DT;
    c.mare.avancar(DT);
    c.perigos.avancar(DT);
  };
  c.passar = (t, faz) => { for (let i = 0; i < Math.round(t / DT); i++) { c.quadro(); faz?.(); } };
  c.comecar = () => { c.evento = criarEvento(c, 'erupcao'); c.passar(CICLO.aviso); c.evento.ativar(); return c; };
  return c;
}
const bicho = (x, y, extra = {}) => ({ x, y, raio: 8, vivo: true, vida: 40, vidaMax: 40, tipo: { daLava: true }, elite: false, ...extra });

test('a ficha: dura o mesmo que os outros, favorece fogo, terra e luz, e todo aviso dá tempo', () => {
  assert.deepEqual(D.favorece, ['fogo', 'terra', 'luz']);
  assert.ok(bonusDoEvento('erupcao', 'fogo') > 1 && bonusDoEvento('erupcao', 'gelo') === 1);
  assert.equal(D.seguro, 8);
  assert.ok(0.3 + (D.raio + 5) / 81 < D.aviso, 'do meio da marca até fora dela');
  for (const t of [D.nome, D.texto, D.semLava]) assert.ok(!/[—…]|\.\.\./.test(t), t);
  assert.deepEqual(elementosDaFonte('erupcao'), ['terra']);
  assert.match(readFileSync(new URL('../src/cenas/Fim.js', import.meta.url), 'utf8'), /\n  erupcao: \{ nome/, 'aparece no resumo da subida');
  for (const s of ['erupcaoRonca', 'pedraCai', 'pedraEsfria']) assert.ok(SONS[s], s);
});

test('no aviso a lava recua; depois sobe três vezes, além da marca comum, e no fim volta ao normal', () => {
  const c = cena(); c.passar(10); // a cheia comum viria aos 14,5 s
  c.evento = criarEvento(c, 'erupcao');
  c.passar(CICLO.aviso, () => assert.equal(c.mare.nivel, 0, 'nada sobe durante o aviso do evento'));
  c.evento.ativar();
  let ondas = 0; let antes = 'baixa'; let alto = 0; let aviso = 0;
  c.passar(CICLO.duracao, () => {
    if (c.mare.fase === 'aviso') aviso += DT;
    if (c.mare.fase === 'cheia' && antes !== 'cheia') { ondas++; assert.equal(c.mare.passo, PASSOS + 1); assert.ok(aviso >= 2.9, `aviso de ${aviso}`); }
    if (c.mare.fase === 'baixa') aviso = 0;
    antes = c.mare.fase; alto = Math.max(alto, c.mare.nivel);
  });
  assert.equal(ondas, 3); assert.ok(alto > 1.2);
  c.evento.terminar(); c.passar(5); assert.equal(c.mare.topo, PASSOS);
  c.mare.forcar('cheia'); c.passar(5); assert.equal(c.mare.nivel, 1, 'a cheia seguinte é a comum');
});

test('se o evento acaba com a lava no alto, ela desce', () => {
  const c = cena().comecar(); c.passar(6); assert.ok(c.mare.nivel > 1);
  c.evento.terminar(); assert.equal(c.mare.fase, 'desce'); c.passar(4); assert.equal(c.mare.nivel, 0);
});

test('a pedra avisa em rosa, fere você e a horda, e vira chão seguro por 8 s', () => {
  const c = cena(); c.evento = criarEvento(c, 'erupcao');
  const p = c.evento.largar(50, 0); assert.equal(p.cor, 0xff4f9a);
  const [comum, elite, chefe, longe] = c.horda.vivos = [bicho(50, 5), bicho(60, 0, { elite: true, vida: 100, vidaMax: 100 }), bicho(40, 0, { tipo: { chefe: true }, vida: 1000, vidaMax: 1000 }), bicho(150, 0)];
  Object.assign(c.jogador, { x: 50, y: 0 });
  c.passar(D.aviso - 0.1); assert.equal(c.feridas.length + c.danos.length, 0, 'antes da hora, nada');
  c.passar(0.3);
  assert.deepEqual(c.feridas, ['pedra da Erupção']);
  assert.deepEqual([comum.vivo, elite.vida, chefe.vida, longe.vida], [false, 80, 985, 40]);
  assert.ok(c.danos.every((d) => d[2] === 'erupcao'));
  assert.equal(c.cristais.length, D.cristais); assert.ok(!c.mare.lajeEm(50, 0), 'no meio da ilha não precisa');
  let x = 0; while (!c.mare.vaiAlagar(x, 0)) x++;
  c.evento.largar(x, 0); c.passar(D.aviso + 0.2);
  const l = c.mare.lajeEm(x, 0); assert.ok(l); assert.ok(Math.abs(c.mare.tempoDaLaje(l) - D.seguro) < 0.3);
});

test('dez eventos inteiros: nunca passa de doze lajes, nem mira você quando a laje é tudo que você tem', () => {
  for (let vez = 0; vez < 10; vez++) {
    const c = cena('vulcao', { x: vez * 97, y: vez * 61 }).comecar(); let pedras = 0; let maximo = 0;
    const criar = c.perigos.criar.bind(c.perigos);
    c.perigos.criar = (p) => {
      pedras++;
      const { x, y } = c.jogador; const l = c.mare.lajeEm(x, y + PES);
      if (l && c.mare.coberto(x, y + PES)) assert.ok(Math.hypot(p.x - l.x, p.y - l.y) > l.raio, 'a pedra deixa o meio da laje livre');
      return criar(p);
    };
    c.passar(CICLO.duracao, () => { maximo = Math.max(maximo, c.mare.lajes.filter((l) => l.r > 0).length); });
    assert.ok(pedras > 35 && pedras < 65, `${pedras} pedras`); assert.ok(maximo <= LAJE.quantos);
  }
});

/** Quem joga a 81 px/s, sem esquiva, com 0,3 s para reagir. "jeito": corre para a pedra firme, ou salta de laje em laje. */
function jogar(c, jeito, v = 81) {
  const { jogador, mare, perigos } = c;
  let pensa = 0; let vx = 0; let vy = 0; let queima = 0;
  const viu = new Map();
  c.passar(CICLO.duracao, () => {
    for (const p of perigos.lista) if (!viu.has(p)) viu.set(p, c.estado.tempo);
    if ((pensa -= DT) <= 0) {
      pensa = 0.1;
      const y = jogador.y + PES;
      const sobe = mare.fase === 'aviso' ? mare.resta : mare.fase === 'baixa' ? mare.resta + 3 : 0;
      const l = mare.lajeEm(jogador.x, y);
      const seguro = (px, py, t) => { // a lava daqui a t segundos, contando as lajes que ainda durarão
        if (!(mare.coberto(px, py) || (t >= sobe && mare.vaiAlagar(px, py)))) return true;
        const o = mare.lajeEm(px, py); return Boolean(o) && mare.tempoDaLaje(o) > t;
      };
      const marca = (px, py, t) => perigos.lista.some((p) => c.estado.tempo - viu.get(p) >= 0.3 - DT && fereEm({ ...p, raio: p.raio + 4 }, p.t + t, px, py)); // ninguém para rente à marca
      // Para onde ir: na laje, fica até ela piscar; fora dela, o chão seguro mais perto do jeito escolhido.
      let alvo = null;
      const pressa = mare.fase !== 'baixa';
      if (jeito === 'laje' && l && mare.tempoDaLaje(l) > LAJE.avisa) alvo = { x: l.x, y: l.y };
      else if (pressa) alvo = jeito === 'laje' ? mare.secoPerto(jogador.x, y, 300, 6) : mare.secoPerto(jogador.x, y, 300, 10, true);
      if (jeito === 'laje' && pressa) { // prefere sempre uma laje nova que esteja a um passo
        let d = 90; for (const o of mare.lajes) { const q = Math.hypot(o.x - jogador.x, o.y - y); if (o !== l && mare.tempoDaLaje(o) > 3 && q < d && !(l && mare.tempoDaLaje(l) > LAJE.avisa)) { d = q; alvo = { x: o.x, y: o.y }; } }
      }
      let nota = -Infinity;
      for (let i = 0; i <= 16; i++) {
        const dx = i < 16 ? Math.cos((i / 16) * Math.PI * 2) * v : 0; const dy = i < 16 ? Math.sin((i / 16) * Math.PI * 2) * v : 0;
        let n = 0;
        for (let t = 0.05; t <= 1.3; t += 0.05) { const px = jogador.x + dx * t; const py = y + dy * t; if (marca(px, py - PES, t)) n -= 200 - t * 50; if (!seguro(px, py, t)) n -= 11 - t * 4; }
        if (alvo) for (const t of [0.15, 0.5]) n -= Math.hypot(jogador.x + dx * t - alvo.x, y + dy * t - alvo.y) * 0.5;
        if (i === 16) n += 0.5;
        if (n > nota) { nota = n; vx = dx; vy = dy; }
      }
    }
    jogador.x += vx * DT; jogador.y += vy * DT;
    if (mare.emLava(jogador.x, jogador.y + PES)) queima += DT;
  });
  return queima;
}

test('nada prende ninguém: a 81 px/s e sem esquiva, dá para passar o evento na pedra firme ou só nas lajes', () => {
  for (const jeito of ['firme', 'laje']) {
    const n = 24; let queima = 0; let pedradas = 0;
    for (let k = 0; k < n; k++) {
      let x; let y; const c = cena();
      do { x = Math.random() * 1024; y = Math.random() * 1024; } while (c.mare.emLava(x, y + PES));
      Object.assign(c.jogador, { x, y }); c.comecar();
      queima += jogar(c, jeito);
      pedradas += c.feridas.filter((f) => f !== 'Lava').length;
    }
    console.log(`# ${jeito}: ${(queima / n).toFixed(2)} s na lava e ${(pedradas / n).toFixed(2)} pedradas por evento`);
    assert.ok(queima / n < 0.4, `${jeito}: ${(queima / n).toFixed(2)} s de lava por evento`);
    assert.ok(pedradas / n < 0.6, `${jeito}: ${(pedradas / n).toFixed(2)} pedradas por evento`);
  }
});

test('quem espera numa laje sempre recebe outra encostada, antes de ela acabar', () => {
  let precisou = 0;
  for (let k = 0; k < 30; k++) {
    const c = cena().comecar(); c.passar(5); c.mare.segurar(99); // a lava fica no alto
    let p; do { p = { x: Math.random() * 1024, y: Math.random() * 1024 }; } while (!c.mare.emLava(p.x, p.y) || c.mare.fundura(p.x, p.y) < 50);
    for (const l of c.mare.lajes) l.ate = -9;
    c.mare.secar(p.x, p.y, D.raio, 5); const l = c.mare.lajes.find((o) => o.ate > 0);
    Object.assign(c.jogador, { x: l.x, y: l.y - PES });
    c.passar(5 - 0.6); precisou++;
    assert.ok(c.mare.lajes.some((o) => o !== l && o.r > 0 && c.mare.tempoDaLaje(o) > 3 && Math.hypot(o.x - l.x, o.y - l.y) < l.raio + o.raio + 14), 'há para onde ir');
  }
  assert.equal(precisou, 30);
});

test('sem lava, só chovem pedras: nada muda no chão, a horda cai e ficam cristais', () => {
  const horda = Array.from({ length: 40 }, (_, i) => bicho(Math.cos(i) * (60 + i * 2), Math.sin(i) * (60 + i * 2), { tipo: {} }));
  const c = cena(null, { horda }).comecar();
  assert.equal(c.evento.texto, D.semLava); assert.equal(cena('vulcao').comecar().evento.texto, null);
  c.passar(CICLO.duracao, () => { c.pedras.desenhar(c.estado.tempo); c.evento.desenhar(c.estado.tempo, 1); });
  assert.ok(c.danos.length > 5); assert.ok(c.cristais.length > 40); assert.ok(!c.mare.temLaje);
  c.evento.terminar(); c.evento.destruir();
  assert.ok(c.evento.imagens.every((i) => i.morto), 'nada sobra na tela');
});

test('na Oficina, os canais seguem o revezamento deles, e a pedra tapa o canal', () => {
  const c = cena('oficina'); if (!c.mare.ativa) return;
  const resta = c.mare.resta; c.evento = criarEvento(c, 'erupcao'); assert.equal(c.mare.resta, resta, 'o relógio dela não muda');
  c.evento.ativar(); c.passar(CICLO.duracao); assert.equal(c.mare.topo, PASSOS);
});

test('a opção de clarões apagada tira o clarão', () => {
  const c = cena().comecar(); c.passar(0.1); const antes = opcoes.claroes;
  try { opcoes.claroes = true; c.evento.desenhar(0, 1); assert.ok(c.evento.clarao.alpha > 0.05); opcoes.claroes = false; c.evento.desenhar(0, 1); assert.equal(c.evento.clarao.alpha, 0); } finally { opcoes.claroes = antes; }
});

test('com o andar vencido ou o chefe caído, a pedra que vinha não fica pendurada', () => {
  const c = cena(); c.evento = criarEvento(c, 'erupcao'); c.evento.largar(50, 50); c.passar(0.9); c.pedras.desenhar(1);
  c.perigos.lista.length = 0; c.pedras.desenhar(1.1); assert.ok(c.pedras.lista.every((o) => !o.p));
});

test('o ataque absorvido: aviso de sobra, e a primeira pedra abre o lugar seguro das outras', () => {
  const n = ATAQUES_DE_EVENTO.erupcao;
  assert.ok(n.aviso >= 0.7); assert.ok(n.espalha > n.raio * 2 + 5, 'o meio fica livre das quatro de fora');
  for (const v of [81, 90, 99]) for (let k = 0; k < 60; k++) {
    const c = cena('vulcao'); const chefe = Object.create(Chefe.prototype);
    Object.assign(chefe, { cena: c, evento: 'erupcao', dano: 1, dados: {}, andamento: { aviso: 1 }, ocupado: 0, e: { x: 90, y: 0, vida: 10, vidaMax: 10 } });
    chefe.absorvido(); const { lista } = c.perigos;
    assert.equal(lista.length, n.quantidade); assert.ok(lista.every((p) => p.cor === 0xff4f9a && p.dono === chefe));
    assert.ok(saidaSeca(c.jogador, lista, null, { v }), `sem saída a ${v}`);
    if (k) continue;
    c.passar(2); assert.equal(c.pedras.lista.filter((o) => o.pousou >= 0).length, n.quantidade); assert.ok(LAVA.dano > 0);
  }
});
