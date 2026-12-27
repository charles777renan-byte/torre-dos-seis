import { PODERES } from '../dados/poderes.js';
import { registrarDica } from '../sistemas/salvamento.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto } from './ui.js';
import { botao } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const TINTA = 0x4a2c28;
const PARAGRAFOS = [
  'No meio do reino de Valdória há uma torre que ninguém construiu. Ela cresce, bebe a magia da terra e solta monstros.',
  'O reino chamou seis pessoas de outro mundo, uma para cada magia. Quem chegar ao topo volta para casa.',
  'Cinco entraram antes de você e sumiram. O poder deles correu para o seu pergaminho, Asahi: enquanto as luzes brilharem, eles estão vivos. Quatro páginas seguem apagadas, e ninguém sabe de quem eram.',
];
const PAUSA = 0.9; // segundos entre um trecho e outro

/** Abertura em pergaminho. Aparece sozinha só na primeira partida. */
export class Historia extends Phaser.Scene {
  constructor() { super('Historia'); }

  create() {
    const { width, height } = TELA;
    const cx = width / 2;
    registrarDica('historia');
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0c0e20, 0.6).setOrigin(0);
    const g = this.add.graphics();
    g.fillStyle(0x12142a, 0.6).fillRect(cx - 186, 44, 380, 268);
    g.fillStyle(0xe8d6ac).fillRect(cx - 184, 40, 368, 264);
    // Bordas gastas e os dois rolos
    for (let i = 0; i < 34; i++) for (const lado of [-1, 1]) if ((i * 7 + lado) % 5 < 2) g.fillStyle(0xc9ae7c).fillRect(cx + (lado < 0 ? -184 : 181), 52 + i * 7, 3, 4 + ((i * 3) % 4));
    for (const y of [32, 296]) {
      g.fillStyle(0x7a4a34).fillRect(cx - 200, y, 400, 16);
      g.fillStyle(0xd8bd88).fillRect(cx - 188, y + 1, 376, 14);
      g.fillStyle(0xf4e8c8).fillRect(cx - 188, y + 3, 376, 3);
      g.fillStyle(0xb09060).fillRect(cx - 188, y + 12, 376, 3);
      for (const x of [cx - 206, cx + 196]) g.fillStyle(0xffd35c).fillRect(x, y - 2, 10, 20).fillStyle(0xa8702c).fillRect(x, y + 14, 10, 4);
    }
    // As seis magias: a de Asahi firme, as outras pulsam
    this.luzes = Object.entries(PODERES).slice(0, 6).map(([id, p], i) => ({ id, imagem: this.add.image(cx - 144 + i * 32, 72, 'arte', p.icone) }));
    for (let i = 6; i < 10; i++) g.fillStyle(0xd0b98a).fillRect(cx - 153 + i * 32, 63, 18, 18).fillStyle(0xbda271).fillRect(cx - 151 + i * 32, 65, 14, 14).fillStyle(0xd0b98a).fillRect(cx - 145 + i * 32, 71, 2, 2);
    this.trechos = PARAGRAFOS.map((t, i) => texto(this, cx, 100 + i * 56, t, { origem: 0.5, largura: 320, alinhar: 1, cor: TINTA }).setVisible(i === 0));
    this.t = 0;
    botao(this, cx - 80, 320, 160, { tecla: 'Enter', nome: 'Subir a torre', tom: 'azul' });
    const seguir = () => { tocar('confirmar'); this.scene.start('Preparo'); };
    this.add.zone(0, 0, width, height).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', seguir);
    aoTeclar(this, { Enter: seguir, NumpadEnter: seguir, Space: seguir, Escape: () => this.scene.start('Titulo') });
  }

  update(tempo, delta) {
    this.t += delta / 1000;
    this.trechos.forEach((t, i) => t.setVisible(this.t >= i * PAUSA));
    this.luzes.forEach(({ id, imagem }, i) => imagem.setAlpha(id === 'fogo' ? 1 : 0.65 + 0.3 * Math.sin(tempo / 400 + i)));
  }
}
