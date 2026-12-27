import { EMBLEMAS, NIVEIS_DE_EMBLEMA } from '../dados/emblemas.js';
import { PODERES } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';
import { RELIQUIAS } from '../dados/reliquias.js';

/** Quantos emblemas Asahi já pode escolher e ainda não escolheu. */
export function emblemasDevidos(estado) {
  return NIVEIS_DE_EMBLEMA.filter((n) => estado.nivel >= n).length - Object.keys(estado.emblemas).length;
}

/** O que cada emblema precisa lembrar durante a partida. */
const INICIO = {
  andarilho: () => ({ forca: 0, parada: 0 }),
  raiz: () => ({ parada: 0 }),
  ceifador: () => ({ abates: 0, bonus: 0 }),
  sanguessuga: () => ({ abates: 0 }),
};

export function aprenderEmblema(estado, id) { estado.emblemas[id] = INICIO[id]?.() ?? {}; }

/** Avança o que depende de correr ou parar. */
export function avancarEmblemas(emblemas, dt, parada) {
  const { andarilho, raiz } = emblemas;
  if (andarilho) {
    andarilho.parada = parada ? andarilho.parada + dt : 0;
    if (!parada) andarilho.forca = Math.min(1, andarilho.forca + dt / EMBLEMAS.andarilho.encher);
    else if (andarilho.parada > EMBLEMAS.andarilho.tolerancia) andarilho.forca = 0;
  }
  if (raiz) raiz.parada = parada ? raiz.parada + dt : 0;
}

export const enraizada = (emblemas) => (emblemas.raiz?.parada ?? 0) >= EMBLEMAS.raiz.espera;

/** Aplica aos atributos do instante o que muda a cada quadro. */
export function emblemasNoInstante(emblemas, atuais) {
  const { andarilho, ceifador } = emblemas;
  if (andarilho) atuais.dano *= 1 + EMBLEMAS.andarilho.dano * andarilho.forca;
  if (ceifador) atuais.dano *= 1 + ceifador.bonus / 100;
  if (enraizada(emblemas)) { atuais.dano *= 1 + EMBLEMAS.raiz.dano; atuais.area *= 1 + EMBLEMAS.raiz.area; }
}

/** Conta o abate. Devolve quanto curar. */
export function abateNosEmblemas({ ceifador, sanguessuga }) {
  if (ceifador && ++ceifador.abates >= EMBLEMAS.ceifador.abates) {
    ceifador.abates = 0;
    ceifador.bonus = Math.min(EMBLEMAS.ceifador.maximo, ceifador.bonus + 1);
  }
  if (!sanguessuga || ++sanguessuga.abates < EMBLEMAS.sanguessuga.abates) return 0;
  sanguessuga.abates = 0;
  return EMBLEMAS.sanguessuga.cura;
}

export function golpeNosEmblemas({ ceifador }) {
  if (ceifador) ceifador.bonus = Math.max(0, ceifador.bonus - EMBLEMAS.ceifador.perde);
}

/** Com o Sanguessuga, as Fontes curam metade. */
export const parteDaFonte = (emblemas) => (emblemas.sanguessuga ? EMBLEMAS.sanguessuga.resto : 1);

const sobEfeito = (e) => e.preso > 0 || e.queima > 0 || e.lento > 0 || e.molhado > 0 || e.tonto > 0;

/** Quanto os emblemas mudam o dano desta fonte neste alvo. */
export function forcaDosEmblemas(emblemas, fonte, e, critico) {
  let f = 1;
  const poder = PODERES[fonte] ?? FUSOES[fonte];
  if (emblemas.invocador && poder) f *= RELIQUIAS.marionete.fontes.includes(fonte) ? 1 + EMBLEMAS.invocador.dano : 1 - EMBLEMAS.invocador.resto;
  if (emblemas.forjador && PODERES[fonte]) f *= 1 - EMBLEMAS.forjador.resto;
  if (emblemas.carrasco) f *= e.elite || e.tipo.chefe ? 1 + EMBLEMAS.carrasco.dano : 1 - EMBLEMAS.carrasco.resto;
  if (emblemas.alquimista) f *= sobEfeito(e) ? 1 + EMBLEMAS.alquimista.dano : 1 - EMBLEMAS.alquimista.resto;
  if (emblemas.falcao && !critico) f *= 1 - EMBLEMAS.falcao.resto;
  return f;
}
