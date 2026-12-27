import { existsSync } from 'node:fs'; import { Folha, Q } from './compor.mjs';
const NOMES = { a: ['A. Ladino do Trovão', 'Capa curta, adagas curvas'], b: ['B. Técnico', 'Casaco longo, hastes que faíscam'], c: ['C. Lâmina do Relâmpago', 'Rabo de cavalo, espadas curtas'], d: ['D. Garoto da Rua', 'Moletom, adagas largas'] };
const W = 268; const H = 236; const f = new Folha(W * 4 + 40, H + 52); const X = []; const HP = { pe: [37, 51] };
let k = 0; for (const [v, [nome, oque]] of Object.entries(NOMES)) { const x = 8 + k++ * (W + 8); const y = 42; f.chao('rio', 'baixa', 430, 100, x, y, W, H); if (!existsSync(`arte/rai_${v}.js`)) continue; const q = (await import(`./arte/rai_${v}.js`)).quadros(); const m = (n) => { Q._ = q[n]; return '_'; }; const nomes = Object.keys(q); const acha = (r) => nomes.find((n) => r.test(n)); const corte = [x, y, W, H];
  f.ret(x + 8, y + 8, 100, 100, '#12142a'); f.ret(x + 9, y + 9, 98, 98, '#4a4168'); f.boneco(m(acha(/retrato/)), x + 58, y + 104, { pe: [23, 46], z: 2, corte: [x + 10, y + 10, 96, 96] });
  f.boneco(m(acha(/parada/)), x + 176, y + 112, { ...HP, z: 2, corte }); f.boneco(m(acha(/corre/)), x + 64, y + 216, { ...HP, z: 2, corte }); f.boneco(m(acha(/golpe/)), x + 186, y + 216, { ...HP, z: 2, corte });
  X.push({ s: nome, x, y: 6, t: 30, forte: true }, { s: oque, x, y: 24, t: 21, cor: '#b9b1cf' }); }
f.salvar('forja-rai-opcoes', 2, X);
