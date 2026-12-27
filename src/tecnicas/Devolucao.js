import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

const CHEIA = 30; // pontos guardados que enchem o medidor

/** Asahi: a força de cada golpe recebido fica guardada um instante e volta, maior, numa onda em volta. */
export class Devolucao extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.guardado = 0;
    this.idade = 0;
    this.falta = 0;
    this.esquivou = false; // cada esquiva guarda um golpe só
    this.ondas = [];
    this.sinal = this.imagem('sinal_devolve', 0, 19.1);
  }

  medidor() { return Math.min(1, this.guardado / CHEIA); }

  aoEsquivar() { this.esquivou = true; }

  aoReceberGolpe(dano, evitado) {
    if (evitado && !this.esquivou) return;
    this.esquivou = false;
    if (!this.guardado) this.idade = 0;
    this.guardado += dano;
    this.falta = this.dados.demora;
    tocar('devolveGuarda');
  }

  agir(dt, n, atributos) {
    const { cena, dados } = this;
    if (this.guardado > 0) {
      this.idade += dt;
      if ((this.falta -= dt) <= 0 || this.idade >= dados.espera) this.devolver(n, atributos);
    }
    for (const o of this.ondas) if ((o.t -= dt) <= 0) this.soltar(o);
    if (this.ondas.length) this.ondas = this.ondas.filter((o) => o.t > 0);
    if (this.guardado > 0 && cena.estado.vida <= 0) this.guardado = 0;
  }

  devolver(n, atributos) {
    const { dados } = this;
    const { ondas, intervalo, cresce, parte } = this.final ? dados.final : { ondas: 1 };
    const dano = (n.dano + n.vezes * this.guardado) * atributos.dano;
    this.guardado = 0;
    for (let i = 0; i < ondas; i++) this.ondas.push({ t: i ? i * intervalo : 0, raio: n.raio * atributos.area * (i ? 1 + i * cresce : 1), dano: dano * (i ? parte : 1), primeira: !i });
  }

  soltar({ raio, dano, primeira }) {
    const { cena, dados } = this;
    const { x, y } = cena.jogador;
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'devolucao', x, y, dados.empurra));
    if (this.final) cena.projeteis.apagarNoCirculo(x, y, raio);
    cena.efeitos.anim('devolucao', 7, x, y, { escala: raio / 64, duracao: 0.38, camada: 12 });
    cena.efeitos.fogo.explode(16, x, y);
    cena.efeitos.tremer(primeira ? 3 : 1.5, 160);
    if (primeira) { cena.efeitos.congelar(45); cena.jogador.posar('baque', 0.26); }
    tocar(primeira ? 'devolucao' : 'devolucaoOnda');
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    this.sinal.setVisible(this.guardado > 0);
    if (this.guardado > 0) this.sinal.setPosition(Math.round(x), Math.round(y - 4)).setFrame(Math.floor(tempo * 14) % 3).setScale(0.8 + 0.4 * this.medidor());
  }
}
