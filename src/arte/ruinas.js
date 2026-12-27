// Inimigos do bloco 1, as Ruínas. Cada função recebe a fase do passo (em radianos),
// "bote" (0 a 1, pose de ataque) e "morte" (0 a 1, o quanto já se desfez).
import { Tela, capsula, elipse, poligono, sombrear, trocarCores, TAU } from './boneco.js';

const { sin, cos, abs, floor, max, min, sqrt } = Math;
const SLIME = 'ηθμ'; const PELE = 'πρσ'; const FERRO = 'φχψ'; const COURO = 'κλN';

/** Slime: gota que anda aos pulos, com um osso boiando dentro. */
function slime(f, { bote = 0, morte = 0, pisca = false } = {}) {
  const t = new Tela(44, 36);
  const chao = 32;
  // Meio ciclo no chão, achatado; meio ciclo no ar, esticado
  const pulo = max(0, sin(f)) * (1 - bote); const achata = max(0, -sin(f)) * (1 - bote);
  const rx = (10 - pulo * 1.6 + achata * 2 + bote * 1.4) * (1 + morte * 0.75);
  const ry = (15.5 + pulo * 2.6 - achata * 3.6 - bote * 1.5) * (1 - morte * 0.86);
  const base = chao - pulo * 5; const x = 21 + bote * 3; const topo = base - ry;
  // Domo de fundo chato, com a barra ondulando
  const corpo = (px, py) => {
    const k = (base - py) / ry;
    if (k < 0 || k > 1) return null;
    const meia = rx * sqrt(max(0, 1 - k ** 2.3)) * (k < 0.16 ? 0.93 + k * 0.4 : 1) + (k < 0.3 ? sin(px * 0.9 + f) * 0.5 : 0);
    const u = (px - x - (k * k) * (bote * 4 - cos(f) * 1.4)) / meia;
    return abs(u) > 1 ? null : [u, k];
  };
  t.parte((px, py) => {
    const c = corpo(px, py); if (!c) return null;
    const [u, k] = c; const borda = max(abs(u), k);
    if (k < 0.13) return -1;
    if (borda > 0.8) return u < 0.1 && k > 0.35 ? 1 : u > 0.35 ? -1 : 0;
    return k < 0.3 && u > -0.3 ? -1 : 0; // miolo translúcido, mais escuro embaixo
  }, SLIME);
  if (morte < 0.5) {
    // Osso engolido, que balança com atraso
    const ox = x - 4.4 + cos(f) * 0.8; const oy = base - ry * 0.3 + sin(f - 1) * 0.8;
    t.parte(capsula([ox - 1.8, oy + 1.2], [ox + 1.8, oy - 1.2], 0.7), 'ηηη');
    for (const [dx, dy] of [[-2.4, 0.6], [-1.8, 2], [2.2, -1.8], [2.6, -0.6]]) t.ponto(ox + dx, oy + dy, 'η');
    // Olhos e boca
    const ex = x + 1.8 + bote * 2.4 - cos(f) * 0.5; const ey = base - ry * 0.56;
    for (const d of [-3.2, 3.4]) {
      if (pisca) { t.parte(capsula([ex + d - 1, ey + 0.6], [ex + d + 1, ey + 0.6], 0.5), 'KKK'); continue; }
      t.parte(elipse(ex + d, ey, 1.6, 2.3 - bote * 0.6), 'KKK');
      t.ponto(ex + d - 0.8, ey - 1.2, 'w');
      if (bote) t.parte(capsula([ex + d - Math.sign(d) * 1.4, ey - 1.6], [ex + d + Math.sign(d) * 1.4, ey - 3.2], 0.8), 'ννν');
    }
    if (bote || morte) {
      t.parte(elipse(ex + 0.4, ey + 4.6, 3.4 + bote, 1 + 2.4 * max(bote, morte)), 'ννK', { cortes: [2, -0.2] });
      if (bote) for (const d of [-2, 0.4, 2.6]) t.ponto(ex + d, ey + 3, 'η');
    } else t.parte(capsula([ex - 0.8, ey + 3.2], [ex + 1.2, ey + 3.2], 0.5), 'ννν');
    // Brilho molhado
    t.parte(capsula([x - rx * 0.52, topo + ry * 0.36], [x - rx * 0.34, topo + ry * 0.2], 0.9, 0.7), 'wLL', { cortes: [-0.4, -0.9] });
  }
  // Ao estourar vira poça, com gotas voando para os lados
  if (morte) for (let i = 0; i < 7; i++) {
    const a = -0.25 - (i / 6) * 2.65; const d = 7 + morte * 13; const r = (1.9 - (i % 3) * 0.4) * (1 - morte * 0.75);
    if (r > 0.4) t.parte(elipse(x + cos(a) * d, chao - 7 + sin(a) * d * 0.9 + morte * morte * 14, r, r), SLIME);
  }
  if (morte > 0.7) t.desfazer((morte - 0.7) * 2.2, 3);
  return t.contornar().m;
}

