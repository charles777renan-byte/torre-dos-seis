import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Arco-Íris desperto: sete anéis se abrem em volta de você, cada um com o efeito da sua cor. Ao se fechar, punem tudo o que aplicaram. */
export class SeteCeus extends forma(Poder, 'arcoIris') {
  constructor(cena, dados) {
    super(cena, dados);
    this.aneis = this.imagem('sete_ceus', 0, 3.75);
    this.brilho = this.risco(CONTRASTE.fundo);
    Object.assign(this, { fase: 'espera', t: 0.4, tique: 0, cura: 0, abertos: 0, raio: 0, giro: 0 });
  }

  medidor() { return this.fase === 'espera' ? Math.max(0, Math.min(1, 1 - this.t / this.forma.recarga)) : 1; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.t -= dt;
    this.escala = Math.min(1.4, atributos.area);
    this.raio = (f.comeco + f.faixa * 7) * this.escala;
    if (this.fase === 'espera') {
      if (this.t > 0 || !horda.maisProximos(jogador.x, jogador.y, this.raio, 1).length) return;
      Object.assign(this, { fase: 'abre', t: f.dura, tique: 0, cura: 0, abertos: 0 });
      tocar('arcoIris');
    }
    if (this.fase === 'abre') {
      this.abertos = Math.min(7, Math.floor((f.dura - this.t) / f.abre) + 1);
      if ((this.tique -= dt) <= 0) { this.tique = f.ritmo * atributos.recarga; this.colorir(n, atributos); }
      if (this.t <= 0) { this.fase = 'fecha'; this.t = f.fecha; }
    } else if (this.fase === 'fecha' && this.t <= 0) {
      this.punir(n, atributos);
      this.fase = 'espera';
      this.t = f.recarga * atributos.recarga;
    }
  }

  /** De dentro para fora: vermelho, laranja, amarelo, verde, azul, anil e violeta. */
  colorir(n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    const { x, y } = jogador;
    horda.noCirculo(x, y, (f.comeco + f.faixa * this.abertos) * this.escala, (e) => {
      const i = Math.max(0, Math.min(this.abertos - 1, Math.floor((Math.hypot(e.x - x, e.y - y) / this.escala - f.comeco) / f.faixa)));
      if (i === 0) horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano, 'arcoIris');
      else if (i === 2) horda.prender(e, dados.trava);
      else if (i === 3 && this.cura < f.curaMaxima) { this.cura += dados.cura; cena.curarPontos(dados.cura); }
      else if (i === 4) horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      else if (i === 5) horda.prender(e, dados.congela, n.golpe * atributos.dano, 'arcoIris');
      else if (i === 6) horda.tontear(e, 1);
      this.ferir(e, n.dano, atributos, x, y, i === 1 ? dados.empurrao : 0);
    });
  }

  punir(n, atributos) {
    const { cena } = this;
    const { jogador, horda, efeitos } = cena;
    const { x, y } = jogador;
    efeitos.anim('ceus_fecham', 7, x, y, { escala: this.raio / 167, duracao: 0.5, camada: 9, eco: false });
    efeitos.luz.explode(16, x, y);
    efeitos.tremer(3.5, 200);
    tocar('eclipse');
    horda.noCirculo(x, y, this.raio, (e) => {
      const efeitosNele = (e.queima > 0) + (e.preso > 0) + (e.gelo ? 1 : 0) + (e.molhado > 0) + (e.lento > 0) * 2 + (e.tonto > 0);
      this.ferir(e, n.golpe * (1 + efeitosNele), atributos, x, y, 60);
    });
  }

  desenhar(tempo) {
    const ha = this.fase !== 'espera';
    const g = this.brilho.clear().setVisible(ha);
    this.aneis.setVisible(ha);
    if (!ha) return;
    const { x, y } = this.cena.jogador;
    const { forma: f } = this;
    const k = this.fase === 'fecha' ? Math.max(0.08, this.t / f.fecha) : 1;
    this.aneis.setFrame(Math.max(0, this.abertos - 1)).setPosition(Math.round(x), Math.round(y)).setScale(this.escala * k).setRotation(tempo * 0.4);
    // Uma conta de luz corre em cada anel, uma para cada lado.
    for (let i = 0; i < this.abertos; i++) {
      const r = (f.comeco + f.faixa * (i + 0.5)) * this.escala * k;
      for (let c = 0; c < 3; c++) {
        const a = tempo * (2.6 - i * 0.2) * (i % 2 ? -1 : 1) + (c / 3) * Math.PI * 2;
        g.fillStyle(0xffffff, 1).fillRect(Math.round(x + Math.cos(a) * r) - 2, Math.round(y + Math.sin(a) * r) - 2, 4, 4);
      }
    }
  }
}
