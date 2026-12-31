import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Fogo + Sangue: Asahi queima a própria vida, e cada inimigo em chamas devolve um pouco. */
export class FuriaRubra extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.conta = 0;
    this.acesos = 0;
  }

  medidor() { return Math.min(1, (this.acesos * this.dados.devolve) / this.dados.devolveMaximo); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    if ((this.conta -= dt) <= 0) {
      this.conta = 0.5;
      this.acesos = 0;
      for (const e of horda.vivos) if (e.vivo && e.queima > 0 && e.fonteQueima === 'furia') this.acesos++;
      if (this.acesos) cena.curarPontos(Math.min(dados.devolveMaximo, this.acesos * dados.devolve) * 0.5);
    }
    this.espera -= dt;
    const raio = n.raio * atributos.area;
    if (this.espera > 0 || !horda.maisProximos(jogador.x, jogador.y, raio, 1).length) return;
    this.espera = dados.recarga * atributos.recarga;
    const forca = (1 + dados.furia * cena.ferida) * atributos.dano;
    cena.pagarVida(dados.custo);
    efeitos.anim('furia', 6, jogador.x, jogador.y, { escala: raio / 82, duracao: 0.36, camada: 12.2, seguir: jogador });
    efeitos.fogo.explode(14, jogador.x, jogador.y);
    efeitos.tremer(1.5, 90);
    tocar('furia');
    let novos = 0; // só conta quem não ardia e ficou de pé para arder
    horda.noCirculo(jogador.x, jogador.y, raio, (e) => {
      const ardia = e.queima > 0 && e.fonteQueima === 'furia';
      horda.queimar(e, dados.tempoQueima, n.queima * forca, 'furia');
      cena.danificar(e, n.dano * forca, 'furia', jogador.x, jogador.y, 110);
      if (e.vivo && !ardia) novos++;
    });
    this.provar(novos);
  }
}
