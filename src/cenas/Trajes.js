import { TRAJES_POR_HEROI } from '../dados/vila.js';
import { ESPACOS } from '../dados/equipamentos.js';
import { ESPECIAIS, especialDe } from '../dados/especiais.js';
import { HEROIS, HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { SKINS } from '../dados/skins.js';
import { comEsteTraje, guardarTraje, pecaDoTraje, soltarTraje, trajeDeAgora, trajesDe, vestirTraje } from '../sistemas/vila.js';
import { descreverPeca } from '../sistemas/equipamentos.js';
import { temSkin } from '../sistemas/skins.js';
import { carregar, mudarProgresso } from '../sistemas/salvamento.js';
import { ondeEsta } from '../sistemas/mapa.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { folhaDe } from '../arte/vestir.js';
import { texto } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, botao, cantosDeFoco, casaDePeca, fundoDaCor, seletorDeHerois } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const CARTAO = { x: 22, y: 82, l: 192, a: 214, passo: 202 };
const PROTECAO = 300; // ms sem aceitar outro toque, contra clique duplo
const CURTO = { cajado: 'Sem cajado', manto: 'Sem manto', luvas: 'Sem luvas' };

/** O ateliê de Lina: até três trajes por herói, com as peças, a habilidade e a skin juntas. Com "guarda", é o da sala de testes. */
export class Trajes extends Phaser.Scene {
  constructor() { super('Trajes'); }

