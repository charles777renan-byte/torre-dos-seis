import { Chefe } from './Chefe.js';

/** Rege a horda em formação, corta a tela com pautas e muda o andamento da luta. */
export class Maestro extends Chefe {
  constructor(...a) {
    super(...a);
    this.compassos = 0;
  }

  atacar() {
    // A cada 3 ataques o andamento muda: normal, rápido, lento.
    this.andamento = this.dados.andamentos[Math.floor(this.compassos++ / 3) % this.dados.andamentos.length];
    super.atacar();
  }

  formacao() {
    this.cena.mundo.formar(Math.random() < 0.5 ? 'parede' : 'cerco', 14);
    // Quem já está em campo marcha na direção da batuta.
    const a = this.anguloDeSuzu();
    let n = 0;
    for (const e of this.cena.horda.vivos) {
      if (!e.vivo || e.tipo.chefe || e.elite || !e.velocidade || n >= 30) continue;
      Object.assign(e, { atravessa: true, marcha: 2.5, vx: Math.cos(a), vy: Math.sin(a) });
      n++;
    }
    this.parar(0.9);
  }

  /** Linhas paralelas com espaço livre entre elas. */
  linhas(angulo, atraso = 0) {
    const { x, y } = this.cena.jogador;
    const n = this.dados.pauta;
    const cx = Math.cos(angulo);
    const cy = Math.sin(angulo);
    const desvio = (Math.random() - 0.5) * n.espaco;
    for (let i = 0; i < n.linhas; i++) {
      const p = (i - (n.linhas - 1) / 2) * n.espaco + desvio;
      const mx = x - cy * p;
      const my = y + cx * p;
      const c = n.comprimento / 2;
      this.perigo({ forma: 'faixa', x: mx - cx * c, y: my - cy * c, x2: mx + cx * c, y2: my + cy * c, largura: n.largura, aviso: n.aviso, atraso, ativo: n.duracao, dano: n.dano });
    }
  }

  pauta() {
    this.linhas([0, Math.PI / 2, 0.5, -0.5][Math.floor(Math.random() * 4)]);
    this.parar(this.dados.pauta.aviso * this.andamento.aviso + 0.3);
  }

  /** Extra da segunda volta: uma pauta logo depois da outra, cruzadas. */
  contraponto() {
    this.linhas(0);
    this.linhas(Math.PI / 2, 1);
    this.parar(this.dados.pauta.aviso * this.andamento.aviso + 1.3);
  }

  compasso() {
    const { e, cena } = this;
    const n = this.dados.compasso;
    const angulo = this.anguloDeSuzu();
    this.perigo({ forma: 'leque', x: e.x, y: e.y, raio: n.raio, angulo, abertura: n.abertura, aviso: n.aviso, ativo: 0.05, aoDisparar: () => {
      for (let i = 0; i < n.projeteis; i++) {
        const a = angulo + ((i / (n.projeteis - 1)) * 2 - 1) * n.abertura;
        cena.projeteis.disparar(e.x, e.y, a, n.velocidade, n.dano * this.dano, this.dados, this);
      }
    } });
    this.parar(n.aviso * this.andamento.aviso + 0.2);
  }
}
