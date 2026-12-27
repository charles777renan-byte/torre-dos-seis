// Estúdio do estudo de impacto: monta cenas iguais, avança quadro a quadro e guarda folhas de fotos.
import * as S from './simulador.js';
export const s = S;
const jogo = window.__phaser;
export const lista = [];
/** Sorteio com semente, para o "antes" e o "depois" terem a mesma luta. */
export function semear(n) { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function quadros(n) { for (let i = 0; i < n; i++) S.passo(1 / 60); }
export function foto(rotulo = '', r = [0, 0, 640, 360], v = 1) {
  const c = document.createElement('canvas'); const [x, y, l, a] = r; c.width = l * v; c.height = a * v;
  const k = c.getContext('2d'); k.imageSmoothingEnabled = false; const e = jogo.canvas.width / 640;
  k.drawImage(jogo.canvas, x * e, y * e, l * e, a * e, 0, 0, c.width, c.height);
  lista.push({ c, rotulo }); return c;
}
export async function folha(nome, colunas = 2, { titulo = '', limpar = true, larg = null } = {}) {
  const L = limpar ? lista.splice(0) : [...lista]; const w = larg ?? L[0].c.width; const h = Math.round(L[0].c.height * w / L[0].c.width); const R = L.some((f) => f.rotulo) ? 20 : 0; const T = titulo ? 34 : 0; const G = 6;
  const linhas = Math.ceil(L.length / colunas); const c = document.createElement('canvas'); c.width = colunas * (w + G) + G; c.height = T + linhas * (h + R + G) + G;
  const k = c.getContext('2d'); k.fillStyle = '#15172a'; k.fillRect(0, 0, c.width, c.height); k.imageSmoothingEnabled = false;
  if (titulo) { k.fillStyle = '#ffd35c'; k.font = 'bold 19px Segoe UI, sans-serif'; k.fillText(titulo, G + 4, 24); }
  L.forEach((f, i) => { const x = G + (i % colunas) * (w + G); const y = T + G + Math.floor(i / colunas) * (h + R + G); k.drawImage(f.c, x, y + R, w, h); if (R) { k.fillStyle = '#f2f0fa'; k.font = '14px Segoe UI, sans-serif'; k.fillText(f.rotulo, x + 3, y + 15); } });
  const b = await new Promise((ok) => c.toBlob(ok, 'image/png')); await fetch(`/foto?n=${encodeURIComponent(nome)}`, { method: 'POST', body: b }); return [c.width, c.height, Math.round(b.size / 1024)];
}
/** Luta com horda em volta. */
export async function modoDeContraste(m) { (await import('/src/sistemas/opcoes.js')).opcoes.contraste = m; }
export function luta(poderes, { golpe = false, andar = 1, n = 70, tipo = 'slime', seg = 2, semente = 7, perto = 45, longe = 190, vidas = 6, heroi = 'asahi', segundo = 90 } = {}) {
  semear(semente); const cena = S.novaPartida(poderes, heroi === 'asahi' ? 'badalada' : undefined, [], heroi); cena.teste.imortal = true; cena.teste.semSurgir = true; cena.estado.energia = -1e6; cena.mundo.calendario.em = () => null; cena.teste.painel?.setVisible(false);
  if (andar > 1) S.irAo(cena, andar, segundo); cena.mundo.mensagem = null; cena.mundo.fila && (cena.mundo.fila.length = 0);
  cena.jogador.ferir = () => false; if (!golpe) { cena.golpe.avancar = () => {}; }
  const tipos = [tipo].flat();
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2; const d = perto + Math.random() * (longe - perto); const e = cena.horda.criar(tipos[i % tipos.length], cena.jogador.x + Math.cos(a) * d, cena.jogador.y + Math.sin(a) * d * 0.72, vidas, 1); if (e) e.velocidade *= 0.6; }
  S.passo(seg); cena.mundo.mensagem = null; return cena;
}
/** Guarda só o instante mais aceso de uma janela de luta. */
export function auge(rotulo, seg = 3.2, r = undefined) {
  const c = document.createElement('canvas'); c.width = 160; c.height = 90; const k = c.getContext('2d', { willReadFrequently: true }); let maior = -1; let tem = false; let quando = 0;
  for (let i = 0; i < seg * 60; i += 3) { quadros(3); k.drawImage(jogo.canvas, 0, 0, 160, 90); const d = k.getImageData(24, 12, 112, 66).data; let s = 0; for (let p = 0; p < d.length; p += 4) if (Math.max(d[p], d[p + 1], d[p + 2]) > 150 && !(d[p + 1] > d[p] + 30 && d[p + 1] > d[p + 2] + 30)) s++; if (s > maior) { maior = s; quando = i / 60; if (tem) lista.pop(); foto(rotulo, r); tem = true; } }
  return `${rotulo}: ${(maior / 73.9).toFixed(1)}% da tela acesa em ${quando.toFixed(2)} s`;
}
/** Recomeça a página de estudo com os protótipos ligados. */
export async function preparar() { const P = await import('/ferramentas/prototipos.js'); P.ligar(); await modoDeContraste(1); window.P = P; window.zerar = () => { for (const k in P.versao) P.versao[k] = ''; P.versao.semAvisos = 'sim'; }; return P; }
/** Todos caem juntos, por uma fonte de dano só, sem magia nenhuma na tela. */
export function matar(v, fonte, tipos, n = 20, semente = 5, golpe = 'A') {
  window.zerar(); window.P.versao.golpe = v ? golpe : ''; window.P.versao.morte = v;
  const c = luta({ fogo: 1 }, { n: 0, seg: 0.1, semente }); for (const p of Object.values(c.poderes)) p.avancar = () => {};
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.2; const d = 52 + (i % 3) * 22; c.horda.criar(tipos[i % tipos.length], c.jogador.x + Math.cos(a) * d, c.jogador.y + Math.sin(a) * d * 0.72, 1, 1); }
  quadros(2); for (const e of [...c.horda.vivos]) c.danificar(e, 9999, fonte, c.jogador.x, c.jogador.y, 150); return c;
}

