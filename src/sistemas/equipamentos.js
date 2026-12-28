import { moedasDosPactos } from './pactos.js';
import { moedasDasMissoes } from './missoes.js';
import { moedasDaProvacao } from './provacoes.js';
import { MODELOS, EFEITOS, RARIDADES, RARIDADE_MAXIMA, RARO, EPICO, LENDARIO, MITICO, UNICO, VIVA, SORTE_PROTEGIDA, NASCIDAS_MITICAS, NIVEL_MAX_PECA, POR_NIVEL, CUSTO_DO_NIVEL, PECAS_DA_FORJA, LIMITE_DE_PECAS, CHANCES, EXTRAS, ESPACOS, INICIAIS, MOEDAS, CONJUNTOS, COMBINA } from '../dados/equipamentos.js';
import { ESPACOS_DE_PODER } from '../dados/jogador.js';
import { PODERES } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';
import { BLOCOS } from '../dados/andares/index.js';
import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { ESPECIAIS } from '../dados/especiais.js';
import { TECNICAS } from '../dados/tecnicas.js';

// Uma peça guardada: { n: número dela, modelo, raridade: 0 a 7, nivel: 1 a 10, extra: atributo sorteado, trancada }
// "p" é o progresso salvo: { moedas, pecas, equipado: { asahi: { cajado, manto, luvas }, nagi: … }, azar: ofertas seguidas sem Épico }.

const DE_UNIDADE = new Set(['sorteios', 'banimentos', 'espacosDeReliquia', 'batidas']);
const sortear = (lista, sorte) => lista[Math.floor(sorte() * lista.length)];

// ---------- O que uma peça faz ----------

const doNivel = (nivel) => 1 + POR_NIVEL * (nivel - 1);
const feitaAMao = (q) => q.raridade >= UNICO;
/** Quanto a peça viva cresceu com os chefes vencidos na partida. */
const daVida = (raridade, chefes) => (raridade === MITICO ? 1 + Math.min(VIVA.maximo, VIVA.porChefe * chefes) : 1);

/** Força do efeito próprio, ou 0 se a peça ainda não o tem. Um Épico de nível 1 vale 1. */
export const forcaDoEfeito = ({ raridade, nivel }, chefes = 0) => (raridade < EPICO ? 0 : (RARIDADES[raridade].forca / RARIDADES[EPICO].forca) * doNivel(nivel) * daVida(raridade, chefes));

/** Extras que cabem num modelo: nem repetem o que ele dá, nem só anulam o que ele cobra. */
export const extrasPara = (modelo) => Object.keys(EXTRAS).filter((k) => ![...MODELOS[modelo].ganha, ...MODELOS[modelo].paga].some(([o]) => o === k));

/** Valores de uma peça no nível e na raridade dela: listas de [o quê, quanto]. */
export function valoresDaPeca({ modelo, raridade, nivel, extra }, chefes = 0) {
  const m = MODELOS[modelo];
  const r = RARIDADES[raridade];
  const cresce = r.forca * doNivel(nivel) * daVida(raridade, chefes);
  const valor = (v, vezes) => (Array.isArray(v) ? v[raridade] : v * vezes);
  return {
    ganha: m.ganha.map(([k, v]) => [k, valor(v, cresce)]).filter(([, v]) => v),
    paga: m.paga.map(([k, v]) => [k, valor(v, r.preco)]).filter(([, v]) => v),
    extra: extra ? [extra, EXTRAS[extra] * cresce] : null,
  };
}

/** Soma das peças equipadas. Sem peças, tudo é neutro. "efeitos" diz a força do efeito próprio de cada uma. */
export function bonusDe(pecas = [], chefes = 0) {
  const b = { elementos: {}, outros: 0, dano: 0, velocidade: 0, area: 0, recarga: 0, critico: 0, coleta: 0, vidaMax: 0, esquiva: 0, regenera: 0, defesa: 0, mana: 0, reliquias: 0, sorteios: 0, banimentos: 0, espacosDeReliquia: 0, batidas: 0, golpe: 0, despertar: 0, fogoNoChao: 0, longe: 0, frio: 0, embalo: 0, efeitos: {}, conjunto: conjuntoDe(pecas) };
  for (const peca of pecas) {
    const { ganha, paga, extra } = valoresDaPeca(peca, chefes);
    if (peca.raridade >= EPICO) b.efeitos[peca.modelo] = { forca: forcaDoEfeito(peca, chefes), segunda: peca.raridade >= LENDARIO && peca.raridade < UNICO };
    for (const [k, v] of [...ganha, ...paga, ...(extra ? [extra] : [])]) {
      if (k === 'elementos') for (const e of MODELOS[peca.modelo].elementos) b.elementos[e] = (b.elementos[e] ?? 0) + v;
      else b[k] += v;
    }
  }
  b.vidaMax = Math.round(b.vidaMax);
  return b;
}

