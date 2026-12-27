// A banca de Kuri: o fundo com toldo e prateleiras e, em outra imagem, o balcão, que fica na frente.
import { semente } from './pisos.js';

export const BANCA = [182, 136];
export const BALCAO = [182, 34];

export function gerarBanca(cena) {
  const r = semente(41);
  const nova = (chave, [l, a]) => {
    const tex = cena.textures.createCanvas(chave, l, a);
    const ctx = tex.getContext();
    return { tex, ret: (x, y, w, h, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); } };
  };

  const [L, A] = BANCA;
  const f = nova('banca', BANCA);
  // Parede de tábuas, com veios e pregos.
  f.ret(0, 0, L, A, '#2c2136');
  for (let x = 0; x < L; x += 26) {
    f.ret(x, 0, 25, A, ['#33263c', '#2f2338', '#372941'][Math.floor(r() * 3)]);
    f.ret(x, 0, 1, A, '#43324c');
    for (let i = 0; i < 7; i++) f.ret(x + 3 + r() * 18, r() * A, 1, 5 + r() * 14, '#281d31');
  }
  // A luz do lampião, pontilhada, atrás de Kuri.
  for (let y = 26; y < A; y++) {
    for (let x = 0; x < L; x++) {
      const d = Math.hypot((x - 92) / 74, (y - 92) / 62);
      const luz = 1 - d;
      if (luz > 0.62) f.ret(x, y, 1, 1, (x + y) % 2 ? '#6b4a48' : '#5c4046');
      else if (luz > 0.34 ? (x + y) % 2 === 0 : luz > 0 && x % 2 === 0 && y % 2 === 0) f.ret(x, y, 1, 1, '#54394a');
    }
  }
  // Duas prateleiras de cada lado: o meio é de Kuri.
  for (const [x, l] of [[4, 44], [L - 48, 44]]) {
    for (const y of [56, 92]) {
      f.ret(x, y, l, 4, '#7a5648'); f.ret(x, y, l, 1, '#b08a72'); f.ret(x, y + 4, l, 2, '#1d1526');
      f.ret(x + 4, y + 4, 3, 5, '#4c3436'); f.ret(x + l - 7, y + 4, 3, 5, '#4c3436');
    }
  }
  // Toldo listrado, com a barra em ondas e a sombra dele na parede.
  f.ret(0, 26, L, 7, '#1d1526');
  for (let i = 0; i < 13; i++) {
    const verde = i % 2 === 0;
    const x = i * 14;
    f.ret(x, 0, 14, 20, verde ? '#2c9a5c' : '#ece2c6');
    f.ret(x, 0, 14, 3, verde ? '#7ae07c' : '#ffffff');
    f.ret(x + 11, 3, 3, 17, verde ? '#2c6054' : '#bfae8e');
    for (let j = 0; j < 7; j++) { const m = Math.sqrt(1 - (j / 7) ** 2) * 7; f.ret(x + 7 - m, 20 + j, m * 2, 1, j > 4 ? (verde ? '#2c6054' : '#bfae8e') : verde ? '#2c9a5c' : '#ece2c6'); }
  }
  f.tex.refresh();

  const [LB, AB] = BALCAO;
  const b = nova('balcao', BALCAO);
  b.ret(0, 0, LB, 7, '#a87446'); b.ret(0, 0, LB, 2, '#d9a868'); b.ret(0, 6, LB, 2, '#4a2c34');
  for (let x = 0; x < LB; x += 23) {
    b.ret(x, 8, 22, AB - 8, ['#704a38', '#684433', '#77503d'][Math.floor(r() * 3)]);
    b.ret(x, 8, 1, AB - 8, '#8a6048'); b.ret(x + 22, 8, 1, AB - 8, '#3c2630');
    b.ret(x + 5, 11, 2, 2, '#3c2630'); b.ret(x + 16, AB - 5, 2, 2, '#3c2630');
    for (let i = 0; i < 3; i++) b.ret(x + 3 + r() * 15, 12 + r() * 14, 1, 4 + r() * 6, '#5c3a2e');
  }
  // Pano verde caído no meio do balcão, com a pata bordada.
  for (let j = 0; j < 24; j++) b.ret(70 + Math.max(0, j - 16), 0 + j, 42 - Math.max(0, j - 16) * 2, 1, j < 2 ? '#7ae07c' : '#2c9a5c');
  for (let j = 7; j < 24; j++) { const d = Math.max(0, j - 16); b.ret(70 + d, j, 2, 1, '#ffd35c'); b.ret(110 - d, j, 2, 1, '#ffd35c'); }
  b.ret(87, 13, 8, 5, '#ece2c6'); b.ret(88, 12, 6, 7, '#ece2c6');
  for (const [x, y] of [[84, 10], [88, 7], [92, 7], [96, 10]]) b.ret(x, y, 3, 3, '#ece2c6');
  b.tex.refresh();
}
