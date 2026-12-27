// As casas das peças, uma para cada raridade: o metal da moldura, a joia do pé (com mais lados a cada degrau) e o fundo.
// Só o topo se mexe e deixa enfeites passarem da borda.
const tons = (s) => s.split(' ').map((c) => [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]);
const METAL = [
  '24262f 454959 717890 9da5ba d4dae8', '0f2c1c 1d5632 3a9a50 7ae07c d0ffc4', '0f2244 1d468a 3a86dc 6ab8ff d8f4ff', '24103f 4c2182 8a48d8 c08aff f4e0ff',
  '45200a 95500f e0901c ffc23c fff4bc', '26060f 6a0c1c c82434 ff5a64 ffd090', '062c2c 0b625e 1caa9c 3fe8d8 e0fffa',
].map(tons);
const FUNDO = [
  '1a1a26 23232f 2c2d3b 383a4a', '10201c 163026 1e4230 2a5a3c', '0e1a34 14284e 1c3a70 2a5698', '180e2e 2a164c 42206e 6a34a8',
  '2a1608 4c2a0c 7a4a12 b87a20', '1c060e 3c0a16 6e1220 b02a2a', '061e22 0a3438 105254 1c7c78', '0c0a1c 1a1436 2c2058 4a3488',
].map(tons);
const CONTORNO = [10, 8, 18];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const TAU = Math.PI * 2;
const { abs, atan2, cos, floor, hypot, max, min, round, sin } = Math;
const mod = (a, n) => ((a % n) + n) % n;
const pontilhado = (x, y) => BAYER[mod(y, 4) * 4 + mod(x, 4)];
const acaso = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
const hsv = (h, s, v) => [5, 3, 1].map((n) => { const k = (n + h * 6) % 6; return round(255 * (v - v * s * max(0, min(k, 4 - k, 1)))); });
/** O metal do Secreto muda de cor ao longo da moldura e com o tempo. */
const arcoIris = (x, y, t, k) => { const h = mod((floor((x + y) / 4) * 4) / 110 + t, 1); return [hsv(h, 0.75, 0.32), hsv(h, 0.7, 0.55), hsv(h, 0.6, 0.85), hsv(h, 0.42, 1), [255, 255, 255]][k]; };

export const BORDA = 6; // quanto os enfeites podem passar da casa
export const QUADROS = 20;
export const animada = (raridade) => raridade >= 3;

/** (x, y) dentro da casa, a partir do canto; "t" vai de 0 a 1 e fecha a volta. */
function fundo(r, x, y, l, t) {
  const u = x - (l - 1) / 2;
  const v = y - (l - 1) / 2 + 2.5;
  const e = l / 48;
  const d = hypot(u, v) / e;
  const a = atan2(v, u);
  let f;
  if (r === 0) f = 1.5 - y / l;
  else if (r === 1) f = 2 - d / 22 + (mod(x + y, 8) < 2 ? 0.45 : 0);
  else if (r === 2) { const q = mod((x - y) / e, 48); f = 2.3 - d / 17 + (q > 18 && q < 26 || q > 28 && q < 30 ? 0.8 : 0); }
  else if (r === 3) f = 2.8 - d / 12 + 0.75 * sin(a * 3 + d * 0.32 - t * TAU);
  else if (r === 4) f = 2.5 - d / 22 + (mod(a / TAU * 12 + t, 1) < 0.5 ? 0.85 : -0.45);
  else if (r === 5) f = 1.1 - d / 40 + max(0, (y / e - 30 + 7 * sin(x * 0.42 + t * TAU) + 5 * sin(x * 0.9 - t * TAU * 2)) / 6) + (mod(a / TAU * 8, 1) < 0.4 ? 0.3 : 0);
  else if (r === 6) f = 2.2 - d / 18 + 0.85 * sin(d * 0.62 - t * TAU);
  else f = 1.7 - d / 30 + 1.1 * sin(x * 0.13 + sin(y * 0.16 + t * TAU) * 1.6) * cos(y * 0.12 - t * TAU);
  // Estrelas no Épico e no Secreto, fagulhas que sobem no Mítico.
  const s = acaso(x, y);
  if (r === 7 && s > 0.985) return sin((t + s * 40) * TAU) > 0 ? [255, 255, 255] : [150, 140, 220];
  if (r === 3 && s > 0.99) return sin((t + s * 77) * TAU) > 0 ? METAL[3][4] : METAL[3][2];
  if (r === 5) for (let i = 0; i < 7; i++) {
    const by = l - 4 - mod(t * (1 + (i % 2)) + i / 7, 1) * (l - 8);
    if (x === round((6 + ((i * 17) % 37)) * e + sin(by * 0.3) * 1.5) && abs(y - by) < 1) return METAL[5][by > l * 0.4 ? 4 : 3];
  }
  const k = floor(f + pontilhado(x, y));
  if (r === 7 && k >= 3) return arcoIris(x * 2, y, t, 1);
  const grao = r === 4 ? 0.35 + pontilhado(x, y) * 0.3 : pontilhado(x, y); // os raios do Lendário são mais limpos
  return FUNDO[r][max(0, min(3, floor(f + grao - 0.2)))];
}