/** Quantas peças de herói há entre estas, e se são três Raras ou melhores. */
export function conjuntoDe(pecas) {
  const dele = pecas.filter((q) => MODELOS[q.modelo].dono);
  return { quantas: dele.length, tres: dele.length >= 3 && dele.every((q) => q.raridade >= RARO) };
}

/** Quantos graus o conjunto de duas peças adianta o golpe. */
export const grausAdiante = (estado) => (estado.equipamento?.conjunto?.quantas >= 2 ? CONJUNTOS[estado.heroi]?.graus ?? 0 : 0);
/** Os números do conjunto de três, ou null se ele não vale. */
export const conjuntoDeTres = (estado) => (estado.equipamento?.conjunto?.tres ? CONJUNTOS[estado.heroi] ?? null : null);

/** Espaços para magias e fusões. Uma peça Secreta abre mais um. */
export const espacosDePoder = (estado) => ESPACOS_DE_PODER + (estado.equipamento?.efeitos.quinta ? 1 : 0);

/** Quanto o cajado muda o dano desta fonte. Fusão com os dois elementos ganha tudo; com um só, metade. */
export function forcaDoEquipamento(b, fonte) {
  if (!b) return 1;
  if (PODERES[fonte]) return 1 + (b.elementos[fonte] ?? b.outros);
  const par = FUSOES[fonte]?.par;
  if (!par) return 1;
  const soma = par.reduce((s, e) => s + (b.elementos[e] ?? 0), 0);
  return 1 + (soma ? soma / 2 : b.outros);
}

// ---------- Textos ----------

const NOMES = {
  outros: 'dano das outras magias', dano: 'dano', velocidade: 'velocidade', area: 'área', recarga: 'recarga', critico: 'chance de crítico', coleta: 'raio de coleta',
  vidaMax: 'vida máxima', mana: 'mana', reliquias: 'força das relíquias', defesa: 'dano recebido', golpe: 'dano do golpe', fogoNoChao: 'duração do seu fogo no chão', longe: 'distância da esquiva', frio: 'duração da sua lentidão', embalo: 'pressa do Embalo Elétrico',
};
const segundos = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const decimal = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
const sinal = (v) => (v < 0 ? '-' : '+');
const contar = (v, um, varios) => `${sinal(v)}${Math.abs(v)} ${Math.abs(v) === 1 ? um : varios}`;

/** Uma linha de texto para [o quê, quanto]. */
export function textoDoValor([k, v], modelo) {
  if (k === 'elementos') return `+${decimal(v * 100)}% de dano com ${MODELOS[modelo].elementos.map((e) => PODERES[e].elemento).join(' e ')}`;
  if (k === 'esquiva') return `A esquiva volta ${String(Math.round(-v * 100) / 100).replace('.', ',')} s antes`;
  if (k === 'regenera') return `Sem se mover: +${String(Math.round(v * 100) / 100).replace('.', ',')} de vida por s`;
  if (k === 'sorteios') return contar(v, 'troca de cartas', 'trocas de cartas');
  if (k === 'banimentos') return contar(v, 'banimento', 'banimentos');
  if (k === 'espacosDeReliquia') return contar(v, 'espaço de relíquia', 'espaços de relíquia');
  if (k === 'batidas') return `${contar(v, 'batida', 'batidas')} no golpe`;
  if (k === 'despertar') return `O Despertar dura ${segundos(v)} s a mais`;
  if (k === 'vidaMax') return `${sinal(v)}${Math.round(Math.abs(v))} de vida máxima`;
  return `${sinal(v)}${decimal(Math.abs(v * 100))}% de ${NOMES[k]}`;
}

/** Só o número de [o quê, quanto], para comparar um nível com o seguinte. */
export function numeroDoValor([k, v]) {
  if (k === 'esquiva' || k === 'regenera') return `${String(Math.round(Math.abs(v) * 100) / 100).replace('.', ',')}${k === 'esquiva' ? ' s' : ''}`;
  if (k === 'despertar') return `+${segundos(v)} s`;
  return k === 'vidaMax' ? `${sinal(v)}${Math.round(Math.abs(v))}` : DE_UNIDADE.has(k) ? sinal(v) + Math.abs(v) : `${sinal(v)}${decimal(Math.abs(v * 100))}%`;
}

