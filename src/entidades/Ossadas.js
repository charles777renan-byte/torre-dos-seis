import { INIMIGOS, serie } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 90;
const ERGUER = 0.5; // segundos em que o monte se levanta, no fim da espera
const TREMER = 0.4; // e, antes disso, treme para avisar
const MANSO = 0.4; // quem acabou de se levantar ainda não fere
const ASSENTA = 0.25; // o monte aparece quando a queda termina
const QUADROS = serie('esqueleto_pilha_', 4); // caído e três quadros se levantando

/** Montes de ossos: esqueletos que caíram uma vez e vão voltar. Ficam fora da horda, então nada os fere nem mira. */
export class Ossadas {
  constructor(cena) {
    this.cena = cena;
    this.lista = [];
    this.sprites = Array.from({ length: MAXIMO }, () => cena.add.image(0, 0, 'arte', QUADROS[0]).setDepth(9.6).setVisible(false));
    this.usados = 0;
  }

  /** Devolve true se este inimigo virou um monte e ainda vai voltar. */
  guardar(e) {
    const r = e.tipo.remonta;
    if (!r || e.remontado || e.engolido || e.elite || this.lista.length >= MAXIMO) return false;
    // Guarda a vida e o dano como múltiplos do tipo, para voltar como nasceu.
    this.lista.push({ x: e.x, y: e.y, t: 0, id: Object.keys(INIMIGOS).find((id) => INIMIGOS[id] === e.tipo), espelhar: e.sprite.flipX, tempo: r.tempo, sobe: e.tipo.sobe ?? 0, vida: (e.vidaMax / e.tipo.vida) * r.vida, dano: e.dano / e.tipo.dano });
    tocar('ossosCaem', e);
    return true;
  }

  avancar(dt) {
    const { horda } = this.cena;
    // Cada monte que começa a se erguer já conta com uma vaga; os outros continuam no chão.
    let vagas = horda.vagas - this.lista.filter((o) => o.t > o.tempo - ERGUER - TREMER).length;
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const o = this.lista[i];
      const antes = o.t;
      const inicio = o.tempo - ERGUER - TREMER;
      o.t += dt;
      // Quem já começou vai até o fim, para não subir e descer.
      if (antes <= inicio && o.t > inicio) { if (vagas > 0) vagas--; else o.t = inicio; }
      if (antes < o.tempo - ERGUER && o.t >= o.tempo - ERGUER) tocar('ossosVoltam', o);
      if (o.t < o.tempo) continue;
      const e = horda.criar(o.id, o.x, o.y, o.vida, o.dano);
      if (!e) continue;
      e.remontado = true;
      e.manso = MANSO;
      this.lista.splice(i, 1);
    }
  }

  /** O Lich levanta todos de uma vez, mas eles ainda tremem antes. */
  erguer() { for (const o of this.lista) o.t = Math.max(o.t, o.tempo - ERGUER - TREMER - 0.1); }

  limpar() { this.lista.length = 0; }

  desenhar() {
    let n = 0;
    for (const o of this.lista) {
      if (o.t < ASSENTA) continue;
      const falta = o.tempo - o.t;
      const q = falta > ERGUER ? 0 : Math.max(0, Math.min(3, 1 + Math.floor((1 - falta / ERGUER) * 3)));
      const treme = falta > ERGUER && falta < ERGUER + TREMER + 0.05 && Math.floor(o.t * 24) % 2 ? 1 : 0;
      this.sprites[n++].setFrame(QUADROS[q]).setPosition(Math.round(o.x) + treme, Math.round(o.y - 3 - o.sobe)).setFlipX(o.espelhar).setVisible(true);
    }
    for (let i = n; i < this.usados; i++) this.sprites[i].setVisible(false);
    this.usados = n;
  }
}
