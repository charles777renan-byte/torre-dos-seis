import './apoio-do-sorteio.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { Horda } from '../src/entidades/Horda.js';
import { DICAS } from '../src/dados/dicas.js';
import { vidaEmNumero } from '../src/cenas/ui.js';
import { fereEm } from '../src/sistemas/perigo.js';
import { DT, F, PES, TAU, fogos, futuro, girarMare, luta, noOvo, sorte } from './apoio-da-fenix.js';

const { cos, sin, hypot, max, min } = Math;

test('a ficha: nome, artigo, avisos longos e a dica do ovo', () => {
  assert.deepEqual([F.nome, F.titulo, F.artigo, F.classe], ['Fênix Negra', 'a que Não Termina', 'a', 'Fenix']);
  assert.deepEqual([F.ovo.tempo, F.ovo.trincas, F.nasce.vida], [10, 4, 0.4]);
  assert.deepEqual(F.ataques.map((a) => a.id), ['rasante2', 'penas', 'mergulho3', 'grito', 'cruz']);
  assert.ok(DICAS.ovo.length <= 72);
  for (const { id } of F.ataques) {
    const { cena, fenix } = luta({ vida: 0.2, lava: null });
    fenix.fazer(id);
    assert.ok(cena.perigos.lista.length > 0, id);
    for (const p of cena.perigos.lista) assert.ok(p.aviso >= 0.95, id);
  }
});

test('quem fica parado leva o rasante, as penas e o mergulho', () => {
  for (const ataque of ['rasante2', 'penas', 'mergulho3']) for (let k = 0; k < 20; k++) {
    const { cena, fenix } = luta({ lava: null });
    fenix.fazer(ataque);
    cena.correr(1.6);
    assert.ok(cena.jogador.golpes > 0, ataque);
  }
});

// --- O ovo

test('ao zerar ela não cai: vira ovo com vida própria, e o golpe que sobra não o quebra', () => {
  const { cena, fenix, e } = luta({ vida: 0.01 });
  fenix.relogio = 60;
  fenix.fazer('mergulho3');
  cena.correr(0.4);
  for (let i = 0; i < 30; i++) cena.danificar(e, 1e7, 'fogo'); // trinta golpes no mesmo quadro
  assert.ok(e.vivo && e.vida > 0 && e.intocavel, 'viva, com vida acima de zero');
  assert.equal(cena.abatidos.length, 0);
  cena.quadro();
  assert.equal(cena.perigos.lista.filter((p) => p.dono === fenix).length, 0, 'o golpe que estava no ar some');
  cena.correr(F.ovo.cai + 0.05);
  assert.equal(fenix.forma, 'ovo');
  assert.ok(Math.abs(e.vidaMax - 1000 * min(F.ovo.parte, F.ovo.folego / 61)) < 3 && e.vida === e.vidaMax, String(e.vidaMax));
  assert.equal(cena.horda.isca, e);
  assert.ok(cena.dicas.vistas.includes('ovo') && cena.avisos.includes('Ela virou ovo'));
  assert.equal(fenix.rotulo.nome, 'Ovo da Fênix');
  assert.ok(e.manso > 0, 'encostar nele não fere');
});

test('um golpe enorme racha o ovo em cascata, uma trinca de cada vez', () => {
  const { cena, fenix, e } = noOvo();
  cena.danificar(e, 1e9, 'eclipse');
  assert.ok(e.vivo);
  const quando = [];
  for (let i = 0, k = 0; i < 180 && e.vivo; i++) { cena.quadro(); if (fenix.trincas > k) { k = fenix.trincas; quando.push(i * DT); } }
  assert.equal(e.vivo, false);
  assert.equal(quando.length, F.ovo.trincas);
  for (let i = 1; i < quando.length; i++) assert.ok(quando[i] - quando[i - 1] >= F.ovo.entre - 0.02);
  assert.equal(cena.abatidos[0].fonte, 'eclipse', 'o abate é de quem bateu');
  assert.equal(cena.quedas, 1, 'a cena da queda toca uma vez só');
});

