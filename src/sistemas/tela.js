import { opcoes } from './opcoes.js';

/** O jogo é desenhado nesta medida. Toda posição nas telas e na luta usa estes números, seja qual for a nitidez. */
export const TELA = { width: 640, height: 360 };
/** Quanto o chão e os véus passam da tela, para o tremor da câmera não mostrar o vazio. */
export const BEIRA = 8;

/** Tamanhos da interface da luta. Com 3 pontos por ponto do jogo, eles viram 2, 3 e 4 pontos exatos: nada fica torto. */
export const TAMANHOS = [{ nome: 'Pequena', escala: 2 / 3 }, { nome: 'Normal', escala: 1 }, { nome: 'Grande', escala: 4 / 3 }];
const NORMAL = 1;
const NITIDEZ = 3;

/** Pontos da tela para cada ponto do jogo. No tamanho Normal fica 1, e o navegador amplia, como sempre foi. */
export const nitidez = () => (opcoes.tamanho === NORMAL ? 1 : NITIDEZ);
export const escalaDaInterface = () => TAMANHOS[opcoes.tamanho].escala;
/** Força de um tremor, em parte da largura do jogo. O Phaser a multiplica pela lente da câmera duas vezes além do tamanho: aqui ela volta ao normal. */
export const tremorDe = (parte) => parte / nitidez() ** 2;

function ajustarCamera(cena) {
  const camera = cena.cameras?.main;
  if (!camera) return;
  const k = nitidez();
  camera.setSize(TELA.width * k, TELA.height * k).setOrigin(0, 0).setZoom(cena.scene.key === 'Interface' ? k * escalaDaInterface() : k);
}

/** Menor que o desenho, a tela é suavizada ao encolher; do tamanho dele para cima, fica em pontos inteiros. */
function ajustarTraco(jogo) {
  const { canvas, scale } = jogo;
  const encolhe = nitidez() > 1 && scale.displaySize.width * (window.devicePixelRatio || 1) < scale.gameSize.width - 1;
  canvas.style.imageRendering = encolhe ? 'auto' : 'pixelated';
}

/** Vale na hora, com a luta aberta por trás das Opções. */
export function aplicarTamanho(jogo) {
  const k = nitidez();
  if (jogo.scale.gameSize.width !== TELA.width * k) jogo.scale.setGameSize(TELA.width * k, TELA.height * k);
  for (const cena of jogo.scene.scenes) ajustarCamera(cena);
  const painel = jogo.scene.getScene('Interface');
  if (painel?.scene.isActive()) painel.scene.restart();
  ajustarTraco(jogo);
}

/** Cada cena nasce com uma câmera nova: ela recebe a lente certa antes de desenhar. */
export function ligarTela(jogo) {
  jogo.events.once('ready', () => {
    for (const cena of jogo.scene.scenes) cena.sys.events.on('start', () => ajustarCamera(cena));
    jogo.scale.on('resize', () => ajustarTraco(jogo));
    // Levar a janela para um monitor de outra escala não avisa ninguém: por isso a conta a cada quadro.
    let escala = window.devicePixelRatio;
    jogo.events.on('step', () => { if (window.devicePixelRatio !== escala) { escala = window.devicePixelRatio; ajustarTraco(jogo); } });
    aplicarTamanho(jogo);
  });
}

/**
 * Onde fica cada parte numa tela de l por a. Quanto maior a interface, menos cabe nela: 640 por 360 no tamanho Normal,
 * 480 por 270 no Grande. Cada parte fica presa ao seu canto, e o meio, onde você luta, continua livre.
 */
export function lugaresDaInterface(l, a) {
  const meio = l / 2;
  return {
    l, a, meio, direita: l - 10, radarX: l - 43, base: a - 22,
    faixa: Math.min(a / 2 + 59, a - 110),
    barraDoChefe: Math.min(162, meio - 136, l - 80 - meio), // metade da largura, entre a coluna e o radar
    // Lugares ocupados, para as setas da borda não caírem em cima.
    zonas: [[0, 0, 142, 178], [Math.min(140, meio - 180), 0, Math.max(l - 140, meio + 180), 68], [l - 92, 0, l, 104], [meio - 80, a - 72, meio + 80, a]],
  };
}
