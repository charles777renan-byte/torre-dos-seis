import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Eclipse desperto: o sol e a lua se separam. A lua arrasta, o sol queima, e quando se cobrem tudo clareia. */
export class EclipseTotal extends forma(Poder, 'eclipse') {
  constructor(cena, dados) {
    super(cena, dados);
    this.sol = this.imagem('sol_total', 0, CONTRASTE.fundo);
    this.lua = this.imagem('lua_total', 0, CONTRASTE.fundo + 0.01);
    this.succao = this.imagem('succao', 0, 4).setAlpha(0.6);
    Object.assign(this, { x: cena.jogador.x, y: cena.jogador.y, t: 0, a: 0, tique: 0, vivo: false, abre: 0, raio: 0 });
  }

  medidor() { return this.vivo ? this.t / this.forma.ciclo : 0; }

  /** Onde está cada astro: "lado" 1 é o sol, -1 é a lua. */
  astro(lado) { return { x: this.x + Math.cos(this.a) * this.abre * lado, y: this.y + Math.sin(this.a) * this.abre * lado * 0.8 }; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    const alvo = this.vivo && this.t > 0.5 ? null : horda.maisDenso(jogador.x, jogador.y, 210); // escolhe no começo da volta e não muda mais
    if (!this.vivo) {
      if (!alvo) return;
      Object.assign(this, { vivo: true, t: 0, x: alvo.x, y: alvo.y });
      tocar('eclipse');
    }
    if (alvo) {
      const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
      const d = Math.max(f.longe, Math.min(150, Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y)));
      this.x += (jogador.x + Math.cos(a) * d - this.x) * Math.min(1, dt * 6);
      this.y += (jogador.y + Math.sin(a) * d - this.y) * Math.min(1, dt * 6);
    }
    this.t += dt / atributos.recarga;
    const u = Math.min(1, this.t / f.ciclo);
    this.a += f.giro * dt;
    this.raio = n.raio * atributos.area;
    this.abre = this.raio * f.abre * (u < 0.2 ? u / 0.2 : 1 - ((u - 0.2) / 0.8) ** 3); // abre de repente e fecha acelerando
    const lua = this.astro(-1);
    horda.noCirculo(lua.x, lua.y, this.raio * 0.95, (e) => horda.puxar(e, lua.x, lua.y, dados.puxao, dt));
    if ((this.tique -= dt) <= 0) {
      this.tique = dados.ritmo;
      const sol = this.astro(1);
      horda.noCirculo(lua.x, lua.y, this.raio * 0.5, (e) => this.ferir(e, n.dano, atributos, lua.x, lua.y));
      horda.noCirculo(sol.x, sol.y, f.raioSol * atributos.area, (e) => { horda.queimar(e, 2, n.dano * atributos.dano, 'eclipse'); this.ferir(e, n.dano * f.sol, atributos, sol.x, sol.y, 20); });
    }
    if (u >= 1) this.cobrir(n, atributos);
  }

  cobrir(n, atributos) {
    const { cena, forma: f, x, y } = this;
    const raio = this.raio * f.clarao;
    cena.efeitos.anim('totalidade', 7, x, y, { escala: raio / 110, duracao: 0.55, camada: CONTRASTE.nitida, eco: false });
    cena.efeitos.luz.explode(20, x, y);
    cena.efeitos.tremer(4, 260);
    tocar('eclipseLuz');
    const { x: hx, y: hy } = cena.jogador;
    cena.horda.noCirculo(x, y, raio, (e) => this.ferir(e, n.explosao, atributos, hx, hy, 170));
    Object.assign(this, { t: 0, abre: 0, vivo: false });
  }

  desenhar(tempo) {
    for (const i of [this.sol, this.lua, this.succao]) i.setVisible(this.vivo);
    if (!this.vivo) return;
    const q = Math.floor(tempo * 10) % 4;
    const [sol, lua] = [this.astro(1), this.astro(-1)];
    const area = this.areaMinha ?? this.cena.atuais.area;
    this.sol.setFrame(q).setPosition(Math.round(sol.x), Math.round(sol.y)).setScale(area);
    this.lua.setFrame(q).setPosition(Math.round(lua.x), Math.round(lua.y)).setScale(area);
    this.succao.setFrame(3 - q).setPosition(Math.round(lua.x), Math.round(lua.y)).setScale(this.raio / 105);
  }
}
