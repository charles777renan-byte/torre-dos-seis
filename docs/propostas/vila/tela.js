// Rascunho da tela da Vila, para a proposta: a rua, o seu herói e o painel de quem está em foco.
import { texto, moedas } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, fundoDaCor, botao, cantosDeFoco, pano } from './pecas.js';
import { gerarVila, pintarMatriz, LOTES, RUA, LARGURA_DA_VILA } from '../arte/vila.js';
import { quadrosDosMoradores } from '../arte/moradores.js';

const CANECA = '..wwwww...\n.wwtwwww..\n.yyyyyyzz.\n.yYyyyyz.z\n.yYyyyyz.z\n.yYyyyyz.z\n.yYyyyyzz.\n.yyyyyyz..\n..zzzzz...'.split('\n');
export class Vila extends Phaser.Scene {
  constructor() { super('Vila'); }

  create({ foco, acesas, ficha, saldo, heroi = 'asahi', livres = [] }) {
    if (!this.textures.exists('v_berta')) { const q = quadrosDosMoradores(); for (const k of Object.keys(q)) if (k.endsWith('_1')) { const v = `v_${k.split('_')[0]}`; pintarMatriz(this, v, q[k]); this.textures.get(v).topo = q[k].findIndex((l) => [...l].some((c) => c !== '.')); } pintarMatriz(this, 'v_caneca', CANECA); }
    const chave = `vila_${acesas.join('')}`; if (!this.textures.exists(chave)) gerarVila(this, chave, acesas);
    const lote = LOTES.find((l) => l.id === foco); const cx = Math.max(0, Math.min(LARGURA_DA_VILA - 640, lote.x - 320));
    this.add.image(-cx, 0, chave).setOrigin(0);
    const por = (tex, x, y, quadro) => this.add.image(Math.round(x - cx - 37), y - 51, tex, quadro).setOrigin(0);
    for (const id of acesas) { por(`v_${id}`, LOTES.find((l) => l.id === id).x + 20, RUA + 11); if (id === 'aia') por('v_eni', LOTES.find((l) => l.id === id).x - 4, RUA + 14); }
    this.add.image(LOTES[4].x - cx - 14, RUA - 1, 'arte', 'kuri_parada_0').setOrigin(0.5, 0.62).setCrop(0, 0, 76, 31);
    livres.forEach((id, i) => this.add.image(LOTES[4].x + 72 + i * 92 - cx, RUA + 14, 'arte', `${id}_parada_${i}`).setOrigin(0.5, 51 / 76));
    this.add.image(lote.x - 22 - cx, RUA + 17, 'arte', `${heroi}_parada_0`).setOrigin(0.5, 51 / 76);
    const g = this.add.graphics();
    // Título e saldo
    pano(g, 12, 10, 132, 20); texto(this, 20, 13, 'Vila da Torre', { cor: PEDRA.texto }); texto(this, 166, 13, `${acesas.length} de 10 moradores`, { contorno: true, cor: PEDRA.brilho });
    ret(g, 558, 10, 72, 20, PEDRA.funda); moedas(this, 624, 13, saldo);
    // Quem está em foco
    painelDePedra(this, g, 10, 260, 620, 92, '');
    ret(g, 14, 264, 612, 84, PEDRA.ardosia);
    const viva = acesas.includes(foco); const cor = ficha.cor;
    vaga(g, 18, 268, 62, viva ? cor : PEDRA.junta, viva ? fundoDaCor(cor) : PEDRA.funda, 76);
    const topo = this.textures.get(`v_${foco}`).topo - 1; const retrato = this.add.image(19 - 22 * 2, 269 - topo * 2, `v_${foco}`).setScale(2).setOrigin(0).setCrop(22, topo, 30, 37); // recortado na moldura
    if (!viva) retrato.setTintMode(Phaser.TintModes.FILL).setTint(0x2b2848);
    texto(this, 90, 266, ficha.nome, { escala: 2, cor: PEDRA.texto }); texto(this, 90, 290, ficha.papel, { cor });
    texto(this, 90, 306, ficha.traz, { largura: 270, cor: PEDRA.texto });
    ret(g, 372, 270, 1, 72, PEDRA.junta);
    if (ficha.pedido) {
      texto(this, 384, 266, ficha.pedido, { cor: PEDRA.ouro }); texto(this, 384, 280, ficha.onde, { cor: PEDRA.fraco });
      for (let i = 0; i < ficha.pede; i++) { const tem = i < ficha.tem; vaga(g, 384 + i * 32, 298, 28, tem ? PEDRA.ouro : PEDRA.junta, tem ? fundoDaCor(PEDRA.ouro) : PEDRA.funda, 28); const im = this.add.image(398 + i * 32, 312, 'v_caneca').setScale(2); if (!tem) im.setTintMode(Phaser.TintModes.FILL).setTint(0x38345a); }
      texto(this, 384, 330, `${ficha.tem} de ${ficha.pede}`, { cor: ficha.tem >= ficha.pede ? PEDRA.sobe : PEDRA.fraco });
    } else { texto(this, 384, 266, ficha.titulo, { cor: PEDRA.ouro }); texto(this, 384, 281, ficha.estado, { largura: 232, cor: PEDRA.texto }); }
    const b = botao(this, 478, 318, 144, { a: 24, tecla: 'Enter', nome: ficha.acao, tom: ficha.tom, usar() {} }); b.pintar(true); if (ficha.pedido) moedas(this, 612, 300, ficha.custo);
  }
}
