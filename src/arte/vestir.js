// Transforma uma skin em textura, na primeira vez que alguém a veste. Quem não usa skin não paga nada por elas.
import { PALETA } from './paleta.js';
import { posar, quadrosDoHeroi } from './heroi.js';
import { POSES as POSES_DE_ASAHI } from './asahi.js';
import { POSES as POSES_DE_NAGI } from './nagi.js';
import { POSES as POSES_DE_SETSU } from './setsu.js';
import { POSES as POSES_DE_RAI } from './rai.js';
import { SKINS_DE_ASAHI } from './skinsDeAsahi.js';
import { SKINS_DE_NAGI } from './skinsDeNagi.js';
import { SKINS_DE_SETSU } from './skinsDeSetsu.js';
import { SKINS_RARAS_DE_SETSU } from './skinsRarasDeSetsu.js';
import { SKINS_DE_RAI } from './skinsDeRai.js';
import { SKINS_RARAS_DE_RAI } from './skinsRarasDeRai.js';
import { arrumar, pintarFolha } from './gerar.js';

const LARGURA = 512;
export const VESTIARIO = {
  asahi: { poses: POSES_DE_ASAHI, skins: SKINS_DE_ASAHI },
  nagi: { poses: POSES_DE_NAGI, skins: SKINS_DE_NAGI },
  setsu: { poses: POSES_DE_SETSU, skins: { ...SKINS_DE_SETSU, ...SKINS_RARAS_DE_SETSU } },
  rai: { poses: POSES_DE_RAI, skins: { ...SKINS_DE_RAI, ...SKINS_RARAS_DE_RAI } },
};
const paletas = new Map();
/** As cores do jogo com as trocas da skin. */
export function paletaDaSkin(heroi, id) {
  if (!paletas.has(id)) paletas.set(id, { ...PALETA, ...VESTIARIO[heroi].skins[id].cores });
  return paletas.get(id);
}
/** Todos os quadros do herói com esta skin. Os nomes são os mesmos da roupa de sempre. */
export const quadrosDaSkin = (heroi, id) => quadrosDoHeroi(heroi, VESTIARIO[heroi].poses, VESTIARIO[heroi].skins[id].roupa);

const altura = (lugares) => Math.max(...lugares.map(({ p, r }) => p.y + r.a)) + 1;

/** A textura de onde saem os quadros do herói: 'arte', ou a folha da skin, com os mesmos nomes de quadro. */
export function folhaDe(cena, heroi, id) {
  if (!id) return 'arte';
  const chave = `skin_${id}`;
  if (!cena.textures.exists(chave)) {
    const lugares = arrumar(quadrosDaSkin(heroi, id), LARGURA);
    pintarFolha(cena, chave, [LARGURA, altura(lugares)], lugares, () => paletaDaSkin(heroi, id));
  }
  return chave;
}

/** Só a pose parada de cada skin do herói, para as listas: um quadro por id. */
export function amostrasDe(cena, heroi) {
  const chave = `amostras_${heroi}`;
  if (!cena.textures.exists(chave)) {
    const { poses, skins } = VESTIARIO[heroi];
    const lugares = arrumar(Object.fromEntries(Object.entries(skins).map(([id, s]) => [id, posar(poses.poses.parada[0], s.roupa).m])), LARGURA);
    pintarFolha(cena, chave, [LARGURA, altura(lugares)], lugares, (id) => paletaDaSkin(heroi, id));
  }
  return chave;
}
