import { DICAS, DURACAO_DA_DICA, LIDA, URGENTES } from '../dados/dicas.js';
import { carregar, registrarDica } from './salvamento.js';

/** Fila de dicas da primeira partida: uma por vez, cada uma só uma vez na vida. */
export class Dicas {
  constructor(guarda = globalThis.localStorage) {
    this.guarda = guarda;
    this.vistas = { ...carregar(guarda).dicas };
    this.fila = [];
    this.atual = null;
    this.falta = 0;
  }

  mostrar(id) {
    if (this.vistas[id]) return;
    this.vistas[id] = 1;
    if (!URGENTES.includes(id)) { this.fila.push(id); return; }
    if (this.atual && this.falta > DURACAO_DA_DICA - LIDA) this.fila.unshift(this.atual);
    this.fila.unshift(id);
    this.atual = null;
    this.falta = 0;
  }

  /** A próxima da fila fala do que está acontecendo agora. */
  get temPressa() { return !this.atual && URGENTES.includes(this.fila[0]); }

  /** Para telas paradas: devolve o texto só na primeira vez. */
  umaVez(id) {
    if (this.vistas[id]) return '';
    this.vistas[id] = 1;
    registrarDica(id, this.guarda);
    return DICAS[id];
  }

  get texto() { return this.atual ? DICAS[this.atual] : ''; }

  avancar(dt) {
    if (this.atual && (this.falta -= dt) > 0) return;
    this.atual = this.fila.shift() ?? null;
    if (!this.atual) return;
    this.falta = DURACAO_DA_DICA;
    registrarDica(this.atual, this.guarda);
  }
}
