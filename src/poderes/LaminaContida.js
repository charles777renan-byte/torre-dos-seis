import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Gelo: cortes rápidos racham o selo; quando ele rompe, tudo em volta congela. */
export class LaminaContida extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.rachadura = 0;
    this.limite = dados.niveis[0].selo;
    this.lado = false;
    this.fio = 0; // segundos de lâmina solta, no caminho Fio Nu
  }

  medidor() { return this.fio > 0 ? this.fio / this.caminho.tempo : Math.min(1, this.rachadura / this.limite); }

  avancar(dt, n, atributos) {
    const { cena } = this;
    const { jogador, horda, efeitos } = cena;
    this.limite = n.selo;
    if (!this.caminho?.tempo) this.fio = 0;
    const solta = this.fio > 0;
    if (solta) this.fio -= dt;
    this.espera -= dt * (solta ? this.caminho.pressa : 1);
    if (this.espera > 0) return;
    const alcance = n.alcance * atributos.area;
    const alvo = horda.maisProximos(jogador.x, jogador.y, alcance + 6, 1)[0];
    if (!alvo) return;
    this.espera = n.recarga * atributos.recarga;
    this.lado = !this.lado;
    const angulo = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    efeitos.anim('corte_gelo', 6, jogador.x, jogador.y, { escala: alcance / 60, angulo, espelhar: this.lado, duracao: solta ? 0.14 : 0.22, seguir: jogador, eco: !solta });
    if (solta) efeitos.fagulhas('gelo', 3, jogador.x + Math.cos(angulo) * alcance * 0.7, jogador.y + Math.sin(angulo) * alcance * 0.7, 110);
    jogador.posar(this.lado ? 'corte_0' : 'corte_1', 0.14);
    tocar('gelo');
    horda.noLeque(jogador.x, jogador.y, alcance, angulo, 1.15, (e) => {
      if (!solta) this.rachadura += e.tipo.chefe ? this.dados.rachaduraNoChefe : 1;
      cena.danificar(e, n.dano[0] * atributos.dano, 'gelo', jogador.x, jogador.y, 50);
    });
    if (this.rachadura >= n.selo) this.libertar(n, atributos);
  }

  libertar(n, atributos) {
    const { horda, jogador, efeitos } = this.cena;
    this.rachadura = 0;
    if (this.caminho?.tempo) { this.soltarFio(); return; }
    const raio = n.raio * atributos.area;
    efeitos.anim('nova_gelo', 7, jogador.x, jogador.y, { escala: raio / 80, duracao: 0.5, camada: 9 });
    if (this.apice) efeitos.anim('cristais', 7, jogador.x, jogador.y, { escala: raio / 80, duracao: 0.55, camada: 12.3, eco: false });
    efeitos.fagulhas('gelo', this.apice ? 18 : 10, jogador.x, jogador.y, 130);
    efeitos.peso(45);
    efeitos.tremer(3, 160);
    tocar('selo');
    horda.noCirculo(jogador.x, jogador.y, raio, (e) => {
      horda.prender(e, n.duracao, n.dano[1] * atributos.dano);
      // Chefes não congelam: o gelo estoura neles.
      if (e.tipo.chefe) this.cena.danificar(e, n.dano[1] * this.dados.estouroNoChefe * atributos.dano, 'gelo', jogador.x, jogador.y, 0);
    });
  }

  /** Fio Nu: o selo se parte na própria lâmina, e ela corta sem descanso. */
  soltarFio() {
    const { jogador, efeitos } = this.cena;
    this.fio = this.caminho.tempo;
    this.espera = 0;
    efeitos.anim('nova_gelo', 7, jogador.x, jogador.y, { escala: 0.5, duracao: 0.35, camada: 19, seguir: jogador });
    efeitos.imagem(jogador.x, jogador.y, 0x9fdcff, { quadro: 'corte_1', espelhar: jogador.olhar < 0, duracao: 0.4 });
    efeitos.fagulhas('gelo', 14, jogador.x, jogador.y, 150);
    efeitos.tremer(2, 120);
    tocar('selo');
  }
}
