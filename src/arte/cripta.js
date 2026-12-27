// Inimigos da Cripta e do Salão dos Espelhos: ossos que se remontam e vidro que se parte.
// O corpo é feito de peças soltas, então a morte só leva cada peça ao lugar onde ela cai.
import { Tela, capsula, elipse, poligono, sombrear, TAU } from './boneco.js';
import { montarQuadros } from './ruinas.js';

const { sin, cos, abs, floor, max, min, hypot, atan2 } = Math;
const OSSO = 'БДЖ'; const LONGE = 'ДЖЖ'; const LINHO = 'ИЙЦ'; const FERRO = 'φχψ'; const MADEIRA = 'κλN'; const BRONZE = 'ικλ';
const misto = (a, b, k) => a + (b - a) * k;
const entre = (v) => max(0, min(1, v));

/** Várias formas numa só, para o contorno não separar uma peça dela mesma. */
const junto = (...formas) => Object.assign((x, y) => { for (const f of formas) { const v = f(x, y); if (v !== null) return v; } return null; },
  { caixa: [0, 1, 2, 3].map((i) => (i < 2 ? min : max)(...formas.map((f) => f.caixa[i]))) });

/** Peça reta entre dois pontos, guardada como centro, ângulo e comprimento: assim ela cai sem encolher. */
const seg = (a, b) => ({ c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], g: atan2(b[1] - a[1], b[0] - a[0]), l: hypot(b[0] - a[0], b[1] - a[1]) });
const pontas = ({ c, g, l }) => [-0.5, 0.5].map((s) => [c[0] + cos(g) * l * s, c[1] + sin(g) * l * s]);
const local = (c, g, x, y) => [(x - c[0]) * cos(g) + (y - c[1]) * sin(g), (y - c[1]) * cos(g) - (x - c[0]) * sin(g)];
const fora = (c, g, u, v) => [c[0] + u * cos(g) - v * sin(g), c[1] + u * sin(g) + v * cos(g)];

/** Osso comprido, com as duas cabeças nas pontas. */
function osso(t, p, r = 0.95, rampa = OSSO, no = 0.65) {
  const [a, b] = pontas(p);
  t.parte(junto(elipse(...a, r + no, r + no), elipse(...b, r + no, r + no), capsula(a, b, r)), rampa, { tinta: 'K' });
}

/** Caveira de três quartos. olhos: letras de fora e do miolo do brilho, ou nada. */
function caveira(t, c, g, { olhos = null, e = 1, rampa = OSSO, boca = 0 } = {}) {
  const em = (u, v) => fora(c, g, u * e, v * e);
  t.parte(capsula(em(-0.4, 4.6 + boca), em(4, 5.4 + boca), 1.9 * e), rampa === OSSO ? 'ДДЖ' : LONGE, { tinta: 'K' });
  t.parte(junto(elipse(...em(-0.4, -1.4), 7 * e, 6 * e, g), elipse(...em(2.6, 1.8), 4.2 * e, 3 * e, g)), rampa, { tinta: 'K', cortes: [0.12, -0.62] });
  for (const [u, rx, ry] of [[0.4, 2.3, 2.5], [5.3, 1.5, 2.2]]) t.parte(elipse(...em(u, 0.2), rx * e, ry * e, g), 'KKK');
  t.ponto(...em(3.2, 2.4), 'K'); t.ponto(...em(3.2, 3.3), 'K');
  for (const u of [-0.6, 1.4, 3.4, 5.2]) t.ponto(...em(u, 4.8), 'K');
  if (olhos) { const a = em(0.9, 0.6); t.ponto(...a, olhos[1]); t.ponto(a[0] - 1, a[1], olhos[0]); t.ponto(...em(5.5, 0.6), olhos[1]); }
}

// ---------------------------------------------------------------- Esqueleto

const CHAO = 53;
/** Onde cada peça do Esqueleto descansa no monte: x e y a partir do meio do chão, e o ângulo. */
const MONTE = {
  coxaL: [9, -1.6, 0.1], canelaL: [-11, -1.6, 3.0], coxaP: [-6, -2, 0.35], canelaP: [5, -2, -0.3], peL: [13, -1.2, 0], peP: [-13.5, -1.2, 0],
  bacia: [8, -4.4, 0.5], torax: [-4, -5.4, 1.25], bracoL: [-8, -4, -0.7], antebracoL: [11, -3.6, 0.7], bracoP: [1.5, -2.4, -0.15], antebracoP: [-1, -5, 0.5],
  cranio: [2, -11.4, 0.2], pa: [-9.6, -13, 1.95],
};
const TRAPO = [[-13, -3.4], [-7, -9], [0, -9.6], [6, -8], [12, -4], [14, -0.6], [6, -1.4], [1, 0], [-5, -1.2], [-10, 0]];

