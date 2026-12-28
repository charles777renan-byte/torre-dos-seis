// O Andar do Dia: o que a data escolhe, os sorteios que se repetem em toda tentativa e o que fica salvo. As regras estão em dados/dia.js.
import { PREMIO_DO_DIA, REGRAS, REGRAS_DO_DIA } from '../dados/dia.js';
import { BLOCOS, blocoCompleto } from '../dados/andares/index.js';
import { HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { ESPECIAIS, especiaisDe } from '../dados/especiais.js';
import { blocoAberto } from './mapa.js';

const DATA = /^\d{4}-\d{2}-\d{2}$/;

/** O dia de quem joga, pelo relógio do computador: '2026-12-28'. */
export function hoje(agora = new Date()) {
  const dois = (n) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${dois(agora.getMonth() + 1)}-${dois(agora.getDate())}`;
}

// ---------- A sorte de cada dia ----------

/** Uma palavra vira sempre o mesmo número. */
function numero(palavra) {
  let h = 2166136261;
  for (const c of palavra) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Uma fila de sorteios de 0 a 1 que sai igual para a mesma palavra. */
export function filaDe(palavra) {
  let s = numero(palavra);
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A sorte de um assunto num andar inteiro. Fora do Andar do Dia, é a de sempre. */
export const sorteDoAndar = (estado, assunto) => (estado.dia ? filaDe(`${estado.dia.data}:${assunto}:${estado.andar}`) : Math.random);

/** A sorte da próxima vez deste assunto na subida: a 3ª mão de cartas do dia é a mesma em qualquer tentativa que chegou nela do mesmo jeito. */
export function sorteDoDia(estado, assunto) {
  if (!estado.dia) return Math.random;
  const { data, vezes } = estado.dia;
  vezes[assunto] = (vezes[assunto] ?? 0) + 1;
  return filaDe(`${data}:${assunto}:${vezes[assunto]}`);
}

// ---------- O que a data escolhe ----------

/** Quem tem o maior número do dia. Abrir um bloco ou soltar um herói só muda a escolha se o novo ganhar. */
const escolher = (data, assunto, ids) => ids.reduce((a, b) => (numero(`${data}:${assunto}:${b}`) > numero(`${data}:${assunto}:${a}`) ? b : a));
const campos = (id) => Object.keys({ ...REGRAS[id].torre, ...REGRAS[id].heroi });

function sortearDia(p, data) {
  const bloco = escolher(data, 'bloco', Object.keys(BLOCOS).filter((id) => blocoCompleto(id) && blocoAberto(p, id)));
  const heroi = escolher(data, 'heroi', JOGAVEIS.filter((id) => id === HEROI_PADRAO || p.herois[id]));
  const aperta = escolher(data, 'aperta', Object.keys(REGRAS_DO_DIA.aperta));
  // As duas nunca mexem na mesma coisa.
  const ajuda = escolher(data, 'ajuda', Object.keys(REGRAS_DO_DIA.ajuda).filter((id) => !campos(id).some((c) => campos(aperta).includes(c))));
  return { data, bloco, heroi, regras: [aperta, ajuda] };
}

/** tentado: o dia da última tentativa, congelado como ela o viu. pago: a data da última vitória que rendeu prêmio. */
export const diasNovos = () => ({ tentado: null, pago: '' });

const regrasCertas = (r) => Array.isArray(r) && r.length === 2 && Object.hasOwn(REGRAS_DO_DIA.aperta, r[0]) && Object.hasOwn(REGRAS_DO_DIA.ajuda, r[1]);

/** "p" é o progresso já lido: um dia com bloco fechado ou herói preso não vale. */
export function lerDias(lidos, p) {
  const d = diasNovos();
  if (typeof lidos?.pago === 'string' && DATA.test(lidos.pago)) d.pago = lidos.pago;
  const t = lidos?.tentado;
  if (t && DATA.test(t.data) && regrasCertas(t.regras) && Object.hasOwn(BLOCOS, t.bloco) && blocoAberto(p, t.bloco) && (t.heroi === HEROI_PADRAO || p.herois[t.heroi])) {
    const conta = (v) => (Number.isFinite(v) && v > 0 ? Math.floor(v) : 0);
    d.tentado = { data: t.data, bloco: t.bloco, heroi: t.heroi, regras: [...t.regras], tentativas: conta(t.tentativas), melhor: conta(t.melhor) };
  }
  return d;
}

/** O Andar do Dia nesta data, com as tentativas e o melhor tempo. "pago": o prêmio dele já saiu. */
export function diaDe(p, data = hoje()) {
  const t = p.dias.tentado;
  return { tentativas: 0, melhor: 0, ...(t?.data === data ? t : sortearDia(p, data)), pago: p.dias.pago >= data };
}

/** Uma tentativa começou: o dia fica como está, mesmo que a torre se abra mais daqui a pouco. */
export function tentarDia(p, data = hoje()) {
  const { pago, ...d } = diaDe(p, data);
  p.dias.tentado = { ...d, tentativas: d.tentativas + 1 };
  return true;
}

/** A habilidade com que se sobe: a escolhida na Preparação, se é este o herói de lá; senão, a que só ele tem. */
export const especialDoDia = (p, heroi) => (p.heroi === heroi ? p.especial : especiaisDe(heroi).find((id) => ESPECIAIS[id].dono === heroi) ?? p.especial);

// ---------- Na subida ----------

/** O que a subida leva do dia. */
export const levarDia = ({ data, bloco, regras }) => ({ data, bloco, regras: [...regras], vezes: {} });

/** Lê o de uma subida guardada, ou null. */
export function voltarDia(d) {
  if (!d || !DATA.test(d.data) || !Object.hasOwn(BLOCOS, d.bloco) || !regrasCertas(d.regras)) return null;
  return { ...levarDia(d), vezes: Object.fromEntries(Object.entries(d.vezes ?? {}).filter(([, n]) => Number.isInteger(n) && n > 0)) };
}

const valores = (estado, lado, campo) => (estado?.dia ? estado.dia.regras.map((id) => REGRAS[id][lado]?.[campo]).filter((v) => v !== undefined) : []);
/** Soma de um número entre as regras do dia que mexem em quem sobe: 0 se nenhuma. */
export const doDia = (estado, campo) => valores(estado, 'heroi', campo).reduce((s, v) => s + v, 0);
/** O valor de uma regra que mexe na torre, ou "sem". */
export const daTorreNoDia = (estado, campo, sem) => valores(estado, 'torre', campo)[0] ?? sem;

/** A subida venceu o bloco do dia? */
export const venceuODia = (estado) => Boolean(estado.dia) && estado.vencidos >= BLOCOS[estado.dia.bloco].ate - BLOCOS[estado.dia.bloco].de + 1;
/** O prêmio que esta subida ainda tem a receber. */
export const premioDoDia = (p, estado) => (venceuODia(estado) && estado.dia.data > p.dias.pago ? PREMIO_DO_DIA : 0);

/** A subida do dia acabou: marca o prêmio e o melhor tempo. */
export function fecharDia(p, estado) {
  if (!venceuODia(estado)) return;
  const { data } = estado.dia;
  if (data > p.dias.pago) p.dias.pago = data;
  const t = p.dias.tentado;
  if (t?.data === data) t.melhor = Math.min(t.melhor || Infinity, Math.max(1, Math.floor(estado.tempo)));
}
