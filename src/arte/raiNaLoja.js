// Rai na loja de Kuri (cenas/AcolhidaDeRai.js): conserta com a adaga, comemora e dorme em pé, debruçado no balcão. O corpo e a roupa são os de rai.js.
import { capsula, poligono } from './boneco.js';
import { ciclo, posar } from './heroi.js';
import { ROUPA } from './rai.js';

const { sin, abs, floor } = Math;

/** Duas adagas enfiadas na máquina, que cutucam sem parar. Ele troca o peso de pé: não sabe ficar quieto. */
const conserta = (f, k) => ({
  coxas: [-0.3, 0.42], joelhos: [0.05, 0.3 + 0.12 * sin(f)], inclina: 0.42 + 0.05 * sin(f), x: -4, sobe: k % 2 ? 0.4 : 0, bracos: [1.12 + 0.12 * sin(f), 1.5 - 0.14 * sin(f)], cotovelos: [0.42, 0.1 + 0.2 * (k % 2)],
  bastao: 1.75 + 0.2 * sin(f), lado: 1, pega: 1, mao: 0, outra: 1.35 - 0.2 * sin(f), ladoOutra: 1, mecha: 0.3 * sin(f), aba: 0.3 + 0.2 * sin(f), queixo: k % 2, fitas: { alto: 0.1 * sin(f), onda: 0.5, fase: f },
});
/** Uma mão na cintura e a outra adaga para o alto, aos pulinhos. */
const pronto = (f) => ({
  coxas: [-0.3, 0.35], joelhos: [0.15, 0.3], inclina: -0.04, x: -2, sobe: 2.6 * abs(sin(f / 2 + 0.3)), bracos: [-0.75, 1.95 - 0.15 * sin(f)], cotovelos: [1.7, 0.45],
  bastao: 2.1, lado: 1, pega: 1, mao: 0, outra: 0.75 + 0.2 * sin(f), ladoOutra: 1, mecha: 0.8 * sin(f), aba: 0.8 + 0.3 * sin(f), fitas: { alto: 0.35 * sin(f), onda: 0.6, fase: f },
});
/** Apagado: o peito no tampo, os braços caídos por cima dele, a boca aberta ou quase. */
const dorme = (f) => ({
  coxas: [0.05, 0.32], joelhos: [0.12, 0.42], inclina: 0.95 + 0.03 * sin(f), x: -5, bracos: [1.35, 1.6], cotovelos: [0.25, 0.1], queixo: 3, cabeca: 1,
  bastao: 0, pega: 1, mao: 0, outra: 2.1, ladoOutra: 1, mecha: 0.06 * sin(f), aba: 0, dorme: true, fitas: { alto: -0.55, onda: 0.25, fase: f },
});

/** Sem a adaga de perto: ela já caiu da mão. */
const SOLTA = { ...ROUPA, arma(e, pe, topo) { e.uma = topo; } };

/** O cobertor de xadrez de Kuri, jogado das costas até os joelhos, com a franja clara. */
const COBERTO = {
  ...SOLTA,
  luzes({ t, peito: [px, py], quadril: [qx, qy] }) {
    const forma = poligono([[px - 1.6, py - 2.4], [px + 2.6, py + 0.4], [px + 1.8, py + 6], [qx + 3.4, qy + 3], [qx + 4, qy + 9], [qx - 6, qy + 9.6], [qx - 5, qy + 2], [px - 6.4, py + 1]], 0);
    t.parte(Object.assign((x, y) => (forma(x, y) === null ? null : y > qy + 7.6 ? (floor(x) % 2 ? 1 : 0) : null), { caixa: forma.caixa }), 'ФБД', { tinta: 'K' });
    t.parte(Object.assign((x, y) => {
      if (forma(x, y) === null || y > qy + 7.8) return null;
      return (floor((x + y * 0.35) / 4) + floor((y - x * 0.2) / 4)) % 2 ? 1 : x - qx > 2 ? -1 : 0;
    }, { caixa: forma.caixa }), 'θμν', { tinta: 'K' });
    t.parte(capsula([px - 5, py + 0.4], [px + 1.6, py - 0.6], 0.8), 'ФБД');
  },
};

/** nome → matriz. "raiCena_" tem família própria: só esta cena pede estes quadros. */
export function quadrosDeRaiNaLoja() {
  const poses = [['conserta', ciclo(4, conserta), ROUPA], ['pronto', ciclo(4, pronto), ROUPA], ['dorme', ciclo(2, dorme), SOLTA], ['coberto', ciclo(2, dorme), COBERTO]];
  return Object.fromEntries(poses.flatMap(([nome, lista, roupa]) => lista.map((p, i) => [`raiCena_${nome}_${i}`, posar(p, roupa).m])));
}
