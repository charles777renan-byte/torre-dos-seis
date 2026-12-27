import { TRACOS, NIVEIS_DE_TRACO } from '../dados/tracos.js';

/** Quantos traços Asahi já pode escolher e ainda não escolheu. */
export function tracosDevidos(estado) {
  return NIVEIS_DE_TRACO.filter((n) => estado.nivel >= n).length - Object.keys(estado.tracos).length;
}

/** O que cada traço precisa lembrar durante a partida. */
const INICIO = {
  teimosia: () => ({ vezes: 0, espera: 0 }),
  olhar: () => ({}),
  refaz: () => ({ calma: 0 }),
  golpeUnico: () => ({ abates: 0 }),
  presenca: () => ({ espera: 2 }),
  chamado: () => ({ espera: 5, missao: null }),
  golpeVisto: () => ({ vistos: {} }),
  clarao: () => ({}),
  marcha: () => ({ resta: 0 }),
  exagero: () => ({ espera: TRACOS.exagero.estreia, lento: 0 }),
  analise: () => ({}),
  sombraFiel: () => ({}),
};

export function aprenderTraco(estado, id) { estado.tracos[id] = INICIO[id](); }

/** Avança o que depende de tempo. Devolve os acontecimentos, para a cena mostrar. */
export function avancarTracos(tracos, dt, sorte = Math.random) {
  const fatos = [];
  const { teimosia, refaz, presenca, chamado, marcha, exagero } = tracos;
  if (marcha?.resta > 0) marcha.resta -= dt;
  if (teimosia) teimosia.espera = Math.max(0, teimosia.espera - dt);
  if (refaz && (refaz.calma += dt) >= TRACOS.refaz.espera) fatos.push('refaz');
  if (presenca && (presenca.espera -= dt) <= 0) fatos.push('presenca');
  if (exagero) {
    if (exagero.lento > 0) exagero.lento -= dt;
    if ((exagero.espera -= dt) <= 0) fatos.push('exagero');
  }
  if (chamado) {
    const m = chamado.missao;
    if (m) {
      if (m.feito >= m.meta) { chamado.missao = null; chamado.espera = TRACOS.chamado.intervalo; fatos.push('cumprida'); }
      else if ((m.falta -= dt) <= 0) { chamado.missao = null; chamado.espera = TRACOS.chamado.intervalo; fatos.push('perdida'); }
    } else if ((chamado.espera -= dt) <= 0) {
      const { missoes } = TRACOS.chamado;
      const tipos = Object.keys(missoes);
      const tipo = tipos[Math.floor(sorte() * tipos.length)];
      chamado.missao = { tipo, meta: missoes[tipo].meta, falta: missoes[tipo].tempo, feito: 0 };
      fatos.push('missao');
    }
  }
  return fatos;
}

export function contarAbate(tracos) {
  if (tracos.golpeUnico) tracos.golpeUnico.abates++;
  const m = tracos.chamado?.missao;
  if (m && m.tipo !== 'colheita') m.feito++;
}

export function contarCristais(tracos, quantos) {
  const m = tracos.chamado?.missao;
  if (m?.tipo === 'colheita') m.feito += quantos;
}

/** Marcha Alta e o cansaço do Exagero mexem nos atributos do instante. */
export function tracosNoInstante({ marcha, exagero }, atuais) {
  if (marcha?.resta > 0) {
    atuais.velocidade *= 1 + TRACOS.marcha.velocidade;
    atuais.recarga *= 1 - TRACOS.marcha.recarga;
  }
  if (exagero?.lento > 0) atuais.velocidade *= 1 - TRACOS.exagero.velocidade;
}

/** O nome de quem bateu, para o Golpe Já Visto lembrar dele. */
const quemBateu = (causa) => causa?.nome ?? String(causa);

/** Quanto do golpe ainda passa, para quem já conhece este inimigo. */
export const jaVisto = ({ golpeVisto }, causa) => (golpeVisto ? 1 - TRACOS.golpeVisto.menos * Math.min(TRACOS.golpeVisto.vezes, golpeVisto.vistos[quemBateu(causa)] ?? 0) : 1);

/** O golpe entrou: da próxima vez, ele dói menos. */
export function lembrarGolpe({ golpeVisto }, causa) {
  if (!golpeVisto) return;
  const quem = quemBateu(causa);
  golpeVisto.vistos[quem] = Math.min(TRACOS.golpeVisto.vezes, (golpeVisto.vistos[quem] ?? 0) + 1);
}

/** Análise: anota mais uma fonte de dano em "e". Devolve true quando ele acaba de ficar exposto. */
export function analisar({ analise }, e, fonte) {
  if (!analise || e.exposto) return false;
  e.fontes ??= [];
  if (!e.fontes.includes(fonte)) e.fontes.push(fonte);
  e.exposto = e.fontes.length >= TRACOS.analise.fontes;
  return e.exposto;
}

/** Chance de ignorar o golpe por completo. */
export const desviou = (tracos, sorte = Math.random) => Boolean(tracos.olhar) && sorte() < TRACOS.olhar.chance;

/** Depois de um golpe que entrou. Devolve true se a Teimosia acendeu. */
export function contarGolpe(estado, vidaMax) {
  const { teimosia, refaz, chamado } = estado.tracos;
  if (refaz) refaz.calma = 0;
  if (chamado?.missao?.tipo === 'intacta') chamado.missao.feito = 0;
  const t = TRACOS.teimosia;
  if (!teimosia || estado.vida <= 0 || estado.vida >= vidaMax * t.limite || teimosia.espera > 0 || teimosia.vezes >= t.vezes) return false;
  teimosia.vezes++;
  teimosia.espera = t.intervalo;
  return true;
}

/** Se o Golpe Final está pronto, gasta-o e devolve o dano; senão, 0. */
export function soltarGolpeUnico(tracos, dano) {
  const g = tracos.golpeUnico;
  const d = TRACOS.golpeUnico;
  if (!g || g.abates < d.abates) return 0;
  g.abates = 0;
  return Math.max(d.minimo, dano) * d.vezes;
}