/** Orc Blindado: ombros largos, presas e um cutelo do tamanho da perna. golpe: o cutelo já desceu. */
function orc(f, { bote = 0, morte = 0, golpe = 0 } = {}) {
  const t = new Tela(66, 62);
  const passo = sin(f); const x = 27 + bote * -1 + golpe * 2; const y = 37 + abs(cos(f)) * 1.2 + golpe * 2;
  const perna = (s, longe) => {
    const o = [x + s * 4.4, y + 8.5]; const pe = [o[0] + passo * s * 3.4 + golpe * s * 1.5, 55 - max(0, cos(f) * s) * 2.4];
    t.parte(capsula(o, pe, 3.9, 3.1), longe ? 'λNN' : COURO, { tinta: 'K' });
    t.parte(capsula([pe[0], pe[1] - 3.4], [pe[0], pe[1] - 0.6], 3), longe ? 'χψψ' : FERRO, { tinta: 'K' });
    t.parte((px, py) => (py > pe[1] + 3 ? null : elipse(pe[0] + 1.6, pe[1] + 1.8, 4.7, 2.7)(px, py)), longe ? 'χψψ' : FERRO, { tinta: 'K' });
  };
  // Braço da arma: ângulo do cutelo, 0 para cima e + para a frente
  const ombroF = [x + 11, y - 2.6];
  const maoF = golpe ? [x + 16, y + 6] : [x + 13 - bote * 6 - passo * 1.2, y + 5 - bote * 21];
  const ang = golpe ? 1.95 : 0.5 - bote * 1.25 + passo * 0.06;
  const dir = [sin(ang), -cos(ang)]; const lado = [cos(ang), sin(ang)];
  const em = (a, l) => [maoF[0] + dir[0] * a + lado[0] * l, maoF[1] + dir[1] * a + lado[1] * l];
  const arma = () => {
    t.parte(capsula(em(-3.5, 0), em(5, 0), 1.2), 'nnN', { tinta: 'K' });
    const lamina = [em(4, -1.8), em(17, -2.4), em(19, 1), em(17, 6.4), em(9, 6), em(4, 2.6)];
    t.parte(poligono(lamina, (px, py) => { const l = (px - maoF[0]) * lado[0] + (py - maoF[1]) * lado[1]; return l > 4 ? 1 : l > 0.6 ? 0 : -1; }), FERRO, { tinta: 'K' });
    // Dentes no fio e ferrugem
    const d = em(12.5, 6.2); t.ponto(d[0], d[1], 'K');
    for (const [a, l] of [[8, 0.5], [9, 1], [14, -0.8], [14.6, 0]]) { const p = em(a, l); t.ponto(p[0], p[1], 'λ'); }
  };
  const bracoArma = () => {
    const j = [(ombroF[0] + maoF[0]) / 2 + (bote ? 3.5 : 2), (ombroF[1] + maoF[1]) / 2 + 1.5];
    t.parte(capsula(ombroF, j, 3.5, 3.1), PELE, { tinta: 'K' });
    arma();
    t.parte(capsula(j, maoF, 2.9, 2.7), PELE, { tinta: 'K' });
    t.parte(elipse(maoF[0], maoF[1], 2.9, 2.7), PELE, { tinta: 'K' });
  };
  const bracoLivre = () => {
    const o = [x - 10, y - 2]; const m = [o[0] - 2.6 + passo * 2.4 + golpe * 3, o[1] + 12.5 - bote * 3];
    const j = [(o[0] + m[0]) / 2 - 2.6, (o[1] + m[1]) / 2];
    t.parte(capsula(o, j, 3.7, 3.3), PELE, { tinta: 'K' });
    t.parte(capsula(j, m, 3.1, 2.7), PELE);
    t.parte(capsula([j[0] - 1.6, j[1] + 2.4], [j[0] + 3, j[1] + 3.2], 1.9), COURO, { tinta: 'K' });
    t.parte(elipse(m[0], m[1] + 1.2, 3.2, 3), PELE, { tinta: 'K' });
  };
  perna(1, true);
  if (bote) bracoArma();
  perna(-1, false);
  // Barriga de fora, com peitoral de ferro por cima
  t.parte(elipse(x, y + 3, 10.6, 10.2), PELE, { tinta: 'K' });
  t.parte((px, py) => { const l = elipse(x, y - 1, 11.2, 9)(px, py); return l === null || py > y + 3.4 - abs(px - x) * 0.22 ? null : abs(px - x - 0.5) < 0.6 ? -1 : l; }, FERRO, { tinta: 'K', cortes: [0.4, -0.3] });
  for (const s of [-6.4, 6.8]) t.ponto(x + s, y - 0.4, 'ψ');
  // Cinto com fivela e saiote de couro
  t.parte((px, py) => (elipse(x, y + 3, 11, 10.6)(px, py) === null || py < y + 7.4 || py > y + 10 ? null : px < x - 4 ? 1 : 0), 'κλλ', { tinta: 'K' });
  t.parte((px, py) => (abs(px - x - 1) < 2.2 && py > y + 6.8 && py < y + 10.6 ? (px < x ? 1 : 0) : null), 'φχχ', { tinta: 'K' });
  for (const s of [-5, 0, 5]) t.parte(poligono([[x + s - 2.6, y + 10], [x + s + 2.6, y + 10], [x + s + 2 + passo * 0.6, y + 14.5], [x + s - 1.6 + passo * 0.6, y + 14.5]], s < 0 ? 1 : 0), COURO, { tinta: 'K' });
  // Ombreiras com espinho
  if (!bote) bracoArma();
  t.parte(elipse(x + 11, y - 3.6, 4.2, 3.8), 'χψψ', { tinta: 'K' });
  bracoLivre();
  t.parte(poligono([[x - 13.4, y - 7], [x - 16.4, y - 11.8], [x - 10, y - 8.4]], 1), 'φχψ', { tinta: 'K' });
  t.parte(elipse(x - 10.4, y - 3.6, 5.2, 4.8), FERRO, { tinta: 'K', cortes: [0.3, -0.35] });
  t.ponto(x - 12, y - 2, 'ψ'); t.ponto(x - 8.6, y - 1.4, 'ψ');
  // Cabeça baixa entre os ombros
  const hx = x + 2.4 + bote * 0.5 + golpe * 2; const hy = y - 9.6 + golpe * 1.4;
  t.parte(capsula([hx - 5, hy + 0.6], [hx - 11, hy - 0.6 + sin(f - 1) * 0.4], 2, 0.7), PELE, { tinta: 'K' }); // orelha
  t.parte(elipse(hx, hy, 7.6, 7.4), PELE, { tinta: 'K' });
  t.parte(elipse(hx + 1.6, hy + 4.6, 6.6, 3.8), PELE, { tinta: 'σ', cortes: [0, -0.65] }); // queixo
  // Elmo de placa com nasal e chifre lascado
  for (const [a, b, r] of [[[hx - 5, hy - 4.6], [hx - 9, hy - 7], 1.9], [[hx - 9, hy - 7], [hx - 9.6, hy - 11], 1.4]]) t.parte(capsula(a, b, r, r - 0.6), 'tTo', { tinta: 'K' });
  t.parte((px, py) => (py > hy - 2.6 ? null : elipse(hx, hy - 1, 8.2, 7.6)(px, py)), FERRO, { tinta: 'K', cortes: [0.35, -0.35] });
  t.parte((px, py) => (py > hy - 3.6 && py < hy - 1.8 && abs(px - hx) < 8.8 ? (px < hx - 2 ? 1 : 0) : null), 'φχψ', { tinta: 'K' });
  t.parte((px, py) => (abs(px - hx - 2.6) < 1 && py > hy - 2.4 && py < hy + 1.4 ? 0 : null), 'χχχ');
  for (const [dx, r] of [[-1.2, 1.4], [5.6, 1]]) {
    t.parte((px, py) => (abs(px - hx - dx) < r + 0.6 && py > hy - 1.6 && py < hy + 1.6 ? 0 : null), 'KKK');
    t.parte((px, py) => (abs(px - hx - dx) < r && py > hy - 1 && py < hy + 1.2 ? 0 : null), bote || golpe ? '444' : 'yyy');
  }
  // Boca e presas
  t.parte((px, py) => (px > hx - 3 && px < hx + 6.4 && py > hy + 4.4 && py < hy + 5.4 + (bote || golpe ? 2 : 0) ? 0 : null), 'KKK');
  for (const dx of [-2, 5]) t.parte(capsula([hx + dx, hy + 5.4], [hx + dx - 0.2, hy + 3], 0.85, 0.6), 'wtT', { tinta: 'σ' });
  return (morte > 0 ? t.desfazer(morte, 5) : t).contornar().m;
}

