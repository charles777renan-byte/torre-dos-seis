import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { MODELOS, EFEITOS, RARO, EPICO, LENDARIO, MITICO } = await import('../src/dados/equipamentos.js');
const { elementosDaFonte } = await import('../src/dados/impacto.js');
const { ICONES_DESENHADOS } = await import('../src/arte/icones.js');
const { PALETA } = await import('../src/arte/paleta.js');
const { pontosDaForja } = await import('../src/arte/efeitosDaForja.js');
const { larguraDe } = await import('../src/arte/fonte.js');
const { Dons } = await import('../src/entidades/Dons.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const q = await import('../src/sistemas/equipamentos.js');
const l = await import('../src/sistemas/loja.js');

const perto = (a, b, folga = 1e-9) => assert.ok(Math.abs(a - b) < folga, `${a} ≠ ${b}`);
const peca = (modelo, raridade = 0, nivel = 1) => ({ n: 1, modelo, raridade, nivel, extra: null });
const NOVAS = ['pavio', 'fuligem'];

// ---------- Fichas ----------

test('as duas peças: números do desenho, preço que cai no Raro e some no Lendário', () => {
  assert.deepEqual(q.descreverPeca(peca('pavio')).linhas, ['+6% de dano']);
  assert.equal(q.descreverPeca(peca('pavio')).preco, '-6% de raio de coleta');
  assert.deepEqual(q.descreverPeca(peca('fuligem')).linhas, ['-5% de dano recebido']);
  assert.equal(q.descreverPeca(peca('fuligem')).preco, '-3% de velocidade');
  for (const id of NOVAS) {
    assert.equal(q.descreverPeca(peca(id, LENDARIO)).preco, '');
    assert.deepEqual([RARO, EPICO, LENDARIO, MITICO].map((r) => q.donsDaPeca(peca(id, r)).length), [0, 1, 2, 3]);
    for (const heroi of ['asahi', 'nagi', 'setsu']) assert.ok(q.podeVestir(peca(id), heroi));
    assert.deepEqual(elementosDaFonte(`peca_${id}`), ['fogo']);
    for (const t of [EFEITOS[id].texto, EFEITOS[id].segunda, MODELOS[id].nome]) assert.ok(!/[—…]|\.\.\.|\.$/.test(t) && !/\b[A-ZÀ-Ü]{3,}\b/.test(t), t);
    assert.ok(larguraDe(MODELOS[id].nome) <= larguraDe('Luvas de Colecionadora'));
  }
  const soma = (id) => q.bonusDe([peca(id, RARO)]);
  perto(soma('pavio').dano, 0.06 * 1.3); perto(soma('pavio').coleta, -0.03);
  perto(soma('fuligem').defesa, -0.05 * 1.3); perto(soma('fuligem').velocidade, -0.015);
});

test('os ícones são dois desenhos novos, cheios, sem rosa de perigo e sem o vermelho dos heróis', () => {
  const vistos = Object.entries(ICONES_DESENHADOS).map(([, m]) => m.flat().join(''));
  for (const id of NOVAS) {
    const m = ICONES_DESENHADOS[MODELOS[id].icone];
    assert.ok(m && m.length === 16 && m.every((linha) => linha.length === 16), id);
    const letras = m.flat().filter((c) => c !== '.');
    assert.ok(letras.length > 80 && letras.every((c) => PALETA[c] && !'456rRq'.includes(c)), id);
    assert.equal(vistos.filter((v) => v === m.flat().join('')).length, 1);
  }
  const folhas = Object.fromEntries(pontosDaForja().map((f) => [f.solta, f]));
  assert.equal(folhas.pavio_aceso.quadros.length, 4);
  assert.equal(folhas.poca_fuligem.quadros.length, 4);
});

test('só caem da Forja em diante, e depois em todos os blocos', () => {
  const p = q.colecaoInicial();
  const saem = (andar) => { const s = new Set(); for (let i = 0; i < 700; i++) for (const o of q.ofertaDoChefe(andar, p, 'ninguem')) s.add(o.modelo); return s; };
  for (const andar of [1, 4, 5, 8]) assert.ok(!NOVAS.some((id) => saem(andar).has(id)), `andar ${andar}`);
  for (const andar of [9, 12, 13, 20]) assert.ok(NOVAS.every((id) => saem(andar).has(id)), `andar ${andar}`);
});

test('na loja, só para quem já abriu a Forja', () => {
  const vitrines = (quem) => { const s = new Set(); for (let i = 0; i < 500; i++) { const p = q.colecaoInicial(); const loja = l.lojaNova(); l.novaVitrine(p, loja, { heroi: 'asahi', livres: ['asahi'], andar: 4, ...quem }); for (const o of loja.vitrine) s.add(o.modelo); } return s; };
  for (const bloco of [1, 2]) assert.ok(!NOVAS.some((id) => vitrines({ bloco }).has(id)), `bloco ${bloco}`);
  assert.ok(NOVAS.every((id) => vitrines({ bloco: 3 }).has(id)));
});

test('na sala de testes, as duas se vestem juntas, lendárias, em qualquer herói', async () => {
  const { pecasDoTreino, PECAS_NO_TREINO } = await import('../src/sistemas/treino.js');
  assert.ok(PECAS_NO_TREINO.forja);
  for (const h of ['asahi', 'setsu']) assert.deepEqual(pecasDoTreino('forja', h, null).map((p) => [p.modelo, p.raridade]), NOVAS.map((id) => [id, LENDARIO]));
});

// ---------- Na luta ----------

/** Luta de mentira. "danos" guarda cada golpe que as peças deram; quem zera a vida cai pelo caminho de sempre. */
function palco(...pecas) {
  const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => imagem) });
  const estado = criarEstado();
  estado.equipamento = q.bonusDe(pecas);
  estado.vida = 50;
  const cena = {
    add: { image: () => imagem, graphics: () => imagem }, pecas, aliados: [], atuais: { dano: 1, area: 1, efeitos: 1 }, estado, danos: [], buscas: 0, curado: 0,
    efeitos: new Proxy({ luz: { explode() {} } }, { get: (o, k) => o[k] ?? (() => {}) }),
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, rumo: { x: 1, y: 0 }, olhar: 1, esperaEsquiva: 2, parada: true, devolverEsquiva() {} },
    curarPontos(v) { cena.curado += v; },
    danificar(e, dano, fonte) {
      if (!e.vivo) return;
      assert.ok(!cena.dentro, 'ninguém é ferido no meio de uma busca');
      cena.danos.push({ e, dano, fonte });
      e.vida -= dano;
      if (e.vida <= 0) { e.vivo = false; cena.dons.aoAbater(e); }
    },
  };
  cena.horda = { lista: [], noCirculo(x, y, r, fn) { assert.ok(!cena.dentro, 'uma busca não começa dentro de outra'); cena.dentro = true; cena.buscas++; for (const e of this.lista) if (e.vivo && Math.hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); cena.dentro = false; } };
  const dons = cena.dons = new Dons(cena);
  return {
    cena, dons, j: cena.jogador,
    por: (x, y = 0, extra = {}) => { const e = { x, y, vivo: true, serie: cena.horda.lista.length + 1, raio: 6, elite: false, tipo: {}, vida: 1e6, vidaMax: 100, ...extra }; cena.horda.lista.push(e); return e; },
    cai: (n, x = 0, y = 0) => { for (let i = 0; i < n; i++) dons.aoAbater({ x, y, tipo: {} }); },
    andar: (t) => { for (let i = 0; i < Math.round(t * 60); i++) { estado.tempo += 1 / 60; dons.avancar(1 / 60); dons.desenhar(estado.tempo); } },
  };
}
const pavio = EFEITOS.pavio;

