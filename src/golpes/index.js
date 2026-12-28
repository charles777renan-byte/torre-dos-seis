import { GOLPES } from '../dados/golpes.js';
import { Cajadada } from './Cajadada.js';
import { Ventania } from './Ventania.js';
import { MarteloDeGeada } from './MarteloDeGeada.js';
import { ParDeFaiscas } from './ParDeFaiscas.js';

const CLASSES = { Cajadada, Ventania, MarteloDeGeada, ParDeFaiscas };

export function criarGolpe(cena) {
  const dados = GOLPES[cena.estado.heroi];
  return new CLASSES[dados.classe](cena, dados);
}