/** Morcego: asas maiores que o corpo e orelhas maiores que a cara. */
function morcego(f, { morte = 0 } = {}) {
  const t = new Tela(48, 36);
  const bate = cos(f); const x = 24; const y = 19 - sin(f) * 2.2;
  for (const s of [1, -1]) {
    const ponta = [x + s * (19 - abs(bate) * 2), y - bate * 11 - 1]; const dobra = [x + s * 9, y - 5 - bate * 5];
    const asa = [[x + s * 2.4, y - 2.4], dobra, ponta, [x + s * 15.5, y + 3.4 - bate * 4], [x + s * 12, y + 1.4 - bate * 2.4], [x + s * 9, y + 5 - bate * 2], [x + s * 6, y + 2.4], [x + s * 3, y + 4.6]];
    t.parte(poligono(asa, (px, py) => (abs(px - x) > 13 ? 0 : (px - x) * s > 7 ? -0.2 : 0.2) - (py > y ? 0.4 : 0)), 'vuu', { tinta: 'K' });
    // Dedos da asa
    t.parte(capsula([x + s * 2.4, y - 2.4], dobra, 1.1), 'Vvv'); t.parte(capsula(dobra, ponta, 1, 0.6), 'Vvv');
    for (const p of [asa[4], asa[5]]) t.parte(capsula(dobra, p, 0.55), 'vvv');
  }
  t.parte(elipse(x, y + 1, 5.6, 6), 'Vvu', { tinta: 'K' });
  for (const s of [-1, 1]) {
    t.parte(poligono([[x + s * 0.6, y - 3], [x + s * 5.4, y - 11], [x + s * 5.8, y - 1.6]], s < 0 ? 1 : 0), 'Vvu', { tinta: 'K' });
    t.parte(poligono([[x + s * 2.4, y - 3.4], [x + s * 4.7, y - 8], [x + s * 4.8, y - 2.6]], 0), 'ppp');
  }
  for (const d of [-1.8, 2.6]) { t.parte(elipse(x + d, y - 0.4, 1.4, 1.5), 'KKK'); t.ponto(x + d + 0.2, y - 0.6, 'y'); }
  t.parte((px, py) => (abs(px - x - 0.4) < 2.6 && py > y + 2 && py < y + 4 ? 0 : null), 'KKK');
  for (const d of [-1.4, 1.8]) t.ponto(x + d, y + 2.4, 'w');
  for (const d of [-2, 1.6]) t.parte(capsula([x + d, y + 6], [x + d, y + 8], 0.6), 'uuu');
  return (morte ? t.desfazer(morte, 8) : t).contornar().m;
}

