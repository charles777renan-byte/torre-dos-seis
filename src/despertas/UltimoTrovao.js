import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Trovão Adiado desperto: todo dano da luta sobe para um orbe sobre você, que cai de uma vez no mais forte e se ramifica. */
export class UltimoTrovao extends forma(Poder, 'adiado') {
  constructor(cena, dados) {
    super(cena, dados);
    this.orbe = this.imagem('orbe_trovao', 0, nitida);
    this.t = 0;
    this.soma = 0;
    this.mira = this.imagem('selo_trovao', 0, 4);
    this.alvo = null;
  }

  medidor() { return Math.min(1, this.t / this.forma.carga); }

  aoFerir(_e, dano, fonte) { if (fonte !== 'adiado') this.soma += dano; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.t = Math.min(f.carga, this.t + dt / atributos.recarga);
    // No fim da carga ele escolhe, e o selo no chão avisa onde vai cair.
    if (this.t < f.carga - f.avisa) { this.alvo = null; return; }
    if (!this.alvo?.vivo || this.alvo.serie !== this.serie) {
      this.alvo = horda.maisProximos(jogador.x, jogador.y, this.dados.alcance * 1.1, 60).reduce((a, b) => (!a || b.vida > a.vida ? b : a), null);
      this.serie = this.alvo?.serie;
    }
    if (this.alvo && this.t >= f.carga) this.cair(this.alvo, n, atributos);
  }

  cair(alvo, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos, jogador } = cena;
    const { x, y } = alvo;
    const guardado = this.soma * f.guarda;
    Object.assign(this, { t: 0, soma: 0, alvo: null });
    efeitos.anim('trovao_rei', 6, x, y - 104, { duracao: 0.5, camada: nitida, eco: false });
    efeitos.anim('trovao_chao', 6, x, y, { escala: (f.raio * atributos.area) / 60, duracao: 0.5, camada: CONTRASTE.fundo, eco: false });
    efeitos.raio(jogador.x, jogador.y - 62, x, y - 170, 0xfff08a, 0.3, 3, true);
    efeitos.tremer(4, 240);
    tocar('adiado', { x, y });
    // Do primeiro, o raio pula de um em um; cada galho nasce de quem já levou.
    const ligados = [alvo];
    const livres = new Set(horda.maisProximos(x, y, f.alcance * atributos.area, 60).filter((e) => e !== alvo));
    while (ligados.length <= f.galhos && livres.size) {
      let melhor = null;
      for (const e of livres) for (const de of ligados) { const d = Math.hypot(e.x - de.x, e.y - de.y); if (d < f.pulo && (!melhor || d < melhor.d)) melhor = { e, de, d }; }
      if (!melhor) break;
      efeitos.raio(melhor.de.x, melhor.de.y - 4, melhor.e.x, melhor.e.y - 4, 0xffe14a, 0.34, 2, true);
      ligados.push(melhor.e);
      livres.delete(melhor.e);
    }
    const perto = [];
    horda.noCirculo(x, y, f.raio * atributos.area, (e) => perto.push(e));
    const parte = ligados.length > 1 ? 0.5 : 1; // metade do guardado fica no primeiro; o resto se divide nos galhos
    for (const [i, e] of ligados.entries()) {
      horda.prender(e, 0.5);
      const cota = guardado * (i ? (1 - parte) / (ligados.length - 1) : parte);
      if (cota > 0) cena.danificar(e, cota * cena.herancas.forca('adiado', e), 'adiado', x, y, 0, true);
      if (e.vivo) this.ferir(e, n.dano * (i ? 1 : f.principal), atributos, x, y);
    }
    for (const e of perto) if (e.vivo && !ligados.includes(e)) this.ferir(e, n.dano * dados.vizinhos * 2, atributos, x, y, 120);
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    const cheio = this.medidor();
    const treme = cheio > 0.8 ? Math.round(Math.sin(tempo * 60)) : 0;
    this.orbe.setVisible(true).setFrame(Math.floor(tempo * 12) % 4).setPosition(Math.round(x) + treme, Math.round(y) - 62 + Math.round(Math.sin(tempo * 2.4) * 2)).setScale(0.35 + 0.65 * cheio);
    this.mira.setVisible(Boolean(this.alvo));
    if (this.alvo) this.mira.setFrame(Math.floor(tempo * 10) % 2).setPosition(Math.round(this.alvo.x), Math.round(this.alvo.y));
  }
}
