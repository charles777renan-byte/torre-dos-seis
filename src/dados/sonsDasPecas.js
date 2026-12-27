// Receitas dos sons das peças de efeito grande. Mesmo formato de sons.js, que junta tudo.
// O que se repete na luta é curto e baixo; o que acontece uma vez a cada tantos segundos pode encher a sala.
import { baque, estilhaco, pedras, labareda, corteNoAr, rosnado, puxada, nota, rajada, CORPOS } from '../som/materiais.js';
import { terra, brasa, oco, esfarela } from '../som/materiaisDaForja.js';

const { vidro, madeira, osso } = CORPOS;

export const DAS_PECAS = {
  // ---------- Míticas ----------
  estrelaAcende: { d: 0.42, v: 0.2, n: 3, cada: 0.12, eco: 0.2, gira: 0.02, faz(o) { nota(o, 784, { d: 0.3, v: 0.4 }); o.modos({ f: 2300, lista: vidro, d: 0.09, v: 0.16 }); } },
  constelacao: { d: 1.1, v: 0.42, n: 2, cada: 0.3, eco: 0.35, abaixa: 0.15, gira: 0.01, faz(o) { puxada(o, { d: 0.45, v: 0.35, f: 400, f2: 3200 }); [523, 659, 784, 1046].forEach((f, i) => nota(o, f, { q: i * 0.1, d: 0.4, v: 0.2 })); baque(o, { q: 0.48, f: 58, d: 0.35, v: 0.8 }); o.ruido({ q: 0.48, f: 2600, f2: 500, d: 0.4, v: 0.45, largo: 1 }); } },
  estrelaCai: { d: 0.5, v: 0.26, n: 4, cada: 0.06, eco: 0.15, gira: 0.08, faz(o) { corteNoAr(o, { f: 3800, f2: 900, d: 0.1, v: 0.4 }); baque(o, { q: 0.07, f: 84, d: 0.16, v: 0.7 }); o.modos({ q: 0.07, f: o.perto(1500, 0.2), lista: vidro, d: 0.12, v: 0.18 }); } },
  ficaEnorme: { d: 1.3, v: 0.6, n: 2, cada: 0.5, eco: 0.3, forte: true, abaixa: 0.3, gira: 0.02, faz(o) { o.tom({ f: 60, f2: 150, g: 0.4, a: 0.25, d: 0.5, v: 0.8, onda: 'tri', uni: 2 }); rajada(o, { d: 0.6, v: 0.6, f: 240, f2: 900 }); baque(o, { q: 0.42, f: 44, d: 0.5, v: 1, duro: 1 }); } },
  passoEnorme: { d: 0.4, v: 0.34, n: 5, cada: 0.12, eco: 0.14, gira: 0.07, faz(o) { baque(o, { f: 50, d: 0.22, v: 1, duro: 0.9, sobe: 4 }); terra(o, { q: 0.02, d: 0.14, v: 0.5, f: 460 }); } },
  caiEnorme: { d: 1.4, v: 0.7, n: 2, cada: 0.4, eco: 0.35, forte: true, abaixa: 0.35, gira: 0.02, faz(o) { corteNoAr(o, { f: 900, f2: 200, d: 0.12, v: 0.5 }); baque(o, { q: 0.08, f: 38, d: 0.6, v: 1, duro: 1.3, sobe: 5 }); pedras(o, { q: 0.12, n: 14, d: 0.6, v: 0.45 }); } },
  ondaDoSaber: { d: 1, v: 0.38, n: 2, cada: 0.3, eco: 0.3, gira: 0, faz(o) { puxada(o, { d: 0.25, v: 0.4, f: 500, f2: 3400 }); baque(o, { q: 0.2, f: 62, d: 0.25, v: 0.7 }); o.ruido({ q: 0.2, f: 3000, f2: 700, d: 0.35, v: 0.4, largo: 1 }); [587, 784, 1175].forEach((f, i) => nota(o, f, { q: 0.2 + i * 0.06, d: 0.4, v: 0.22 })); } },
  // Osso na mesa: sacode, quica e para.
  dadoRola: { d: 0.9, v: 0.24, n: 3, cada: 0.3, eco: 0.08, gira: 0.05, mono: true, faz(o) { [0, 0.09, 0.17, 0.3, 0.45, 0.58, 0.67, 0.73].forEach((q, i) => o.modos({ q, f: o.perto(980 + (i % 3) * 160, 0.1), lista: osso, d: 0.035, v: 0.55 - i * 0.03 })); } },
  dadoCai: { d: 0.5, v: 0.3, n: 2, cada: 0.08, eco: 0.12, gira: 0, faz(o) { o.modos({ f: 640, lista: madeira, d: 0.05, v: 0.6 }); nota(o, 659, { q: 0.03, d: 0.3, v: 0.3 }); } },
  dadoSeis: { d: 1.2, v: 0.5, cada: 0.2, eco: 0.3, forte: true, abaixa: 0.2, gira: 0, faz(o) { o.modos({ f: 640, lista: madeira, d: 0.05, v: 0.6 }); [523, 659, 784, 1046, 1318].forEach((f, i) => nota(o, f, { q: 0.03 + i * 0.07, d: 0.5, v: 0.26 })); baque(o, { q: 0.05, f: 60, d: 0.3, v: 0.6 }); } },

  // ---------- Únicas ----------
  ovoFecha: { d: 0.8, v: 0.5, cada: 0.5, eco: 0.2, forte: true, abaixa: 0.35, gira: 0, faz(o) { esfarela(o, { d: 0.25, v: 0.7, n: 8 }); oco(o, { q: 0.12, f: 120, v: 0.9, d: 0.2 }); brasa(o, { q: 0.2, d: 0.5, v: 0.4 }); } },
  ovoChoca: { d: 1.8, v: 0.75, cada: 0.5, eco: 0.4, forte: true, abaixa: 0.5, gira: 0, faz(o) { estilhaco(o, { f: 1100, n: 20, d: 0.25, v: 0.5, corpo: 'pedra' }); baque(o, { q: 0.03, f: 42, d: 0.6, v: 1, duro: 1 }); labareda(o, { q: 0.04, d: 1.1, v: 0.9, estalos: 140 }); [392, 523, 784].forEach((f, i) => nota(o, f, { q: 0.15 + i * 0.1, d: 0.8, v: 0.16 })); } },
  espelhoFinca: { d: 0.8, v: 0.36, n: 2, cada: 0.4, eco: 0.35, gira: 0.02, faz(o) { baque(o, { f: 90, d: 0.12, v: 0.6 }); o.modos({ f: 1250, lista: vidro, d: 0.35, v: 0.3, q: 0.01 }); corteNoAr(o, { q: 0.05, f: 1400, f2: 5200, d: 0.25, v: 0.35 }); } },
  goelaAvisa: { d: 0.8, v: 0.34, n: 2, cada: 0.4, eco: 0.12, gira: 0.04, faz(o) { o.ruido({ tipo: 'grave', cor: 'rosa', f: 120, f2: 360, a: 0.4, d: 0.3, v: 1, treme: [17, 0.7], largo: 1 }); terra(o, { q: 0.15, d: 0.4, v: 0.6 }); } },
  goelaMorde: { d: 1, v: 0.58, n: 3, cada: 0.4, eco: 0.2, abaixa: 0.15, gira: 0.04, faz(o) { baque(o, { f: 46, d: 0.35, v: 1, duro: 1.1 }); o.parte((x) => rosnado(x, { f: 84, f2: 50, d: 0.4, v: 0.7 }), { q: 0.02, d: 0.65 }); [0.24, 0.27].forEach((q) => o.modos({ q, f: 430, lista: osso, d: 0.07, v: 0.7 })); pedras(o, { q: 0.05, n: 10, d: 0.5, v: 0.35 }); } },

  // ---------- Secretas ----------
  nomeEmprestado: { d: 0.9, v: 0.34, n: 2, cada: 0.4, eco: 0.35, gira: 0.02, faz(o) { o.ruido({ f: 700, f2: 2400, a: 0.2, d: 0.2, v: 0.5, r: 3, treme: [26, 0.7], largo: 1 }); [587, 880].forEach((f, i) => nota(o, f, { q: 0.16 + i * 0.09, d: 0.5, v: 0.24 })); } },
  horaPara: { d: 0.7, v: 0.32, n: 2, cada: 0.25, eco: 0.3, abaixa: 0.3, gira: 0, faz(o) { o.tom({ f: 420, f2: 90, g: 0.35, d: 0.4, v: 0.6, onda: 'tri' }); o.ruido({ f: 2600, f2: 300, d: 0.45, v: 0.4, largo: 1 }); o.modos({ f: 1500, lista: madeira, d: 0.03, v: 0.5 }); } },
  horaVolta: { d: 0.45, v: 0.24, n: 2, cada: 0.25, eco: 0.15, gira: 0, faz(o) { o.tom({ f: 110, f2: 380, g: 0.2, d: 0.2, v: 0.6, onda: 'tri' }); o.modos({ q: 0.18, f: 1500, lista: madeira, d: 0.03, v: 0.5 }); } },
};