test('Pavio Curto: depois de 40 abates, o próximo a cair explode, e a conta recomeça', () => {
  const nada = palco(peca('pavio', RARO));
  nada.por(110); nada.cai(90, 100); nada.andar(0.3);
  assert.equal(nada.cena.danos.length, 0, 'antes do Épico não há efeito');
  const p = palco(peca('pavio', EPICO));
  const alvo = p.por(110); const longe = p.por(300);
  p.cai(40, 100); p.andar(0.3);
  assert.equal(p.cena.danos.length, 0, 'o quadragésimo só acende o pavio');
  assert.ok(p.dons.daForja.pronto);
  p.cai(1, 100); p.andar(0.3);
  assert.deepEqual(p.cena.danos.map((d) => [d.e === alvo, d.fonte]), [[true, 'peca_pavio']]);
  assert.ok(longe.vida === 1e6 && !p.dons.daForja.pronto);
  p.cai(39, 100); p.andar(0.3);
  assert.equal(p.cena.danos.length, 1);
  p.cai(2, 100); p.andar(0.3);
  assert.equal(p.cena.danos.length, 2);
});

test('a explosão nunca é inútil: comuns perdem ao menos um terço da vida; elites e chefes, o dano da peça', () => {
  const p = palco(peca('pavio', EPICO));
  const comum = p.por(10, 0, { vidaMax: 3000 }); const elite = p.por(-10, 0, { vidaMax: 3000, elite: true }); const chefe = p.por(0, 10, { vidaMax: 90000, tipo: { chefe: true } });
  const some = p.por(0, -10, { intocavel: true });
  p.cai(41); p.andar(0.2);
  const em = (e) => p.cena.danos.find((d) => d.e === e)?.dano;
  perto(em(comum), 3000 * pavio.daVida);
  perto(em(elite), pavio.dano); perto(em(chefe), pavio.dano);
  assert.equal(em(some), undefined);
});

