import { RUINAS } from './ruinas.js';
import { GELEIRAS } from './geleiras.js';
import { FORTE } from './forte.js';
import { NINHO } from './ninho.js';
import { FORJA } from './forja.js';

/** A metade de cima das Geleiras: 7 e 8. */
export const GELEIRAS_ALTAS = [FORTE, NINHO];

/** Andares na ordem da subida. Um andar novo é só mais um item num destes arquivos. */
export const ANDARES = [...RUINAS, ...GELEIRAS, ...GELEIRAS_ALTAS, ...FORJA];

/** Os cinco blocos da torre, de baixo para cima. Só os que têm andares prontos podem ser subidos. cartas: quantas a mais recebe quem começa nele. */
export const BLOCOS = {
  ruinas: { nome: 'Ruínas', de: 1, ate: 4, heroi: 'nagi' },
  geleiras: { nome: 'Geleiras', de: 5, ate: 8, heroi: 'setsu', cartas: 2 },
  forja: { nome: 'Forja', de: 9, ate: 12, heroi: 'rai', cartas: 4 },
  reino: { nome: 'Reino Morto', de: 13, ate: 16, heroi: 'yoru' },
  ceus: { nome: 'Cidade dos Céus', de: 17, ate: 20, heroi: 'akari' },
};

/** O bloco já tem todos os andares? Enquanto não tiver, ninguém o vence: depois do último pronto vem a subida sem fim. */
export const blocoCompleto = (id) => ANDARES.length >= BLOCOS[id].ate;

/** Quantas cartas a mais tem a subida que começa neste andar. */
export const cartasDoComeco = (andar) => Object.values(BLOCOS).find((b) => b.de === andar)?.cartas ?? 0;

export const ANDAR = {
  minutos: 5, // quanto cada andar soma à dificuldade do seguinte
  apresentacao: 4.5, // segundos com o nome do andar na tela
};

/** Se o chefe demora a cair, a horda volta ao normal e depois aperta. */
export const LUTA = { alivio: 0.5, longa: 120, passo: 30, aperto: 0.2, maximo: 2 };

export const ESCADARIA = {
  tempo: 20, // a subida acontece sozinha
  abre: 1.2, // antes disso não dá para subir sem querer
  afasta: 66, apertada: 48, raio: 19, // dos degraus até cada prêmio; apertada: quando só há uma ilha pequena
  cura: 0.3, sorteios: 1,
  curaSozinha: 0.55, // quem não escolhe recebe a Fonte se tiver menos vida que isto; senão, o Baú
  escuro: 1.2, // duração da passagem de um andar para o outro
  alto: 7, corpo: 1.1, folga: 105, // deste andar em diante ela espera o corpo do guardião se desfazer e se abre a pelo menos isto de você
};
