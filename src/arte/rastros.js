// O fogo que a horda deixa no chão, em pixels. São dois desenhos por tamanho: a borda rosa e o miolo.
// Todas as bordas ficam por baixo de todos os miolos: assim círculos vizinhos viram uma mancha só, com um contorno só.
// O terceiro desenho são as línguas de beira rosa que passam por cima da horda: sem elas, o fogo some debaixo de quem pisa nele.
import { PALETA as P } from './paleta.js';
import { folha } from './efeitosDePoder.js';

export const QUADROS_DE_FOGO = 4; // depois deles vêm os dois da marca que ainda não queima
const ESCURO = '#3a1420'; // o miolo do fogo da horda é vinho. O do herói é claro no meio

const ruido = (x, y) => { const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return n - Math.floor(n); };

const PES_DAS_LINGUAS = [[-4, 4], [6, 0], [2, 10], [-11, -3], [11, 7]]; // no rastro basta uma por círculo, e a poça usa todas

/** Cria os desenhos deste raio, se ainda não existirem. Devolve [borda, miolo, línguas]. */
export function pintarRastro(cena, raio) {
  const borda = `rastro_borda_${raio}`;
  const miolo = `rastro_miolo_${raio}`;
  const lingua = `rastro_lingua_${raio}`;
  if (cena.textures.exists(miolo)) return [borda, miolo, lingua];
  const lado = raio * 2 + 4;
  folha(cena, borda, 1, lado, lado, (_, dx, dy) => (Math.hypot(dx, dy) <= raio + 0.3 ? P[4] : null));
  folha(cena, miolo, QUADROS_DE_FOGO + 2, lado, lado, (q, dx, dy) => {
    const r = Math.hypot(dx, dy);
    if (r > raio - 0.8) return null;
    const grao = ruido(Math.floor(dx), Math.floor(dy));
    // A marca: chão tostado, com brasas que ainda não pegaram.
    if (q >= QUADROS_DE_FOGO) return grao > 0.93 ? (q & 1 ? P.դ : P.ե) : grao > 0.7 ? P.K : P.թ;
    // As línguas nascem no chão e sobem pouco, para não cobrir quem passa.
    const linguas = raio > 13 ? 5 : 3;
    for (let i = 0; i < linguas; i++) {
      const a = i * 2.4 + raio;
      const longe = raio * 0.62 * Math.sqrt((i + 0.4) / linguas);
      const bx = Math.cos(a) * longe;
      const by = Math.sin(a) * longe + 3;
      const alto = 5 + 2 * Math.sin((q / QUADROS_DE_FOGO) * Math.PI * 2 + i * 2);
      const t = (by - dy) / alto;
      if (t < 0 || t > 1) continue;
      const d = Math.abs(dx - bx - Math.sin(t * 3 + q * 1.57 + i));
      const meia = 2.1 * (1 - t) + 0.3;
      if (d <= meia) return d < meia * 0.45 && t < 0.6 ? P.բ : P.գ;
    }
    const anda = Math.sin(dx * 0.8 + q * 0.9) + Math.sin(dy * 1.1 - q * 0.8) + Math.sin((dx + dy) * 0.45);
    return anda > 1.5 ? P.դ : anda > 0.2 ? P.ե : ESCURO;
  });
  const pes = PES_DAS_LINGUAS.slice(0, raio > 13 ? 5 : 1);
  folha(cena, lingua, QUADROS_DE_FOGO, lado, lado + 8, (q, dx, dy) => {
    let rosa = false;
    for (let i = 0; i < pes.length; i++) {
      const giro = (q / QUADROS_DE_FOGO) * Math.PI * 2 + i * 2.2;
      const alto = 9 + 1.6 * Math.sin(giro);
      const t = (pes[i][1] - dy) / alto; // 0 no pé, 1 na ponta
      const d = Math.abs(dx - pes[i][0] - Math.sin(t * 2.6 - giro) * 1.3 * Math.max(0, t));
      const meia = 2.7 * Math.sqrt(Math.max(0, Math.min(1, t * 5 + 0.3))) * Math.max(0, 1 - t) ** 0.8;
      if (t >= 0 && t <= 1 && d <= meia) return d < meia * 0.5 && t < 0.55 ? P.ա : t < 0.78 ? P.բ : P.գ;
      if (t > -0.14 && t < 1.14 && d <= meia + 1.1) rosa = true;
    }
    return rosa ? P[4] : null;
  });
  return [borda, miolo, lingua];
}
