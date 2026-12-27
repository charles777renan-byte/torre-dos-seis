// Oficina de som: fabrica cada efeito amostra por amostra, em JavaScript puro.
// Roda numa tarefa separada do jogo (operario.js) e também no Node, para ser medida nos testes.

export const TAXA = 44100;
const CALADO = 6.9; // e^-6,9 = -60 dB: o som sumiu
const VOLTA = Math.PI * 2;

/** Sorteio com semente: a mesma receita e semente dão sempre o mesmo som. */
export function sorteador(semente) {
  let s = semente >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Volumes dos dois lados para uma posição de -1 (esquerda) a 1 (direita). */
const lados = (p) => { const a = (Math.max(-1, Math.min(1, p)) + 1) * Math.PI / 4; return [Math.cos(a) * Math.SQRT2, Math.sin(a) * Math.SQRT2]; };

/** Filtro que aceita mudar de frequência no meio do som. */
class Filtro {
  constructor(tipo, r) { this.tipo = tipo; this.k = 1 / r; this.s1 = 0; this.s2 = 0; }

  afinar(f) {
    const g = Math.tan(Math.PI * Math.min(0.45, f / TAXA));
    this.a1 = 1 / (1 + g * (g + this.k));
    this.a2 = g * this.a1;
    this.a3 = g * this.a2;
  }

  passar(x) {
    const v3 = x - this.s2;
    const v1 = this.a1 * this.s1 + this.a2 * v3;
    const v2 = this.s2 + this.a2 * this.s1 + this.a3 * v3;
    this.s1 = 2 * v1 - this.s1;
    this.s2 = 2 * v2 - this.s2;
    return this.tipo === 'grave' ? v2 : this.tipo === 'faixa' ? this.k * v1 : x - this.k * v1 - v2;
  }
}

export class Oficina {
  constructor(duracao, sorte) {
    this.d = duracao;
    this.n = Math.ceil(duracao * TAXA);
    this.e = new Float32Array(this.n);
    this.r = new Float32Array(this.n);
    this.sorte = sorte;
  }

  entre(a, b) { return a + (b - a) * this.sorte(); }

  /** Um valor perto de v: nenhum golpe real soa igual ao anterior. */
  perto(v, parte = 0.05) { return v * this.entre(1 - parte, 1 + parte); }

  /**
   * Tom com altura que desliza de f para f2 em g segundos.
   * onda: sen, tri, serra ou quad. a: ataque, s: sustento, p: lado. uni: vozes, afastadas "abre" centésimos.
   * fm: { r: razão, i: força, d: duração } deixa o som metálico ou elétrico. vib: [Hz, parte].
   */
  tom({ f, f2 = f, g, d, v = 0.5, q = 0, a = 0.002, s = 0, onda = 'sen', p = 0, uni = 1, abre = 14, fm = null, vib = null }) {
    const ini = Math.floor(q * TAXA);
    const n = Math.min(this.n - ini, Math.floor((a + s + d) * TAXA));
    const na = Math.max(1, a * TAXA);
    const ns = na + s * TAXA;
    const cai = Math.exp(-CALADO / (d * TAXA));
    const kg = Math.exp(-5 / ((g ?? d) * TAXA));
    const kfm = fm ? Math.exp(-CALADO / ((fm.d ?? d) * TAXA)) : 0;
    for (let u = 0; u < uni; u++) {
      const lugar = uni > 1 ? (u / (uni - 1)) * 2 - 1 : 0;
      const passo = 2 ** ((lugar * abre) / 1200) / TAXA;
      const [ge, gd] = lados(p + lugar * 0.7);
      const vol = v / Math.sqrt(uni);
      let fase = uni > 1 ? this.sorte() : 0;
      let fase2 = 0;
      let desvio = f - f2;
      let env = 1;
      let forca = fm ? fm.i : 0;
      for (let i = 0; i < n; i++) {
        let hz = f2 + desvio;
        desvio *= kg;
        if (vib) hz *= 1 + vib[1] * Math.sin((VOLTA * vib[0] * i) / TAXA);
        const dt = hz * passo;
        fase += dt;
        if (fase >= 1) fase -= 1;
        let x;
        if (onda === 'sen') {
          if (fm) { fase2 += dt * fm.r; x = Math.sin(VOLTA * fase + forca * Math.sin(VOLTA * fase2)); forca *= kfm; } else x = Math.sin(VOLTA * fase);
        } else if (onda === 'tri') x = 1 - 4 * Math.abs(fase - 0.5);
        else if (onda === 'serra') x = 2 * fase - 1 - quina(fase, dt);
        else x = (fase < 0.5 ? 1 : -1) + quina(fase, dt) - quina((fase + 0.5) % 1, dt);
        let amp;
        if (i < na) amp = i / na; else { if (i > ns) env *= cai; amp = env; }
        x *= amp * vol;
        this.e[ini + i] += x * ge;
        this.r[ini + i] += x * gd;
      }
    }
  }

  /**
   * Ruído filtrado: grave, faixa ou agudo. cor "rosa" é mais encorpado. largo: quanto cada lado difere.
   * arco: o som cresce até o meio e volta, como um golpe no ar. treme: [Hz, força], rajadas sorteadas.
   * raro: em vez de ruído cheio, tantos estalos por segundo.
   */
  ruido({ tipo = 'faixa', f, f2 = f, g, r = 0.8, d, v = 0.5, q = 0, a = 0.002, s = 0, p = 0, cor = 'branco', largo = 0.6, arco = false, treme = null, raro = 0 }) {
    const ini = Math.floor(q * TAXA);
    const n = Math.min(this.n - ini, Math.floor((a + s + d) * TAXA));
    const na = Math.max(1, a * TAXA);
    const ns = na + s * TAXA;
    const cai = Math.exp(-CALADO / (d * TAXA));
    const [ge, gd] = lados(p);
    const { sorte } = this;
    const fe = new Filtro(tipo, r);
    const fd = new Filtro(tipo, r);
    const rosa = [[0, 0, 0], [0, 0, 0]];
    const fonte = (lado) => {
      if (raro) return sorte() < raro / TAXA ? (sorte() * 2 - 1) * 9 : 0;
      const w = sorte() * 2 - 1;
      if (cor !== 'rosa') return w;
      const b = rosa[lado];
      b[0] = 0.99765 * b[0] + w * 0.099046; b[1] = 0.963 * b[1] + w * 0.2965164; b[2] = 0.57 * b[2] + w * 1.0526913;
      return (b[0] + b[1] + b[2] + w * 0.1848) * 0.3;
    };
    const razao = f2 / f;
    let env = 1;
    let de = 1;
    let ate = 1;
    let t = 0;
    let passo = 0;
    for (let i = 0; i < n; i++) {
      const parte = i / n;
      const morro = arco ? Math.sin(Math.PI * parte) : 0;
      if (i % 16 === 0) {
        const quanto = arco ? morro : g ? Math.min(1, i / (g * TAXA)) : parte;
        const fc = f * razao ** quanto;
        fe.afinar(fc); fd.afinar(fc);
      }
      let amp;
      if (arco) amp = morro * morro;
      else if (i < na) amp = (i / na) ** 1.5;
      else { if (i > ns) env *= cai; amp = env; }
      if (treme) {
        if ((t += passo) >= 1 || !passo) { t = 0; de = ate; ate = 1 - treme[1] * sorte(); passo = (treme[0] * (0.6 + sorte() * 0.8)) / TAXA; }
        amp *= de + (ate - de) * t;
      }
      const m = fonte(0);
      const x = fe.passar(m);
      const y = largo ? fd.passar(m * (1 - largo) + fonte(1) * largo) : x;
      this.e[ini + i] += x * amp * v * ge;
      this.r[ini + i] += y * amp * v * gd;
    }
  }

  /** Corpo que ressoa: cada modo é [razão, volume, duração]. É o que separa vidro, metal, pedra e madeira. */
  modos({ f, lista, d, v = 0.5, q = 0, p = 0, solto = 0.012, abre = 0.35 }) {
    const ini = Math.floor(q * TAXA);
    for (const [razao, amp, dura] of lista) {
      const hz = this.perto(f * razao, solto);
      if (hz > TAXA * 0.42) continue;
      const n = Math.min(this.n - ini, Math.floor(d * dura * TAXA));
      const cai = Math.exp(-CALADO / (d * dura * TAXA));
      const w = (VOLTA * hz) / TAXA;
      const c = 2 * Math.cos(w) * cai;
      const c2 = cai * cai;
      const vol = v * this.perto(amp, 0.2);
      const [ge, gd] = lados(p + this.entre(-abre, abre));
      let y1 = 0;
      let y2 = -Math.sin(w) * vol / cai;
      for (let i = 0; i < n; i++) {
        const y = c * y1 - c2 * y2;
        y2 = y1;
        y1 = y;
        this.e[ini + i] += y * ge;
        this.r[ini + i] += y * gd;
      }
    }
  }

  /** Espalha "quantos" pedacinhos em d segundos. curva > 1 junta mais no começo. fazer(q, k, lado) toca cada um. */
  graos(quantos, d, fazer, { q = 0, curva = 1.6 } = {}) {
    for (let k = 0; k < quantos; k++) {
      const t = q + this.sorte() ** curva * d;
      fazer(t, k / quantos, this.entre(-0.8, 0.8));
    }
  }

  /** Faz uma parte numa mesa separada, trata e junta. passa: [tipo, Hz, r]. forca: saturação. varre: [ms, ms] de redemoinho. */
  parte(fazer, { q = 0, d = this.d - q, v = 1, passa = [], forca = 0, varre = null }) {
    const o = new Oficina(Math.min(d, this.d - q), this.sorte);
    fazer(o);
    if (forca) o.saturar(forca);
    for (const [tipo, f, r = 0.8] of passa) o.filtrar(tipo, f, r);
    if (varre) o.varrer(...varre);
    const ini = Math.floor(q * TAXA);
    const n = Math.min(o.n, this.n - ini);
    for (let i = 0; i < n; i++) { this.e[ini + i] += o.e[i] * v; this.r[ini + i] += o.r[i] * v; }
  }

  /** Engrossa e segura os picos, como fita esticada. */
  saturar(k) {
    const m = 1 / Math.tanh(k);
    for (const c of [this.e, this.r]) for (let i = 0; i < c.length; i++) c[i] = Math.tanh(c[i] * k) * m;
  }

  filtrar(tipo, f, r = 0.8) {
    for (const c of [this.e, this.r]) {
      const x = new Filtro(tipo, r);
      x.afinar(f);
      for (let i = 0; i < c.length; i++) c[i] = x.passar(c[i]);
    }
  }

  /** Soma o som a uma cópia com atraso que muda: dá a sensação de energia girando. */
  varrer(ms1, ms2, mistura = 0.7) {
    [this.e, this.r].forEach((c, lado) => {
      const seco = c.slice();
      for (let i = 0; i < c.length; i++) {
        const t = i / c.length;
        const atraso = ((ms1 + (ms2 - ms1) * (lado ? t * t : t)) / 1000) * TAXA;
        const j = i - atraso;
        if (j < 1) continue;
        const k = Math.floor(j);
        c[i] += (seco[k] + (seco[k + 1] - seco[k]) * (j - k)) * mistura;
      }
    });
  }
}

/** Arredonda a quina das ondas serra e quadrada; sem isso elas chiam nos agudos. */
function quina(t, dt) {
  if (t < dt) { const x = t / dt; return x + x - x * x - 1; }
  if (t > 1 - dt) { const x = (t - 1) / dt; return x * x + x + x + 1; }
  return 0;
}

/** Volume percebido: o trecho de 60 ms mais forte, dando menos peso aos graves, como o ouvido. */
export function sonoridade(canais) {
  const janela = Math.floor(0.06 * TAXA);
  const passo = Math.floor(janela / 4);
  const n = canais[0].length;
  const blocos = new Float64Array(Math.ceil(n / passo) + 4);
  for (const c of canais) {
    let baixo = 0;
    for (let i = 0; i < n; i++) {
      baixo += (c[i] - baixo) * 0.02; // corta perto de 140 Hz
      const x = c[i] - baixo * 0.75;
      blocos[Math.floor(i / passo)] += x * x;
    }
  }
  let maior = 0;
  for (let b = 0; b < blocos.length - 3; b++) maior = Math.max(maior, blocos[b] + blocos[b + 1] + blocos[b + 2] + blocos[b + 3]);
  return Math.sqrt(maior / (janela * canais.length));
}

export const ALVO = 0.165; // volume percebido de um som com v = 1

/** Fabrica uma variação de uma receita. Devolve um ou dois canais, já no volume certo. */
export function fabricar(receita, semente) {
  const o = new Oficina(receita.volta ? receita.d + 1 : receita.d, sorteador(semente));
  receita.faz(o);
  let canais = [o.e, o.r];
  if (receita.volta) canais = canais.map((c) => emendar(c, receita.d));
  // Um lado igual ao outro ocupa metade da memória.
  let meio = 0;
  let lado = 0;
  for (let i = 0; i < canais[0].length; i += 3) { meio += (canais[0][i] + canais[1][i]) ** 2; lado += (canais[0][i] - canais[1][i]) ** 2; }
  if (receita.mono || lado < meio * 0.01) canais = [canais[0].map((x, i) => (x + canais[1][i]) / 2)];
  const ganho = (ALVO * receita.v) / (sonoridade(canais) || 1);
  let fim = 0;
  for (const c of canais) {
    for (let i = 0; i < c.length; i++) {
      const x = c[i] * ganho;
      const m = Math.abs(x);
      c[i] = m <= 0.7 ? x : Math.sign(x) * (0.7 + 0.28 * Math.tanh((m - 0.7) / 0.28)); // teto suave
      if (m > 0.0004) fim = Math.max(fim, i);
    }
  }
  if (receita.volta) return canais;
  const n = Math.min(canais[0].length, fim + 1);
  const some = Math.min(n, Math.floor(0.012 * TAXA));
  return canais.map((c) => {
    const curto = c.slice(0, n);
    for (let i = 0; i < some; i++) curto[n - 1 - i] *= i / some;
    return curto;
  });
}

/** Mistura o segundo que sobra no fim com o começo, para o som girar sem emenda. */
function emendar(c, d) {
  const n = Math.floor(d * TAXA);
  const sobra = c.length - n;
  const s = c.slice(0, n);
  for (let i = 0; i < sobra && i < n; i++) { const t = i / sobra; s[i] = c[i] * Math.sqrt(t) + c[n + i] * Math.sqrt(1 - t); }
  return s;
}

/** Eco de um lugar: primeiros reflexos nas paredes e uma cauda que perde os agudos. */
export function fabricarEco({ cauda, brilho, paredes }) {
  const sorte = sorteador(77);
  const n = Math.floor(cauda * TAXA);
  return [0, 1].map((lado) => {
    const c = new Float32Array(n);
    let baixo = 0;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      baixo += ((sorte() * 2 - 1) - baixo) * (brilho * (1 - t) ** 2 + 0.03);
      c[i] = baixo * Math.exp(-CALADO * t) * Math.min(1, i / (0.012 * TAXA)) * 0.5;
    }
    for (const [ms, v] of paredes) c[Math.min(n - 1, Math.floor((ms * (lado ? 1.13 : 1) / 1000) * TAXA))] += v * (lado ? -1 : 1);
    let soma = 0;
    for (const x of c) soma += x * x;
    const ganho = 1 / Math.sqrt(soma);
    return c.map((x) => x * ganho);
  });
}