/** monte: 0 em pé, 1 desmontado. solta: as peças pulam antes de cair (na morte) em vez de ir direto (ao se erguer). */
function esqueleto(f, { bote = 0, morte = 0, golpe = 0, monte = morte, solta = morte > 0, olhos } = {}) {
  const t = new Tela(60, 60);
  const passo = sin(f); const manca = max(0, passo);
  const x = 28 + golpe * 3 - bote * 1.6; const y = 42.5 + abs(cos(f)) * 0.8 + manca * 1.3 + golpe * 2; // cai para o lado da perna ruim
  const tomba = manca * 0.1 - 0.03 - bote * 0.16 + golpe * 0.34;
  const no = (u, v) => fora([x, y], tomba, u, v);
  const p = {};
  const perna = (s, n) => {
    const o = no(s * 1.8, 0.6); const pe = [x + s * 2.4 + passo * s * (s > 0 ? 2.6 : 4) + golpe * s * 2.6 - bote * s, CHAO - 1.4 - max(0, cos(f) * s) * (s > 0 ? 1 : 3)];
    const j = [(o[0] + pe[0]) / 2 + 1.5, (o[1] + pe[1]) / 2];
    p[`coxa${n}`] = seg(o, j); p[`canela${n}`] = seg(j, pe); p[`pe${n}`] = { c: [pe[0] + 1.6, pe[1] + 0.4], g: 0 };
  };
  perna(1, 'L'); perna(-1, 'P');
  p.bacia = { c: no(0, 0), g: tomba }; p.torax = { c: no(0.4, -7), g: tomba + 0.08 };
  p.cranio = { c: no(2.6 + manca * 0.8 + golpe, -17.4 + golpe), g: tomba * 1.4 + manca * 0.14 - 0.04 + golpe * 0.1 };
  // Mão da frente, que tenta agarrar
  const oL = no(4.4, -10); const mL = golpe ? no(9, -4) : [x + 10 - passo * 1.6 - bote * 2, y - 6 + passo - bote * 3]; const jL = [(oL[0] + mL[0]) / 2 - 0.4, (oL[1] + mL[1]) / 2 + 2.4];
  // Mão da pá: arrasta atrás, ergue por cima da cabeça e bate na frente
  const oP = no(-4.2, -10); const mP = golpe ? no(11.5, -5) : [misto(x - 8.4 - passo, x - 6, bote), misto(y - 3.2, y - 20, bote)];
  const jP = golpe ? no(4, -5) : [misto(oP[0] - 2.6, oP[0] - 4.6, bote), misto((oP[1] + mP[1]) / 2, oP[1] - 5, bote)];
  p.bracoL = seg(oL, jL); p.antebracoL = seg(jL, mL); p.bracoP = seg(oP, jP); p.antebracoP = seg(jP, mP);
  const gP = golpe ? 0.75 : misto(2.2 + passo * 0.06, 4.2, bote); p.pa = { c: fora(mP, gP, 5, 0), g: gP };
  let pano = [no(-1, -13), no(-5.4, -11.4), [x - 9 - passo * 0.5, y - 4], [x - 12.6 - passo, y + 3.4], [x - 9 - passo, y + 3], [x - 9.4 - passo * 1.4, y + 8], [x - 5 - passo, y + 4.6], [x - 3.4 - passo, y + 7.6], no(-1, 1), no(2, -10)];

  if (monte) {
    const meio = 28; let i = 0;
    for (const [n, [mx, my, g]] of Object.entries(MONTE)) {
      const o = p[n]; const alto = (CHAO - o.c[1]) / 36; i++;
      const k = solta ? entre(monte * 1.5 - (1 - alto) * 0.18 - (i % 3) * 0.09) : monte;
      const salto = solta ? sin(k * Math.PI) : 0;
      o.c = [misto(o.c[0], meio + mx, k) + salto * mx * 0.35, misto(o.c[1], CHAO + my, solta ? k * k : k) - salto * (n === 'cranio' ? 4 : 1.6)];
      o.g = misto(o.g, g, k) + (solta ? salto * (i % 2 ? 0.7 : -0.7) * (n === 'cranio' ? 0.5 : 1) : 0);
    }
    const k = solta ? entre(monte * 1.3 - 0.1) : monte;
    pano = pano.map((q, n) => [misto(q[0], meio + TRAPO[n][0], k), misto(q[1], CHAO + TRAPO[n][1], k * (solta ? k : 1))]);
  }

  const pa = () => {
    const { c, g } = p.pa; const em = (a, l = 0) => fora(c, g, a, l);
    t.parte(capsula(em(-9), em(5), 0.9), 'nnN', { tinta: 'K' });
    t.parte(capsula(em(-9.6, -1.8), em(-9.6, 1.8), 0.8), 'nnN', { tinta: 'K' });
    t.parte(poligono([em(4, -3), em(9.6, -3.2), em(12.6, 0), em(9.6, 3.2), em(4, 3)], (px, py) => { const [a, l] = local(c, g, px, py); return abs(l) < 0.6 && a < 9 ? 1 : l * (sin(g) > 0 ? 1 : -1) > 0 ? 0 : -1; }), FERRO, { tinta: 'K' });
    for (const [a, l] of [[10, -1.4], [10.6, 0.4], [6, 2]]) t.ponto(...em(a, l), 'κ');
  };
  t.parte(poligono(pano, (px, py) => (px < pano[2][0] + 3 ? 1 : py > CHAO - 7 || px > pano[1][0] + 4 ? -1 : 0)), LINHO, { tinta: 'K' });
  osso(t, p.bracoL, 0.8, LONGE); osso(t, p.antebracoL, 0.8, LONGE);
  const mao = pontas(p.antebracoL)[1]; for (const d of [-0.6, 0.5]) t.parte(capsula(mao, fora(mao, p.antebracoL.g + d, 2.6, 0), 0.6), LONGE, { tinta: 'K' });
  t.parte(elipse(...p.peL.c, 2.6, 1.3), LONGE, { tinta: 'K' }); osso(t, p.coxaL, 0.9, LONGE); osso(t, p.canelaL, 0.8, LONGE);
  if (!golpe) pa();
  t.parte(elipse(...p.peP.c, 2.8, 1.4), OSSO, { tinta: 'K' });
  // Coluna, só enquanto o tórax está no lugar
  if (monte < 0.3) t.parte(capsula(p.bacia.c, fora(p.torax.c, p.torax.g, 0, -7), 1), 'ДЖЖ', { tinta: 'K' });
  t.parte(elipse(...p.bacia.c, 4, 2.2, p.bacia.g), OSSO, { tinta: 'K' }); t.ponto(...fora(p.bacia.c, p.bacia.g, 1, 0.2), 'K'); t.ponto(...fora(p.bacia.c, p.bacia.g, -1.4, 0.2), 'K');
  osso(t, p.coxaP, 0.95); osso(t, p.canelaP, 0.85);
  // Costelas: uma linha clara, uma escura
  t.parte((px, py) => {
    const [u, v] = local(p.torax.c, p.torax.g, px, py); const d = (u / 5.2) ** 2 + (v / 5.2) ** 2;
    if (d > 1) return null;
    if (abs(u - 1.4) < 0.7 && v < 3) return 'Б';
    return ((floor(v + 20.6) % 2) && v > -4) || (v > 2.6 && abs(u - 0.6) < 2.4) ? 'K' : u < 1 ? 1 : u < 3 ? 0 : -1;
  }, OSSO, { tinta: 'K' });
  osso(t, p.bracoP, 0.9); osso(t, p.antebracoP, 0.85);
  // Capuz caído nos ombros
  const cap = pano[1]; t.parte(capsula([cap[0] + 0.6, cap[1] + 0.4], [(cap[0] + pano[9][0]) / 2 + 2.6, (cap[1] + pano[9][1]) / 2 - 1], 2.8, 1.7), LINHO, { tinta: 'K' });
  const q = p.cranio; const brilho = olhos ?? (bote || golpe ? '45' : morte > 0.4 ? 'Dc' : 'cO');
  caveira(t, q.c, q.g, { olhos: brilho, boca: bote || golpe ? 1.2 : 0 });
  for (const [u, v] of [[-3.4, -6.4], [-3, -5.4], [-4, -4.4], [-3.4, -3.4]]) t.ponto(...fora(q.c, q.g, u, v), 'Ж'); // rachadura
  if (golpe) { pa(); osso(t, p.antebracoP, 0.85); }
  return t.contornar().m;
}

