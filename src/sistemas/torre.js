import { ANDARES, ANDAR, LUTA } from '../dados/andares/index.js';
import { RITMO } from '../dados/ritmo.js';
import { CHEFES } from '../dados/chefes.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { multiplicadorDano, multiplicadorVida } from './surgimento.js';

const MISTURA = 4; // sem fim, quantos dos últimos andares emprestam os inimigos
const VIDAS = [6800, 17000, 45000, 104000]; // a vida que os quatro primeiros guardiões de uma subida pedem

/** O andar de número n. Depois do último, os mesmos voltam, com os inimigos dos mais altos misturados. */
export function andarDe(n) {
  const volta = Math.floor((n - 1) / ANDARES.length);
  const dados = ANDARES[(n - 1) % ANDARES.length];
  return { ...dados, numero: n, volta, inimigos: volta ? misturados(dados.gelo === 'ilhas') : dados.inimigos };
}

/** Quem só vive embaixo do gelo fica de fora onde não há lago. */
function misturados(noLago) {
  const todos = {};
  for (const a of ANDARES.slice(-MISTURA)) {
    for (const [id, i] of Object.entries(a.inimigos)) {
      if (!noLago && INIMIGOS[id].soNoGelo) continue;
      const { peso = 0, luta } = todos[id] ?? {};
      todos[id] = { peso: Math.max(peso, i.peso) };
      if (luta === false || i.luta === false) todos[id].luta = false; // basta um andar tirar este inimigo da luta
    }
  }
  return todos;
}

/** Em que andar da subida você está. Quem começou no 5 está no primeiro. */
export const posicaoDe = (estado) => estado.andar - (estado.comeco ?? 1) + 1;

/** Dificuldade em minutos: os andares já subidos contam 5 cada um, não importa quanto duraram. */
export const minutoDaTorre = (estado) => Math.max(0, posicaoDe(estado) - 1) * ANDAR.minutos + estado.noAndar / 60;

/** Fúria da Torre: minutos de aperto extra, só para quem sobe sem fim. */
export const furiaDaTorre = (estado) => (estado.semFim ? Math.max(0, minutoDaTorre(estado) - (ANDARES.length - (estado.comeco ?? 1) + 1) * ANDAR.minutos - RITMO.furia) : 0);

/** Os últimos guardiões de uma subida longa pegam você com Rupturas e Lumes somados: sem isto eles cairiam antes dos de baixo. */
const noAlto = (posicao) => (posicao > 8 ? RITMO.guardiaoNoAlto.depois : posicao === 8 ? RITMO.guardiaoNoAlto.oitavo : posicao === 7 ? RITMO.guardiaoNoAlto.setimo : 1);

/**
 * Quantas vezes a vida da ficha o guardião tem. As fichas valem para os quatro primeiros andares de uma subida.
 * Dali em diante o que manda é há quantos andares você sobe, e não qual guardião é: a vida acompanha a da horda.
 */
export function vidaDoGuardiao(id, estado) {
  const p = posicaoDe(estado);
  const direto = (estado.comeco ?? 1) > 1 ? RITMO.vidaDireta : 1;
  if (p <= VIDAS.length && estado.andar <= ANDARES.length) return direto;
  const alvo = VIDAS[p - 1] ?? (VIDAS.at(-1) * multiplicadorVida(p * ANDAR.minutos)) / multiplicadorVida(VIDAS.length * ANDAR.minutos);
  return (direto * noAlto(p) * alvo) / CHEFES[id].vida;
}

/** Tudo o que é preciso tirar de um inimigo: a vida dele, a de quem ele solta e a da segunda queda. O broquel conta pela metade: pelas costas ele não segura nada. */
function vidaInteira({ vida, remonta, divide, broquel }) {
  return vida * (1 + (remonta?.vida ?? 0)) + (divide ? divide.quantos * INIMIGOS[divide.id].vida : 0) + (broquel?.vida ?? 0) / 2;
}

/** Quanto falta para a vida média de quem surge neste andar chegar à que uma subida longa pede. */
export function corpoDoAndar(andar) {
  let corpos = 0;
  let vida = 0;
  for (const [id, { peso }] of Object.entries(andar.inimigos)) {
    const n = peso * (INIMIGOS[id].grupo ?? 1);
    corpos += n;
    vida += n * vidaInteira(INIMIGOS[id]);
  }
  return Math.max(1, (RITMO.corpo * corpos) / vida);
}

/** O que multiplica a vida de quem surge, além do minuto. Nos quatro primeiros andares, nada: ali um golpe ainda derruba. */
export const vidaDaHorda = (estado, andar) => ((estado.comeco ?? 1) > 1 ? RITMO.vidaDireta : 1) * (posicaoDe(estado) > VIDAS.length ? corpoDoAndar(andar) : 1);

/** O que multiplica todo golpe que a torre dá em você. Nos quatro primeiros andares, só o minuto. */
export const danoDaTorre = (estado) => multiplicadorDano(minutoDaTorre(estado), furiaDaTorre(estado)) * ((estado.comeco ?? 1) > 1 ? RITMO.danoDireto : 1) * (posicaoDe(estado) > VIDAS.length ? RITMO.danoAcima : 1);

/** Quanto do surgimento normal vale neste segundo do andar: [a partir do segundo, quanto]. */
export const curvaDaHorda = (andar, noAndar) => {
  let v = 1;
  for (const [de, x] of andar.horda ?? []) if (noAndar >= de) v = x;
  return v;
};

/** Sorteia um inimigo do andar, entre os que já entraram. Com o guardião em cena, "luta: false" fica de fora. */
export function sortearDoAndar(andar, noAndar, sorte = Math.random, naLuta = false) {
  const possiveis = Object.entries(andar.inimigos).filter(([, i]) => (i.entra ?? 0) * 60 <= noAndar && !(naLuta && i.luta === false));
  let alvo = sorte() * possiveis.reduce((s, [, i]) => s + i.peso, 0);
  for (const [id, i] of possiveis) if ((alvo -= i.peso) < 0) return id;
  return andar.massa;
}

/** Quanto da horda surge durante a luta com o chefe, que já dura "t" segundos. */
export function hordaNaLuta(t) {
  if (t < LUTA.longa) return LUTA.alivio;
  return Math.min(LUTA.maximo, 1 + LUTA.aperto * Math.floor((t - LUTA.longa) / LUTA.passo));
}
