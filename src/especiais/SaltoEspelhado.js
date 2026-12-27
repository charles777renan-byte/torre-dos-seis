import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';

/** Salto instantâneo que deixa uma imagem: ela distrai a horda e explode. */
export class SaltoEspelhado extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.imagens = Array.from({ length: dados.usos }, () => ({
      sprite: cena.add.image(0, 0, cena.folha, cena.quadro('parada_0')).setDepth(12).setTint(0x7ad8ff).setAlpha(0.8).setVisible(false), t: 0, x: 0, y: 0, vivo: false, provoca: dados.provoca,
    }));
  }

  ativar() {
    const { cena, dados } = this;
    const { jogador, efeitos, aliados } = cena;
    const { x, y } = jogador;
    const dx = jogador.parada ? jogador.olhar : jogador.dir.x;
    const dy = jogador.parada ? 0 : jogador.dir.y;
    const i = this.imagens.find((q) => !q.vivo) ?? this.imagens.reduce((a, b) => (a.t < b.t ? a : b));
    if (!i.vivo) aliados.push(i);
    Object.assign(i, { vivo: true, x, y, t: dados.imagem });
    i.sprite.setVisible(true).setPosition(Math.round(x), Math.round(y) - 6).setFlipX(jogador.olhar < 0);
    jogador.x += dx * dados.distancia;
    jogador.y += dy * dados.distancia;
    jogador.invulneravel = Math.max(jogador.invulneravel, dados.invulneravel);
    jogador.lancar?.(dx, dy, false); // no gelo, sai andando na direção apertada, sem o embalo de antes
    for (let k = 1; k <= 4; k++) efeitos.imagem(x + (dx * dados.distancia * k) / 5, y + (dy * dados.distancia * k) / 5, 0x7ad8ff, { espelhar: dx < 0, alfa: 0.25 + k * 0.13, duracao: 0.12 + k * 0.05 });
    efeitos.luz.explode(10, jogador.x, jogador.y);
    tocar('salto');
  }

  avancar(dt) {
    super.avancar(dt);
    const { aliados, efeitos } = this.cena;
    for (const i of this.imagens) {
      if (!i.vivo || (i.t -= dt) > 0) continue;
      i.vivo = false;
      i.sprite.setVisible(false);
      aliados.splice(aliados.indexOf(i), 1);
      const { cena, dados } = this;
      efeitos.explosao(i.x, i.y, dados.raio);
      const dano = (dados.dano + dados.danoPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano;
      cena.horda.noCirculo(i.x, i.y, dados.raio, (e) => cena.danificar(e, dano, 'contratempo', i.x, i.y, 120));
    }
  }

  desenhar(tempo) {
    for (const i of this.imagens) if (i.vivo) i.sprite.setAlpha(i.t < 0.6 && Math.floor(tempo * 14) % 2 ? 0.3 : 0.8);
  }
}
