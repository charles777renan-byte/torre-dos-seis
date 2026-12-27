import test from 'node:test';
import assert from 'node:assert/strict';
import { elementosDoReflexo } from '../src/sistemas/reflexo.js';
import { Reflexo } from '../src/chefes/Reflexo.js';
import { CHEFES, AVISO_MINIMO } from '../src/dados/chefes.js';
import { ELEMENTOS, PODERES } from '../src/dados/poderes.js';
import { EVENTOS } from '../src/dados/eventos.js';
import { fereEm, fimDoPerigo } from '../src/sistemas/perigo.js';

const D = CHEFES.reflexo;

test('o Reflexo copia os quatro elementos que mais feriram, com as fusões divididas ao meio', () => {
  const copia = (danoPorPoder, poderes = {}, maximo) => elementosDoReflexo({ danoPorPoder, poderes }, maximo);
  assert.deepEqual(copia({ gelo: 60, tornado: 100 }), ['gelo', 'fogo', 'vento'], 'o tornado vale 50 para cada elemento');
  assert.deepEqual(copia({ gelo: 40, tornado: 100, vento: 5 }), ['vento', 'fogo', 'gelo'], 'a magia e a fusão somam');
  assert.deepEqual(copia({ fogo: 1, gelo: 2, raio: 3, vento: 4, sombra: 5, luz: 6 }), ['luz', 'sombra', 'vento', 'raio']);
  assert.deepEqual(copia({ fogo: 1, gelo: 2, raio: 3 }, {}, 2), ['raio', 'gelo']);
  assert.deepEqual(copia({ sangue: 9 }, { sangue: 5 }), ['sangue'], 'uma magia só');
  assert.deepEqual(copia({ badalada: 900, golpeUnico: 800, geada: 70, coisaNova: 5, terra: 1 }), ['terra'], 'especiais, traços e relíquias não são magia');
  assert.deepEqual(copia({ badalada: 900, fogo: 0 }, { agua: 1, eclipse: 3 }), ['sombra', 'luz', 'agua'], 'sem dano de magia, olha o que você tem');
  assert.deepEqual(elementosDoReflexo({}), []);
});

/** Uma cena de mentira, com o bastante para o chefe lutar. */
function sala({ danoPorPoder = { fogo: 5, gelo: 4, raio: 3, vento: 2, luz: 1 }, ...opcoes } = {}) {
  const imagens = [];
  const qualquer = () => new Proxy(() => {}, { get: () => qualquer(), apply: () => undefined });
  const imagem = () => {
    const i = { visivel: true, viva: true, quadro: null };
    const nada = ['setTint', 'setPosition', 'setFlipX', 'setDepth', 'setAlpha', 'setCrop'];
    for (const f of nada) i[f] = () => i;
    i.setVisible = (v) => { i.visivel = v; return i; };
    i.setFrame = (q) => { i.quadro = q; return i; };
    i.destroy = () => { i.viva = false; };
    imagens.push(i);
    return i;
  };
  const cena = {
    estado: { andar: 4, noAndar: 300, tempo: 1200, danoPorPoder, poderes: {} }, add: { image: imagem }, quadro: (p) => `asahi_${p}`,
    jogador: { x: 0, y: 0, dir: { x: 1, y: 0 }, olhar: 1, passos: 0, parada: false, ferir: () => false },
    horda: { criar: (id, x, y, vida) => ({ vivo: true, x, y, raio: D.raio, vida: D.vida * vida, vidaMax: D.vida * vida, lento: 0, fase: 0, quadro: 'reflexo_anda_0', sprite: { x, y, depth: 11, flipX: false } }) },
    projeteis: { ativos: [], apagarDe() {} }, especial: { ritmoDe: () => 1 }, efeitos: qualquer(),
  };
  cena.perigos = { lista: [], apagarDe(d) { this.lista = this.lista.filter((p) => p.dono !== d); }, criar(p) { const n = { t: -(p.atraso ?? 0), ativo: 0.15, dano: 0, ...p }; this.lista.push(n); return n; } };
  const chefe = new Reflexo(cena, 'reflexo', opcoes);
  const passar = (t, cada = () => {}) => {
    for (let i = 0; i < t * 60; i++) {
      chefe.avancar(1 / 60);
      for (const p of cena.perigos.lista) p.t += 1 / 60;
      cena.perigos.lista = cena.perigos.lista.filter((p) => p.t < fimDoPerigo(p));
      if (chefe.e.quadroFixo) chefe.e.quadro = chefe.e.quadroFixo;
      chefe.desenhar(0);
      cada(i);
    }
  };
  return { cena, chefe, imagens, passar };
}

