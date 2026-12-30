import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const VOLTA = Math.PI * 2;

/** Mar Congelado desperto: seis faixas de uma vez, um floco do tamanho da tela com você no meio. */
export class InvernoInteiro extends forma(Poder, 'marCongelado') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.2;
    this.bracos = Array.from({ length: this.forma.bracos }, () => this.imagem('floco_braco', 0, 3.8).setOrigin(0, 0.5));
    this.miolo = this.imagem('floco_miolo', 0, 3.81);
    this.faixa = null; // a marca da fusão pergunta pelo ângulo dela
  }

  medidor() { return this.faixa ? 1 : Math.max(0, 1 - this.espera / this.dados.recarga); }

  ponto(f, braco, i) {
    const a = f.a + (braco / this.forma.bracos) * VOLTA;
    const d = (this.forma.comeco + i * this.forma.passo) * f.area;
    return { x: f.x + Math.cos(a) * d, y: f.y + Math.sin(a) * d, a };
  }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if (!this.faixa && this.espera <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, 190, 50);
      if (!alvo) return;
      this.espera = dados.recarga * f.recarga * atributos.recarga;
      const area = atributos.area;
      this.faixa = { x: jogador.x, y: jogador.y, a: Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x), area, meia: (n.largura * f.largura * area) / 2, t: 0, feitas: 0, quebra: 0, bonus: 0 };
      tocar('marCongelado');
    }
    const q = this.faixa;
    if (!q) return;
    q.t += dt;
    const { placas } = f;
    while (q.feitas < Math.min(placas, Math.floor((q.t / dados.onda) * placas))) this.congelar(q, q.feitas++, n, atributos);
    if (q.feitas < placas) return;
    if (!q.bonus) {
      const encostou = this.bracos.some((_, b) => { const p = this.ponto(q, b, placas - 1); return Math.hypot(p.x - jogador.x, p.y - jogador.y) < dados.toque + 8; });
      if (!encostou && q.t < dados.onda + f.espera) return;
      Object.assign(q, { bonus: encostou ? dados.bonus : 1, resta: placas, quebra: 0 });
      if (encostou) cena.efeitos.luz.explode(10, jogador.x, jogador.y);
    }
    if ((q.quebra -= dt) > 0) return;
    q.quebra = dados.cadeia;
    if (--q.resta >= 0) { this.quebrar(q, q.resta, n, atributos); return; }
    // O gelo todo corre para o meio e estoura ali.
    const raio = f.raio * atributos.area;
    cena.efeitos.anim('floco_fim', 7, q.x, q.y, { escala: raio / 84, duracao: 0.45, camada: CONTRASTE.nitida, eco: false });
    cena.efeitos.tremer(3, 200);
    horda.noCirculo(q.x, q.y, raio, (e) => { horda.prender(e, 0.5); this.ferir(e, n.dano * f.fim * q.bonus, atributos, q.x, q.y, 200); });
    this.faixa = null;
  }

  /** Um anel de placas: a mesma distância nos seis braços. Cada inimigo conta uma vez. */
  noAnel(q, i, fn) {
    const pegos = new Map();
    for (let b = 0; b < this.forma.bracos; b++) {
      const p = this.ponto(q, b, i);
      this.cena.horda.noCirculo(p.x, p.y, Math.max(q.meia, (this.forma.passo * q.area) / 2 + 2), (e) => pegos.set(e, p));
    }
    for (const [e, p] of pegos) fn(e, p);
  }

  congelar(q, i, n, atributos) {
    const { cena, dados, forma: f } = this;
    this.noAnel(q, i, (e, p) => {
      cena.horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      cena.horda.prender(e, f.espera + dados.onda + 0.4, n.dano * 0.25 * atributos.dano, 'marCongelado');
      this.ferir(e, n.dano * 0.15, atributos, p.x, p.y);
    });
  }

  quebrar(q, i, n, atributos) {
    const { cena } = this;
    for (let b = 0; b < this.forma.bracos; b++) {
      const p = this.ponto(q, b, i);
      cena.efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: (q.meia + 8) / 80, duracao: 0.28, camada: 12, eco: false });
    }
    tocar('marQuebra', q);
    this.noAnel(q, i, (e, p) => this.ferir(e, n.dano * q.bonus, atributos, p.x, p.y, 40));
  }

  desenhar(tempo) {
    const q = this.faixa;
    this.miolo.setVisible(Boolean(q));
    if (q) this.miolo.setFrame(q.bonus ? 1 : 0).setPosition(Math.round(q.x), Math.round(q.y)).setRotation(q.a).setScale(q.area);
    this.bracos.forEach((s, b) => {
      const { placas } = this.forma;
      const quantas = q ? (q.bonus ? Math.max(0, q.resta) : q.feitas) : 0;
      s.setVisible(quantas > 0);
      if (!quantas) return;
      const pisca = !q.bonus && quantas === placas && Math.floor(tempo * 7) % 2;
      s.setFrame(pisca ? placas : quantas - 1).setPosition(Math.round(q.x), Math.round(q.y)).setRotation(q.a + (b / this.forma.bracos) * VOLTA).setScale(q.area);
    });
  }
}
