import { opcoes, mudarOpcao } from '../sistemas/opcoes.js';
import { aplicarVolumes, tocar } from '../sistemas/som.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { texto } from './ui.js';
import { PEDRA, VIDA, barra, vaga, painelDePedra, botao, navegar } from './pecas.js';
import { MODOS_DE_CONTRASTE } from '../dados/contraste.js';
import { TELA, TAMANHOS, aplicarTamanho } from '../sistemas/tela.js';

const X = 182;
const L = 276;
const Y0 = 52;
const PASSO = 24;
const A = 23; // altura de cada linha
const VOLUME = 330; // onde começa a fileira de cristais
const VAO = 12;

const LINHAS = [
  { chave: 'musica', nome: 'Música', tipo: 'volume' },
  { chave: 'efeitos', nome: 'Efeitos sonoros', tipo: 'volume' },
  { chave: 'som', nome: 'Som (tecla M)' },
  { chave: 'tremor', nome: 'Tremor de tela' },
  { chave: 'claroes', nome: 'Clarões' },
  { chave: 'festa', nome: 'Festa ao subir de nível' },
  { chave: 'numeros', nome: 'Números de dano' },
  { chave: 'tamanho', nome: 'Interface da luta', tipo: 'escolha', nomes: TAMANHOS.map((t) => t.nome) },
  { chave: 'contraste', nome: 'Contraste (tecla C)', tipo: 'escolha', nomes: MODOS_DE_CONTRASTE.map((m) => m.nome) },
  { chave: 'tela', nome: 'Tela cheia' },
];

export class Opcoes extends Phaser.Scene {
  constructor() { super('Opcoes'); }

  create({ volta }) {
    const { width, height } = TELA;
    this.volta = volta;
    const pronto = performance.now() + 300; // o clique duplo de quem abriu não vale aqui
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    painelDePedra(this, this.add.graphics(), 170, 26, 300, 306, 'Opções');
    this.g = this.add.graphics();
    this.textos = LINHAS.map((l, i) => ({ nome: texto(this, X + 10, Y0 + i * PASSO + 6, l.nome), valor: texto(this, 0, Y0 + i * PASSO + 6, '', { origem: 0.5 }) }));
    const itens = LINHAS.map((l, i) => ({
      x: X, y: Y0 + i * PASSO, l: L, a: A, dentro: 2, usar: () => this.mudar(i, 1),
      // No volume, o clique vale o cristal onde caiu.
      clicar: (p) => {
        if (performance.now() < pronto) return;
        if (l.tipo !== 'volume') this.mudar(i, l.tipo === 'escolha' && p.worldX >= 366 && p.worldX < 387 ? -1 : 1);
        else if (p.worldX > VOLUME - 14) this.definir(l, Math.max(0, Math.min(10, Math.ceil((p.worldX - VOLUME) / VAO))));
      },
    }));
    this.amostra();
    itens.push(botao(this, 372, 298, 84, { tecla: 'Esc', nome: 'Voltar', a: 22, usar: () => this.voltar() }));
    texto(this, X, 304, 'Setas: mudar', { cor: PEDRA.fraco });
    this.nav = navegar(this, itens);
    const lado = (d) => () => { if (this.nav.foco < LINHAS.length) this.mudar(this.nav.foco, d); };
    aoTeclar(this, { ...this.nav.teclas, ArrowLeft: lado(-1), KeyA: lado(-1), ArrowRight: lado(1), KeyD: lado(1), Escape: () => this.voltar(), KeyP: () => this.voltar() });
  }

  mudar(i, sentido) {
    const l = LINHAS[i];
    if (l.tipo === 'volume') this.definir(l, Math.max(0, Math.min(10, opcoes[l.chave] + sentido)));
    else if (l.tipo === 'escolha') {
      this.definir(l, (opcoes[l.chave] + sentido + l.nomes.length) % l.nomes.length);
      if (l.chave === 'tamanho') { aplicarTamanho(this.game); this.amostra(); }
    }
    else if (l.chave === 'tela') this.scale.toggleFullscreen();
    else this.definir(l, !opcoes[l.chave]);
  }

