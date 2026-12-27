import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
const { MODELOS, EFEITOS, RARIDADES, RARO, EPICO, LENDARIO, MITICO } = await import('../src/dados/equipamentos.js');
const { SONS, LUGARES, variacoes } = await import('../src/dados/sons.js');
const { MUSICA } = await import('../src/dados/musica.js');
const { DICAS } = await import('../src/dados/dicas.js');
const { fabricar, sonoridade, TAXA } = await import('../src/som/oficina.js');
const { ICONES_DESENHADOS } = await import('../src/arte/icones.js');
const { PINTORES_DE_RUPTURA } = await import('../src/arte/iconesDeRuptura.js');
const { PALETA } = await import('../src/arte/paleta.js');
const { RUPTURAS, BRILHO } = await import('../src/dados/rupturas.js');
const { PISTA } = await import('../src/dados/gelo.js');
const { deslizarEm } = await import('../src/sistemas/som.js');
const { agendarPasso } = await import('../src/sistemas/musica.js');
const { Dons } = await import('../src/entidades/Dons.js');
const { Horda } = await import('../src/entidades/Horda.js');
const { criarEstado } = await import('../src/sistemas/estado.js');
const { larguraDe } = await import('../src/arte/fonte.js');
const q = await import('../src/sistemas/equipamentos.js');
const l = await import('../src/sistemas/loja.js');

const perto = (a, b, folga = 1e-9) => assert.ok(Math.abs(a - b) < folga, `${a} ≠ ${b}`);
const peca = (modelo, raridade = 0, nivel = 1) => ({ n: 1, modelo, raridade, nivel, extra: null });
const NOVAS = ['nevisco', 'anzol'];

// ---------- Sons ----------

const CHAVES = `abate_slimeGlacial abate_lobo abate_peixe abate_ondina passo_gruta passo_lago chao_gruta chao_lago chao_degelo detalhe_gruta detalhe_lago
  chefe_patada chefe_investida chefe_teto chefe_muro chefe_rugido chefe_travessia chefe_mergulho chefe_jatos chefe_aperto chefe_cruz chefe_absorvido
  passo_gelo cravar desliza_gelo geloRacha disparadaAcende atropelo_0 atropelo_1 atropelo_2 aguaChega congela
  uivo loboBote buraco peixeSalta ondinaCanta ondinaCala sombraPassa roncoUrso
  blocoErgue blocoQuebra ursoCai serpenteSobe encalha lume ruptura pista fisgada`.split(/\s+/);

test('todo som das Geleiras tem receita própria, e os andares têm eco', () => {
  for (const k of CHAVES) assert.ok(SONS[k]?.faz, k);
  const novos = CHAVES.filter((k) => !['chefe_investida', 'chefe_cruz', 'chefe_absorvido'].includes(k));
  assert.equal(new Set(novos.map((k) => SONS[k].faz)).size, novos.length, 'nenhum é cópia de outro');
  assert.ok(LUGARES.gruta.cauda > LUGARES.lago.cauda, 'a gruta é fechada; o lago, aberto');
  assert.equal(MUSICA.centros.degelo, 2);
  for (const k of ['chao_gruta', 'chao_lago', 'chao_degelo', 'desliza_gelo']) assert.ok(SONS[k].volta, k);
  for (const k of ['passo_gruta', 'passo_lago', 'passo_gelo', 'abate_slimeGlacial', 'abate_lobo']) assert.ok(variacoes(SONS[k]) >= 5 && SONS[k].v <= 0.3, k);
});

test('cravar é uma raspada seca, curta e sem eco; o deslize é mais baixo que ela', () => {
  const r = SONS.cravar;
  assert.ok(!r.eco && r.d <= 0.32);
  const [c] = fabricar(r, 1);
  assert.ok(c.length / TAXA > 0.18, 'dá tempo de ouvir');
  assert.ok(sonoridade(fabricar(SONS.desliza_gelo, 1)) < sonoridade([c]) * 0.7);
});

