// A paleta do jogo mais as cores novas da Forja (letras armênias, porque as outras acabaram).
import { PALETA } from './src/arte/paleta.js';
export const NOVAS = {
  // lava: do miolo claro à crosta. O vermelho vivo é só dos heróis: aqui é laranja e vinho.
  ա: '#fff0a0', բ: '#ffb02e', գ: '#f0601c', դ: '#a8321a', ե: '#5a1c22',
  // rocha vulcânica: fria e arroxeada, para o fogo saltar
  զ: '#93859c', է: '#695f78', ը: '#474058', թ: '#2b2639',
  // couro de kobold
  ժ: '#e29a62', ի: '#b0623e', լ: '#743a30',
  // Rai: cabelo castanho e jaqueta mostarda
  խ: '#96694a', ծ: '#633f34', կ: '#3e2729', հ: '#ffd766', ձ: '#e0a52e', ղ: '#a06a20',
};
export const CORES = { ...PALETA, ...NOVAS };
