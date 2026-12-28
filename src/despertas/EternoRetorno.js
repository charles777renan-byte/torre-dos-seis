import { Retrocesso } from '../poderes/Retrocesso.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;

/** Retrocesso desperto: um círculo em volta de você que ninguém cruza duas vezes. Quem entra volta no tempo, e o vulto que ele deixa estoura. */
export class EternoRetorno extends forma(Retrocesso, 'retrocesso') {
  constructor(cena, dados) {
    super(cena, dados);
    this.anel = this.imagem('anel_retorno', 0, 3.7);
    this.ecos = Array.from({ length: 16 }, () => ({ sprite: this.imagem('eco_retorno', 0, nitida), t: -1, x: 0, y: 0 }));
    this.folego = this.forma.porSegundo;
    this.noChefe = 0;
    this.canto = 0;
  }

  medidor() { return this.folego / this.forma.porSegundo; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    this.relogio += dt;
    this.canto -= dt;
    this.noChefe -= dt;
    if (this.marcas.size > 300) this.marcas.clear();
    this.folego = Math.min(f.porSegundo, this.folego + (f.porSegundo * dt) / atributos.recarga);
    if ((this.amostra -= dt) <= 0) { this.amostra = dados.amostra; this.lembrar(); }
    if (this.voltando.length) this.desandar(dt, n, atributos);
    this.raio = f.raio * Math.min(1.35, atributos.area);
    horda.noCirculo(jogador.x, jogador.y, this.raio, (e) => {
      if (e.tipo.chefe) {
        if (this.noChefe > 0) return;
        this.noChefe = f.doChefe * atributos.recarga;
        efeitos.anim('retorno_estoura', 6, e.x, e.y, { escala: 1.2, duracao: 0.36, camada: nitida, eco: false });
        this.ferir(e, n.dano, atributos, jogador.x, jogador.y, 0);
        return;
      }
      if (this.folego < 1 || e.suspenso || !this.pode(e, f.outraVez)) return;
      const p = this.trilhas.get(e);
      const pontos = p && p.serie === e.serie ? [e.x, e.y, ...p.pontos] : [e.x, e.y];
      let total = 0;
      for (let i = 2; i < pontos.length; i += 2) total += Math.hypot(pontos[i] - pontos[i - 2], pontos[i + 1] - pontos[i - 1]);
      if (!horda.suspender(e)) return;
      this.folego -= 1;
      this.voltando.push({ e, serie: e.serie, pontos, total, t: 0 });
      const eco = this.ecos.find((q) => q.t < 0);
      if (eco) { Object.assign(eco, { t: f.pavio, x: e.x, y: e.y }); eco.sprite.setVisible(true); }
      if (this.canto <= 0) { this.canto = 0.5; tocar('retrocesso', e); }
    });
    for (const q of this.ecos) if (q.t >= 0) this.estourar(q, dt, n, atributos);
  }

  /** O fim da volta: o dano é pela distância, como na fusão, com o peso da forma. */
  desandar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const fim = [];
    this.voltando = this.voltando.filter((v) => {
      if (!v.e.vivo || v.e.serie !== v.serie) return false;
      v.t += dt / dados.demora;
      [v.e.x, v.e.y] = this.noCaminho(v.pontos, v.total * Math.min(1, v.t));
      if (v.t < 1) return true;
      fim.push(v);
      return false;
    });
    for (const v of fim) {
      cena.horda.soltar(v.e);
      cena.horda.prender(v.e, n.para);
      this.ferir(v.e, n.dano * f.parte * Math.max(dados.menor, Math.min(dados.maior, v.total / 100)), atributos, v.e.x, v.e.y, 0);
    }
  }

  estourar(q, dt, n, atributos) {
    const { cena, forma: f } = this;
    if ((q.t -= dt) > 0) return;
    q.t = -1;
    q.sprite.setVisible(false);
    const raio = f.raioEco * atributos.area;
    cena.efeitos.anim('retorno_estoura', 6, q.x, q.y, { escala: raio / 36, duracao: 0.34, camada: nitida, eco: false });
    cena.horda.noCirculo(q.x, q.y, raio, (e) => this.ferir(e, n.dano * f.eco, atributos, cena.jogador.x, cena.jogador.y, 50));
  }

  desenhar(tempo) {
    super.desenhar(tempo);
    const { x, y } = this.cena.jogador;
    if (this.raio) this.anel.setVisible(true).setFrame(Math.floor(tempo * 9) % 4).setPosition(Math.round(x), Math.round(y) + 4).setScale(this.raio / 84).setAlpha(0.35 + 0.65 * this.medidor());
    for (const q of this.ecos) if (q.t >= 0) q.sprite.setFrame(Math.min(3, Math.floor((1 - q.t / this.forma.pavio) * 4))).setPosition(Math.round(q.x), Math.round(q.y) - 6);
  }
}
