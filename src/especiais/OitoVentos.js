import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';
import { conjuntoDeTres } from '../sistemas/equipamentos.js';

/**
 * Só de Nagi: salta de inimigo em inimigo, um chute em cada, e a última pisada solta uma rajada.
 * Com as três peças da Rota dos Ventos, quem a esquiva cruzou leva os primeiros chutes, que não gastam os oito.
 */
export class OitoVentos extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.salto = null;
    this.rumo = { x: 1, y: 0 }; // para onde foi o último chute
    this.saltos = 0; // dos oito
    this.chutes = 0; // todos, com os da rota
    this.vezes = new Map(); // inimigo → chutes que já levou
  }

  get correndo() { return this.salto !== null; }

  /** A tela segue mais solta, para não chacoalhar com cada salto. */
  get cameraSolta() { return this.correndo; }

  pode() { return !this.correndo && Boolean(this.daRota() || this.proximo(this.dados.alcance)); }

  /** Quem a esquiva cruzou e ainda está na rota, do mais perto ao mais longe. */
  daRota() {
    const tres = conjuntoDeTres(this.cena.estado);
    return tres ? this.cena.dons?.doHeroi?.daRota(tres.alcance) ?? null : null;
  }

  /** O mais perto entre os que levaram menos chutes: ninguém repete enquanto houver outro. */
  proximo(alcance) {
    const { jogador, horda } = this.cena;
    let melhor = null;
    let menos = Infinity;
    for (const e of horda.maisProximos(jogador.x, jogador.y, alcance, 24)) {
      if (e.intocavel) continue;
      const n = this.vezes.get(e) ?? 0;
      if (n < menos) { menos = n; melhor = e; }
    }
    return melhor;
  }

  ativar() {
    this.vezes.clear();
    this.saltos = 0;
    this.chutes = 0;
    this.rumo.x = this.cena.jogador.olhar;
    this.rumo.y = 0;
    tocar('oitoVentos');
    this.mirar();
  }

  mirar() {
    const { jogador } = this.cena;
    const marcado = this.daRota();
    if (marcado) this.cena.dons.doHeroi.tirarDaRota(marcado);
    const alvo = marcado ?? (this.saltos < this.dados.saltos ? this.proximo(this.saltos ? this.dados.salto : this.dados.alcance) : null);
    if (!alvo) { this.pousar(); return; }
    this.salto = { alvo, x: jogador.x, y: jogador.y, t: 0, marcado: Boolean(marcado), serie: alvo.serie, fim: { x: alvo.x, y: alvo.y } };
  }

  avancar(dt) {
    super.avancar(dt);
    if (!this.salto) return;
    const { cena, dados } = this;
    const { jogador } = cena;
    jogador.invulneravel = Math.max(jogador.invulneravel, 0.2);
    const s = this.salto;
    s.t += dt;
    const p = Math.min(1, s.t / dados.tempo);
    // Quem cai no meio do salto pode dar a vaga a outro, longe dali: o salto termina onde ele estava.
    const alvo = s.fim;
    if (this.segue(s)) Object.assign(alvo, { x: s.alvo.x, y: s.alvo.y });
    // Para do outro lado de quem levou o chute.
    const d = Math.hypot(alvo.x - s.x, alvo.y - s.y) || 1;
    const alem = 1 + (s.alvo.raio + 8) / d;
    jogador.x = s.x + (alvo.x - s.x) * alem * p;
    jogador.y = s.y + (alvo.y - s.y) * alem * p;
    if (Math.abs(alvo.x - s.x) > 2) jogador.olhar = Math.sign(alvo.x - s.x);
    jogador.posar(this.chutes % 2 ? 'avanco_1' : 'avanco_0', 0.12);
    if (p < 1) return;
    this.rumo.x = (alvo.x - s.x) / d;
    this.rumo.y = (alvo.y - s.y) / d;
    this.chutar(s);
    this.mirar();
  }

  segue({ alvo, serie }) { return alvo.vivo && alvo.serie === serie; }

  chutar(salto) {
    const { alvo, x, y, marcado } = salto;
    const { cena, dados } = this;
    const { efeitos, jogador } = cena;
    this.chutes++;
    if (!marcado) this.saltos++;
    this.vezes.set(alvo, (this.vezes.get(alvo) ?? 0) + 1);
    for (let k = 0; k < 3; k++) efeitos.imagem(x + ((jogador.x - x) * k) / 3, y + ((jogador.y - y) * k) / 3, 0x6ff0c0, { quadro: 'avanco_0', espelhar: jogador.olhar < 0, alfa: 0.35 + k * 0.2, duracao: 0.16 + k * 0.05 });
    if (!this.segue(salto)) return;
    const dano = (dados.dano + dados.danoPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano;
    efeitos.anim('impacto_vento', 5, alvo.x, alvo.y - 4, { angulo: this.chutes * 1.3, duracao: 0.22, camada: 20.8, escala: 1.1 });
    cena.danificar(alvo, dano, 'oitoVentos', x, y, 160);
    cena.horda.noCirculo(alvo.x, alvo.y, dados.respingo, (e) => { if (e !== alvo) cena.danificar(e, dano * dados.parteDoRespingo, 'oitoVentos', alvo.x, alvo.y, 60); });
    tocar('ventoChute', alvo);
  }

  pousar() {
    this.salto = null;
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    const { x, y } = jogador;
    jogador.invulneravel = Math.max(jogador.invulneravel, dados.invulneravel);
    jogador.posar('golpe_0', 0.24);
    const raio = dados.raio * cena.atuais.area;
    efeitos.anim('estouro_vento', 6, x, y, { escala: raio / 36, duracao: 0.34, camada: 13 });
    if (conjuntoDeTres(cena.estado)) {
      // O pé de vento cai de cima. É só visual: a rajada causa o mesmo dano.
      const vira = jogador.olhar < 0;
      efeitos.anim('pe_de_vento', 6, x, y - 32, { angulo: vira ? Math.PI : 0, espelhar: vira, duracao: 0.42, camada: 17 });
      tocar('peGigante');
    }
    efeitos.tremer(3, 160);
    const dano = (dados.dano + dados.danoPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano;
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'oitoVentos', x, y, 300));
    jogador.lancar?.(this.rumo.x, this.rumo.y);
    tocar('ventoPousa');
  }
}
