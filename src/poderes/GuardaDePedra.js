import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';
import { CONTRASTE } from '../dados/contraste.js';

const RAIO_DO_DESENHO = 12;

/** Terra: rochas em órbita que seguram golpes. A quebrada vira espinhos; com todas inteiras, a próxima rola na horda. */
export class GuardaDePedra extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.nivel = dados.niveis[0];
    this.blocos = Array.from({ length: 6 }, () => ({ sprite: this.imagem('rocha_viva', 0, CONTRASTE.nitida), inteiro: false, nasce: 0, x: 0, y: 0 }));
    this.rolando = Array.from({ length: 4 }, () => ({ sprite: this.imagem('rocha_viva', 0, CONTRASTE.nitida), t: 0, feridos: new Set() }));
    this.quebras = []; // os espinhos esperam o próximo quadro, porque o golpe chega no meio de outra busca
  }

  get inteiros() { return this.blocos.filter((b) => b.inteiro).length; }

  medidor() { return this.inteiros / this.nivel.blocos; }

  amortecer(dano) {
    if (this.caminho?.leque) return dano; // Avalanche: nenhuma rocha segura golpe
    const b = dano > 0 && this.blocos.find((q) => q.inteiro);
    if (!b) return dano;
    b.inteiro = false;
    b.sprite.setVisible(false);
    this.quebras.push({ x: this.cena.jogador.x, y: this.cena.jogador.y });
    return Math.max(0, dano - this.nivel.aguenta);
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    this.relogio += dt;
    for (const q of this.quebras.splice(0)) this.espinhar(q, n, atributos);
    const guarda = this.caminho && !this.caminho.leque; // Bastião: completa, ela só espera a próxima quebra
    if (guarda && this.inteiros >= n.blocos) this.espera = n.recarga * atributos.recarga;
    else if ((this.espera -= dt) <= 0) {
      const vago = this.blocos.slice(0, n.blocos).find((b) => !b.inteiro);
      if (vago) {
        Object.assign(vago, { inteiro: true, nasce: 0.3 });
        vago.sprite.setVisible(true);
        this.espera = n.recarga * atributos.recarga;
      } else if (this.caminho) this.espera = this.desabar() ? n.recarga * atributos.recarga : 0.25;
      else this.espera = this.arremessar() ? n.recarga * atributos.recarga : 0.25;
    }
    const raio = dados.orbita * Math.min(1.35, atributos.area);
    this.blocos.forEach((b, i) => {
      if (!b.inteiro) return;
      if (i >= n.blocos) { b.inteiro = false; b.sprite.setVisible(false); return; }
      b.nasce = Math.max(0, b.nasce - dt);
      const a = this.relogio * dados.giro + (i / n.blocos) * Math.PI * 2;
      const r = raio * (1 - b.nasce / 0.3);
      b.x = jogador.x + Math.cos(a) * r;
      b.y = jogador.y + Math.sin(a) * r;
      horda.noCirculo(b.x, b.y, dados.raioToque * atributos.area, (e) => {
        if (this.pode(e, dados.imunidade)) cena.danificar(e, n.dano[0] * atributos.dano, 'terra', jogador.x, jogador.y, 80);
      });
    });
    for (const r of this.rolando) if (r.t > 0) this.rolar(r, dt, n, atributos);
  }

  /** Com a guarda completa, a rocha seguinte vai para o meio da horda. */
  arremessar(desvio = 0, de = this.cena.jogador) {
    const { jogador, horda } = this.cena;
    const alvo = horda.maisDenso(jogador.x, jogador.y, this.dados.alcance);
    const r = this.rolando.find((q) => q.t <= 0);
    if (!alvo || !r) return false;
    const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x) + desvio;
    const v = this.dados.velocidadeRocha;
    r.feridos.clear();
    Object.assign(r, { t: this.dados.vidaRocha, x: de.x, y: de.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rastro: 0, passo: 0 });
    r.sprite.setVisible(true);
    tocar('terra');
    return true;
  }

  /** Avalanche: a guarda inteira desaba para o lado da horda, em leque. */
  desabar() {
    const inteiros = this.blocos.filter((b) => b.inteiro);
    let foram = 0;
    inteiros.forEach((b, i) => {
      if (!this.arremessar((i - (inteiros.length - 1) / 2) * this.caminho.leque, b)) return;
      foram++;
      b.inteiro = false;
      b.sprite.setVisible(false);
    });
    if (!foram) return false;
    this.cena.efeitos.tremer(3, 200);
    this.cena.efeitos.fagulhas('terra', 14, this.cena.jogador.x, this.cena.jogador.y, 130);
    return true;
  }

  rolar(r, dt, n, atributos) {
    const { cena, dados } = this;
    r.t -= dt;
    r.x += r.vx * dt;
    r.y += r.vy * dt;
    if ((r.rastro -= dt) <= 0) {
      r.rastro = 0.1;
      cena.efeitos.marcar('terra', r.x, r.y, this.apice ? 17 : 11);
      // O chão se levanta atrás dela, um lado de cada vez. Na Avalanche rolam muitas: menos lajes, e menores.
      const muitas = Boolean(this.caminho?.leque);
      if (!muitas || r.passo % 2) this.erguerChao(r, muitas ? 0.7 : this.apice ? 1.15 : 0.9);
      r.passo++;
      cena.efeitos.fagulhas('terra', this.apice ? 4 : 2, r.x, r.y, 60);
    }
    if (r.t <= 0) { r.sprite.setVisible(false); cena.efeitos.pedacos.explode(8, r.x, r.y); return; }
    cena.horda.noCirculo(r.x, r.y, dados.raioRocha * atributos.area, (e) => {
      if (r.feridos.has(e)) return;
      r.feridos.add(e);
      cena.danificar(e, n.dano[2] * atributos.dano, 'terra', r.x - r.vx, r.y - r.vy, 150);
    });
  }

  erguerChao({ x, y, vx, vy, passo }, escala) {
    const v = this.dados.velocidadeRocha;
    const [ux, uy] = [vx / v, vy / v];
    const lado = passo % 4 < 2 ? 8 : -8;
    this.cena.efeitos.anim('chao_ergue', 6, x - ux * 20 - uy * lado, y - uy * 20 + ux * lado - 6, { escala, duracao: 0.36, camada: 11.5, eco: false });
  }

  espinhar({ x, y }, n, atributos) {
    const { cena } = this;
    const raio = this.dados.raioEspinhos * atributos.area;
    cena.efeitos.anim('espinhos', 6, x, y, { escala: raio / 54, duracao: 0.42, camada: 12.4, eco: false });
    // No último nível, uma segunda roda de espinhos sobe por dentro, mais devagar.
    if (this.apice) cena.efeitos.anim('espinhos', 6, x, y + 2, { escala: raio / 92, duracao: 0.62, camada: 12.3, eco: false });
    cena.efeitos.fagulhas('terra', this.apice ? 18 : 9, x, y, 110);
    cena.efeitos.tremer(this.apice ? 3 : 2, 120);
    tocar('terraQuebra', { x, y });
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, n.dano[1] * atributos.dano, 'terra', x, y, 170));
  }

  desenhar(tempo) {
    const { y } = this.cena.jogador;
    this.blocos.forEach((b, i) => {
      if (b.inteiro) b.sprite.setFrame(Math.floor(tempo * 5 + i) % 4).setPosition(Math.round(b.x), Math.round(b.y - 4)).setDepth(b.y > y ? 20.6 : CONTRASTE.nitida);
    });
    for (const r of this.rolando) if (r.t > 0) r.sprite.setFrame(Math.floor(tempo * 16) % 4).setScale(this.dados.raioRocha / RAIO_DO_DESENHO).setPosition(Math.round(r.x), Math.round(r.y - 5 - Math.abs(Math.sin(r.t * 11)) * 4));
  }
}
