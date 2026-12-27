// A lava da Forja, em camadas de 1024 x 1024 que se repetem por cima do piso: o leito, cada degrau da subida, as rachaduras acesas e o contorno do aviso.
// Tudo é guardado em 1 byte por ponto, a letra de uma cor: as folhas de verdade só existem para o andar em que se pisa.
import { LAJE, PASSOS } from '../dados/lava.js';
import { CANAL, DESVIO, ESTEIRAS, LADO as T, RELEVOS, TRILHO, alturaDaLava, ateCanal, ateLinha, degrausDe } from '../sistemas/lava.js';
import { placas, chaveDoPiso } from './pisos.js';
import { folha } from './efeitosDePoder.js';

const TAU = Math.PI * 2;
const RESTO = T - 1; // T é potência de 2
const cor = (c, alfa = 255) => ((alfa << 24) | ((c & 255) << 16) | (c & 0xff00) | (c >> 16)) >>> 0; // ordem dos bytes na imagem

// As letras. O vermelho vivo é só dos heróis: a lava é laranja na beira e vinho no meio.
const [NADA, ESCURA, CLARA, LEITO, DEGRAU, FENDA, QUINA] = [0, 1, 2, 3, 4, 5, 6]; // o chão por baixo
const [FERRO, FERRO2, VAO, MADEIRA, MADEIRA2, MADEIRA3] = [7, 8, 9, 10, 11, 12];
const [BEIRA, OURO, LARANJA, BRASA, CROSTA, JUNTA] = [13, 14, 15, 16, 17, 18];
const [FUNDO, FUNDO2, FUNDO3, LUZ, LUZ2, ROSA, DENTRO, QUENTE, MARGEM, SOMBRA, RISCO] = [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29];
const [ARO, ARO2, POCO, POCO2, BARRA, BARRA2, COBRE, COBRE2, LONA, AROQUENTE] = [40, 41, 42, 43, 44, 45, 46, 47, 48, 49]; // a Oficina
const TINTAS = {
  [NADA]: 0, [ESCURA]: cor(0x1c1428, 58), [CLARA]: cor(0xc8b0c8, 16),
  [LEITO]: cor(0x0e0716, 66), [DEGRAU]: cor(0x0c0612, 122), [FENDA]: cor(0x34141c, 190), [QUINA]: cor(0xa894a8, 96),
  [FERRO]: cor(0xb4bacb), [FERRO2]: cor(0x7c839b), [VAO]: cor(0x2c2533), [MADEIRA]: cor(0x6a463a), [MADEIRA2]: cor(0x8a5c46), [MADEIRA3]: cor(0x35242c),
  [BEIRA]: cor(0xfff0a0), [OURO]: cor(0xffb02e), [LARANJA]: cor(0xf0601c), [BRASA]: cor(0xc8431a), [CROSTA]: cor(0xa8321a), [JUNTA]: cor(0x7c2620),
  [FUNDO]: cor(0x541c26), [FUNDO2]: cor(0x661f24), [FUNDO3]: cor(0x74262a),
  [ARO]: cor(0x68728a), [ARO2]: cor(0x1e2230), [POCO]: cor(0x171a26), [POCO2]: cor(0x1f2331), [BARRA]: cor(0x535c72), [BARRA2]: cor(0x3a4256), [COBRE]: cor(0x9a6844), [COBRE2]: cor(0x4c3630), [LONA]: cor(0x2a2d3c), [AROQUENTE]: cor(0xf0601c, 96),
  [LUZ]: cor(0xe0581c, 44), [LUZ2]: cor(0xe0581c, 82), [ROSA]: cor(0xff4f9a), [DENTRO]: cor(0xff4f9a, 14), [QUENTE]: cor(0xa8321a, 110), [MARGEM]: cor(0x1e1626, 230), [SOMBRA]: cor(0x22061a, 170), [RISCO]: cor(0xff4f9a, 92),
};
const CORES = Uint32Array.from({ length: 64 }, (_, i) => TINTAS[i] ?? 0);

/** Manchas largas que se repetem a cada 1024 px: soma de ondas. */
const onda = (x, y) => { const k = TAU / T; return Math.sin((3 * x + 5 * y) * k) + Math.sin((7 * x - 4 * y) * k + 1.7) + Math.sin((2 * x + 11 * y) * k + 4); };

