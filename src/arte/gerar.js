// Transforma os desenhos em texturas do Phaser. Roda uma vez, na abertura.
import { PALETA } from './paleta.js';
import { montarPrincipais } from './desenhos.js';
import { arrumar as arrumarFolha, pintarPontos, prateleiras } from './folhas.js';
import { montarGlifos, mapaDaLetra, ALTURA } from './fonte.js';
import { gerarEfeitosDePoder } from './efeitosDePoder.js';
import { gerarEfeitosDeFusao } from './efeitosDeFusao.js';
import { gerarEfeitosDeTerraEAgua } from './efeitosDeTerraEAgua.js';
import { gerarEfeitosDeSangueETempo } from './efeitosDeSangueETempo.js';
import { gerarEfeitosDeGolpe } from './efeitosDeGolpe.js';
import { gerarEfeitosDePecas } from './efeitosDePecas.js';
import { gerarEfeitosDeTecnica } from './efeitosDeTecnica.js';
import { gerarEfeitosDeCaminhos } from './efeitosDeCaminhos.js';
import { gerarEfeitosDeTracos } from './efeitosDeTracos.js';
import { gerarEfeitosDeImpacto } from './efeitosDeImpacto.js';
import { gerarEfeitosDeMagias } from './efeitosDeMagias.js';
import { gerarLuz } from './luz.js';
import { gerarBrilhos } from './brilhos.js';
import { gerarPaisagem } from './paisagem.js';
import { gerarBanca } from './banca.js';
import { gerarMedalhas } from './medalhas.js';
import { semente } from './pisos.js';
import { gerarEfeitosDoMundo } from './efeitosDoMundo.js';
import { gerarEfeitosDeGelo } from './efeitosDeGelo.js';
import { gerarEfeitosDeSopro } from './efeitosDeSopro.js';
import { chamarOperario, ligar } from './sobDemanda.js';

/** Tamanho da folha principal. Os chefes e os bichos das Geleiras têm folhas à parte: ver folhas.js. */
export const ATLAS = [2048, 1024];

/** Reserva o lugar de cada desenho. Ver folhas.js. */
export const arrumar = (desenhos, largura = ATLAS[0]) => arrumarFolha(desenhos, largura);

/** Cria a textura "chave" com os desenhos já arrumados. paletaDe(nome) dá as cores de cada um. */
export function pintarFolha(cena, chave, [L, A], lugares, paletaDe) {
  const tex = cena.textures.createCanvas(chave, L, A);
  const ctx = tex.getContext();
  const imagem = ctx.createImageData(L, A);
  pintarPontos(imagem.data, L, lugares, paletaDe);
  // O quadro guarda o tamanho original, então o centro do desenho não muda com o recorte.
  for (const { nome, m, r, p } of lugares) tex.add(nome, 0, p.x, p.y, r.l, r.a).setTrim(m[0].length, m.length, r.x, r.y, r.l, r.a);
  ctx.putImageData(imagem, 0, 0);
  tex.refresh();
}

/** A fonte do jogo num tamanho: 1, 2 ou 4. Os maiores são alisados, não esticados. */
function gerarFonte(cena, contorno, escala) {
  const chave = `${contorno ? 'fonteContorno' : 'fonte'}${escala > 1 ? escala : ''}`;
  const L = 512;
  const A = { 1: 128, 2: 256, 4: 512 }[escala];
  const borda = contorno ? Math.max(1, escala / 2) : 0;
  const tex = cena.textures.createCanvas(chave, L, A);
  const ctx = tex.getContext();
  const lugar = prateleiras(L);
  const chars = {};
  for (const [letra, g] of Object.entries(montarGlifos())) {
    const m = mapaDaLetra(g, escala);
    const l = m.l + borda * 2;
    const a = m.a + borda * 2;
    const { x, y } = lugar(l, a);
    if (y + a > A) throw new Error(`a fonte ${chave} não coube`);
    const pintar = (cor, dx, lado) => { ctx.fillStyle = cor; m.p.forEach((v, i) => v && ctx.fillRect(x + (i % m.l) + dx, y + Math.floor(i / m.l) + dx, lado, lado)); };
    if (contorno) pintar('#12142a', 0, 1 + borda * 2);
    pintar('#ffffff', borda, 1);
    chars[letra.charCodeAt(0)] = {
      x, y, width: l, height: a, centerX: Math.floor(l / 2), centerY: Math.floor(a / 2),
      xOffset: 0, yOffset: 0, xAdvance: (g.largura + 1) * escala, data: {}, kerning: {},
      u0: x / L, v0: 1 - y / A, u1: (x + l) / L, v1: 1 - (y + a) / A,
    };
  }
  tex.refresh();
  cena.cache.bitmapFont.add(chave, {
    data: { retroFont: true, font: chave, size: ALTURA * escala, lineHeight: ALTURA * escala, chars },
    frame: null,
    texture: chave,
  });
}

