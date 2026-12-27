import { AMULETOS } from '../dados/amuletos.js';
import { TRACOS } from '../dados/tracos.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { ESQUIVA } from '../dados/movimento.js';
import { doPacto } from './pactos.js';
import { guardaDasHerancas } from './herancas.js';
import { espacosDePoder } from './equipamentos.js';
import { JOGADOR } from '../dados/jogador.js';
import { HEROIS } from '../dados/herois.js';
import { BRILHO, LUME } from '../dados/rupturas.js';

/** Junta amuletos, cartas de reserva e emblemas nos atributos finais. */
export function calcularAtributos(estado) {
  const a = { dano: 1, velocidade: 1, recarga: 1, area: 1, vidaMax: 0, coleta: 1 };
  for (const [id, nivel] of Object.entries(estado.amuletos)) {
    a[AMULETOS[id].atributo] += AMULETOS[id].valor * nivel;
  }
  const q = estado.equipamento;
  const heroi = HEROIS[estado.heroi];
  const { vidro, muralha, invocador, falcao, alquimista, eremita } = estado.emblemas;
  const pacto = (campo) => doPacto(estado, campo);
  const vazios = eremita ? Math.max(0, espacosDePoder(estado) - Object.keys(estado.poderes).length) : 0;
  const { lumes = 0, brilhos = 0 } = estado;
  const corpo = heroi.vida + a.vidaMax + estado.extras.vidaMax + q.vidaMax + (vidro ? EMBLEMAS.vidro.vidaMax : 0) + (muralha ? EMBLEMAS.muralha.vidaMax : 0) + pacto('vidaMax') + BRILHO.vidaMax * brilhos;
  return {
    dano: (a.dano + estado.extras.dano + (estado.tracos.teimosia?.vezes ?? 0) * TRACOS.teimosia.dano)
      * (vidro ? 1 + EMBLEMAS.vidro.dano : 1) * (muralha ? 1 - EMBLEMAS.muralha.resto : 1)
      * (1 + EMBLEMAS.eremita.dano * vazios) * (1 + q.dano) * (1 + pacto('dano'))
      * (1 + LUME.dano * lumes) * (1 + BRILHO.dano * brilhos), // fatores próprios, fora da soma dos amuletos
    velocidade: heroi.velocidade * a.velocidade * (1 + q.velocidade) * (muralha ? 1 - EMBLEMAS.muralha.velocidade : 1) * (1 + pacto('velocidade')),
    recarga: a.recarga * (1 + q.recarga) * (1 - EMBLEMAS.eremita.recarga * vazios) * (1 + pacto('recarga')),
    area: a.area * (1 + q.area) * (1 + pacto('area')),
    vidaMax: Math.max(20, lumes ? Math.round(corpo * (1 + LUME.vida * lumes)) : corpo), // a tela escreve o número como ele é
    coleta: JOGADOR.raioColeta * a.coleta * (1 + q.coleta) * (1 + pacto('coleta')),
    defesa: (muralha ? 1 - EMBLEMAS.muralha.defesa : 1) * (1 + q.defesa) * guardaDasHerancas(estado) * (1 + pacto('defesa')), // multiplica o dano recebido
    esquiva: Math.max(1, ESQUIVA.recarga + q.esquiva) * (1 - pacto('esquiva')), // segundos para esquivar de novo
    esquivas: heroi.esquivas + (q.efeitos.penas?.segunda ? 1 : 0), // quantas ela guarda
    critico: JOGADOR.chanceCritico + q.critico + (falcao ? EMBLEMAS.falcao.chance : 0) + pacto('critico'),
    forcaCritica: falcao ? EMBLEMAS.falcao.critico : JOGADOR.multiplicadorCritico,
    efeitos: alquimista ? 1 + EMBLEMAS.alquimista.dura : 1, // duração de queimar, congelar, encharcar...
    aliados: invocador ? 1 + EMBLEMAS.invocador.dura : 1, // duração de soldados, clones e golens
  };
}
