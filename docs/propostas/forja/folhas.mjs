import { Folha } from './compor.mjs';
const T = (s, x, y, o = {}) => ({ s, x, y, t: 26, forte: true, ...o }); const t = (s, x, y) => ({ s, x, y, t: 19, cor: '#b9b1cf' });
{ // Inimigos: duas fileiras de quatro, em 2x sobre o chão do andar deles
  const W = 212; const H = 128; const f = new Folha(W * 4 + 40, (H + 46) * 2 + 16); const X = []; const L = [
    ['minas', 'Kobold', 'Cava e surge perto de você', [['kobold_anda', 40], ['kobold_cava', 100], ['kobold_salta', 170]]], ['minas', 'Barril Vivo', 'Corre e explode em todo mundo', [['barril_anda', 62], ['barril_aceso', 146]]], ['rio', 'Salamandra', 'Deixa um rastro de fogo', [['salamandra_anda', 58], ['salamandra_rastro', 152]]], ['rio', 'Slime de Magma', 'Ao cair, vira dois', [['magma_parado', 36], ['magma_parte', 108], ['magma_filhote', 180]]],
    ['oficina', 'Autômato', 'Só anda reto e vira em 90°', [['automato_passo', 60], ['automato_vira', 148]]], ['oficina', 'Torreta', 'Atira em cruz e em xis', [['torreta_parada', 60], ['torreta_carrega', 150]]], ['vulcao', 'Cavaleiro de Cinza', 'Seis acertos quebram o escudo', [['cinza_anda', 58, [32, 58]], ['cinza_quebrado', 150, [32, 58]]]], ['vulcao', 'Centelha', 'Explode e acende as vizinhas', [['centelha_pula', 44], ['centelha_pula', 84], ['centelha_incha', 126], ['centelha_pula', 170]]]];
  const ON = { minas: [250, 340], rio: [40, 230], oficina: [90, 90], vulcao: [430, 60] };
  L.forEach(([chao, nome, oque, l], k) => { const x = 8 + (k % 4) * (W + 8); const y = 40 + Math.floor(k / 4) * (H + 50); f.chao(chao, 'baixa', ...ON[chao], x, y, W, H); for (const [q, px, pe] of l) f.boneco(q, x + px, y + 104, { z: 1, pe, corte: [x, y, W, H] }); X.push(T(nome, x, y - 33), t(oque, x, y - 17)); });
  f.salvar('forja-inimigos', 3, X.map((o) => ({ ...o, t: o.forte ? 34 : 25 })));
}
{ // Chefes: um quadro por chefe, com Setsu ao lado para o tamanho
  const W = 420; const H = 200; const f = new Folha(W * 2 + 24, (H + 44) * 2 + 8); const X = []; const HP = { pe: [37, 51] };
  const C = [['minas', [250, 340], '9. Verme das Minas', 'Engole um barril e explode por dentro', [['verme_ergue', 84, 178, { pe: [66, 122] }], ['verme_boca', 206, 178, { pe: [66, 122] }], ['verme_engasga', 312, 180, { pe: [84, 106] }]], 26],
    ['rio', [40, 230], '10. Titã de Magma', 'Cresce com o tempo; bater forte o faz encolher', [['tita_pequeno', 116, 178, { pe: [54, 74] }], ['tita_grande', 292, 182, { pe: [80, 122] }]], 30],
    ['oficina', [90, 90], '11. Colosso Sete', 'Sete peças, e as que caem lutam sozinhas', [['colosso_inteiro', 116, 180, { pe: [72, 121] }], ['colosso_partido', 262, 180, { pe: [72, 121] }], ['peca_martelo', 374, 120, { pe: [31, 80] }], ['peca_cabeca', 376, 186, { pe: [31, 48] }]], 24],
    ['vulcao', [430, 60], '12. Fênix Negra', 'Vira ovo e volta, se você não o quebrar', [['fenix_voa', 116, 100, { pe: [89, 84] }], ['fenix_mergulha', 266, 92, { pe: [100, 80] }], ['fenix_ovo', 372, 184, { pe: [32, 66] }]], 24]];
  C.forEach(([chao, o, nome, oque, l, hx], k) => { const x = 8 + (k % 2) * (W + 8); const y = 42 + Math.floor(k / 2) * (H + 44); f.chao(chao, 'baixa', ...o, x, y, W, H); for (const [q, a, b, op] of l) f.boneco(q, x + a, y + b, { ...op, corte: [x, y, W, H] }); f.boneco('nagi_parada_0', x + hx, y + 192, { ...HP, corte: [x, y, W, H] }); X.push(T(nome, x, y - 36), t(oque, x, y - 18)); });
  f.salvar('forja-chefes', 2, X.map((o) => ({ ...o, t: o.forte ? 28 : 21 })));
}
