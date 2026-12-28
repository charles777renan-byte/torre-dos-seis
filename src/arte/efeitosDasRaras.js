// Desenhos dos efeitos das Míticas de nascença, das Únicas de cima e das Secretas. Cada folha só é pintada se alguém veste a peça.
import { PALETA } from './paleta.js';
import { Tela, capsula, contornado, elipse, poligono } from './boneco.js';
import { folha } from './efeitosDePoder.js';

const { sin, cos, abs, floor, max, min, sqrt, hypot, atan2, PI } = Math;
const TAU = PI * 2;

function telas(cena, nome, quadros, l, a, montar) {
  const feitas = Array.from({ length: quadros }, (_, q) => montar(q));
  folha(cena, nome, quadros, l, a, (q, dx, dy) => PALETA[feitas[q][floor(dy + a / 2)][floor(dx + l / 2)]]);
}

/** Estrela de quatro pontas que respira. */
function estrelaViva(cena) {
  folha(cena, 'estrela_viva', 4, 19, 19, (q, dx, dy) => {
    const longa = [8.6, 7.2, 8.2, 6.4][q];
    const [x, y] = [abs(dx), abs(dy)];
    const ponta = (a, b, l) => a <= l && b <= 2.6 * (1 - a / l) ** 1.4 + 0.25;
    const d = hypot(dx, dy);
    if (d < 2.2) return '#ffffff';
    if (ponta(x, y, longa) || ponta(y, x, longa)) return max(x, y) > longa * 0.66 ? '#b9c4ff' : '#fff2b0';
    if (abs(x - y) < 0.8 && d < longa * 0.55) return '#8fa0ff';
    return d < 4.4 ? '#2c3a96c0' : null;
  });
}

/** Estrela que desce em diagonal e estoura no chão. O chão fica 44 abaixo do meio da folha. */
function estrelaCai(cena) {
  const TONS = ['#ffffff', '#fff2b0', '#b9c4ff', '#5a6cf0', '#2c3a96'];
  folha(cena, 'estrela_cai', 7, 96, 132, (q, dx, dy) => {
    const chao = 44;
    if (q < 2) { // o risco no céu
      const cabeca = q ? 30 : -14;
      const u = cabeca - dy;
      const eixo = (chao - dy) * 0.36;
      const v = abs(dx - eixo);
      if (u < -4 || u > 62) return null;
      if (u < 5) return hypot(dx - (chao - cabeca) * 0.36, dy - cabeca) < 5.5 ? (v < 3 ? TONS[0] : TONS[1]) : null;
      const larga = 4.6 * (1 - u / 62);
      return v < larga * 0.35 ? TONS[1] : v < larga * 0.7 ? TONS[2] : v < larga ? TONS[3] : null;
    }
    const y = (dy - chao) / 0.72;
    const d = hypot(dx, y);
    const a = atan2(y, dx);
    const R = [0, 0, 24, 33, 35, 35, 34][q];
    const pontas = 0.62 + 0.38 * abs(cos(a * 4 + 0.2)) ** 3;
    const alto = q < 5 ? 26 - (q - 2) * 8 : 0; // coluna de luz que ainda sobe
    if (dy < chao && dy > chao - alto && abs(dx) < 3.4 * (1 - (chao - dy) / alto)) return TONS[0];
    if (d > R * pontas) return q > 2 && d < R && d > R - 2.2 && sin(a * 14 + q) > 0 ? TONS[2] : null;
    const furo = [0, 0, -1, 0.18, 0.5, 0.74, 0.9][q];
    const k = d / (R * pontas);
    if (k < furo + sin(a * 7 + q) * 0.06) return null;
    return TONS[min(4, floor(k * 3.4 + max(0, q - 3) * 0.7))];
  });
}

/** Onda que nasce em você: um anel de cristais apontados para fora, com o miolo que se abre. */
function ondaDoSaber(cena) {
  const RAIO = [26, 52, 74, 88, 95, 96, 96];
  folha(cena, 'onda_do_saber', 7, 200, 200, (q, dx, dy) => {
    const R = RAIO[q];
    const d = hypot(dx, dy);
    if (d > R) return null;
    const a = atan2(dy, dx) / TAU + 0.5 + q * 0.012;
    const n = 20;
    const u = abs(((a * n) % 1) - 0.5) * 2; // 0 no eixo de cada cristal, 1 entre dois
    const largo = [18, 24, 26, 24, 19, 13, 7][q];
    const k = (R - d) / largo; // 0 na ponta, 1 no pé
    if (q > 4 && (floor(a * n) + q) % 3 === 0) return null; // no fim, o anel se parte
    if (k <= 1 && u < 0.18 + k * 0.72) return u < 0.2 && k > 0.2 ? '#ffffff' : u < 0.5 ? '#aef7ff' : '#4ae0e8';
    if (k > 1 && k < 1.16) return '#1f8ea8';
    const dentro = R - largo - 9 - q * 2;
    return q < 5 && d < dentro && d > dentro - 3 && u > 0.3 ? '#4ae0e8' : null;
  });
}