/** Goblin: cabeçudo, orelhudo e curvado. xama: túnica e cajado de osso no lugar da faca. */
function goblin(f, { bote = 0, morte = 0, golpe = 0 } = {}, xama = false) {
  const t = new Tela(58, 58);
  const chao = 53; const passo = sin(f); const x = 25 + golpe * 3 - bote * 1; const y = 41 + abs(cos(f)) * 1.1 + golpe * 1.5;
  const VERDE = '123'; const PANO = xama ? 'τυω' : 'ιλN';
  const perna = (s, longe) => {
    const o = [x + s * 2.8, y + 3]; const pe = [o[0] + passo * s * 3.6 + golpe * s * 2.4, chao - 1.8 - max(0, cos(f) * s) * 2.6];
    t.parte(capsula(o, pe, 2, 1.6), longe ? '233' : VERDE, { tinta: 'K' });
    t.parte(elipse(pe[0] + 1.4, pe[1] + 0.8, 3, 1.6), longe ? 'λNN' : 'κλN', { tinta: 'K' });
  };
  const ombro = [x + 3.4, y - 3.6];
  const mao = golpe ? [x + 11, y - 1] : xama ? [x + 11 - bote * 1.5, y - 0.6 - bote * 6] : [x + 7 + bote * 4 + passo * 1.6, y + 1.4 - bote * 15];
  const arma = () => {
    if (xama) {
      const ang = 0.12 - bote * 0.35 + golpe * 0.5; const d = [sin(ang), -cos(ang)];
      const em = (a, l = 0) => [mao[0] + d[0] * a + l * cos(ang), mao[1] + d[1] * a + l * sin(ang)];
      t.parte(capsula(em(-10 + bote * 3), em(12), 0.95), 'nnN', { tinta: 'K' });
      const c = em(15.4); const brilho = bote || golpe;
      if (brilho) t.parte(elipse(c[0], c[1], 6.4 + bote, 6.4 + bote), '666', { tinta: null });
      t.parte(elipse(c[0], c[1], 4, 3.8), 'wtT', { tinta: 'K' }); // caveira de bicho
      t.parte(elipse(c[0] + 2.6, c[1] + 1.8, 2.6, 1.8), 'wtT');
      t.parte(elipse(c[0] + 0.6, c[1] - 0.2, 1.2, 1.2), brilho ? '555' : 'KKK');
      for (const s of [-1, 1]) t.parte(capsula(em(18, s * 2), em(22, s * 4.4), 0.9, 0.5), 'tTT', { tinta: 'K' });
      for (const [l, h] of [[-2.2, 3 + sin(f - 1)], [-3.4, 5 + sin(f - 1.6)]]) { const p = em(10.5, l); t.parte(capsula(p, [p[0] - sin(f) * 0.7, p[1] + h], 0.6), l < -3 ? 'yyz' : 'BBD'); }
      return;
    }
    const ang = golpe ? 1.75 : 0.85 - bote * 1.5; const d = [sin(ang), -cos(ang)]; const l = [cos(ang), sin(ang)];
    const em = (a, k) => [mao[0] + d[0] * a + l[0] * k, mao[1] + d[1] * a + l[1] * k];
    t.parte(poligono([em(1.6, -1.4), em(9, -1.6), em(12.5, 0.4), em(9, 2.2), em(1.6, 1.8)], (px, py) => ((px - mao[0]) * l[0] + (py - mao[1]) * l[1] > 0.6 ? 1 : 0)), 'φχψ', { tinta: 'K' });
    t.parte(capsula(em(1.6, -2.4), em(1.6, 2.6), 0.9), 'nnN', { tinta: 'K' });
  };
  const braco = () => {
    if (!golpe && bote) arma();
    const j = [(ombro[0] + mao[0]) / 2 + (bote ? -1.4 : 1), (ombro[1] + mao[1]) / 2 + 1.6];
    t.parte(capsula(ombro, j, 1.9, 1.7), VERDE, { tinta: 'K' });
    if (golpe || !bote) arma();
    t.parte(capsula(j, mao, 1.7, 1.6), VERDE, { tinta: 'K' });
    t.parte(elipse(mao[0], mao[1], 2.1, 2), VERDE, { tinta: 'K' });
  };
  // Braço de trás
  const m2 = [x - 6 - passo * 2.6, y + 3 - (xama ? bote * 7 : 0)];
  t.parte(capsula([x - 3, y - 3], m2, 1.8, 1.6), '233', { tinta: 'K' }); t.parte(elipse(m2[0], m2[1] + 0.6, 2, 2), '233', { tinta: 'K' });
  perna(1, true); if (bote && xama) braco(); perna(-1, false);
  if (xama) t.parte(poligono([[x - 4.6, y - 6], [x + 4.6, y - 6], [x + 7 + passo, y + 7.6], [x + 3, y + 6.4], [x + 0.4, y + 8.4], [x - 3, y + 6.6], [x - 7 + passo, y + 8]], (px, py) => (px < x - 2.6 ? 1 : px > x + 3 || py > y + 5 ? -1 : 0)), PANO, { tinta: 'K' });
  else {
    t.parte(elipse(x, y - 0.6, 5.4, 6), VERDE, { tinta: 'K' });
    t.parte((px, py) => { const l = elipse(x, y - 0.6, 5.7, 6.3)(px, py); return l === null || (py < y + 1.6 && abs(px - x + (y - py) * 0.7) > 1.6) ? null : l; }, PANO, { tinta: 'K' });
  }
  t.parte((px, py) => (abs(px - x) < 5.6 && abs(py - y - 1.6) < 0.9 ? (px < x - 1 ? 1 : 0) : null), 'κλλ');
  // Cabeça para a frente, orelhas compridas
  const hx = x + 3.6 + golpe * 1.6; const hy = y - 11.4 + golpe * 1.4 - bote * 0.6; const abana = sin(f - 1) * 0.9;
  t.parte(poligono([[hx + 4, hy - 1], [hx + 13.5, hy - 5.6 + abana], [hx + 5.6, hy + 3.4]], -0.2), '233', { tinta: 'K' });
  t.parte(elipse(hx, hy, 7.6, 6.8), VERDE, { tinta: 'K' });
  t.parte(elipse(hx + 1.6, hy + 3.6, 5.2, 3.6), VERDE, { cortes: [0.9, -0.55] });
  t.parte(poligono([[hx - 4, hy - 2.4], [hx - 15.5, hy - 5.4 + abana], [hx - 5, hy + 3.4]], (px, py) => (py < hy - 1.6 ? 1 : 0)), VERDE, { tinta: 'K' });
  t.parte(poligono([[hx - 6, hy - 1], [hx - 12.6, hy - 3.8 + abana], [hx - 6, hy + 1.6]], 0), 'SSS');
  // Capuz de couro ou penas do xamã
  t.parte((px, py) => { const l = elipse(hx - 0.4, hy - 0.6, 8.2, 7.4)(px, py); return l === null || py > hy - 2.6 + (px - hx) * 0.12 ? null : l; }, PANO, { tinta: 'K', cortes: [0.45, -0.3] });
  if (xama) for (const [a, c] of [[-0.75, 'rRR'], [-0.35, 'yzz'], [0.05, 'BDD']]) t.parte(capsula([hx - 1 + sin(a) * 6, hy - 1 - cos(a) * 6], [hx - 1 + sin(a) * 13, hy - 1 - cos(a) * 13 + abana * 0.5], 1.5, 0.5), c === 'rRR' ? 'pSS' : c, { tinta: 'K' });
  else t.parte(capsula([hx - 5.4, hy - 5], [hx - 9.4, hy - 7.6 - abana * 0.4], 2.2, 0.7), PANO, { tinta: 'K' });
  // Olhos amarelos, nariz pontudo e sorriso torto
  for (const [d, r] of [[0.2, 1.9], [5, 1.5]]) { t.parte(elipse(hx + d, hy + 0.4, r + 0.5, 1.9), 'KKK'); t.parte(elipse(hx + d, hy + 0.4, r, 1.4), bote || golpe ? '444' : 'yyy'); t.ponto(hx + d + 0.4, hy + 0.2, 'K'); }
  t.parte(poligono([[hx + 2, hy + 0.6], [hx + 9.4, hy + 3.2], [hx + 3, hy + 4]], 1), '122', { tinta: '3' });
  t.parte((px, py) => (px > hx - 1.6 && px < hx + 5.4 && abs(py - hy - 5) < 0.6 + (bote || golpe ? 0.6 : 0) ? 0 : null), 'KKK');
  for (const d of [-0.6, 2.4, 4.4]) t.ponto(hx + d, hy + 4.6, 'w');
  if (!bote || !xama) braco();
  return (morte > 0 ? t.desfazer(morte, 9) : t).contornar().m;
}