// ---------------------------------------------------------------- Ossuário

/** Ossuário: um relicário de madeira que anda, com ossos demais para a tampa fechar. */
function ossuario(f, { bote = 0, morte = 0, golpe = 0 } = {}) {
  const t = new Tela(84, 64);
  const chao = 58; const balanco = sin(f); const k = morte; const cai = k * k;
  const empina = -bote * 0.34 + golpe * 0.16 + balanco * 0.085 * (1 - bote);
  const eixo = [40 - bote * 9 + golpe * 9 + balanco * 1.2, chao - 9.8 + abs(cos(f)) * 2 + golpe * 1.6];
  const em = (u, v) => fora(eixo, empina, u + bote * 9 - golpe * 9, v);
  /** Leva uma peça ao chão: d é para onde ela rola. */
  const queda = (o, dx, gira, alto = 2) => {
    if (!k) return o;
    const g = o.g + gira * k; const piso = chao + 1 - alto - abs(sin(g)) * (o.l ?? 0) * 0.5;
    return { ...o, c: [o.c[0] + dx * k * 1.1, min(piso, o.c[1] - sin(entre(k * 1.4) * Math.PI) * 5 + cai * 44)], g };
  };

  const perna = (u, fase, longe) => {
    const o = em(u, 0); const sobe = max(0, cos(f + fase)) * 2.6 * (1 - bote) + (bote && u > 0 ? bote * 5 : 0);
    const pe = [40 + u * 1.12 + sin(f + fase) * 2.4 * (1 - bote) + golpe * 2, chao - 2.2 - sobe];
    osso(t, queda(seg(o, pe), u * 0.8, u * 0.12), 1.7, longe ? LONGE : OSSO, 1.1);
    if (k < 0.3) t.parte(elipse(pe[0] + 1.2, pe[1] + 0.9, 3.6, 1.6), longe ? LONGE : OSSO, { tinta: 'K' });
  };
  perna(8.5, 2.6, true); perna(-6.5, 5.7, true);

  // Tampa aberta para trás, batendo
  const bate = golpe ? 0.1 : sin(f * 2 - 1) * 0.07 + bote * 0.3; const dobra = em(-14, -17); const gT = empina - 1.15 - bate + golpe * 0.4;
  const tampa = queda({ c: fora(dobra, gT, 8, 0), g: gT, l: 17 }, -12, -1.1, 3);
  t.parte(poligono([[-8.6, 0.6], [-8, -3], [8, -3], [9, 0.6], [8.6, 2.4], [-8.6, 2.4]].map(([a, b]) => fora(tampa.c, tampa.g, a, b)), (px, py) => (local(tampa.c, tampa.g, px, py)[1] < -0.6 ? 0 : -1)), MADEIRA, { tinta: 'K' });
  for (const a of [-5.4, 5.4]) t.parte(capsula(fora(tampa.c, tampa.g, a, -2.6), fora(tampa.c, tampa.g, a, 2), 0.9), BRONZE);

  // Ossos que transbordam
  const pulo = golpe * 3.4; const treme = (i) => sin(f * 2 + i) * 0.5;
  const solto = (u, v, g, l, i, r = 1.1, rampa = OSSO) => osso(t, queda({ c: fora(em(u, v - pulo + treme(i)), 0, 0, 0), g: g + empina, l }, u * 1.2, i % 2 ? 2 : -2, 1.4 + (i % 3)), r, rampa, 0.8);
  solto(-12, -24, 1.95, 13, 1, 1.1, LONGE); solto(12, -24, -0.85, 15, 2, 1.1, LONGE); solto(-1, -30, 1.4, 14, 3, 1.1, LONGE);
  t.parte(poligono([em(-13, -16), em(-10, -21), em(-3, -24), em(6, -23), em(11, -20), em(13, -16)].map(([a, b]) => [a, min(chao, b + cai * 34)]), -1), 'ЖЖЖ', { tinta: 'K' });
  if (k < 0.5) for (let i = 0; i < 3; i++) { const o = em(8.6 + i * 1.9, -17); t.parte(capsula(o, [o[0] + 3.2, o[1] - 5 + i], 0.8), OSSO, { tinta: 'K' }); t.parte(capsula([o[0] + 3.2, o[1] - 5 + i], [o[0] + 1.2, o[1] - 8.4 + i * 1.6], 0.75, 0.5), OSSO, { tinta: 'K' }); }
  const olhos = bote || golpe ? '45' : 'cO';
  const cabeca = (u, v, g, i, e) => { const q = queda({ c: em(u, v - pulo + treme(i) * 0.8), g: g + empina }, u * 1.5 + 2, i % 2 ? 0.7 : -0.6, 5.6 * e + (i === 3 ? 0 : 0.5)); return () => caveira(t, q.c, q.g, { olhos: k > 0.6 ? 'Dc' : olhos, e, boca: bote * 1.4 }); };
  cabeca(-6.6, -24, -0.3, 1, 0.9)(); solto(-5, -19, 0.16, 13, 5); cabeca(5.6, -26, 0.1, 2, 1)(); solto(8, -19.4, -0.2, 11, 4);

  perna(11.5, 0, false); perna(-10.5, 3.3, false);
  // Caixa de tábuas; o rosto dela é a caveira do nicho
  const alt = 4.3;
  for (let i = 0; i < 4; i++) {
    const v = -alt / 2 - i * alt; const meia = 13.6 + i * 0.3; // Cada tábua quebra ao meio
    for (const s of k > 0.3 ? [-1, 1] : [0]) {
      const m = s ? meia / 2 - 0.6 : meia; const { c, g } = queda({ c: em(s * meia / 2, v), g: empina, l: m * 2 }, s * [6, 12, 9, 4][i], s * [0.35, -0.7, 0.9, -0.3][i], alt / 2);
      t.parte(poligono([[-m, -alt / 2 - 0.1], [m, -alt / 2 - 0.1], [m, alt / 2], [-m, alt / 2]].map(([u, w]) => fora(c, g, u, w)), (px, py) => { const [u, w] = local(c, g, px, py); return w > alt / 2 - 1.1 ? -1 : (s || u < -4) && w < 0 ? 1 : w < -1.2 ? 1 : 0; }), MADEIRA, { tinta: s ? 'K' : null });
    }
  }
  if (k < 0.3) {
    t.parte(poligono([em(-15.4, -19), em(15.4, -19), em(15.4, -15.8), em(-15.4, -15.8)], (px, py) => (local(eixo, empina, px, py)[1] < -17.6 ? 1 : -0.2)), BRONZE, { tinta: 'K' });
    for (const u of [-13, 13]) { t.parte(poligono([em(u - 1.6, -16), em(u + 1.6, -16), em(u + 1.4, 0.4), em(u - 1.4, 0.4)], (px) => (px < em(u, -8)[0] ? 0.6 : 0)), BRONZE, { tinta: 'K' }); for (const v of [-13, -3]) t.ponto(...em(u, v), 'Y'); }
    t.parte(junto(elipse(...em(0.4, -8), 6.4, 6.6), poligono([em(-6, -8), em(6.8, -8), em(6.8, -0.8), em(-6, -0.8)], 0)), 'KKK');
  }
  const rosto = queda({ c: em(-0.4, -7.2), g: empina }, 3, 0.4, 5.4);
  caveira(t, rosto.c, rosto.g, { olhos: k > 0.6 ? 'Dc' : olhos, e: 0.86, boca: bote * 0.6 });
  if (k > 0.85) t.desfazer((k - 0.85) * 1.6, 6);
  return t.contornar().m;
}

