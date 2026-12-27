import { SEGREDOS } from '../dados/segredos.js';
import { MODELOS, UNICO, SECRETO } from '../dados/equipamentos.js';

/** O que a partida anota para as peças Únicas e Secretas. */
export const feitosNovos = () => ({ golpesDoChefe: 0, casulos: 0, sorteios: 0, banimentos: 0 });

/** Um chefe chegou: a conta da luta começa do zero. */
export function comecarLuta(estado) { estado.feitos.golpesDoChefe = 0; estado.feitos.casulos = 0; }

const UNICOS = {
  coracao: ({ estado }) => estado.feitos.golpesDoChefe <= 1,
  tear: ({ estado }) => !estado.feitos.casulos,
};

/** Peças feitas à mão que esta vitória mereceu. "chefe" é o id de quem caiu; estado.chefes já conta com ele. */
export function premiosDoChefe(chefe, estado, vidaMax) {
  const partida = { estado, vidaMax };
  return Object.keys(MODELOS).filter((id) => {
    const m = MODELOS[id];
    if (m.fixa === UNICO) return m.chefe === chefe && UNICOS[id](partida);
    return m.fixa === SECRETO && SEGREDOS[id](partida);
  });
}