/** Trilho deitado: dormentes de madeira e duas barras de ferro. Quem corre nele é o vagonete, sempre neste y. */
function trilho(x, y) {
  const d = ((y - TRILHO.y + TRILHO.cada / 2) & (TRILHO.cada - 1)) - TRILHO.cada / 2;
  if (d < -12 || d > 13) return NADA;
  if (d === -8 || d === 8) return FERRO;
  if (d === -7 || d === 9) return FERRO2;
  if (d === -6 || d === 10) return VAO;
  const u = x & 15;
  if (u === 7 || (u < 7 && d === 13)) return ESCURA; // a sombra do dormente
  if (u > 7 || d === 13) return NADA;
  return u === 6 || d === 12 ? MADEIRA3 : d === -12 || (u === 1 && d % 5 === 0) ? MADEIRA2 : MADEIRA;
}

/** A crosta: placas de vinho que boiam no meio, com a junta acesa perto da beira. d: px até a beira. */
function crosta(p, d) {
  if (d < 1.4) return BEIRA;
  if (d < 3) return OURO;
  if (d < 5.5) return LARANJA;
  const perto = Math.max(0, 1 - (d - 5) / 16);
  const { beira, q, cy } = p;
  if (beira < 1.5 + perto * 5) return perto > 0.45 || (q > 0.8 && perto > 0) ? LARANJA : CROSTA;
  if (beira < 2.8 + perto * 5) return perto > 0.45 ? BRASA : JUNTA;
  return cy < -4 && beira > 7 ? (beira < 9 && q > 0.35 ? FUNDO3 : FUNDO2) : q > 0.55 ? FUNDO : FUNDO2;
}

/**
 * A Oficina: canais retos com grade no fundo, e as beiras das esteiras, que passam por cima deles como pontes. Os níveis, as brasas e o contorno
 * são só do primeiro jogo de canais: o segundo é o mesmo desenho, deslocado de DESVIO.
 */
function camadasDaOficina() {
  const leito = new Uint8Array(T * T); const brasas = new Uint8Array(T * T); const contorno = new Uint8Array(T * T);
  const niveis = Array.from({ length: PASSOS + 1 }, () => new Uint8Array(T * T));
  const boia = placas(32, T / 32, 60); const { em: [ESTEIRA], meia } = ESTEIRAS; const { meia: L, borda } = CANAL; const { abs, min } = Math;
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const o = y * T + x; const [X, Y] = [x + 0.5, y + 0.5];
    const [ex, ey] = [abs(ateLinha(X, ESTEIRA, DESVIO)), abs(ateLinha(Y, ESTEIRA, DESVIO))]; const e = min(ex, ey);
    if (e < meia) { // a beira de cobre tracejada; o meio é de entidades/Esteiras.js
      const u = ex < ey ? y : x;
      leito[o] = e < meia - 3 ? LONA : e > meia - 1 ? ARO2 : u % 12 < 2 ? COBRE2 : COBRE;
      continue;
    }
    const ponte = e - meia; // px até a esteira mais perto, que faz sombra no canal
    const [cx, cy] = [abs(ateLinha(X, CANAL.x, DESVIO)), abs(ateLinha(Y, CANAL.x, DESVIO))]; // os dois jogos juntos
    const c = min(cx, cy);
    if (c < borda) {
      const [u, v] = cx < cy ? [y, ateLinha(X, CANAL.x, DESVIO)] : [x, ateLinha(Y, CANAL.x, DESVIO)]; // ao longo dele, e o lado
      if (c >= L + 2.6) leito[o] = ARO2; else if (c >= L) leito[o] = v > 0 ? BARRA : ARO; // a quina de baixo pega menos luz
      else {
        const k = u & 7; const trilha = abs(c - 11);
        leito[o] = ponte < 4 ? (k < 2 ? BARRA2 : POCO) : k === 0 || trilha < 0.6 ? BARRA : k === 1 || trilha < 1.2 ? BARRA2 : c > L - 3 && v < 0 ? POCO : POCO2;
      }
    }
    const a = ateCanal(X, Y); // daqui em diante, só o primeiro jogo
    if (a >= L + 9) continue;
    if (a < L) {
      const u = abs(ateLinha(X, CANAL.x, CANAL.cada)) < abs(ateLinha(Y, CANAL.y, CANAL.cada)) ? y : x;
      if ((u & 7) > 1 && abs(a - 11) >= 1.2) brasas[o] = a < 4 ? LARANJA : a < 9 ? BRASA : a < 17 ? CROSTA : JUNTA;
      const dentro = min(L - a, ponte);
      contorno[o] = dentro < 2.4 ? ROSA : dentro < 3.6 ? SOMBRA : DENTRO;
    } else if (a < L + 1.2) contorno[o] = SOMBRA;
    let placa = null;
    for (let k = 1; k <= PASSOS; k++) {
      const d = (L * k) / PASSOS - a;
      if (d > 0) niveis[k][o] = ponte < 3 ? FUNDO : crosta((placa ??= boia(x, y + Math.sin((x * TAU) / 128) * 3)), d);
      else if (d > -9 && (a >= L || ponte > 3)) niveis[k][o] = a >= L && a < L + 2.6 ? AROQUENTE : d > -5 ? LUZ2 : LUZ;
    }
  }
  return { leito, niveis, brasas, contorno };
}