// ---------------------------------------------------------------- Vidro

/** Racha o desenho em cacos que se afastam e caem. k: 0 inteiro, 1 no chão. */
function partir(t, k, n, chao, semente) {
  const acaso = (i) => (((sin(i * 12.9898 + semente) * 43758.5453) % 1) + 1) % 1;
  let x0 = t.l; let x1 = 0; let y0 = t.a; let y1 = 0;
  t.m.forEach((l, y) => l.forEach((c, x) => { if (c !== '.') { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); } }));
  const nucleos = Array.from({ length: n }, (_, i) => [misto(x0, x1, acaso(i)), misto(y0, y1, (i + acaso(i + 40)) / n)]);
  const cacos = nucleos.map(() => []); const dono = t.m.map((l) => l.map(() => -1));
  t.m.forEach((l, y) => l.forEach((c, x) => { if (c === '.') return; let m = 0; let d = 1e9; nucleos.forEach(([a, b], i) => { const e = abs(x - a) * 1.15 + abs(y - b) * 0.8 + (x - a) * (y - b) * 0.02; if (e < d) { d = e; m = i; } }); dono[y][x] = m; cacos[m].push([x, y, c]); }));
  const novo = t.m.map((l) => l.map(() => '.'));
  const meio = (x0 + x1) / 2;
  cacos.forEach((lista, i) => {
    if (!lista.length || (k > 0.9 && acaso(i + 9) < 0.25)) return;
    const [a, b] = nucleos[i]; const baixo = max(...lista.map((p) => p[1])); const lado = min(...lista.map((p) => p[0]));
    const longe = (a - meio) * k * 0.85 + (acaso(i + 20) - 0.5) * 10 * k; const queda = min(chao - baixo, k * k * 46 - sin(k * Math.PI) * 6 * acaso(i + 7));
    // O caco comprido tomba quando toca o chão
    const deita = k > 0.6 && queda >= chao - baixo && baixo - min(...lista.map((p) => p[1])) > 6;
    for (const [x, y, c] of lista) {
      const borda = [[1, 0], [0, 1]].some(([p, q]) => { const o = dono[y + q]?.[x + p]; return o !== undefined && o !== -1 && o !== i; });
      let nx = x + longe; let ny = y + queda;
      if (deita) { nx = a + longe + (y - b); ny = chao - (x - lado); }
      nx = floor(nx); ny = floor(ny);
      if (novo[ny]?.[nx] !== undefined) novo[ny][nx] = borda && c !== 'K' ? (k < 0.3 ? 'K' : 'Ф') : c;
    }
  });
  t.m = novo;
  return t;
}

