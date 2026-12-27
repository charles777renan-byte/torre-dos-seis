import { EFEITOS } from '../dados/equipamentos.js';

/**
 * Base das peças que são só de um herói: cajado no golpe, manto na transformação, luvas na esquiva.
 * "manto" é o modelo que abre a transformação: ela dura o Despertar inteiro ou alguns segundos depois de um elite.
 */
export class PecasDoHeroi {
  constructor(cena, dons, manto) {
    this.cena = cena;
    this.dons = dons;
    this.manto = manto;
    this.veste = Object.fromEntries(cena.pecas.map((q) => [q.modelo, true]));
    this.doElite = { t: 0, espera: 0 }; // segundos que ainda dura e que falta para valer de novo
  }

  get efeitos() { return this.dons.efeitos; }

  imagem(textura, camada) { return this.cena.add.image(0, 0, textura, 0).setDepth(camada).setVisible(false); }

  // ---------- A transformação do manto ----------

  get transformada() { return Boolean(this.efeitos[this.manto]) && (this.doElite.t > 0 || this.cena.estado.despertar.ativo > 0); }

  /** Pronta para o próximo elite. */
  get mantoPronto() { return this.doElite.espera <= 0; }

  aoDespertar() { if (this.efeitos[this.manto]) this.transformar(); }

  aoAbater(e) {
    // Já aberta, ela não gasta a espera.
    if (!e?.elite || !this.efeitos[this.manto] || this.transformada || !this.mantoPronto) return;
    const { dura, espera } = EFEITOS[this.manto];
    Object.assign(this.doElite, { t: dura, espera });
    this.transformar();
  }

  /** Conta os tempos do manto. Chamar depois de usar "transformada" no quadro. */
  contarManto(dt) {
    this.doElite.t = Math.max(0, this.doElite.t - dt);
    this.doElite.espera = Math.max(0, this.doElite.espera - dt);
  }

  // ---------- O que cada herói pode responder ----------

  /** Muda o alcance e a abertura do golpe: { alcance, abertura } ou null. */
  get golpeMaior() { return null; }

  /** Textura do golpe. */
  get arco() { return null; }

  /** Que peça merece este dano do golpe, para a tela de fim. */
  pecaNoGolpe(_fonte, _empurrao) { return null; }

  /** O inimigo anotado mais perto, para Oito Ventos. */
  daRota(_alcance) { return null; }
  tirarDaRota(_e) {}

  /** O martelo de Setsu bateu: { x, y, raio, angulo, lentos }. */
  martelou(_batida) {}

  transformar() {}
  aoTrocarDeAndar() {}
  aoAdormecer() {}
  aoFerir(_fonte, _empurrao) {}
  aoEsquivar(_x, _y) {}
  noInstante(_atuais) {}
  avancar(_dt) {}
  desenhar(_tempo) {}
}