/** Explosão em 7 quadros: tons chapados e bordas que se rompem, sem esmaecer. */
function gerarExplosao(cena) {
  const N = 7;
  const T = 72;
  const R = 32;
  const tex = cena.textures.createCanvas('explosao', T * N, T);
  const ctx = tex.getContext();
  const r = semente(11);
  const ondas = Array.from({ length: 5 }, (_, i) => ({ k: 3 + i * 2, f: r() * 6.28, a: 0.13 / (1 + i * 0.5) }));
  const ruido = (x, y, s) => {
    const q = Math.sin(x * 0.55 + s) + Math.sin(y * 0.61 - s * 1.3) + Math.sin((x + y) * 0.37 + s * 2.1);
    return q / 3;
  };
  for (let q = 0; q < N; q++) {
    const t = q / (N - 1);
    const raio = R * (0.45 + 0.6 * Math.sqrt(t));
    const furo = t < 0.35 ? 0 : (t - 0.35) * 1.45;
    for (let y = 0; y < T; y++) {
      for (let x = 0; x < T; x++) {
        const dx = x - T / 2 + 0.5;
        const dy = y - T / 2 + 0.5;
        const ang = Math.atan2(dy, dx);
        const borda = 1 + ondas.reduce((s, o) => s + Math.sin(ang * o.k + o.f + q * 0.7) * o.a, 0);
        const d = Math.hypot(dx, dy) / (raio * borda);
        const buraco = ruido(dx, dy, q * 0.8);
        if (d > 1 || d < furo + buraco * 0.25 * t || (t > 0.5 && buraco > 1.35 - t)) continue;
        const calor = 1 - d - t * 0.45 + buraco * 0.12;
        ctx.fillStyle = calor > 0.45 ? PALETA.G : calor > 0.18 ? PALETA.F : calor > -0.12 ? PALETA.f : calor > -0.32 ? PALETA.g : '#5a1c38';
        ctx.fillRect(q * T + x, y, 1, 1);
      }
    }
    tex.add(q, 0, q * T, 0, T, T);
  }
  tex.refresh();
}

/** Onda do Pulso Arcano: anel duplo em 8 quadros. */
function gerarOnda(cena) {
  const N = 8;
  const T = 232;
  const tex = cena.textures.createCanvas('onda', T * 4, T * 2);
  const ctx = tex.getContext();
  for (let q = 0; q < N; q++) {
    const raio = 110 * ((q + 1) / N);
    const ox = (q % 4) * T;
    const oy = Math.floor(q / 4) * T;
    const esp = 9 - q * 0.8;
    for (let y = 0; y < T; y++) {
      for (let x = 0; x < T; x++) {
        const dx = x - T / 2 + 0.5;
        const dy = y - T / 2 + 0.5;
        const d = raio - Math.hypot(dx, dy);
        const corte = q > 4 && Math.sin(Math.atan2(dy, dx) * 9 + q) > 1.9 - q * 0.17;
        let cor = null;
        if (d >= 0 && d < 2) cor = '#ffffff';
        else if (d >= 2 && d < esp * 0.55) cor = PALETA.Y;
        else if (d >= esp * 0.55 && d < esp) cor = PALETA.y;
        else if (d >= esp + 7 && d < esp + 9) cor = PALETA.z;
        if (cor && !corte) { ctx.fillStyle = cor; ctx.fillRect(ox + x, oy + y, 1, 1); }
      }
    }
    tex.add(q, 0, ox, oy, T, T);
  }
  tex.refresh();
}

/** "primeiras": as famílias que esta pessoa vai usar logo, se continuar de onde parou. */
export function gerarTexturas(cena, primeiras = []) {
  chamarOperario(primeiras);
  pintarFolha(cena, 'arte', ATLAS, arrumar(montarPrincipais()), () => PALETA);
  ligar(cena);
  for (const escala of [1, 2, 4]) for (const contorno of [false, true]) gerarFonte(cena, contorno, escala);
  gerarExplosao(cena);
  gerarOnda(cena);
  gerarBrilhos(cena);
  gerarEfeitosDePoder(cena);
  gerarEfeitosDeFusao(cena);
  gerarEfeitosDeTerraEAgua(cena);
  gerarEfeitosDeSangueETempo(cena);
  gerarEfeitosDeGolpe(cena);
  gerarEfeitosDeTecnica(cena);
  gerarEfeitosDeCaminhos(cena);
  gerarEfeitosDeTracos(cena);
  gerarEfeitosDeImpacto(cena);
  gerarEfeitosDeMagias(cena);
  gerarLuz(cena);
  gerarEfeitosDePecas(cena);
  gerarPaisagem(cena);
  gerarBanca(cena);
  gerarMedalhas(cena);
  gerarEfeitosDoMundo(cena, semente(31));
  gerarEfeitosDeGelo(cena);
  gerarEfeitosDeSopro(cena);
}
