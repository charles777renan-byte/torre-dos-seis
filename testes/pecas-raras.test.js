import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { addEventListener() {}, removeEventListener() {}, location: { search: '' } };
globalThis.document ??= { addEventListener() {} };
const { MODELOS, EFEITOS, MITICO, UNICO, SECRETO, NASCIDAS_MITICAS } = await import('../src/dados/equipamentos.js');
const { ICONES_DESENHADOS } = await import('../src/arte/icones.js');
const { PALETA } = await import('../src/arte/paleta.js');
const { SONS } = await import('../src/dados/sons.js');
const { DAS_PECAS } = await import('../src/dados/sonsDasPecas.js');
const { Dons } = await import('../src/entidades/Dons.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { dentroDoDesenho } = await import('../src/entidades/PecasMiticas.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const { comecarLuta, comecarAndar, premiosDoChefe } = await import('../src/sistemas/feitos.js');
const { levarRecusada, aplicarCarta } = await import('../src/sistemas/cartas.js');
const q = await import('../src/sistemas/equipamentos.js');
const treino = await import('../src/sistemas/treino.js');
const loja = await import('../src/sistemas/loja.js');

const NOVAS = { estelar: MITICO, desmedido: MITICO, dado: MITICO, prodigio: MITICO, goela: UNICO, ninho: UNICO, outroLado: UNICO, milNomes: SECRETO, horaParada: SECRETO, outraMao: SECRETO };
const nascidas = Object.keys(NOVAS).filter((id) => NOVAS[id] === MITICO);
const peca = (modelo, nivel = 1) => ({ n: 1, modelo, raridade: MODELOS[modelo].fixa, nivel, extra: null });
const perto = (a, b, folga = 1e-6) => assert.ok(Math.abs(a - b) < folga, `${a} ≠ ${b}`);

// ---------- Fichas ----------

test('cada raridade alta tem peça para os três espaços, com texto limpo e ícone próprio', () => {
  for (const r of [MITICO, UNICO, SECRETO]) assert.deepEqual([...new Set(Object.keys(NOVAS).filter((id) => NOVAS[id] === r).map((id) => MODELOS[id].espaco))].sort(), ['cajado', 'luvas', 'manto']);
  const vistos = Object.values(ICONES_DESENHADOS).map((m) => m.flat().join(''));
  for (const id of Object.keys(NOVAS)) {
    assert.equal(MODELOS[id].fixa, NOVAS[id]);
    for (const t of [MODELOS[id].nome, EFEITOS[id].texto, EFEITOS[id].segunda ?? '', MODELOS[id].pede ?? '', MODELOS[id].enigma ?? '', MODELOS[id].historia ?? '']) assert.ok(!/[—…]|\.\.\.|\.$/.test(t) && !/\b[A-ZÀ-Ü]{3,}\b/.test(t), t);
    const m = ICONES_DESENHADOS[MODELOS[id].icone];
    assert.ok(m?.length === 16 && m.every((l) => l.length === 16), id);
    const letras = m.flat().filter((c) => c !== '.');
    assert.ok(letras.length > 80 && letras.every((c) => PALETA[c] && !'456rRq'.includes(c)), id);
    assert.equal(vistos.filter((v) => v === m.flat().join('')).length, 1, id);
  }
  for (const id of nascidas) assert.equal(q.donsDaPeca(peca(id)).length, 3, 'efeito, segunda parte e peça viva');
  for (const nome of Object.keys(DAS_PECAS)) assert.ok(SONS[nome], nome);
});

test('as que nascem Míticas crescem com os guardiões e ocupam o lugar de nenhuma Única', () => {
  const p = q.colecaoInicial();
  const [a, b] = [q.receberFeitaAMao(p, 'estelar'), q.receberFeitaAMao(p, 'ninho')];
  assert.equal(a.raridade, MITICO);
  assert.ok(q.equipar(p, a.n, 'asahi') && q.equipar(p, b.n, 'asahi'));
  assert.deepEqual(q.equipadas(p, 'asahi').map((x) => x.modelo), ['estelar', 'ninho', 'ferreiro']);
  assert.ok(q.forcaDoEfeito(a, 5) > q.forcaDoEfeito(a) * 1.49);
  assert.equal(q.vender(p, a.n), 0);
  assert.equal(q.receberFeitaAMao(p, 'estelar'), null);
  const lida = q.lerColecao({ ...p, semMitica: 4, pecas: [...p.pecas, { ...a, n: 90 }, { n: 91, modelo: 'dado', raridade: 0, nivel: 1 }] });
  assert.equal(lida.pecas.length, p.pecas.length, 'cópia e raridade impossível saem');
  assert.equal(lida.semMitica, 4);
});

test('um guardião do andar 5 em diante pode trazer uma; depois de seis sem nenhuma, é certa', () => {
  const p = q.colecaoInicial();
  for (const id of q.modelosDe('asahi')) q.novaPeca(p, id);
  const veio = (o) => o.filter((x) => MODELOS[x.modelo].fixa);
  for (let i = 0; i < 300; i++) assert.equal(veio(q.ofertaDoChefe(4, p, 'asahi')).length, 0);
  let n = 0;
  for (let i = 0; i < 2000; i++) { const v = veio(q.ofertaDoChefe(9, p, 'asahi')); assert.ok(v.length <= 1 && v.every((x) => x.raridade === MITICO)); n += v.length; }
  assert.ok(n > 230 && n < 420, `${n} em 2000`);
  const simples = ['raiz', 'musgo', 'escriba'].map((modelo) => ({ n: 0, modelo, raridade: 0, nivel: 1, extra: null }));
  q.receber(p, simples, 0, 4);
  assert.ok(!p.semMitica, 'as Ruínas não contam');
  for (let i = 0; i < NASCIDAS_MITICAS.protegida; i++) q.receber(p, simples, 0, 6);
  for (const falta of [4, 3, 2, 1]) {
    p.semMitica = NASCIDAS_MITICAS.protegida;
    const o = q.ofertaDoChefe(6, p, 'asahi');
    const [m] = veio(o);
    assert.ok(m, `faltam ${falta}`);
    q.receber(p, o, o.indexOf(m), 6);
    assert.equal(p.semMitica, 0);
  }
  p.semMitica = 99;
  assert.equal(veio(q.ofertaDoChefe(12, p, 'asahi')).length, 0, 'quem tem todas não vê outra');
});

test('nenhuma sai na loja; na sala de testes, tudo menos as Secretas', () => {
  for (let i = 0; i < 300; i++) { const p = q.colecaoInicial(); const l = loja.lojaNova(); loja.novaVitrine(p, l, { heroi: 'asahi', livres: ['asahi'], andar: 4, bloco: 3 }); assert.ok(l.vitrine.every((o) => !NOVAS[o.modelo])); }
  assert.deepEqual(treino.pecasDoTreino('nascidas', 'nagi', null).map((x) => x.modelo), ['estelar', 'desmedido', 'dado']);
  const vistas = new Set();
  for (let e = 'nenhuma', i = 0; i < 14; i++) { e = treino.girarRaras(e); for (const x of treino.pecasDoTreino(e, 'nagi', null)) vistas.add(x.modelo); }
  assert.deepEqual(Object.keys(MODELOS).filter((id) => MODELOS[id].fixa && !vistas.has(id)).map((id) => MODELOS[id].fixa), Array(6).fill(SECRETO));
});

test('as três Únicas pedem o que está escrito', () => {
  const e = criarEstado();
  const luta = (f) => { comecarLuta(e); Object.assign(e.feitos, f); };
  luta({ esquivas: 3 }); assert.ok(premiosDoChefe('reflexo', e, 100).includes('outroLado'));
  luta({ esquivas: 4 }); assert.ok(!premiosDoChefe('reflexo', e, 100).includes('outroLado'));
  luta({ tombos: 1, golpesDoChefe: 3 }); assert.ok(premiosDoChefe('verme', e, 100).includes('goela'));
  luta({ tombos: 0 }); assert.ok(!premiosDoChefe('verme', e, 100).includes('goela'));
  luta({ tombos: 1, golpesDoChefe: 4 }); assert.ok(!premiosDoChefe('verme', e, 100).includes('goela'));
  luta({}); assert.ok(premiosDoChefe('fenix', e, 100).includes('ninho'));
  luta({ chocou: 1 }); assert.ok(!premiosDoChefe('fenix', e, 100).includes('ninho'));
  assert.ok(!premiosDoChefe('golem', e, 100).some((id) => ['goela', 'ninho', 'outroLado'].includes(id)));
});

// ---------- Na luta ----------

function palco(...ids) {
  const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => imagem) });
  const pecas = ids.map((id) => (typeof id === 'string' ? peca(id) : id));
  const estado = criarEstado();
  estado.equipamento = q.bonusDe(pecas);
  estado.vida = 100;
  const cena = {
    add: { image: () => imagem, graphics: () => imagem, bitmapText: () => imagem, rectangle: () => imagem }, pecas, aliados: [], atuais: { dano: 1, area: 1, efeitos: 1 }, atributos: { vidaMax: 100 }, estado, danos: [], curado: 0, energiaExtra: 0, puxou: 0,
    efeitos: new Proxy({ luz: { explode() {} } }, { get: (o, k) => o[k] ?? (() => {}) }), energia: { atrairTudo() { cena.puxou++; } },
    jogador: { x: 0, y: 0, vx: 0, andado: 0, dir: { x: 0, y: 0 }, rumo: { x: 1, y: 0 }, olhar: 1, invulneravel: 0, ferido: 0, get parada() { return !this.dir.x && !this.dir.y; }, devolverEsquiva() {} },
    curarPontos(v) { cena.curado += v; },
    danificar(e, dano, fonte) { if (!e.vivo) return; assert.ok(!cena.dentro, 'ninguém é ferido no meio de uma busca'); cena.danos.push({ e, dano, fonte }); e.vida -= dano; if (e.vida <= 0) { e.vivo = false; cena.dons.aoAbater(e); } },
  };
  const busca = (serve) => (fn) => { assert.ok(!cena.dentro, 'uma busca não começa dentro de outra'); cena.dentro = true; for (const e of cena.horda.lista) if (e.vivo && serve(e)) fn(e); cena.dentro = false; };
  cena.horda = {
    lista: [], presos: [], noCirculo: (x, y, r, fn) => busca((e) => Math.hypot(e.x - x, e.y - y) <= r + e.raio)(fn), naFaixa: (x1, y1, x2, y2, l, fn) => busca((e) => { const t = Math.max(0, Math.min(1, ((e.x - x1) * (x2 - x1) + (e.y - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2 || 1))); return Math.hypot(e.x - x1 - (x2 - x1) * t, e.y - y1 - (y2 - y1) * t) <= l / 2 + e.raio; })(fn),
    maisDenso: () => cena.horda.lista.find((e) => e.vivo) ?? null, congelar: (e, t) => cena.horda.presos.push([e, t]), queimar() {}, tontear() {}, puxar() {},
  };
  const dons = cena.dons = new Dons(cena);
  return {
    cena, dons, j: cena.jogador, estado,
    por: (x, y = 0, extra = {}) => { const e = { x, y, vivo: true, serie: cena.horda.lista.length + 1, raio: 6, elite: false, tipo: {}, vida: 1e6, vidaMax: 100, ...extra }; cena.horda.lista.push(e); return e; },
    andar: (t, passo = 0) => { for (let i = 0; i < Math.round(t * 60); i++) { estado.tempo += 1 / 60; cena.jogador.andado = passo; dons.avancar(1 / 60); dons.desenhar(estado.tempo); } },
  };
}
const de = (p, id) => p.cena.danos.filter((d) => d.fonte === `peca_${id}`);

