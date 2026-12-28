import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { montarDesenhos, montarPrincipais, letrasDesconhecidas } from '../src/arte/desenhos.js';
import { FAMILIAS, LARGURA, familiaDe, montarFolha } from '../src/arte/folhas.js';
import { arrumar, ATLAS } from '../src/arte/gerar.js';
import { nomesDaPose } from '../src/arte/chefes.js';
import { montarGlifos } from '../src/arte/fonte.js';
import { INIMIGOS } from '../src/dados/inimigos.js';
import { PODERES } from '../src/dados/poderes.js';
import { FUSOES } from '../src/dados/fusoes.js';
import { CHEFES } from '../src/dados/chefes.js';
import { JOGAVEIS } from '../src/dados/herois.js';
import { TECNICAS } from '../src/dados/tecnicas.js';
import { TRACOS } from '../src/dados/tracos.js';
import { RELIQUIAS } from '../src/dados/reliquias.js';
import { EMBLEMAS } from '../src/dados/emblemas.js';
import { GOLPES } from '../src/dados/golpes.js';
import { ESPECIAIS } from '../src/dados/especiais.js';
import { ENFEITES_DO_ANDAR } from '../src/arte/enfeites.js';
import { PISOS } from '../src/arte/pisos.js';
import { ANDARES } from '../src/dados/andares/index.js';
import { SANTUARIOS } from '../src/dados/santuarios.js';
import { AMULETOS, RESERVAS } from '../src/dados/amuletos.js';

const desenhos = montarDesenhos();

test('todo desenho é retangular e só usa cores da paleta', () => {
  assert.deepEqual(letrasDesconhecidas(desenhos), []);
  for (const [nome, m] of Object.entries(desenhos)) assert.equal(new Set(m.map((l) => l.length)).size, 1, nome);
});

test('os desenhos cabem no atlas: os de todo andar na folha principal, e cada família na dela', () => {
  const principais = montarPrincipais();
  const lugares = arrumar(principais);
  assert.equal(lugares.length, Object.keys(principais).length);
  for (const { nome, r, p } of lugares) assert.ok(p.x + r.l < ATLAS[0] && p.y + r.a < ATLAS[1], `${nome} em ${p.x},${p.y}`);
  let soma = lugares.length;
  for (const id of Object.keys(FAMILIAS)) {
    const f = montarFolha(id); soma += f.nomes.length;
    assert.ok(f.altura <= 2048 && f.px.length === LARGURA * f.altura * 4, `${id}: ${f.altura}`);
    for (const { nome, r, p } of f.lugares) assert.ok(p.x + r.l <= LARGURA && p.y + r.a <= f.altura, nome);
  }
  assert.equal(soma, Object.keys(desenhos).length, 'nenhum quadro em duas folhas, nenhum de fora');
});

test('cada quadro está em um lugar só: na folha principal ou numa família, e o nome diz qual', () => {
  for (const n of Object.keys(montarPrincipais())) assert.equal(familiaDe(n), undefined, `${n} é pedido a uma família, mas está na principal`);
  for (const [id, f] of Object.entries(FAMILIAS)) for (const n of Object.keys(f.fazer())) {
    assert.deepEqual(Object.keys(FAMILIAS).filter((k) => FAMILIAS[k].quem.test(n)), [id], n);
  }
  assert.equal(familiaDe(undefined), undefined);
});

test('todo ataque de chefe tem pose própria', () => {
  for (const [id, c] of Object.entries(CHEFES)) {
    for (const nome of [...c.ataques.map((a) => a.id), c.poseLivre]) {
      const quadros = nomesDaPose(id, nome);
      assert.ok(quadros?.length, `${id} ${nome}`);
      for (const q of [...quadros, ...(nomesDaPose(id, `${nome}_aviso`) ?? [])]) assert.ok(desenhos[q], q);
    }
  }
});

