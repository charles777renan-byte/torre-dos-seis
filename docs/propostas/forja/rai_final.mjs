import { Folha, Q } from './compor.mjs'; import * as A from './arte/rai_a.js';
const q = A.quadros(); Object.assign(Q, q); const nomes = Object.keys(q); const acha = (r) => nomes.find((n) => r.test(n)); const HP = { pe: [37, 51] };
const f = new Folha(560, 190); f.chao('rio', 'cheia', 430, 60, 0, 0, 560, 190); f.ret(10, 14, 144, 144, '#12142a'); f.ret(11, 15, 142, 142, '#4a4168'); f.boneco(acha(/retrato/), 82, 155, { pe: [23, 46], z: 3, corte: [12, 16, 140, 140] });
f.boneco(acha(/parada/), 226, 156, { ...HP, z: 3 }); f.boneco(acha(/corre/), 348, 156, { ...HP, z: 3 }); f.boneco(acha(/golpe/), 466, 156, { ...HP, z: 3 });
const T = (s, x) => ({ s, x, y: 176, t: 22, forte: true, a: 'mm', b: 3 }); f.salvar('forja-rai-final', 2, [T('Rai', 82), T('Parado', 226), T('Correndo', 348), T('Par de Faíscas', 466)]);
