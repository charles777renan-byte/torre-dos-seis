import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Fogo + Gelo: um corte congela, o giro seguinte queima. Congelado que queima estoura em vapor. */
export class ChoqueTermico extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.gelo = true;
  }

  medidor() { return this.gelo ? 0 : 1; }

  avancar(dt, n, atributos) {
    const { jogador, horda } = this.cena;
    this.espera -= dt;
    if (this.espera > 0) return;
    const alcance = n.alcance * atributos.area;
    const alvo = horda.maisProximos(jogador.x, jogador.y, alcance + 6, 1)[0];
    if (!alvo) return;
    this.espera = this.dados.recarga * atributos.recarga;
    const angulo = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    if (this.gelo) this.congelar(n, atributos, alcance, angulo);
    else this.ferver(n, atributos, alcance, angulo);
    this.gelo = !this.gelo;
  }

  congelar(n, atributos, alcance, angulo) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    const { x, y } = jogador;
    efeitos.anim('corte_gelo', 6, x, y, { escala: alcance / 60, angulo, duracao: 0.24, seguir: jogador });
    efeitos.anim('corte_gelo', 6, x, y, { escala: alcance / 72, angulo: angulo + 1.1, duracao: 0.28, espelhar: true, seguir: jogador });
    jogador.posar('corte_0', 0.16);
    tocar('gelo');
    horda.noLeque(x, y, alcance, angulo, 1.9, (e) => {
      e.frioAte = cena.estado.tempo + dados.frio;
      horda.prender(e, dados.congela, n.vapor * 0.3 * atributos.dano, 'choque');
      cena.danificar(e, n.dano[0] * atributos.dano, 'choque', x, y, 0);
    });
  }

  ferver(n, atributos, alcance, angulo) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    const { x, y } = jogador;
    const agora = cena.estado.tempo;
    const pontos = [];
    let estouraram = 0;
    efeitos.anim('giro_fogo', 6, x, y, { escala: alcance / 60, angulo, duracao: 0.28, seguir: jogador });
    jogador.posar('corte_1', 0.16);
    tocar('fogo');
    horda.noCirculo(x, y, alcance, (e) => {
      if (e.frioAte > agora) {
        e.frioAte = 0;
        estouraram++;
        if (e.tipo.chefe) cena.danificar(e, n.vapor * dados.vaporNoChefe * atributos.dano, 'choque', x, y, 0);
        if (pontos.length < dados.vapores) pontos.push({ x: e.x, y: e.y });
      }
      cena.danificar(e, n.dano[1] * atributos.dano, 'choque', x, y, 60);
    });
    if (!pontos.length) return;
    this.provar(estouraram);
    // Vapores vizinhos se somam, mas só até um limite por inimigo.
    const raio = dados.raioVapor * atributos.area;
    const vezes = new Map();
    for (const p of pontos) {
      efeitos.anim('vapor', 6, p.x, p.y, { escala: raio / 38, duracao: 0.34, camada: 13, angulo: Math.random() * 6 });
      horda.noCirculo(p.x, p.y, raio, (e) => vezes.set(e, Math.min(dados.porInimigo, (vezes.get(e) ?? 0) + 1)));
    }
    for (const [e, k] of vezes) cena.danificar(e, n.vapor * k * atributos.dano, 'choque', x, y, 110);
    efeitos.tremer(2, 110);
    tocar('choque');
  }
}