test('toda pose de herói citada no código existe para todos os heróis', () => {
  const achados = new Set();
  for (const pasta of ['src/poderes', 'src/golpes', 'src/tecnicas', 'src/especiais', 'src/cenas', 'src/entidades', 'src/sistemas']) {
    for (const f of readdirSync(pasta)) for (const [, n] of readFileSync(`${pasta}/${f}`, 'utf8').matchAll(/'(?:asahi_)?((?:parada|pisca|corre|desliza|desce|sobe|corte|golpe|avanco|carga|magia|dano|queda)_\d)'/g)) achados.add(n);
  }
  assert.ok(achados.size > 6);
  for (const h of JOGAVEIS) for (const n of achados) assert.ok(desenhos[`${h}_${n}`] && desenhos[`${h}_${n}_d`], `${h} ${n}`);
  // Todos têm as mesmas poses, na mesma tela.
  const poses = (h) => Object.keys(desenhos).filter((n) => n.startsWith(`${h}_`) && !/_(preso|acorda)_|_retrato$/.test(n)).map((n) => n.slice(h.length + 1)).sort();
  for (const h of JOGAVEIS) {
    assert.deepEqual(poses(h), poses('asahi'), h);
    for (const n of poses(h)) assert.deepEqual([desenhos[`${h}_${n}`].length, desenhos[`${h}_${n}`][0].length], [76, 76], `${h} ${n}`);
  }
});

test('todo ícone e quadro citado nos dados existe', () => {
  const nomes = [
    ...Object.values(INIMIGOS).flatMap((i) => [...i.quadros, ...i.ataque, ...i.morte, ...i.sombra]),
    ...Object.values(INIMIGOS).filter((i) => !i.raro).flatMap((i) => [...i.quadros, ...i.ataque, ...i.morte].map((q) => `${q}_e`)),
    ...Object.values(CHEFES).flatMap((c) => [...c.quadros, ...c.morte]),
    ...Object.keys(desenhos).filter((n) => /^(asahi|nagi|setsu|rai)_.*\d$/.test(n) && !/_(preso|acorda)_/.test(n)).map((n) => `${n}_d`),
    ...[PODERES, TECNICAS, AMULETOS, RESERVAS, FUSOES, TRACOS, ESPECIAIS, GOLPES, RELIQUIAS, EMBLEMAS].flatMap((g) => Object.values(g).map((x) => x.icone).filter(Boolean)),
  ];
  nomes.push('escadaria', 'premio_fonte', 'premio_bau', 'feitico', ...Object.keys(SANTUARIOS.tipos).map((id) => `santuario_${id}`));
  for (const n of nomes) assert.ok(desenhos[n], n);
});

test('todo andar tem chão e enfeites próprios', () => {
  for (const { id } of ANDARES) {
    const { desenho, cores } = PISOS[id];
    const m = desenho();
    assert.equal(m.length, 256 * 256);
    for (const c of m) if (cores[c] === undefined) assert.fail(`${id}: cor ${c}`);
    for (const e of ENFEITES_DO_ANDAR[id]) assert.ok(desenhos[`chao_${e}`], e);
  }
  assert.equal(new Set(ANDARES.map(({ id }) => PISOS[id].desenho)).size, ANDARES.length);
});

test('a fonte tem todas as letras dos textos do jogo', () => {
  const glifos = montarGlifos();
  const falta = new Set();
  for (const pasta of ['src/dados', 'src/dados/andares', 'src/cenas', 'src/sistemas', 'src/tecnicas', 'src/entidades', 'src/chefes', 'src/eventos']) {
    for (const f of readdirSync(pasta).filter((n) => n.endsWith('.js'))) {
      const semComentarios = readFileSync(`${pasta}/${f}`, 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
      for (const c of semComentarios) if (c > '\u007f' && !glifos[c]) falta.add(c);
    }
  }
  assert.deepEqual([...falta], []);
});
