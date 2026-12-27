import test from 'node:test';
import assert from 'node:assert/strict';

// O mínimo do Phaser para usar a horda, os buracos e os momentos de verdade, sem tela.
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { INIMIGOS } = await import('../src/dados/inimigos.js');
const { SONS } = await import('../src/dados/sons.js');
const { GELEIRAS } = await import('../src/dados/andares/geleiras.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { Buracos } = await import('../src/entidades/Buracos.js');
const { Momentos } = await import('../src/entidades/Momentos.js');

const NOVOS = ['slimeGlacial', 'lobo', 'peixe', 'ondina'];
const DT = 1 / 60;
const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation'].includes(k) ? 0 : () => imagem), set: () => true });

/** Uma luta sem tela. "gelo" diz o que há no chão. */
function partida({ gelo = () => true, andar = {} } = {}) {
  const cena = {
    estado: { tempo: 0, noAndar: 0, andar: 1, nivel: 5 }, atuais: { efeitos: 1 }, aliados: [], poderes: {}, nascidos: [], golpes: [], dicasVistas: [],
    add: { image: () => imagem, graphics: () => imagem }, energia: { cristais: [], soltar(x, y, valor) { this.cristais.push({ x, y, valor }); } },
    especial: { ritmoDe: () => 1 }, efeitos: { anim: nada, fagulhas: nada, tremer: nada, queda: nada },
    mundo: { velocidade: 1, evento: null, chefes: [], vencido: false, faixas: [], avisar(t) { this.faixas.push(t); }, andar },
    chao: { em: (x, y) => (gelo(x, y) ? 'gelo' : 'firme'), linhaDeGelo: (x, y, n, passo) => Array.from({ length: n }, (_, i) => ({ x: x + 40 + i * passo, y })), escuro: 0, escurecer(v) { this.escuro = v; } },
    dicas: { mostrar: (id) => cena.dicasVistas.push(id) },
  };
  cena.jogador = {
    x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, feridas: [], empurroes: [],
    onde(t) { return { x: this.x + this.vx * t, y: this.y + this.vy * t }; },
    ferir(dano, causa, contato) { this.feridas.push({ dano, causa, contato }); return true; },
    arrastar(vx, vy) { this.empurroes.push(Math.hypot(vx, vy)); },
  };
  cena.perigos = new Perigos(cena);
  cena.horda = new Horda(cena);
  cena.surgir = (id, extra = 1, p = { x: 300, y: 0 }, { elite = false } = {}) => { cena.nascidos.push(id); return cena.horda.criar(id, p.x, p.y, extra, 1, elite); };
  cena.surgirGrupo = (id, extra, p, elite) => {
    const lista = [0, 1, 2].map((i) => cena.surgir(id, extra, { x: p.x + i * 20, y: p.y }, { elite: elite && !i }));
    cena.horda.agrupar(lista);
    return lista;
  };
  cena.danificar = (e, dano, fonte) => { cena.golpes.push({ e, dano, fonte }); e.vida -= dano * (e.fragilAte > cena.estado.tempo ? 1 + e.fragil : 1); if (e.vida <= 0) e.vivo = false; };
  cena.buracos = new Buracos(cena);
  cena.momentos = new Momentos(cena);
  cena.momentos.entrarNoAndar(andar);
  cena.andar = (t, cada = nada) => {
    for (let i = 0; i < Math.round(t / DT); i++) {
      cena.estado.tempo += DT;
      cena.estado.noAndar += DT;
      cena.jogador.x += cena.jogador.vx * DT;
      cena.jogador.y += cena.jogador.vy * DT;
      cena.horda.avancar(DT);
      cena.perigos.avancar(DT);
      cena.buracos.avancar(DT);
      cena.momentos.avancar(DT);
      cada(i);
    }
  };
  return cena;
}
const trio = (c, x = 150, y = 0) => c.surgirGrupo('lobo', 1, { x, y });

test('as quatro fichas estão inteiras, com quadros e som', () => {
  for (const id of NOVOS) {
    const t = INIMIGOS[id];
    assert.ok(t.nome && ['um', 'uma'].includes(t.artigo), id);
    for (const k of ['vida', 'velocidade', 'dano', 'energia', 'raio', 'ritmo']) assert.ok(t[k] > 0, `${id} ${k}`);
    assert.equal(t.quadros.length, 8, id);
    assert.equal(t.morte.length, 4, id);
    assert.equal(t.sombra.length, 4, id);
    assert.ok(t.ataque.length >= 3, id);
    assert.ok(SONS[`abate_${t.som}`], `som de ${id}`);
  }
  for (const s of ['uivo', 'loboBote', 'buraco', 'peixeSalta', 'ondinaCanta', 'ondinaCala', 'sombraPassa', 'roncoUrso']) assert.ok(SONS[s], s);
  assert.ok(INIMIGOS.morcego.voa);
  // Avisos de inimigo comum: 0,7 s no mínimo.
  assert.ok(INIMIGOS.lobo.pulo.preparo >= 0.7 && INIMIGOS.peixe.salto.aviso >= 0.7);
});

test('os momentos dos andares só pedem o que existe, e em ordem que cabe no andar', () => {
  const c = partida();
  for (const a of GELEIRAS) for (const m of a.momentos) {
    assert.ok(m.em >= 0 && m.em < 300, `${a.id} ${m.em}`);
    assert.ok(m.tipo === 'quietude' || typeof c.momentos[m.tipo] === 'function', m.tipo);
    if (m.id) assert.ok(INIMIGOS[m.id], m.id);
  }
});

test('o limite de vivos nunca é passado, nem com 500 pedidos', () => {
  const c = partida();
  for (let i = 0; i < 500; i++) {
    if (c.horda.cabe('ondina')) c.surgir('ondina');
    if (c.horda.cabe('lobo')) trio(c, 300);
    if (i % 50 === 0) { const e = c.horda.vivos.find((o) => o.vivo); e.vivo = false; }
    c.horda.avancar(DT);
    assert.ok(c.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS.ondina).length <= 3);
    assert.ok(c.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS.lobo).length <= 12);
  }
  assert.equal(c.horda.cabe('slimeGlacial'), true);
});