const CURTOS = {
  outros: 'nas outras magias', critico: 'de crítico', coleta: 'de coleta', reliquias: 'nas relíquias', defesa: 'de dano sofrido', vidaMax: 'de vida', esquiva: 'na esquiva', regenera: 'de cura ao parar', despertar: 'no Despertar', golpe: 'no golpe', fogoNoChao: 'no fogo do chão', longe: 'na esquiva', frio: 'na sua lentidão', embalo: 'no Embalo',
};
/** Versão de poucas letras de um valor, para painéis estreitos. */
export function resumoDoValor([k, v], modelo) {
  if (k === 'sorteios') return contar(v, 'troca de cartas', 'trocas de cartas');
  if (k === 'banimentos') return contar(v, 'banimento', 'banimentos');
  if (k === 'espacosDeReliquia') return contar(v, 'relíquia', 'relíquias');
  if (k === 'batidas') return `${contar(v, 'batida', 'batidas')} no golpe`;
  const n = k === 'esquiva' ? `-${numeroDoValor([k, v])}` : k === 'regenera' ? `+${numeroDoValor([k, v])}` : k === 'vidaMax' ? `${sinal(v)}${Math.round(Math.abs(v))}` : numeroDoValor([k, v]);
  return `${n} ${k === 'elementos' ? MODELOS[modelo].elementos.map((e) => PODERES[e].elemento).join(' e ') : CURTOS[k] ?? `de ${NOMES[k]}`}`;
}

const TITULOS = {
  outros: 'Outras magias', critico: 'Chance de crítico', coleta: 'Raio de coleta', vidaMax: 'Vida máxima', reliquias: 'Força das relíquias', defesa: 'Dano recebido',
  esquiva: 'Esquiva volta antes', regenera: 'Cura por s ao parar', sorteios: 'Trocas de cartas', banimentos: 'Banimentos', espacosDeReliquia: 'Espaços de relíquia', batidas: 'Batidas do golpe', despertar: 'Tempo do Despertar', fogoNoChao: 'Duração do fogo', longe: 'Distância da esquiva', frio: 'Duração da lentidão', embalo: 'Pressa do Embalo',
};
/** O nome de um valor sem o número, para tabelas. */
export function nomeDoValor([k], modelo) {
  if (k === 'elementos') return `Dano com ${MODELOS[modelo].elementos.map((e) => PODERES[e].elemento).join(' e ')}`;
  return TITULOS[k] ?? NOMES[k][0].toUpperCase() + NOMES[k].slice(1);
}

/** Nestes, um número menor é melhor. */
const MENOS_E_MELHOR = new Set(['defesa', 'esquiva', 'recarga']);

/**
 * O que muda ao trocar "atual" por "nova"; qualquer uma pode faltar. Só entra o que muda na tela, primeiro o que melhora:
 * { linhas: [{ nome, antes, depois, melhor }], ganha: [efeitos novos], perde: [efeitos que saem] }.
 */
export function compararPecas(atual, nova) {
  const lidos = [atual, nova].map((q) => {
    const m = new Map();
    if (!q) return m;
    const { ganha, paga, extra } = valoresDaPeca(q);
    for (const v of [...ganha, ...paga, ...(extra ? [extra] : [])]) m.set(nomeDoValor(v, q.modelo), v);
    return m;
  });
  const linhas = [...new Set([...lidos[1].keys(), ...lidos[0].keys()])].map((nome) => {
    const [a, b] = lidos.map((m) => m.get(nome));
    const [antes, depois] = [a, b].map((v) => (v ? numeroDoValor(v) : '0'));
    const sobe = (b?.[1] ?? 0) - (a?.[1] ?? 0);
    return { nome, antes, depois, melhor: MENOS_E_MELHOR.has((a ?? b)[0]) ? sobe < 0 : sobe > 0 };
  }).filter((l) => l.antes !== l.depois).sort((a, b) => b.melhor - a.melhor);
  const [tinha, tem] = [atual, nova].map((q) => (q ? donsDaPeca(q) : []));
  const sem = (lista, outra) => lista.filter((d) => !outra.some((o) => o.nome === d.nome));
  return { linhas, ganha: sem(tem, tinha), perde: sem(tinha, tem) };
}

/**
 * As frases embaixo da comparação: [{ texto, tom: 'cai', 'sobe' ou 'fraco' }]. "linhasDe" diz quantas linhas um texto ocupa.
 * Se não couberem em "cabem" linhas, os efeitos ficam só com o nome: a página inteira está em Melhorar peças.
 */