/** Todas as camadas de um andar, em letras. As alturas e as placas são contadas uma vez só. O operário faz esta conta adiantado. */
export function camadasDaLava(tipo) {
  if (RELEVOS[tipo].reveza) return camadasDaOficina();
  const { trilho: temTrilho, manchas = temTrilho, maior } = RELEVOS[tipo];
  const altura = RELEVOS[tipo].altura();
  const h = new Float32Array(T * T);
  for (let y = 0, o = 0; y < T; y++) for (let x = 0; x < T; x++) h[o++] = altura(x, y);
  const leito = new Uint8Array(T * T);
  const brasas = new Uint8Array(T * T);
  const contorno = new Uint8Array(T * T);
  const contornoMaior = maior ? new Uint8Array(T * T) : null; // o da maré maior passa por dentro das ilhas
  const teto = degrausDe(tipo);
  const niveis = Array.from({ length: teto + 1 }, () => new Uint8Array(T * T));
  const marcas = niveis.map((_, k) => alturaDaLava(tipo, k / PASSOS));
  const cheia = marcas[PASSOS];
  const ultima = marcas[teto];
  const racha = placas(32, T / 32, 77);
  const boia = placas(32, T / 32, 60);
  for (let y = 0; y < T; y++) {
    const [c2, b2] = [((y - 2) & RESTO) * T, ((y + 2) & RESTO) * T];
    for (let x = 0; x < T; x++) {
      const o = y * T + x;
      const v = h[o];
      const g = Math.max(0.0008, Math.hypot(h[y * T + ((x + 2) & RESTO)] - h[y * T + ((x - 2) & RESTO)], h[b2 + x] - h[c2 + x]) / 4);
      const falta = (cheia - v) / g; // px até a marca da cheia: positivo dentro dela
      const alem = (ultima - v) / g; // e até a da maré maior, onde ela existe
      if (alem <= -14) { // longe de qualquer lava: só o trilho e as manchas da terra
        let c = temTrilho ? trilho(x, y) : NADA;
        if (!c && manchas) { const m = onda(x, y); c = m > 0.9 ? CLARA : m < -0.9 ? ESCURA : NADA; }
        leito[o] = c;
        continue;
      }
      if (falta > 0) {
        const { beira } = racha(x, y);
        leito[o] = beira < 0.9 ? FENDA : falta < 5 ? DEGRAU : LEITO; // o que alaga é mais fundo, escuro e rachado
        brasas[o] = beira < 0.7 ? OURO : beira < 1.7 ? LARANJA : beira < 4 ? QUENTE : NADA;
        contorno[o] = falta < 2.4 ? ROSA : falta < 3.6 ? SOMBRA : DENTRO; // o fio escuro separa o rosa de quem estiver embaixo
      } else if (falta > -1.8) { leito[o] = QUINA; if (falta > -1.2) contorno[o] = SOMBRA; }
      else if (maior && alem > 0) leito[o] = ESCURA; // só a maior chega aqui
      else if (manchas) { const m = onda(x, y); leito[o] = m > 0.9 ? CLARA : m < -0.9 ? ESCURA : NADA; }
      if (contornoMaior) { if (alem > 0) contornoMaior[o] = alem < 2.4 ? ROSA : alem < 3.6 ? SOMBRA : falta <= 0 && ((x + y) & 15) < 2 ? RISCO : DENTRO; else if (alem > -1.2) contornoMaior[o] = SOMBRA; }
      let placa = null;
      for (let k = 0; k <= teto; k++) {
        const d = (marcas[k] - v) / g;
        if (d > 0) niveis[k][o] = crosta((placa ??= boia(x, y + Math.sin((x * TAU) / 128) * 3)), d);
        else if (d > -2.2) niveis[k][o] = MARGEM;
        else if (d > -9) niveis[k][o] = d > -5 ? LUZ2 : LUZ;
      }
    }
  }
  return { leito, niveis, brasas, contorno, ...(contornoMaior && { contornoMaior }) };
}

