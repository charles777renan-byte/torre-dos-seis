import { CHEFES } from '../dados/chefes.js';
import { Golem } from './Golem.js';
import { RainhaAranha } from './RainhaAranha.js';
import { Lich } from './Lich.js';
import { Reflexo } from './Reflexo.js';
import { Urso } from './Urso.js';
import { Serpente } from './Serpente.js';
import { Gigante } from './Gigante.js';
import { Dragao } from './Dragao.js';
import { Verme } from './Verme.js';
import { Tita } from './Tita.js';
import { Colosso } from './Colosso.js';
import { Fenix } from './Fenix.js';

const CLASSES = { Golem, RainhaAranha, Lich, Reflexo, Urso, Serpente, Gigante, Dragao, Verme, Tita, Colosso, Fenix };

export const criarChefe = (cena, id, opcoes) => new CLASSES[CHEFES[id].classe](cena, id, opcoes);
