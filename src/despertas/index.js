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
import { CaldeiraViva } from './CaldeiraViva.js';
import { MaeDaMata } from './MaeDaMata.js';
import { InvernoInteiro } from './InvernoInteiro.js';
import { TeiaPolar } from './TeiaPolar.js';
import { UltimoTrovao } from './UltimoTrovao.js';
import { CargaDosSeculos } from './CargaDosSeculos.js';
import { EclipseTotal } from './EclipseTotal.js';
import { AveDaAlvorada } from './AveDaAlvorada.js';
import { LuasCeifadoras } from './LuasCeifadoras.js';
import { InfernoRubro } from './InfernoRubro.js';
import { CostaEmChamas } from './CostaEmChamas.js';
import { FendaFervente } from './FendaFervente.js';
import { GargantaBranca } from './GargantaBranca.js';
import { NauDosAfogados } from './NauDosAfogados.js';
import { EstrelaDeFerro } from './EstrelaDeFerro.js';
import { LinhaDaVida } from './LinhaDaVida.js';
import { CeuFechado } from './CeuFechado.js';
import { EternoRetorno } from './EternoRetorno.js';
import { NoiteSemFim } from './NoiteSemFim.js';
import { RelogioDoSol } from './RelogioDoSol.js';

/** A classe de cada forma desperta, pela fusão. */
export const FORMAS = {
  tornado: CoracaoDoIncendio, choque: Solsticio, enguias: Leviata, sentenca: JuizoFinal, vazio: HorizonteFinal,
  tumular: ReiDosTumulos, instante: HoraPartida, martirio: CemVelas, trono: JardimDoRei, rio: DoisRios,
  magma: CaldeiraViva, bosque: MaeDaMata, marCongelado: InvernoInteiro, cerca: TeiaPolar, adiado: UltimoTrovao, exercito: CargaDosSeculos, eclipse: EclipseTotal, revoada: AveDaAlvorada, foices: LuasCeifadoras, furia: InfernoRubro,
  farol: CostaEmChamas, geiser: FendaFervente, glaciar: GargantaBranca, guarda: NauDosAfogados, ferro: EstrelaDeFerro, batimento: LinhaDaVida, moncao: CeuFechado, retrocesso: EternoRetorno, bando: NoiteSemFim, meioDia: RelogioDoSol,
};