test('sem as peças, nada é criado', () => {
  const p = palco();
  assert.equal(p.dons.listaDeRaras.length, 0);
  assert.deepEqual([p.dons.tamanho, p.dons.pressa, p.dons.ritmoDoTempo(1), p.dons.atropela({}), p.dons.emprestada], [1, 1, 1, false, null]);
});

test('Constelação: seis estrelas longe uma da outra, e só quem está dentro do desenho queima', () => {
  assert.ok(dentroDoDesenho(5, 5, [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }]) && !dentroDoDesenho(15, 5, [{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 }]));
  const p = palco('estelar');
  const d = EFEITOS.estelar;
  const [dentro, fora] = [p.por(0, 0), p.por(150, 0)];
  const cair = (x, y) => { for (let i = 0; i < d.abates; i++) p.dons.aoAbater({ x, y, tipo: {} }); p.andar(d.entre + 0.02); };
  cair(100, 0); cair(104, 0);
  assert.equal(p.dons.raras.estelar.n, 1, 'a segunda caiu em cima da primeira');
  for (let i = 1; i < 6; i++) cair(Math.cos((i / 6) * Math.PI * 2) * 100, Math.sin((i / 6) * Math.PI * 2) * 100);
  p.andar(d.liga + 0.05);
  assert.deepEqual([de(p, 'estelar').some((x) => x.e === dentro), de(p, 'estelar').some((x) => x.e === fora)], [true, false]);
  p.andar(1.2);
  assert.equal(p.dons.raras.estelar.n, 0, 'o céu recomeça');
});

