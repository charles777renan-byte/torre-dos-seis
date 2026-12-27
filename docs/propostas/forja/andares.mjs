import { Folha, Q } from './compor.mjs';
const f = new Folha(640 * 2 + 24, 360 * 2 + 66); const HP = { pe: [37, 51] };
const ordem = (l) => l.sort((a, b) => a[2] - b[2]);
function cena(X, Y, id, fase, ox, oy, bichos, antes = () => {}) { f.chao(id, fase, ox, oy, X, Y, 640, 360); antes(X, Y); for (const [n, x, y, o] of ordem(bichos)) f.boneco(n, X + x, Y + y, { ...o, corte: [X, Y, 640, 360] }); }
const V = { vira: true };
// 9. Minas: o aviso da maré, montinhos correndo, barril aceso e o vagonete no trilho
cena(8, 30, 'minas', 'aviso', 60, 40, [
  ['nagi_corre_2', 330, 236, HP], ['kobold_cava', 262, 292], ['kobold_cava', 214, 318], ['kobold_cava', 470, 300, V], ['kobold_salta', 400, 296, { ...V, pe: [22, 53] }], ['kobold_anda', 520, 252, V], ['kobold_anda', 548, 270, V], ['kobold_anda', 240, 90], ['kobold_anda', 268, 104], ['kobold_anda', 222, 112],
  ['barril_aceso', 432, 226, V], ['barril_anda', 560, 90, V], ['barril_anda', 590, 214, V], ['kobold_anda', 60, 330], ['vagonete', 168, 158, { pe: [31, 42] }], ['vagonete', 114, 158, { pe: [31, 42] }], ['kobold_anda', 330, 74, V], ['kobold_anda', 610, 330, V]],
  (X, Y) => { f.anel(X + 400, Y + 292, 26, 15, '#ff4f9a'); f.ret(X + 200, Y + 141, 440, 1, '#ff4f9a'); f.ret(X + 200, Y + 163, 440, 1, '#ff4f9a'); f.ret(X + 200, Y + 142, 440, 21, '#ff4f9a', 0.12); });
// 10. Rio na cheia: a Têmpera acesa na beira
cena(656, 30, 'rio', 'cheia', 60, 40, [
  ['setsu_corre_2', 236, 214, HP], ['salamandra_rastro', 470, 210, V], ['salamandra_anda', 420, 300], ['salamandra_anda', 300, 108], ['magma_parado', 330, 262, V], ['magma_parte', 146, 290], ['magma_filhote', 206, 322], ['magma_filhote', 96, 318], ['magma_parado', 560, 170, V], ['magma_parado', 150, 126], ['magma_parado', 520, 262, V], ['magma_filhote', 380, 180, V], ['magma_parado', 210, 58], ['magma_parado', 300, 330], ['magma_filhote', 600, 230]],
  (X, Y) => { f.anel(X + 236, Y + 213, 20, 9, '#ffd35c'); for (const [i, k] of [[-14, 0], [0, 1], [14, 0]]) { f.ret(X + 233 + i, Y + 226 + k * 4, 6, 7, '#12142a'); f.ret(X + 234 + i, Y + 227 + k * 4, 4, 5, '#ffb02e'); f.ret(X + 235 + i, Y + 228 + k * 4, 2, 3, '#fff0a0'); } });
// 11. Oficina
cena(8, 418, 'oficina', 'aviso', 60, 40, [
  ['asahi_corre_2', 214, 116, HP], ['torreta_carrega', 306, 214, { pe: [24, 37] }], ['torreta_parada', 556, 96, { pe: [24, 37] }], ['automato_passo', 40, 160, {}], ['automato_passo', 84, 160], ['automato_passo', 156, 160], ['automato_vira', 388, 70], ['automato_vira', 388, 116], ['automato_passo', 450, 160, V], ['automato_passo', 420, 224, V], ['automato_passo', 560, 160, V], ['automato_vira', 130, 236], ['automato_vira', 130, 342], ['automato_passo', 340, 336, V], ['automato_passo', 432, 336, V], ['automato_passo', 200, 340]],
  (X, Y) => { for (const [x, y, w, h] of [[322, 200, 318, 5], [0, 200, 290, 5], [304, 0, 5, 186], [304, 216, 5, 144]]) f.ret(X + x, Y + y, w, h, '#ff4f9a', 0.42); });
// 12. Vulcão na cheia
cena(656, 418, 'vulcao', 'cheia', 60, 40, [
  ['nagi_corre_4', 330, 96, HP], ['cinza_anda', 402, 206, { ...V, pe: [32, 58] }], ['cinza_anda', 286, 58, { pe: [32, 58] }], ['cinza_quebrado', 166, 246, { pe: [32, 58] }], ['cinza_anda', 470, 268, { ...V, pe: [32, 58] }], ...[[366, 148], [388, 158], [352, 166], [376, 176], [340, 140]].map(([x, y], i) => [i === 1 ? 'centelha_incha' : 'centelha_pula', x, y, V]), ...[[210, 206], [232, 216], [200, 226]].map(([x, y]) => ['centelha_pula', x, y]), ['centelha_pula', 540, 330, V], ['centelha_pula', 562, 320, V], ['magma_parado', 120, 150], ['salamandra_anda', 60, 240], ['magma_parado', 520, 150, V]],
  (X, Y) => { f.anel(X + 388, Y + 152, 30, 17, '#ff4f9a'); });
const T = (s, x, y) => ({ s, x, y, t: 26, forte: true });
f.salvar('forja-andares', 2, [T('9. Minas: a maré avisa, e o vagonete vem', 10, 8), T('10. Rio de Lava: na cheia, a beira acende a Têmpera', 658, 8), T('11. Oficina: os canais se revezam', 10, 396), T('12. Coração do Vulcão: escolha a ilha', 658, 396)]);