/** Altura mais forte entre 400 e 1000 Hz, depois do estalo. */
const altura = (c) => {
  let melhor = [0, 0];
  for (let f = 400; f <= 1000; f += 4) {
    let a = 0; let b = 0;
    for (let i = Math.floor(0.05 * TAXA); i < Math.min(c.length, 0.2 * TAXA); i++) { a += c[i] * Math.cos((2 * Math.PI * f * i) / TAXA); b += c[i] * Math.sin((2 * Math.PI * f * i) / TAXA); }
    const forca = Math.hypot(a, b);
    if (forca > melhor[0]) melhor = [forca, f];
  }
  return melhor[1];
};

test('os três atropelos sobem um grau de cada vez', () => {
  const [a, b, c] = [0, 1, 2].map((i) => altura(fabricar(SONS[`atropelo_${i}`], 1)[0]));
  assert.ok(b > a * 1.08 && c > b * 1.08, `${a}, ${b}, ${c}`);
});

/** Mesa de mentira que anota o que foi pedido. */
function mesaFalsa() {
  const param = () => ({ value: 0, pedidos: [], cancelScheduledValues() {}, setTargetAtTime(v, t) { this.pedidos.push([v, t]); }, setValueAtTime() {}, exponentialRampToValueAtTime(v) { this.pedidos.push([v]); } });
  const no = (extra) => ({ connect: (d) => d, ...extra });
  const m = { criadas: 0, volumes: [], ctx: { currentTime: 0, createBufferSource: () => { m.criadas++; return no({ playbackRate: param(), start() {}, stop() {} }); }, createGain: () => { const g = no({ gain: param() }); m.volumes.push(g); return g; }, createOscillator: () => no({ frequency: param(), start() {}, stop() {} }), createBiquadFilter: () => no({ frequency: param(), Q: param() }) }, efeitos: no(), musica: no(), ruido: {} };
  return m;
}

test('deslizar usa uma voz só, afina com a velocidade e se cala sozinho', () => {
  const m = mesaFalsa();
  deslizarEm(m, {}, 0, 0);
  assert.equal(m.criadas, 0, 'parado, nem abre a voz');
  deslizarEm(m, null, 1, 0);
  assert.equal(m.criadas, 0, 'a oficina ainda não fez o som');
  for (let i = 0; i < 120; i++) deslizarEm(m, {}, i / 119, i / 60);
  assert.equal(m.criadas, 1);
  const { volume, fonte } = m.desliza;
  assert.ok(volume.gain.pedidos.length < 120, 'não agenda a cada quadro');
  const ritmos = fonte.playbackRate.pedidos.map(([v]) => v);
  assert.ok(ritmos[0] >= 0.8 && ritmos.at(-1) <= 1.3 && ritmos.at(-1) > 1.25);
  assert.ok(Math.max(...volume.gain.pedidos.map(([v]) => v)) <= 0.5);
  const [ultimo, quando] = volume.gain.pedidos.at(-1);
  assert.ok(ultimo === 0 && quando > 119 / 60, 'se ninguém chamar mais, ele para');
  deslizarEm(m, {}, 0, 3);
  const n = volume.gain.pedidos.length;
  assert.equal(volume.gain.pedidos.at(-1)[0], 0);
  for (let i = 0; i < 20; i++) deslizarEm(m, {}, 0, 3 + i / 60);
  assert.equal(volume.gain.pedidos.length, n);
  deslizarEm(m, {}, NaN, 4);
});

test('na quietude só tocam a harpa e o baixo, bem mais baixos', () => {
  const ouvir = (c) => { const m = mesaFalsa(); for (let n = 0; n < 64; n++) agendarPasso(m, n, n, 0.15, { perigo: 1, frenesi: 4, ...c }); return m.volumes.map((v) => Math.max(...v.gain.pedidos.map(([x]) => x))); };
  const [cheia, quieta] = [ouvir({}), ouvir({ quieto: true })];
  assert.ok(quieta.length > 10 && quieta.length < cheia.length / 3);
  perto(Math.max(...quieta), 0.2 * 0.4);
});

