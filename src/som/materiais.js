// Materiais e gestos: as peças com que as receitas de src/dados/sons.js são montadas.
// Cada função recebe a oficina "o" e escreve nela a partir do instante q.

/** Como cada corpo ressoa: [razão, volume, duração]. */
export const CORPOS = {
  vidro: [[1, 1, 1], [2.32, 0.65, 0.7], [4.25, 0.45, 0.5], [6.63, 0.28, 0.35], [9.38, 0.16, 0.25]],
  metal: [[1, 0.8, 1], [1.58, 0.7, 0.95], [2.41, 0.65, 0.8], [3.2, 0.5, 0.65], [4.6, 0.4, 0.5], [5.93, 0.3, 0.4], [7.7, 0.2, 0.3]],
  pedra: [[1, 1, 1], [1.73, 0.7, 0.6], [2.91, 0.5, 0.42], [4.4, 0.32, 0.28], [6.1, 0.18, 0.2]],
  madeira: [[1, 1, 1], [2.57, 0.5, 0.5], [4.95, 0.28, 0.3]],
  osso: [[1, 1, 1], [2.2, 0.8, 0.6], [3.7, 0.5, 0.4], [5.8, 0.35, 0.3]],
  cristal: [[1, 1, 1], [2, 0.38, 0.8], [3, 0.2, 0.55], [4.02, 0.12, 0.4], [5.05, 0.06, 0.3]],
  gongo: [[1, 1, 1], [1.41, 0.7, 0.9], [1.93, 0.6, 0.85], [2.46, 0.5, 0.7], [3.07, 0.42, 0.6], [3.9, 0.35, 0.45], [5.2, 0.25, 0.3]],
};

/** Peso: a pancada grave que se sente, com um estalo curto por cima. */
export function baque(o, { f = 62, d = 0.32, v = 0.9, q = 0, duro = 0.5, sobe = 3.4 } = {}) {
  o.tom({ f: o.perto(f * sobe), f2: o.perto(f), g: 0.09, d, v, q, a: 0.001 });
  o.ruido({ tipo: 'grave', f: 3200, f2: 300, d: 0.035, v: v * duro, q, a: 0.0005, largo: 0.2 });
}

/** Algo que se parte em pedaços que tilintam. */
export function estilhaco(o, { f = 2400, n = 16, d = 0.3, v = 0.3, q = 0, corpo = 'vidro', dura = 0.2 } = {}) {
  o.ruido({ tipo: 'agudo', f: 3400, f2: 6800, d: 0.07, v: v * 1.1, q });
  o.graos(n, d, (t, k, p) => o.modos({ f: f * o.entre(0.7, 2.3), lista: CORPOS[corpo].slice(0, 4), d: dura * o.entre(0.5, 1.3), v: v * (1 - k * 0.6) * o.entre(0.3, 0.8), q: t, p, abre: 0.1 }), { q });
}

/** Pedras batendo e rolando. */
export function pedras(o, { f = 260, n = 12, d = 0.4, v = 0.4, q = 0 } = {}) {
  o.graos(n, d, (t, k, p) => {
    const alto = o.entre(0.7, 2.6);
    o.modos({ f: f * alto, lista: CORPOS.pedra, d: 0.09 / Math.sqrt(alto), v: v * (1 - k * 0.5) * o.entre(0.4, 1), q: t, p });
    o.ruido({ f: 900 * alto, d: 0.03, v: v * 0.7, q: t, p, largo: 0, r: 1.2 });
  }, { q });
}

/** Labareda: sopro encorpado que treme, com estalos de brasa. */
export function labareda(o, { d = 0.4, v = 0.6, q = 0, a = 0.02, f = 420, estalos = 60 } = {}) {
  o.ruido({ tipo: 'grave', f: f * 2.6, f2: f * 0.7, d, v, q, a, cor: 'rosa', treme: [28, 0.7] });
  o.ruido({ f: f * 3.5, f2: f * 1.6, d: d * 0.8, v: v * 0.45, q, a, r: 0.7, treme: [40, 0.8] });
  if (estalos) o.ruido({ f: 2600, d, v: v * 0.8, q, raro: estalos, r: 1.6, largo: 1 });
}

/** Descarga elétrica: estalo seco, zumbido que despenca e faíscas picotadas. */
export function descarga(o, { d = 0.22, v = 0.5, q = 0, f = 2600, faiscas = 9 } = {}) {
  o.ruido({ tipo: 'agudo', f: 2600, d: 0.018, v: v * 1.5, q, a: 0.0005 });
  o.parte((x) => {
    x.tom({ f, f2: 140, g: d * 0.7, d, v: 0.5, onda: 'serra', uni: 2, abre: 40, vib: [90, 0.12] });
    x.ruido({ f: 3800, f2: 1500, d, v: 0.7, treme: [120, 1], r: 0.9 });
  }, { q, d: d + 0.02, v, forca: 2.2, passa: [['agudo', 260]] });
  o.graos(faiscas, d * 1.3, (t, k, p) => o.ruido({ f: o.entre(3000, 8000), d: 0.012, v: v * 0.9, q: t, p, r: 2, largo: 0 }), { q, curva: 1.2 });
}

/** Bolhas subindo: cada uma é um tom curto que afina. */
export function bolhas(o, { n = 10, d = 0.35, f = 420, v = 0.25, q = 0 } = {}) {
  o.graos(n, d, (t, k, p) => { const b = f * o.entre(0.6, 2.4); o.tom({ f: b, f2: b * o.entre(1.5, 2.3), g: 0.09, d: o.entre(0.03, 0.08), v: v * o.entre(0.4, 1), q: t, p, a: 0.004 }); }, { q, curva: 1.1 });
}

