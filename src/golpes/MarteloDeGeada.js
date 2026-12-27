import { Golpe } from './Golpe.js';
import { tocar } from '../sistemas/som.js';

/** Lento ou preso, por qualquer motivo: é em quem está assim que o martelo dói mais. */
export function estaLento(e, { especial, poderes, jogador }) {
  if (e.tonto > 0 || e.preso > 0 || e.lento > 0 || especial?.ritmoDe(e) < 1) return true;
  return poderes?.distancia?.ritmoEm(Math.hypot(e.x - jogador.x, e.y - jogador.y)) < 1;
}

const POSE = 0.4; // segundos da martelada
const DE_LADO = 0.6; // quanto o golpe cai de lado, no mínimo

/** Setsu: uma martelada pesada à frente. Do quarto grau em diante, pontas de gelo brotam depois dela. */
export class MarteloDeGeada extends Golpe {
  constructor(cena, dados) {
    super(cena, dados);
    this.caindo = 0; // segundos até o martelo chegar ao chão
    this.noLento = false; // o acerto de agora pegou alguém lento
    this.brotos = []; // pontas que ainda vão brotar: { x, y, t, dano }
  }

  get pecas() { return this.cena.dons?.doHeroi; }

  alcance(atributos) { return this.n.raio * atributos.area + this.dados.adiante; }

  /** O Cajado Quebra-Gelo põe uma martelada a mais. */
  get quantas() { return this.n.marteladas + this.cena.estado.equipamento.batidas; }

  avancar(dt, atributos) {
    // Dentro do Bloco Eterno não há braço para bater.
    if (!this.cena.especial?.dentro) super.avancar(dt, atributos);
    if (this.caindo > 0 && (this.caindo -= dt) <= 0) this.cair(this.n, atributos);
    this.brotar(dt, atributos);
  }

  bater(_batida, _n, atributos, jogador) {
    const { dados } = this;
    const alvo = this.alvo(this.alcance(atributos) + 40);
    if (alvo) this.angulo = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    // Ela se vira para quem vai levar, mesmo fugindo para o outro lado.
    const lado = Math.cos(this.angulo ?? 0);
    jogador.mirar(Math.abs(lado) > 0.05 ? Math.sign(lado) : jogador.olhar, POSE);
    this.caindo = dados.demora;
    jogador.posar('baque', POSE, true);
  }

  cair(n, atributos) {
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    const angulo = this.angulo ?? 0;
    // O gelo nasce onde o martelo cai: com o alvo bem acima ou abaixo, ainda à frente dela.
    const lado = Math.max(DE_LADO, Math.abs(Math.cos(angulo))) * jogador.olhar;
    const x = jogador.x + lado * dados.adiante;
    const y = jogador.y + Math.sin(angulo) * dados.adiante * 0.8;
    const raio = n.raio * atributos.area;
    this.riscar('arco_martelo', jogador.x, jogador.y, { escala: this.alcance(atributos) / 72, angulo, espelhar: Math.cos(angulo) < 0 });
    efeitos.anim('martelada_gelo', 6, x, y + 4, { escala: raio / 44, duracao: 0.36, camada: 9 });
    efeitos.fagulhas('gelo', 6 + this.grau * 2, x, y, 100);
    efeitos.coice(angulo, 3);
    efeitos.tremer(this.grau >= 5 ? 3 : 2, 120);
    if (this.grau >= 5) efeitos.peso(40);
    const dano = this.forca(n.dano);
    let lentos = 0;
    cena.horda.noCirculo(x, y, raio, (e) => {
      const lento = estaLento(e, cena);
      if (lento) lentos++;
      this.noLento = lento; // o número sai de outra cor
      cena.danificar(e, dano * (lento ? 1 + dados.noLento : 1), dados.id, jogador.x, jogador.y, dados.empurrao);
    });
    this.noLento = false;
    tocar('marteloGelo', { x, y });
    if (lentos) tocar('pontaQuebra', { x, y });
    const { passo, parte } = dados.ponta;
    for (let i = 1; i <= n.pontas; i++) {
      const longe = raio * 0.8 + i * passo * atributos.area;
      this.brotos.push({ x: x + Math.cos(angulo) * longe, y: y + Math.sin(angulo) * longe, t: i * 0.06, dano: dano * parte });
    }
    this.pecas?.martelou?.({ x, y, raio, angulo, lentos });
  }

  brotar(dt, atributos) {
    if (!this.brotos.length) return;
    const { cena, dados } = this;
    const raio = dados.ponta.raio * atributos.area;
    for (const b of this.brotos) {
      if ((b.t -= dt) > 0) continue;
      cena.efeitos.anim('ponta_gelo', 7, b.x, b.y - 12, { duracao: 0.42, camada: 12.4 });
      cena.horda.noCirculo(b.x, b.y, raio, (e) => {
        this.noLento = estaLento(e, cena);
        cena.danificar(e, b.dano * (this.noLento ? 1 + dados.noLento : 1), dados.id, b.x, b.y, 40);
      });
      this.noLento = false;
    }
    this.brotos = this.brotos.filter((b) => b.t > 0);
  }
}