// ---------- Ícones e dicas ----------

test('cada Ruptura, o Lume, o Brilho, as fontes novas e as duas peças têm ícone, sem rosa de perigo e sem vermelho de cachecol', () => {
  const nomes = [...Object.values(RUPTURAS).map((r) => r.icone), BRILHO.icone, 'icone_lume', 'icone_disparada', 'icone_degelo', 'icone_lago', 'icone_feras', ...NOVAS.map((id) => MODELOS[id].icone)];
  assert.equal(Object.keys(RUPTURAS).length, 8);
  const vistos = new Set();
  for (const nome of nomes) {
    const m = ICONES_DESENHADOS[nome];
    assert.ok(m, nome);
    assert.equal(m.length, 16); assert.ok(m.every((linha) => linha.length === 16), nome);
    const letras = m.flat().filter((c) => c !== '.');
    assert.ok(letras.length > 40, `${nome}: vazio demais`);
    assert.ok(letras.every((c) => PALETA[c] && !'456rRq'.includes(c)), `${nome}: cor proibida ou desconhecida`);
    vistos.add(m.flat().join(''));
  }
  assert.equal(vistos.size, nomes.length, 'nenhum se repete');
  assert.ok(Object.keys(PINTORES_DE_RUPTURA).every((k) => nomes.includes(k)));
});

test('as dicas novas existem e seguem as regras de texto', () => {
  for (const k of ['gelo', 'disparada', 'peixe', 'ondina', 'patada', 'mergulho', 'romper']) {
    assert.ok(DICAS[k], k);
    assert.ok(!/[—…]|\.\.\.|\.$/.test(DICAS[k]) && !/\b[A-ZÀ-Ü]{3,}\b/.test(DICAS[k]), DICAS[k]);
    assert.ok(larguraDe(DICAS[k]) <= 440, `${k}: ${larguraDe(DICAS[k])}`);
  }
});

// ---------- Quando as peças aparecem ----------

test('as peças das Geleiras só caem do andar 5 em diante', () => {
  const p = q.colecaoInicial();
  const saem = (andar) => { const s = new Set(); for (let i = 0; i < 500; i++) for (const o of q.ofertaDoChefe(andar, p, 'ninguem')) s.add(o.modelo); return s; };
  for (let andar = 1; andar <= 4; andar++) assert.ok(!NOVAS.some((id) => saem(andar).has(id)), `andar ${andar}`);
  for (const andar of [5, 6, 12]) assert.ok(NOVAS.every((id) => saem(andar).has(id)), `andar ${andar}`);
});

test('na loja, só depois de abrir as Geleiras', () => {
  const vitrines = (quem) => { const s = new Set(); for (let i = 0; i < 400; i++) { const p = q.colecaoInicial(); const loja = l.lojaNova(); l.novaVitrine(p, loja, { heroi: 'asahi', livres: ['asahi'], andar: 4, ...quem }); for (const o of loja.vitrine) s.add(o.modelo); } return s; };
  for (const quem of [{}, { bloco: 1 }]) assert.ok(!NOVAS.some((id) => vitrines(quem).has(id)));
  assert.ok(NOVAS.every((id) => vitrines({ bloco: 2 }).has(id)));
});

test('guardiões pagam pelo número do andar, também para quem começa no 5', () => {
  const g = (e) => q.ganhosDaPartida({ tempo: 0, vencidos: e.chefes, ...e });
  assert.equal(g({ comeco: 5, chefes: 2 }).guardioes, 90 + 100);
  assert.equal(g({ comeco: 5, chefes: 2 }).bloco, 0);
  assert.equal(g({ chefes: 4 }).guardioes, 50 + 60 + 70 + 80);
  assert.deepEqual([4, 6, 8].map((chefes) => g({ chefes }).bloco / 60), [1, 1, 2], 'um bloco tem quatro andares, seja qual for o tamanho da torre pronta');
  for (const comeco of [undefined, null, NaN, -3, 'x']) assert.equal(g({ comeco, chefes: 1 }).guardioes, 50, String(comeco));
  assert.equal([5, 6].reduce((s, n) => s + q.moedasDoChefe(n), 0), 190);
});