export function frasesDaTroca({ ganha, perde }, nova, sai, cabem, linhasDe) {
  // "Martelada II" não precisa ser dita quando "Martelada" vai junto.
  const nomes = (lista) => lista.filter((o) => !lista.some((x) => x !== o && o.nome === `${x.nome} II`)).map((o) => o.nome).join(' e ');
  const fixas = [sai && { tom: 'cai', texto: `Só cabe uma Única ou Secreta: ${MODELOS[sai.modelo].nome} sai.` }, perde.length && { tom: 'cai', texto: `Perde ${nomes(perde)}.` }].filter(Boolean);
  const e = EFEITOS[nova.modelo];
  const inteiras = [...fixas, ...ganha.map((o) => ({ tom: 'sobe', texto: `${o.nome}: ${o.texto}.` })), ...(nova.raridade < EPICO ? [{ tom: 'fraco', texto: `No Épico, ${e.nome}: ${e.texto}.` }] : [])];
  const soma = (lista) => lista.reduce((s, f) => s + linhasDe(f.texto), 0);
  if (soma(inteiras) <= cabem) return inteiras;
  return ganha.length ? [...fixas, { tom: 'sobe', texto: `Ganha ${nomes(ganha)}.` }] : fixas;
}

/** Efeitos que a peça tem na raridade dela: [{ nome, texto }]. */
export function donsDaPeca({ modelo, raridade }) {
  const e = EFEITOS[modelo];
  if (raridade < EPICO) return [];
  const dons = [{ nome: e.nome, texto: e.texto }];
  if (raridade >= LENDARIO && e.segunda) dons.push({ nome: `${e.nome} II`, texto: e.segunda });
  if (raridade === MITICO) dons.push({ nome: 'Peça viva', texto: `Fica ${VIVA.porChefe * 100}% mais forte a cada chefe vencido na partida, até +${VIVA.maximo * 100}%` });
  return dons;
}

/** O conjunto de um herói em palavras: { nome, icone, cor, conta, vale: 0, 2 ou 3, partes: [as duas frases] }. */
export function descreverConjunto(heroi, { quantas, tres }) {
  const c = CONJUNTOS[heroi];
  return {
    nome: c.nome, icone: c.icone, cor: c.cor, pede: c.pede, conta: `${c.nome}, ${quantas} de 3`, vale: tres ? 3 : quantas >= 2 ? 2 : 0,
    // O que se diz ao vestir a segunda e a terceira peça.
    chegou: tres ? `${c.nome} completo. ${c.tres}: ${c.texto}.` : `${c.nome}, ${quantas} de 3. ${c.duas}.`,
    partes: [`2 peças: ${c.duas}.`, `3 peças Raras ou melhores, ${c.tres}: ${c.texto}.`],
  };
}

const TABELAS = { peca: MODELOS, emblema: EMBLEMAS, fusao: FUSOES, tecnica: TECNICAS, especial: ESPECIAIS };
/** Com o que uma peça de herói rende mais: [{ tipo, id, nome, icone, cor }]. */
export const combinaCom = (modelo) => (COMBINA[modelo] ?? []).map(([tipo, id]) => {
  const d = TABELAS[tipo][id];
  return { tipo, id, icone: d.icone, cor: d.cor, nome: tipo === 'emblema' ? `Emblema: ${d.nome}` : d.nome };
});

export function descreverPeca(peca) {
  const m = MODELOS[peca.modelo];
  const r = RARIDADES[peca.raridade];
  const { ganha, paga, extra } = valoresDaPeca(peca);
  const linhas = ganha.map((v) => textoDoValor(v, peca.modelo));
  if (extra) linhas.push(textoDoValor(extra, peca.modelo));
  return { nome: m.nome, icone: m.icone, cor: r.cor, espaco: `${ESPACOS[m.espaco]}${m.dono ? ` de ${HEROIS[m.dono].nome}` : ''}`, raridade: r.nome, estrelas: peca.raridade + 1, selo: `${r.nome}, nível ${peca.nivel}`, linhas, dons: donsDaPeca(peca), preco: paga.map((v) => textoDoValor(v, peca.modelo)).join('. ') };
}

// ---------- A coleção ----------

/** Cria uma peça e guarda. Do Incomum em diante ela vem com um atributo a mais. */
export function novaPeca(p, modelo, raridade = 0, sorte = Math.random) {
  const n = p.pecas.reduce((m, q) => Math.max(m, q.n), 0) + 1;
  const peca = { n, modelo, raridade, nivel: 1, extra: RARIDADES[raridade].extra ? sortear(extrasPara(modelo), sorte) : null };
  p.pecas.push(peca);
  return peca;
}

/** O que nasce com cada herói livre. */
export function colecaoInicial(livres = [HEROI_PADRAO]) {
  const p = { moedas: 0, pecas: [], equipado: {}, azar: 0 };
  const roupa = {};
  for (const id of INICIAIS) roupa[MODELOS[id].espaco] = novaPeca(p, id).n;
  for (const h of livres) p.equipado[h] = { ...roupa };
  return p;
}

