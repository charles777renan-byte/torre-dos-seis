import { MISSOES, PREMIO } from '../dados/missoes.js';
import { quebrar } from '../sistemas/mudancas.js';
import { tocar } from '../sistemas/som.js';
import { texto } from './ui.js';
import { PAPEL, pergaminho, ret, visto } from './pecas.js';

export const LARGURA_DO_AVISO = 206;
export const LARGURA_DO_PEDIDO = LARGURA_DO_AVISO - 38;
const TITULO = 'Missões da Guilda';
const LEITURA = 9; // segundos de luta com as três à vista
const CUMPRIDA = 4;
const ABRE = 0.3; // segundos para o pergaminho se abrir, e para se fechar
const CADA = 27;

/** O pergaminho da Guilda na luta, no canto de baixo à direita: as três missões quando a subida começa e, depois, cada uma que sai. */
export class AvisoDaGuilda {
  constructor(cena, jogo) {
    Object.assign(this, { cena, jogo, partes: [], agora: null });
    this.g = cena.add.graphics();
    this.porLer = jogo.estado.missoes.ids.length > 0 && jogo.estado.tempo < 1;
  }

  abrir(titulo, ids, dura, desde) {
    const { l, a: altura, base, meio } = this.cena.lugar;
    const a = 26 + ids.length * CADA + 6;
    const x = l - LARGURA_DO_AVISO - 12;
    // Na interface grande, a coluna do meio chega até aqui: ele sobe para não cobrir a habilidade.
    const y = (x < meio + 66 ? base - 48 : altura - 8) - a;
    this.agora = { ids, dura, desde, x, y, a, feita: titulo !== TITULO };
    const por = (px, py, frase, dados) => this.partes.push(texto(this.cena, px, py, frase, dados));
    por(x + LARGURA_DO_AVISO / 2, y + 9, titulo, { origem: 0.5, cor: this.agora.feita ? PAPEL.feito : PAPEL.lacre });
    ids.forEach((id, i) => {
      const m = MISSOES[id];
      const yi = y + 25 + i * CADA;
      this.partes.push(this.cena.add.image(x + 18, yi + 12, 'arte', m.icone));
      const linhas = this.agora.feita ? [m.nome, `+${PREMIO} moedas no fim da subida`] : quebrar(m.texto, LARGURA_DO_PEDIDO);
      linhas.forEach((frase, k) => por(x + 32, yi + (linhas.length > 1 ? k * 12 - 1 : 5), frase, { cor: PAPEL.tinta }));
    });
  }

  fechar() {
    for (const o of this.partes) o.destroy();
    this.partes = [];
    this.agora = null;
    this.g.clear();
  }

  atualizar() {
    const { tempo } = this.jogo.estado;
    const fila = this.jogo.missoesAgora;
    if (!this.agora) {
      // A torre e os recados falam primeiro: eles dividem o mesmo pé de tela.
      if ((!fila.length && !this.porLer) || this.jogo.mundo.faixa() || this.jogo.recado) return;
      if (this.porLer) { this.porLer = false; this.abrir(TITULO, this.jogo.estado.missoes.ids, LEITURA, tempo); return; }
      this.abrir('Missão cumprida', [fila.shift()], CUMPRIDA, tempo);
      tocar('conquista');
    }
    const { x, y, a, ids, dura, desde, feita } = this.agora;
    const t = tempo - desde;
    // O que saiu não espera as três acabarem de ser lidas.
    if (t >= dura || t < 0 || (fila.length && !feita && t > ABRE)) { this.fechar(); return; }
    const aberto = Math.min(1, t / ABRE, (dura - t) / ABRE);
    const g = this.g.clear();
    const alto = Math.max(16, Math.round(a * aberto));
    pergaminho(g, x, y + Math.round((a - alto) / 2), LARGURA_DO_AVISO, alto);
    for (const o of this.partes) o.setVisible(aberto === 1);
    if (aberto < 1) return;
    ids.forEach((_, i) => {
      const yi = y + 25 + i * CADA;
      ret(g, x + 8, yi + 2, 20, 20, PAPEL.borda);
      ret(g, x + 9, yi + 3, 18, 18, PAPEL.tinta);
    });
    if (feita) visto(g, x + LARGURA_DO_AVISO - 22, y + 34, PAPEL.feito);
  }
}
