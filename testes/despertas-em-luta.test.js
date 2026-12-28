// As formas das partes 3 e 4 numa luta sem tela: ferem, não fazem conta errada e devolvem ao chão tudo o que pegaram.
import test from 'node:test';
import assert from 'node:assert/strict';

const nada = () => {};
const imagem = new Proxy({}, { get: (_, k) => (k === 'then' ? undefined : typeof k === 'string' && ['x', 'y', 'rotation', 'depth', 'scaleX', 'scaleY'].includes(k) ? 0 : k === 'texture' || k === 'frame' ? { key: 'a', name: 'a' } : () => imagem), set: () => true });
globalThis.Phaser ??= { Scene: class {}, BlendModes: { NORMAL: 0, ADD: 1 }, TintModes: { MULTIPLY: 0, FILL: 1 }, Scenes: { Events: {} }, Core: { Events: {} } };
globalThis.window ??= { location: { search: '' }, addEventListener() {} };
globalThis.document ??= { addEventListener() {}, hidden: false };
const { Horda } = await import('../src/entidades/Horda.js');
const { Perigos } = await import('../src/entidades/Perigos.js');
const { FUSOES } = await import('../src/dados/fusoes.js');
const { FORMAS } = await import('../src/despertas/index.js');
const PARTES_3_E_4 = ['farol', 'geiser', 'glaciar', 'guarda', 'ferro', 'batimento', 'moncao', 'retrocesso', 'bando', 'meioDia', 'dancaTrovao', 'pira', 'coroa', 'prisma', 'passoTrovao', 'legiao', 'areia', 'obelisco', 'abismo', 'arcoIris', 'rosa', 'mareRubra', 'brasaEterna', 'eraDePedra', 'divida'];
const DT = 1 / 60;

function luta(id, { chefe = false } = {}) {
  const solto = new Proxy({}, { get: () => ({ explode: nada }) });
  const cena = {
    estado: { tempo: 0, andar: 1, nivel: 5, vida: 60, equipamento: { efeitos: {}, frio: 0 } }, atuais: { efeitos: 1 }, atributos: { vidaMax: 100, aliados: 1 }, ferida: 0.5, aliados: [], poderes: {}, golpes: 0, curou: 0,
    add: { image: () => imagem, graphics: () => imagem }, energia: { soltar: nada }, especial: { ritmoDe: () => 1 }, dicas: { mostrar: nada },
    efeitos: { anim: nada, fagulhas: nada, queda: nada, marcar: nada, tremer: nada, raio: nada, imagem: nada, corte: nada, fogo: solto.a, luz: solto.a, sombras: solto.a, pedacos: solto.a },
    mundo: { velocidade: 1, evento: null, agora: null, chefes: [], andar: { massa: 'slime' } }, chao: { em: () => 'firme' },
    curarPontos(n) { cena.curou += n; }, pagarVida: nada, folha: 'a', quadro: (q) => q,
  };
  cena.jogador = { cena, x: 0, y: 0, dir: { x: 0, y: 0 }, olhar: 1, parada: true, ferir: nada, posar: nada };
  cena.perigos = new Perigos(cena);
  cena.horda = new Horda(cena);
  const poder = new FORMAS[id](cena, FUSOES[id], id);
  cena.danificar = (e, dano, fonte, ox, oy) => {
    assert.ok(Number.isFinite(dano) && dano > 0 && Number.isFinite(ox + oy), `${id}: golpe de ${dano} em ${ox},${oy}`);
    assert.equal(fonte, id);
    if (!e.vivo) return;
    cena.golpes++;
    e.vida -= dano;
    if (e.vida <= 0 && !e.tipo.chefe) { e.vivo = false; poder.aoAbater(e, fonte); }
  };
  if (chefe) cena.horda.criar('golem', 70, 0, 1e6, 1);
  cena.repor = () => { for (let i = 0; !chefe && cena.horda.vivos.length < 60 && i < 60; i++) { const a = i * 2.4 + cena.estado.tempo; const d = 90 + (i * 37) % 110; cena.horda.criar('slime', cena.jogador.x + Math.cos(a) * d, cena.jogador.y + Math.sin(a) * d, 40, 1); } };
  cena.passar = (s) => { for (let i = 0; i < s / DT; i++) { cena.estado.tempo += DT; cena.repor(); cena.horda.avancar(DT); poder.avancar(DT, FUSOES[id].niveis[2], { dano: 1, area: 1, recarga: 1 }); poder.desenhar(cena.estado.tempo); assert.ok(poder.medidor() >= 0 && poder.medidor() <= 1.0001, `${id}: medidor ${poder.medidor()}`); } };
  return { cena, poder };
}

for (const id of PARTES_3_E_4) {
  test(`${id}: fere a horda e o chefe, e ao sair não deixa ninguém no ar nem aliado sobrando`, () => {
    for (const quando of [1.3, 3.7, 6.1, 9.4]) {
      const { cena, poder } = luta(id);
      cena.passar(quando);
      cena.jogador.x = 400; // um salto: o que fica para trás tem de vir atrás ou se soltar
      cena.passar(1);
      if (quando > 3) assert.ok(cena.golpes > 0, 'nenhum golpe');
      for (const e of cena.horda.vivos) assert.ok(Number.isFinite(e.x + e.y + e.altura), `${id}: inimigo em ${e.x},${e.y}`);
      poder.destruir();
      assert.equal(cena.horda.vivos.filter((e) => e.vivo && e.suspenso).length, 0, 'alguém ficou no ar');
      assert.equal(cena.aliados.length, 0);
    }
    const { cena } = luta(id, { chefe: true });
    cena.horda.vivos[0].controle = null;
    cena.passar(12);
    assert.ok(cena.golpes >= 5, `só ${cena.golpes} golpes no chefe`);
  });
}
