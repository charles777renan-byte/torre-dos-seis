import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { fundo } = CONTRASTE;
const TAU = Math.PI * 2;
const HORAS = 12;

/** Meio-Dia desperto: um relógio de sol enorme no chão. A cada batida uma hora inteira queima, a sombra do outro lado prende, e às doze acende tudo. */
export class RelogioDoSol extends forma(Poder, 'meioDia') {
  constructor(cena, dados) {
    super(cena, dados);
    this.mostrador = this.imagem('mostrador_sol', 0, 3.6);
    this.luz = this.risco(fundo);
    this.sol = this.imagem('sol_relogio', 0, 19.6);
    Object.assign(this, { x: null, y: 0, conta: 0, espera: 0.3, acesa: 0, cheio: 0, raio: 0 });
  }

  /** De 0 a 1, como no dia da fusão: a marca dela pergunta. O meio-dia é a última batida. */
  get hora() { return (this.conta / HORAS) * 0.5; }

  medidor() { return this.conta / HORAS; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.acesa -= dt;
    this.cheio -= dt;
    this.raio = f.raio * Math.min(1.35, atributos.area);
    if (this.x === null || Math.hypot(jogador.x - this.x, jogador.y - this.y) > f.solta) this.fincar();
    if ((this.espera -= dt) > 0) return;
    this.espera = f.ritmo * atributos.recarga;
    if (this.conta >= HORAS) { this.conta = 0; this.fincar(); }
    this.conta++;
    if (this.conta === HORAS) { this.badalar(n, atributos); return; }
    // Primeiro a hora de quem está mais cheio, e daí em volta: assim nenhuma batida cai no vazio.
    if (this.conta === 1) { const e = horda.maisDenso(this.x, this.y, this.raio, 50); this.vira = e ? Math.round((Math.atan2(e.y - this.y, e.x - this.x) / TAU) * HORAS) : 0; }
    this.a = ((this.vira + (this.conta - 1) * f.salta) / HORAS) * TAU;
    this.acesa = 0.3;
    let bateu = false;
    horda.noLeque(this.x, this.y, this.raio, this.a, f.abre, (e) => { bateu = true; this.ferir(e, n.dano * f.batida, atributos, this.x, this.y, 30); });
    horda.noLeque(this.x, this.y, this.raio, this.a + Math.PI, f.abre, (e) => horda.prender(e, f.prende));
    if (bateu) tocar('feixe');
  }

  fincar() {
    const { jogador } = this.cena;
    this.x = jogador.x;
    this.y = jogador.y;
  }

  badalar(n, atributos) {
    const { cena, forma: f } = this;
    this.cheio = 0.55;
    cena.efeitos.tremer(4, 260);
    cena.efeitos.luz.explode(30, this.x, this.y);
    tocar('meioDia');
    cena.horda.noCirculo(this.x, this.y, this.raio * f.alem, (e) => this.ferir(e, n.clarao * f.doze, atributos, this.x, this.y, 120));
  }

  fatia(g, a, abre, raio, cor, de = 0) {
    const n = 5;
    g.fillStyle(cor, 1);
    for (let i = 0; i < n; i++) {
      const [b, c] = [a - abre + (i / n) * abre * 2, a - abre + ((i + 1) / n) * abre * 2];
      const [x1, y1, x2, y2] = [this.x + Math.cos(b) * raio, this.y + Math.sin(b) * raio, this.x + Math.cos(c) * raio, this.y + Math.sin(c) * raio];
      const [x3, y3, x4, y4] = [this.x + Math.cos(b) * de, this.y + Math.sin(b) * de, this.x + Math.cos(c) * de, this.y + Math.sin(c) * de];
      g.fillTriangle(x1, y1, x2, y2, x3, y3);
      if (de) g.fillTriangle(x2, y2, x3, y3, x4, y4);
    }
  }

  desenhar(tempo) {
    if (this.x === null) return;
    const escala = this.raio / 160;
    this.mostrador.setVisible(true).setPosition(Math.round(this.x), Math.round(this.y)).setScale(escala);
    const g = this.luz.clear().setVisible(true);
    const { abre } = this.forma;
    if (this.cheio > 0) {
      const k = 1 - this.cheio / 0.55; // o anel de luz corre do meio para fora
      for (let h = 0; h < HORAS; h++) {
        const a = (h / HORAS) * TAU;
        const fora = this.raio * this.forma.alem * Math.min(1, 0.4 + k * 1.3);
        const dentro = this.raio * Math.max(0, k * 1.6 - 0.2);
        if (dentro >= fora) continue;
        this.fatia(g, a, 0.24, fora, 0xe8a02c, dentro);
        this.fatia(g, a, 0.17, fora - 5, 0xffe07a, dentro);
        this.fatia(g, a, 0.07, fora - 9, 0xffffff, dentro);
      }
    } else if (this.acesa > 0) {
      const f = Math.min(1, this.acesa / 0.18);
      this.fatia(g, this.a + Math.PI, abre * 0.9, this.raio * 0.94, 0x1c1638, 20);
      this.fatia(g, this.a, abre * f, this.raio, 0xe8a02c, 14);
      this.fatia(g, this.a, abre * 0.78 * f, this.raio - 5, 0xffe07a, 14);
      this.fatia(g, this.a, abre * 0.3 * f, this.raio - 10, 0xffffff, 14);
    }
    const a = this.a ?? 0;
    this.sol.setVisible(true).setFrame((Math.floor(tempo * 6) % 2) + (this.cheio > 0 ? 2 : 0)).setPosition(Math.round(this.x + Math.cos(a) * (this.raio + 8)), Math.round(this.y + Math.sin(a) * (this.raio + 8)));
  }
}
