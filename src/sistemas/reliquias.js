import { RELIQUIAS, LIMITE_DE_RELIQUIAS } from '../dados/reliquias.js';
import { PODERES } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';

/** O que cada relíquia precisa lembrar durante a partida. */
const INICIO = {
  sapato: () => ({ andado: 0 }),
  pedra: () => ({ parada: 0, espera: 0, escudo: false }),
  metronomo: () => ({ relogio: RELIQUIAS.metronomo.intervalo, ativo: 0 }),
  colar: () => ({ abates: 0 }),
  calice: () => ({ escudo: 0 }),
  duasFaces: () => ({ elites: 0 }),
};

export const cheia = (estado) => Object.keys(estado.reliquias).length >= LIMITE_DE_RELIQUIAS + (estado.equipamento?.espacosDeReliquia ?? 0);

/** Ela já pode sair? As de Otto e as de Haldo esperam eles voltarem para a Vila. */
export const solta = (estado, id) => !RELIQUIAS[id].morador || Boolean(estado.vila?.moradores[RELIQUIAS[id].morador]);

/** Duas relíquias que você ainda não carrega. */
export function sortearReliquias(estado, sorte = Math.random, quantas = 2) {
  const livres = Object.keys(RELIQUIAS).filter((id) => !estado.reliquias[id] && solta(estado, id));
  const cartas = [];
  while (cartas.length < quantas && livres.length) cartas.push({ tipo: 'reliquia', id: livres.splice(Math.floor(sorte() * livres.length), 1)[0], nivel: 0 });
  return cartas;
}

/** Guarda a relíquia. Com os espaços cheios, "sai" diz qual deixa o lugar. */
export function guardarReliquia(estado, id, sai = null) {
  if (sai) delete estado.reliquias[sai];
  if (cheia(estado) || estado.reliquias[id]) return false;
  estado.reliquias[id] = INICIO[id]?.() ?? {};
  return true;
}

/** Quanto as relíquias aumentam o dano desta fonte neste alvo. */
export function forcaDasReliquias(reliquias, fonte, e, reforco = 0) {
  let f = 1;
  if (reliquias.geada && (e.preso > 0 || e.lento > 0)) f += RELIQUIAS.geada.dano * (1 + reforco);
  if (reliquias.marionete && RELIQUIAS.marionete.fontes.includes(fonte)) f += RELIQUIAS.marionete.dano * (1 + reforco);
  return f;
}

/** Espelho Rachado: junta o que cada inimigo levou de fusões. A conta cai de uma vez, meio segundo depois do primeiro golpe. */
export function refletir(reflexos, e, valor, fonte) {
  if (!FUSOES[fonte]) return;
  const r = reflexos.get(e);
  if (r && r.serie === e.serie) { r.dano += valor * RELIQUIAS.espelho.parte; r.fonte = fonte; }
  else reflexos.set(e, { serie: e.serie, dano: valor * RELIQUIAS.espelho.parte, fonte, falta: RELIQUIAS.espelho.atraso });
}

export const ehDeFogo = (fonte) => fonte === 'fogo' ? Boolean(PODERES.fogo) : Boolean(FUSOES[fonte]?.par.includes('fogo'));

/** Conta o abate no Colar. Devolve quanto curar. */
export function contarNoColar(reliquias) {
  const c = reliquias.colar;
  if (!c || ++c.abates < RELIQUIAS.colar.abates) return 0;
  c.abates = 0;
  return RELIQUIAS.colar.cura;
}

/** Pedra do Sono: monta o escudo enquanto Asahi descansa. Devolve true quando ele surge. */
export function avancarPedra(p, dt, parada) {
  if (!p || p.escudo) return false;
  p.espera = Math.max(0, p.espera - dt);
  p.parada = parada ? p.parada + dt : 0;
  if (p.espera > 0 || p.parada < RELIQUIAS.pedra.parada) return false;
  p.escudo = true;
  return true;
}

/** Gasta o escudo, se houver. */
export function gastarEscudo(p) {
  if (!p?.escudo) return false;
  Object.assign(p, { escudo: false, espera: RELIQUIAS.pedra.recarga, parada: 0 });
  return true;
}

/** Cálice Escuro: guarda a cura que não coube. */
export function encherCalice(c, sobrou) { if (c && sobrou > 0) c.escudo = Math.min(RELIQUIAS.calice.maximo, c.escudo + sobrou); }

/** O escudo do Cálice leva o golpe antes da vida. Devolve o que ainda passa. */
export function gastarCalice(c, dano) {
  if (!c || c.escudo <= 0) return dano;
  const segura = Math.min(c.escudo, dano);
  c.escudo -= segura;
  return dano - segura;
}

/** Vela Invertida: acesa enquanto a vida está baixa. */
export const velaAcesa = ({ reliquias, vida }, vidaMax) => Boolean(reliquias.vela) && vida > 0 && vida < vidaMax * RELIQUIAS.vela.vida;
/** Muda "atuais" no lugar. */
export function reliquiasNoInstante(estado, atuais, vidaMax) { if (velaAcesa(estado, vidaMax)) atuais.area *= 1 + RELIQUIAS.vela.area; }

/** Moeda de Duas Faces: conta o elite. Devolve true quando ele vale uma carta. */
export function contarNaMoeda(m) {
  if (!m || ++m.elites < RELIQUIAS.duasFaces.abates) return false;
  m.elites = 0;
  return true;
}

/** Metrônomo: devolve true no instante em que começa a acelerar. */
export function avancarAmpulheta(m, dt) {
  if (!m) return false;
  m.ativo = Math.max(0, m.ativo - dt);
  if ((m.relogio -= dt) > 0) return false;
  m.relogio += RELIQUIAS.metronomo.intervalo;
  m.ativo = RELIQUIAS.metronomo.duracao;
  return true;
}
