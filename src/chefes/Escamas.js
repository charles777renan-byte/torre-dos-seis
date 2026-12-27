import { tocar } from '../sistemas/som.js';

const { atan2, min, round } = Math;
const CAINDO = 0.3; // segundos em que a escama aparece no ar antes de cravar
const DO_ALTO = 210;
const VOANDO = 0.2; // a volta até o Dragão
const SOME = 0.25;

/** As oito escamas da Chuva: caem, ficam cravadas e, da fase 2 em diante, voltam para o dono. Só desenho; quem fere são os perigos. */
export class Escamas {
  constructor(cena, quantas) {
    this.cena = cena;
    this.lista = Array.from({ length: quantas }, () => ({ fase: 0, t: 0, fica: 0, x: 0, y: 0, x2: 0, y2: 0, perigo: null, sprite: cena.add.image(0, 0, 'arte', 'escama_0').setVisible(false) }));
  }

  /** A escama i cai no fim do aviso deste perigo e fica cravada por "fica" segundos. */
  soltar(i, perigo, fica) {
    const q = this.lista[i];
    q.fase = 1;
    q.t = 0;
    q.fica = fica;
    q.x = perigo.x;
    q.y = perigo.y;
    q.perigo = perigo;
  }

  cravar(i) {
    const q = this.lista[i];
    q.fase = 2;
    q.t = 0;
    this.cena.efeitos.fagulhas('gelo', 4, q.x, q.y, 80);
    tocar('escamaCrava', q);
  }

  /** Treme durante o aviso da volta. */
  chamar(i) {
    const q = this.lista[i];
    q.fase = 3;
    q.t = 0;
  }

  voltar(i, x2, y2) {
    const q = this.lista[i];
    q.fase = 4;
    q.t = 0;
    q.x2 = x2;
    q.y2 = y2;
    tocar('escamaVolta', q);
  }

  /** Esta escama ainda está cravada? */
  cravada(i) { return this.lista[i].fase === 2; }

  avancar(dt) {
    for (const q of this.lista) {
      if (q.fase < 2) continue;
      q.t += dt;
      if (q.fase === 2 && q.t >= q.fica + SOME || q.fase === 4 && q.t >= VOANDO) this.recolher(q);
    }
  }

  recolher(q) {
    q.fase = 0;
    q.perigo = null;
    q.sprite.setVisible(false);
  }

  /** O Dragão caiu ou perdeu o golpe: o que estava no chão se parte. */
  quebrar() {
    for (const q of this.lista) {
      if (q.fase > 1) this.cena.efeitos.fagulhas('gelo', 3, q.x, q.y, 70);
      if (q.fase) this.recolher(q);
    }
  }

  desenhar(base) {
    for (const q of this.lista) {
      const { sprite: s } = q;
      if (!q.fase) continue;
      let { x, y } = q;
      let alfa = 1;
      let giro = 0;
      let camada = 10 + (y - base) / 2000;
      let quadro = 'escama_0';
      if (q.fase === 1) {
        const falta = q.perigo.aviso - q.perigo.t;
        if (falta > CAINDO) continue;
        const f = Math.max(0, falta / CAINDO);
        y -= DO_ALTO * f;
        alfa = min(1, (1 - f) * 4);
        camada = 18.5;
      } else if (q.fase === 2) alfa = min(1, (q.fica + SOME - q.t) / SOME);
      else if (q.fase === 3) {
        quadro = 'escama_1';
        x += Math.floor(q.t * 30) % 2 ? 1 : -1;
      } else {
        const f = q.t / VOANDO;
        x += (q.x2 - q.x) * f;
        y += (q.y2 - q.y) * f;
        giro = atan2(q.y2 - q.y, q.x2 - q.x) - Math.PI / 2; // a ponta vai na frente
        camada = 18.5;
      }
      // Cravada, o que toca o chão é a ponta de baixo; voando, ela gira pelo meio.
      const alto = giro ? 0 : 9;
      s.setFrame(quadro).setPosition(round(x), round(y - alto)).setRotation(giro).setAlpha(alfa).setDepth(camada).setVisible(true);
    }
  }

  destruir() {
    for (const q of this.lista) q.sprite.destroy();
    this.lista.length = 0;
  }
}