/** Cavaleiro de Vidro: placas facetadas que flutuam no lugar de um corpo. Os vãos mostram que não há ninguém. */
function cavaleiro(f, { bote = 0, morte = 0, golpe = 0 } = {}) {
  const t = new Tela(80, 64);
  const chao = 58; const passo = sin(f); const x = 37 - bote * 2 + golpe * 4; const y = 45 + abs(cos(f)) * 1.1 + golpe * 1.6;
  const tomba = 0.04 - bote * 0.14 + golpe * 0.24; const no = (u, v) => fora([x, y], tomba, u, v);
  const aceso = bote || golpe;
  /** Placa: primeiro o contorno inteiro, depois as facetas por cima. */
  const placa = (em, base, borda, ...facetas) => { t.parte(poligono(borda.map((p) => em(...p)), 0), base.repeat(3), { tinta: 'K' }); for (const [c, ...pts] of facetas) t.parte(poligono(pts.map((p) => em(...p)), 0), c.repeat(3)); };
  const perna = (s, longe) => {
    const o = no(s * 3.8, 1.6); const pe = [o[0] + passo * s * 4 + golpe * s * 3 - bote * s, chao - 1.6 - max(0, cos(f) * s) * 3];
    const g = atan2(pe[0] - o[0], pe[1] - o[1]); const eC = (u, v) => fora(o, -g, u, v); const eP = (u, v) => [pe[0] + u, pe[1] + v];
    const [a, b, c] = longe ? ['Щ', 'Э', 'Щ'] : ['Ш', 'Щ', 'Ч'];
    placa(eC, a, [[-3.2, -2.6], [3.2, -2.6], [2.2, 2.4], [0, 4], [-2.4, 2]], [b, [0.6, -2.6], [3.2, -2.6], [2.2, 2.4], [0, 4]], [c, [-3.2, -2.6], [-0.8, -2.6], [-2, 1.6]]);
    placa(eP, a, [[-3, -5.4], [0.6, -8], [3, -5.4], [2.2, -1.4], [6.4, 1.6], [-2.6, 1.6]], [b, [0.6, -8], [3, -5.4], [2.2, -1.4], [6.4, 1.6], [0.6, 1.6]], [c, [-3, -5.4], [0.4, -7.6], [-1.6, 0.6], [-2.6, 1]]);
    if (!longe) t.parte(capsula(eP(-1.8, -4.4), eP(-0.6, -6), 0.6), 'ФФФ');
  };
  const mao = golpe ? no(14.4, -2) : [misto(x + 12 - passo, x + 11, bote), misto(y - 3.4 + passo * 0.6, y - 17, bote)];
  const gA = golpe ? 0.36 : misto(-0.95 + passo * 0.05, -1.85, bote);
  const espada = () => {
    const em = (a, l) => fora(mao, gA, a, l);
    t.parte(capsula(em(-3.6, 0), em(2, 0), 0.9), 'ЩЩЭ', { tinta: 'K' });
    placa(em, 'Ш', [[3, -2.4], [12, -3.6], [23, 0.4], [11, 3], [3, 2.4]], [aceso ? '5' : 'Ф', [3, -2.4], [12, -3.6], [23, 0.4], [10, -0.6]], [aceso ? '4' : 'Щ', [4, 1.2], [11, 1.2], [16, 1.4], [11, 3], [3, 2.4]]);
    placa(em, 'Ч', [[1.6, -4.2], [3.6, -3], [3.6, 3], [1.6, 4.2]]);
  };
  const manopla = (m, g, longe) => placa((u, v) => fora(m, g, u, v), longe ? 'Щ' : 'Ш', [[-5.6, -2.6], [0, -2.4], [2.4, 0], [0, 2.4], [-5.6, 1.8]], [longe ? 'Ш' : 'Ч', [-5.6, -2.6], [0, -2.4], [1, -0.6], [-5, -0.4]]);

  perna(1, true);
  const ombroF = no(8.6, -10); const gF = atan2(mao[1] - ombroF[1], mao[0] - ombroF[0]);
  if (bote) { espada(); manopla(mao, gF, true); }
  perna(-1, false);
  // Peitoral: aresta no meio e um pedaço faltando, por onde se vê o fundo vazio
  t.parte(elipse(...no(0.6, -13), 5.4, 1.8), 'ЭЭЭ', { tinta: 'K' });
  placa(no, 'Ш', [[-8, -12], [-4.4, -13.6], [0.6, -12], [5.4, -13.6], [9.4, -12], [8, -5.4], [1, -1], [-6.6, -5.4]],
    ['Ч', [-8, -12], [-4.4, -13.6], [0.6, -12], [0.4, -5.4], [-6.6, -5.4]], ['Щ', [9.4, -12], [8, -5.4], [1, -1], [0.4, -5.4], [6, -6.4]], ['Ш', [-6.6, -5.4], [0.4, -5.4], [1, -1]]);
  placa(no, 'Э', [[0.4, -11], [5.6, -10], [4, -7.6], [2.4, -4.6], [1.6, -7.6]], ['Щ', [2, -9.8], [4.2, -9.4], [2.6, -7]]);
  // Reflexo em risca dupla, que é o que faz parecer vidro
  t.parte(capsula(no(-5.4, -7.4), no(-2.6, -11.8), 0.9), 'ФФФ'); t.parte(capsula(no(-3, -6.4), no(-0.8, -9.8), 0.5), 'ФФФ');
  // Ombro de trás e braço da espada
  placa(no, 'Щ', [[6, -13.4], [12.4, -16], [13.4, -9.4], [8, -7.6]], ['Ш', [6, -13.4], [12.4, -16], [9.4, -10.6]]);
  // Elmo solto no ar, de viseira aberta: dentro só o fundo do vidro
  const h = no(1.4 + golpe, -21.8 + sin(f * 2 - 1) * 0.7); const elmo = (u, v) => fora(h, tomba * 0.6, u, v);
  placa(elmo, 'Ч', [[-1, -6], [-11.4, -10.4], [-9, -4.6], [-13, -2.6], [-5, 1.8]], ['Ф', [-1, -6], [-11.4, -10.4], [-5.4, -4.4]], ['Щ', [-13, -2.6], [-6, -2], [-5, 1.8]]);
  placa(elmo, 'Ш', [[-6.6, -1.6], [0.6, -10], [7.6, -2.6], [6.4, 2.4], [3, 7.4], [-3.4, 4.4]],
    ['Ч', [-6.6, -1.6], [0.6, -10], [0, -3.4], [-1, 3], [-3.4, 4.4]], ['Ф', [-5.6, -1.6], [0.2, -8.8], [-0.4, -4], [-3.4, 1]], ['Щ', [1.6, -9], [7.6, -2.6], [1, -3.6]], ['Щ', [5, 2], [6.4, 2.4], [3, 7.4], [2.4, 4]]);
  placa(elmo, 'Э', [[-0.4, -3], [7, -2.6], [5.8, 1.8], [2.6, 4], [0, 2]], ['Щ', [3, -1.6], [5.4, -1.6], [2.8, 2.8], [1.2, 1.8]], ['Ш', [4.4, -1.6], [5.4, -1.6], [2.8, 2.8], [2.6, 1.4]]);
  if (aceso) { t.ponto(...elmo(2.4, 0), '5'); t.ponto(...elmo(5, 0), '5'); }
  if (!bote) { espada(); manopla(mao, golpe ? 0.4 : 0.1, false); }
  // Ombreira da frente em ponta e braço livre
  const mL = [x - 11.6 + passo * 2.4 + golpe * 2, y - 1 - bote * 2];
  manopla([mL[0] + 0.6, mL[1] + 1.6], 1.75 - passo * 0.15, false);
  placa(no, 'Ш', [[-6.6, -14], [-16.6, -19.4], [-13.4, -13.4], [-14.8, -9.6], [-11, -6.8], [-7.8, -9]], ['Ф', [-6.6, -14], [-16.6, -19.4], [-11.4, -12.4]], ['Ч', [-11.4, -12.4], [-13.4, -13.4], [-14.8, -9.6], [-11, -6.8]], ['Щ', [-7, -12], [-7.8, -9], [-11, -6.8], [-9.6, -10]]);
  return (morte ? partir(t, morte, 15, chao, 4) : t.contornar()).contornar().m;
}

