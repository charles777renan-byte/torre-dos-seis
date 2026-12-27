import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { folhaDoMorador } from '../arte/moradores.js';
import { texto } from './ui.js';
import { PEDRA, ret, painelDePedra, botao, navegar } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const PROTECAO = 300; // ms sem aceitar outro toque, contra clique duplo
const PES = 51 / 76; // onde o corpo pisa, na altura do quadro
export const SALA = { x: 16, y: 38, l: 178, a: 174 }; // o quadro da esquerda, onde a pessoa espera
export const LISTA = { x: 222, l: 394, topo: 40, fim: 294 };

/** Por dentro da casa de um morador: ele à esquerda, com o que diz, e as escolhas à direita. Com "guarda", é a da sala de testes, onde nada fica. */
export class CasaDaVila extends Phaser.Scene {
  /** "sala" desenha o que está atrás e na frente das pessoas: { fundo(g), frente(g) }. quem: [[id, x, escala]]. */
  abrirCasa({ volta, guarda }, { nome, titulo, sala, quem }) {
    this.scene.bringToTop();
    Object.assign(this, { volta, guarda, saindo: false, pronto: performance.now() + PROTECAO });
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, TELA.width, TELA.height, 0x0d0b1c, 0.72).setOrigin(0);
    const g = this.add.graphics();
    painelDePedra(this, g, 10, 12, 190, 290, nome);
    painelDePedra(this, g, 208, 12, 422, 290, titulo);
    sala.fundo(g);
    this.pessoas = quem.map(([id, x, escala = 4]) => ({ id, corpo: this.add.image(x, SALA.y + SALA.a - 7, folhaDoMorador(this, id), `${id}_parada_0`).setScale(escala).setOrigin(0.5, PES) }));
    sala.frente?.(this.add.graphics());
    // O balão fica na frente: ninguém fala por trás do próprio pé.
    const b = this.add.graphics();
    ret(b, 17, 221, 176, 74, PEDRA.funda);
    ret(b, 18, 222, 174, 72, 0xece2c6);
    ret(b, 18, 222, 174, 2, 0xffffff);
    for (let i = 0; i < 6; i++) ret(b, 105 - i, 216 + i, i * 2 + 1, 1, 0xffffff);
    this.fala = texto(this, 26, 230, '', { largura: 160, cor: 0x3c2630 });
  }

  /** Junta o Voltar e liga o teclado. */
  ligar(itens, { inicial = 0, aoFocar, teclas = {} } = {}) {
    this.itens = [...itens, botao(this, 12, 316, 94, { tecla: 'Esc', nome: 'Voltar', usar: () => this.voltar() })];
    this.nav = navegar(this, this.itens, { inicial: Math.max(0, Math.min(this.itens.length - 1, inicial)), aoFocar });
    aoTeclar(this, { ...this.nav.teclas, ...teclas, Escape: () => this.voltar() });
  }

  get cedo() { return this.saindo || performance.now() < this.pronto; }
  repintar() { this.itens.forEach((q, i) => q.pintar?.(i === this.nav.foco)); }
  update(tempo) { this.pessoas.forEach(({ id, corpo }, i) => corpo.setFrame(`${id}_parada_${(Math.floor(tempo / 170) + i * 3) % 6}`)); }

  voltar() {
    if (this.cedo) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
