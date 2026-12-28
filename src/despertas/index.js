import { CoracaoDoIncendio } from './CoracaoDoIncendio.js';
import { Solsticio } from './Solsticio.js';
import { Leviata } from './Leviata.js';
import { JuizoFinal } from './JuizoFinal.js';
import { HorizonteFinal } from './HorizonteFinal.js';
import { ReiDosTumulos } from './ReiDosTumulos.js';
import { HoraPartida } from './HoraPartida.js';
import { CemVelas } from './CemVelas.js';
import { JardimDoRei } from './JardimDoRei.js';
import { DoisRios } from './DoisRios.js';

/** A classe de cada forma desperta, pela fusão. */
export const FORMAS = {
  tornado: CoracaoDoIncendio, choque: Solsticio, enguias: Leviata, sentenca: JuizoFinal, vazio: HorizonteFinal,
  tumular: ReiDosTumulos, instante: HoraPartida, martirio: CemVelas, trono: JardimDoRei, rio: DoisRios,
};
