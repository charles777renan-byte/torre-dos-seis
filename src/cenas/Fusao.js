import { FUSOES } from '../dados/fusoes.js';
import { PODERES } from '../dados/poderes.js';
import { herancasDe } from '../sistemas/herancas.js';
import { rupturasHerdadas } from '../sistemas/relatorio.js';
import { HEROIS } from '../dados/herois.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { opcoes } from '../sistemas/opcoes.js';
import { texto } from './ui.js';
import { PEDRA, vaga, pano, cantosDeFoco, fundoDaCor } from './pecas.js';
import { festa } from './festa.js';
import { TELA, tremorDe } from '../sistemas/tela.js';

const ORBITA = 0.2;
const CHOQUE = 0.8;
const NOME = 1.1;
const FIM = 2.3; // o nome fica um pouco mais na tela para dar tempo de ler
const COM_DOM = 0.7; // há uma linha a mais para ler
const POR_HERANCA = 0.5;
const CASA = { x: 270, y: 72, l: 100 }; // onde a fusão nasce

/** Animação de fusão: os dois elementos orbitam o herói, colidem e viram uma fusão. */
export class Fusao extends Phaser.Scene {
  constructor() { super('Fusao'); }

  create({ jogo, id, nova }) {
    const { width, height } = TELA;
    const nivel = jogo.estado.poderes[id];
    const doDom = nivel > 1; // só o Dom de Asahi faz uma fusão nascer adiantada
    Object.assign(this, { jogo, id, t: 0, fim: FIM + (doDom ? COM_DOM : 0), colidiu: false, terminou: false });
    const f = FUSOES[id];
    this.cores = f.par.map((e) => PODERES[e].cor);
    this.meio = { x: width / 2, y: CASA.y + CASA.l / 2 };
    this.fundo = this.add.rectangle(0, 0, width, height, 0x120a1c, 0).setOrigin(0);
    festa(this, this.meio.x, this.meio.y, this.cores, { forca: 0.7 });
    this.casas = this.add.graphics().setVisible(false);
    const lados = f.par.map((e, i) => {
      const x = this.meio.x + (i ? 1 : -1) * 130;
      vaga(this.casas, x - 24, this.meio.y - 24, 48, PODERES[e].cor, fundoDaCor(PODERES[e].cor));
      return x;
    });
    vaga(this.casas, CASA.x, CASA.y, CASA.l, PEDRA.ouro, fundoDaCor(f.cor));
    this.sinais = [-78, 78].map((d) => texto(this, this.meio.x + d, this.meio.y - 16, '+', { escala: 2, origem: 0.5, contorno: true }).setVisible(false));
    this.icones = f.par.map((e, i) => Object.assign(this.add.image(0, 0, 'arte', PODERES[e].icone).setScale(3), { lado: lados[i] }));
    this.corpo = this.add.image(this.meio.x, 252, jogo.folha, jogo.quadro('carga_0')).setScale(4);
    this.fusao = this.add.image(this.meio.x, this.meio.y, 'arte', f.icone).setScale(5).setVisible(false);
    this.cantos = cantosDeFoco(this);
    this.faixa = this.add.graphics().setVisible(false);
    this.titulo = texto(this, width / 2, 209, f.nome, { escala: 4, origem: 0.5, contorno: true }).setVisible(false);
    const l = this.titulo.width + 60;
    // Nomes compridos vão um pouco para a direita, para não cobrir o herói.
    const cx = Math.max(width / 2, 148 + l / 2);
    this.titulo.setX(cx);
    pano(this.faixa, cx - l / 2 - 6, 212, l, 46);
    this.legenda = texto(this, cx, 270, jogo.treino ? 'Modo de testes: não conta no Grimório' : nova ? 'Nova página no Grimório!' : 'As duas magias se unem outra vez', { origem: 0.5, cor: PEDRA.ouro, contorno: true }).setVisible(false);
    this.dom = texto(this, cx, 286, doDom ? `${HEROIS[jogo.estado.heroi].dom.nome}: ela já nasce no nível ${nivel}` : '', { origem: 0.5, cor: PEDRA.texto, contorno: true }).setVisible(false);
    // As Rupturas que passaram das magias, se havia, e o que cada caminho deixou nela.
    const herda = [...rupturasHerdadas(jogo.estado, id), ...herancasDe(jogo.estado, id).map((h) => ({ frase: `${h.nome}: ${h.curto}`, cor: h.cor }))];
    this.herda = herda.map((h, i) => texto(this, cx, (doDom ? 302 : 288) + i * 14, h.frase, { origem: 0.5, cor: h.cor, contorno: true }).setVisible(false));
    this.fim += herda.length * POR_HERANCA;
    this.clarao = this.add.rectangle(0, 0, width, height, 0xffffff, 0).setOrigin(0).setDepth(50);
    const pular = () => { if (this.t > 0.15) this.encerrar(); };
    aoTeclar(this, { Space: pular, Enter: pular, NumpadEnter: pular });
    this.input.on(Phaser.Input.Events.POINTER_DOWN, pular);
    tocar('fusao', { par: f.par });
  }

  update(tempo, delta) {
    this.t += Math.min(delta, 50) / 1000;
    const { t, meio } = this;
    this.fundo.setFillStyle(0x120a1c, Math.min(0.8, t * 4));
    if (t < CHOQUE) {
      const p = Math.max(0, Math.min(1, (t - ORBITA) / (CHOQUE - ORBITA)));
      const raio = 170 * (1 - p * p * p);
      this.icones.forEach((ic, i) => {
        const a = i * Math.PI + p * p * 11;
        ic.setPosition(Math.round(meio.x + Math.cos(a) * raio), Math.round(meio.y + Math.sin(a) * raio * 0.45));
      });
      this.corpo.setFrame(this.jogo.quadro(`carga_${Math.floor(t * 12) % 4}`));
      return;
    }
    if (!this.colidiu) this.colidir();
    const golpe = Math.floor((t - CHOQUE) / 0.05);
    this.corpo.setFrame(this.jogo.quadro(golpe < 2 ? `desce_${golpe}` : 'corte_1'));
    this.fusao.setScale(t < CHOQUE + 0.08 ? 7 : 5);
    const cor = t < CHOQUE + 0.1 ? 0xffffff : this.cores[Math.floor(tempo / 50) % 2];
    this.clarao.setFillStyle(cor, opcoes.claroes ? Math.max(0, 0.85 - (t - CHOQUE) * 2.6) : 0);
    if (t >= NOME) for (const o of [this.faixa, this.titulo, this.legenda, this.dom, ...this.herda]) o.setVisible(true);
    if (t >= this.fim) this.encerrar();
  }

  /** As duas magias se encontram: a fusão ocupa o centro e cada uma vai para o seu lado. */
  colidir() {
    this.colidiu = true;
    this.casas.setVisible(true);
    this.fusao.setVisible(true);
    this.sinais.forEach((s) => s.setVisible(true));
    this.icones.forEach((ic) => ic.setPosition(ic.lado, this.meio.y).setScale(2));
    this.corpo.setPosition(96, 292).setDepth(1); // na frente da faixa
    this.cantos.em({ x: CASA.x, y: CASA.y, l: CASA.l, a: CASA.l });
    if (opcoes.tremor) this.cameras.main.shake(260, tremorDe(0.008));
    tocar('uniao', { par: FUSOES[this.id].par });
  }

  encerrar() {
    if (this.terminou) return;
    this.terminou = true;
    this.scene.stop();
    this.jogo.concluirFusao(this.id);
  }
}
