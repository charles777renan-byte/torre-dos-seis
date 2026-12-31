import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida } = CONTRASTE;

/** Luz + Sangue: cada ponto de vida que entra ou sai vira uma lança de luz. */
export class Martirio extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.4;
    this.pontos = 0;
    this.ritmo = 0;
    this.lancas = Array.from({ length: 28 }, () => ({ sprite: this.imagem('lanca_martirio', 0, nitida), t: 0, feridos: new Set() }));
    this.aureola = this.imagem('aureola', 0, 19.4); // atrás de quem luta
    this.pequenas = Array.from({ length: 12 }, () => this.imagem('lanca_pequena', 0, 19.5));
    this.brilho = 0;
  }

  medidor() { return Math.min(1, this.pontos / this.dados.guarda); }

  aoPerderVida(pontos) { this.guardar(pontos); this.provar(pontos); }

  /** A cura que sobra não vira lança, mas conta na prova: quem quase não apanha também a cumpre. */
  aoCurar(entrou, sobrou = 0) { this.guardar(entrou); this.provar(entrou + sobrou); }

  guardar(pontos) { this.pontos = Math.min(this.dados.guarda, this.pontos + pontos); }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.ritmo -= dt;
    this.brilho = this.pontos >= 1 ? 0.35 : Math.max(0, this.brilho - dt);
    if ((this.espera -= dt) <= 0 && horda.maisProximos(jogador.x, jogador.y, dados.alcance, 1).length) {
      this.espera = dados.recarga * atributos.recarga;
      this.guardar(n.sozinhas);
    }
    if (this.pontos >= 1 && this.ritmo <= 0) this.lancar(n, atributos);
    for (const l of this.lancas) {
      if (l.t <= 0) continue;
      l.t -= dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      horda.noCirculo(l.x, l.y, dados.raio * atributos.area, (e) => {
        if (l.fura <= 0 || l.feridos.has(e.serie)) return;
        l.feridos.add(e.serie);
        l.fura--;
        cena.efeitos.anim('cruz_luz', 5, e.x, e.y - e.sobe, { escala: 0.9, duracao: 0.26, camada: nitida, eco: false });
        cena.danificar(e, n.dano * atributos.dano, 'martirio', l.x - l.vx, l.y - l.vy, 50);
      });
      if (l.fura <= 0) l.t = 0;
      if (l.t <= 0) l.sprite.setVisible(false);
    }
  }

  lancar(n) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    const alvos = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 10);
    const l = this.lancas.find((q) => q.t <= 0);
    if (!alvos.length || !l) return;
    this.pontos -= 1;
    this.ritmo = dados.ritmo;
    const alvo = alvos[Math.floor(Math.random() * alvos.length)];
    // Nascem num arco sobre a cabeça de Asahi.
    const s = Math.random() * Math.PI;
    const x = jogador.x + Math.cos(s) * 26;
    const y = jogador.y - 8 - Math.sin(s) * 22;
    const a = Math.atan2(alvo.y - y, alvo.x - x);
    l.feridos.clear();
    Object.assign(l, { x, y, vx: Math.cos(a) * dados.velocidade, vy: Math.sin(a) * dados.velocidade, t: dados.vida, fura: n.fura });
    l.sprite.setVisible(true).setRotation(a);
    tocar('martirio');
  }

  desenhar(tempo) {
    for (const l of this.lancas) if (l.t > 0) l.sprite.setPosition(Math.round(l.x), Math.round(l.y));
    // Cada lança guardada espera em volta da auréola.
    const x = Math.round(this.cena.jogador.x);
    const y = Math.round(this.cena.jogador.y) - 14;
    this.aureola.setVisible(this.brilho > 0).setFrame(Math.floor(tempo * 6) % 2).setPosition(x, y).setAlpha(Math.min(1, this.brilho * 4));
    this.pequenas.forEach((p, i) => {
      const a = (i / 12) * Math.PI * 2 + tempo * 1.2;
      p.setVisible(i < Math.floor(this.pontos)).setPosition(Math.round(x + Math.cos(a) * 46), Math.round(y + Math.sin(a) * 46)).setRotation(a);
    });
  }
}
