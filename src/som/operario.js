// Tarefa separada que fabrica os sons enquanto o jogo abre.
import { SONS } from '../dados/sons.js';
import { listaDeTrabalho } from './lista.js';
import { fabricar } from './oficina.js';

for (const [nome, k] of listaDeTrabalho()) {
  const canais = fabricar(SONS[nome], k + 1);
  self.postMessage({ nome, canais }, canais.map((c) => c.buffer));
}
self.close();
