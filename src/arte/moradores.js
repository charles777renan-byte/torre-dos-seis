// Os moradores da Vila: o esqueleto dos heróis (heroi.js) com roupa, cabelo e um objeto de cada um.
import { PALETA } from './paleta.js';
import { arrumar, pintarFolha } from './gerar.js';
import { capsula, elipse, poligono, trocarCores } from './boneco.js';
import { ciclo, posar } from './heroi.js';
import { ROSTO } from './kuri.js';

const base = (f, muda) => ({ coxas: [-0.1, 0.18], joelhos: [0.04, 0.1], inclina: 0.03, sobe: -0.45 + 0.45 * Math.sin(f), bracos: [0.35 + 0.05 * Math.sin(f), 0.75], cotovelos: [0.7, 0.9], bastao: 0.05, pega: 0.5, ...muda });
const chapeu = (t, x, y, cores, alto, torto = 0) => {
  t.parte(poligono([[x + 3, y + 3], [x + 13, y + 3], [x + 9 + torto, y - alto]], (px) => (x + 8 - px) * 0.18), cores, { tinta: 'K' });
  t.parte(capsula([x - 1, y + 3.6], [x + 16, y + 3.6], 1.5), cores, { tinta: 'K' });
};
/** saia, blusa, manga, perna: rampas do claro ao escuro. extra: o que vai na cabeça. mao: o que segura. */
function roupa({ cabelo = 'ПЮЯ', olho = null, blusa = 'БДЖ', manga = blusa, saia = null, calca = 'κλ0', avental = null, tras = null, extra = null, mao = null, pescoco = null, perna = 5, largo = 0 }) {
  const rosto = trocarCores(ROSTO.map((l) => l.replace('sKwKs', 'skkks')), { Б: cabelo[0], Д: cabelo[1], Ж: cabelo[2], ...(olho ? { C: olho[0], z: olho[1], y: olho[2] } : {}) }).map((l) => (Array.isArray(l) ? l.join('') : l));
  return {
    medidas: { coxa: perna, canela: perna, tronco: 7.6, braco: 4.2, bastao: 20, cabeca: ROSTO.length + 1 }, faisca: 'y', acesa: {},
    solto(e) { tras?.(e); },
    perna({ t }, o, j, pe, giro, longe) { t.parte(capsula(o, j, 1.9, 1.7), longe ? calca[1] + calca[1] + calca[2] : calca); t.parte(capsula(j, pe, 1.6, 1.4), longe ? 'λλ0' : 'κλ0'); t.parte(elipse(pe[0] + 0.8, pe[1] - 0.3, 2.3, 1.4), 'λ00'); },
    braco({ t }, o, j, m, longe) { t.parte(capsula(j, m, 1.35, 1.55), longe ? manga[1] + manga[1] + manga[2] : manga); t.parte(capsula(o, j, 1.8, 1.6), longe ? manga[1] + manga[1] + manga[2] : manga, { tinta: 'K' }); },
    arma(e, a, b) { mao?.(e, a, b); },
    tronco({ t, peito: p, quadril: q }) {
      if (saia) t.parte(poligono([[q[0] - 3.2 - largo, q[1] - 2], [q[0] + 3.2 + largo, q[1] - 2], [q[0] + 5.6 + largo, q[1] + perna * 1.5], [q[0] - 5.6 - largo, q[1] + perna * 1.5]], (x) => (q[0] - x) * 0.17), saia, { tinta: 'K' });
      t.parte(poligono([[p[0] - 3.4 - largo, p[1]], [p[0] + 3.2 + largo, p[1]], [q[0] + 3.4 + largo, q[1] + 1.6], [q[0] - 3.4 - largo, q[1] + 1.6]], (x) => (p[0] - x) * 0.2 + 0.1), blusa, { tinta: 'K' });
      if (avental) t.parte(poligono([[p[0] - 1.4, p[1] + 3], [p[0] + 2.8, p[1] + 3], [q[0] + 3.8, q[1] + perna * 1.2], [q[0] - 2.2, q[1] + perna * 1.2]], (x) => (p[0] - x) * 0.25 + 0.2), avental);
      t.parte(capsula([q[0] - 3 - largo, q[1] - 0.8], [q[0] + 3 + largo, q[1] - 0.8], 0.6), 'λλ0');
    },
    cabeca(e) { const [x, y] = [e.cab[0] - 1, e.cab[1]]; e.t.carimbar(rosto, x, y, { tinta: 'K' }); extra?.(e.t, x, y); },
    gola({ t, peito: p }) { if (pescoco) t.parte(capsula([p[0] - 2.4, p[1] + 1.3], [p[0] + 2.8, p[1] + 1.6], 1.2), pescoco, { tinta: 'K' }); },
  };
}
const barba = (t, x, y, cores, alto) => t.parte(poligono([[x + 4, y + 11], [x + 13, y + 11], [x + 12, y + 13 + alto * 0.5], [x + 8.5, y + 13 + alto], [x + 5, y + 13 + alto * 0.5]], (px) => (x + 8.5 - px) * 0.2 + 0.1), cores, { tinta: 'K' });
const cabo = (e, a, b, cores = 'κλ0') => e.t.parte(capsula(a, b, 0.7), cores, { tinta: 'K' });