test('dano contínuo também quebra, e quem derrota no primeiro ovo vence de vez', () => {
  const { cena, fenix, e } = noOvo();
  for (let i = 0; i < 60 * 9 && e.vivo; i++) { cena.danificar(e, (fenix.vidaDoOvo / 6) * DT, 'fogo'); cena.quadro(); }
  assert.equal(e.vivo, false);
  assert.equal(cena.abatidos.length, 1);
  assert.equal(cena.quedas, 1);
  assert.equal(cena.horda.isca, null);
  assert.equal(cena.perigos.lista.length, 0);
  assert.equal(fenix.renasceu, false);
});

test('sem quebrar, ela volta uma vez com 40% da vida, sem segundo ovo', () => {
  const { cena, fenix, e } = noOvo();
  cena.jogador.x += 60;
  cena.correr(F.ovo.tempo + 0.02);
  assert.equal(fenix.forma, 'nasce');
  assert.ok(e.intocavel);
  const [p] = cena.perigos.lista;
  assert.ok(p.aviso >= 1 && p.raio < F.ovo.chao - 14, 'sobra chão seco em volta da marca');
  assert.ok((p.raio + 5) / 81 + 0.3 < p.aviso, 'do meio dela dá para sair');
  cena.correr(F.nasce.tempo + 0.1);
  assert.equal(fenix.forma, 'ave');
  assert.ok(Math.abs(fenix.parteDaVida - 0.4) < 1e-9 && e.vidaMax === 1000 && !e.intocavel);
  assert.equal(cena.horda.isca, null);
  assert.equal(cena.mare.fase, 'desce');
  assert.equal(cena.quedas, 0);
  cena.danificar(e, 1e9, 'fogo');
  assert.equal(e.vivo, false);
  assert.equal(cena.quedas, 1);
  assert.equal(e.visual.morte, fenix.visualDeAve.morte, 'na segunda, quem cai é ela');
});

test('o número da barra já é o do ovo enquanto ele se forma, e volta a ser o dela quando ele choca', () => {
  const { cena, fenix, e } = luta();
  assert.equal(vidaEmNumero(fenix), '1.000 / 1.000');
  cena.danificar(e, 1e9, 'fogo');
  while (fenix.forma !== 'ovo') {
    cena.quadro();
    if (fenix.forma === 'cai' && fenix.t > 0) assert.equal(fenix.vidaDaBarra, fenix.vidaDoOvo);
  }
  assert.equal(fenix.vidaDaBarra, e.vidaMax);
  cena.jogador.x += 60;
  cena.correr(F.ovo.tempo + 0.02);
  assert.equal(fenix.forma, 'nasce');
  assert.equal(fenix.vidaDaBarra, 1000);
  cena.correr(F.nasce.tempo + 0.1);
  assert.equal(vidaEmNumero(fenix), '400 / 1.000');
});

test('o ovo cai perto, na tela, e há chão seco de você até ele a contagem inteira', () => {
  for (let k = 0; k < 60; k++) {
    const l = luta({ onde: { x: sorte(0, 1024), y: sorte(0, 1024) } });
    const { cena, fenix, e } = l;
    const { mare, jogador: j } = cena;
    const seco = mare.secoPerto(j.x, j.y + PES, 200, 8);
    if (seco) Object.assign(j, { x: seco.x, y: seco.y - PES });
    girarMare(mare);
    Object.assign(e, { x: j.x + 90, y: j.y - 40 });
    fenix.relogio = 60;
    cena.danificar(e, 1e9, 'fogo');
    cena.quadro();
    const { queda: q } = fenix;
    const d = hypot(q.x - j.x, q.y - j.y);
    assert.ok(d >= 95 && d <= 165 && q.y - j.y >= F.ovo.alto[0] - 1 && q.y - j.y <= F.ovo.alto[1] + 1, `a ${d.toFixed(0)}`);
    // Em linha reta, a 81 px/s, saindo meio segundo depois da queda.
    let queimou = 0;
    for (let t = 0; t < F.ovo.cai + F.ovo.tempo - 0.1; t += DT) {
      cena.quadro();
      const f = max(0, min(1, (max(0, t - 0.5) * 81) / (d - 30)));
      const x = j.x + (q.x - j.x) * f * ((d - 30) / d);
      const y = j.y + (q.y - j.y) * f * ((d - 30) / d);
      if (mare.emLava(x, y + PES)) queimou++;
      if (f >= 1) for (let i = 0; i < 8; i++) if (mare.emLava(q.x + cos(i) * 44, q.y + sin(i) * 44)) queimou++;
    }
    assert.ok(mare.fase === 'cheia', `a lava está no alto até o fim: ${mare.fase} ${mare.resta} ${mare.nivel}`);
    assert.equal(queimou, 0, 'o caminho das pedras não queima');
  }
});