/** Javali: corcova de pelos duros, presas grandes. voa: a galope, esticado. */
function javali(f, { bote = 0, morte = 0, voa = false } = {}) {
  const t = new Tela(66, 50);
  const chao = 45; const baixo = voa ? 0 : bote * 2.4; const x = 30 - bote * (voa ? -2 : 3); const y = 28 + abs(cos(f)) * 1 + baixo - (voa ? 1.5 + sin(f) * 1.5 : 0);
  const PELO = 'ΓΔΛ';
  const pata = (ox, fase, longe) => {
    const g = voa ? sin(f + fase) * 9 : sin(f + fase) * 3.6; const alto = voa ? 2 + max(0, cos(f + fase)) * 4 : max(0, cos(f + fase)) * 3 * (1 - bote);
    const o = [x + ox, y + 5]; const pe = [o[0] + g, chao - 1.6 - alto]; const j = [(o[0] + pe[0]) / 2 + (ox > 0 ? 1.4 : -1.8), (o[1] + pe[1]) / 2];
    t.parte(capsula(o, j, 3.2, 2.1), longe ? 'ΔΛΛ' : PELO, { tinta: 'K' }); t.parte(capsula(j, pe, 1.9, 1.5), longe ? 'ΛΛΛ' : 'ΔΛΛ', { tinta: 'K' });
    t.parte(elipse(pe[0] + 0.6, pe[1] + 0.6, 2.2, 1.4), 'kkk', { tinta: 'K' });
  };
  pata(9, 2.4, true); pata(-10, 0.8, true);
  // Rabo
  t.parte(capsula([x - 15, y - 2], [x - 19.5, y - 5 + sin(f * 2) * 1.6], 1, 0.7), 'ΔΔΛ', { tinta: 'K' });
  // Corpo: ombros altos, traseira baixa
  const giro = voa ? 0.02 : 0.14 + bote * 0.1;
  t.parte(elipse(x - 5, y + 1, 11.6, 8.4, giro * 0.5), PELO, { tinta: 'K' });
  t.parte(elipse(x + 5, y - 1.6, 11.6, 10.4), PELO, { cortes: [0.45, -0.4] });
  t.parte(elipse(x - 1, y + 5.6, 9, 3.6), 'ΔΛΛ', { cortes: [0.8, 0.2] });
  // Crina eriçada, que sobe quando ele vai atacar
  for (let i = 0; i < 8; i++) {
    const a = -0.95 + i * 0.24; const o = [x + 3 + sin(a) * 12, y - 1 - cos(a) * 9.6]; const c = 4.4 + (i % 2) * 1.6 + bote * 2.6;
    t.parte(poligono([[o[0] - 2.2, o[1] + 1.4], [o[0] + sin(a - 0.6) * c - bote, o[1] - cos(a - 0.6) * c], [o[0] + 2.2, o[1] + 1.4]], i % 2 ? 0 : -0.6), 'ΛΛk', { tinta: 'K' });
  }
  for (const [px, py] of [[-10, -3], [-6, 1], [-2, -4], [2, 2], [5, -5], [-12, 2]]) { t.ponto(x + px, y + py, 'Λ'); t.ponto(x + px + 1, y + py + 1, 'Λ'); }
  // Cabeça baixa, focinho e presas
  const hx = x + 16; const hy = y + 1.5 + bote * (voa ? 1 : 3);
  t.parte(poligono([[hx - 6, hy - 5], [hx - 5, hy - 12.5], [hx - 0.4, hy - 6]], 0), 'ΔΛΛ', { tinta: 'K' });
  t.parte(elipse(hx, hy, 8, 7), PELO, { tinta: 'K' });
  t.parte(capsula([hx + 3, hy + 2], [hx + 10, hy + 3.6], 5, 3.7), PELO, { cortes: [0.5, -0.3] });
  t.parte(elipse(hx + 13, hy + 3.6, 2.3, 3.6), 'pSS', { tinta: 'K' });
  t.ponto(hx + 12.6, hy + 2.4, 'k'); t.ponto(hx + 13.4, hy + 4.6, 'k');
  t.parte(poligono([[hx - 8, hy - 4], [hx - 8.4, hy - 13], [hx - 2, hy - 6]], 1), 'ΓΔΛ', { tinta: 'K' });
  for (const [d, r] of [[4.4, 1.8]]) { t.parte(capsula([hx + d, hy + 6], [hx + d + 2.6, hy + 4.6], r, r * 0.8), 'wtT', { tinta: 'K' }); t.parte(capsula([hx + d + 2.6, hy + 4.6], [hx + d + 3, hy - 0.6], r * 0.8, 0.4), 'wtT', { tinta: 'K' }); }
  t.parte(capsula([hx + 0.4, hy - 3.6], [hx + 5, hy - 1.6], 1), 'kkk'); // sobrancelha
  t.parte(elipse(hx + 2.4, hy - 1.2, 1.9, 1.5), 'KKK'); t.parte(elipse(hx + 2.6, hy - 1, 1.2, 1), bote ? '444' : 'yyy');
  pata(6, 0, false); pata(-13, 3.4, false);
  // Bufadas de poeira no preparo
  if (bote && !voa) for (const [d, r] of [[-20, 3], [-24, 2.2], [-16, 2]]) t.parte(elipse(x + d + sin(f) * 1.5, chao - r + 1, r + bote, r), 'tTT');
  return (morte > 0 ? t.desfazer(morte, 4) : t).contornar().m;
}

