import { GOLPE_DA_FONTE } from '../dados/golpes.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { valoresDe } from '../dados/bigorna.js';
import { rupturaDe, rupturasDe, segundaDe } from './rupturas.js';

/**
 * De onde veio o dano, para a tela de fim. "lista" são as maiores fontes; "dePecas", as peças vestidas com o dano de cada uma.
 * O que o golpe fez por causa de uma peça sai da linha do golpe e entra na dela, para nada contar duas vezes.
 */
export function danoDaPartida(estado, pecas, linhas) {
  const comPeca = estado.danoComPeca ?? {};
  const emprestado = Object.values(comPeca).reduce((s, v) => s + v, 0);
  const fontes = Object.entries(estado.danoPorPoder)
    .filter(([id]) => !pecas.length || !id.startsWith('peca_'))
    .map(([id, v]) => [id, GOLPE_DA_FONTE[id] ? v - emprestado : v]).filter(([, v]) => v > 0)
    .sort((a, b) => b[1] - a[1]);
  return {
    lista: fontes.slice(0, pecas.length ? linhas - 1 : linhas),
    dePecas: pecas.map((peca) => ({ peca, dano: (estado.danoPorPoder[`peca_${peca.modelo}`] ?? 0) + (comPeca[peca.modelo] ?? 0) })),
  };
}

/** "Estouro, nível 2": como uma Ruptura aparece em qualquer frase. Vazio se não há. */
export const nomeDaRuptura = (r) => (RUPTURAS[r?.id] ? `${RUPTURAS[r.id].nome}, nível ${r.nivel}` : '');

/** O que a Ruptura faz agora, em números: "Explosão: 14% da vida de quem caiu". */
export const valorDaRuptura = (r) => { const d = RUPTURAS[r?.id]; return d ? `${d.rotulo}: ${d.mostra(valoresDe(r)[r.nivel - 1])}${d.sufixo ?? ''}` : ''; };

/** O mesmo número numa linha só, para onde há pouco lugar: "vale abaixo de 50% da vida". */
export const resumoDaRuptura = (r) => valorDaRuptura(r).replace(': ', ' ');

/** A frase da carta, já com o número do nível em que ela está. */
export const textoDaRuptura = (r) => { const d = RUPTURAS[r?.id]; return d ? d.texto(valoresDe(r)[r.nivel - 1]) : ''; };

/** Com o que esta magia rompeu: "Estouro, nível 3", ou as duas, "Estouro, nível 3, e Trinca, nível 1". Vazio se está inteira. */
export const nomesDasRupturas = (estado, magia) => rupturasDe(estado, magia).map(nomeDaRuptura).filter(Boolean).join(', e ');

/** A frase da fusão que acabou de nascer: a Ruptura que ela herdou ou o nível guardado para a próxima. */
export function rupturaHerdada(estado, fusao) {
  const r = rupturaDe(estado, fusao);
  if (nomeDaRuptura(r)) return { frase: `Herda a Ruptura ${nomeDaRuptura(r)}`, cor: RUPTURAS[r.id].cor };
  const guardado = estado.creditoDeRuptura?.[fusao] ?? 0;
  return guardado > 1 ? { frase: `A primeira Ruptura dela já vem no nível ${guardado}`, cor: 0xffd35c } : null;
}

/** Tudo o que a fusão herdou de Ruptura, uma frase cada: a primeira e, se um dos pais tinha duas, a segunda. */
export function rupturasHerdadas(estado, fusao) {
  const outra = segundaDe(estado, fusao);
  const guardado = rupturaDe(estado, fusao) && !outra ? estado.creditoDeRuptura?.[fusao] ?? 0 : 0;
  if (guardado > 1) return [rupturaHerdada(estado, fusao), { frase: `A segunda Ruptura dela já virá no nível ${guardado}`, cor: 0xffd35c }];
  return [rupturaHerdada(estado, fusao), outra && { frase: `E também ${nomeDaRuptura(outra)}`, cor: RUPTURAS[outra.id].cor }].filter(Boolean);
}
