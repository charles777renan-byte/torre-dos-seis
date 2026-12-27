import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';

/** Nara ensina: uma guarda bem curta. O golpe que vier não fere, e a força dele volta em todos por perto. */
export class Contragolpe extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.guarda = 0;
    this.resposta = null;
    this.escudo = cena.add.graphics().setDepth(20.6);
  }

  get emUso() { return Math.max(0, this.guarda / this.dados.guarda); }

  ativar() {
    const { jogador } = this.cena;
    this.guarda = this.dados.guarda;
    jogador.conjurar(0);
    tocar('ergueGuarda');
  }

  /** Um golpe chegou. Devolve true se a guarda o segurou. A resposta espera o próximo quadro, porque o golpe pode vir no meio de uma busca. */
  aparar() {
    if (this.guarda <= 0) return false;
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    this.guarda = 0;
    this.resposta = { x: jogador.x, y: jogador.y };
    jogador.invulneravel = Math.max(jogador.invulneravel, dados.invulneravel);
    efeitos.congelar(90);
    return true;
  }

  avancar(dt) {
    super.avancar(dt);
    this.guarda = Math.max(0, this.guarda - dt);
    if (this.resposta) this.devolver(this.resposta);
    this.resposta = null;
  }

  devolver({ x, y }) {
    const { cena, dados } = this;
    const { efeitos, horda, estado, atuais } = cena;
    const raio = dados.raio * atuais.area;
    const dano = (dados.dano + dados.danoPorNivel * (estado.nivel - 1)) * atuais.dano;
    efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.32, camada: 13 });
    efeitos.anim('anel_luz', 6, x, y, { escala: raio / 80, duracao: 0.22, camada: 19 });
    efeitos.luz.explode(26, x, y);
    efeitos.tremer(4, 200);
    tocar('contragolpe');
    let cortes = 0;
    horda.noCirculo(x, y, raio, (e) => {
      if (cortes++ < 14) efeitos.anim('corte_trovao', 5, e.x, e.y, { escala: 0.7, angulo: Math.atan2(e.y - y, e.x - x), duracao: 0.2, camada: 14 });
      cena.danificar(e, dano, 'contragolpe', x, y, dados.empurrao);
    });
    cena.projeteis.apagarNoCirculo(x, y, raio);
  }

  aoTrocarDeAndar() { this.guarda = 0; this.resposta = null; }

  destruir() { this.escudo.destroy(); }

  /** Um escudo de luz na frente do corpo, e um aro que se fecha com o tempo que resta. */
  desenhar() {
    const g = this.escudo.clear();
    if (this.guarda <= 0) return;
    const { cena: { jogador }, dados } = this;
    const lado = jogador.olhar < 0 ? -1 : 1;
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y) - 4;
    const nasce = Math.min(1, (dados.guarda - this.guarda) / 0.06);
    g.lineStyle(2, 0xffffff, 0.9).strokeCircle(x, y, 17 + 13 * this.emUso);
    g.lineStyle(1, dados.cor, 0.9).strokeCircle(x, y, 19 + 13 * this.emUso);
    // O escudo em pontos grandes: borda clara, miolo translúcido e uma cruz de luz.
    const linhas = [[-13, 5], [-11, 8], [-8, 9], [-4, 10], [0, 10], [4, 9], [8, 7], [11, 4], [13, 1]];
    const ex = x + lado * 13;
    linhas.forEach(([dy, meia], i) => {
      const m = Math.max(1, Math.round(meia * nasce * 0.8));
      const alto = i < linhas.length - 1 ? linhas[i + 1][0] - dy : 2;
      g.fillStyle(0xffffff, 0.95).fillRect(ex - m - 1, y + dy, m * 2 + 2, alto);
      g.fillStyle(i < 4 ? 0xb8dcff : dados.cor, 1).fillRect(ex - m, y + dy + (i ? 0 : 1), m * 2, alto);
    });
    g.fillStyle(0xffffff, 0.95).fillRect(ex - 1, y - 9, 2, 17).fillRect(ex - 5, y - 4, 10, 2);
  }
}