test('a build mais fraca também tem tempo: a vida do ovo acompanha a força mostrada na luta', () => {
  for (const luto of [25, 60, 120, 240]) {
    const { cena, fenix, e } = luta();
    fenix.relogio = luto;
    cena.danificar(e, 1e9, 'fogo');
    cena.correr(F.ovo.cai + 0.05);
    assert.ok(fenix.vidaDoOvo <= (1000 / luto) * F.ovo.folego + 1 && fenix.vidaDoOvo >= 1000 * F.ovo.minimo);
  }
});

test('com o tempo parado a contagem espera, e o dano guardado não quebra de uma vez', () => {
  const { cena, fenix, e } = noOvo();
  cena.correr(3);
  const antes = fenix.resta;
  cena.especial.mundoParado = true;
  cena.correr(3);
  assert.equal(fenix.resta, antes);
  cena.especial.mundoParado = false;
  e.vida -= 1e9; // Jogo.descontar
  assert.equal(e.controle.resiste(), true);
  assert.ok(e.vivo && e.vida > 0);
  cena.correr(2);
  assert.equal(e.vivo, false);
});

test('tirada da sala de testes em qualquer forma, não deixa nada para trás', () => {
  for (const quando of [0.2, 1.2, 4, F.ovo.cai + F.ovo.tempo + 0.4]) {
    const { cena, fenix, e } = luta();
    fenix.relogio = 60;
    cena.danificar(e, 1e9, 'fogo');
    cena.correr(quando);
    fenix.cair();
    assert.equal(cena.perigos.lista.length, 0);
    assert.equal(cena.horda.isca, null);
    assert.equal(e.sprite.escala, 1);
    assert.ok(cena.mare.fase === 'desce' || cena.mare.fase === 'baixa');
    assert.ok(cena.rastros.lista.every((f) => !(f.resta > 0)));
  }
});

test('as miras da horda preferem o ovo, se ele estiver ao alcance', () => {
  const ovo = { vivo: true, x: 90, y: 0, raio: 26 };
  const horda = Object.assign(Object.create(Horda.prototype), { vivos: [{ vivo: true, x: 10, y: 0 }, ovo, { vivo: true, x: 20, y: 0 }], isca: null, grade: { consultar: () => 1 }, vizinhos: [] });
  assert.notEqual(horda.maisProximos(0, 0, 100, 1)[0], ovo);
  horda.isca = ovo;
  assert.deepEqual(horda.maisProximos(0, 0, 100, 5).map((e) => e.x), [90, 10, 20]);
  assert.equal(horda.maisDenso(0, 0, 100), ovo);
  assert.notEqual(horda.maisProximos(0, 0, 40, 1)[0], ovo);
  ovo.vivo = false;
  assert.notEqual(horda.maisProximos(0, 0, 100, 1)[0], ovo);
});

// --- Uma luta inteira com um piloto a pé

