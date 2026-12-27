import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

const INTERVALO = 0.24;
const ABERTURA = 1.25;

/** Fogo: arco, giro e onda. Acertar os três dá fôlego, que aumenta o dano. */
export class DancaDasBrasas extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.passo = -1;
    this.t = 0;
    this.acertos = 0;
    this.folego = 0;
    this.semAcerto = 0;
    this.ondas = [0, 1, 2].map(() => ({ sprite: this.imagem('onda_fogo', 0, 14), ativa: false }));
  }

  get folegoMaximo() { return this.caminho?.folegoMaximo ?? this.dados.folegoMaximo; }

  medidor() { return this.folego / this.folegoMaximo; }

  avancar(dt, n, atributos) {
    const { jogador, horda } = this.cena;
    this.espera -= dt;
    this.semAcerto += dt;
    if (this.semAcerto > (this.caminho?.tempoFolego ?? this.dados.tempoFolego)) this.folego = 0;
    const alcance = n.alcance * atributos.area;
    const mult = atributos.dano * (1 + this.folego * this.dados.bonusFolego);

    if (this.passo < 0 && this.espera <= 0 && horda.maisProximos(jogador.x, jogador.y, alcance + 6, 1).length) {
      this.passo = 0;
      this.t = 0;
      this.acertos = 0;
      this.espera = n.recarga * atributos.recarga;
    }
    if (this.passo >= 0 && (this.t -= dt) <= 0) {
      this.golpear(this.passo, n, alcance, mult);
      this.t = INTERVALO;
      this.passo = this.passo === 2 ? -1 : this.passo + 1;
    }
    for (const o of this.ondas) if (o.ativa) this.avancarOnda(o, dt, n, atributos, mult);
  }

  golpear(passo, n, alcance, mult) {
    const { cena } = this;
    const { jogador, horda, efeitos } = cena;
    const alvo = horda.maisProximos(jogador.x, jogador.y, 200, 1)[0];
    if (alvo) this.angulo = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    const { x, y } = jogador;
    const angulo = this.angulo ?? 0;
    let acertou = false;
    const ferir = (e) => { acertou = true; cena.danificar(e, n.dano[passo] * mult, 'fogo', x, y, 60); };
    tocar('fogo');
    jogador.posar(passo === 0 ? 'corte_0' : 'corte_1', 0.18);
    if (passo === 0) {
      efeitos.anim('corte_fogo', 6, x, y, { escala: alcance / 60, angulo, seguir: jogador });
      horda.noLeque(x, y, alcance, angulo, ABERTURA, ferir);
    } else if (passo === 1) {
      efeitos.anim('giro_fogo', 6, x, y, { escala: alcance / 60, angulo, duracao: 0.3, seguir: jogador });
      horda.noCirculo(x, y, alcance, ferir);
    } else {
      const o = this.ondas.find((q) => !q.ativa);
      if (!o) return;
      Object.assign(o, { ativa: true, x, y, vx: Math.cos(angulo), vy: Math.sin(angulo), falta: this.dados.distanciaOnda, brasa: 0 });
      o.sprite.setVisible(true).setRotation(angulo);
      return;
    }
    this.marcar(acertou);
    // Fôlego Fundo: com mais fôlego do que caberia antes, cada golpe solta fagulhas.
    if (this.folego > this.dados.folegoMaximo) efeitos.fagulhas('fogo', 3 + this.folego - this.dados.folegoMaximo, x + Math.cos(angulo) * alcance * 0.6, y + Math.sin(angulo) * alcance * 0.6, 120);
  }

  marcar(acertou) {
    if (acertou) { this.semAcerto = 0; this.acertos++; }
    if (this.acertos === 3) {
      this.acertos = 0;
      this.folego = Math.min(this.folegoMaximo, this.folego + 1);
    }
  }

  avancarOnda(o, dt, n, atributos, mult) {
    const { cena } = this;
    const passo = 320 * dt;
    o.x += o.vx * passo;
    o.y += o.vy * passo;
    o.falta -= passo;
    cena.efeitos.fogo.emitParticleAt(o.x, o.y, 1);
    const rastro = this.caminho?.brasa;
    if (rastro && (o.brasa -= passo) <= 0) {
      o.brasa = rastro.passo;
      cena.brasas.acender(o.x, o.y, rastro.raio * atributos.area, rastro.tempo, n.dano[2] * mult * rastro.parte, 'fogo');
    }
    let bateu = false;
    cena.horda.noCirculo(o.x, o.y, 10, () => { bateu = true; });
    if (!bateu && o.falta > 0) return;
    o.ativa = false;
    o.sprite.setVisible(false);
    const raio = n.raio * atributos.area;
    let acertou = false;
    cena.efeitos.explosao(o.x, o.y, raio);
    cena.efeitos.coice(Math.atan2(o.vy, o.vx), 1.5);
    if (rastro) cena.brasas.acender(o.x, o.y, raio * 0.62, rastro.tempo, n.dano[2] * mult * rastro.parte, 'fogo');
    if (this.apice || this.folego > this.dados.folegoMaximo) {
      const escala = raio / 40;
      cena.efeitos.anim('coluna_fogo', 7, o.x, o.y - 46 * escala, { escala, duracao: 0.42, camada: 13, eco: false });
      cena.efeitos.fagulhas('fogo', 10, o.x, o.y, 95);
    }
    cena.horda.noCirculo(o.x, o.y, raio, (e) => { acertou = true; cena.danificar(e, n.dano[2] * mult, 'fogo', o.x, o.y, 70); });
    this.marcar(acertou);
  }

  desenhar(tempo) {
    for (const o of this.ondas) if (o.ativa) o.sprite.setPosition(Math.round(o.x), Math.round(o.y)).setFrame(Math.floor(tempo * 16) % 2);
  }
}