export const MORADORES = {
  berta: roupa({ cabelo: 'ПЮЯ', blusa: 'БДЖ', saia: 'ηθμ', avental: 'wtT', largo: 0.8, extra: (t, x, y) => { t.parte(elipse(x + 7, y - 1.4, 3.4, 2.9), 'ПЮЯ', { tinta: 'K' }); t.parte(capsula([x + 3, y + 1.6], [x + 12, y + 1.4], 0.8), 'leν'); },
    mao: ({ t }, a, b) => { const [x, y] = [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 3]; t.parte(poligono([[x - 2.5, y - 2], [x + 2.5, y - 2], [x + 2.5, y + 4], [x - 2.5, y + 4]], (px) => (x - px) * 0.3), 'Yyz', { tinta: 'K' }); t.parte(elipse(x, y - 2.4, 3, 1.6), 'wwt', { tinta: 'K' }); } }),
  otto: roupa({ cabelo: 'джл', blusa: 'sSΓ', manga: 'sSΓ', avental: 'χψδ', calca: 'κλ0', largo: 1.6, extra: (t, x, y) => barba(t, x, y, 'джл', 5),
    mao: (e, a, b) => { cabo(e, a, b); e.t.parte(poligono([[b[0] - 4, b[1] - 2.6], [b[0] + 4, b[1] - 2.6], [b[0] + 4, b[1] + 2], [b[0] - 4, b[1] + 2]], (x) => (b[0] - x) * 0.2), 'φχψ', { tinta: 'K' }); } }),
  lina: roupa({ cabelo: 'τυω', blusa: 'ФЧШ', saia: 'ЧШЩ', pescoco: 'Yyz', tras: ({ t, cab }) => t.parte(capsula([cab[0] - 0.5, cab[1] + 9], [cab[0] - 3, cab[1] + 24], 2.4, 1.4), 'τυω', { tinta: 'K' }),
    extra: (t, x, y) => t.parte(elipse(x + 2.5, y + 3, 2.2, 1.8), 'Yyz', { tinta: 'K' }), mao: (e, a, b) => { e.t.parte(capsula([a[0], a[1] - 6], [b[0] + 1, b[1] + 2], 0.5), 'wtT', { tinta: 'K' }); } }),
  mirela: roupa({ cabelo: 'ηθμ', blusa: 'PUZ', saia: 'UZω', olho: 'PUM', extra: (t, x, y) => chapeu(t, x, y, 'PUZ', 11, -5), mao: (e, a, b) => { cabo(e, a, b); e.t.parte(elipse(b[0], b[1] - 1.5, 2.7, 2.7), 'AaD', { tinta: 'K' }); } }),
  nara: roupa({ cabelo: 'джл', blusa: 'φχψ', manga: 'φχψ', calca: 'χψδ', largo: 0.6, tras: ({ t, cab, peito }) => { t.parte(poligono([[peito[0] - 3, peito[1]], [peito[0] + 1, peito[1]], [peito[0] - 3, peito[1] + 17], [peito[0] - 9, peito[1] + 15]], (x) => (peito[0] - 4 - x) * 0.15), 'εζν', { tinta: 'K' }); t.parte(capsula([cab[0], cab[1] + 3], [cab[0] - 5, cab[1] + 13], 2.2, 1), 'джл', { tinta: 'K' }); },
    mao: (e, a, b) => { cabo(e, [a[0], a[1] + 4], [b[0], b[1] - 7]); e.t.parte(poligono([[b[0] - 2, b[1] - 7], [b[0] + 2, b[1] - 7], [b[0], b[1] - 13]], 0.3), 'φχψ', { tinta: 'K' }); } }),
  vesna: roupa({ cabelo: 'ouX', blusa: 'BDν', saia: 'τυω', olho: 'BDW', extra: (t, x, y) => { t.parte(poligono([[x + 1, y + 5], [x + 2.5, y], [x + 8, y - 1.6], [x + 13.5, y], [x + 15, y + 5]], (px) => (x + 8 - px) * 0.14), 'Yyz', { tinta: 'K' }); t.parte(elipse(x + 9, y + 3.6, 1.3, 1.3), 'AaD'); },
    mao: ({ t }, a, b) => { const [x, y] = [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 3]; for (const [g, c] of [[-3, 'PPU'], [0, 'YYy'], [3, 'AAa']]) t.parte(poligono([[x - 1.2, y + 2], [x + 1.4, y + 2], [x + 1.4 + g, y - 5], [x - 1.4 + g, y - 5]], 0.2), c, { tinta: 'K' }); } }),
  aia: roupa({ perna: 3.6, cabelo: 'ПЮЯ', blusa: 'εζν', manga: 'БДЖ', calca: 'ικλ', pescoco: 'Yyz', tras: ({ t, peito }) => t.parte(elipse(peito[0] - 5, peito[1] + 5, 3.8, 4.8), 'ικλ', { tinta: 'K' }), mao: ({ t }, a, b) => { const [x, y] = [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 - 1]; t.parte(poligono([[x - 4, y - 3], [x + 4, y - 4], [x + 4, y + 2], [x - 4, y + 3]], 0.2), 'БДЖ', { tinta: 'K' }); } }),
  eni: roupa({ perna: 3.6, cabelo: 'ЧШЩ', blusa: 'ικλ', manga: 'БДЖ', calca: 'εζν', pescoco: 'leν', extra: (t, x, y) => { t.parte(elipse(x + 7.5, y + 0.8, 6.6, 2.6), 'ικλ', { tinta: 'K' }); }, mao: (e, a, b) => { e.t.parte(capsula([a[0], a[1] - 5], [b[0] + 2, b[1] + 6], 1), 'Yyz', { tinta: 'K' }); } }),
  haldo: roupa({ cabelo: 'αβγ', blusa: 'ικλ', manga: 'κλ0', calca: 'γδX', pescoco: 'wtT', largo: 1.2, extra: (t, x, y) => { t.parte(poligono([[x + 4, y + 1.5], [x + 12.5, y + 1.5], [x + 12, y - 6.5], [x + 4.5, y - 6.5]], (px) => (x + 8 - px) * 0.2), 'γδX', { tinta: 'K' }); t.parte(capsula([x + 1.5, y + 2], [x + 15, y + 2], 0.9), 'γδX', { tinta: 'K' }); t.parte(capsula([x + 6, y + 12], [x + 13, y + 12], 0.9), 'αβγ'); }, mao: (e, a, b) => { e.t.parte(elipse((a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 3, 2.6, 2.6), 'AaD', { tinta: 'y' }); } }),
  orin: roupa({ cabelo: '123', blusa: 'БДЖ', avental: 'ικλ', calca: 'λ00', extra: (t, x, y) => { for (const d of [5.5, 11.5]) t.parte(elipse(x + d, y + 3, 2.6, 2.3), 'Yaz', { tinta: 'λ' }); }, mao: ({ t }, a, b) => { const [x, y] = [(a[0] + b[0]) / 2 + 2, (a[1] + b[1]) / 2 - 2]; t.parte(elipse(x, y, 3.8, 3.8), 'Yyz', { tinta: 'K' }); t.parte(elipse(x, y, 2.2, 2.2), 'wwt'); t.ponto(x, y, 'K'); t.ponto(x, y - 1, 'K'); t.ponto(x + 1, y, 'K'); } }),
  arquimago: roupa({ cabelo: 'wtT', blusa: 'Hhj', saia: 'hjX', largo: 0.6, extra: (t, x, y) => { barba(t, x, y, 'wtT', 9); chapeu(t, x, y, 'Hhj', 14, 3); t.ponto(x + 8, y - 2, 'y'); t.ponto(x + 9, y - 7, 'y'); }, mao: (e, a, b) => { cabo(e, [a[0], a[1] + 3], [b[0], b[1] - 5]); e.t.parte(elipse(b[0], b[1] - 7.5, 3, 3), 'Yyz', { tinta: 'K' }); } }),
};
/** A pose parada de um morador, em seis quadros: nome → matriz. */
export const quadrosDoMorador = (id) => Object.fromEntries(ciclo(6, (f) => base(f)).map((p, i) => [`${id}_parada_${i}`, posar(p, MORADORES[id]).m]));

/** A folha de um morador, feita na primeira vez que ele aparece. */
export function folhaDoMorador(cena, id) {
  const chave = `morador_${id}`;
  if (!cena.textures.exists(chave)) {
    const lugares = arrumar(quadrosDoMorador(id), 256);
    pintarFolha(cena, chave, [256, Math.max(...lugares.map(({ p, r }) => p.y + r.a)) + 1], lugares, () => PALETA);
  }
  return chave;
}