/** Aranhinha: nasce dos casulos da Rainha. */
function aranhinha(f, { morte = 0 } = {}) {
  const t = new Tela(36, 26);
  const x = 17; const y = 14 + sin(f * 2) * 0.6;
  for (const longe of [true, false]) for (let i = 0; i < 4; i++) {
    const s = i < 2 ? 1 : -1; const g = sin(f + i * 1.7 + (longe ? 2 : 0)) * 2; const o = [x + 2 + s * 1.6, y]; const pe = [x + 2 + s * (6.5 + (i % 2) * 5) + g, 22 - (longe ? 2.4 : 0)];
    const j = [(o[0] + pe[0]) / 2 + s * 1.5, y - 6 - (i % 2) + (longe ? -0.6 : 0)];
    t.parte(capsula(o, j, 0.9), longe ? 'ωωω' : 'υυω'); t.parte(capsula(j, pe, 0.8, 0.5), longe ? 'ωωω' : 'υυω');
  }
  t.parte(elipse(x - 4, y - 1.6, 6.2, 5.2), 'τυω', { tinta: 'K' });
  for (const [a, b] of [[-5, -3], [-3, -3], [-4, -2], [-4, 0]]) t.ponto(x + a, y + b, 'ε');
  t.parte(elipse(x + 4, y, 4, 3.6), 'τυω', { tinta: 'K' });
  for (const [a, b] of [[4, -1.4], [6.4, -1], [5, 0.6], [7, 0.8]]) t.ponto(x + a, y + b, 'y');
  return (morte > 0 ? t.desfazer(morte, 2) : t).contornar().m;
}

