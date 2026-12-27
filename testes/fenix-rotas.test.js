import './apoio-do-sorteio.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { MARE } from '../src/dados/lava.js';
import { fimDoPerigo } from '../src/sistemas/perigo.js';
import { passoNoFirme } from '../src/sistemas/gelo.js';
import { saidaSeca } from '../src/sistemas/saidaSeca.js';
import { embalo, haSaida } from '../ferramentas/saida.js';
import { fogos, futuro, girarMare, luta, sorte } from './apoio-da-fenix.js';

const { max } = Math;

/** Em quantas tentativas há saída a pé, sem esquiva e sem queimar, com a maré em qualquer momento e você em qualquer lugar do mapa. */
function saidas(ataque, vezes, { v = 81, reacao = 0.3, de = 60, ate = 200, segundo = undefined, folga = 0.4, ...resto } = {}) {
  let ok = 0;
  let total = 0;
  for (let guarda = 0; total < vezes && guarda < vezes * 40; guarda++) {
    const { cena, fenix } = luta({ onde: { x: sorte(0, 1024), y: sorte(0, 1024) }, d: sorte(de, ate), ...resto });
    const { jogador: j, mare, perigos } = cena;
    if (mare.ativa) girarMare(mare, segundo);
    const previsto = mare.ativa ? futuro(mare, 7) : null;
    const { dir, ...rumo } = embalo(v, 1);
    const heroi = { x: j.x, y: j.y, ...rumo };
    const proibido = (x, y, t) => Boolean(previsto?.lava(x, y, t));
    const longe = (t) => ({ forma: 'circulo', x: 1e6, y: 1e6, raio: 1, dano: 1, t: 0, aviso: t, ativo: 0 });
    if (proibido(j.x, j.y, 0) || !saidaSeca(j, [longe(3)], mare, { v })) continue;
    fenix.ultimo = ataque;
    fenix[ataque]();
    const copiar = () => perigos.lista.map((p) => ({ ...p, aoDisparar: null }));
    const primeiros = copiar();
    const fila = fenix.agenda.map((m) => ({ falta: m.falta, mirar: (c) => {
      Object.assign(j, { x: c.x, y: c.y });
      cena.rastros.limpar();
      const { voo } = fenix;
      if (voo) { Object.assign(fenix.e, { x: voo.x1, y: voo.y1 }); voo.chegou(); fenix.tombada = 0; }
      if (previsto) Object.assign(mare, previsto.quadros[Math.round(m.falta * 60)]);
      perigos.lista = primeiros.map((p) => ({ ...p, t: p.t + m.falta })).filter((p) => p.t < fimDoPerigo(p));
      const n = perigos.lista.length;
      m.faz();
      return [...copiar().slice(n), ...fogos(cena)];
    } }));
    fenix.agenda = [];
    const fim = max(...primeiros.map((p) => fimDoPerigo(p) - p.t));
    if (haSaida({ perigos: [...primeiros, longe(fim + folga)], heroi, dir, v, reacao, proibido, fila, passo: passoNoFirme })) { ok++; total++; }
    // Quem já corria para dentro da lava se queimaria mesmo sem golpe: aí ela não tem culpa.
    else if (haSaida({ perigos: [longe(fim + folga)], heroi, dir, v, reacao, proibido, passo: passoNoFirme })) total++;
  }
  assert.equal(total, vezes, 'tentativas que valem');
  return ok / vezes;
}
const quase = (ataque, vezes, resto) => { const f = saidas(ataque, vezes, resto); assert.ok(f >= 0.99 || (1 - f) * vezes < 1.01, `${ataque} ${JSON.stringify(resto)}: saída em ${(f * 100).toFixed(1)}%`); };

// Os golpes que miram duas vezes abrem muitos ramos na busca: aqui vão poucos de cada, e o piloto de fenix.test.js luta inteiro com eles.
for (const v of [81, 90, 99]) {
  test(`todo golpe tem saída a pé e no seco a ${v} px/s, nas ilhas do vulcão e com a maré em qualquer momento`, () => {
    for (const ataque of ['rasante2', 'penas', 'mergulho3']) quase(ataque, 12, { v });
    quase('penas', 8, { v, vida: 0.2 });
    quase('grito', 10, { v, vida: 0.2 });
    quase('mergulho3', 3, { v, vida: 0.2 });
    quase('cruz', 3, { v, ciclo: 1 });
    for (const evento of ['lua', 'erupcao']) quase('absorvido', 8, { v, evento });
  });
}

test('também com a maré cheia de ponta a ponta', () => {
  const segundo = MARE.baixa + MARE.aviso + MARE.sobe + 0.3;
  for (const ataque of ['rasante2', 'penas', 'mergulho3']) quase(ataque, 12, { v: 81, segundo });
  quase('grito', 10, { v: 81, vida: 0.2, segundo });
  quase('mergulho3', 2, { v: 81, vida: 0.2, segundo });
  quase('cruz', 2, { v: 81, vida: 0.2, ciclo: 1, segundo });
  assert.ok(saidas('mergulho3', 12, { v: 10, vida: 0.2 }) < 0.6, 'a conta sabe reprovar');
});
