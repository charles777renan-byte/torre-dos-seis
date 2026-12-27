import { EVENTOS } from '../dados/eventos.js';
import { LuaVermelha } from './LuaVermelha.js';
import { Nevasca } from './Nevasca.js';
import { Tempestade } from './Tempestade.js';
import { Fendas } from './Fendas.js';
import { Degelo } from './Degelo.js';
import { Erupcao } from './Erupcao.js';

const CLASSES = { LuaVermelha, Nevasca, Tempestade, Fendas, Degelo, Erupcao };

export const criarEvento = (cena, id) => new CLASSES[EVENTOS[id].classe](cena, EVENTOS[id]);
