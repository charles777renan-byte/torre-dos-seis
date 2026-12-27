import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';
import { CONTRASTE } from '../dados/contraste.js';

const INTERVALO = 0.045;

/** Raio: uma imagem elétrica salta de inimigo em inimigo, paralisa e volta. */
export class PassoRelampago extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.corrente = null;
    this.saltos = []; // quanto tempo resta de cada bônus de velocidade
  }

  velocidade() {
    return Math.min(this.dados.velocidadeMaxima, this.saltos.length * this.dados.velocidadePorSalto);
  }

  medidor() { return this.velocidade() / this.dados.velocidadeMaxima; }

  avancar(dt, n, atributos) {
    const { jogador, horda } = this.cena;
    for (let i = this.saltos.length - 1; i >= 0; i--) if ((this.saltos[i] -= dt) <= 0) this.saltos.splice(i, 1);
    this.espera -= dt;
    if (!this.corrente && this.espera <= 0) {
      const primeiro = horda.maisProximos(jogador.x, jogador.y, this.dados.alcance, 1)[0];
      if (!primeiro) return;
      this.corrente = { x: jogador.x, y: jogador.y, alvo: primeiro, falta: n.alvos, t: 0, visitados: new Set(), fila: [], pontos: [], voltando: false };
      this.espera = n.recarga * atributos.recarga;
      tocar('raio');
    }
    const c = this.corrente;
    if (!c) return;
    c.t -= dt;
    while (c.t <= 0 && this.corrente) { c.t += INTERVALO; this.saltar(c, n, atributos); }
  }

  saltar(c, n, atributos) {
    const { cena } = this;
    const { horda, efeitos, jogador } = cena;
    const e = this.quemVem(c, atributos);
    if (!e) {
      efeitos.raio(c.x, c.y, jogador.x, jogador.y, 0xffe14a, 0.12);
      this.estourar(c);
      this.corrente = null;
      return;
    }
    const pesada = Boolean(this.caminho?.vezes); // Descarga
    // O corte de ponta a ponta fica no ar até a corrente acabar. Só então todos os alvos estouram juntos.
    efeitos.corte(c.x, c.y, e.x, e.y, c.voltando ? 0x9fdcff : 0xffd23c, Math.min(0.5, c.falta * INTERVALO + 0.16), (this.apice ? 5 : 4) + (pesada ? 2 : 0));
    efeitos.raio(c.x, c.y, e.x, e.y, c.voltando ? 0x9fdcff : undefined, 0.09, (this.apice ? 2 : 1) + (pesada ? 1 : 0));
    if (pesada) efeitos.tremer(1.5, 70);
    if (!c.voltando) c.pontos.push(e.x, e.y);
    efeitos.imagem(e.x, e.y, 0xffe14a, { espelhar: e.x < c.x, quadro: 'corte_1' });
    horda.prender(e, n.trava);
    const forca = n.dano * (c.voltando ? this.caminho?.volta ?? 0.5 : 1) * atributos.dano;
    // A corrente pode voltar ao mesmo chefe, com metade da força.
    const repetido = c.chefe === e;
    cena.danificar(e, forca * (repetido ? 0.5 : 1), 'raio', c.x, c.y, 20);
    if (e.tipo.chefe) c.chefe = e;
    const { faisca, forcaDaFaisca } = this.dados;
    horda.noCirculo(e.x, e.y, faisca * atributos.area, (v) => {
      if (v !== e) cena.danificar(v, forca * forcaDaFaisca, 'raio', e.x, e.y, 20);
    });
    this.saltos.push(this.dados.tempoVelocidade);
    if (!e.tipo.chefe) c.visitados.add(e);
    if (!c.voltando) c.fila.push([e, e.serie]);
    c.x = e.x;
    c.y = e.y;
    c.falta--;
    c.alvo = null;
  }

  /** Só desenho: o dano já entrou em cada salto. */
  estourar({ pontos }) {
    const { efeitos } = this.cena;
    const escala = this.caminho?.vezes ? 1.15 : this.apice ? 0.9 : 0.68;
    for (let i = 0; i < pontos.length; i += 2) efeitos.anim('estouro_raio', 6, pontos[i], pontos[i + 1] - 3, { escala, angulo: i * 1.7, duracao: 0.26, camada: CONTRASTE.nitida, eco: false });
  }

  /** O próximo da corrente. Com o caminho Corrente, depois do último ela volta por onde veio. */
  quemVem(c, atributos) {
    if (!c.voltando) {
      const e = c.falta > 0 && (c.alvo?.vivo && !c.visitados.has(c.alvo) ? c.alvo : this.proximo(c, atributos));
      if (e) return e;
      if (!this.caminho?.volta || !c.fila.length) return null;
      c.voltando = true;
      if (c.fila.length > 1) c.fila.pop(); // quem acabou de levar não leva de novo na hora
    }
    while (c.fila.length) {
      const [e, serie] = c.fila.pop();
      if (e.vivo && e.serie === serie) return e;
    }
    return null;
  }

  proximo(c, atributos) {
    const perto = this.cena.horda.maisProximos(c.x, c.y, this.dados.salto * atributos.area, c.visitados.size + 1);
    return perto.find((e) => !c.visitados.has(e));
  }
}