const TAMANHO_DA_JOIA = [3, 3.8, 4, 4.4, 4.8, 5.6, 5, 5.6];
/** Círculo, triângulo, quadrado, pentágono, hexágono, estrela, olho e estrela de quatro pontas. Devolve o tom, 9 no contorno ou -1 fora. */
function joia(r, u, v) {
  const g = TAMANHO_DA_JOIA[r];
  const a = atan2(v, u);
  let d;
  if (r === 0) d = hypot(u, v) - g;
  else if (r === 1) d = max(v - 2.6, abs(u) * 0.86 - v * 0.5 - 2.6);
  else if (r === 2) d = abs(u) + abs(v) - g - 0.6;
  else if (r === 6) d = hypot(u, v * 1.5) - g;
  else if (r === 5) d = hypot(u, v) - g * (0.62 + 0.38 * abs(cos(a * 4)));
  else if (r === 7) d = hypot(u, v) - g * (0.62 + 0.38 * abs(cos(a * 2)) ** 3);
  else { const s = TAU / (r === 3 ? 5 : 6); d = hypot(u, v) * cos(mod(atan2(u, -v) + s / 2, s) - s / 2) - g * 0.86; }
  if (d > 1.1) return -1;
  if (d > 0) return 9;
  if (r === 6 && hypot(u, v) < 1.6) return 0;
  return u + v < -2 ? 4 : u - v > 2.5 || v > 2 ? 2 : 3;
}

const GROSSURA = [3, 4, 4, 5, 5, 5, 5];
const CANTONEIRA = [0, 7, 9, 11, 12, 12, 0];

function moldura(r, u, v, l, t) {
  const E = (l - 1) / 2;
  const x = u + E;
  const y = v + E;
  const ax = abs(u);
  const ay = abs(v);
  const cx = E - ax; // distância do lado mais perto; negativa fora da casa
  const cy = E - ay;
  const funda = min(cx, cy);
  const luz = u + v < 0;
  const passa = 2.7 * l; // o brilho corre em diagonal e descansa antes de voltar
  const T = (k) => {
    if (r >= 4) { const s = mod(x + y - t * passa, passa); if (s < 5) k = 4; else if (s < 8) k = min(4, k + 1); }
    return r === 7 ? arcoIris(x, y, t, k) : METAL[r][k];
  };
  if (r === 7) { // a moldura partida: cada caco flutua no seu tempo
    const longe = max(ax, ay) - E;
    if (longe > 4.1 || longe > 1.1 && min(ax, ay) > E - 1.1) return null;
    const lado = (ax > ay ? v : u) + E + 0.5;
    const caco = l / 5;
    const n = floor(lado / caco);
    const f = funda + round(1.4 * sin(t * TAU + n * 1.9 + (ax > ay ? 1 : 0) + (u > 0 ? 2 : 0) + (v > 0 ? 3 : 0)) + (n % 2 ? 1.2 : -0.2));
    if (f < 0 || f >= 5 || mod(lado, caco) < 1.4 && !(ax > E - 5.5 && ay > E - 5.5)) return null;
    return f < 1 || f >= 4 ? CONTORNO : T(f < 2 ? 4 : f < 3 ? 3 : 2);
  }
  if (r === 6) { // argolas nas quinas e um nó no meio de cada lado
    const d = hypot(ax - E + 1.5, ay - E + 1.5);
    if (d < 5.4) return d > 4.4 ? CONTORNO : d > 2.6 ? T(luz ? 4 : 3) : d > 1.5 ? CONTORNO : T(4);
    const m = hypot(min(ax, ay), funda - 1.5);
    if (m < 3.6) return m > 2.6 ? CONTORNO : m > 1.2 ? T(3) : T(4);
  }
  if (r === 3 || r === 4) { // pontas nas quinas
    const p = r === 3 ? 4.5 : 5.6;
    const s = 3 - cx - cy;
    const w = abs(cx - cy);
    if (cx < 3.5 && cy < 3.5 && s < p && w < 4.5 - max(0, s) * 0.7) return s > p - 1.5 || w > 3.4 - max(0, s) * 0.7 ? CONTORNO : T(luz ? 4 : 2);
  }
  if (r === 4 && y < 4 && ax < 10) { // coroa no alto
    const h = -1 - y;
    const alto = ax < 1.6 ? 5 : ax < 4 ? 1.4 + (ax - 1.6) * 0.4 : ax < 6.5 ? 3.6 - abs(ax - 5) : 1;
    if (h < alto) return h > alto - 1.2 || ax > 9 ? CONTORNO : T(ax < 1.6 ? 4 : 3);
    if (h < alto + 1 && ax < 8) return CONTORNO;
  }
  if (r === 5) { // lâminas nas quinas e uma chama no alto
    const h = -cy;
    const q = 10.5 - cx;
    if (q > 0 && cx > -4.5 && h > -0.6) {
      const alto = v < 0 ? 6 * (q / 11) ** 1.7 : 4 * (q / 11) ** 2;
      const lado = h * 0.6 + 0.6;
      if (-cx <= max(0, lado) && h <= alto) return h > alto - 1.3 || -cx > lado - 1 || q < 4 ? CONTORNO : T(v > 0 ? 2 : h > alto - 2.6 ? 4 : 3);
    }
    if (v < 0 && ax < 5.5 && y < 3) { const alto = ax < 1 ? 5 : 4.6 - ax * 1.1; if (-y < alto) return -y > alto - 1.3 ? CONTORNO : T(ax < 1.2 ? 4 : 3); }
  }
  if (funda < 0 || r < 3 && cx < 1 && cy < 1) return null;
  const pequena = l < 45; // numa casa pequena, a moldura afina para a peça caber inteira
  const g = pequena ? 3 : GROSSURA[r];
  const canto = CANTONEIRA[r];
  const larga = g + (r >= 2 && !pequena ? 2 : 1);
  const naCanto = cx < canto && cy < canto && funda < larga && !(funda >= g && max(cx, cy) >= canto - 1);
  if (r === 2 || r === 3) { const q = abs(cx - 4) + abs(cy - 4); if (q < 4) return q > 2.9 ? CONTORNO : T(luz ? 4 : 3); } // cravo na quina
  const f = naCanto ? larga : g;
  if (funda >= f) return null;
  if (funda < 1 || funda >= f - 1) return CONTORNO;
  if (r === 0 && cx < 4 && cy < 4) return T(max(cx, cy) < 3 ? 4 : 2);
  if (r === 5) { // ferro escuro, com uma rachadura em brasa
    if (cx < 9 && cy < 9) return T(funda < 2 ? (luz ? 4 : 3) : luz ? 3 : 2);
    const n = ax > ay ? v : u;
    if (abs(funda - 2.4 - 1.1 * sin(n * 0.9 + (u > 0 ? 1 : 0)) * cos(n * 0.37)) < 0.55) return T(sin(n * 0.4 - t * TAU * 2) > 0.2 ? 4 : 3);
    return T(funda < 2 && luz ? 2 : 1);
  }
  if (funda < 2) return T(luz ? 4 : naCanto ? 3 : 2);
  return T(funda < 3 ? (luz ? 3 : 2) : luz ? 2 : 1);
}

