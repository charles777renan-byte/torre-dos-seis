import { dadosDoPoder } from '../sistemas/cartas.js';
import { prepararFusao } from '../arte/efeitosDeFusaoRefeita.js';
import { prepararDesperta } from '../arte/efeitosDespertos.js';
import { FORMAS } from '../despertas/index.js';
import { DancaDasBrasas } from './DancaDasBrasas.js';
import { LaminaContida } from './LaminaContida.js';
import { PassoRelampago } from './PassoRelampago.js';
import { EspiralGemea } from './EspiralGemea.js';
import { Sequito } from './Sequito.js';
import { OndaConcentrada } from './OndaConcentrada.js';
import { TornadoFlamejante } from './TornadoFlamejante.js';
import { CercaSupercondutora } from './CercaSupercondutora.js';
import { Eclipse } from './Eclipse.js';
import { ChoqueTermico } from './ChoqueTermico.js';
import { DancaDoTrovao } from './DancaDoTrovao.js';
import { PiraNegra } from './PiraNegra.js';
import { FarolSolar } from './FarolSolar.js';
import { CoroaDeGranizo } from './CoroaDeGranizo.js';
import { GuardaAbissal } from './GuardaAbissal.js';
import { Prisma } from './Prisma.js';
import { PassoDoTrovao } from './PassoDoTrovao.js';
import { LegiaoVoltaica } from './LegiaoVoltaica.js';
import { SentencaCeleste } from './SentencaCeleste.js';
import { BocaDoVazio } from './BocaDoVazio.js';
import { RevoadaClara } from './RevoadaClara.js';
import { GuardaDePedra } from './GuardaDePedra.js';
import { MareViva } from './MareViva.js';
import { CoracaoDeMagma } from './CoracaoDeMagma.js';
import { Glaciar } from './Glaciar.js';
import { FerroMagnetico } from './FerroMagnetico.js';
import { TempestadeDeAreia } from './TempestadeDeAreia.js';
import { GolemTumular } from './GolemTumular.js';
import { Obelisco } from './Obelisco.js';
import { Geiser } from './Geiser.js';
import { MarCongelado } from './MarCongelado.js';
import { EnguiasDeRaio } from './EnguiasDeRaio.js';
import { Moncao } from './Moncao.js';
import { Abismo } from './Abismo.js';
import { ArcoIris } from './ArcoIris.js';
import { BosqueFaminto } from './BosqueFaminto.js';
import { LancaCarmesim } from './LancaCarmesim.js';
import { RelogioPartido } from './RelogioPartido.js';
import { FuriaRubra } from './FuriaRubra.js';
import { RosaDeRubi } from './RosaDeRubi.js';
import { Batimento } from './Batimento.js';
import { DancaDasFoices } from './DancaDasFoices.js';
import { BandoNoturno } from './BandoNoturno.js';
import { Martirio } from './Martirio.js';
import { TronoDeEspinhos } from './TronoDeEspinhos.js';
import { MareRubra } from './MareRubra.js';
import { BrasaEterna } from './BrasaEterna.js';
import { InstanteZero } from './InstanteZero.js';
import { TrovaoAdiado } from './TrovaoAdiado.js';
import { Retrocesso } from './Retrocesso.js';
import { ExercitoDeOntem } from './ExercitoDeOntem.js';
import { MeioDia } from './MeioDia.js';
import { EraDePedra } from './EraDePedra.js';
import { RioCircular } from './RioCircular.js';
import { DividaDeSangue } from './DividaDeSangue.js';
import { Estopim } from '../tecnicas/Estopim.js';
import { ChuteElastico } from '../tecnicas/ChuteElastico.js';
import { MilLascas } from '../tecnicas/MilLascas.js';
import { TiroDeMoeda } from '../tecnicas/TiroDeMoeda.js';
import { CadernoDeNomes } from '../tecnicas/CadernoDeNomes.js';
import { DistanciaInfinita } from '../tecnicas/DistanciaInfinita.js';
import { Devolucao } from '../tecnicas/Devolucao.js';
import { VentoContrario } from '../tecnicas/VentoContrario.js';
import { VotoDeGelo } from '../tecnicas/VotoDeGelo.js';
import { AdagasFarol } from '../tecnicas/AdagasFarol.js';
import { Devorar } from '../tecnicas/Devorar.js';
import { ArsenalCeleste } from '../tecnicas/ArsenalCeleste.js';

export const CLASSES = {
  DancaDasBrasas, LaminaContida, PassoRelampago, EspiralGemea, Sequito, OndaConcentrada,
  TornadoFlamejante, CercaSupercondutora, Eclipse, ChoqueTermico, DancaDoTrovao, PiraNegra, FarolSolar,
  CoroaDeGranizo, GuardaAbissal, Prisma, PassoDoTrovao, LegiaoVoltaica,
  SentencaCeleste, BocaDoVazio, RevoadaClara,
  GuardaDePedra, MareViva,
  CoracaoDeMagma, Glaciar, FerroMagnetico, TempestadeDeAreia, GolemTumular, Obelisco,
  Geiser, MarCongelado, EnguiasDeRaio, Moncao, Abismo, ArcoIris, BosqueFaminto,
  LancaCarmesim, RelogioPartido, FuriaRubra, RosaDeRubi, Batimento, DancaDasFoices, BandoNoturno, Martirio, TronoDeEspinhos, MareRubra,
  BrasaEterna, InstanteZero, TrovaoAdiado, Retrocesso, ExercitoDeOntem, MeioDia, EraDePedra, RioCircular, DividaDeSangue,
  Estopim, ChuteElastico, MilLascas, TiroDeMoeda, CadernoDeNomes, DistanciaInfinita,
  Devolucao, VentoContrario, VotoDeGelo, AdagasFarol, Devorar, ArsenalCeleste,
};

/** "acordada": na forma desperta, que tem a própria classe. */
export function criarPoder(cena, id, acordada = false) {
  const dados = dadosDoPoder(id);
  prepararFusao(cena, id);
  if (acordada) prepararDesperta(cena, id);
  return Object.assign(new (acordada ? FORMAS[id] : CLASSES[dados.classe])(cena, dados, id), { id, acordada });
}