  /** Um pedaço da interface da luta, no tamanho escolhido, para ver sem sair daqui. */
  amostra() {
    for (const o of this.partes ?? []) o.destroy();
    const fundo = this.add.graphics();
    painelDePedra(this, fundo, 480, 150, 152, 112);
    const g = this.add.graphics();
    vaga(g, 10, 24, 22, 0xff9a3c); vaga(g, 34, 24, 22, 0x9fdcff);
    barra(g, 10, 8, 82, 10, 0.7, ...VIDA.cheia);
    const t = (x, y, c, dados) => texto(this, x, y, c, { contorno: true, ...dados });
    const hud = this.add.container(484, 178, [g, this.add.image(21, 35, 'arte', 'icone_fogo'), this.add.image(45, 35, 'arte', 'icone_gelo'), t(51, 6, '70/100', { origem: 0.5 }), t(32, 34, '5', { origem: 1, cor: PEDRA.ouro }), t(56, 34, '3', { origem: 1, cor: PEDRA.ouro })]);
    this.partes = [fundo, hud.setScale(TAMANHOS[opcoes.tamanho].escala), texto(this, 556, 158, 'Interface da luta', { origem: 0.5, cor: PEDRA.fraco })];
  }

  definir(l, valor) {
    mudarOpcao(l.chave, valor);
    aplicarVolumes();
    tocar('carta');
  }

  /** Redesenha sempre: a tecla M e o Esc da tela cheia mudam valores por fora. */
  update() {
    const g = this.g.clear();
    LINHAS.forEach((l, i) => {
      const y = Y0 + i * PASSO;
      const f = i === this.nav.foco;
      g.fillStyle(f ? PEDRA.aceso : i % 2 ? 0x1f1e32 : PEDRA.faixa).fillRect(X, y, L, A);
      const { nome, valor } = this.textos[i];
      nome.setTint(f ? PEDRA.ouro : PEDRA.texto);
      if (l.tipo === 'volume') { for (let k = 0; k < 10; k++) this.cristal(g, VOLUME + k * VAO, y + 4, k < opcoes[l.chave]); return; }
      if (l.tipo === 'escolha') {
        g.fillStyle(PEDRA.funda).fillRect(366, y + 5, 84, 15).fillStyle(PEDRA.junta).fillRect(367, y + 6, 82, 13);
        for (let k = 0; k < 4; k++) g.fillStyle(PEDRA.ouro).fillRect(371 + k, y + 12 - k, 1, k * 2 + 1).fillRect(444 - k, y + 12 - k, 1, k * 2 + 1);
        valor.setText(l.nomes[opcoes[l.chave]]).setX(408);
        return;
      }
      const ligado = l.chave === 'tela' ? this.scale.isFullscreen : opcoes[l.chave];
      g.fillStyle(PEDRA.funda).fillRect(396, y + 5, 54, 15).fillStyle(ligado ? 0x2c6a3c : PEDRA.junta).fillRect(397, y + 6, 52, 13).fillStyle(PEDRA.clara).fillRect(ligado ? 433 : 398, y + 7, 15, 11);
      valor.setText(ligado ? 'Sim' : 'Não').setX(ligado ? 414 : 432);
    });
  }

  /** Cristal de mana: aceso conta um ponto de volume. */
  cristal(g, x, y, aceso) {
    for (let i = 0; i < 16; i++) {
      const m = Math.round(4.5 * (1 - Math.abs(i - 7.5) / 8));
      g.fillStyle(PEDRA.funda).fillRect(x + 4 - m, y + i, m * 2 + 2, 1);
      if (i > 1 && i < 14 && m > 0) g.fillStyle(aceso ? PEDRA.mana : PEDRA.junta).fillRect(x + 5 - m, y + i, m * 2, 1);
    }
    if (aceso) g.fillStyle(0xc4f4ff).fillRect(x + 4, y + 5, 1, 4);
  }

  voltar() {
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