const adiantadas = new Map(); // tipo → camadas em letras, prontas para virar textura
export const receberLava = (tipo, camadas) => { if (!adiantadas.has(tipo)) adiantadas.set(tipo, camadas); };

export const nomesDaLava = (tipo) => ({ leito: `lava_${tipo}_leito`, brasas: `lava_${tipo}_brasas`, contorno: `lava_${tipo}_contorno`, ...(RELEVOS[tipo].maior && { contornoMaior: `lava_${tipo}_contornoMaior` }), niveis: Array.from({ length: degrausDe(tipo) + 1 }, (_, k) => `lava_${tipo}_${k}`) });

let rascunho = null; // uma folha só na memória serve para pintar todas
function criar(cena, chave, letras) {
  if (cena.textures.exists(chave)) return;
  const tex = cena.textures.createCanvas(chave, T, T);
  const ctx = tex.getContext();
  rascunho ??= ctx.createImageData(T, T);
  const px = new Uint32Array(rascunho.data.buffer);
  for (let i = 0; i < px.length; i++) px[i] = CORES[letras[i]];
  ctx.putImageData(rascunho, 0, 0);
  tex.refresh();
}

/** Cria as folhas do andar e desfaz as dos outros. Chamado com a tela escura, na passagem. Devolve os nomes. */
export function prepararLava(cena, tipo) {
  largarLava(cena, tipo);
  if (!tipo) return null;
  if (!adiantadas.has(tipo)) adiantadas.set(tipo, camadasDaLava(tipo));
  const { leito, niveis, brasas, contorno, contornoMaior } = adiantadas.get(tipo);
  const nomes = nomesDaLava(tipo);
  criar(cena, nomes.leito, leito);
  criar(cena, nomes.brasas, brasas);
  criar(cena, nomes.contorno, contorno);
  if (contornoMaior) criar(cena, nomes.contornoMaior, contornoMaior);
  niveis.forEach((l, k) => criar(cena, nomes.niveis[k], l));
  rascunho = null;
  pecas(cena);
  return nomes;
}

/** Desfaz as folhas de todo andar que não seja este. São 4 MB cada uma. */
export function largarLava(cena, fica = null) {
  for (const tipo of Object.keys(RELEVOS)) {
    if (tipo === fica) continue;
    const { niveis, ...soltas } = nomesDaLava(tipo);
    for (const chave of [...Object.values(soltas), ...niveis]) if (cena.textures.exists(chave)) cena.textures.remove(chave);
  }
}

