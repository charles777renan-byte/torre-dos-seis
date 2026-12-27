// Partes que servem a várias skins: saia, capa, cabelo comprido, cauda, asas, anel e capuz.
// "e" é o corpo que heroi.js monta em cada pose: { t, p, quadril, peito, cab }.
import { capsula, elipse, poligono, TAU } from './boneco.js';
import { corrente } from './heroi.js';

/** O ritmo do pano nesta pose: é o mesmo do cachecol ou das fitas. */
export const faseDe = ({ p }) => (p.cachecol ?? p.fitas).fase;
const pregas = (o, solta, forca = 0.5) => (x, y) => Math.sin((x - o[0] + solta) * 1.5) * forca - (y - o[1]) * 0.03;

/** Saia ou aba de casaco, da cintura para baixo. l0 e l1: meia largura em cima e na barra. "barra" pinta a última linha. */
export function saia({ t, p, quadril: q }, { l0 = 3.6, l1 = 5, alto = 5, dy = -0.6, rampa, barra = null, tinta = 'K' }) {
  const solta = (p.aba ?? 0) * 1.3 + 0.3;
  const forma = (extra) => poligono([[q[0] - l0, q[1] + dy], [q[0] + l0, q[1] + dy], [q[0] + l1 - solta * 0.5, q[1] + alto - extra], [q[0] - l1 - solta * 1.5, q[1] + alto - solta * 0.6 - extra]], pregas(q, solta, 0.6));
  t.parte(forma(0), barra ? barra.repeat(3) : rampa, { tinta });
  if (barra) t.parte(forma(1.3), rampa);
}

/** Capa às costas. "alto" é quanto ela passa do quadril. */
export function capa({ t, p, peito, quadril: q }, { alto = 5.8, larga = 5.6, rampa, barra = null }) {
  const solta = (p.aba ?? 0) * 1.9 + 1.2;
  const forma = (d) => poligono([[peito[0] - 4.2, peito[1] + 0.6], [peito[0] + 2.4, peito[1] + 0.6], [q[0] + 2.2 - solta * 0.4, q[1] + alto - 0.8 - d], [q[0] - 3 - solta, q[1] + alto - solta * 0.3 - d], [q[0] - larga - solta * 1.6 + d * 0.5, q[1] + alto - 2 - solta * 0.55 - d]], pregas(peito, solta));
  t.parte(forma(0), barra ? barra.repeat(3) : rampa, { tinta: 'K' });
  if (barra) t.parte(forma(1.4), rampa);
}

/** Uma tira que balança: cabelo comprido, cauda ou pano. "sobe" soma ao ângulo: -1.4 pende, 0 vai reto para trás. */
export function tira(e, o, { n, passo = 1.9, r0, r1 = r0, rampa, sobe = -1.35, segue = 0.42, onda = 0.3, atraso = 0, tinta = null, ponta = null, naPonta = 2, cortes = [0.45, -0.3] }) {
  const { t, p } = e;
  const pontos = corrente(o, { alto: sobe + Math.max(-0.4, p.mecha ?? 0) * segue, onda, fase: faseDe(e) - atraso }, n, passo);
  const r = (i) => r0 + ((r1 - r0) * i) / n;
  for (let i = n - 1; i >= 0; i--) t.parte(capsula(pontos[i], pontos[i + 1], r(i), r(i + 1)), ponta && i >= n - naPonta ? ponta : rampa, { cortes, tinta: i === n - 1 ? tinta : null });
  return pontos;
}

/** Anel com "raios" pontas em volta. */
export function anel(t, [x, y], r, grosso, rampa, raios = 0, giro = 0) {
  for (let i = 0; i < raios; i++) {
    const a = giro + (i * TAU) / raios;
    const l = i % 2 ? 2.4 : 4;
    t.parte(poligono([[x + Math.cos(a - 0.17) * r, y + Math.sin(a - 0.17) * r], [x + Math.cos(a) * (r + l), y + Math.sin(a) * (r + l)], [x + Math.cos(a + 0.17) * r, y + Math.sin(a + 0.17) * r]]), rampa[1].repeat(3));
  }
  const aro = elipse(x, y, r, r);
  t.parte(Object.assign((px, py) => (Math.hypot(px - x, py - y) < r - grosso ? null : aro(px, py)), { caixa: aro.caixa }), rampa);
}

/** Asa de penas ou de couro: "dedos" abertos em leque a partir de "o". abre: 0 fechada, 1 aberta. */
export function asa(t, o, { l, abre, dedos = 4, rampa, tinta = 'K', inicio = 2.5, leque = 1.5, r = 1.3 }) {
  for (let i = dedos - 1; i >= 0; i--) {
    const a = inicio + (i / (dedos - 1)) * leque * abre;
    const c = l * (1 - i * 0.13);
    t.parte(capsula(o, [o[0] + Math.cos(a) * c, o[1] + Math.sin(a) * c], r + 0.5, r - 0.4), rampa, { tinta });
  }
}

/** Asa de couro: três dedos com a pele esticada entre eles. "bate" sobe e desce as pontas. */
export function asaDeCouro(t, [x, y], k, bate, pele, osso) {
  const v = (dx, dy, m = 1) => [x + dx * k, y + (dy - bate * 3 * m) * k];
  const punho = v(-4.6, -6.4, 0.5);
  const dedos = [v(-14.5, -9, 1.6), v(-15, -1.6, 1.2), v(-9.6, 3.4, 0.6)];
  const entre = (a, b) => [(a[0] + b[0]) / 2 + (punho[0] - (a[0] + b[0]) / 2) * 0.28, (a[1] + b[1]) / 2 + (punho[1] - (a[1] + b[1]) / 2) * 0.28];
  t.parte(poligono([[x, y], punho, dedos[0], entre(dedos[0], dedos[1]), dedos[1], entre(dedos[1], dedos[2]), dedos[2], [x - 1, y + 3]], (px, py) => (px - x) * 0.05 + 0.5 - (py - punho[1]) * 0.05), pele, { tinta: 'K' });
  for (const d of dedos) t.parte(capsula(punho, d, 0.8, 0.5), osso);
  t.parte(capsula([x, y], punho, 1.3, 1), osso);
  t.parte(capsula(punho, [punho[0] + 0.6, punho[1] - 2.2], 0.7, 0.4), osso);
}

/** Capuz erguido: cobre o cabelo e deixa o rosto. "pelo" é a borda. */
export function capuz(t, cab, rampa, pelo = null, bico = 0) {
  const c = [cab[0] + 6, cab[1] + 6.4];
  const boca = elipse(cab[0] + 9.7, cab[1] + 8.4, 5.3, 5.6);
  const fora = elipse(c[0], c[1], 8, 8);
  if (bico) t.parte(capsula([c[0] - 4, c[1] - 4], [c[0] - 7 - bico, c[1] - 3.4], 3, 0.8), rampa, { tinta: 'K' });
  t.parte(Object.assign((x, y) => (boca(x, y) !== null || (x > cab[0] + 8 && y > cab[1] + 13) ? null : fora(x, y)), { caixa: fora.caixa }), rampa, { tinta: 'K' });
  if (!pelo) return;
  const borda = elipse(cab[0] + 9.3, cab[1] + 8.2, 6.6, 6.9);
  t.parte(Object.assign((x, y) => (boca(x, y) !== null || x > cab[0] + 12.5 || y > cab[1] + 13.5 ? null : borda(x, y)), { caixa: borda.caixa }), pelo);
}
