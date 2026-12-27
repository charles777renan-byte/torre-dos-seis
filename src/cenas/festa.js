import { opcoes } from '../sistemas/opcoes.js';
import { TELA } from '../sistemas/tela.js';

const RAIOS = 18;
const ALCANCE = 560;

/**
 * Raios que giram a partir de (x, y) e cristais de mana caindo. Com a festa desligada nas opções,
 * os raios ficam parados e mais fracos, sem cristais. Devolve { pintar(cores) }.
 */
export function festa(cena, x, y, cores, { forca = 0.62, cristais = 46 } = {}) {
  const viva = opcoes.festa;
  const { width, height } = TELA;
  const g = cena.add.graphics({ x, y }).setAlpha(viva ? forca : forca * 0.45);
  const pintar = (novas) => {
    g.clear();
    for (let i = 0; i < RAIOS; i++) {
      const a = (i / RAIOS) * Math.PI * 2;
      g.fillStyle(novas[i % novas.length]).fillTriangle(0, 0, Math.cos(a) * ALCANCE, Math.sin(a) * ALCANCE, Math.cos(a + 0.17) * ALCANCE, Math.sin(a + 0.17) * ALCANCE);
    }
  };
  pintar(cores);
  if (!viva) return { pintar };
  const chuva = Array.from({ length: cristais }, (_, i) => ({
    sprite: cena.add.image(0, -40, 'arte', `cristal_${i % 3}`).setScale(i % 4 ? 1 : 2),
    x: Math.random() * width, y: Math.random() * (height + 40), v: 50 + Math.random() * 70, i,
  }));
  const avancar = (_, delta) => {
    const dt = Math.min(delta, 50) / 1000;
    t += dt;
    g.rotation = t * 0.12;
    for (const c of chuva) {
      c.y = (c.y + c.v * dt) % (height + 40);
      c.sprite.setPosition(Math.round(c.x + Math.sin(t * 2 + c.i) * 4), Math.round(c.y - 20)).setFlipX(Math.sin(t * 5 + c.i) > 0);
    }
  };
  let t = 0;
  avancar(0, 0);
  cena.events.on('update', avancar);
  cena.events.once(Phaser.Scenes.Events.SHUTDOWN, () => cena.events.off('update', avancar));
  return { pintar };
}
