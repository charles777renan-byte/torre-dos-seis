import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

const VOLTA = Math.PI * 2;

/** Terra + Sangue: parada, Asahi é o centro de espinhos que crescem e avançam a cada golpe que ela leva. */
export class TronoDeEspinhos extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.forca = 0; // círculos de pé, com fração
    this.golpe = 0.3;
    this.nivel = dados.niveis[0];
    this.revide = false;
    this.caidos = 0; // sem você sair do lugar
    this.x = 0;
    this.y = 0;
    this.espinhos = [];
    for (let i = 0; i < 4; i++) {
      const quantos = Math.round((this.raioDe(i + 1) * VOLTA) / 31);
      for (let k = 0; k < quantos; k++) this.espinhos.push({ sprite: this.imagem('espinho_rubro', 0, 10).setOrigin(0.5, 0.85), anel: i + 1, a: (k / quantos) * VOLTA + i * 0.4, fase: Math.random() });
    }
  }

  raioDe(aneis) { return this.dados.inicio + aneis * this.dados.passo; }

  get pedeParada() { return true; }

  medidor() { return this.forca / this.nivel.aneis; }

  aoAbater(_e, fonte) { if (fonte === 'trono') this.provar(++this.caidos); }

  /** O golpe faz os espinhos avançarem; de pé, eles seguram parte dele. */
  amortecer(dano) {
    if (dano <= 0) return dano;
    this.revide = true;
    return this.forca >= 1 ? dano * (1 - this.nivel.protege / 100) : dano;
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    if (jogador.parada) {
      if (this.forca <= 0 || Math.hypot(jogador.x - this.x, jogador.y - this.y) > 6) { this.x = jogador.x; this.y = jogador.y; this.caidos = 0; }
      const antes = Math.floor(this.forca);
      this.forca = Math.min(n.aneis, this.forca + dt / (dados.cresce * atributos.recarga));
      if (Math.floor(this.forca) > antes) tocar('trono');
    } else this.forca = Math.max(0, this.forca - dt / dados.murcha);
    if (this.revide) {
      this.revide = false;
      if (this.forca <= 0) { this.x = jogador.x; this.y = jogador.y; }
      this.forca = Math.min(n.aneis, this.forca + 1);
      this.furar(n, atributos, dados.revide);
      cena.efeitos.tremer(2, 120);
      tocar('espinhos');
      return;
    }
    if (this.forca < 0.3 || (this.golpe -= dt) > 0) return;
    this.golpe = dados.ritmo * atributos.recarga;
    this.furar(n, atributos, 1);
  }

  furar(n, atributos, vezes) {
    const { cena, dados } = this;
    const { horda } = cena;
    this.brota = 0.16;
    horda.noCirculo(this.x, this.y, this.raioDe(this.forca) * atributos.area, (e) => {
      horda.tontear(e, dados.lento);
      cena.danificar(e, n.dano * vezes * atributos.dano, 'trono', this.x, this.y, vezes > 1 ? 160 : 20);
    });
  }

  desenhar() {
    const area = this.areaMinha ?? this.cena.atuais.area;
    if (this.brota > 0) this.brota -= 1 / 60;
    for (const s of this.espinhos) {
      const alto = Math.min(1, this.forca - s.anel + 1);
      s.sprite.setVisible(alto > 0.1);
      if (alto <= 0.1) continue;
      const r = this.raioDe(s.anel) * area - 6;
      s.sprite.setFrame(this.brota > 0 ? 2 : alto < 0.6 ? 0 : 1).setPosition(Math.round(this.x + Math.cos(s.a) * r), Math.round(this.y + Math.sin(s.a) * r + 4))
        .setFlipX(Math.cos(s.a) < 0).setDepth(Math.sin(s.a) > 0 ? 20.3 : 9.7);
    }
  }
}