test('Constelação: as estrelas que ficaram para trás se apagam', () => {
  const p = palco('estelar');
  for (let i = 0; i < 8; i++) p.dons.aoAbater({ x: 50, y: 0, tipo: {} });
  assert.equal(p.dons.raras.estelar.n, 1);
  p.j.x = 900; p.andar(0.1);
  assert.equal(p.dons.raras.estelar.n, 0);
});

test('Grande Demais: dobra de tamanho, pisa forte, os comuns não ferem, e depois descansa', () => {
  const p = palco('desmedido');
  const d = EFEITOS.desmedido;
  const e = p.por(20);
  const matar = (n) => { for (let i = 0; i < n; i++) p.dons.aoAbater({ x: 0, y: 0, tipo: {} }); };
  matar(d.abates - 1); assert.ok(!p.dons.atropela(e));
  matar(1); p.andar(1, 2);
  assert.ok(p.dons.atropela(e));
  perto(p.dons.tamanho, 2);
  assert.ok(de(p, 'desmedido').length >= 2);
  let feriu = 0;
  const horda = { cena: { dons: p.dons, jogador: { ferir() { feriu++; } } } };
  Horda.prototype.encostar.call(horda, { elite: false, manso: 0, tipo: {} }, 5);
  assert.equal(feriu, 0);
  Horda.prototype.encostar.call(horda, { elite: true, manso: 0, tipo: {} }, 5);
  assert.equal(feriu, 1, 'elites ainda ferem');
  p.andar(d.dura);
  assert.ok(!p.dons.atropela(e));
  perto(p.dons.tamanho, 1);
  matar(200); assert.ok(!p.dons.atropela(e), 'ainda descansa');
  p.andar(d.espera); matar(d.abates); assert.ok(p.dons.atropela(e));
});