/** O dado: quatro quadros rolando no ar e as seis faces. */
function dado(cena) {
  const PONTOS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  telas(cena, 'dado', 10, 25, 25, (q) => {
    const t = new Tela(25, 25);
    const c = 12.5;
    if (q < 4) {
      const g = (q / 4) * (PI / 2) + 0.3;
      const canto = (k, r = 10) => [c + cos(g + (k * PI) / 2) * r, c + sin(g + (k * PI) / 2) * r];
      const meio = [c + cos(g * 2) * 1.6, c + sin(g * 2) * 1.6];
      [0, 1, 2, 3].forEach((k) => t.parte(poligono([canto(k), canto(k + 1), meio], 0), k === 2 ? 'www' : k === 3 ? 'БББ' : k === 1 ? 'ДДД' : 'ЖЖЖ'));
      [0, 1, 2, 3].forEach((k) => { const [a, b] = [canto(k, 6), canto(k + 1, 6)]; t.parte(elipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 1.3, 1.3), 'KKK'); });
      return contornado(t.m);
    }
    const n = q - 3;
    const ouro = n === 6;
    t.parte((x, y) => (x >= 4 && x < 21 && y >= 4 && y < 22 && !((x < 5 || x >= 20) && (y < 5 || y >= 21)) ? (y >= 19 ? (ouro ? 'C' : 'Ж') : x >= 19 ? (ouro ? 'z' : 'Д') : y < 6 ? 'w' : ouro ? 'y' : 'Б') : null), 'www');
    for (const [x, y] of PONTOS[n]) t.parte(elipse(12 + x * 4.4, 12 + y * 4.4, n === 1 ? 2.6 : 1.7, n === 1 ? 2.6 : 1.7), n === 1 ? 'JJJ' : 'KKK');
    return contornado(t.m);
  });
}

/** Ovo de cinza: as trincas abrem de quadro em quadro. */
function ovoCinza(cena) {
  const TRINCAS = [
    [[14, 8], [17, 13], [13, 17], [18, 22]], [[17, 13], [23, 15], [25, 20]], [[13, 17], [8, 19], [6, 24]], [[18, 22], [16, 28], [20, 32]],
    [[14, 8], [10, 5]], [[23, 15], [21, 9]], [[16, 28], [10, 30]],
  ];
  telas(cena, 'ovo_cinza', 4, 32, 38, (q) => {
    const t = new Tela(32, 38);
    t.parte(Object.assign((x, y) => {
      const v = (y - 20) / (y < 20 ? 16.5 : 14.5);
      const u = (x - 16) / 12.6;
      if (u * u + v * v > 1) return null;
      const luz = -u * 0.6 - v * 0.75;
      return luz > 0.62 ? 'φ' : luz > 0.2 ? 'է' : luz > -0.35 ? 'ը' : 'թ';
    }, { caixa: [3, 3, 30, 36] }), 'φըթ');
    const quantas = [2, 4, 6, 7][q];
    for (let i = 0; i < quantas; i++) for (let k = 1; k < TRINCAS[i].length; k++) {
      const [a, b] = [TRINCAS[i][k - 1], TRINCAS[i][k]];
      if (q > 1) t.parte(capsula(a, b, 1.5), 'գգգ');
      t.parte(capsula(a, b, q > 1 ? 0.9 : 0.7), q > 2 ? 'www' : q > 0 ? 'աաա' : 'բբբ');
    }
    return contornado(t.m);
  });
}

/** Espelho de pé, com moldura de prata. O brilho desce pelo vidro. */
function espelhoChao(cena) {
  telas(cena, 'espelho_chao', 4, 32, 48, (q) => {
    const t = new Tela(32, 48);
    t.parte(elipse(16, 43, 11, 3), 'χψδ');
    t.parte(poligono([[13, 36], [19, 36], [21, 43], [11, 43]], 0), 'χχχ');
    t.parte(elipse(16, 20, 12.5, 18), 'mφχ');
    t.parte(elipse(16, 20, 9.6, 15), 'ФЧШ');
    t.parte(elipse(17.4, 22, 7.4, 12), 'ЧШЩ');
    const desce = 6 + q * 8;
    t.parte((x, y) => (hypot((x - 16) / 9, (y - 20) / 14.4) < 1 && abs(y - desce + (x - 16) * 0.8) < (q === 3 ? 1.2 : 2.6) ? 'w' : null), 'www');
    for (const [x, y] of [[16, 2], [16, 38], [3.6, 20], [28.4, 20]]) t.parte(elipse(x, y, 2.2, 2.2), 'Yyz');
    return contornado(t.m);
  });
}