test('o corpo reaproveitado volta zerado, e a contagem fecha', () => {
  const c = partida();
  const lobos = trio(c);
  c.horda.fragilizar(lobos[0], 9, 0.5);
  Object.assign(lobos[0], { insiste: 3, trincaForca: 1, trincaDe: 'x' });
  for (const e of lobos) e.vivo = false;
  c.horda.avancar(DT);
  assert.equal(c.horda.contagem.get(INIMIGOS.lobo), 0);
  for (let i = 0; i < 300; i++) {
    const e = c.surgir('slimeGlacial');
    assert.deepEqual([e.fragil, e.fragilAte, e.insiste, e.trincaForca, e.trincaDe, e.trio], [0, 0, 0, 0, null, null]);
  }
});

test('fragilizar fica com a maior força e esquece a que venceu', () => {
  const c = partida();
  const e = c.surgir('slimeGlacial');
  c.horda.fragilizar(e, 1, 0.5);
  c.horda.fragilizar(e, 2, 0.25);
  assert.equal(e.fragil, 0.5);
  assert.equal(e.fragilAte, 2);
  c.estado.tempo = 3;
  c.horda.fragilizar(e, 1, 0.25);
  assert.equal(e.fragil, 0.25);
});

test('os lobos fecham os lados antes de pular, e os três pulos vêm em ordem', () => {
  const c = partida();
  const lobos = trio(c);
  const pulos = [];
  let uivo = null;
  c.andar(9, () => {
    const t = lobos[0].trio;
    if (t.fase === 'pula' && uivo === null) {
      uivo = c.estado.tempo;
      for (const e of lobos.slice(1)) assert.ok(Math.abs(Math.hypot(e.x, e.y) - INIMIGOS.lobo.pulo.lado) < 25, `no lugar: ${Math.hypot(e.x, e.y)}`);
    }
    lobos.forEach((e, i) => { if (e.modo === 1 && !pulos.some((p) => p.i === i)) pulos.push({ i, t: c.estado.tempo }); });
  });
  assert.deepEqual(pulos.map((p) => p.i), [1, 2, 0], 'primeiro os lados, por último quem vem atrás');
  assert.ok(Math.abs(pulos[1].t - pulos[0].t - 0.35) < 0.05 && Math.abs(pulos[2].t - pulos[1].t - 0.35) < 0.05);
  assert.ok(pulos[0].t - uivo < 0.05);
});

