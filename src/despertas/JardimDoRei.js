import { TronoDeEspinhos } from '../poderes/TronoDeEspinhos.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const VOLTA = Math.PI * 2;

/** Trono de Espinhos desperto: ao sair do lugar, os espinhos ficam e lutam sozinhos. */
export class JardimDoRei extends forma(TronoDeEspinhos, 'trono') {
  constructor(cena, dados) {
    super(cena, dados);
    for (const s of this.espinhos) s.sprite.setTexture('espinho_real', 0);
    this.assento = this.imagem('trono_real', 0, 9.65).setOrigin(0.5, 0.86);
    this.jardins = Array.from({ length: this.forma.jardins }, () => ({ t: 0, x: 0, y: 0, forca: 0, golpe: 0, brota: 0, espinhos: this.canteiro() }));
  }

  /** Menos espinhos que o trono, com rosas: de longe se vê qual é qual. */
  canteiro() {
    const lista = [];
    for (let i = 1; i <= 4; i++) {
      const quantos = Math.round((this.raioDe(i) * VOLTA) / 44);
      for (let k = 0; k < quantos; k++) lista.push({ sprite: this.imagem((k + i) % 3 ? 'espinho_real' : 'rosa_real', 0, 10).setOrigin(0.5, 0.85), rosa: !((k + i) % 3), anel: i, a: (k / quantos) * VOLTA + i * 0.7 });
    }
    return lista;
  }

  /** Dentro de um jardim você também está protegido. */
  amortecer(dano) {
    const sobra = super.amortecer(dano);
    if (dano <= 0 || this.forca >= 1) return sobra;
    const { jogador } = this.cena;
    const dentro = this.jardins.some((q) => q.t > 0 && Math.hypot(q.x - jogador.x, q.y - jogador.y) < this.raioDe(q.forca));
    return dentro ? dano * (1 - this.nivel.protege / 100) : sobra;
  }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador } = cena;
    const ficou = this.forca >= f.minimo && Math.hypot(jogador.x - this.x, jogador.y - this.y) > 10;
    if (ficou) this.plantar();
    // Cresce um pouco mais depressa que antes.
    super.avancar(dt, n, jogador.parada ? { ...atributos, recarga: atributos.recarga * f.cresce } : atributos);
    for (const q of this.jardins) {
      if (q.t <= 0) continue;
      q.t -= dt;
      q.brota -= dt;
      if ((q.golpe -= dt) > 0) continue;
      q.golpe = dados.ritmo * atributos.recarga;
      q.brota = 0.16;
      cena.horda.noCirculo(q.x, q.y, this.raioDe(q.forca) * atributos.area, (e) => { cena.horda.tontear(e, dados.lento); this.ferir(e, n.dano * f.parte, atributos, q.x, q.y, 20); });
    }
  }

  /** Coroado, o próprio trono também fura mais fundo. */
  furar(n, atributos, vezes) { super.furar({ ...n, dano: n.dano * this.forma.assento }, atributos, vezes); }

  plantar() {
    const q = this.jardins.reduce((a, b) => (b.t < a.t ? b : a));
    Object.assign(q, { t: this.forma.dura, x: this.x, y: this.y, forca: Math.floor(this.forca), golpe: 0.2, brota: 0 });
    this.forca = 0;
    tocar('trono');
  }

  desenhar(tempo) {
    super.desenhar(tempo);
    const area = this.areaMinha ?? this.cena.atuais.area;
    this.assento.setVisible(this.forca > 0.6).setPosition(Math.round(this.x), Math.round(this.y) + 6).setAlpha(Math.min(1, this.forca));
    for (const q of this.jardins) for (const s of q.espinhos) {
      const de = q.t > 0 && s.anel <= q.forca;
      s.sprite.setVisible(de);
      if (!de) continue;
      const r = this.raioDe(s.anel) * area - 6;
      const seca = q.t < 0.8;
      const x = Math.round(q.x + Math.cos(s.a) * r);
      const y = Math.round(q.y + Math.sin(s.a) * r + 4);
      const { jogador } = this.cena;
      const tampa = Math.abs(x - jogador.x) < 26 && Math.abs(y - jogador.y - 8) < 34; // perto de você, por trás
      s.sprite.setPosition(x, y).setFrame(s.rosa ? (seca ? 0 : 1) : q.brota > 0 ? 2 : seca ? 0 : 1)
        .setFlipX(Math.cos(s.a) < 0).setDepth(!tampa && y > jogador.y ? 20.3 : CONTRASTE.fundo);
    }
  }
}