/** O mesmo instante, desenhado de outro jeito: nada avança. */
export async function instante(cena, rotulo, r, v) { cena.desenhar(); cena.efeitos.congelado = 0.012; S.passo(1 / 60); foto(rotulo, r, v); }
export async function semNumeros(sim = true) { (await import('/src/sistemas/opcoes.js')).opcoes.numeros = !sim; }

/** Guarda uma sequência de quadros lado a lado ("hoje" e "depois") para virar filme. lados: funções que montam a cena. */
export async function filme(nome, lados, total, r, { passo = 2, rotulos = [] } = {}) {
  const [x, y, l, a] = r; const tiras = [];
  for (const montar of lados) { montar(); const q = []; for (let i = 0; i < total; i += passo) { quadros(passo); const c = document.createElement('canvas'); c.width = l; c.height = a; const k = c.getContext('2d'); k.imageSmoothingEnabled = false; const e = jogo.canvas.width / 640; k.drawImage(jogo.canvas, x * e, y * e, l * e, a * e, 0, 0, l, a); q.push(c); } tiras.push(q); for (const s of ['Cartas']) jogo.scene.stop(s); }
  const n = tiras[0].length; const V = 2; const envios = []; const C = Math.min(2, lados.length); const L = Math.ceil(lados.length / 2);
  for (let i = 0; i < n; i++) { const c = document.createElement('canvas'); c.width = C * (l * V + 4); c.height = L * (a * V + 24); const k = c.getContext('2d'); k.imageSmoothingEnabled = false; k.fillStyle = '#15172a'; k.fillRect(0, 0, c.width, c.height); tiras.forEach((q, j) => { const px = (j % 2) * (l * V + 4); const py = Math.floor(j / 2) * (a * V + 24); k.drawImage(q[i], px, py + 24, l * V, a * V); k.fillStyle = '#ffd35c'; k.font = 'bold 15px Segoe UI, sans-serif'; k.fillText(rotulos[j] ?? '', px + 6, py + 17); });
    envios.push(new Promise((ok) => c.toBlob(ok, 'image/png')).then((b) => fetch(`/foto?n=${nome}-${String(i).padStart(3, '0')}.png`, { method: 'POST', body: b }))); if (envios.length > 12) await Promise.all(envios.splice(0)); }
  await Promise.all(envios); return n;
}
const VERSOES = ['', 'A', 'B', 'C'];
export const NOMES = {
  golpe: ['Hoje', 'A: um branco curto, depois a cor', 'B: o branco corre como onda', 'C: só a cor, sem branco'],
  morte: ['Hoje', 'A: parte-se em pedaços', 'B: cada elemento mata do seu jeito', 'C: o corpo vira mana'],
  magias: ['Hoje: contraste automático', 'A: borda viva, miolo leve', 'B: magia por baixo da horda', 'C: igual à A, com a horda mais escura'],
  chefe: ['Hoje', 'A: só o respiro antes das cartas', 'B: racha de luz e estoura', 'C: coluna de luz'],
  nivel: ['Hoje', 'A: coluna de luz', 'B: onda que abre espaço', 'C: coluna, onda e mana'],
};
const TIPOS = ['slime', 'goblin', 'orc', 'morcego'];
/** A mesma cena para cada proposta, em cada versão. */
export const CENAS = {
  golpe(v) { window.zerar(); window.P.versao.golpe = v; return luta({ fogo: 5, raio: 4, luz: 4 }, { n: 80, andar: 2, tipo: ['orc', 'goblin'], seg: 0.9, golpe: true, vidas: 14 }); },
  morte(v) { window.zerar(); window.P.versao.golpe = v ? 'A' : ''; window.P.versao.morte = v; return luta({ fogo: 5, gelo: 4, raio: 4, sombra: 4 }, { n: 90, andar: 2, tipo: ['slime', 'orc', 'goblin'], seg: 0.5, golpe: true, vidas: 1.6 }); },
  chefe(v) { window.zerar(); window.P.versao.golpe = v ? 'A' : ''; window.P.versao.chefe = v; const c = luta({ fogo: 5, luz: 4 }, { n: 60, andar: 2, tipo: ['goblin', 'orc'], seg: 0.5, golpe: true }); c.mundo.chamarChefe('golem'); S.passo(3.5); c.mundo.mensagem = null; const { e } = c.mundo.chefes[0]; e.x = c.jogador.x + 80; e.y = c.jogador.y - 25; c.perigos.lista.length = 0; quadros(6); c.estado.energia = 0; c.pMatar = () => c.danificar(e, e.vida * 3, 'fogo', c.jogador.x, c.jogador.y, 0); return c; },
  nivel(v) { window.zerar(); window.P.versao.golpe = v ? 'A' : ''; window.P.versao.nivel = v; const c = luta({ fogo: 5 }, { n: 70, seg: 1.2, tipo: ['slime', 'orc', 'goblin'], perto: 35, longe: 150 }); c.estado.energia = 0; c.jogador.dir.x = 0; quadros(3); return c; },
};
export const versoes = (qual, depois) => VERSOES.map((v) => () => { const c = CENAS[qual](v); depois?.(c); });
export { TIPOS };
