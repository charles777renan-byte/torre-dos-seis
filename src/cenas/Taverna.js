import { PRATOS } from '../dados/vila.js';
import { trocarPrato } from '../sistemas/vila.js';
import { carregar, mudarProgresso } from '../sistemas/salvamento.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { folhaDoMorador } from '../arte/moradores.js';
import { texto } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, fundoDaCor, botao, navegar } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const FALAS = { ensopado: 'Forte, como minha avó fazia. Com ele, você levanta mais uma vez.', torta: 'Para comer nos degraus, entre um andar e outro.', mingau: 'Brilha, mas é gostoso. Começa a subida com pressa.' };
const PROTECAO = 300; // ms sem aceitar outro toque, contra clique duplo

/** A taverna de Berta: o prato que vai com você em toda subida, até trocar. Com "guarda", é a da sala de testes. */
export class Taverna extends Phaser.Scene {
  constructor() { super('Taverna'); }

  create({ volta, guarda }) {
    this.scene.bringToTop();
    Object.assign(this, { volta, guarda, saindo: false, pronto: performance.now() + PROTECAO });
    this.prato = carregar(guarda).vila.prato;
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, TELA.width, TELA.height, 0x0d0b1c, 0.72).setOrigin(0);
    const g = this.add.graphics();
    painelDePedra(this, g, 10, 12, 190, 290, 'Taverna de Berta');
    painelDePedra(this, g, 208, 12, 422, 290, 'Um prato antes de subir');
    this.balcao(g);
    ret(g, 17, 221, 176, 74, PEDRA.funda);
    ret(g, 18, 222, 174, 72, 0xece2c6);
    ret(g, 18, 222, 174, 2, 0xffffff);
    for (let i = 0; i < 6; i++) ret(g, 105 - i, 216 + i, i * 2 + 1, 1, 0xffffff);
    this.fala = texto(this, 26, 230, '', { largura: 160, cor: 0x3c2630 });
    texto(this, 222, 40, 'É por conta da casa. Ele vale em toda subida, até você trocar.', { cor: PEDRA.fraco });
    this.itens = Object.keys(PRATOS).map((id, i) => this.linha(id, 58 + i * 78));
    this.itens.push(botao(this, 12, 316, 94, { tecla: 'Esc', nome: 'Voltar', usar: () => this.voltar() }));
    const nav = navegar(this, this.itens, { inicial: Math.max(0, Object.keys(PRATOS).indexOf(this.prato)), aoFocar: (q) => { if (q.prato) this.fala.setText(FALAS[q.prato]); } });
    aoTeclar(this, { ...nav.teclas, Escape: () => this.voltar() });
  }

  /** Berta atrás do balcão, com o fogão aceso. */
  balcao(g) {
    ret(g, 16, 38, 178, 174, 0x2a2030);
    for (let y = 38; y < 212; y += 14) ret(g, 16, y, 178, 1, 0x1e1626);
    for (const [y, xs] of [[70, [30, 46, 158, 174]], [104, [30, 174]]]) {
      ret(g, 20, y + 10, 40, 3, 0x7c4a36);
      ret(g, 148, y + 10, 40, 3, 0x7c4a36);
      for (const x of xs) this.add.image(x, y + 2, 'arte', x % 4 ? 'icone_caneca' : 'icone_pocao');
    }
    ret(g, 60, 150, 90, 62, 0xc98a2c, 0.12);
    ret(g, 78, 130, 54, 82, 0xffc23c, 0.1);
    this.berta = this.add.image(105, 205, folhaDoMorador(this, 'berta'), 'berta_parada_0').setScale(4).setOrigin(0.5, 51 / 76);
    const b = this.add.graphics();
    ret(b, 16, 186, 178, 28, 0x7c4a36);
    ret(b, 16, 186, 178, 4, 0xb87a4a);
    ret(b, 16, 190, 178, 1, 0x4a2c34);
    for (let x = 34; x < 190; x += 30) ret(b, x, 191, 1, 23, 0x4a2c34);
    [['icone_ensopado', 34], ['icone_torta', 172]].forEach(([icone, x]) => this.add.image(x, 180, 'arte', icone));
  }

  linha(id, y) {
    const d = PRATOS[id];
    const g = this.add.graphics();
    const [x, l, a] = [222, 394, 70];
    this.add.image(x + 36, y + 35, 'arte', d.icone).setScale(3);
    texto(this, x + 74, y + 9, d.nome, { escala: 2, cor: PEDRA.texto });
    texto(this, x + 74, y + 38, d.texto, { largura: 306, cor: PEDRA.texto });
    const selo = texto(this, x + l - 10, y + 14, '', { origem: 1, cor: PEDRA.sobe });
    const item = {
      x, y, l, a, dentro: 3, prato: id, usar: () => this.servir(id),
      pintar: (foco) => {
        const vai = id === this.prato;
        g.clear();
        vaga(g, x, y, l, vai ? d.cor : PEDRA.junta, vai ? fundoDaCor(d.cor) : foco ? PEDRA.aceso : PEDRA.funda, a);
        vaga(g, x + 6, y + 6, 58, d.cor, fundoDaCor(d.cor));
        selo.setText(vai ? 'Vai com você' : '');
      },
    };
    item.pintar(false);
    return item;
  }

  servir(id) {
    if (this.saindo || performance.now() < this.pronto) return;
    if (id === this.prato) { this.voltar(); return; } // escolher de novo o que já está servido fecha a mesa
    const { feito, progresso } = mudarProgresso((p) => trocarPrato(p.vila, id), this.guarda);
    if (!feito) return;
    this.prato = progresso.vila.prato;
    tocar('equipar');
    this.fala.setText('Servido! Boa subida.');
    this.itens.forEach((q) => { if (q.prato) q.pintar(q.prato === id); });
  }

  update(tempo) { this.berta.setFrame(`berta_parada_${Math.floor(tempo / 170) % 6}`); }

  voltar() {
    if (this.saindo || performance.now() < this.pronto) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