/** Casulo de seda: pulsa cada vez mais forte, com patas se mexendo dentro. */
function casulo(f, { morte = 0 } = {}) {
  const t = new Tela(30, 34);
  const p = max(0, sin(f)); const x = 15 + sin(f * 2) * 0.5; const y = 18;
  t.parte(capsula([15, 2], [x, 9], 0.8, 1.2), 'TTo');
  t.parte(elipse(x, y, 7 + p, 10.4 - p * 0.6), 'wtT', { cortes: [0.35, -0.3] });
  t.parte(elipse(x + 0.6, y + 1, 3.2 + p, 4.6 + p), 'υυω');
  for (const s of [-1, 1]) t.ponto(x + 0.6 + s * 1.6, y + 0.4, p > 0.2 ? '4' : 'y');
  for (let i = -2; i < 3; i++) { const yy = y + i * 3.8; const l = 6.8 * sqrt(max(0, 1 - ((yy - y) / 11) ** 2)); for (let k = -l; k <= l; k++) if (abs(i) > 0 || abs(k) > 4) t.ponto(x + k, yy + k * 0.35 * (i % 2 ? 1 : -1), 'T'); }
  for (const s of [-1, 1]) t.parte(capsula([x + s * 5, y + 6], [x + s * 11, y + 12 + p * 0.5], 0.6, 0.5), 'TTT');
  return (morte > 0 ? t.desfazer(morte, 7) : t).contornar().m;
}

