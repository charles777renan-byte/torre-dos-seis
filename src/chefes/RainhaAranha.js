import { Chefe } from './Chefe.js';

/** Teias que atrasam os poderes, chuva de veneno e casulos. */
export class RainhaAranha extends Chefe {
  teia() {
    const { jogador } = this.cena;
    const n = this.dados.teia;
    for (let i = 0; i < n.quantidade; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = i ? 110 : 0;
      this.perigo({ forma: 'circulo', teia: true, x: jogador.x + Math.cos(a) * d, y: jogador.y + Math.sin(a) * d, raio: n.raio, aviso: n.aviso, ativo: n.duracao });
    }
    this.parar(0.7);
  }

  veneno() {
    const { jogador, efeitos } = this.cena;
    const n = this.dados.veneno;
    for (let i = 0; i < n.quantidade; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = i % 4 ? 30 + Math.random() * n.espalha : 0; // um em cada quatro mira Asahi
      this.perigo({
        forma: 'circulo', x: jogador.x + Math.cos(a) * d + jogador.dir.x * i * 9, y: jogador.y + Math.sin(a) * d * 0.8 + jogador.dir.y * i * 9,
        raio: n.raio, aviso: n.aviso, atraso: i * n.intervalo, dano: n.dano, aoDisparar: (p) => efeitos.sombras.explode(5, p.x, p.y),
      });
    }
    this.parar(n.aviso + 0.3);
  }

  casulos() {
    const { cena, e } = this;
    const n = this.dados.casulos;
    const giro = Math.random() * Math.PI * 2;
    for (let i = 0; i < n.quantidade; i++) {
      const a = giro + (i / n.quantidade) * Math.PI * 2;
      cena.surgir('casulo', 1, { x: e.x + Math.cos(a) * n.distancia, y: e.y + Math.sin(a) * n.distancia * 0.8 }, { reserva: true });
      cena.efeitos.sombras.explode(5, e.x + Math.cos(a) * n.distancia, e.y + Math.sin(a) * n.distancia * 0.8);
    }
    this.parar(0.8);
  }

  bote() { this.correr(this.dados.bote); }
}