/** A cor de um ponto da casa de lado "l", contado do canto dela, ou null. Pontos de -BORDA a l + BORDA. */
export function pontoDaCasa(r, x, y, l, t) {
  const E = (l - 1) / 2;
  const j = joia(r, x - E, y - E - E + 2);
  if (j >= 0) return j === 9 ? CONTORNO : r === 7 ? arcoIris(x, y, t, j) : METAL[r][j];
  const m = moldura(r, x - E, y - E, l, t);
  if (m) return m;
  const dentro = min(x, y, l - 1 - x, l - 1 - y);
  return dentro < (r === 7 ? 2 : r < 3 && (x === 0 || x === l - 1) && (y === 0 || y === l - 1) ? 1 : 0) ? null : fundo(r, x, y, l, t);
}

/** A textura de uma raridade num tamanho, desenhada só na primeira vez que aparece. */
export function folhaDaCasa(cena, r, l) {
  const chave = `casa_${r}_${l}`;
  if (cena.textures.exists(chave)) return chave;
  const n = animada(r) ? QUADROS : 1;
  const lado = l + BORDA * 2;
  const tex = cena.textures.createCanvas(chave, lado * n, lado);
  const ctx = tex.getContext();
  const imagem = ctx.createImageData(lado * n, lado);
  for (let q = 0; q < n; q++) {
    for (let y = 0; y < lado; y++) for (let x = 0; x < lado; x++) {
      const cor = pontoDaCasa(r, x - BORDA, y - BORDA, l, q / n);
      if (!cor) continue;
      const i = (y * lado * n + q * lado + x) * 4;
      imagem.data[i] = cor[0]; imagem.data[i + 1] = cor[1]; imagem.data[i + 2] = cor[2]; imagem.data[i + 3] = 255;
    }
    tex.add(q, 0, q * lado, 0, lado, lado);
  }
  ctx.putImageData(imagem, 0, 0);
  tex.refresh();
  if (n > 1) cena.anims.create({ key: chave, frames: Array.from({ length: n }, (_, frame) => ({ key: chave, frame })), frameRate: 9, repeat: -1 });
  return chave;
}