/** Texturas miúdas: a bolha que estoura, a fagulha, a chama de quem se queima e as faíscas da Têmpera. */
function pecas(cena) {
  if (cena.textures.exists('bolha_lava')) return;
  const [B, O, L, C, V] = ['#fff0a0', '#ffb02e', '#f0601c', '#c8431a', '#541c26'];
  folha(cena, 'bolha_lava', 5, 18, 14, (q, dx, dy) => {
    if (q < 3) { // incha
      const r = [2.4, 4, 5.4][q]; const d = Math.hypot(dx, (dy - 1) * 1.15);
      if (d > r) return Math.hypot(dx, (dy - 2) * 1.8) < r + 1.4 ? V : null;
      return dx + dy < -r * 0.65 ? B : d > r - 1.2 ? O : dx + dy < r * 0.5 ? L : C;
    }
    const r = q === 3 ? 6 : 8; const d = Math.hypot(dx, (dy - 1) * 1.8); // e estoura num anel que se abre
    return Math.abs(d - r) < (q === 3 ? 1.2 : 0.7) ? (q === 3 ? O : L) : q === 3 && d < 3 ? V : null;
  });
  folha(cena, 'fagulha_lava', 3, 3, 3, (q, dx, dy) => (q === 0 ? (dx === 0 || dy === 0 ? (dx || dy ? O : B) : null) : dx === 0 && Math.abs(dy) < 2 - q ? (q === 1 ? O : L) : null));
  folha(cena, 'chama_da_lava', 5, 32, 28, (q, dx, dy) => {
    const alto = [8, 15, 20, 15, 8][q]; const y = 12 - dy; // três línguas de fogo nos pés
    if (y < 0) return null;
    let melhor = null;
    for (const [x0, k, s] of [[-8, 0.65, 0], [0, 1, 1.3], [8, 0.75, 2.4]]) {
      const a = alto * k; if (y > a) continue;
      const larga = 4.6 * Math.sqrt(1 - y / a) * (q > 2 ? 0.8 : 1); const d = Math.abs(dx - x0 - Math.sin(y * 0.4 + s + q) * 1.6);
      if (d < larga) { const t = d < larga * 0.35 && y < a * 0.55 ? 0 : d < larga * 0.7 && y < a * 0.8 ? 1 : 2; melhor = melhor === null ? t : Math.min(melhor, t); }
    }
    return melhor === null ? null : [B, O, L][melhor];
  });
  // 0 apagada, 1 a 3 enchendo, 4 cheia, 5 acesa
  folha(cena, 'faisca_tempera', 6, 13, 13, (q, dx, dy) => {
    const d = Math.abs(dx) + Math.abs(dy);
    if (q < 5) {
      if (d > 5.2) return null;
      if (d > 4) return '#1c0f16';
      return dy > 3.5 - q * 1.9 ? (q === 4 && d < 2.5 ? B : dx + dy < 1 ? O : L) : '#5c3230';
    }
    if (d < 3 || ((dx === 0 || dy === 0) && d < 5)) return B; // estrela
    return d < 4 || ((dx === 0 || dy === 0) && d < 7) ? O : d < 5 ? '#1c0f16' : null;
  });
}

const lado = 256; // do piso
let retrato = null; // { tipo, px }: o piso do andar, para o buraco do Titã mostrar o chão de verdade

/**
 * O chão seco que aparece quando alguém bebe a lava: o leito, com a beira acesa em volta. "tela" é a textura, "r" o raio de agora,
 * e (cx, cy) o centro no mapa; (mx, my), no mundo, que é onde o piso se repete.
 */
export function pintarBuraco(cena, tex, tipo, passo, r, cx, cy, mx, my) {
  const { niveis, leito } = adiantadas.get(tipo);
  if (retrato?.tipo !== tipo) {
    const piso = cena.textures.get(chaveDoPiso(tipo)).getContext?.();
    retrato = { tipo, px: piso ? new Uint32Array(piso.getImageData(0, 0, lado, lado).data.buffer.slice(0)) : new Uint32Array(lado * lado) };
  }
  const { width: n } = tex;
  const ctx = tex.getContext();
  const imagem = ctx.createImageData(n, n);
  const px = new Uint32Array(imagem.data.buffer);
  const meio = n / 2;
  const nivel = niveis[passo];
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const dx = i - meio; const dy = j - meio;
      const d = r - Math.hypot(dx, dy) + Math.sin(Math.atan2(dy, dx) * 7 + cx) * 1.6 + Math.sin(Math.atan2(dy, dx) * 11 + cy) * 1.1;
      if (d < -7) continue;
      const o = ((cy + dy) & RESTO) * T + ((cx + dx) & RESTO);
      const c = nivel[o];
      if (c === NADA) continue; // aqui não há lava para tirar
      const k = j * n + i;
      const eLava = c >= BEIRA && c <= FUNDO3;
      if (d < 2.2 && !eLava) continue;
      if (d < 0) { px[k] = CORES[d > -1.6 ? BEIRA : d > -3.4 ? OURO : LARANJA]; continue; }
      if (d < 2.2) { px[k] = CORES[VAO]; continue; }
      const base = retrato.px[(((my + dy) % lado) + lado) % lado * lado + ((((mx + dx) % lado) + lado) % lado)];
      px[k] = misturar(misturar(base, CORES[leito[o]]), d < 9 && eLava ? CORES[LUZ2] : 0);
    }
  }
  ctx.putImageData(imagem, 0, 0);
  tex.refresh();
}