/** Moedas salvas: o que passa do limite para nele, em vez de virar zero. */
export const MOEDAS_NO_MAXIMO = 1e7;
const moedasLidas = (v) => (Number.isFinite(v) && v > 0 ? Math.min(MOEDAS_NO_MAXIMO, Math.floor(v)) : 0);

const inteiro = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;

/** A roupa de um herói, sem o que ele não pode vestir. Uma peça que é só de outro dá lugar à melhor das comuns. */
function roupaDe(p, lida, heroi) {
  const roupa = {};
  for (const espaco of Object.keys(ESPACOS)) {
    let q = p.pecas.find((x) => x.n === lida?.[espaco] && MODELOS[x.modelo].espaco === espaco);
    if (q && !podeVestir(q, heroi)) q = doEspaco(p, espaco).find((x) => !MODELOS[x.modelo].dono && !feitaAMao(x));
    if (q && feitaAMao(q) && Object.values(roupa).some((n) => feitaAMao(pecaDe(p, n)))) q = null;
    if (q) roupa[espaco] = q.n;
  }
  return roupa;
}

/**
 * Lê a coleção salva e descarta o que não faz sentido. Sem coleção, devolve a inicial.
 * "livres" são os heróis que já dá para usar. Antes, a roupa era uma só para todos: ela é copiada para cada um.
 * Quem ainda não tem roupa começa com uma cópia da de Asahi.
 */
export function lerColecao(lido, livres = [HEROI_PADRAO]) {
  if (!Array.isArray(lido?.pecas) || !lido.pecas.length) return { ...colecaoInicial(livres), moedas: moedasLidas(lido?.moedas) };
  const vistos = new Set();
  const feitas = new Set(); // Únicos e Secretos: um só de cada
  const pecas = lido.pecas.filter((q) => {
    const vale = q && Object.hasOwn(MODELOS, q.modelo) && (MODELOS[q.modelo].fixa ? q.raridade === MODELOS[q.modelo].fixa && !feitas.has(q.modelo) : inteiro(q.raridade, 0, RARIDADE_MAXIMA)) && inteiro(q.nivel, 1, NIVEL_MAX_PECA) && inteiro(q.n, 1, 1e9) && !vistos.has(q.n);
    if (vale) vistos.add(q.n);
    if (vale && MODELOS[q.modelo].fixa) feitas.add(q.modelo);
    return vale;
  }).map((q) => ({ n: q.n, modelo: q.modelo, raridade: q.raridade, nivel: q.nivel, extra: RARIDADES[q.raridade].extra && Object.hasOwn(EXTRAS, q.extra ?? '') ? q.extra : null, ...(q.trancada === true ? { trancada: true } : {}) }));
  if (!pecas.length) return lerColecao({ moedas: lido.moedas }, livres);
  const p = { moedas: moedasLidas(lido.moedas), pecas, equipado: {}, azar: inteiro(lido.azar, 0, 1e6) ? lido.azar : 0, ...(inteiro(lido.semMitica, 1, 1e6) ? { semMitica: lido.semMitica } : {}) };
  const antigo = Object.keys(ESPACOS).some((e) => Number.isInteger(lido.equipado?.[e]));
  const base = antigo ? lido.equipado : lido.equipado?.[HEROI_PADRAO];
  for (const h of livres) p.equipado[h] = roupaDe(p, (antigo ? null : lido.equipado?.[h]) ?? base, h);
  return p;
}

export const pecaDe = (p, n) => p.pecas.find((q) => q.n === n);
/** Peças de herói só o dono veste; as outras servem em todos. */
export const podeVestir = (q, heroi) => !MODELOS[q.modelo].dono || MODELOS[q.modelo].dono === heroi;
export const estaEquipada = (p, q, heroi) => p.equipado[heroi]?.[MODELOS[q.modelo].espaco] === q.n;
/** Os heróis que estão com esta peça. Uma comum pode estar em mais de um, porque só um sobe por vez. */
export const quemUsa = (p, q) => Object.keys(p.equipado).filter((h) => estaEquipada(p, q, h));
export const equipadas = (p, heroi) => Object.keys(ESPACOS).map((e) => pecaDe(p, p.equipado[heroi]?.[e])).filter(Boolean);

/** Peças de um espaço, da melhor para a mais simples. */
export const doEspaco = (p, espaco) => p.pecas.filter((q) => MODELOS[q.modelo].espaco === espaco)
  .sort((a, b) => b.raridade - a.raridade || b.nivel - a.nivel || a.modelo.localeCompare(b.modelo) || a.n - b.n);

/** A Única ou Secreta que sairia de outro espaço se esta entrasse, ou undefined. */
export const sairiaDeOutro = (p, q, heroi) => (feitaAMao(q) ? equipadas(p, heroi).find((x) => feitaAMao(x) && MODELOS[x.modelo].espaco !== MODELOS[q.modelo].espaco) : undefined);