const DESFAZ = [0.12, 0.35, 0.58, 0.8];
/** Quadros por tipo. "a" é ataque e "m" é morte. chao: centro, altura e largura da sombra. */
export const RUINAS = {
  slime: { pintar: slime, anda: 8, chao: [21, 33, 9], ataque: [{ bote: 0.45 }, { bote: 1 }, { bote: 0.8 }], morte: [0.15, 0.45, 0.75, 1] },
  morcego: { pintar: morcego, anda: 6, chao: [24, 33, 6], ataque: [], morte: DESFAZ },
  orc: { pintar: orc, anda: 8, chao: [27.5, 58, 13], ataque: [{ bote: 0.6 }, { bote: 1 }, { golpe: 1 }], morte: DESFAZ },
  goblin: { pintar: goblin, anda: 8, chao: [25, 54, 8], ataque: [{ bote: 0.6 }, { bote: 1 }, { golpe: 1 }], morte: DESFAZ },
  xama: { pintar: (f, o) => goblin(f, o, true), anda: 8, chao: [25, 54, 8], ataque: [{ bote: 0.6 }, { bote: 1 }, { golpe: 1 }], morte: DESFAZ },
  javali: { pintar: javali, anda: 8, chao: [32, 46, 16], ataque: [{ bote: 0.5 }, { bote: 1 }, { bote: 0.6, voa: true }, { bote: 0.6, voa: true }], morte: DESFAZ },
  aranhinha: { pintar: aranhinha, anda: 6, chao: [17, 23, 10], ataque: [], morte: DESFAZ },
  casulo: { pintar: casulo, anda: 6, chao: [15, 31, 9], ataque: [], morte: DESFAZ, raro: true },
};

/** Cores do Séquito (sombra), da Guarda Abissal (gelo) e da Legião Voltaica (raio). */
const claros = 'wtLηYyφαιπτ1ΓVipБФЧИ'; const medios = 'θχβκρυ2ΔTvnSBzДШЙ'; const escuros = 'μνψγδλσω3ΛuoεζkNDЖЩЭЦ';
const tingir = (claro, medio, escuro, resto = {}) => Object.fromEntries([...[...claros].map((c) => [c, claro]), ...[...medios].map((c) => [c, medio]), ...[...escuros].map((c) => [c, escuro]), ...Object.entries(resto)]);
const SOMBRIO = tingir('P', 'U', 'Z', { y: 'M', 4: 'M', 5: 'w', 6: 'Z', K: 'K', X: 'K' });
const GLACIAL = tingir('i', 'I', 'J', { y: 'A', 4: 'A', 5: 'w', 6: 'J' });
const VOLTAICO = tingir('x', 'U', 'Z', { y: 'w', 4: 'w', 5: 'w', 6: 'Z' });

/** Contorno dourado dos elites, por fora do contorno escuro. */
function dourar(m) {
  const cheio = (x, y) => m[y]?.[x] !== undefined && m[y][x] !== '.';
  return m.map((l, y) => l.map((c, x) => (c === '.' && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1)) ? 'y' : c)));
}

/** Todos os quadros de uma tabela de inimigos: passo, ataque, morte, elite e a versão de sombra. "pronto" recebe os desenhos sem sombra no chão. */
export function montarQuadros(tabela, pronto = {}) {
  const d = {};
  for (const [id, { pintar, anda, ataque, morte, chao, raro }] of Object.entries(tabela)) {
    const por = (nome, m, noChao = true) => {
      pronto[nome] = m;
      d[nome] = noChao ? sombrear(m, ...chao) : m;
      if (!raro) d[`${nome}_e`] = noChao ? sombrear(dourar(m), ...chao) : dourar(m);
    };
    for (let i = 0; i < anda; i++) por(`${id}_${i}`, pintar((i / anda) * TAU, { pisca: id === 'slime' && i === anda - 1 }));
    ataque.forEach((o, i) => por(`${id}_a${i}`, pintar(o.voa ? i * Math.PI : i * 1.3 + 0.6, o)));
    morte.forEach((m, i) => por(`${id}_m${i}`, pintar(0.6, { morte: m }), false));
    if (!raro) for (let i = 0; i < anda; i += 2) d[`${id}_s${i / 2}`] = trocarCores(pronto[`${id}_${i}`], SOMBRIO);
  }
  return d;
}

export function quadrosDasRuinas() {
  const pronto = {};
  const d = montarQuadros(RUINAS, pronto);
  for (let i = 0; i < 4; i++) d[`guarda_${i}`] = trocarCores(pronto[`orc_${i * 2}`], GLACIAL);
  for (let i = 0; i < 3; i++) d[`guarda_a${i}`] = trocarCores(pronto[`orc_a${i}`], GLACIAL);
  for (let i = 0; i < 4; i++) d[`legiao_${i}`] = trocarCores(pronto[`goblin_${i * 2}`], VOLTAICO);
  d.legiao_a = trocarCores(pronto.goblin_a2, VOLTAICO);
  return d;
}