test('todo elemento tem um ataque, com aviso de pelo menos 0,7 s', () => {
  assert.deepEqual(Object.keys(D.magias).sort(), [...ELEMENTOS].sort());
  for (const id of [...ELEMENTOS, 'estilhacos', 'cruzado', ...Object.keys(EVENTOS)]) {
    const evento = EVENTOS[id] ? id : null;
    const ataque = evento ? 'absorvido' : id;
    const { cena, chefe, passar } = sala({ evento, ciclo: 1 });
    passar(1.5);
    chefe.espera = 99;
    assert.equal(cena.perigos.lista.length, 0);
    assert.ok(chefe.medidas(ataque).aviso >= AVISO_MINIMO, id);
    chefe.rastro.forEach((p) => { p.x = 5; });
    chefe[ataque]();
    const vistos = new Set();
    passar(4, () => cena.perigos.lista.forEach((p) => vistos.add(p)));
    assert.ok(vistos.size, id);
    for (const p of vistos) { assert.ok(p.aviso >= AVISO_MINIMO, id); assert.ok(!p.cor, `${id} fica no rosa de sempre`); }
    assert.ok(chefe.livre(), `${id} termina`);
  }
});

test('o Reflexo ataca com o que copiou, uma coisa por vez, e se apressa com pouca vida', () => {
  const { cena, chefe, passar } = sala({ evento: 'lua', ciclo: 1 });
  assert.deepEqual(chefe.opcoes(), ['estilhacos', 'cruzado', 'fogo', 'gelo', 'raio', 'vento'], 'o do evento entra em Chefe.atacar');
  assert.deepEqual(sala().chefe.opcoes(), ['estilhacos', 'fogo', 'gelo', 'raio', 'vento']);
  const usados = new Set();
  const { atacar } = chefe;
  let ataques = 0;
  chefe.atacar = function a() { assert.equal(cena.perigos.lista.length + chefe.agenda.length, 0, 'o anterior ainda não acabou'); atacar.call(this); usados.add(this.ultimo); ataques++; };
  passar(150);
  const calmo = ataques;
  assert.deepEqual([...usados].sort(), ['absorvido', 'cruzado', 'estilhacos', 'fogo', 'gelo', 'raio', 'vento']);
  chefe.e.vida = chefe.e.vidaMax * 0.3;
  passar(150);
  assert.ok(ataques - calmo > calmo * 1.1, `${calmo} e depois ${ataques - calmo}`);
  assert.equal(chefe.andamento.aviso, 1, 'os avisos não encurtam');
});

test('o raio mira de novo a cada traço, e o tempo repete o caminho na mesma ordem', () => {
  const { cena, chefe, passar } = sala();
  passar(1.5);
  chefe.espera = 99;
  passar(2.1, () => { cena.jogador.x += 1; });
  chefe.tempo();
  const xs = cena.perigos.lista.map((p) => p.x);
  assert.equal(xs.length, D.magias.tempo.quantidade);
  for (let i = 1; i < xs.length; i++) assert.ok(xs[i] > xs[i - 1]);
  assert.ok(Math.abs(xs.at(-1) - cena.jogador.x) < 3 && Math.abs(xs[0] - cena.jogador.x + 120) < 4);
  passar(3);
  chefe.raio();
  const primeiro = cena.perigos.lista.length;
  Object.assign(cena.jogador, { x: cena.jogador.x + 90, y: 60 });
  passar(D.magias.raio.intervalo + 0.05);
  const novos = cena.perigos.lista.slice(primeiro);
  assert.ok(novos.some((p) => fereEm({ ...p, t: 0, largura: 60 }, p.aviso, cena.jogador.x, cena.jogador.y)), 'o segundo traço vai para onde você está');
});

test('a cópia só aparece no chão e some com o espelho', () => {
  const { cena, chefe, imagens, passar } = sala({ evento: 'nevasca' });
  assert.equal(imagens.length, 2);
  chefe.desenhar(0);
  assert.ok(imagens.every((i) => !i.visivel), 'escondida na chegada');
  passar(1.4);
  assert.equal(chefe.copia.visivel, true);
  assert.match(chefe.copia.quadro, /^asahi_corre_\d$/);
  assert.equal(chefe.corDoEvento, null);
  chefe.cair();
  assert.ok(imagens.every((i) => !i.viva));
  assert.equal(cena.perigos.lista.length, 0);
  assert.equal(chefe.agenda.length, 0);
  chefe.desenhar(0);
});

test('a faixa da Convergência diz o evento e os elementos, e cabe', () => {
  const { chefe } = sala({ evento: 'tempestade' });
  assert.equal(chefe.convergencia('Tempestade Elétrica'), 'Absorve o evento Tempestade Elétrica e copia Fogo, Gelo, Raio e Vento');
  chefe.elementos = ELEMENTOS.toSorted((a, b) => PODERES[b].elemento.length - PODERES[a].elemento.length).slice(0, 4);
  assert.ok(chefe.convergencia('Tempestade Elétrica').length <= 90);
  chefe.elementos = ['luz'];
  assert.equal(chefe.convergencia('Fendas'), 'Absorve o evento Fendas e copia Luz');
});