/** Põe a peça no espaço dela; a que já está lá sai. Cada herói só veste uma Única ou Secreta por vez. */
export function equipar(p, n, heroi) {
  const q = pecaDe(p, n);
  if (!q || !podeVestir(q, heroi)) return false;
  const { espaco } = MODELOS[q.modelo];
  const roupa = p.equipado[heroi] ??= {};
  if (roupa[espaco] === n) { delete roupa[espaco]; return true; }
  if (feitaAMao(q)) for (const x of equipadas(p, heroi)) if (feitaAMao(x)) delete roupa[MODELOS[x.modelo].espaco];
  roupa[espaco] = n;
  return true;
}

/**
 * Quão boa é uma peça, para comparar duas do mesmo espaço. Do Épico em diante a raridade manda, porque cada degrau traz algo
 * próprio. Abaixo dele vale a força de verdade: uma Incomum nível 10 passa uma Rara nível 1. Onde o ganho é contado em
 * unidades (trocas, banimentos), o nível quase não conta, porque quem muda o número é a raridade.
 */
const notaDaPeca = ({ modelo, raridade, nivel }) => {
  if (raridade >= EPICO) return raridade * 100 + nivel;
  const emUnidades = [...MODELOS[modelo].ganha, ...MODELOS[modelo].paga].some(([, v]) => Array.isArray(v));
  return RARIDADES[raridade].forca * (emUnidades ? 1 + 0.01 * (nivel - 1) : doNivel(nivel));
};

/**
 * As melhores peças para este herói: { espaço: n }. No empate, fica a que ele já veste, e depois a que é só dele.
 * O conjunto que ele já tem não se desfaz: nos espaços com peça dele, só entra outra dele. Só cabe uma Única ou Secreta,
 * e ela não entra se deixar mais espaços vazios do que outra escolha.
 */
export function melhoresPara(p, heroi) {
  const veste = equipadas(p, heroi);
  const { quantas, tres } = conjuntoDe(veste);
  const doConjunto = quantas >= 2 ? veste.filter((q) => MODELOS[q.modelo].dono).map((q) => MODELOS[q.modelo].espaco) : [];
  const serve = (q, espaco) => MODELOS[q.modelo].espaco === espaco && (!doConjunto.includes(espaco) || (MODELOS[q.modelo].dono === heroi && (!tres || q.raridade >= RARO)));
  const cabem = p.pecas.filter((q) => podeVestir(q, heroi)).sort((a, b) => notaDaPeca(b) - notaDaPeca(a) || estaEquipada(p, b, heroi) - estaEquipada(p, a, heroi)
    || Boolean(MODELOS[b.modelo].dono) - Boolean(MODELOS[a.modelo].dono) || a.n - b.n);
  const montar = (unica) => {
    const roupa = {};
    for (const espaco of Object.keys(ESPACOS)) {
      const q = unica && serve(unica, espaco) ? unica : cabem.find((x) => !feitaAMao(x) && serve(x, espaco));
      if (q) roupa[espaco] = q.n;
    }
    return roupa;
  };
  const unicas = cabem.filter((q) => feitaAMao(q) && serve(q, MODELOS[q.modelo].espaco));
  // A primeira que enche mais espaços; sem nenhuma Única, só se isso encher mais.
  return [...unicas, null].map(montar).reduce((a, b) => (Object.keys(b).length > Object.keys(a).length ? b : a));
}

/** Veste as melhores de uma vez. Devolve quantas peças mudaram. */
export function equiparMelhores(p, heroi) {
  const roupa = melhoresPara(p, heroi);
  const mudam = Object.keys(ESPACOS).filter((e) => roupa[e] && roupa[e] !== p.equipado[heroi]?.[e]).length;
  if (mudam) p.equipado[heroi] = roupa;
  return mudam;
}

export function trancar(p, n) {
  const q = pecaDe(p, n);
  if (!q) return false;
  if (q.trancada) delete q.trancada; else q.trancada = true;
  return true;
}

export const custoDoNivel = (q) => (q.nivel >= NIVEL_MAX_PECA ? null : CUSTO_DO_NIVEL * q.nivel);
const gastoEm = (q) => (CUSTO_DO_NIVEL * q.nivel * (q.nivel - 1)) / 2;

export function subirNivel(p, n) {
  const q = pecaDe(p, n);
  const custo = q && custoDoNivel(q);
  if (!custo || p.moedas < custo) return false;
  p.moedas -= custo;
  q.nivel++;
  return true;
}