test('quem foge dos lobos também é cercado: em 3 s eles pulam de onde estiverem', () => {
  const c = partida();
  const lobos = trio(c, -90);
  c.jogador.dir.x = 1;
  let caca = null;
  let pula = null;
  c.andar(6, () => {
    c.jogador.x += 0.95;
    if (lobos[0].trio.fase === 'cerca') caca ??= c.estado.tempo;
    if (lobos[0].trio.fase === 'pula') pula ??= c.estado.tempo;
  });
  assert.ok(pula - caca > 0.3 && pula - caca <= INIMIGOS.lobo.pulo.reune + 0.05, `${pula - caca}`);
});

test('o pulo mira onde você estará, avisa 0,7 s e termina no chão', () => {
  const c = partida();
  const [e] = trio(c, 120);
  c.jogador.vy = 100;
  c.horda.alcateias.pular(e);
  const [p] = c.perigos.lista;
  assert.ok(Math.abs(Math.atan2(p.y2 - p.y, p.x2 - p.x) - Math.atan2(35, -120)) < 1e-6);
  assert.equal(p.largura, 18);
  assert.equal(p.dono, e);
  c.jogador.vy = 0;
  c.jogador.y = 200;
  c.andar(0.69);
  assert.equal(e.modo, 1);
  c.andar(0.54);
  assert.equal(e.modo, 3);
  assert.ok(Math.hypot(e.x - p.x2, e.y - p.y2) < 6, 'cai onde a faixa acaba');
  assert.ok(e.fragilAte > c.estado.tempo, 'no gelo, tomba');
  c.andar(1.3);
  assert.equal(e.modo, 3);
  c.andar(0.4);
  assert.equal(e.modo, 0);
});

test('na neve o lobo descansa menos e não fica frágil', () => {
  const c = partida({ gelo: () => false });
  const [e] = trio(c, 120);
  c.horda.alcateias.pousar(e);
  assert.equal(e.fragilAte, 0);
  assert.equal(e.espera, INIMIGOS.lobo.pulo.descanso);
});

test('cada lobo que cai é um pulo a menos, e o último só persegue', () => {
  const c = partida();
  const lobos = trio(c);
  const pularam = new Set();
  c.andar(0.3);
  lobos[1].vivo = false;
  c.andar(7, () => { lobos.forEach((e, i) => { if (e.modo === 1) pularam.add(i); }); });
  assert.deepEqual([...pularam].sort(), [0, 2]);
  lobos[2].vivo = false;
  c.andar(1);
  assert.equal(c.horda.alcateias.trios.length, 0);
  assert.equal(lobos[0].trio, null);
  let avisos = 0;
  c.andar(8, () => { avisos += c.perigos.lista.length; });
  assert.equal(avisos, 0, 'sozinho, ninguém pula');
  assert.ok(Math.hypot(lobos[0].x, lobos[0].y) < 40);
});

test('quem já avisou o pulo termina o que começou, mesmo sem a alcateia', () => {
  const c = partida();
  const [a, b, d] = trio(c, 120);
  c.horda.alcateias.pular(b);
  a.vivo = false;
  d.vivo = false;
  c.andar(0.05);
  assert.equal(c.horda.alcateias.trios.length, 0);
  assert.equal(b.modo, 1, 'o aviso no chão continua valendo');
  c.andar(4);
  assert.deepEqual([b.trio, b.modo], [null, 0]);
});

test('o corpo de um lobo caído, reaproveitado em outro inimigo, não volta para o trio', () => {
  const c = partida();
  const lobos = trio(c);
  lobos[1].vivo = false;
  c.andar(0.1);
  let novo = null;
  for (let i = 0; i < 305 && novo !== lobos[1]; i++) novo = c.surgir('slimeGlacial', 1, { x: 100, y: 50 });
  assert.equal(novo, lobos[1]);
  c.andar(6, () => assert.equal(novo.modo, 0));
});

