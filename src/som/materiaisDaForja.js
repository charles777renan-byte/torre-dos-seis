// Materiais da Forja: terra, pavio, lava, brasa e bigorna. Nada aqui canta nem fica vibrando: o que bate, para.
import { CORPOS, baque } from './materiais.js';

/** Terra cavada: raspa úmida e grave, com torrões que se soltam. */
export function terra(o, { q = 0, d = 0.2, v = 0.5, f = 620, torroes = 5, a = 0.012 } = {}) {
  o.ruido({ tipo: 'grave', f: f * 1.7, f2: f * 0.7, d, a, v, q, cor: 'rosa', treme: [58, 0.9], largo: 0 });
  o.graos(torroes, d * 1.3, (t, k, p) => o.ruido({ f: f * o.entre(0.8, 2.2), d: 0.022, v: v * 0.7 * (1 - k * 0.5), q: t, p, r: 1.3, largo: 0 }), { q });
}

/** Pavio: chiado fino e picado, com faíscas que saltam. "sobe" afina o chiado até o fim. */
export function pavio(o, { q = 0, d = 0.5, s = 0, a = 0.02, v = 0.4, f = 3300, sobe = 1.3, faiscas = 60 } = {}) {
  o.ruido({ f, f2: f * sobe, d, s, a, v, q, r: 1.5, treme: [85, 0.85], largo: 0 });
  if (faiscas) o.ruido({ f: f * 0.75, f2: f * 0.75 * sobe, d, s, a, v: v * 1.3, q, raro: faiscas, r: 1.8, largo: 0 });
}

/** Lava grossa: bolhas largas e lentas que incham e estouram abafadas. */
export function lava(o, { q = 0, n = 6, d = 0.6, f = 92, v = 0.4, curva = 1 } = {}) {
  o.graos(n, d, (t, k, p) => {
    const b = f * o.entre(0.7, 2);
    const dura = o.entre(0.07, 0.15);
    const forca = v * o.entre(0.45, 1);
    o.tom({ f: b, f2: b * o.entre(1.6, 2.3), g: 0.13, d: dura, a: 0.02, v: forca, q: t, p });
    o.ruido({ tipo: 'grave', f: 1100, f2: 320, d: 0.045, a: 0.004, v: forca * 0.55, q: t + dura * 0.45, p, r: 1.6, largo: 0 });
  }, { q, curva });
}

/** Brasa: estalos secos e soltos. */
export const brasa = (o, { q = 0, d = 0.4, v = 0.5, vezes = 40, f = 2300 } = {}) => o.ruido({ f, d, v, q, raro: vezes, r: 1.5, largo: 0 });

/** Ferro grosso apoiado na pedra: pesa, estala e cala na hora. */
export function ferro(o, { q = 0, f = 300, v = 0.7, peso = 62, d = 0.05, p = 0 } = {}) {
  baque(o, { q, f: peso, d: 0.17, v, duro: 1.3 });
  o.modos({ f, lista: CORPOS.metal.slice(0, 5), d, v: v * 0.5, q, p });
  o.modos({ f: f * 0.72, lista: CORPOS.pedra, d: d * 1.5, v: v * 0.55, q, p });
}

/** Madeira oca: caixa grande e vazia que soa por dentro. */
export function oco(o, { q = 0, f = 150, v = 0.6, d = 0.1, p = 0 } = {}) {
  o.modos({ f, lista: CORPOS.madeira, d, v, q, p });
  o.modos({ f: f * 1.62, lista: CORPOS.madeira, d: d * 0.6, v: v * 0.45, q, p });
  o.ruido({ tipo: 'grave', f: 1500, f2: 420, d: 0.03, v: v * 0.6, q, p, largo: 0 });
}

// ---------- Oficina: tudo é seco. Bate, prende e cala ----------

/** Um dente de engrenagem que cai no lugar. */
export function dente(o, { q = 0, f = 820, v = 0.5, p = 0 } = {}) {
  o.modos({ f, lista: CORPOS.madeira, d: 0.03, v: v * 0.7, q, p });
  o.modos({ f: f * 1.6, lista: CORPOS.metal.slice(0, 3), d: 0.016, v: v * 0.35, q, p });
  o.ruido({ f: 2300, d: 0.006, a: 0.0005, v: v * 0.5, q, p, largo: 0 });
}

