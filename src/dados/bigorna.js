// A Bigorna da Forja: uma por andar com lava. Nela, uma magia que já rompeu ganha uma segunda Ruptura. Tudo que se ajusta mora aqui.
import { RUPTURAS } from './rupturas.js';

export const BIGORNA = {
  nome: 'Bigorna', cor: 0xffc24a, // âmbar
  aos: 90, // segundo do andar em que ela surge
  perto: 90, longe: 140, // a que distância de você
  procura: 160, // até onde ela busca um ponto seco
  raio: 30, tempo: 1, perda: 1.5, // quanto encostar, e quão depressa se esvazia para quem sai
  volta: 260, // depois da luta, se ficou mais longe do que isto, ela reaparece perto de você
  opcoes: 3,
  faixa: { titulo: 'Bigorna', texto: 'Encoste nela, e uma magia sua ganha mais uma Ruptura', dura: 3 },
  depois: { titulo: 'A Bigorna espera', texto: 'Encoste nela antes de subir', dura: 3 },
};

/** A segunda Ruptura de uma magia: até três níveis, com os números da primeira vezes "fator".
 * Medido no nível 3: soma de 0 a 22% ao dano de uma build comum e no máximo 29% se quase tudo sai de uma magia só. Com fator 1, Estouro chegava a 44% e Insistência a 32%. */
export const SEGUNDA = {
  maximo: 3,
  fator: { mare: 1, estouro: 0.6, arremate: 0.8, insistencia: 0.7, galope: 1, trinca: 1, anteparo: 1, sede: 1 },
};

const valores = Object.fromEntries(Object.entries(RUPTURAS).map(([id, d]) => [id, d.valores.slice(0, SEGUNDA.maximo).map((v) => Math.round(v * SEGUNDA.fator[id] * 100) / 100)]));

/** Os números de uma Ruptura, um por nível: os da segunda são menores. Serve para o que a magia tem e para a carta. */
export const valoresDe = (r) => (r.segunda ? valores[r.id] : RUPTURAS[r.id].valores);
