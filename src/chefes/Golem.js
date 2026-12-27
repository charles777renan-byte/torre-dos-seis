import { Chefe } from './Chefe.js';

/** Portão que anda: golpe com anel e brecha, giro do aríete e investida. */
export class Golem extends Chefe {
  golpe() {
    this.bater(0);
    this.parar(this.dados.golpe.aviso + 0.5);
  }

  /** Extra da segunda volta: dois anéis seguidos, com brechas próximas. */
  tremor() {
    const angulo = this.bater(0);
    this.bater(1.2, angulo);
    this.parar(this.dados.golpe.aviso + 1.5);
  }

  /** A brecha abre perto de "referencia": a direção de Asahi ou a da brecha anterior. */
  bater(atraso, referencia = this.anguloDaHeroina()) {
    const { e } = this;
    const n = this.dados.golpe;
    const a = this.anguloDaHeroina();
    const angulo = referencia + (Math.random() * 2 - 1) * this.dados.golpe.anel.desvio;
    const x = e.x + Math.cos(a) * 20;
    const y = e.y + 14 + Math.sin(a) * 14;
    this.perigo({ forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, atraso, dano: n.dano, aoDisparar: (p) => {
      this.cena.efeitos.tremer(4, 200);
      this.cena.efeitos.pedacos.explode(16, p.x, p.y);
    } });
    const { anel } = n;
    this.perigo({
      forma: 'anel', x, y, r0: 10, velocidade: anel.velocidade, espessura: anel.espessura, brecha: anel.brecha,
      angulo, aviso: n.aviso, atraso, ativo: (anel.alcance - 10) / anel.velocidade, dano: anel.dano,
    });
    return angulo;
  }

  giro() {
    const { e } = this;
    const n = this.dados.giro;
    this.perigo({ forma: 'circulo', x: e.x, y: e.y, raio: n.raio, aviso: n.aviso, ativo: n.duracao, dano: n.dano, aoDisparar: () => {
      for (let i = 0; i < 4; i++) this.cena.efeitos.anim('giro_fogo', 6, e.x, e.y, { escala: n.raio / 60, angulo: i * 1.6, duracao: 0.25 + i * 0.25, camada: 12, alfa: 0.8 });
    } });
    this.parar(n.aviso + n.duracao + 0.2);
  }

  investida() { this.correr(this.dados.investida); }
}