test('as duas peças: textos, preço que cai no Raro e some no Lendário, e força que cresce', () => {
  assert.deepEqual(q.descreverPeca(peca('nevisco')).linhas, ['+15% de distância da esquiva']);
  assert.equal(q.descreverPeca(peca('nevisco')).preco, '+3% de dano recebido');
  assert.deepEqual(q.descreverPeca(peca('anzol')).linhas, ['+20% de raio de coleta']);
  assert.equal(q.descreverPeca(peca('anzol')).preco, '-4% de área');
  for (const id of NOVAS) {
    assert.equal(q.descreverPeca(peca(id, LENDARIO)).preco, '');
    assert.deepEqual([RARO, EPICO, LENDARIO, MITICO].map((r) => q.donsDaPeca(peca(id, r)).length), [0, 1, 2, 3]);
    assert.ok(q.podeVestir(peca(id), 'asahi') && q.podeVestir(peca(id), 'nagi'));
  }
});

// ---------- Os efeitos na luta ----------

/** Luta de mentira: "por" põe um inimigo; o puxão e a fragilidade são os da horda de verdade. */
function palco(...pecas) {
  const nada = () => {};
  const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : () => imagem) });
  const estado = criarEstado();
  estado.equipamento = q.bonusDe(pecas);
  const cena = {
    add: { image: () => imagem, graphics: () => imagem }, pecas, aliados: [], atuais: { dano: 1, area: 1, efeitos: 1 }, estado, pistas: [],
    efeitos: new Proxy({ luz: { explode: nada } }, { get: (o, k) => o[k] ?? nada }),
    chao: { porPista: (...a) => cena.pistas.push(a) },
    jogador: { x: 0, y: 0, dir: { x: 0, y: 0 }, rumo: { x: 1, y: 0 }, olhar: 1, esperaEsquiva: 2, parada: true },
  };
  const horda = cena.horda = Object.create(Horda.prototype);
  Object.assign(horda, { cena, lista: [], noCirculo(x, y, r, fn) { for (const e of this.lista) if (e.vivo && Math.hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); } });
  const dons = cena.dons = new Dons(cena);
  return {
    cena, dons, j: cena.jogador,
    por: (x, y = 0, extra = {}) => { const e = { x, y, vivo: true, serie: horda.lista.length + 1, raio: 6, firmeza: 0, elite: false, tipo: {}, fragil: 0, fragilAte: 0, manso: 0, ...extra }; horda.lista.push(e); return e; },
    andar: (t) => { for (let i = 0; i < Math.round(t * 60); i++) { estado.tempo += 1 / 60; dons.avancar(1 / 60); dons.desenhar(estado.tempo); } },
  };
}

test('Pista: só com o efeito, na direção da esquiva e mais longa com a força da peça', () => {
  const sem = palco(peca('nevisco', RARO));
  sem.dons.aoEsquivar(0, 0);
  assert.equal(sem.cena.pistas.length, 0);
  const p = palco(peca('nevisco', EPICO));
  p.j.rumo = { x: 0.6, y: -0.8 };
  p.dons.aoEsquivar(10, 20);
  const [x, y, x2, y2, largura, tempo] = p.cena.pistas[0];
  perto(x, 10); perto(y, 20); perto(x2, 10 + 96); perto(y2, 20 - 128);
  assert.deepEqual([largura, tempo], [36, 3]);
  const forte = palco(peca('nevisco', LENDARIO, 10));
  forte.dons.aoEsquivar(0, 0);
  assert.ok(forte.cena.pistas[0][5] > 3 * 1.3);
  assert.equal(PISTA.maximo, 2);
  delete p.cena.chao;
  p.dons.aoEsquivar(0, 0); // sem chão, como nas telas de mentira, não quebra
});

