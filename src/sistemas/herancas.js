import { CAMINHOS } from '../dados/caminhos.js';
import { FUSOES } from '../dados/fusoes.js';
import { HERANCAS } from '../dados/herancas.js';

// Algumas fusões não aproveitam recarga ou área (o Tornado nem recarrega): nelas, a herança vira dano na mesma medida.
const viraDano = (d, chave, dano) => {
  const mais = Math.round((dano - 1) * 100);
  return { ...d, [chave]: undefined, dano, curto: `${mais}% mais dano`, texto: `causa ${mais}% mais dano.` };
};
const ajustada = (d, f) => (d.recarga && f.semRecarga ? viraDano(d, 'recarga', 1 / d.recarga) : d.area && f.semArea ? viraDano(d, 'area', d.area) : d);
const prontas = new Map();

function heranca(fusao, magia, id) {
  const chave = `${fusao}:${id}`;
  if (!prontas.has(chave)) {
    const { nome, icone, cor } = CAMINHOS[magia][id];
    const d = HERANCAS[id];
    prontas.set(chave, { id, magia, nome, icone, cor, ...ajustada(d, FUSOES[fusao]) });
  }
  return prontas.get(chave);
}

/** O que a fusão leva (ou levaria) dos caminhos seguidos nesta subida: de zero a duas heranças, na ordem dos pais. */
export const herancasDe = (estado, fusao) => (FUSOES[fusao]?.par ?? []).filter((m) => CAMINHOS[m][estado.caminhos?.[m]]).map((m) => heranca(fusao, m, estado.caminhos[m]));

/** "Rastro e Rajada", ou vazio. */
export const nomesDasHerancas = (estado, fusao) => herancasDe(estado, fusao).map((h) => h.nome).join(' e ');

/** "Rastro: os acertos deixam o chão em chamas. Rajada: ...", ou vazio. */
export const textoDasHerancas = (estado, fusao) => herancasDe(estado, fusao).map((h) => `${h.nome}: ${h.texto}`).join(' ');

/** A forma curta, para onde há pouco espaço: "Herda Rastro (acertos acendem o chão) e ..." */
export const curtoDasHerancas = (estado, fusao) => { const l = herancasDe(estado, fusao); return l.length ? `Herda ${l.map((h) => `${h.nome} (${h.curto})`).join(' e ')}.` : ''; };

/** Multiplica o dano que você sofre: vale enquanto a fusão estiver com você. */
export const guardaDasHerancas = (estado) => Object.keys(estado.poderes).reduce((v, id) => herancasDe(estado, id).reduce((q, h) => q * (h.guarda ?? 1), v), 1);