test('Sorte Lançada: cada face faz o que diz, e dois iguais valem em dobro', (t) => {
  const d = EFEITOS.dado;
  const lancar = (a, b) => {
    const p = palco('dado'); const e = p.por(30);
    let n = 0; t.mock.method(Math, 'random', () => ((n++ % 2 ? b : a) - 0.5) / 6);
    p.andar(d.espera / 2 + 1.5); t.mock.restoreAll();
    return { ...p, e };
  };
  const vento = lancar(1, 1); const misto = lancar(1, 3);
  perto(de(vento, 'dado')[0].dano, de(misto, 'dado')[0].dano * 2);
  assert.equal(misto.cena.puxou, 1); assert.ok(misto.cena.energiaExtra > 0);
  const cura = lancar(4, 2); assert.ok(cura.cena.curado >= d.cura && cura.cena.horda.presos.length === 1);
  const furia = lancar(5, 5); const atuais = { dano: 1 }; furia.dons.noInstante(atuais);
  perto(atuais.dano, 1 + d.furia * 2 * furia.dons.efeitos.dado.forca);
  const tudo = lancar(6, 3);
  assert.ok(de(tudo, 'dado').length && tudo.cena.curado && tudo.cena.horda.presos.length && tudo.cena.puxou === 2 && tudo.dons.raras.dado.furia > 0);
});