/** Moedas que uma peça rende ao sair da coleção: o valor dela e metade do que os níveis custaram. */
export const valorDeVenda = (q) => RARIDADES[q.raridade].venda + Math.floor(gastoEm(q) / 2);
export const podeSair = (p, q) => !MODELOS[q.modelo].fixa && !q.trancada && !quemUsa(p, q).length;

export function vender(p, n) {
  const q = pecaDe(p, n);
  if (!q || !podeSair(p, q)) return 0;
  const rende = valorDeVenda(q);
  p.pecas.splice(p.pecas.indexOf(q), 1);
  p.moedas += rende;
  return rende;
}

/** As peças que a forja gastaria: da mesma raridade, livres, começando pelas menos evoluídas. A última cópia de uma peça de herói nunca entra. */
export function paraForjar(p, q) {
  if (!q || q.raridade >= RARIDADE_MAXIMA) return [];
  const restam = {};
  for (const x of p.pecas) restam[x.modelo] = (restam[x.modelo] ?? 0) + 1;
  return p.pecas.filter((x) => x !== q && x.raridade === q.raridade && podeSair(p, x))
    .sort((a, b) => a.nivel - b.nivel || (a.modelo === q.modelo) - (b.modelo === q.modelo) || a.n - b.n)
    .filter((x) => !MODELOS[x.modelo].dono || --restam[x.modelo] > 0).slice(0, PECAS_DA_FORJA);
}

/** Vale a pena abrir o Arsenal? Sim, se dá para subir uma peça equipada ou forjar alguma. */
export const temNovidade = (p, heroi) => equipadas(p, heroi).some((q) => { const custo = custoDoNivel(q); return custo && p.moedas >= custo; })
  || p.pecas.some((q) => paraForjar(p, q).length === PECAS_DA_FORJA);

/** Gasta duas peças e sobe a raridade desta. O nível fica, e metade das moedas das gastas volta. */
/** O atributo extra que a forja dá a esta peça. Ele já está nela, escondido: Otto é quem sabe ler antes de gastar. */
export function extraDaForja({ n, modelo, extra }) {
  if (extra) return extra;
  const lista = extrasPara(modelo);
  let h = n * 2654435761;
  for (const c of modelo) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return lista[((h ^ (h >>> 15)) >>> 0) % lista.length];
}

export function forjar(p, n) {
  const q = pecaDe(p, n);
  const gastas = paraForjar(p, q);
  if (gastas.length < PECAS_DA_FORJA) return false;
  for (const x of gastas) { p.moedas += Math.floor(gastoEm(x) / 2); p.pecas.splice(p.pecas.indexOf(x), 1); }
  q.raridade++;
  if (RARIDADES[q.raridade].extra) q.extra ??= extraDaForja(q);
  return true;
}

// ---------- Recompensas ----------

/** Na subida sem fim, os andares seguem contando: quem vai longe acha peças melhores. */
export const blocoDoAndar = (andar) => Math.min(CHANCES.length, Math.floor((andar - 1) / 4) + 1);

export function sortearRaridade(bloco, sorte = Math.random) {
  const tabela = CHANCES[bloco - 1];
  let alvo = sorte() * tabela.reduce((s, v) => s + v, 0);
  const i = tabela.findIndex((v) => (alvo -= v) < 0);
  return Math.min(RARIDADE_MAXIMA, Math.max(0, i));
}

/** A peça já aparece para quem chegou a este bloco? As das Geleiras só caem de lá em diante. */
export const chegouA = (modelo, bloco) => (MODELOS[modelo].bloco ?? 1) <= bloco;

/** Modelos que só este herói veste. */
export const modelosDe = (heroi) => Object.keys(MODELOS).filter((id) => MODELOS[id].dono === heroi);

/**
 * As três peças que um chefe oferece, de modelos diferentes. "p" é a coleção de quem joga.
 * Um herói sem nenhuma peça própria recebe as três dele; depois, nos andares pares, a terceira é sempre dele.
 * Com muito azar acumulado ("protegida" escolhas), uma delas é Épica, de preferência uma do herói que ainda não chegou lá.
 */