test('no Lendário, até três vizinhos ficam com o pavio aceso, estouram menores e não acendem mais ninguém', () => {
  const e = palco(peca('pavio', EPICO));
  for (const x of [20, 30, 40, 50]) e.por(x);
  e.cai(41); e.andar(2);
  assert.equal(e.cena.danos.length, 4, 'no Épico, uma explosão só');
  const p = palco(peca('pavio', LENDARIO));
  const [a, b, c, d] = [20, 30, 40, 90].map((x) => p.por(x));
  const chefe = p.por(5, 5, { tipo: { chefe: true } });
  p.cai(41); p.andar(0.1);
  const acesos = p.dons.daForja.bombas.filter((o) => o.t >= 0).map((o) => o.e);
  assert.equal(acesos.length, 3);
  assert.ok([a, b, c].every((o) => acesos.includes(o)) && !acesos.includes(d) && !acesos.includes(chefe));
  const antes = p.cena.danos.length;
  p.andar(2);
  assert.ok(p.cena.danos.length > antes);
  assert.ok(p.dons.daForja.bombas.every((o) => o.t < 0), 'a cadeia acaba');
  const maior = p.cena.danos.filter((o) => o.e === chefe).map((o) => o.dano);
  assert.ok(maior.slice(1).every((v) => v < maior[0]));
});

test('quem cai com o pavio aceso explode na hora, onde caiu; o lugar dele na horda pode ser de outro', () => {
  const p = palco(peca('pavio', LENDARIO));
  const [a, b] = [p.por(20), p.por(40)];
  p.cai(41); p.andar(0.1);
  const n = p.cena.danos.length;
  a.vivo = false; a.x = 9999; b.serie = 77; b.x = -9999;
  p.andar(0.05);
  assert.ok(p.dons.daForja.bombas.every((o) => o.t < 0));
  assert.equal(p.cena.danos.length, n, 'as explosões foram onde eles estavam, e lá não há mais ninguém');
});

test('uma horda inteira caindo de uma vez não estoura tudo no mesmo quadro', () => {
  const p = palco(peca('pavio', MITICO));
  for (let i = 0; i < 300; i++) p.por((i % 20) * 6 - 60, Math.floor(i / 20) * 6 - 45);
  p.cai(400);
  let mais = 0;
  for (let i = 0; i < 180; i++) { const antes = p.cena.buscas; p.andar(1 / 60); mais = Math.max(mais, p.cena.buscas - antes); }
  assert.ok(mais <= 4, `${mais} buscas num quadro`);
  assert.ok(p.dons.daForja.bombas.length === 8);
});

const fuligem = EFEITOS.fuligem;

test('Casca Quente: cada golpe deixa uma poça que ferve por 4 s, só na horda', () => {
  const sem = palco(peca('fuligem', RARO));
  sem.por(10); sem.dons.aoSofrer({}); sem.andar(1);
  assert.equal(sem.cena.danos.length, 0);
  const p = palco(peca('fuligem', EPICO));
  const dentro = p.por(20); const fora = p.por(120); const chefe = p.por(0, 30, { tipo: { chefe: true } });
  p.dons.aoSofrer({});
  p.j.x = 400; // a poça fica onde você foi atingido
  p.andar(6);
  const em = (e) => p.cena.danos.filter((d) => d.e === e);
  assert.equal(em(dentro).length, Math.round(fuligem.dura / fuligem.ritmo));
  assert.equal(em(chefe).length, em(dentro).length);
  assert.equal(em(fora).length, 0);
  perto(em(dentro)[0].dano, fuligem.dano);
  assert.equal(em(dentro)[0].fonte, 'peca_fuligem');
  assert.equal(p.cena.curado, 0, 'a cura é só do Lendário');
  assert.equal(p.cena.estado.vida, 50);
});

test('no máximo três poças: a quarta toma o lugar da mais velha', () => {
  const p = palco(peca('fuligem', EPICO));
  for (let i = 0; i < 5; i++) { p.j.x = i * 200; p.dons.aoSofrer({}); p.andar(0.5); }
  const acesas = p.dons.daForja.pocas.filter((o) => o.t > 0).map((o) => o.x).sort((a, b) => a - b);
  assert.deepEqual(acesas, [400, 600, 800]);
  p.dons.daForja.limpar();
  assert.ok(p.dons.daForja.pocas.every((o) => !o.t));
});

test('no Lendário, ficar perto recupera 1 de vida por segundo, sem dobrar com duas poças', () => {
  const p = palco(peca('fuligem', LENDARIO));
  p.dons.aoSofrer({}); p.dons.aoSofrer({});
  p.andar(3);
  perto(p.cena.curado, 3, 0.05);
  p.j.x = fuligem.raio + fuligem.perto + 5;
  p.andar(0.5);
  perto(p.cena.curado, 3, 0.05);
  p.j.x = 0; p.andar(4);
  assert.ok(p.cena.curado < 3.6, 'a poça apagou');
});

test('sem as peças, nada roda e nada quebra', () => {
  const p = palco();
  p.por(10); p.cai(200); p.dons.aoSofrer({}); p.andar(1);
  assert.equal(p.cena.danos.length, 0);
  assert.equal(p.cena.buscas, 0);
});
