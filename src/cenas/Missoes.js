import { MISSOES, PREMIO } from '../dados/missoes.js';
import { missoesDe } from '../sistemas/missoes.js';
import { carregar } from '../sistemas/salvamento.js';
import { quebrar } from '../sistemas/mudancas.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';
import { texto, milhar } from './ui.js';
import { PAPEL, PEDRA, botao, fundoDaCor, navegar, pergaminho, ret, visto } from './pecas.js';

const [X, Y, L, A] = [130, 22, 380, 276];
const LINHA = { y: 82, passo: 56 };
export const LARGURA_DO_PEDIDO = L - 160;

/** O pergaminho da Guilda: as três missões da próxima subida ou, vindo da pausa, as desta, com quanto falta. */
export class Missoes extends Phaser.Scene {
  constructor() { super('Missoes'); }

  create({ volta, jogo = null }) {
    this.scene.bringToTop();
    Object.assign(this, { volta, pronto: performance.now() + 200 });
    this.add.rectangle(0, 0, TELA.width, TELA.height, 0x0d0b1c, 0.8).setOrigin(0);
    const g = this.add.graphics();
    pergaminho(g, X, Y, L, A);
    const meio = X + L / 2;
    texto(this, meio, Y + 14, 'Missões da Guilda', { escala: 2, origem: 0.5, cor: PAPEL.lacre });
    texto(this, meio, Y + 38, jogo ? 'As três desta subida.' : 'As três da próxima subida. Depois dela, chegam outras.', { origem: 0.5, cor: PAPEL.fraca });
    ret(g, X + 24, Y + 54, L - 48, 1, PAPEL.sombra);
    const lista = jogo ? missoesDe(jogo.estado) : carregar().missoes.ids.map((id) => ({ ...MISSOES[id], feito: null }));
    lista.forEach((m, i) => this.linha(g, m, LINHA.y + i * LINHA.passo));
    ret(g, X + 24, Y + A - 32, L - 48, 1, PAPEL.sombra);
    texto(this, meio, Y + A - 27, 'O que for cumprido é pago no fim, mesmo que você caia.', { origem: 0.5, cor: PAPEL.fraca });
    const nav = navegar(this, [botao(this, TELA.width / 2 - 47, 316, 94, { tecla: 'Esc', nome: 'Voltar', usar: () => this.voltar() })]);
    aoTeclar(this, { ...nav.teclas, Escape: () => this.voltar(), KeyG: () => this.voltar() });
  }

  linha(g, m, y) {
    const { cumprida } = m;
    ret(g, X + 24, y, 40, 40, PAPEL.borda);
    ret(g, X + 25, y + 1, 38, 38, cumprida ? fundoDaCor(PEDRA.sobe) : PEDRA.funda);
    this.add.image(X + 44, y + 20, 'arte', m.icone).setScale(2);
    texto(this, X + 76, y - 1, m.nome, { cor: PAPEL.lacre });
    const linhas = quebrar(m.texto, LARGURA_DO_PEDIDO);
    linhas.forEach((t, k) => texto(this, X + 76, y + 12 + k * 12, t, { cor: PAPEL.tinta }));
    const fim = X + L - 24;
    this.add.image(fim - 8, y + 9, 'arte', 'icone_moeda');
    texto(this, fim - 20, y + 2, String(PREMIO), { origem: 1, cor: PAPEL.tinta });
    if (m.feito === null) return;
    if (cumprida) { visto(g, fim - 58, y + 22, PAPEL.feito); texto(this, fim, y + 20, 'Cumprida', { origem: 1, cor: PAPEL.feito }); return; }
    texto(this, fim, y + 20, m.total > 1 ? `${milhar(m.feito)} de ${milhar(m.total)}` : 'Falta', { origem: 1, cor: PAPEL.fraca });
    ret(g, X + 76, y + 38, L - 100, 3, PAPEL.sombra);
    ret(g, X + 76, y + 38, ((L - 100) * m.feito) / m.total, 3, PAPEL.lacre);
  }

  voltar() {
    if (performance.now() < this.pronto) return;
    this.pronto = Infinity;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