/** Anda a 81 px/s, sem esquiva, e só sabe o que está avisado na tela. Olha até 2,6 s à frente em 16 rumos, com paradas. */
function pilotar(cena, fenix, memo) {
  const { jogador: j, mare, perigos } = cena;
  const lista = [...perigos.lista.filter((p) => p.t >= 0 && p.dano > 0), ...fogos(cena)];
  const { lava } = futuro(mare, 2.7);
  const naLaje = (x, y) => mare.temLaje && mare.naLaje(x, y + PES);
  const alvo = fenix.forma === 'ave' ? fenix.e : fenix.queda ?? fenix.e;
  let melhor = null;
  let menor = Infinity;
  for (let i = 0; i <= 16; i++) for (const para of i ? [0.25, 0.55, 1.5] : [0]) {
    const a = (i / 16) * TAU;
    let custo = 0;
    let x = j.x;
    let y = j.y;
    for (let t = 0; t < 2.6; t += 0.05) {
      if (i && t < para) { x += cos(a) * 81 * 0.05; y += sin(a) * 81 * 0.05; }
      const peso = 1 / (0.4 + t);
      if (lava(x, y, t) && !naLaje(x, y)) custo += 40 * peso;
      for (const p of lista) if (fereEm(p, p.t + t, x, y, 7)) custo += 60 * peso;
    }
    // Se a lava vai subir, o que importa é acabar no seco.
    if ((mare.fase === 'baixa' && mare.resta < 1.5) || mare.fase === 'aviso' || mare.fase === 'sobe') custo += mare.fundura(x, y + PES) * 1.5;
    custo += Math.abs(hypot(x - alvo.x, y - alvo.y) - (fenix.forma === 'ave' ? 95 : 34)) * 0.02 + (i === memo.i ? 0 : 0.1);
    if (custo < menor) { menor = custo; melhor = { i, para }; }
  }
  memo.i = melhor.i;
  const v = melhor.i ? 81 : 0;
  memo.dx = cos((melhor.i / 16) * TAU) * v;
  memo.dy = sin((melhor.i / 16) * TAU) * v;
}

test('um piloto a pé, sem esquiva, atravessa a luta inteira, o ovo e a volta quase sem se ferir', () => {
  let golpes = 0;
  let segundos = 0;
  const causas = {};
  for (let vez = 0; vez < 4; vez++) {
    const { cena, fenix, e } = luta({ onde: { x: 176, y: 168 }, evento: vez % 2 ? 'lua' : null, ciclo: vez > 2 ? 1 : 0 });
    const { jogador: j } = cena;
    j.passaPorCima = false;
    fenix.espera = 1;
    const memo = { i: 0, dx: 0, dy: 0 };
    const quebra = vez % 3 === 0; // nas outras, deixa chocar
    for (let i = 0; i < 60 * 100 && e.vivo; i++) {
      if (i % 6 === 0) pilotar(cena, fenix, memo);
      j.x += memo.dx * DT;
      j.y += memo.dy * DT;
      j.dir.x = Math.sign(memo.dx); j.dir.y = Math.sign(memo.dy);
      if (fenix.forma === 'ave' || quebra) cena.danificar(e, (fenix.forma === 'ovo' ? (hypot(j.x - e.x, j.y - e.y) < 110 ? fenix.vidaDoOvo / 6 : 0) : 1000 / 55) * DT, 'fogo');
      cena.quadro();
      assert.ok(e.manso > 0 || fenix.chegando > 0 || !e.vivo, 'voando, o corpo dela não fere');
      segundos += DT;
    }
    assert.equal(e.vivo, false, `luta ${vez} acabou`);
    assert.equal(fenix.renasceu, !quebra);
    golpes += j.golpes;
    for (const c of j.causas) causas[c] = (causas[c] ?? 0) + 1;
  }
  const porMinuto = golpes / (segundos / 60);
  assert.ok(porMinuto <= 2.5, `${golpes} golpes em ${segundos.toFixed(0)} s: ${JSON.stringify(causas)}`);
  if (process.env.CONTA) console.log(golpes, segundos.toFixed(0), JSON.stringify(causas));
});