// O chão seguro: uma laje de pedra que esfriou na lava. O azul é só dela, e só na beira.
const [LAJE_BEIRA, LAJE_CLARA, LAJE_FUNDO, LAJE_JUNTA, LAJE_ESCURA] = ['#9ff4ff', '#7c8cb4', '#4d5878', '#2a2f48', '#12101e'];
const LAJES = ['#5a6688', '#525d7e', '#626f94'];
export const QUADROS_DA_LAJE = { brasa: 0, fria: 1, racha: 2, acende: 3, afunda: 4 };

/** A textura de uma laje deste raio, pintada na primeira vez que alguém a pede. */
export function folhaDaLaje(cena, raio) {
  const r = Math.max(12, Math.min(LAJE.maximo, Math.round(raio)));
  const pronta = (FOLHAS_DE_LAJE[r] ??= { chave: `laje_fria_${r}`, quadros: QUADROS_DA_LAJE });
  if (cena.textures.exists(pronta.chave)) return pronta;
  const placa = placas(Math.max(12, Math.min(26, r * 0.62)), 32, 90 + r);
  const lado = r * 2 + 14;
  folha(cena, pronta.chave, 5, lado, lado, (q, dx, dy) => {
    const a = Math.atan2(dy, dx);
    const d = Math.hypot(dx, dy) - r - Math.sin(a * 5 + r) * 1.3 - Math.sin(a * 9 + 2) * 0.9; // a beira quebrada, sempre a menos de 2 px do círculo que vale
    if (d > 4.5) return null;
    if (d > 0) return q === 4 ? (d < 2 ? '#c8431a' : null) : d < 1.4 ? LAJE_ESCURA : d < 3 ? (q === 0 ? '#fff0a0' : '#7c2620') : '#a8321a80'; // a lava encosta e escurece
    const { beira, q: sorte, cx, cy } = placa(dx + 400, dy + 400);
    const junta = beira < (q === 2 ? 1.6 : q === 3 ? 2.6 : q === 4 ? 5 : 1);
    if (q === 0) return d > -3 ? '#ffb02e' : junta ? '#fff0a0' : beira < 4 ? '#f0601c' : sorte > 0.5 ? '#8a4a46' : '#74404a'; // acabou de cair
    if (q === 4) return junta || d > -4 ? '#f0601c' : beira < 7 ? '#a8321a' : '#4a2634';
    const azul = q === 3 ? '#fff6c8' : LAJE_BEIRA; // no fim, a beira pisca do azul para a brasa
    if (d > -2.4) return azul;
    if (d > -3.6) return q === 3 ? '#f0601c' : LAJE_JUNTA;
    if (junta) return q === 1 ? LAJE_JUNTA : q === 2 ? '#c8431a' : '#ffb02e';
    if (q > 1 && beira < 4.5) return q === 3 ? '#a8321a' : '#5c3a4a';
    if (beira < 2.4 && cx + cy < 0) return LAJE_CLARA;
    return beira < 2.4 ? LAJE_FUNDO : LAJES[Math.floor(sorte * 3)];
  });
  return pronta;
}
const FOLHAS_DE_LAJE = {};

/** Uma cor com transparência por cima de outra cheia. */
function misturar(a, b) {
  const q = (b >>> 24) / 255; let c = 255 << 24;
  for (const s of [0, 8, 16]) c |= Math.round(((a >>> s) & 255) * (1 - q) + ((b >>> s) & 255) * q) << s;
  return c >>> 0;
}
