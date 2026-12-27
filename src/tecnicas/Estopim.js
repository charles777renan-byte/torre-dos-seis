import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

const FAISCAS = 6;

/** Asahi: correr junta faíscas ao redor do corpo; parar acende tudo de uma vez. Na forma final, o caminho corrido explode junto. */
export class Estopim extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.carga = 0;
    this.quieta = 0;
    this.faiscas = Array.from({ length: FAISCAS }, () => this.imagem('arte', 'faisca', 20.6));
    this.trilha = []; // pontos do caminho, do mais novo ao mais velho
    this.andou = 0;
    this.estouros = []; // pontos que ainda vão explodir, em fila
    this.polvora = Array.from({ length: dados.final.pontos }, () => this.imagem('monte_polvora', 0, 4.8));
  }

  medidor() { return this.carga; }

  get pedeParada() { return this.carga >= 1; }

  aoTrocarDeAndar() { this.trilha.length = 0; this.estouros.length = 0; }

  agir(dt, n, atributos) {
    const { jogador } = this.cena;
    if (this.estouros.length) this.queimarTrilha(dt);
    if (!this.final) this.trilha.length = 0;
    if (!jogador.parada) {
      if (this.final) this.marcar(jogador);
      const antes = this.carga;
      this.carga = Math.min(1, this.carga + jogador.andado / n.corrida);
      this.quieta = 0;
      if (antes < 1 && this.carga >= 1) tocar('estopimCheio');
      return;
    }
    // Um respiro curto, para virar de lado não acender por engano.
    if ((this.quieta += dt) < 0.07 || this.carga < this.dados.minimo) return;
    this.estourar(n, atributos);
  }

  /** Um montinho de pólvora a cada tanto corrido. */
  marcar({ x, y, andado }) {
    const { passo, pontos } = this.dados.final;
    if ((this.andou += andado) < passo) return;
    this.andou = 0;
    this.trilha.unshift({ x, y });
    this.trilha.length = Math.min(this.trilha.length, pontos);
  }

  queimarTrilha(dt) {
    const { cena } = this;
    for (const p of this.estouros) {
      if ((p.t -= dt) > 0) continue;
      cena.horda.noCirculo(p.x, p.y, p.raio, (e) => cena.danificar(e, p.dano, 'estopim', p.x, p.y, 80));
      cena.efeitos.explosao(p.x, p.y, p.raio, false);
      tocar('estopimTrilha', p);
    }
    this.estouros = this.estouros.filter((p) => p.t > 0);
  }

  estourar(n, atributos) {
    const { cena, dados } = this;
    const { x, y } = cena.jogador;
    const { carga } = this;
    this.carga = 0;
    const raio = n.raio * (0.55 + 0.45 * carga) * atributos.area;
    const dano = n.dano * carga * atributos.dano;
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'estopim', x, y, dados.empurra * carga));
    cena.efeitos.anim('estopim', 7, x, y, { escala: raio / 64, duracao: 0.36, camada: 12 });
    cena.efeitos.fogo.explode(Math.round(10 + 16 * carga), x, y);
    cena.efeitos.tremer(1.5 + 1.5 * carga, 140);
    if (carga >= 1) cena.brasas.acender(x, y + 4, raio * 0.6, dados.brasa.tempo, dano * dados.brasa.parte, 'estopim');
    if (this.final) {
      const f = dados.final;
      this.estouros.push(...this.trilha.map((p, i) => ({ ...p, t: (i + 1) * f.intervalo, raio: f.raio * atributos.area, dano: n.dano * f.parte * atributos.dano })));
      this.trilha = [];
    }
    cena.jogador.posar('baque', 0.24);
    tocar('estopim');
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    const acesas = this.carga * FAISCAS;
    const cheia = this.carga >= 1;
    this.polvora.forEach((m, i) => { const p = this.trilha[i]; m.setVisible(Boolean(p)); if (p) m.setPosition(Math.round(p.x), Math.round(p.y + 7)).setFrame(cheia ? 1 + (Math.floor(tempo * 8 + i) % 2) : 0); });
    this.faiscas.forEach((f, i) => {
      f.setVisible(i < Math.floor(acesas));
      const a = tempo * (cheia ? 9 : 5) + (i * Math.PI * 2) / FAISCAS;
      f.setPosition(Math.round(x + Math.cos(a) * 17), Math.round(y - 4 + Math.sin(a) * 9)).setTint(cheia && Math.floor(tempo * 12 + i) % 2 ? 0xfff6c8 : 0xff9a3c).setScale(cheia ? 1.5 : 1);
    });
  }
}
