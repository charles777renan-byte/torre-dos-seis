// Folha de contato: recorta o jogo em vários instantes para conferir efeitos lado a lado.
// Com o jogo em ?teste=1: const f = await import('/ferramentas/fotos.js'); f.filme('magma', [1, 3]); f.mostrar();
import * as simulador from './simulador.js';

export const s = simulador;
const fotos = [];

export function foto(nome, x = 160, y = 62, l = 320, a = 235) {
  const c = Object.assign(document.createElement('canvas'), { width: l, height: a });
  const k = c.getContext('2d');
  const tela = window.__phaser.canvas;
  const e = tela.width / 640;
  k.imageSmoothingEnabled = false;
  k.drawImage(tela, x * e, y * e, l * e, a * e, 0, 0, l, a);
  k.fillStyle = '#000a';
  k.fillRect(0, 0, l, 14);
  k.fillStyle = '#fff';
  k.font = '11px sans-serif';
  k.fillText(nome, 4, 11);
  fotos.push(c);
}

export function filme(id, instantes, preparar) {
  const cena = s.vitrine({ [id]: window.__nivel ?? 3 }, 0.01, 70);
  cena.mundo.aviso = null;
  preparar?.(cena);
  let t = 0;
  for (const i of instantes) { s.passo(i - t); t = i; foto(`${id} ${i} s`); }
  return cena;
}

export function mostrar(colunas = 2) {
  document.getElementById('folha')?.remove();
  const d = Object.assign(document.createElement('div'), { id: 'folha' });
  d.style = `position:fixed;inset:0;z-index:99;background:#222;display:grid;grid-template-columns:repeat(${colunas},max-content);gap:2px;align-content:start`;
  d.append(...fotos.splice(0));
  document.body.append(d);
}
