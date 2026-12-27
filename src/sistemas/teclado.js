// Teclado próprio: guarda o que está pressionado mesmo quando uma cena pausa,
// então soltar uma tecla durante as cartas nunca deixa Asahi andando sozinha.
const seguradas = new Set();
const NAVEGACAO = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab']);

window.addEventListener('keydown', (e) => {
  if (NAVEGACAO.has(e.code)) e.preventDefault();
  seguradas.add(e.code);
});
window.addEventListener('keyup', (e) => seguradas.delete(e.code));
window.addEventListener('blur', () => seguradas.clear());

const alguma = (...teclas) => teclas.some((t) => seguradas.has(t));

/** Direção do movimento, já normalizada. */
export function direcao(saida) {
  let x = (alguma('KeyD', 'ArrowRight') ? 1 : 0) - (alguma('KeyA', 'ArrowLeft') ? 1 : 0);
  let y = (alguma('KeyS', 'ArrowDown') ? 1 : 0) - (alguma('KeyW', 'ArrowUp') ? 1 : 0);
  if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
  saida.x = x;
  saida.y = y;
  return saida;
}

/** Liga funções a teclas enquanto a cena existir. Ignora repetição automática. */
export function aoTeclar(cena, mapa) {
  const ouvir = (e) => {
    if (e.repeat || !cena.scene.isActive()) return;
    mapa[e.code]?.();
  };
  window.addEventListener('keydown', ouvir);
  cena.events.once(Phaser.Scenes.Events.SHUTDOWN, () => window.removeEventListener('keydown', ouvir));
}