/** Vários dentes seguidos. curva < 1 aperta o passo até o fim; acima de 1, vai parando. "sobe" muda a altura até o último. */
export function catraca(o, { q = 0, n = 8, d = 0.6, f = 700, v = 0.4, curva = 0.7, sobe = 1.3, cresce = 1.5 } = {}) {
  for (let i = 0; i < n; i++) { const k = i / Math.max(1, n - 1); dente(o, { q: q + d * k ** curva, f: o.perto(f * sobe ** k, 0.03), v: v * cresce ** (k - 1) }); }
}

/** Vapor que escapa: sopro largo, sem assobio. */
export function vapor(o, { q = 0, d = 0.5, a = 0.02, s = 0, f = 2300, f2 = 1300, v = 0.5, largo = 0.5 } = {}) {
  o.ruido({ f, f2, d, a, s, v, q, r: 0.65, treme: [48, 0.4], largo });
  o.ruido({ tipo: 'grave', f: 620, f2: 260, d: d * 0.7, a, s, v: v * 0.6, q, cor: 'rosa', largo: 0 });
}

/** Contato elétrico que abre ou fecha: estalo e um ronco curtíssimo. */
export function rele(o, { q = 0, v = 0.5, p = 0, f = 100 } = {}) {
  o.modos({ f: 1150, lista: CORPOS.madeira, d: 0.022, v: v * 0.6, q, p });
  o.ruido({ f: 2600, d: 0.008, a: 0.0005, v, q, p, largo: 0 });
  o.tom({ f, f2: f * 0.8, d: 0.07, v: v * 0.35, q, p, onda: 'tri' });
}

/** Chapa grossa que amassa: pancada funda, ferro surdo e raspa. */
export function chapa(o, { q = 0, f = 210, peso = 58, d = 0.09, v = 0.7, p = 0 } = {}) {
  baque(o, { q, f: peso, d: 0.2, v, duro: 1.1 });
  o.modos({ f, lista: CORPOS.metal.slice(0, 5), d, v: v * 0.55, q, p });
  o.ruido({ f: 1300, f2: 480, d: d * 1.2, a: 0.002, v: v * 0.5, q, p, treme: [90, 0.7], largo: 0 });
}

// ---------- Vulcão: fundo e largo ----------

/** Cinza que se esfarela. */
export function esfarela(o, { q = 0, d = 0.3, v = 0.5, f = 800, n = 6 } = {}) {
  o.ruido({ f, f2: f * 0.45, d, a: 0.008, v, q, cor: 'rosa', treme: [76, 0.9], largo: 0.3 });
  o.graos(n, d, (t, k, p) => o.modos({ f: o.entre(420, 1300), lista: CORPOS.pedra, d: 0.026, v: v * 0.45 * (1 - k * 0.5), q: t, p }), { q });
}

/** Uma batida de asa enorme: o ar que ela empurra e o peso que vem atrás. */
export function asa(o, { q = 0, d = 0.6, v = 0.8, f = 170, f2 = 820, p = 0 } = {}) {
  o.ruido({ tipo: 'grave', q, f, f2, d, arco: true, v, p, cor: 'rosa', treme: [10, 0.35], largo: 0.8 });
  o.tom({ f: 78, f2: 40, d: d * 0.4, a: d * 0.25, v: v * 0.5, q: q + d * 0.15, p });
}

/** Garganta de ave gigante: rouca e rasgada, mais ar do que voz. */
export function grasno(o, { q = 0, f = 420, f2 = 250, d = 0.6, a = 0.04, s = 0.1, v = 0.6, boca = 1250 } = {}) {
  o.parte((x) => {
    x.tom({ f, f2, g: d, d, a, s, v: 0.5, onda: 'serra', uni: 2, abre: 45, vib: [38, 0.16] });
    x.ruido({ f: boca, f2: boca * 0.7, d, a, s, v: 0.9, treme: [46, 1], r: 1.1, largo: 0.3 });
  }, { q, d: a + s + d + 0.02, v, forca: 1.8, passa: [['faixa', boca, 1.1]] });
}
