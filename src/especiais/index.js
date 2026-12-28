import { ESPECIAIS, ESPECIAL_PADRAO } from '../dados/especiais.js';
import { PulsoArcano } from './PulsoArcano.js';
import { Recinto } from './Recinto.js';
import { TempoParado } from './TempoParado.js';
import { SaltoEspelhado } from './SaltoEspelhado.js';
import { CargaEmChamas } from './CargaEmChamas.js';
import { OitoVentos } from './OitoVentos.js';
import { BlocoEterno } from './BlocoEterno.js';
import { CircuitoFechado } from './CircuitoFechado.js';
import { Sobrecarga } from './Sobrecarga.js';
import { Contragolpe } from './Contragolpe.js';

const CLASSES = { PulsoArcano, Recinto, TempoParado, SaltoEspelhado, CargaEmChamas, OitoVentos, BlocoEterno, CircuitoFechado, Sobrecarga, Contragolpe };

export function criarEspecial(cena, id) {
  const dados = ESPECIAIS[id] ?? ESPECIAIS[ESPECIAL_PADRAO];
  return new CLASSES[dados.classe](cena, dados);
}