test('só dois trios caçam ao mesmo tempo', () => {
  const c = partida();
  for (const [x, y] of [[140, 0], [-140, 0], [0, 140], [0, -140]]) trio(c, x, y);
  let maior = 0;
  c.andar(12, () => { maior = Math.max(maior, c.horda.alcateias.trios.filter((t) => t.fase === 'cerca' || t.fase === 'pula').length); });
  assert.equal(maior, 2);
});

test('a Disparada atropela comuns e não toca em elites', () => {
  const c = partida();
  const comum = c.surgir('slimeGlacial', 1, { x: 5, y: 0 });
  const chamados = [];
  c.jogador.atropelar = (e) => { chamados.push(e); return true; };
  c.andar(0.05);
  assert.ok(chamados.includes(comum));
  assert.equal(c.jogador.feridas.length, 0);
  comum.vivo = false;
  c.surgir('slimeGlacial', 1, { x: 5, y: 0 }, { elite: true });
  c.andar(0.05);
  assert.ok(c.jogador.feridas.length > 0);
  assert.ok(chamados.every((e) => e === comum));
});

test('no gelo, quem é empurrado voa o dobro', () => {
  const voo = (gelo) => { const c = partida({ gelo: () => gelo }); const e = c.surgir('slimeGlacial'); e.velocidade = 0; e.kx = 400; c.andar(2); return e.x - 300; };
  const r = voo(true) / voo(false);
  assert.ok(r > 1.7 && r < 2.1, String(r));
});

test('o peixe só entra na horda ao cair, preso e levando 50% a mais', () => {
  const c = partida();
  assert.equal(c.buracos.pedir('peixe', 2), true);
  c.jogador.vx = 60;
  c.andar(0.55);
  const [p] = c.perigos.lista;
  assert.ok(Math.abs(p.x - (c.jogador.x + 30)) < 4, 'mira meio segundo à frente');
  c.jogador.vx = 0;
  const vizinho = c.surgir('slimeGlacial', 1, { x: p.x, y: p.y });
  vizinho.velocidade = 0;
  c.nascidos.length = 0;
  c.andar(1);
  assert.deepEqual(c.nascidos, [], 'ainda no ar');
  c.andar(0.15);
  assert.deepEqual(c.nascidos, ['peixe']);
  const peixe = c.horda.vivos.find((e) => e.tipo === INIMIGOS.peixe);
  assert.equal(peixe.vidaMax, 40);
  assert.deepEqual([peixe.modo, peixe.fragil], [3, 0.5]);
  assert.equal(c.golpes[0].fonte, 'feras');
  assert.equal(c.golpes[0].dano, vizinho.vidaMax * 0.5);
  assert.deepEqual(c.dicasVistas, ['peixe']);
  // Preso, não anda nem morde.
  const { x } = peixe;
  c.jogador.x = peixe.x;
  c.jogador.feridas.length = 0;
  c.andar(1.7);
  assert.equal(peixe.x, x);
  assert.ok(c.jogador.feridas.every((f) => !(f.contato && f.causa === INIMIGOS.peixe)));
  c.jogador.x += 200;
  c.andar(1);
  assert.equal(peixe.modo, 0);
  assert.ok(peixe.x > x);
});

test('buracos: só no gelo, com o limite do andar, 0,25 s entre avisos e 8 vivos', () => {
  assert.equal(partida({ gelo: () => false }).buracos.pedir('peixe'), false);
  const c = partida({ andar: { saltos: [[25, 1], [60, 3]] } });
  assert.equal(c.buracos.pedir('peixe'), false, 'antes de 0:25, nenhum');
  c.estado.noAndar = 25;
  assert.equal(c.buracos.pedir('peixe'), true);
  c.andar(0.3);
  assert.equal(c.buracos.pedir('peixe'), false, 'um por vez');
  c.estado.noAndar = 60;
  let maior = 0;
  let vivos = 0;
  c.andar(25, () => {
    c.buracos.pedir('peixe');
    maior = Math.max(maior, c.buracos.aCaminho);
    vivos = Math.max(vivos, c.horda.vivos.filter((e) => e.vivo && e.tipo === INIMIGOS.peixe).length);
  });
  assert.equal(maior, 3);
  assert.equal(vivos, 8);
  c.buracos.fechar();
  c.buracos.espera = 0;
  for (const e of c.horda.vivos) e.vivo = false;
  c.andar(3);
  assert.equal(c.buracos.pedir('peixe'), false, 'fechados');
  c.buracos.limpar();
  assert.equal(c.buracos.pedir('peixe'), true, 'o andar novo abre de novo');
});

