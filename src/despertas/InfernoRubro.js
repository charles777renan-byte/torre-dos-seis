import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Fúria Rubra desperta: asas de fogo, ondas seguidas a cada labareda, e quem cai em chamas passa o fogo adiante. */
export class InfernoRubro extends forma(Poder, 'furia') {
  constructor(cena, dados) {
    super(cena, dados);
    this.asas = this.imagem('asas_inferno', 0, 19.3).setOrigin(0.5, 0.62);
    this.espera = 0.3;
    this.conta = 0;
    this.acesos = 0;
    this.ondas = []; // o que falta sair: { t, raio }
    this.estouros = []; // quem caiu em chamas neste quadro
  }

  medidor() { return Math.min(1, (this.acesos * this.dados.devolve) / this.dados.devolveMaximo); }

  aoAbater(e) { if (e.queima > 0 && e.fonteQueima === 'furia' && this.estouros.length < this.forma.estouros) this.estouros.push({ x: e.x, y: e.y }); }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    this.relogio += dt;
    if ((this.conta -= dt) <= 0) {
      this.conta = 0.5;
      this.acesos = 0;
      for (const e of horda.vivos) if (e.vivo && e.queima > 0 && e.fonteQueima === 'furia') this.acesos++;
      if (this.acesos) cena.curarPontos(Math.min(dados.devolveMaximo, this.acesos * dados.devolve) * 0.5);
    }
    const forca = 1 + dados.furia * cena.ferida;
    const raio = n.raio * atributos.area;
    if ((this.espera -= dt) <= 0 && horda.maisProximos(jogador.x, jogador.y, raio, 1).length) {
      this.espera = dados.recarga * atributos.recarga;
      cena.pagarVida(dados.custo);
      // Quanto menos vida, mais ondas saem, cada uma maior que a anterior.
      const quantas = f.ondas + Math.floor(cena.ferida * f.aMais);
      for (let i = 0; i < quantas; i++) this.ondas.push({ t: i * f.entre, raio: raio * (0.8 + i * 0.25) });
      efeitos.tremer(2, 140);
      tocar('furia');
    }
    for (const o of this.ondas) {
      if ((o.t -= dt) > 0) continue;
      efeitos.anim('inferno_onda', 6, jogador.x, jogador.y, { escala: o.raio / 92, duracao: 0.38, camada: 12.2, eco: false, seguir: jogador });
      horda.noCirculo(jogador.x, jogador.y, o.raio, (e) => { this.acender(e, n, forca, atributos); this.ferir(e, n.dano * f.parte * forca, atributos, jogador.x, jogador.y, 90); });
    }
    if (this.ondas.some((o) => o.t <= 0)) this.ondas = this.ondas.filter((o) => o.t > 0);
    for (const q of this.estouros.splice(0)) {
      const r = f.raioEstouro * atributos.area;
      efeitos.anim('inferno_salta', 6, q.x, q.y, { escala: r / 44, duracao: 0.34, alfa: 0.9, camada: nitida, eco: false });
      horda.noCirculo(q.x, q.y, r, (e) => { this.acender(e, n, forca, atributos); this.ferir(e, n.dano * f.parteEstouro * forca, atributos, q.x, q.y, 30); });
    }
  }

  acender(e, n, forca, atributos) { this.cena.horda.queimar(e, this.dados.tempoQueima, n.queima * this.forma.forca * forca * atributos.dano, 'furia'); }

  desenhar(tempo) {
    const { jogador } = this.cena;
    this.asas.setVisible(true).setFrame(Math.floor(tempo * 9) % 4).setPosition(Math.round(jogador.x), Math.round(jogador.y) - 6).setScale(0.8 + 0.25 * this.cena.ferida);
  }
}