test('atropelar adianta a esquiva em 0,3 s, só no Lendário', () => {
  const e = palco(peca('nevisco', EPICO));
  e.dons.aoAtropelar();
  assert.equal(e.j.esperaEsquiva, 2);
  const p = palco(peca('nevisco', LENDARIO));
  p.dons.aoAtropelar();
  perto(p.j.esperaEsquiva, 1.7);
  p.j.esperaEsquiva = 0.2; p.dons.aoAtropelar();
  perto(p.j.esperaEsquiva, 0.01); // quem entrega a esquiva é o relógio dela, no quadro seguinte
  p.j.esperaEsquiva = 0; p.dons.aoAtropelar();
  assert.equal(p.j.esperaEsquiva, 0);
  palco().dons.aoAtropelar();
});

test('Fisgada: puxa os seis mais perto para a frente, e quem vem não fere no caminho', () => {
  const p = palco(peca('anzol', EPICO));
  const seis = [[-40, 10], [-60, 0], [0, 50], [0, -55], [70, 30], [-80, -20]].map(([x, y]) => p.por(x, y));
  const setimo = p.por(-150);
  const elite = p.por(30, 30, { elite: true });
  const chefe = p.por(-90, 0, { tipo: { chefe: true } });
  const antes = [setimo, elite, chefe].map((e) => e.x);
  const longe = (e) => Math.hypot(e.x - EFEITOS.anzol.frente, e.y);
  const de = seis.map(longe);
  p.andar(EFEITOS.anzol.espera / 2 + 0.05);
  assert.ok(seis.every((e) => e.manso >= EFEITOS.anzol.dura));
  p.andar(0.7);
  seis.forEach((e, i) => assert.ok(longe(e) < Math.max(8, de[i] - 140), `${i}: ${de[i]} → ${longe(e)}`));
  assert.deepEqual([setimo, elite, chefe].map((e) => e.x), antes);
  assert.ok(seis.every((e) => !e.fragil), 'sem a segunda parte, ninguém fica frágil');
  const parado = seis.map((e) => e.x = 100);
  p.andar(7);
  assert.deepEqual(seis.map((e) => e.x), parado, 'só de novo depois de 8 s');
  p.andar(0.6);
  assert.ok(seis[0].x < 100);
});

test('Fisgada não sai com dois comuns; no Lendário, um chefe por perto basta', () => {
  const p = palco(peca('anzol', LENDARIO));
  const dois = [p.por(100), p.por(-100)];
  p.andar(12);
  assert.deepEqual(dois.map((e) => e.x), [100, -100]);
  const chefe = p.por(200, 0, { tipo: { chefe: true } });
  p.andar(0.3);
  perto(chefe.fragil, EFEITOS.anzol.noChefe * q.forcaDoEfeito(peca('anzol', LENDARIO)));
  assert.equal(chefe.x, 200);
  perto(dois[0].fragil, EFEITOS.anzol.fragil * q.forcaDoEfeito(peca('anzol', LENDARIO)));
  // No Épico ela não gasta a espera à toa em quem não vem.
  const e = palco(peca('anzol', EPICO));
  const so = e.por(100); e.por(200, 0, { tipo: { chefe: true } });
  e.andar(12);
  assert.equal(so.x, 100);
});

test('Fisgada: quem caiu ou virou outro inimigo no meio do puxão sai da linha', () => {
  const p = palco(peca('anzol', LENDARIO));
  const tres = [p.por(-100), p.por(-110), p.por(-120)];
  p.andar(EFEITOS.anzol.espera / 2 + 0.05);
  tres[0].serie = 99; tres[1].vivo = false;
  const antes = tres.map((e) => e.x);
  p.andar(0.3);
  assert.deepEqual([tres[0].x, tres[1].x], antes.slice(0, 2));
  assert.ok(tres[2].x > antes[2]);
  assert.ok(RARIDADES[EPICO]);
});