test('Manto do Prodígio: a mana vale pelo menos 40% a mais, e subir de nível puxa a mana e solta a onda', () => {
  const uma = q.bonusDe([peca('prodigio')]).mana;
  assert.ok(uma >= 0.4 && uma < 0.6, `${uma}`);
  assert.ok(uma > q.bonusDe([{ n: 1, modelo: 'aprendiz', raridade: MITICO, nivel: 1, extra: null }]).mana * 4, 'bem acima das Luvas de Aprendiz');
  const p = palco('prodigio');
  const [perto1, longe] = [p.por(60), p.por(400)];
  p.andar(1);
  assert.equal(p.cena.puxou, 0);
  p.dons.aoSubirDeNivel(); p.andar(0.1);
  assert.equal(p.cena.puxou, 1);
  assert.deepEqual(de(p, 'prodigio').map((x) => x.e), [perto1]);
  assert.ok(longe.vivo);
  p.andar(1); assert.equal(p.cena.puxou, 1, 'uma onda por vez');
});

test('Berço de Cinzas: com pouca vida o golpe vira ovo; ele protege, choca, cura e só volta depois', () => {
  const p = palco('ninho');
  const d = EFEITOS.ninho;
  const e = p.por(40);
  p.estado.vida = 31; p.dons.aoSofrer({}); p.andar(0.1);
  assert.ok(!p.dons.raras.ninho.t, 'acima do limite, nada');
  p.estado.vida = 0; p.dons.aoSofrer({}); assert.ok(!p.dons.raras.ninho.t, 'quem já caiu não volta');
  p.estado.vida = 20; p.dons.aoSofrer({}); p.andar(1);
  assert.ok(p.j.invulneravel > 0 && !de(p, 'ninho').length);
  p.andar(1.1);
  assert.equal(de(p, 'ninho')[0].e, e); perto(p.cena.curado, 100 * d.cura);
  p.dons.aoSofrer({}); assert.ok(!p.dons.raras.ninho.t, 'volta em um minuto');
  p.andar(d.espera); p.dons.aoSofrer({}); assert.ok(p.dons.raras.ninho.t > 0);
});

test('Linha do Espelho: o reflexo fica do outro lado, e a luz corta quem está entre vocês', () => {
  const p = palco('outroLado');
  const d = EFEITOS.outroLado;
  p.andar(d.espera / 3 + 0.05);
  const m = p.dons.raras.outroLado;
  assert.ok(m.t > 0);
  perto(m.x, d.frente); perto(m.outro.x, d.frente * 2);
  const [no, fora] = [p.por(80), p.por(80, 60)];
  p.andar(1);
  assert.ok(de(p, 'outroLado').filter((x) => x.e === no).length >= 4 && !de(p, 'outroLado').some((x) => x.e === fora));
  p.j.x = d.frente; p.j.y = -100; p.andar(0.05);
  perto(m.outro.y, 100);
  p.j.x = -900; p.andar(0.05);
  assert.equal(m.t, 0, 'longe demais, ele quebra');
});

test('Fome de Pedra: engole até dez comuns; elites e chefes só levam a mordida', () => {
  const p = palco('goela');
  const d = EFEITOS.goela;
  for (let i = 0; i < 13; i++) p.por(i, 0, { vida: 5000, vidaMax: 5000 });
  const elite = p.por(0, 5, { elite: true }); const chefe = p.por(0, 8, { tipo: { chefe: true } });
  p.andar(d.espera / 2 + d.aviso + 0.1);
  assert.equal(p.cena.horda.lista.filter((e) => !e.vivo).length, d.quantos);
  for (const e of [elite, chefe]) perto(de(p, 'goela').find((x) => x.e === e).dano, d.dano);
  const vazio = palco('goela'); vazio.por(0); vazio.andar(12);
  assert.equal(de(vazio, 'goela').length, 0, 'um só não vale a fome dela');
});

