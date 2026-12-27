import { tocar } from '../sistemas/som.js';

const MAXIMO = 250;

/** Cristais de mana no chão. */
export class Energia {
  constructor(cena) {
    this.cena = cena;
    this.ativos = [];
    this.livres = Array.from({ length: MAXIMO }, () => ({
      sprite: cena.add.image(0, 0, 'arte', 'cristal_0').setDepth(2).setVisible(false), x: 0, y: 0, valor: 0, vel: 0, fase: 0,
    }));
  }

  soltar(x, y, valor) {
    if (!this.livres.length) this.juntarDistantes();
    const c = this.livres.pop();
    Object.assign(c, { x, y, valor, vel: 0, fase: Math.random() * 6 });
    c.sprite.setVisible(true);
    this.pintar(c);
    this.ativos.push(c);
  }

  pintar(c) {
    c.sprite.setFrame(c.valor >= 20 ? 'cristal_2' : c.valor >= 3 ? 'cristal_1' : 'cristal_0');
  }

  /** Une os dois cristais mais distantes para abrir uma vaga, sem perder valor. */
  juntarDistantes() {
    const { x, y } = this.cena.jogador;
    let a = -1; let b = -1; let da = -1; let db = -1;
    this.ativos.forEach((c, i) => {
      const d = (c.x - x) ** 2 + (c.y - y) ** 2;
      if (d > da) { b = a; db = da; a = i; da = d; } else if (d > db) { b = i; db = d; }
    });
    this.ativos[b].valor += this.ativos[a].valor;
    this.pintar(this.ativos[b]);
    this.retirar(a);
  }

  /** Todos os cristais voam até Asahi, de qualquer distância. */
  atrairTudo() { for (const c of this.ativos) c.vel ||= 200; }

  retirar(i) {
    const c = this.ativos[i];
    c.sprite.setVisible(false);
    this.ativos[i] = this.ativos[this.ativos.length - 1];
    this.ativos.pop();
    this.livres.push(c);
  }

  avancar(dt, coleta) {
    const { x, y } = this.cena.jogador;
    let ganho = 0;
    this.colhidos = 0;
    for (let i = this.ativos.length - 1; i >= 0; i--) {
      const c = this.ativos[i];
      const dx = x - c.x;
      const dy = y - c.y;
      const d = Math.hypot(dx, dy);
      if (!c.vel && d < coleta) c.vel = 60;
      if (!c.vel) continue;
      c.vel = Math.min(420, c.vel + 520 * dt);
      const passo = c.vel * dt;
      if (d <= passo + 8) { ganho += c.valor; this.colhidos++; this.retirar(i); continue; }
      c.x += (dx / d) * passo;
      c.y += (dy / d) * passo;
    }
    if (ganho) tocar('energia');
    return ganho;
  }

  desenhar(tempo) {
    for (const c of this.ativos) c.sprite.setPosition(Math.round(c.x), Math.round(c.y + Math.sin(tempo * 4 + c.fase)));
  }
}