/** A goela: três quadros de chão rachando, o salto, a boca aberta, a mordida e a volta. O chão fica 22 abaixo do meio. */
function goela(cena) {
  const [L, A] = [128, 112];
  const X = 64;
  const chao = 78;
  const DENTES = 11;
  telas(cena, 'goela', 9, L, A, (q) => {
    const t = new Tela(L, A);
    const rx = 44;
    const ry = 19;
    if (q < 3) {
      // Rachaduras claras que se abrem do meio. Nada de rosa: ela é sua.
      const ate = [0.45, 0.75, 1][q];
      if (q === 2) t.parte(elipse(X, chao, rx * 0.7, ry * 0.7), 'ΔΛΛ');
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU + 0.3;
        let p = [X, chao];
        for (let k = 1; k <= 3; k++) {
          const r = (k / 3) * ate;
          const b = a + sin(i * 5 + k * 2) * 0.24;
          const n = [X + cos(b) * rx * r, chao + sin(b) * ry * r];
          t.parte(capsula(p, n, 2.4 - k * 0.4), 'ΛΛΛ');
          t.parte(capsula(p, n, 0.8), 'YYY');
          p = n;
        }
      }
      return t.m;
    }
    // Quanto o corpo saiu do chão e quanto a boca está aberta.
    const [alto, abre] = [[24, 0.75], [50, 1], [54, 0.55], [46, 0.12], [26, 0.05], [6, 0.05]][q - 3];
    // Terra em volta do buraco
    t.parte(elipse(X, chao, rx, ry), 'ΔΛΛ');
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; t.parte(elipse(X + cos(a) * rx * 0.96, chao + sin(a) * ry * 0.96, 5 + (i % 3), 3.6 + (i % 2)), 'ΓΔΛ', { tinta: 'K' }); }
    t.parte(elipse(X, chao, rx * 0.72, ry * 0.66), 'KKK');
    const topo = chao - alto;
    const l = 30;
    // Corpo em anéis, mais claro do lado da luz
    t.parte((x, y) => {
      if (y < topo || y > chao + sqrt(max(0, 1 - ((x - X) / l) ** 2)) * ry * 0.62) return null;
      const u = (x - X) / (l - 2 + sin((y - topo) * 0.55) * 1.6);
      if (abs(u) > 1) return null;
      const anel = (((y - topo + u * u * -7) % 9) + 9) % 9;
      return anel < 1.4 ? '9' : u < -0.45 ? '8' : u < 0.35 ? '7' : u < 0.75 ? '9' : '0';
    }, '879');
    // Boca de cima: lábio, garganta e a coroa de dentes
    const by = 17 * max(0.3, abre);
    t.parte(elipse(X, topo, l + 3, by + 4), '879', { tinta: 'K' });
    t.parte(elipse(X, topo + 1, l - 3, by), 'ДЖΔ');
    t.parte(elipse(X, topo + 2, (l - 8) * max(0.25, abre), by * 0.72), 'ΛKK');
    for (let i = 0; i < DENTES; i++) {
      const a = (i / DENTES) * TAU + 0.15;
      const [ox, oy] = [X + cos(a) * (l - 1), topo + sin(a) * by];
      const fecha = 1 - abre * 0.72;
      const [px, py] = [X + cos(a) * (l - 1) * (1 - fecha * 0.8), topo + sin(a) * by * (1 - fecha * 0.8) - 7 * abre];
      const [nx, ny] = [-sin(a) * 4, cos(a) * 2.6];
      t.parte(poligono([[ox + nx, oy + ny], [ox - nx, oy - ny], [px, py]], cos(a) < 0 ? 1 : 0), 'wБД', { tinta: 'K' });
    }
    // Pedras no ar
    if (q < 7) for (let i = 0; i < 8; i++) { const a = PI + (i / 7) * PI; const r = 40 + (q - 3) * 5 + (i % 3) * 5; t.parte(elipse(X + cos(a) * r, chao + sin(a) * r * 0.95 + (q - 3) ** 2 * 1.6, 2.6 - (q - 3) * 0.3, 2.4 - (q - 3) * 0.3), 'ΓΔΛ', { tinta: 'K' }); }
    return contornado(t.m);
  });
}

const PINTORES = { estelar: { estrela_viva: estrelaViva, estrela_cai: estrelaCai }, dado: { dado }, prodigio: { onda_do_saber: ondaDoSaber }, ninho: { ovo_cinza: ovoCinza }, outroLado: { espelho_chao: espelhoChao }, goela: { goela } };

/** Pinta o que as peças vestidas vão usar. O que já existe fica. */
export function gerarEfeitosDasRaras(cena, modelos = Object.keys(PINTORES)) {
  for (const id of modelos) for (const [nome, pintar] of Object.entries(PINTORES[id] ?? {})) if (!cena.textures.exists(nome)) pintar(cena);
}
