// Efeitos de Rai: as estocadas, a faísca do Embalo e o que as três peças dele põem em campo.
// Tudo é amarelo elétrico com contorno escuro: na lava da Forja e na neve, amarelo sem contorno some.
import { PALETA as P } from './paleta.js';
import { Tela, capsula, contornado, elipse, poligono } from './boneco.js';
import { folha } from './efeitosDePoder.js';

const { sin, cos, abs, floor, max, min, hypot, atan2, PI } = Math;
const TAU = PI * 2;
const mod = (a, n) => ((a % n) + n) % n;
const acaso = (n) => mod(sin(n * 12.9898) * 43758.5453, 1);
const TINTA = { ...P, K: '#2a1c14' };

/** Pinta uma folha quadro a quadro numa Tela de letras, com contorno. */
export function pintar(cena, nome, quadros, l, a, montar) {
  const telas = []; // cada quadro só é montado quando a vez dele chega
  const tela = (q) => { const t = new Tela(l, a); montar(t, q); return contornado(t.m); };
  folha(cena, nome, quadros, l, a, (q, dx, dy) => TINTA[(telas[q] ??= tela(q))[floor(dy + a / 2)][floor(dx + l / 2)]]);
}

/** Zigue-zague de a até b, grosso no começo e fino na ponta. */
export function relampago(t, a, b, n, abre, r, semente, cores = 'wQx') {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]]; const c = hypot(dx, dy) || 1;
  const p = Array.from({ length: n + 1 }, (_, i) => { const k = i / n; const s = i && i < n ? (acaso(semente + i * 3.7) * 1.2 + 0.4) * (i % 2 ? abre : -abre) : 0; return [a[0] + dx * k - (dy / c) * s, a[1] + dy * k + (dx / c) * s]; });
  for (const [cor, extra] of [[cores[2], 1], [cores[1], 0.3], [cores[0], -0.4]]) for (let i = 0; i < n; i++) { const g = max(0.5, r * (1 - (i / n) * 0.6) + extra); if (r + extra > 0.3) t.parte(capsula(p[i], p[i + 1], g), cor.repeat(3)); }
  return p;
}

/** A estocada: uma agulha de luz de raio 60 para a direita, com o centro da folha em quem bate. */
function estocada(cena, nome, tons, meia) {
  folha(cena, nome, 6, 128, 28, (q, dx, dy) => {
    const ponta = 60 * min(1, (q + 1) / 2.2); const cauda = q < 2 ? 8 : 8 + (q - 1) * 11;
    if (dx < cauda || dx > ponta) return null;
    const u = (dx - cauda) / (ponta - cauda); // 0 atrás, 1 na ponta
    const larg = meia * u ** 0.6 * min(1, (1 - u) * 4.2) * (1 - q * 0.08) + 0.4;
    const d = abs(dy + sin(dx * 0.7 + q * 2) * 0.5);
    // Farpas de eletricidade dos dois lados
    if (d > larg) return d < larg + 3.4 && acaso(floor(dx / 3) + q * 17 + (dy > 0 ? 50 : 0)) > 0.84 && u > 0.25 ? tons[2] : null;
    return d < larg * 0.34 ? tons[0] : d < larg * 0.66 ? tons[1] : d < larg - 0.9 ? tons[2] : tons[3];
  });
}