test('cada Única combina com uma fusão', async () => {
  const { FUSOES } = await import('../src/dados/fusoes.js');
  for (const id of ['ninho', 'outroLado', 'goela']) assert.ok(EFEITOS[id].texto.includes(FUSOES[EFEITOS[id].fusao].nome), id);
  const p = palco('goela'); p.estado.poderes = { vazio: 1 };
  for (let i = 0; i < 20; i++) p.por(i, 0, { vida: 5000, vidaMax: 5000 });
  p.andar(EFEITOS.goela.espera / 2 + 1);
  assert.equal(p.cena.horda.lista.filter((e) => !e.vivo).length, 16);
  const n = palco('ninho'); n.estado.poderes = { brasaEterna: 1 }; n.estado.vida = 20; n.dons.aoSofrer({});
  assert.equal(n.dons.raras.ninho.espera, 40);
  const l = palco('outroLado'); l.estado.poderes = { prisma: 1 }; l.andar(4.1);
  assert.ok(l.dons.raras.outroLado.t > 8.5);
});

test('Nome Emprestado: vem uma magia que você não tem, e ela vai embora', () => {
  const p = palco('milNomes');
  const d = EFEITOS.milNomes;
  p.estado.poderes = { fogo: 3, gelo: 2 };
  const vistas = new Set();
  let com = 0;
  for (let i = 0; i < 400; i++) { p.andar(0.25); const e = p.dons.emprestada; if (e) { com++; vistas.add(e.id); assert.ok(!p.estado.poderes[e.id] && e.nivel >= d.nivel && e.nivel <= 5); } }
  assert.ok(vistas.size >= 3 && Math.abs(com / 400 - d.dura / d.espera) < 0.12, `${vistas.size}, ${com}`);
  assert.deepEqual(Object.keys(p.estado.poderes), ['fogo', 'gelo'], 'não ocupa espaço');
});

test('Hora Parada: parar segura o tempo por três segundos, e correr devolve o fôlego', () => {
  const p = palco('horaParada');
  const d = EFEITOS.horaParada;
  const viver = (t) => { let lento = 0; for (let i = 0; i < Math.round(t * 60); i++) if (p.dons.ritmoDoTempo(1 / 60) < 1) lento += 1 / 60; return lento; };
  p.j.dir.x = 1; assert.equal(viver(1), 0);
  p.j.dir.x = 0; perto(viver(6), d.dura, 0.1);
  assert.equal(p.dons.pressa, 1, 'sem fôlego, tudo volta ao normal');
  assert.equal(viver(3), 0, 'ficar no lugar não devolve nada');
  p.j.dir.x = 1; viver(d.enche); p.j.dir.x = 0; viver(1);
  perto(p.dons.pressa, 1 / d.ritmo);
});

test('Duas Escolhas: a cada quatro cartas, uma recusada que ainda cabe vem junto', () => {
  const e = criarEstado();
  e.equipamento = q.bonusDe([peca('outraMao')]);
  e.poderes = { fogo: 1, gelo: 1, raio: 1, vento: 1 };
  const mao = () => ['fogo', 'gelo', 'agua'].map((id) => ({ tipo: 'poder', id, nivel: (e.poderes[id] ?? 0) + 1 }));
  for (let i = 1; i < EFEITOS.outraMao.cada; i++) { const m = mao(); if (m[0].nivel <= 5) aplicarCarta(e, m[0]); e.poderes.fogo = 1; assert.equal(levarRecusada(e, m, 0), null); }
  const m = mao(); aplicarCarta(e, m[0]);
  assert.equal(levarRecusada(e, m, 0)?.id, 'gelo', 'a água não cabe: os quatro espaços estão cheios');
  assert.equal(e.poderes.gelo, 2);
  const sem = criarEstado();
  for (let i = 0; i < 20; i++) assert.equal(levarRecusada(sem, mao(), 0), null);
});

test('o andar conta o maior tempo sem se mover, e recomeça no seguinte', () => {
  const p = palco();
  p.andar(3); assert.ok(!p.estado.feitos.andou && !p.estado.feitos.imovel, 'antes do primeiro passo não vale');
  p.j.dir.x = 1; p.andar(1); p.j.dir.x = 0; p.andar(0.5); p.j.dir.x = 1; p.andar(1);
  perto(p.estado.feitos.imovel, 0.5, 0.02);
  comecarAndar(p.estado); assert.equal(p.estado.feitos.imovel, 0);
});
