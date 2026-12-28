import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

const CORES = [0xff8a5a, 0xffd860, 0x7affb8, 0x7ad8ff, 0xb090ff, 0xff9ae0];

/** Gelo + Luz: Asahi dispara em um cristal de gelo, que divide o feixe em seis. */
export class Prisma extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.carga = 0.6;
    this.fase = 'carga';
    this.t = 0;
    this.pulsos = 0;
    this.angulo = 0;
    this.x = 0;
    this.y = 0;
    this.entrada = this.imagem('feixe', 0, 13).setOrigin(0, 0.5);
    this.saidas = CORES.map((cor) => this.imagem('feixe', 0, 13).setOrigin(0, 0.5).setTint(cor));
    this.cristal = this.imagem('arte', 'cristal_prisma', 14);
  }

  medidor() { return this.fase === 'carga' ? Math.min(1, this.carga) : 1; }

  avancar(dt, n, atributos) {
    const { dados } = this;
    const { jogador, horda, efeitos } = this.cena;
    if (this.fase === 'carga') {
      this.carga += (dt * (jogador.parada ? 2 : 1)) / (dados.recarga * atributos.recarga);
      if (this.carga < 1) return;
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.distancia);
      if (!alvo) return;
      Object.assign(this, { fase: 'preparo', t: dados.preparo, x: alvo.x, y: alvo.y, carga: 0, angulo: Math.random() * Math.PI });
      efeitos.anim('nova_gelo', 7, this.x, this.y, { escala: 0.35, duracao: 0.3, camada: 9 });
      tocar('gelo', { x: this.x, y: this.y });
      return;
    }
    this.t -= dt;
    if (this.fase === 'preparo') {
      if (this.t > 0) return;
      Object.assign(this, { fase: 'feixe', t: dados.duracao, pulsos: 0 });
      tocar('prisma', { x: this.x, y: this.y });
    }
    this.angulo += dados.giro * dt;
    this.comprimento = n.alcance * atributos.area;
    this.largura = dados.largura * atributos.area;
    jogador.posar('corte_1', 0.05);
    if (Math.abs(this.x - jogador.x) > 4) jogador.olhar = Math.sign(this.x - jogador.x);
    const passou = dados.duracao - this.t;
    while (this.pulsos < dados.pulsos && passou >= this.pulsos * (dados.duracao / dados.pulsos)) this.pulsar(n, atributos);
    if (this.t > 0) return;
    this.fase = 'carga';
    efeitos.luz.explode(8, this.x, this.y);
  }

  /** Cada pulso fere uma vez, mesmo onde os raios se cruzam. O último congela. */
  pulsar(n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.pulsos++;
    const atingidos = new Set();
    const marcar = (e) => atingidos.add(e);
    horda.naFaixa(jogador.x, jogador.y, this.x, this.y, this.largura, marcar);
    for (let i = 0; i < dados.raios; i++) {
      const a = this.angulo + (i / dados.raios) * Math.PI * 2;
      horda.naFaixa(this.x, this.y, this.x + Math.cos(a) * this.comprimento, this.y + Math.sin(a) * this.comprimento, this.largura, marcar);
    }
    for (const e of atingidos) {
      if (this.pulsos === dados.pulsos) horda.prender(e, n.congela, n.dano * atributos.dano, 'prisma');
      cena.danificar(e, n.dano * atributos.dano, 'prisma', this.x, this.y, 15);
    }
    this.provar(atingidos.size);
    cena.efeitos.tremer(1, 60);
  }

  desenhar(tempo) {
    const ativo = this.fase === 'feixe';
    const q = Math.floor(tempo * 20) % 4;
    const { jogador } = this.cena;
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    this.cristal.setVisible(this.fase !== 'carga').setPosition(x, y - 4).setScale(ativo && q % 2 ? 1.15 : 1);
    this.entrada.setVisible(ativo);
    if (ativo) {
      const dx = x - jogador.x;
      const dy = y - jogador.y;
      this.entrada.setPosition(Math.round(jogador.x), Math.round(jogador.y - 3)).setRotation(Math.atan2(dy, dx)).setFrame(q).setScale(Math.hypot(dx, dy) / 250, 0.6);
    }
    this.saidas.forEach((f, i) => {
      f.setVisible(ativo);
      if (ativo) f.setPosition(x, y).setRotation(this.angulo + (i / this.saidas.length) * Math.PI * 2).setFrame(q).setScale(this.comprimento / 256, this.largura / 24);
    });
  }
}
