import { CONQUISTAS, MEDALHAS, medalhaDe } from '../dados/conquistas.js';
import { HEROIS } from '../dados/herois.js';
import { avisosNaFila, juntarAvisos, largarAvisos, proximoAviso } from '../sistemas/conquistas.js';
import { medalha } from '../arte/medalhas.js';
import { tocar } from '../sistemas/som.js';
import { texto, milhar } from './ui.js';
import { PEDRA, ret } from './pecas.js';
import { TELA, escalaDaInterface } from '../sistemas/tela.js';

const [L, A] = [214, 40];
const FICA = 3; // segundos na tela
const JUNTAS = 3; // mais que isto de uma vez vira um aviso só
const Y = 98; // logo abaixo do radar
const Y_NA_VITORIA = 197; // entre os andares vencidos e os botões

/** O aviso de conquista: entra pela direita, por cima de qualquer tela, sem pedir nada. Existe só enquanto há o que dizer. */
export class Medalha extends Phaser.Scene {
  constructor() { super('Medalha'); }

  create() {
    this.caixa = this.add.container(0, 0);
    this.t = null; // ainda não mostrou nada
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, largarAvisos);
  }

  proximo() {
    this.caixa.removeAll(true);
    this.t = 0;
    const muitas = avisosNaFila() > JUNTAS;
    const quantas = muitas ? juntarAvisos() : 0;
    const c = muitas ? null : CONQUISTAS[proximoAviso()];
    if (!c && !muitas) { this.scene.stop(); return; }
    const qual = c ? medalhaDe(c) : 'ouro';
    const { nome, cor } = MEDALHAS[qual];
    const g = this.add.graphics();
    ret(g, 2, 3, L, A, 0x05050c, 0.45);
    ret(g, 0, 0, L, A, PEDRA.funda);
    ret(g, 1, 1, L, A - 2, cor);
    ret(g, 2, 2, L, A - 4, PEDRA.ardosia);
    ret(g, 2, 2, 42, A - 4, PEDRA.faixa);
    const premio = !c ? 'Os prêmios esperam em Conquistas' : c.premio.skin ? `skin de ${HEROIS[c.premio.skin].nome}` : `${milhar(c.premio)} moedas`;
    this.caixa.add([g, ...medalha(this, 23, -4, qual, c ? c.icone : 'icone_moeda'),
      texto(this, 50, 5, c ? c.nome : `${quantas} conquistas novas`, { cor }), texto(this, 50, 20, c ? `Conquista de ${nome}: ${premio}` : premio, { cor: PEDRA.texto })]);
    this.caixa.x = TELA.width;
    tocar('conquista');
  }

  update(_, delta) {
    // Quem acaba de ser solto, ou achado, fala sozinho: o aviso espera.
    const espera = ['Resgate', 'Acolhida', 'AcolhidaDeRai'].some((c) => this.scene.isActive(c));
    this.caixa.setVisible(!espera);
    if (espera) return;
    if (this.t === null) { this.proximo(); return; }
    // Uma tela aberta depois do aviso não o cobre.
    const { scenes } = this.scene.manager;
    if (scenes[scenes.length - 1] !== this) this.scene.bringToTop();
    this.caixa.y = this.scene.isActive('Vitoria') ? Y_NA_VITORIA
      : this.scene.isActive('Interface') && this.scene.isVisible('Interface') ? Math.max(Y, Math.round(Y * escalaDaInterface())) : Y;
    this.t += Math.min(delta, 50) / 1000;
    const { t } = this;
    if (t > FICA + 0.55) { this.proximo(); return; }
    // Chega freando e sai acelerando.
    const p = t < 0.3 ? 1 - (1 - t / 0.3) ** 3 : t > FICA + 0.25 ? 1 - ((t - FICA - 0.25) / 0.3) ** 2 : 1;
    this.caixa.x = Math.round(TELA.width - (L - 2) * Math.max(0, p));
  }
}
