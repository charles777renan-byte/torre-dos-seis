// As esteiras da Oficina: um pedaço que se repete para cada sentido, com as setas comuns e acesas, e os quatro cantos do carrossel.
import { ESTEIRAS } from '../sistemas/lava.js';

export const ALTO_DA_ESTEIRA = 42; // só a parte que corre; as beiras de cobre são do chão, em arte/lava.js
const VOLTA = 32; // px entre uma seta e a outra
const LADO = ESTEIRAS.meia * 2;
const [LONA, FENDA, LUZ, FUNDO, FERRO, FERRO2, COBRE] = [0x2a2d3c, 0x1f2230, 0x33374a, 0x1a1c28, 0x535c72, 0x68728a, 0xb87a4a];
const SETAS = [[0x8a7440, 0xa08950], [0xd8b05c, 0xf0d488]]; // comuns e acesas: a beira da frente pega luz

function pintar(cena, chave, l, a, cor) {
  if (cena.textures.exists(chave)) return chave;
  const tex = cena.textures.createCanvas(chave, l, a);
  const ctx = tex.getContext();
  const imagem = ctx.createImageData(l, a);
  for (let y = 0, o = 0; y < a; y++) for (let x = 0; x < l; x++, o += 4) { const c = cor(x, y); if (c !== null) { imagem.data[o] = c >> 16; imagem.data[o + 1] = (c >> 8) & 255; imagem.data[o + 2] = c & 255; imagem.data[o + 3] = 255; } }
  ctx.putImageData(imagem, 0, 0);
  tex.refresh();
  return chave;
}

/** u: ao longo da esteira, no sentido em que ela corre; d: a quantos px do meio dela. */
function lona(u, d, acesa) {
  const k = (((u + Math.abs(d) * 0.9) % VOLTA) + VOLTA) % VOLTA; // a ponta da seta vai na frente
  if (Math.abs(d) < 15 && k < 5) return SETAS[acesa][k >= 4 ? 1 : 0];
  const r = ((u % 8) + 8) % 8;
  return r < 1 ? FENDA : r < 2 ? LUZ : Math.abs(d) > 18.5 ? FENDA : LONA;
}

/** Canto de quem desce e sai para a direita: um prato com a seta em arco. "volta": a seta aponta para a entrada. */
function prato(u, v, volta) {
  const borda = Math.max(Math.abs(u), Math.abs(v));
  if (borda > 22.6) return FUNDO;
  if (Math.abs(Math.abs(u) - 19) < 1.2 && Math.abs(Math.abs(v) - 19) < 1.2) return u + v < Math.sign(u) * 19 + Math.sign(v) * 19 ? FERRO2 : FUNDO;
  const d = Math.hypot(u, v);
  if (d > 20) return borda > 21.4 ? COBRE : d < 21.4 ? FUNDO : LUZ;
  if (d > 18.8) return FERRO;
  // O arco tem o meio na quina de dentro: entra por cima, no meio, e sai pela direita, no meio.
  const r = Math.hypot(u - 21, v + 21);
  const giro = Math.atan2(v + 21, 21 - u) / (Math.PI / 2); // 0 em cima, 1 à direita
  const t = volta ? 1 - giro : giro;
  const cabeca = t > 0.6 ? (0.88 - t) * 24 : -1;
  if (t > 0.12 && t < 0.88 && Math.abs(r - 21) < (cabeca >= 0 ? cabeca : 2.1)) return SETAS[0][r > 21.6 ? 0 : 1];
  return (Math.floor(d) & 7) === 6 ? FENDA : LONA;
}

/** Os nomes das texturas, criadas na primeira vez: emPe e deitada, [a favor do eixo, contra][comum, acesa], e canto, [canto * 2 + ao contrário]. */
export function prepararEsteiras(cena) {
  if (!cena.textures?.createCanvas) return null;
  const [A, meio] = [ALTO_DA_ESTEIRA, ALTO_DA_ESTEIRA / 2 - 0.5];
  const faixa = (eixo, lado, acesa) => {
    const u = (n) => (lado ? VOLTA - 1 - n : n);
    return eixo ? pintar(cena, `esteira_y${lado}${acesa}`, A, VOLTA, (x, y) => lona(u(y), x - meio, acesa)) : pintar(cena, `esteira_x${lado}${acesa}`, VOLTA, A, (x, y) => lona(u(x), y - meio, acesa));
  };
  const todas = (eixo) => [0, 1].map((lado) => [0, 1].map((acesa) => faixa(eixo, lado, acesa)));
  // Os outros três cantos são o primeiro com os eixos virados: desce e sai à direita, vem da esquerda e sobe, sobe e sai à esquerda, vem da direita e desce.
  const GIROS = [(u, v) => [u, v], (u, v) => [-v, u], (u, v) => [-u, -v], (u, v) => [v, -u]];
  const canto = GIROS.flatMap((gira, i) => [0, 1].map((volta) => pintar(cena, `esteira_canto${i}${volta}`, LADO, LADO, (x, y) => { const [u, v] = gira(x - LADO / 2 + 0.5, y - LADO / 2 + 0.5); return prato(u, v, Boolean(volta)); })));
  return { emPe: todas(1), deitada: todas(0), canto };
}