  create({ volta, guarda, heroi }) {
    this.scene.bringToTop();
    this.p = carregar(guarda);
    this.livres = JOGAVEIS.filter((id) => id === HEROI_PADRAO || this.p.herois[id]);
    const quem = heroi ?? this.p.heroi;
    Object.assign(this, { volta, guarda, partes: [], fila: null, confirmando: null, aviso: '', saindo: false, heroi: this.livres.includes(quem) ? quem : HEROI_PADRAO });
    this.proteger();
    this.focarNoDeAgora();
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, TELA.width, TELA.height, 0x0d0b1c, 0.72).setOrigin(0);
    painelDePedra(this, this.add.graphics(), 10, 12, 620, 292, 'Ateliê de Lina');
    this.g = this.add.graphics();
    this.cantos = cantosDeFoco(this);
    this.montar();
    const andar = (d) => () => this.focar(this.foco + d);
    const outro = () => this.trocarHeroi(this.livres[(this.livres.indexOf(this.heroi) + 1) % this.livres.length]);
    const usar = () => this.fazer(this.traje ? 'vestir' : 'guardar');
    aoTeclar(this, {
      ArrowLeft: andar(-1), KeyA: andar(-1), ArrowRight: andar(1), KeyD: andar(1), Tab: outro, KeyQ: outro, Enter: usar, NumpadEnter: usar, Space: usar,
      KeyG: () => this.fazer('guardar'), KeyX: () => this.fazer('soltar'), Delete: () => this.fazer('soltar'), Escape: () => this.voltar(),
      ...Object.fromEntries(Array.from({ length: TRAJES_POR_HEROI }, (_, i) => [`Digit${i + 1}`, () => this.focar(i)])),
    });
  }

  proteger() { this.pronto = performance.now() + PROTECAO; }

  get lista() { return trajesDe(this.p.vila, this.heroi); }
  get traje() { return this.lista[this.foco]; }

  /** Abre no traje que o herói está usando; se nenhum bate, no primeiro lugar livre. */
  focarNoDeAgora() {
    const usa = this.lista.findIndex((t) => comEsteTraje(this.p, this.heroi, t));
    this.foco = usa >= 0 ? usa : Math.max(0, this.lista.indexOf(null));
  }

  focar(i) {
    if (i < 0 || i >= TRAJES_POR_HEROI || i === this.foco) return;
    Object.assign(this, { foco: i, confirmando: null, aviso: '' });
    tocar('menu');
    this.montar();
  }

  trocarHeroi(id) {
    if (id === this.heroi || this.saindo) return;
    Object.assign(this, { heroi: id, confirmando: null, aviso: '' });
    this.focarNoDeAgora();
    tocar('menu');
    this.montar();
  }

  /** [id, tecla, rótulo, tom, dá para fazer, por que não]. */
  acoes() {
    const usa = comEsteTraje(this.p, this.heroi, this.traje);
    return [
      ['vestir', 'Enter', usa ? 'Vestindo' : 'Vestir', 'azul', Boolean(this.traje) && !usa, usa ? `${HEROIS[this.heroi].nome} já está assim.` : 'Este lugar ainda está vazio.'],
      ['guardar', 'G', this.confirmando === 'guardar' ? 'Confirmar' : 'Guardar o de agora', this.confirmando === 'guardar' ? 'vermelho' : 'ouro', !usa, 'Este lugar já guarda o traje de agora.'],
      ['soltar', 'X', this.confirmando === 'soltar' ? 'Confirmar' : 'Esvaziar', this.confirmando === 'soltar' ? 'vermelho' : 'pedra', Boolean(this.traje), 'Este lugar já está vazio.'],
    ];
  }

  fazer(id) {
    if (this.saindo || performance.now() < this.pronto) return;
    const [, , , , pode, porque] = this.acoes().find(([a]) => a === id);
    this.proteger();
    if (!pode) { Object.assign(this, { aviso: porque, confirmando: null }); tocar('menu'); this.montar(); return; }
    const nome = `Traje ${this.foco + 1}`;
    // Perder um traje guardado pede a tecla duas vezes.
    if ((id === 'soltar' || (id === 'guardar' && this.traje)) && this.confirmando !== id) {
      this.confirmando = id;
      this.aviso = id === 'soltar' ? `Esvaziar o ${nome}? As peças continuam no Arsenal. Aperte X de novo` : `Trocar o ${nome} pelo que ${HEROIS[this.heroi].nome} usa agora? Aperte G de novo`;
      tocar('menu');
      this.montar();
      return;
    }
    this.confirmando = null;
    const feitos = { vestir: vestirTraje, guardar: guardarTraje, soltar: soltarTraje };
    this.p = mudarProgresso((p) => feitos[id](p, this.heroi, this.foco), this.guarda).progresso;
    this.aviso = { vestir: `${HEROIS[this.heroi].nome} vestiu o ${nome}.`, guardar: `${nome} guardado.`, soltar: `${nome} vazio.` }[id];
    tocar({ vestir: 'equipar', guardar: 'carta', soltar: 'menu' }[id]);
    this.montar();
  }

  montar() {
    for (const o of this.partes) o.destroy();
    const g = this.g.clear();
    const { p, heroi } = this;
    this.partes = seletorDeHerois(this, g, {
      x: 22, y: 42, l: 594, a: 32, salvo: p, livres: this.livres, atual: heroi, trocar: (id) => this.trocarHeroi(id), preso: (id) => { this.aviso = ondeEsta(p, id); tocar('menu'); this.montar(); },
    });
    this.lista.forEach((t, i) => this.cartao(t, i, g));
    this.acoes().forEach(([id, tecla, nome, tom, pode], i) => {
      const [x, l] = [[12, 130], [150, 190], [348, 120]][i];
      this.botao(x, l, tecla, nome, pode ? tom : 'apagado', () => this.fazer(id));
    });
    this.botao(534, 94, 'Esc', 'Voltar', 'pedra', () => this.voltar());
    this.partes.push(texto(this, 320, 307, this.aviso || 'Setas: escolher     Tab: outra pessoa     Na Preparação, um toque troca o traje', { origem: 0.5, contorno: true, cor: this.confirmando ? PEDRA.cai : this.aviso ? PEDRA.ouro : PEDRA.fraco }));
  }

  botao(x, l, tecla, nome, tom, fazer) {
    const b = botao(this, x, 323, l, { tecla, nome, tom });
    this.partes.push(...b.partes, this.area(b.x, b.y, b.l, b.a, fazer).on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false)));
  }

  /** Um lugar: o herói com a skin, as três peças e a habilidade. Vazio, mostra em sombra o que entraria nele. */
  cartao(t, i, g) {
    const { p, heroi, partes } = this;
    const { y, l, a } = CARTAO;
    const x = CARTAO.x + i * CARTAO.passo;
    const usa = comEsteTraje(p, heroi, t);
    const foco = i === this.foco;
    vaga(g, x, y, l, usa ? PEDRA.ouro : foco ? PEDRA.pedra : PEDRA.junta, foco ? PEDRA.aceso : PEDRA.funda, a);
    partes.push(texto(this, x + 10, y + 7, `Traje ${i + 1}`, { cor: PEDRA.ouro }), texto(this, x + l - 10, y + 7, usa ? 'Vestindo' : t ? '' : 'Vazio', { origem: 1, cor: usa ? PEDRA.sobe : PEDRA.fraco }));
    const v = t ?? trajeDeAgora(p, heroi);
    const veste = v.veste && temSkin(p, v.veste) ? v.veste : null;
    ret(g, x + 8, y + 24, 72, 96, foco ? PEDRA.faixa : PEDRA.ardosia);
    const corpo = this.add.image(x + 44, y + 112, folhaDe(this, heroi, veste), `${heroi}_parada_0`).setOrigin(0.5, 51 / 76).setScale(2);
    partes.push(corpo);
    if (!t) {
      corpo.setAlpha(0.3);
      partes.push(texto(this, x + 86, y + 34, `Guarde aqui o que ${HEROIS[heroi].nome} usa agora.`, { largura: 98, cor: PEDRA.fraco }));
    } else {
      const d = ESPECIAIS[especialDe(heroi, t.especial)];
      vaga(g, x + 88, y + 26, 24, d.cor ?? PEDRA.junta, fundoDaCor(d.cor ?? PEDRA.junta));
      partes.push(this.add.image(x + 100, y + 38, 'arte', d.icone), texto(this, x + 88, y + 54, d.nome, { largura: 98, cor: PEDRA.texto }));
      partes.push(texto(this, x + 88, y + 84, veste ? SKINS[veste].nome : 'Roupa de sempre', { largura: 98, cor: PEDRA.fraco }));
      Object.keys(ESPACOS).forEach((e, k) => {
        const py = y + 126 + k * 28;
        const q = pecaDoTraje(p, t, e);
        const f = q && descreverPeca(q);
        if (!q) vaga(g, x + 8, py, 24, PEDRA.junta, PEDRA.funda);
        else partes.push(casaDePeca(this, x + 8, py, 24, q.raridade, { calma: true }), this.add.image(x + 20, py + 12, 'arte', f.icone));
        partes.push(texto(this, x + 38, py - 1, f ? f.nome : CURTO[e], { cor: f?.cor ?? PEDRA.pedra }), texto(this, x + 38, py + 11, f ? `Nível ${q.nivel}` : t[e] ? 'A peça saiu da coleção' : '', { cor: PEDRA.fraco }));
      });
    }
    partes.push(this.area(x, y, l, a, () => { if (foco) this.fazer(t ? 'vestir' : 'guardar'); else this.focar(i); }));
    if (foco) this.cantos.em({ x: x + 3, y: y + 3, l: l - 6, a: a - 6 });
  }

  area(x, y, l, a, fazer) { return this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer); }

  voltar() {
    if (this.saindo || performance.now() < this.pronto) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