export function gerarEfeitosDeRai(cena) {
  estocada(cena, 'par', ['#ffffff', P.Q, P.x, P.C], 5);
  estocada(cena, 'par_cobre', ['#ffffff', P.Q, P.x, P.Я], 6.6); // com o Cajado Para-Raios: mais larga, de beira de cobre

  // Estalo elétrico: raio 15. Quatro pontas tortas que giram e se apagam.
  pintar(cena, 'estalo_raio', 5, 44, 44, (t, q) => {
    const c = [22, 22]; const R = [8, 15, 17, 16, 13][q]; const r0 = [0, 0, 4, 8, 10][q];
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + q * 0.35 + acaso(i) * 0.5; const k = R * (0.75 + acaso(i + q * 5) * 0.35); if (q < 4 || i % 2) relampago(t, [c[0] + cos(a) * r0, c[1] + sin(a) * r0], [c[0] + cos(a) * k, c[1] + sin(a) * k], 3, 1.6, q < 3 ? 0.8 : 0.2, i + q * 9); }
    if (q < 3) t.parte(elipse(...c, 5 - q, 5 - q), 'wwQ');
  });

  // Faísca do Embalo, nos pés: duas línguas de raio que lambem de um lado para o outro.
  pintar(cena, 'faisca_embalo', 4, 40, 20, (t, q) => {
    for (const s of [-1, 1]) relampago(t, [20 + s * 4, 14], [20 + s * (12 + (q % 2) * 4), 8 + ((q + (s > 0 ? 1 : 0)) % 3) * 3], 4, 1.7, 0.4, q * 7 + s);
    relampago(t, [10 + q, 15], [30 - q, 15], 5, 1.4, 0.3, q * 5 + 3);
  });

  // Bobinas do manto: duas torres de cobre atrás dos ombros. Quadro 0 apagado; 1 a 3, acesas, com o arco entre elas.
  pintar(cena, 'bobinas', 4, 36, 30, (t, q) => {
    for (const x of [6, 26]) {
      t.parte(capsula([x + 2, 27], [x + 2, 12], 2.6), 'ЮЯ9', { tinta: 'K', cortes: [0.4, -0.3] });
      for (let y = 14; y < 27; y += 3) t.parte(capsula([x - 0.6, y + 0.4], [x + 4.6, y - 0.4], 0.6), 'ПЮЯ');
      t.parte(elipse(x + 2, 9.5, 3.6, 2.6), q ? 'wQx' : '8Ю9', { tinta: 'K', cortes: [0.2, -0.5] });
    }
    if (q) relampago(t, [11, 8], [25, 8 + (q % 2)], 5, 2.6, 0.4, q * 11);
  });

  // A haste que o raio deixa fincada.
  pintar(cena, 'haste_raio', 2, 28, 40, (t, q) => {
    t.parte(elipse(14, 36, 6, 2.2), 'δψδ', { tinta: 'K' });
    t.parte(capsula([14, 36], [14, 10], 1.4), 'ПЮЯ', { tinta: 'K' });
    for (const y of [30, 25, 20]) t.parte(capsula([11, y], [17, y - 1.4], 0.9), '8ЮЯ', { tinta: 'K' });
    t.parte(elipse(14, 8, 3.4, 3.4), 'wQx', { tinta: 'K' });
    relampago(t, [14, 8], [q ? 23 : 5, 4 + q * 3], 3, 1.8, 0.3, q * 7);
    relampago(t, [14, 8], [q ? 6 : 22, 13 - q * 3], 3, 1.6, 0.2, q * 7 + 4);
  });

  // O raio que o cajado chama: 144 de altura, cai no centro da base.
  pintar(cena, 'raio_chamado', 6, 64, 152, (t, q) => {
    const base = [32, 144];
    if (q === 0) { relampago(t, [34, 0], [30, 70], 5, 5, 0.6, 3); return; }
    const r = [0, 4.2, 3.4, 2.2, 1, 0.2][q];
    const p = relampago(t, [36, 0], base, 7, q > 3 ? 7 : 6, r, 3 + floor(q / 3) * 5);
    if (q < 5) for (const [i, s] of [[2, 1], [4, -1], [5, 1]]) relampago(t, p[i], [p[i][0] + s * (12 + q * 2), p[i][1] + 16 + q], 3, 2.6, r * 0.3, i + q * 3);
    if (q < 4) t.parte(poligono(Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * TAU; const k = i % 2 ? 6 : 14 + acaso(i + q) * 5; return [32 + cos(a) * k, 142 + sin(a) * k * 0.45]; })), q < 2 ? 'www' : 'QQQ');
  });

  // Anel de choque das bobinas: raio 72, feito de raios que correm em volta.
  folha(cena, 'anel_choque', 6, 156, 156, (q, dx, dy) => {
    const r = hypot(dx, dy); const a = atan2(dy, dx);
    const R = 72 * min(1, (q + 1.4) / 4);
    const dente = (s, n) => (abs(mod((a / TAU) * n + s, 1) - 0.5) * 4 - 1) * 5;
    let melhor = null;
    for (const [s, n, raio] of [[q * 0.3, 17, R], [q * -0.22 + 0.4, 13, R * 0.86]]) {
      const d = abs(r - raio + 5 - dente(s, n));
      const grossa = 4 - q * 0.45;
      if (d > grossa || (q > 2 && acaso(floor((a / TAU) * 40) + q * 3) < (q - 2) * 0.24)) continue;
      const cor = d < grossa * 0.35 ? P.w : d < grossa * 0.65 ? P.Q : d < grossa - 0.9 ? P.x : P.C;
      if (!melhor || cor === P.w) melhor = cor;
    }
    return melhor;
  });
}
