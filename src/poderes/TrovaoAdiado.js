import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida, fundo } = CONTRASTE;

/** Raio + Tempo: marca os mais fortes e, depois, cobra em um raio parte de tudo o que eles levaram. */
export class TrovaoAdiado extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.marcas = new Map(); // inimigo → { serie, t, soma, i }
    this.caidos = 0; // nesta leva
    this.livres = Array.from({ length: 20 }, () => this.imagem('relogio_marca', 0, nitida));
  }

  medidor() { return Math.min(1, this.marcas.size / 9); }

  aoFerir(e, dano, fonte) {
    const m = this.marcas.get(e);
    if (m && m.serie === e.serie && fonte !== 'adiado') m.soma += dano;
  }

  aoAbater(_e, fonte) { if (fonte === 'adiado') this.provar(++this.caidos); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    if ((this.espera -= dt) <= 0) {
      const perto = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 60).filter((e) => !this.marcas.has(e));
      if (perto.length) {
        this.espera = dados.recarga * atributos.recarga;
        // Metade das marcas vai para os mais fortes; o resto, para os mais próximos.
        const fortes = [...perto].sort((a, b) => b.vida - a.vida).slice(0, Math.ceil(n.marcas / 2));
        const alvos = [...new Set([...fortes, ...perto])].slice(0, n.marcas);
        for (const e of alvos) {
          const sprite = this.livres.pop();
          if (!sprite) break;
          this.marcas.set(e, { serie: e.serie, t: dados.demora, soma: 0, sprite: sprite.setVisible(true), x: e.x, y: e.y });
        }
        tocar('adiadoMarca');
      }
    }
    const quedas = [];
    for (const [e, m] of this.marcas) {
      if (e.vivo && e.serie === m.serie) { m.x = e.x; m.y = e.y; m.alto = e.raio + e.sobe; }
      if ((m.t -= dt) > 0) continue;
      this.marcas.delete(e);
      this.livres.push(m.sprite.setVisible(false));
      quedas.push([e, m]);
    }
    if (!quedas.length) return;
    efeitos.tremer(2, 140);
    this.caidos = 0;
    for (const [e, m] of quedas) {
      const torto = (Math.random() - 0.5) * 0.16;
      efeitos.anim('relogio_raio', 6, m.x, m.y, { escala: (dados.raio * atributos.area) / 27, duracao: 0.5, camada: fundo, eco: false });
      efeitos.anim('raio_adiado', 6, m.x + Math.sin(torto) * 94, m.y - Math.cos(torto) * 94, { angulo: torto, duracao: 0.36, camada: nitida, eco: false });
      tocar('adiado', m);
      const base = n.dano * atributos.dano;
      const vivo = e.vivo && e.serie === m.serie;
      const vizinhos = [];
      horda.noCirculo(m.x, m.y, dados.raio * atributos.area, (v) => { if (v !== e) vizinhos.push(v); });
      if (vivo) {
        if (m.soma > 0) cena.danificar(e, m.soma * (n.soma / 100) * cena.herancas.forca('adiado', e), 'adiado', m.x, m.y, 0, true);
        if (e.vivo) cena.danificar(e, base, 'adiado', m.x, m.y, 0);
      }
      for (const v of vizinhos) cena.danificar(v, base * dados.vizinhos, 'adiado', m.x, m.y, 60);
    }
  }

  desenhar() {
    for (const m of this.marcas.values()) m.sprite.setFrame(Math.min(7, Math.floor((1 - m.t / this.dados.demora) * 8))).setPosition(Math.round(m.x), Math.round(m.y - 17 - (m.alto ?? 6)));
  }
}
