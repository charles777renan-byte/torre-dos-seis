// A torre vista da vila: fundo do menu, em camadas chapadas.
import { semente } from './pisos.js';

const L = 640;
const A = 360;
export const TORRE_X = 506; // centro da torre na tela

export function gerarPaisagem(cena) {
  const r = semente(77);
  const tex = cena.textures.createCanvas('paisagem', L, A);
  const ctx = tex.getContext();
  const ret = (x, y, l, a, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.round(a)); };
  // Céu do anoitecer, com a passagem de uma faixa para outra em pontilhado
  ['#141430', '#1b1a40', '#272250', '#3a2c60', '#563a6c', '#7a4c72', '#a86a72'].forEach((cor, i) => {
    const y = i * 44;
    ret(0, y, L, A - y, cor);
    if (i) for (let j = 1; j < 7; j++) for (let x = (j % 2) * 2; x < L; x += 2 + j) ret(x, y - j, 1, 1, cor);
  });
  for (let i = 0; i < 120; i++) ret(r() * L, r() * 170, 1, 1, ['#6a64a0', '#a8a0cc', '#f2f0fa'][Math.floor(r() * 3)]);
  for (let y = -17; y <= 17; y++) for (let x = -17; x <= 17; x++) if (Math.hypot(x, y) < 16.5) ret(404 + x, 44 + y, 1, 1, Math.hypot(x + 6, y - 5) < 4 || Math.hypot(x - 5, y + 5) < 3 ? '#d8cce0' : '#f0e8f4');

  /** Nuvem comprida, feita de discos achatados. */
  const nuvem = (cx, cy, larg, cor, sombra) => {
    for (let i = 0; i < larg / 9; i++) {
      const x = cx + (i / (larg / 9) - 0.5) * larg; const q = 1 - Math.abs(x - cx) / (larg / 2); const h = 3 + q * 8 * (0.6 + r() * 0.5);
      for (let y = -h; y <= 3; y++) { const m = Math.sqrt(Math.max(0, 1 - (y / h) ** 2)) * 11; ret(x - m, cy + y, m * 2, 1, y > 0 ? sombra : cor); }
    }
    ret(cx - larg / 2, cy + 2, larg, 2, sombra);
  };
  const serra = (base, alto, passo, cor) => { let y = base; let alvo = base; for (let x = 0; x < L; x++) { if (x % passo === 0) alvo = base - r() * alto; y += (alvo - y) * 0.07; ret(x, y, 1, A - y, cor); } };
  nuvem(90, 150, 170, '#6a4a76', '#523c68'); nuvem(300, 196, 150, '#8a5874', '#6c4870');
  serra(262, 74, 46, '#4a3462'); serra(286, 52, 30, '#382a54');

  // A torre: 5 blocos de 4 andares, mais estreitos no alto. Cada bloco tem a cor do lugar.
  const BLOCOS = [
    { pedra: ['#6a6478', '#54506a', '#3e3c56'], janela: '#ffc23c' }, { pedra: ['#7286a8', '#586c92', '#40507a'], janela: '#dff8ff' },
    { pedra: ['#6c5058', '#523c4a', '#3c2c3e'], janela: '#ff7a2c' }, { pedra: ['#64588a', '#4c4472', '#38325a'], janela: '#c090ff' },
    { pedra: ['#b0a08c', '#8c7e7c', '#6a5e68'], janela: '#fff6c8' },
  ];
  const ANDAR = 15;
  let y = 326;
  BLOCOS.forEach(({ pedra: [claro, medio, escuro], janela }, b) => {
    for (let a = 0; a < 4; a++) {
      const n = b * 4 + a; const meia = 58 - n * 1.75; y -= ANDAR;
      for (let i = -meia; i < meia; i++) {
        const u = i / meia;
        ret(TORRE_X + i, y, 1, ANDAR, u < -0.45 ? claro : u < 0.35 ? medio : escuro);
      }
      for (let f = 0; f < 3; f++) for (let i = -meia + ((f + n) % 2) * 5; i < meia; i += 10) ret(TORRE_X + i, y + f * 5, 1, 5, 'rgba(16,14,36,0.28)');
      for (const f of [4, 9, 14]) ret(TORRE_X - meia, y + f, meia * 2, 1, 'rgba(16,14,36,0.28)');
      for (let j = -2; j <= 2; j++) {
        if (r() < 0.35) continue;
        const x = TORRE_X + j * meia * 0.36 + (n % 2 ? 4 : -3); const acesa = r() < 0.62;
        ret(x - 2, y + 4, 4, 7, acesa ? janela : '#1a1634'); ret(x - 1, y + 3, 2, 1, acesa ? janela : '#1a1634');
      }
      if (a === 3) { // parapeito com ameias entre um bloco e outro
        ret(TORRE_X - meia - 5, y - 3, meia * 2 + 10, 5, medio); ret(TORRE_X - meia - 5, y - 3, meia * 2 + 10, 1, claro); ret(TORRE_X + meia * 0.4, y - 3, meia * 0.6 + 5, 5, escuro);
        for (let i = -meia - 5; i < meia + 3; i += 7) ret(TORRE_X + i, y - 7, 4, 4, i < 0 ? claro : escuro);
      }
    }
  });
  // Contrafortes e o portão
  for (const s of [-1, 1]) for (let i = 0; i < 26; i++) ret(TORRE_X + s * (57 + i * 0.7) - 5, 262 + i * 2.6, 10, 3, s < 0 ? '#6a6478' : '#3e3c56');
  for (let j = 0; j < 30; j++) { const m = j < 12 ? Math.sqrt(1 - ((12 - j) / 12) ** 2) * 13 : 13; ret(TORRE_X - m - 3, 298 + j, m * 2 + 6, 1, '#8b8791'); ret(TORRE_X - m, 298 + j, m * 2, 1, j > 8 ? '#ffc23c' : '#c98a2c'); }
  // As seis magias, acesas em volta da torre
  ['#ff9a3c', '#8fd8ff', '#ffe14a', '#6ff0c0', '#b070ff', '#fff0b0'].forEach((cor, i) => {
    const cx = TORRE_X + (i % 2 ? 1 : -1) * (74 - i * 5.4); const cy = 238 - i * 38;
    for (let q = -6; q <= 6; q++) for (let p = -6; p <= 6; p++) { const d = Math.abs(p) + Math.abs(q); if (d < 3) ret(cx + p, cy + q, 1, 1, '#ffffff'); else if (d < 5) ret(cx + p, cy + q, 1, 1, cor); else if (d < 8 && (p + q) % 2 === 0) ret(cx + p, cy + q, 1, 1, cor); }
  });
  nuvem(566, 122, 170, '#8a6488', '#644a78'); nuvem(446, 60, 120, '#5c4a7c', '#443a6a');

  // Vila medieval: casas de enxaimel, telhados altos e chaminés
  const casa = (cx, base, larg, alt, parede, viga, telha, telhaClara) => {
    ret(cx - larg / 2, base - alt, larg, alt + 60, parede);
    if (viga) { for (const f of [0, 0.5, 1]) ret(cx - larg / 2 + f * (larg - 2), base - alt, 2, alt + 60, viga); ret(cx - larg / 2, base - alt / 2, larg, 2, viga); }
    const th = Math.round(larg * 0.62);
    for (let j = 0; j < th; j++) { const m = (j / th) * (larg / 2 + 5); ret(cx - m, base - alt - th + j, m * 2, 1, telha); ret(cx - m, base - alt - th + j, m, 1, telhaClara); }
    if (viga) ret(cx + larg * 0.2, base - alt - th * 0.8, 5, th * 0.5, viga);
    if (!viga) return;
    for (const f of [0.25, 0.75]) { const acesa = r() < 0.6; const x = cx - larg / 2 + f * larg - 3; ret(x, base - alt * 0.86, 6, 6, acesa ? '#ffc23c' : '#1c1834'); if (acesa) ret(x + 1, base - alt * 0.86 + 1, 2, 2, '#fff6c8'); }
  };
  for (let x = -10; x < L; x += 26 + r() * 20) if (Math.abs(x - TORRE_X) > 74) casa(x, 304, 24 + r() * 12, 12 + r() * 12, '#2e2448', null, '#2a2042', '#33284e');
  for (let x = 0; x < L; x += 7 + r() * 9) { const h = 12 + r() * 18; if (Math.abs(x - TORRE_X) > 60) for (let j = 0; j < h; j++) ret(x - j * 0.32, 318 - h + j, j * 0.64 + 1, 1, '#221c3c'); }
  for (let x = 14; x < 432; x += 50 + r() * 26) casa(x, 324, 38 + r() * 14, 20 + r() * 10, '#3a2c48', '#241c34', '#4a2c44', '#5c3650');
  casa(608, 326, 46, 24, '#3a2c48', '#241c34', '#4a2c44', '#5c3650');
  for (let x = 0; x < L; x++) ret(x, 326 + Math.sin(x * 0.02) * 3 + Math.sin(x * 0.11) * 1.5, 1, 40, '#17142c');
  tex.refresh();
}