test('a Ondina canta, puxa você até 34 px/s ao todo e junta a horda em volta dela', () => {
  const c = partida();
  for (const [x, y] of [[120, 10], [120, -10], [125, 0]]) Object.assign(c.surgir('ondina', 1, { x, y }), { espera: 0 });
  const longe = Object.assign(c.surgir('slimeGlacial', 1, { x: 190, y: 0 }), { velocidade: 0 });
  c.andar(2.5);
  assert.ok(Math.max(...c.jogador.empurroes) <= 34 + 1e-6 && Math.max(...c.jogador.empurroes) > 33);
  assert.ok(Math.hypot(longe.x - 122, longe.y) < 60, 'o comum foi puxado');
  assert.deepEqual([...new Set(c.dicasVistas)], ['ondina']);
  // Na neve, metade.
  const n = partida({ gelo: () => false });
  Object.assign(n.surgir('ondina', 1, { x: 120, y: 0 }), { espera: 0 });
  n.andar(1);
  assert.ok(Math.abs(Math.max(...n.jogador.empurroes) - 11) < 1e-6);
});

test('chegar perto cala o canto por 3 s e expõe a Ondina', () => {
  const c = partida();
  const e = Object.assign(c.surgir('ondina', 1, { x: 120, y: 0 }), { espera: 0 });
  c.andar(0.2);
  assert.equal(e.modo, 4);
  c.jogador.x = 85;
  c.andar(0.05);
  assert.equal(e.modo, 0);
  assert.equal(e.fragil, 0.25);
  c.jogador.x = e.x - 130;
  c.jogador.empurroes.length = 0;
  c.andar(2.8);
  assert.equal(c.jogador.empurroes.length, 0);
});

test('momentos acontecem uma vez, na hora, e pular deixa para trás os anteriores', () => {
  const momentos = [{ em: 2, tipo: 'veio', forma: 'trilho', dica: 'gelo' }, { em: 5, tipo: 'fila', id: 'slimeGlacial', quantos: 6 }, { em: 8, tipo: 'trio', elite: true, faixa: true }];
  const c = partida({ andar: { momentos } });
  c.andar(1.9);
  assert.equal(c.energia.cristais.length, 0);
  c.andar(1.5);
  assert.equal(c.energia.cristais.length, 8);
  assert.deepEqual(c.dicasVistas, ['gelo']);
  c.andar(2);
  assert.equal(c.nascidos.filter((id) => id === 'slimeGlacial').length, 6);
  c.andar(4);
  assert.equal(c.nascidos.filter((id) => id === 'lobo').length, 3);
  assert.equal(c.horda.vivos.filter((e) => e.elite).length, 1);
  assert.deepEqual(c.mundo.faixas, ['Alcateia']);
  c.andar(20);
  assert.equal(c.energia.cristais.length, 8);

  const p = partida({ andar: { momentos } });
  p.estado.noAndar = 7;
  p.momentos.pular(7);
  p.andar(3);
  assert.equal(p.energia.cristais.length, 0);
  assert.deepEqual([...new Set(p.nascidos)], ['lobo']);
});

test('os cristais do veio valem um décimo da barra ao todo', async () => {
  const { energiaParaSubir } = await import('../src/sistemas/niveis.js');
  const c = partida({ gelo: (x) => x > 0, andar: { momentos: [{ em: 0, tipo: 'veio', forma: 's' }] } });
  c.andar(1);
  const soma = c.energia.cristais.reduce((s, q) => s + q.valor, 0);
  assert.ok(Math.abs(soma - energiaParaSubir(5) * 0.1) < 1e-9);
  assert.ok(c.energia.cristais.every((q) => q.x > 0), 'o S vai para onde há gelo');
});