/** Estilhaço: um caco de três faces que gira em pé e se arrasta. Um terço de volta basta para o ciclo fechar. */
function estilhaco(f, { morte = 0 } = {}) {
  const t = new Tela(46, 36);
  const chao = 31; const x = 22; const puxa = sin(f); const tomba = 0.16 + puxa * 0.07; const base = [x - 1, chao - max(0, cos(f)) * 1.4];
  const em = (u, v) => fora(base, tomba, u, v);
  // Lascas que ele arrasta
  const lasca = (u, l, a, longe) => { const o = [x + u + puxa * (longe ? 0.8 : -0.8), chao + 0.4]; t.parte(poligono([[o[0] - 2.4, o[1]], [o[0] + a, o[1] - l], [o[0] + 2.4, o[1]]], (px) => (px < o[0] + a * 0.4 ? 1 : -1)), longe ? 'ЩЩЭ' : 'ЧШЩ', { tinta: 'K' }); };
  lasca(6.4, 7, 3, true);
  const giro = f / 3; const aro = [0, 1, 2].map((i) => { const a = giro + (i * TAU) / 3; return { x: cos(a) * 6, z: sin(a), v: -7.6 - sin(a) * 1.2 }; });
  const topo = [2.4, -22];
  // Farpas nas quinas: as de trás primeiro
  const farpa = ({ x: q, z, v }) => t.parte(poligono([[q * 0.4, v + 4], [q * 0.35, v - 4.4], [q * 1.75, v - 6]].map((p) => em(...p)), q < 0 ? 1 : 0), z < -0.5 ? 'ЩЩЭ' : z < 0.1 ? 'ЧШЩ' : q < 0 ? 'ФЧШ' : 'ЧШЩ', { tinta: 'K' });
  aro.filter((a) => a.z < 0).forEach(farpa); const pe = [0, 0];
  const faces = [0, 1, 2].map((i) => { const a = aro[i]; const b = aro[(i + 1) % 3]; return { a, b, z: a.z + b.z, m: (a.x + b.x) / 2 }; }).sort((p, q) => p.z - q.z);
  for (const { a, b, z, m } of faces) {
    const [alta, baixa] = z < -0.3 ? ['Щ', 'Э'] : m < -1.6 ? ['Ф', 'Ч'] : m < 1.8 ? ['Ч', 'Ш'] : ['Ш', 'Щ'];
    t.parte(poligono([topo, [a.x, a.v], [b.x, b.v]].map((p) => em(...p)), 0), alta.repeat(3), { tinta: z < -0.3 ? 'K' : 'Щ' });
    t.parte(poligono([pe, [a.x, a.v], [b.x, b.v]].map((p) => em(...p)), 0), baixa.repeat(3));
  }
  aro.filter((a) => a.z >= 0).forEach(farpa);
  lasca(-7, 6, -2.6, false);
  // Ponta de reflexo
  const r = em(0.4, -16); if (!morte) { t.ponto(...r, 'w'); t.ponto(r[0], r[1] - 1, 'w'); if (cos(f) > 0.4) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -2]]) t.ponto(r[0] + a, r[1] + b, 'w'); }
  return (morte ? partir(t, morte, 7, chao, 2) : t).contornar().m;
}