/** Massa de água em movimento. */
export function onda(o, { d = 0.5, v = 0.5, q = 0, f = 380, f2 = 1500, arco = true } = {}) {
  o.ruido({ f, f2, d, v, q, a: 0.03, cor: 'rosa', arco, r: 0.7, treme: [22, 0.5] });
  o.ruido({ tipo: 'agudo', f: 2800, f2: 4600, d: d * 0.9, v: v * 0.22, q: q + d * 0.15, a: 0.05, arco, treme: [50, 0.8], largo: 1 });
}

/** Lâmina ou cajado cortando o ar. */
export function corteNoAr(o, { f = 600, f2 = 2600, d = 0.18, v = 0.5, q = 0, r = 1.6 } = {}) {
  o.ruido({ f: o.perto(f), f2: o.perto(f2, 0.12), d, v, q, arco: true, r, largo: 0.4 });
  o.ruido({ tipo: 'agudo', f: 5200, d: d * 0.8, v: v * 0.16, q, arco: true });
}

/** Rajada de vento com assobio. */
export function rajada(o, { d = 0.5, v = 0.5, q = 0, f = 350, f2 = 1300 } = {}) {
  o.ruido({ f, f2, d, v, q, arco: true, cor: 'rosa', r: 0.9, treme: [14, 0.5], largo: 0.9 });
  o.ruido({ f: f * 2.4, f2: f2 * 1.7, d: d * 0.9, v: v * 0.5, q: q + d * 0.06, arco: true, r: 9, largo: 0.3 });
}

/** Nota mágica: cristal que canta, com um véu de ar. É ela que casa os poderes com a música. */
export function nota(o, f, { d = 0.6, v = 0.25, q = 0, a = 0.008, p = 0, veu = 0.15 } = {}) {
  o.modos({ f, lista: CORPOS.cristal, d, v, q, p, solto: 0.0015, abre: 0.25 });
  o.tom({ f, d: d * 0.9, v: v * 0.45, q, a, uni: 2, abre: 7, onda: 'tri', p });
  if (veu) o.ruido({ f: f * 4, d: d * 0.35, v: v * veu * 4, q, a: a + 0.01, r: 5, p });
}

/** Coro: vozes largas e lentas, para o que é sagrado ou grande. */
export function coro(o, notas, { d = 1, v = 0.3, q = 0, a = 0.12, s = 0.1, brilho = 1 } = {}) {
  o.parte((x) => { for (const f of notas) x.tom({ f, d, a, s, v: 0.3, onda: 'serra', uni: 5, abre: 16, vib: [5.2, 0.004] }); },
    { q, v: v * 1.4, passa: [['grave', 2600 * brilho, 0.7], ['agudo', 140]] });
  o.parte((x) => { for (const f of notas) x.tom({ f, d, a, s, v: 0.3, onda: 'serra', uni: 3, abre: 10 }); }, { q, v: v * 1.6, passa: [['faixa', 820 * brilho, 4]] });
}

/** Garganta de monstro: zumbido rouco que passa por duas cavidades. */
export function rosnado(o, { f = 70, f2 = 52, d = 0.8, v = 0.7, q = 0, a = 0.06, s = 0.1, boca = 520, rouco = 0.5 } = {}) {
  const voz = (x) => {
    x.tom({ f, f2, d, a, s, v: 0.6, onda: 'serra', uni: 3, abre: 30, vib: [27, 0.09] });
    x.tom({ f: f * 0.5, f2: f2 * 0.5, d, a, s, v: 0.5, onda: 'quad' });
    x.ruido({ f: boca * 1.6, f2: boca, d, a, s, v: rouco, cor: 'rosa', treme: [32, 1] });
  };
  o.parte(voz, { q, v: v * 0.9, forca: 2.5, passa: [['grave', boca * 1.7]] });
  o.parte(voz, { q, v: v * 0.8, forca: 2, passa: [['faixa', boca, 3]] });
}

/** Trompa de guerra: metal soprado que abre aos poucos. */
export function trompa(o, f, { d = 0.8, s = 0.4, v = 0.4, q = 0 } = {}) {
  const sopro = (x) => { x.tom({ f: f * 0.985, f2: f, g: 0.12, d, a: 0.07, s, v: 0.5, onda: 'serra', uni: 3, abre: 9 }); x.tom({ f: f * 1.5, d, a: 0.12, s, v: 0.16, onda: 'serra', uni: 2, abre: 8 }); };
  o.parte(sopro, { q, v, forca: 1.6, passa: [['grave', f * 5.5, 1]] });
  o.ruido({ f: f * 4, d: 0.14, v: v * 0.3, q, a: 0.03, r: 1.5 });
}

/** Tambor grande de couro. */
export function tambor(o, { f = 62, v = 0.7, q = 0, d = 0.5 } = {}) {
  o.tom({ f: f * 1.9, f2: f, g: 0.12, d, v, q });
  o.modos({ f: f * 1.6, lista: [[1, 0.6, 0.6], [1.35, 0.4, 0.45], [1.98, 0.25, 0.3]], d, v: v * 0.6, q });
  o.ruido({ tipo: 'grave', f: 1500, f2: 260, d: 0.07, v: v * 0.6, q, cor: 'rosa' });
}

/** Sopro que cresce e corta de repente, para puxar um golpe grande. */
export function puxada(o, { d = 0.5, v = 0.4, q = 0, f = 300, f2 = 3600 } = {}) {
  o.ruido({ f, f2, d: 0.03, a: d, v, q, r: 1.2, largo: 0.9 });
  o.tom({ f: f * 0.5, f2: f * 1.6, g: d * 3, d: 0.03, a: d, v: v * 0.5, q, onda: 'tri', uni: 2 });
}