test('cardume: até 11 saltos em fila, com um vão de 90 px e um golpe na sua casa', () => {
  for (let v = 0; v < 40; v++) {
    const c = partida();
    c.momentos.cardume();
    const l = c.buracos.lista;
    assert.equal(l.length, 11);
    assert.ok(l.some((b) => Math.hypot(b.x, b.y) < 1), 'um deles é em você');
    let vao = 0;
    for (let i = 1; i < l.length; i++) vao = Math.max(vao, Math.hypot(l[i].x - l[i - 1].x, l[i].y - l[i - 1].y));
    assert.ok(vao - INIMIGOS.peixe.salto.raio * 2 >= 90, String(vao));
    const alvo = l[3];
    c.andar(2);
    assert.ok(Math.abs(alvo.px - alvo.x) < 1e-9, 'sobe e cai no mesmo lugar');
    assert.ok(c.horda.vivos.filter((e) => e.tipo === INIMIGOS.peixe).length <= 8);
  }
});

test('a sombra passa quantas vezes foi pedida, avisa 1,4 s e tira 40% dos comuns', () => {
  const c = partida({ andar: { momentos: [{ em: 0, tipo: 'sombra', vezes: 2, intervalo: 6 }] } });
  const comum = Object.assign(c.surgir('slimeGlacial', 100, { x: 20, y: 0 }), { velocidade: 0 });
  const elite = Object.assign(c.surgir('slimeGlacial', 100, { x: -30, y: 0 }, { elite: true }), { velocidade: 0 });
  const vistos = new Set();
  c.andar(14, () => { for (const p of c.perigos.lista) vistos.add(p); });
  assert.equal(vistos.size, 2);
  assert.ok([...vistos].every((p) => p.aviso === 1.4 && p.causa.nome === 'Sombra da Serpente'));
  const doLago = c.golpes.filter((g) => g.fonte === 'lago');
  assert.equal(doLago.length, 2);
  assert.ok(doLago.every((g) => g.e === comum && Math.abs(g.dano - comum.vidaMax * 0.4) < 1e-9));
  assert.equal(elite.vida, elite.vidaMax);
});

test('nada acontece durante a luta com o guardião, e a quietude termina nela', () => {
  const c = partida({ andar: { momentos: [{ em: 1, tipo: 'quietude', ronco: true, poeira: true, fecha: true }, { em: 3, tipo: 'cardume' }, { em: 4, tipo: 'trio' }] } });
  c.andar(1.5);
  assert.equal(c.momentos.quieto, true);
  assert.ok(c.chao.escuro > 0);
  assert.equal(c.buracos.pedir('peixe'), false);
  c.mundo.chefes.push({});
  c.andar(6);
  assert.equal(c.momentos.quieto, false);
  assert.equal(c.chao.escuro, 0);
  assert.equal(c.buracos.lista.length, 0);
  assert.deepEqual(c.nascidos, []);
  c.mundo.chefes.length = 0;
  c.mundo.vencido = true;
  c.andar(6);
  assert.deepEqual(c.nascidos, []);
});

test('com o surgimento desligado, os momentos se perdem em vez de caírem todos juntos depois', () => {
  const c = partida({ andar: { momentos: [{ em: 1, tipo: 'trio' }, { em: 2, tipo: 'fila', id: 'slimeGlacial', quantos: 6 }] } });
  c.teste = { semSurgir: true };
  c.andar(3);
  c.teste.semSurgir = false;
  c.andar(3);
  assert.deepEqual(c.nascidos, []);
});

test('o que não coube tenta de novo por alguns segundos', () => {
  let ha = false;
  const c = partida({ gelo: () => ha, andar: { saltos: [[0, 1]], momentos: [{ em: 0, tipo: 'solo', id: 'peixe' }] } });
  c.andar(2);
  assert.equal(c.buracos.lista.length, 0);
  ha = true;
  c.andar(0.5);
  assert.equal(c.buracos.lista.length, 1);
});