const CAI = [0.16, 0.42, 0.7, 1];
/** Mesmo formato de RUINAS. */
export const CRIPTA = {
  esqueleto: { pintar: esqueleto, anda: 8, chao: [28, 54, 9], ataque: [{ bote: 0.55 }, { bote: 1 }, { golpe: 1 }], morte: [0.16, 0.42, 0.68, 0.94] },
  ossuario: { pintar: ossuario, anda: 8, chao: [40, 59, 16], ataque: [{ bote: 0.55 }, { bote: 1 }, { golpe: 1 }], morte: CAI },
  cavaleiro: { pintar: cavaleiro, anda: 8, chao: [37, 59, 11], ataque: [{ bote: 0.55 }, { bote: 1 }, { golpe: 1 }], morte: CAI },
  estilhaco: { pintar: estilhaco, anda: 6, chao: [22, 32, 9], ataque: [], morte: CAI },
};

export function quadrosDaCripta() {
  const d = montarQuadros(CRIPTA);
  // O monte de ossos parado e três quadros se erguendo; os olhos acendem aos poucos.
  [[1, 'KD'], [0.78, 'Dc'], [0.46, 'cO'], [0.18, 'cO']].forEach(([monte, olhos], i) => { d[`esqueleto_pilha_${i}`] = sombrear(esqueleto(0, { monte, solta: false, olhos }), 28, 54, misto(9, 15, monte)); });
  return d;
}
