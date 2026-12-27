import { Chefe } from './Chefe.js';

const ANGULOS = [0, Math.PI / 2, 0.5, -0.5];
const PISTAS = [-70, 0, 70]; // linhas que mostram para onde os mortos vão marchar
const ORDEM = 0x6fe8d0; // a luz das contas do ábaco

/** Comanda os mortos em formação, corta a tela com faixas, sopra almas e abre covas no seu caminho. */
export class Lich extends Chefe {
  constructor(...a) {
    super(...a);
    this.chamada = -Infinity; // quando foi a última formação
  }

  /** Sem vagas na horda, ou logo depois da última, não há quem chamar. */
  opcoes() {
    const n = this.dados.formacao;
    const pode = this.cena.horda.vagas >= n.vagas && this.relogio - this.chamada >= n.espera;
    return super.opcoes().filter((id) => id !== 'formacao' || pode);
  }

  /** Só ataca de novo quando o chão e o ar em volta dele estão limpos. */
  livre() { return this.limpo; }

  /** Na cruz, a pose recomeça junto com o segundo aviso. */
  quadroDoAtaque() {
    const { cruz } = this.dados;
    if (this.ultimo !== 'cruz' || this.tempoDePose < cruz.intervalo) return super.quadroDoAtaque();
    const t = this.tempoDePose;
    this.tempoDePose -= cruz.intervalo;
    const q = super.quadroDoAtaque();
    this.tempoDePose = t;
    return q;
  }

  formacao() {
    const { cena, e } = this;
    const { horda, jogador } = cena;
    const n = this.dados.formacao;
    this.chamada = this.relogio;
    const antes = horda.nascidos;
    const tipo = Math.random() < 0.5 ? 'parede' : 'cerco';
    // A formação nasce fora da tela e gasta o tempo do aviso para chegar.
    cena.mundo.formar(tipo, Math.min(n.quantos, horda.vagas));
    const guia = tipo === 'parede' ? horda.vivos.find((o) => o.serie > antes && (o.vx || o.vy)) : null;
    const a = guia ? Math.atan2(guia.vy, guia.vx) : this.anguloDaHeroina();
    const vx = Math.cos(a);
    const vy = Math.sin(a);
    PISTAS.forEach((l, i) => {
      const x = jogador.x - vy * l;
      const y = jogador.y + vx * l;
      // Sem dano e sem rosa: só mostra o rumo. A primeira dá a ordem.
      this.perigo({ forma: 'faixa', x: x - vx * n.pista, y: y - vy * n.pista, x2: x + vx * n.pista, y2: y + vy * n.pista, largura: 8, cor: ORDEM, aviso: n.aviso, ativo: 0, aoDisparar: i ? null : () => this.marchar(vx, vy, antes) });
    });
    cena.efeitos.anim('anel_luz', 6, e.x, e.y - 50, { escala: 1, duracao: 0.5 });
    this.parar(n.aviso * this.andamento.aviso + 0.5);
  }

  /** Os montes de ossos se erguem e quem já estava em campo, do mais perto ao mais longe, segue a ordem. */
  marchar(vx, vy, antes) {
    const { cena } = this;
    const { jogador } = cena;
    const n = this.dados.formacao;
    cena.ossadas.erguer();
    cena.horda.vivos.filter((o) => o.vivo && o.serie <= antes && !o.tipo.chefe && !o.elite && !o.atravessa && !o.modo && o.velocidade)
      .map((o) => ({ o, d: Math.hypot(o.x - jogador.x, o.y - jogador.y) })).sort((p, q) => p.d - q.d).slice(0, n.marcham)
      .forEach(({ o }) => Object.assign(o, { atravessa: true, marcha: n.marcha, vx, vy }));
  }

  /** Faixas paralelas em volta de você, com chão livre entre elas. */
  faixas(angulo, { aviso, dano }, atraso = 0) {
    const { x, y } = this.cena.jogador;
    const n = this.dados.linhas;
    const cx = Math.cos(angulo);
    const cy = Math.sin(angulo);
    const c = n.comprimento / 2;
    const desvio = (Math.random() - 0.5) * n.espaco;
    for (let i = 0; i < n.linhas; i++) {
      const p = (i - (n.linhas - 1) / 2) * n.espaco + desvio;
      const mx = x - cy * p;
      const my = y + cx * p;
      this.perigo({ forma: 'faixa', x: mx - cx * c, y: my - cy * c, x2: mx + cx * c, y2: my + cy * c, largura: n.largura, aviso, atraso, ativo: n.ativo, dano, aoDisparar: i ? null : () => this.cena.efeitos.tremer(2, 140) });
    }
  }

  linhas() {
    const n = this.dados.linhas;
    this.faixas(ANGULOS[Math.floor(Math.random() * ANGULOS.length)], n);
    this.parar(n.aviso * this.andamento.aviso + n.ativo + 0.1);
  }

  /** Extra da segunda volta: faixas deitadas e, depois, em pé. */
  cruz() {
    const n = this.dados.cruz;
    this.faixas(0, n);
    this.faixas(Math.PI / 2, n, n.intervalo);
    this.parar(n.intervalo + n.aviso * this.andamento.aviso + this.dados.linhas.ativo + 0.1);
  }

  almas() {
    const { e, cena } = this;
    const n = this.dados.almas;
    const angulo = this.anguloDaHeroina();
    e.sprite.flipX = Math.cos(angulo) < 0;
    this.perigo({ forma: 'leque', x: e.x, y: e.y, raio: n.raio, angulo, abertura: n.abertura, aviso: n.aviso, ativo: 0.05, aoDisparar: () => {
      for (let i = 0; i < n.projeteis; i++) {
        const a = angulo + ((i / (n.projeteis - 1)) * 2 - 1) * n.abertura;
        cena.projeteis.disparar(e.x, e.y, a, n.velocidade, n.dano * this.dano, this.dados, this, n.vida);
      }
    } });
    this.parar(n.aviso * this.andamento.aviso + 0.5);
  }

  /** A primeira cova abre sob você; as outras, onde você estaria se seguisse em frente. */
  covas() {
    const { jogador, efeitos } = this.cena;
    const n = this.dados.covas;
    const a = this.anguloDaHeroina();
    const { x: dx, y: dy } = jogador.dir.x || jogador.dir.y ? jogador.dir : { x: Math.cos(a), y: Math.sin(a) };
    for (let i = 0; i < n.quantidade; i++) {
      const d = i && n.adiante + i * n.passo;
      this.perigo({ forma: 'circulo', x: jogador.x + dx * d, y: jogador.y + dy * d, raio: n.raio, aviso: n.aviso, atraso: i * n.intervalo, dano: n.dano, aoDisparar: (p) => efeitos.pedacos.explode(9, p.x, p.y) });
    }
    this.parar(n.aviso * this.andamento.aviso + (n.quantidade - 1) * n.intervalo + 0.2);
  }
}