export function ofertaDoChefe(andar, p, heroi, sorte = Math.random, protegida = SORTE_PROTEGIDA) {
  const tirar = (lista) => lista.splice(Math.floor(sorte() * lista.length), 1)[0];
  const dele = modelosDe(heroi);
  const tem = (id, raridade = 0) => p.pecas.some((q) => q.modelo === id && q.raridade >= raridade);
  const comuns = Object.keys(MODELOS).filter((id) => !MODELOS[id].fixa && !MODELOS[id].dono && chegouA(id, blocoDoAndar(andar)));
  let modelos;
  if (dele.length && !dele.some((id) => tem(id))) { const l = [...dele]; modelos = [tirar(l), tirar(l), tirar(l)]; }
  else {
    modelos = [tirar(comuns), tirar(comuns), tirar(comuns)];
    const faltam = dele.filter((id) => !tem(id));
    if (dele.length && andar % 2 === 0) modelos[2] = tirar(faltam.length ? faltam : [...dele]);
  }
  const nova = (modelo, raridade) => novaPeca({ pecas: [] }, modelo, raridade, sorte);
  const oferta = modelos.map((id) => nova(id, sortearRaridade(blocoDoAndar(andar), sorte)));
  if ((p.azar ?? 0) >= protegida && !oferta.some((q) => q.raridade >= EPICO)) {
    const semEpico = dele.filter((id) => !tem(id, EPICO));
    const ja = oferta.findIndex((q) => semEpico.includes(q.modelo));
    const i = ja >= 0 ? ja : semEpico.length ? 2 : Math.floor(sorte() * 3);
    oferta[i] = nova(ja < 0 && semEpico.length ? tirar(semEpico) : oferta[i].modelo, EPICO);
  }
  // Uma Mítica de nascença entra no lugar da primeira. Na estreia de um herói, as três são dele.
  const { andar: desde, chance, protegida: certa } = NASCIDAS_MITICAS;
  if (andar >= desde && !(dele.length && !dele.some((id) => tem(id)))) {
    const novas = Object.keys(MODELOS).filter((id) => MODELOS[id].fixa === MITICO && !tem(id));
    if (novas.length && ((p.semMitica ?? 0) >= certa || sorte() < chance[blocoDoAndar(andar) - 1])) oferta[0] = nova(tirar(novas), MITICO);
  }
  return oferta;
}

/** Guarda a escolhida; as outras viram moedas. Com a coleção cheia, ela também. Devolve as moedas. */
export function receber(p, oferta, i, andar = 1) {
  let rende = 0;
  oferta.forEach((q, k) => {
    if (k === i && p.pecas.length < LIMITE_DE_PECAS) p.pecas.push({ ...q, n: p.pecas.reduce((m, x) => Math.max(m, x.n), 0) + 1 });
    else rende += valorDeVenda(q);
  });
  p.moedas += rende;
  p.azar = oferta.some((q) => q.raridade >= EPICO) ? 0 : (p.azar ?? 0) + 1;
  if (andar >= NASCIDAS_MITICAS.andar) p.semMitica = oferta.some((q) => MODELOS[q.modelo].fixa) ? 0 : (p.semMitica ?? 0) + 1;
  return rende;
}

/** Guarda uma peça Única ou Secreta, que nunca é recusada por falta de espaço. Devolve null se você já a tem. */
export function receberFeitaAMao(p, modelo) {
  return p.pecas.some((q) => q.modelo === modelo) ? null : novaPeca(p, modelo, MODELOS[modelo].fixa);
}

/** Quanto rende o guardião do andar "n": os de cima valem mais. Quem começa nas Geleiras conta a partir do andar 5. */
export const moedasDoChefe = (n) => MOEDAS.chefe + MOEDAS.porAndar * n;

/**
 * Moedas de uma partida, parte por parte. "novidades" são fusões, técnicas, traços, emblemas e relíquias usados pela primeira vez.
 * "bolso" é o que a melhoria da loja soma, em partes de 1.
 */
export function ganhosDaPartida(estado, novidades = 0, bolso = 0) {
  // Uma subida guardada e estragada não pode estragar também as moedas.
  const contar = (v, maximo) => (Number.isFinite(v) && v > 0 ? Math.min(maximo, Math.floor(v)) : 0);
  const n = contar(estado.chefes, 1000);
  const abaixo = Math.max(1, contar(estado.comeco ?? 1, 100)) - 1; // andares que ficaram para trás sem subir
  const g = {
    tempo: Math.floor(contar(estado.tempo, 1e6) / MOEDAS.segundos),
    guardioes: n * (MOEDAS.chefe + MOEDAS.porAndar * abaixo) + (MOEDAS.porAndar * n * (n + 1)) / 2,
    bloco: Math.floor(contar(estado.vencidos, 1000) / BLOCOS.ruinas.ate) * MOEDAS.bloco, // todo bloco tem o tamanho do primeiro
    novidades: contar(novidades, 1000) * MOEDAS.novidade,
  };
  const soma = g.tempo + g.guardioes + g.bloco + g.novidades;
  g.bolso = Math.floor(soma * bolso + 1e-9);
  g.pactos = Math.floor(soma * moedasDosPactos(estado) + 1e-9);
  g.provacao = Math.floor(soma * moedasDaProvacao(estado) + 1e-9);
  g.missoes = moedasDasMissoes(estado);
  return { ...g, total: soma + g.bolso + g.pactos + g.provacao + g.missoes };
}
