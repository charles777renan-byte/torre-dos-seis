// A Vila da Torre: uma rua comprida, uma casa por morador, em ruína ou acesa.
import { PALETA } from './paleta.js';
import { semente } from './pisos.js';

export const LARGURA_DA_VILA = 1380; export const ALTURA_DA_VILA = 262; export const RUA = 232;
const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const misturar = (a, b, k) => { const [x, y] = [hex(a), hex(b)]; return `#${x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('')}`; };
const RUINA = '#25213f';

/** x: o centro da casa na rua. */
export const LOTES = [
  { id: 'nara', x: 62 }, { id: 'otto', x: 172 }, { id: 'berta', x: 296 }, { id: 'lina', x: 420 }, { id: 'kuri', x: 536 },
  { id: 'mirela', x: 788 }, { id: 'vesna', x: 896 }, { id: 'aia', x: 1000 }, { id: 'haldo', x: 1108 }, { id: 'orin', x: 1212 }, { id: 'arquimago', x: 1312 },
];
export const PORTAO = 662;

export function gerarVila(cena, chave, acesas) {
  const r = semente(41); const L = LARGURA_DA_VILA; const A = ALTURA_DA_VILA;
  const tex = cena.textures.createCanvas(chave, L, A); const ctx = tex.getContext();
  let viva = true; // enquanto uma casa em ruína é desenhada, as cores se apagam
  const cru = (x, y, l, a, cor) => { ctx.fillStyle = cor; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(a))); };
  const ret = (x, y, l, a, cor) => cru(x, y, l, a, viva || cor[0] !== '#' ? cor : misturar(cor, RUINA, 0.7));
  const halo = (x, y, raio, cor, forca = 0.3) => { const g = ctx.createRadialGradient(x, y, 0, x, y, raio); g.addColorStop(0, `${cor}${Math.round(forca * 255).toString(16).padStart(2, '0')}`); g.addColorStop(1, `${cor}00`); ctx.fillStyle = g; ctx.fillRect(x - raio, y - raio, raio * 2, raio * 2); };
  const quantas = acesas.length;

  // Céu, serra e a torre ao fundo, no meio da rua
  ['#141430', '#1b1a40', '#272250', '#3a2c60', '#563a6c', '#7a4c72', '#a86a72'].forEach((cor, i) => { const y = i * 31; cru(0, y, L, A - y, cor); if (i) for (let j = 1; j < 6; j++) for (let x = (j % 2) * 2; x < L; x += 2 + j) cru(x, y - j, 1, 1, cor); });
  for (let i = 0; i < 220; i++) cru(r() * L, r() * 110, 1, 1, ['#6a64a0', '#a8a0cc', '#f2f0fa'][Math.floor(r() * 3)]);
  const serra = (b, alto, passo, cor) => { let y = b; let alvo = b; for (let x = 0; x < L; x++) { if (x % passo === 0) alvo = b - r() * alto; y += (alvo - y) * 0.07; cru(x, y, 1, A - y, cor); } };
  serra(196, 66, 46, '#4a3462'); serra(210, 44, 30, '#382a54');
  const T = PORTAO;
  for (let y = 0; y < RUA; y++) {
    const m = 66 + (y / RUA) * 26; const gelo = y < 62; const [c, d, e] = gelo ? ['#7286a8', '#586c92', '#40507a'] : ['#6a6478', '#54506a', '#3e3c56'];
    cru(T - m, y, m * 0.5, 1, c); cru(T - m * 0.5, y, m * 0.85, 1, d); cru(T + m * 0.35, y, m * 0.65, 1, e);
    if (y % 8 === 7) cru(T - m, y, m * 2, 1, 'rgba(16,14,36,0.3)');
    for (let x = -m + ((Math.floor(y / 8) % 2) * 9); x < m; x += 18) cru(T + x, y, 1, 1, 'rgba(16,14,36,0.3)');
  }
  cru(T - 82, 58, 164, 8, '#54506a'); cru(T - 82, 58, 164, 1, '#8b8791'); for (let x = -82; x < 78; x += 14) cru(T + x, 51, 8, 8, x < 0 ? '#6a6478' : '#3e3c56');
  for (const [x, y, c] of [[-40, 22, '#dff8ff'], [0, 16, '#dff8ff'], [38, 26, '#1a1634'], [-44, 92, '#ffc23c'], [2, 86, '#1a1634'], [42, 96, '#ffc23c'], [-52, 136, '#1a1634'], [50, 140, '#ffc23c']]) { cru(T + x - 4, y, 8, 15, c); cru(T + x - 2, y - 2, 4, 2, c); }
  // O portão, com a escada
  for (let j = 0; j < 62; j++) { const m = j < 24 ? Math.sqrt(1 - ((24 - j) / 24) ** 2) * 27 : 27; cru(T - m - 6, RUA - 62 + j, m * 2 + 12, 1, '#8b8791'); cru(T - m, RUA - 62 + j, m * 2, 1, j > 40 ? '#ffd98a' : j > 18 ? '#ffc23c' : '#c98a2c'); }
  for (let i = 0; i < 4; i++) cru(T - 33 - i * 4, RUA - 6 + i * 3, 66 + i * 8, 3, ['#bdb8b4', '#8b8791', '#6a6478', '#54506a'][i]);
  halo(T, RUA - 24, 92, '#ffc23c', 0.34);
  // Fileira de casinhas apagadas e pinheiros, atrás da rua
  for (let x = 0; x < L; x += 11 + r() * 12) { const h = 20 + r() * 30; if (Math.abs(x - T) > 100) for (let j = 0; j < h; j++) cru(x - j * 0.3, RUA - 4 - h + j, j * 0.6 + 1, 1, '#231d3e'); }
  // A rua
  cru(0, RUA - 3, L, A, '#2c2844');
  for (let y = RUA + 3; y < A; y += 7) for (let x = -((y * 7) % 13); x < L; x += 13) { cru(x, y, 12, 6, ['#4a4660', '#433f59', '#524d68', '#3d3954'][Math.floor(r() * 4)]); cru(x, y, 12, 1, 'rgba(255,255,255,0.06)'); }
  cru(0, RUA, L, 3, '#5d5a6b'); cru(0, RUA + 3, L, 1, '#201c36');

  // ---------- peças das casas
  const parede = (x, y, l, a, [c, m, e], tijolo = false) => {
    ret(x, y, l, a, m); ret(x, y, Math.round(l * 0.16), a, c); ret(x + l - Math.round(l * 0.2), y, Math.round(l * 0.2), a, e);
    if (tijolo) for (let j = 0; j < a; j += 6) { ret(x, y + j, l, 1, 'rgba(16,14,36,0.28)'); for (let i = (j / 6) % 2 ? 6 : 0; i < l; i += 12) ret(x + i, y + j, 1, 6, 'rgba(16,14,36,0.28)'); }
    ret(x, y + a - 5, l, 5, '#5d5a6b'); ret(x, y + a - 5, l, 1, '#8b8791');
  };
  const vigas = (x, y, l, a, cor) => { for (const f of [0, 0.5, 1]) ret(x + f * (l - 3), y, 3, a, cor); ret(x, y, l, 3, cor); ret(x, y + a * 0.48, l, 3, cor); for (let i = 0; i < a * 0.45; i++) { ret(x + 3 + i * 0.8, y + a * 0.47 - i, 2, 1, cor); ret(x + l - 5 - i * 0.8, y + a * 0.47 - i, 2, 1, cor); } };
  const buraco = (x, y, l, a) => { cru(x, y, l, a, '#0f0d20'); for (let i = 2; i < l; i += 6) cru(x + i, y, 1, a, '#3b3352'); };
  /** Telhado visto de lado: fileiras de telhas. */
  const lado = (x, y, l, a, [c, m, e]) => { for (let j = 0; j < a; j++) { const d = (a - j) * 0.42; const f = Math.floor(j / 5); ret(x + d, y + j, l - d * 2, 1, j % 5 === 4 ? e : f % 2 ? m : c); if (j % 5 < 4) for (let i = d + ((f % 2) * 4); i < l - d; i += 8) ret(x + i, y + j, 1, 1, e); } ret(x - 1, y + a - 2, l + 2, 3, e); if (!viva) { buraco(x + l * 0.3, y + a * 0.35, l * 0.2, a * 0.4); buraco(x + l * 0.66, y + a * 0.55, l * 0.13, a * 0.3); } };
  /** Telhado de frente: um triângulo sobre a parede. */
  const frente = (cx, y, l, a, [c, m, e], corDaParede) => { for (let j = 0; j < a; j++) { const w = (j / a) * (l / 2 + 7); ret(cx - w, y + j, w * 2, 1, m); if (j > 10) ret(cx - w + 9, y + j, w * 2 - 18, 1, corDaParede); ret(cx - w, y + j, Math.min(9, w), 1, c); ret(cx + w - Math.min(9, w), y + j, Math.min(9, w), 1, e); if (j % 5 === 4) { ret(cx - w, y + j, Math.min(9, w), 1, e); } } if (!viva) buraco(cx + l * 0.16, y + a * 0.62, l * 0.16, a * 0.26); };
  const janela = (x, y, l = 13, a = 14, luz = '#ffc23c') => {
    ret(x - 2, y - 2, l + 4, a + 4, '#4a3040');
    if (viva) { cru(x, y, l, a, luz); cru(x, y, l, 3, '#fff2b0'); ret(x + l / 2 - 0.5, y, 1, a, '#4a3040'); ret(x, y + a / 2, l, 1, '#4a3040'); halo(x + l / 2, y + a / 2, 26, luz, 0.3); } else { cru(x, y, l, a, '#0f0d20'); for (const k of [0.15, 0.6]) for (let i = 0; i < l + 4; i++) cru(x - 2 + i, y + a * k + i * 0.16, 1, 3, '#5a4a52'); }
    ret(x - 3, y + a + 2, l + 6, 2, '#6e3f2a');
  };
  const porta = (cx, l = 19, a = 35, cor = '#7c4a36', arco = true) => {
    const y = RUA - a; ret(cx - l / 2 - 3, y - 2, l + 6, a + 2, '#5d5a6b'); if (arco) ret(cx - l / 2 - 1, y - 4, l + 2, 2, '#5d5a6b');
    ret(cx - l / 2, y, l, a, cor); for (let i = 4; i < l; i += 5) ret(cx - l / 2 + i, y, 1, a, 'rgba(16,14,36,0.35)'); ret(cx - l / 2, y + 8, l, 2, '#4c5169'); ret(cx - l / 2, y + a - 9, l, 2, '#4c5169');
    if (viva) { cru(cx + l / 2 - 5, y + a / 2, 2, 3, '#ffd35c'); } else for (let i = 0; i < l + 6; i++) { cru(cx - l / 2 - 3 + i, y + 9 + i * 0.5, 1, 4, '#5a4a52'); cru(cx - l / 2 - 3 + i, y + 24 - i * 0.4, 1, 4, '#4c3e4a'); }
  };
  const chamine = (x, y, a, cor = ['#8b8791', '#5d5a6b']) => { ret(x, y, 10, a, cor[1]); ret(x, y, 4, a, cor[0]); ret(x - 1, y - 2, 12, 3, cor[0]); if (viva) for (let i = 0; i < 16; i++) { const s = 2 + i * 0.35; cru(x + 4 + Math.sin(i * 0.7) * 3 - s / 2 + i * 0.5, y - 6 - i * 3, s, s * 0.8, `rgba(216,204,224,${0.42 - i * 0.025})`); } };
  const placas = []; // por último, para as bandeirinhas não taparem
  const placa = (...q) => placas.push([viva, ...q]);
  const pendurar = (x, y, desenho, haste = 1) => {
    ret(x - (haste > 0 ? 4 : 18), y, 22, 2, '#4a3040');
    if (!viva) { for (let i = 0; i < 16; i++) cru(x + i * haste * 0.8 - 6, y + 5 + i * 0.5, 2, 9, '#4c3e4a'); return; }
    ret(x - 8, y + 2, 1, 4, '#8b8791'); ret(x + 7, y + 2, 1, 4, '#8b8791'); cru(x - 11, y + 5, 22, 18, '#4a3040'); cru(x - 10, y + 6, 20, 16, '#a87446'); cru(x - 10, y + 6, 20, 1, '#d9a868');
    const m = desenho.trim().split('\n').map((q) => q.trim()); m.forEach((q, j) => [...q].forEach((c, i) => { if (c !== '.') cru(x - Math.floor(q.length / 2) + i, y + 14 - Math.floor(m.length / 2) + j, 1, 1, PALETA[c]); }));
  };
  const toldo = (x, y, l, [c1, c2]) => { for (let i = 0; i < l; i++) ret(x + i, y, 1, 11 + ((i % 8 > 1 && i % 8 < 6) ? 2 : 0), Math.floor(i / 8) % 2 ? c1 : c2); ret(x - 1, y - 1, l + 2, 2, '#4a3040'); };
  const mato = (x, l) => { if (!viva) for (let i = 0; i < l; i += 3) { const h = 3 + r() * 7; if (r() < 0.75) for (let j = 0; j < h; j++) cru(x + i + Math.sin(j * 0.5) * 1.4, RUA - j, 1, 1, j > h - 3 ? '#4d7a48' : '#2f4a3e'); } };
  const barril = (x, a = 17) => { ret(x, RUA - a, 13, a, '#a87446'); ret(x, RUA - a, 4, a, '#d9a868'); ret(x + 10, RUA - a, 3, a, '#704a38'); for (const k of [2, a - 5]) ret(x, RUA - a + k, 13, 2, '#4c5169'); };
  const caixa = (x, t = 14, y = RUA) => { ret(x, y - t, t, t, '#a87446'); ret(x, y - t, t, 2, '#d9a868'); ret(x, y - 2, t, 2, '#704a38'); ret(x, y - t, 2, t, '#704a38'); ret(x + t - 2, y - t, 2, t, '#704a38'); };

  const CREME = ['#d8c8a8', '#bfae8e', '#94836e']; const PEDRAS = ['#8b8791', '#6a6478', '#4e4a62']; const VIGA = '#5a3a34';
  const casas = {
    nara(x) { // torre de vigia, com um brasão e um sino de alarme trocado por braseiro
      parede(x - 27, RUA - 104, 54, 104, PEDRAS, true); ret(x - 33, RUA - 112, 66, 10, '#6a6478'); ret(x - 33, RUA - 112, 66, 1, '#bdb8b4'); for (let i = -33; i < 30; i += 12) ret(x + i, RUA - 119, 7, 8, '#8b8791');
      for (const s of [-24, 21]) ret(x + s, RUA - 146, 4, 30, VIGA); lado(x - 34, RUA - 164, 68, 20, ['#5c9a6a', '#467a58', '#2f5646']);
      if (viva) { cru(x - 6, RUA - 126, 12, 7, '#4c5169'); cru(x - 5, RUA - 134, 10, 8, '#ff7a2c'); cru(x - 3, RUA - 137, 5, 9, '#ffc23c'); halo(x, RUA - 131, 34, '#ff9a3c', 0.45); }
      janela(x - 6, RUA - 84, 12, 15); porta(x, 19, 36, '#6e5a48'); placa(x + 30, RUA - 66, '.wwwww.\nwφφχχχψ\nwφeeχχψ\nwφeeχχψ\n.wφχχψ.\n..wφψ..\n...ψ...');
      for (const s of [-40, 34]) { ret(x + s, RUA - 26, 3, 26, VIGA); ret(x + s - 1, RUA - 29, 5, 4, '#9aa2bb'); }
    },
    otto(x) { // forja de pedra, com a boca acesa do lado
      parede(x - 48, RUA - 56, 96, 56, PEDRAS, true); chamine(x + 24, RUA - 124, 52); lado(x - 54, RUA - 90, 108, 36, ['#7c839b', '#5c6480', '#3c4260']); porta(x - 26, 20, 35);
      ret(x + 2, RUA - 38, 38, 38, '#3b394b'); cru(x + 5, RUA - 34, 32, 30, viva ? '#8a2c1c' : '#0f0d20');
      if (viva) { for (let i = 0; i < 32; i += 2) { const h = 8 + Math.abs(Math.sin(i * 1.7)) * 13; cru(x + 5 + i, RUA - 4 - h, 2, h, '#ff7a2c'); cru(x + 5 + i, RUA - 4 - h * 0.6, 2, h * 0.6, '#ffc23c'); } halo(x + 21, RUA - 18, 52, '#ff7a2c', 0.42); }
      ret(x + 40, RUA - 12, 6, 12, '#4c5169'); ret(x + 36, RUA - 17, 18, 6, '#7c839b'); ret(x + 36, RUA - 17, 18, 1, '#b4bacb'); placa(x - 26, RUA - 62, '.φφφφφ.\nφφχχχψψ\n.ψψψψψ.\n...κ...\n...κ...\n...κ...\n...λ...');
    },
    berta(x) { // taverna de dois andares, a maior da rua
      parede(x - 52, RUA - 88, 104, 88, CREME); vigas(x - 52, RUA - 88, 104, 84, VIGA); chamine(x - 40, RUA - 142, 40); frente(x, RUA - 142, 104, 56, ['#c8743c', '#a4562e', '#74382a'], '#bfae8e');
      janela(x - 7, RUA - 116, 14, 13); for (const d of [-40, 27]) { janela(x + d, RUA - 80, 14, 16); janela(x + d, RUA - 38, 14, 16); } janela(x - 7, RUA - 80, 14, 16); porta(x, 23, 37);
      placa(x + 1, RUA - 68, '.wwww...\nwwtwww..\nyyyyyzz.\nyYyyyz.z\nyYyyyz.z\nyYyyyzz.\nyyyyyz..\n.zzzz...'); barril(x + 46); barril(x - 60); if (viva) barril(x - 47, 15);
    },
    lina(x) { // ateliê com vitrine e fitas
      parede(x - 42, RUA - 58, 84, 58, ['#c8d4dc', '#a4b6c6', '#7a8ca4']); lado(x - 48, RUA - 96, 96, 40, ['#8a7ab4', '#6c5e98', '#4a4074']); ret(x - 12, RUA - 104, 24, 22, '#a4b6c6'); frente(x, RUA - 118, 24, 17, ['#8a7ab4', '#6c5e98', '#4a4074'], '#a4b6c6'); janela(x - 5, RUA - 98, 10, 11);
      porta(x + 22, 19, 35, '#5a6c94'); ret(x - 36, RUA - 42, 40, 30, '#4a3040'); cru(x - 34, RUA - 40, 36, 26, viva ? '#ffd98a' : '#0f0d20');
      if (viva) { [['#6fe8d0', -30], ['#ffd35c', -18], ['#b070ff', -6]].forEach(([c, d]) => { cru(x + d + 2, RUA - 36, 3, 4, '#4a3040'); cru(x + d, RUA - 32, 7, 10, c); cru(x + d - 1, RUA - 24, 9, 9, c); }); halo(x - 16, RUA - 27, 40, '#ffc23c', 0.3); toldo(x - 40, RUA - 52, 48, ['#8fd8ff', '#f2f0fa']); } else mato(x - 40, 40);
      placa(x + 46, RUA - 60, '......w\n.PPP.w.\nPMMPw..\nPMPwP..\nPPwPP..\n.wPP...\nw......', 1);
    },
    kuri(x) { // a loja que já existe: a primeira luz
      parede(x - 42, RUA - 58, 84, 58, ['#8a6a54', '#6e5244', '#4c3a38']); vigas(x - 42, RUA - 58, 84, 54, VIGA); lado(x - 48, RUA - 94, 96, 38, ['#5cae6c', '#3e8a58', '#2a6048']); chamine(x + 22, RUA - 106, 26);
      ret(x - 36, RUA - 42, 46, 24, '#4a3040'); cru(x - 34, RUA - 40, 42, 20, '#ffd98a'); for (const [d, c] of [[-28, '#3a8ad0'], [-18, '#c8322c'], [-8, '#b070ff'], [2, '#2c9a5c']]) { cru(x + d, RUA - 30, 5, 8, c); cru(x + d + 1, RUA - 33, 3, 3, '#f2f0fa'); } ret(x - 38, RUA - 20, 50, 20, '#a87446'); for (let i = 0; i < 50; i += 9) ret(x - 38 + i, RUA - 20, 1, 20, '#704a38'); ret(x - 40, RUA - 22, 54, 3, '#d9a868');
      toldo(x - 40, RUA - 54, 54, ['#2c9a5c', '#ece2c6']); halo(x - 13, RUA - 30, 48, '#ffc23c', 0.34); porta(x + 28, 18, 35); placa(x + 47, RUA - 62, '..yyyy..\n.yYyyzy.\nyYyKKyzy\nyyyKKyzy\nyyyyyyzy\n.yzzzzy.\n..yyyy..'); caixa(x - 62); caixa(x - 58, 10, RUA - 14);
    },
    mirela(x) { // casa torta, com telhado de bruxa
      parede(x - 34, RUA - 60, 68, 60, ['#8a7ab4', '#6a5c98', '#483e70']); for (let j = 0; j < 74; j++) { const w = 3 + (j / 74) ** 1.5 * 42; const d = Math.sin((1 - j / 74) * 1.7) * -13; ret(x + d - w, RUA - 132 + j, w * 2, 1, j % 6 === 5 ? '#241a48' : '#3a2c70'); ret(x + d - w, RUA - 132 + j, w * 0.7, 1, j % 6 === 5 ? '#2c2058' : '#5a48a0'); } if (!viva) buraco(x + 2, RUA - 84, 16, 15);
      janela(x - 25, RUA - 48, 14, 18, '#c090ff'); janela(x - 12, RUA - 92, 10, 11, '#c090ff'); porta(x + 13, 19, 35, '#4a3868'); if (viva) for (const [dx, dy, c] of [[-46, -30, '#6fe8d0'], [42, -92, '#b070ff'], [-38, -96, '#8fd8ff']]) { cru(x + dx - 2, RUA + dy - 5, 5, 10, c); cru(x + dx - 1, RUA + dy - 7, 3, 14, c); cru(x + dx - 1, RUA + dy - 4, 1, 5, '#ffffff'); halo(x + dx, RUA + dy, 18, c, 0.45); }
      placa(x + 40, RUA - 58, '...w...\n..wPw..\n.wPPPw.\nwPPPPPw\n.UPPPU.\n..UPU..\n...U...'); mato(x - 34, 30);
    },
    vesna(x) { // tenda redonda, listrada
      const c = [['#3e8a88', '#2c6468'], ['#e0b04c', '#a87a34']]; for (let j = 0; j < 46; j++) { const w = 5 + (j / 46) * 41; for (let i = -w; i < w; i++) { const f = Math.floor((i / w + 1) * 4); const [a, b] = c[f % 2]; ret(x + i, RUA - 100 + j, 1, 1, i < w * 0.25 ? a : b); } }
      for (let i = -44; i < 44; i++) { const f = Math.floor((i / 44 + 1) * 4); const [a, b] = c[f % 2]; ret(x + i, RUA - 54, 1, 54, i < 12 ? a : b); ret(x + i, RUA - 54, 1, 5 + Math.abs(Math.sin(((i + 44) / 11) * Math.PI)) * 4, '#e0b04c'); }
      ret(x - 1, RUA - 116, 2, 18, VIGA); if (viva) { for (let i = 0; i < 14; i++) cru(x + 1, RUA - 116 + i * 0.6, 14 - i, 1, '#b070ff'); }
      for (let j = 0; j < 40; j++) { const w = 3 + (j / 40) * 12; cru(x - w, RUA - 40 + j, w * 2, 1, viva ? (j > 20 ? '#ffc23c' : '#c98a2c') : '#0f0d20'); } if (viva) { halo(x, RUA - 16, 42, '#ffc23c', 0.36); cru(x - 34, RUA - 36, 8, 8, '#ffd35c'); cru(x - 31, RUA - 37, 7, 7, '#2c6468'); } else buraco(x + 20, RUA - 44, 15, 18);
      mato(x - 44, 30);
    },
    aia(x) { // casa de expedição, com mastro, mapa e caixas
      parede(x - 40, RUA - 50, 80, 50, ['#b8845a', '#946444', '#6a4634']); for (let j = 0; j < 45; j += 8) ret(x - 40, RUA - 50 + j, 80, 1, '#5a3a34'); lado(x - 47, RUA - 84, 94, 36, ['#a3b964', '#708c48', '#475f38']); porta(x - 20, 20, 35, '#5a6c4a');
      ret(x + 2, RUA - 40, 34, 25, '#4a3040'); ret(x + 4, RUA - 38, 30, 21, '#ece2c6'); if (viva) { for (const [a, b, l, h] of [[8, -34, 7, 5], [18, -30, 9, 6], [10, -25, 6, 4]]) cru(x + a, RUA + b, l, h, '#a3b964'); for (let i = 0; i < 8; i++) cru(x + 9 + i * 2.6, RUA - 22 - Math.abs(Math.sin(i)) * 9, 1, 1, '#a8485a'); }
      ret(x + 42, RUA - 112, 3, 112, VIGA); if (viva) { for (let i = 0; i < 24; i++) cru(x + 18 + i, RUA - 110 + (i < 6 ? (6 - i) * 0.8 : 0) + Math.sin(i * 0.4) * 1.5, 1, 14, i % 24 < 12 ? '#e89a54' : '#7aaecb'); }
      caixa(x + 26); if (viva) { caixa(x + 40, 12); caixa(x + 31, 10, RUA - 14); } janela(x - 5, RUA - 74, 11, 10); mato(x - 40, 40);
    },
    haldo(x) { // casa de curiosidades, com colunas
      parede(x - 40, RUA - 74, 80, 74, ['#b4a48c', '#94846e', '#6c5e54']); frente(x, RUA - 104, 86, 32, ['#6c8ca4', '#4c6c88', '#34506c'], '#94846e'); for (const d of [-36, -14, 9, 31]) { ret(x + d, RUA - 68, 6, 62, '#d8ccb4'); ret(x + d + 4, RUA - 68, 2, 62, '#94846e'); ret(x + d - 2, RUA - 72, 10, 4, '#ece2c6'); ret(x + d - 2, RUA - 8, 10, 4, '#ece2c6'); }
      porta(x, 17, 36, '#34506c', false); for (const d of [-28, 17]) janela(x + d, RUA - 50, 12, 22, '#ffd98a'); if (viva) { for (let y = -7; y <= 7; y++) for (let i = -7; i <= 7; i++) if (Math.hypot(i, y) < 7) cru(x + i, RUA - 84 + y, 1, 1, Math.hypot(i, y) > 5.4 ? '#c98a2c' : Math.hypot(i, y) < 2.4 ? '#12142a' : '#4ae0e8'); }
      for (const d of [-48, 41]) { ret(x + d, RUA - 10, 9, 10, '#6a6478'); ret(x + d + 1, RUA - 24, 7, 14, viva ? '#bdb8b4' : '#6a6478'); ret(x + d + 2, RUA - 29, 5, 5, '#bdb8b4'); } mato(x - 30, 60);
    },
    orin(x) { // torre do relógio
      parede(x - 28, RUA - 112, 56, 112, ['#a8785c', '#84583f', '#5c3c30'], true); ret(x - 32, RUA - 116, 64, 6, '#bfae8e'); for (let j = 0; j < 42; j++) { const w = (j / 42) * 34; ret(x - w, RUA - 158 + j, w * 2, 1, j % 5 === 4 ? '#3a4a5c' : '#5c7288'); ret(x - w, RUA - 158 + j, w * 0.6, 1, '#84a0b4'); } ret(x - 1, RUA - 168, 2, 12, '#c98a2c');
      for (let y = -17; y <= 17; y++) for (let i = -17; i <= 17; i++) { const d = Math.hypot(i, y); if (d < 17) ret(x + i, RUA - 90 + y, 1, 1, d > 14 ? '#c98a2c' : viva ? '#fff6c8' : '#6c6a78'); } for (let k = 0; k < 12; k++) ret(x + Math.sin(k * Math.PI / 6) * 12 - 0.5, RUA - 90 - Math.cos(k * Math.PI / 6) * 12 - 0.5, 1, 1, '#4a3040');
      cru(x, RUA - 100, 1, 11, '#12142a'); cru(x, RUA - 90, viva ? 8 : 1, 1, '#12142a'); if (viva) halo(x, RUA - 90, 40, '#fff2b0', 0.36); else buraco(x + 4, RUA - 88, 8, 9); janela(x - 6, RUA - 62, 12, 14); porta(x, 19, 35, '#5c3c30'); if (viva) for (const [d, y, t] of [[37, 10, 9], [33, 24, 6]]) for (let a = -t; a <= t; a++) for (let b = -t; b <= t; b++) { const q = Math.hypot(a, b); if (q < t - 1.5 || (q < t && Math.sin(Math.atan2(b, a) * 8) > 0)) if (q > 2) cru(x + d + a, RUA - y + b, 1, 1, a + b < 0 ? '#ffd35c' : '#c98a2c'); } mato(x - 28, 56);
    },
    arquimago(x) { // observatório com cúpula e luneta
      parede(x - 38, RUA - 78, 76, 78, ['#7a8cc0', '#5a6ca4', '#3c4a7c'], true); ret(x - 44, RUA - 84, 88, 8, '#c8b478'); for (let j = 0; j < 42; j++) { const w = Math.sqrt(1 - ((42 - j) / 42) ** 2) * 40; ret(x - w, RUA - 126 + j, w * 2, 1, '#4a5cb0'); ret(x - w, RUA - 126 + j, w * 0.6, 1, '#6c84d8'); ret(x + w * 0.5, RUA - 126 + j, w * 0.5, 1, '#324088'); }
      ret(x - 5, RUA - 126, 13, 40, '#12142a'); for (let i = 0; i < 40; i++) ret(x - 2 + i * 0.8, RUA - 100 - i * 0.9, 9, 7, i > 34 ? '#ffd35c' : i % 12 < 2 ? '#c98a2c' : '#8b8791'); if (viva) { cru(x + 32, RUA - 137, 5, 5, '#dff8ff'); halo(x + 34, RUA - 135, 30, '#8fd8ff', 0.5); for (const [a, b] of [[-26, -104], [-16, -114], [20, -98], [-30, -92]]) { cru(x + a, RUA + b, 1, 1, '#ffd35c'); cru(x + a - 1, RUA + b + 1, 3, 1, '#ffd35c'); cru(x + a, RUA + b + 2, 1, 1, '#ffd35c'); } } else buraco(x - 30, RUA - 110, 14, 14);
      for (const d of [-28, 16]) janela(x + d, RUA - 62, 12, 24, '#8fd8ff'); porta(x, 20, 37, '#324088'); mato(x - 38, 76);
    },
  };
  for (const { id, x } of LOTES) { viva = id === 'kuri' || acesas.includes(id); casas[id](x); }
  const estava = placas.splice(0);
  viva = true;
  // Postes: acendem com as casas do lado. Com seis moradores, bandeirinhas ligam a rua.
  const xs = LOTES.map((l) => l.x);
  for (let i = 0; i < LOTES.length - 1; i++) {
    if (LOTES[i].id === 'kuri') continue;
    const x = Math.round((xs[i] + xs[i + 1]) / 2) + 4; const luz = [LOTES[i].id, LOTES[i + 1].id].some((id) => id === 'kuri' || acesas.includes(id));
    cru(x - 1, RUA - 50, 3, 52, '#26223c'); cru(x - 4, RUA - 60, 9, 11, '#26223c'); cru(x - 2, RUA - 58, 5, 7, luz ? '#ffd98a' : '#141230'); if (luz) { halo(x, RUA - 54, 40, '#ffc23c', 0.36); halo(x, RUA + 8, 34, '#ffc23c', 0.14); }
    if (quantas >= 6) for (let k = 0; k < 2; k++) { const [a, b] = k ? [x, xs[i + 1] + (xs[i + 1] - x)] : [2 * xs[i] - x, x]; for (let q = 0; q < b - a; q++) { const y = RUA - 60 + Math.sin((q / (b - a)) * Math.PI) * 9; cru(a + q, y, 1, 1, '#4a4468'); if (q % 9 === 4) for (let j = 0; j < 6; j++) cru(a + q - 2 + j / 2, y + 1 + j, 5 - j, 1, ['#ffd35c', '#6fe8d0', '#b070ff', '#e89a54'][Math.floor(q / 9) % 4]); } }
  }
  for (const [v, ...q] of estava) { viva = v; pendurar(...q); }
  tex.refresh();
}
/** Pinta uma matriz de letras numa textura própria. */
export function pintarMatriz(cena, chave, m) {
  const tex = cena.textures.createCanvas(chave, m[0].length, m.length); const ctx = tex.getContext();
  m.forEach((l, y) => [...l].forEach((c, x) => { const cor = PALETA[c]; if (cor) { ctx.fillStyle = cor; ctx.fillRect(x, y, 1, 1); } })); tex.refresh();
}
