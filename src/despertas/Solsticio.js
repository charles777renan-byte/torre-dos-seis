import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { diferencaDeAngulo } from '../sistemas/geometria.js';
import { forma } from './Forma.js';

const MEIA = Math.PI / 2;

/** Choque Térmico desperto: meia roda de gelo e meia de fogo, que trocam de lado a cada golpe. O vapor vira nuvem. */
export class Solsticio extends forma(Poder, 'choque') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.gelo = true; // o lado que vai na direção do alvo
    this.nuvens = Array.from({ length: this.forma.nuvens }, () => ({ sprite: this.imagem('nuvem_vapor', 0, CONTRASTE.fundo), t: 0, tique: 0, x: 0, y: 0 }));
    this.raioDaNuvem = 0;
  }

  medidor() { return this.gelo ? 0 : 1; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    this.cozinhar(dt, n, atributos);
    if ((this.espera -= dt) > 0) return;
    const alcance = n.alcance * atributos.area;
    const alvo = horda.maisProximos(jogador.x, jogador.y, alcance + 6, 1)[0];
    if (!alvo) return;
    this.espera = dados.recarga * f.recarga * atributos.recarga;
    const { x, y } = jogador;
    const mira = Math.atan2(alvo.y - y, alvo.x - x);
    const frio = this.gelo ? mira : mira + Math.PI;
    this.gelo = !this.gelo;
    efeitos.anim('solsticio', 6, x, y, { escala: alcance / 60, angulo: frio, duracao: 0.36, camada: CONTRASTE.nitida, eco: false, seguir: jogador });
    jogador.posar(this.gelo ? 'corte_0' : 'corte_1', 0.16);
    tocar(this.gelo ? 'gelo' : 'fogo');
    const agora = cena.estado.tempo;
    const pontos = [];
    horda.noCirculo(x, y, alcance, (e) => {
      if (diferencaDeAngulo(Math.atan2(e.y - y, e.x - x), frio) <= MEIA) {
        e.frioAte = agora + dados.frio;
        horda.prender(e, dados.congela, n.vapor * 0.3 * atributos.dano, 'choque');
        this.ferir(e, n.dano[0], atributos, x, y);
        return;
      }
      if (e.frioAte > agora) {
        e.frioAte = 0;
        if (e.tipo.chefe) this.ferir(e, n.vapor * dados.vaporNoChefe, atributos, x, y);
        if (pontos.length < dados.vapores) pontos.push({ x: e.x, y: e.y });
      }
      this.ferir(e, n.dano[1], atributos, x, y, 60);
    });
    if (pontos.length) this.estourar(pontos, n, atributos);
  }

  estourar(pontos, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos, jogador } = cena;
    const raio = dados.raioVapor * atributos.area;
    const vezes = new Map();
    for (const p of pontos) {
      efeitos.anim('vapor', 6, p.x, p.y, { escala: raio / 38, duracao: 0.34, camada: 13, angulo: Math.random() * 6 });
      horda.noCirculo(p.x, p.y, raio, (e) => vezes.set(e, Math.min(dados.porInimigo, (vezes.get(e) ?? 0) + 1)));
    }
    for (const [e, k] of vezes) this.ferir(e, n.vapor * k, atributos, jogador.x, jogador.y, 110);
    // Uma nuvem para cada três estouros, longe umas das outras.
    for (let i = 0; i < pontos.length; i += 3) this.fumegar(pontos[i]);
    efeitos.tremer(2, 110);
    tocar('choque');
  }

  fumegar({ x, y }) {
    const perto = this.nuvens.find((q) => q.t > 0 && Math.hypot(q.x - x, q.y - y) < this.raioDaNuvem);
    if (perto) { perto.t = this.forma.duraNuvem; return; }
    const q = this.nuvens.reduce((a, b) => (b.t < a.t ? b : a));
    Object.assign(q, { t: this.forma.duraNuvem, tique: 0.2, x, y });
  }

  cozinhar(dt, n, atributos) {
    const { forma: f } = this;
    const { horda } = this.cena;
    this.raioDaNuvem = f.raioNuvem * atributos.area;
    for (const q of this.nuvens) {
      if (q.t <= 0) continue;
      q.t -= dt;
      if ((q.tique -= dt) > 0) continue;
      q.tique += f.ritmoNuvem;
      horda.noCirculo(q.x, q.y, this.raioDaNuvem, (e) => { horda.tontear(e, 0.5); this.ferir(e, n.vapor * f.parteNuvem, atributos, q.x, q.y); });
    }
  }

  desenhar(tempo) {
    this.nuvens.forEach((q, i) => {
      q.sprite.setVisible(q.t > 0);
      if (q.t <= 0) return;
      const nasce = Math.min(1, (this.forma.duraNuvem - q.t) * 6);
      q.sprite.setPosition(Math.round(q.x), Math.round(q.y - 4)).setFrame(Math.floor(tempo * 7 + i) % 4).setScale((this.raioDaNuvem / 34) * (0.6 + 0.4 * nasce)).setAlpha(Math.min(0.85, q.t * 1.6));
    });
  }
}
