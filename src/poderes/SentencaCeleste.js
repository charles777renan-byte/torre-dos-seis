import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

/** Raio + Luz: pilares caem nos inimigos com mais vida. Parada, caem o dobro. */
export class SentencaCeleste extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.carga = 0.6;
    this.fila = [];
  }

  medidor() { return Math.min(1, this.carga); }

  avancar(dt, n, atributos) {
    const { dados } = this;
    const { jogador } = this.cena;
    this.carga += dt / (dados.recarga * atributos.recarga);
    if (this.carga >= 1 && !this.fila.length) this.julgar(n, n.pilares * (jogador.parada ? 2 : 1));
    for (let i = this.fila.length - 1; i >= 0; i--) {
      const p = this.fila[i];
      p.t -= dt;
      if (!p.marcado && p.t <= dados.marca) {
        p.marcado = true;
        this.cena.efeitos.anim('mira', 4, p.x, p.y, { escala: n.raio / 30, duracao: dados.marca, camada: 9 });
      }
      if (p.t > 0) { if (p.e.vivo) { p.x = p.e.x; p.y = p.e.y; } continue; }
      this.fila.splice(i, 1);
      this.cair(p, n, atributos);
    }
  }

  aoAbater(e, fonte) { if (e.elite && fonte === 'sentenca') this.provar(1); }

  /** Os mais fortes à vista primeiro. Chefes e elites recebem os pilares que sobrarem. */
  julgar(n, quantos) {
    const { dados } = this;
    const { jogador, horda } = this.cena;
    const { x, y } = jogador;
    const vistos = horda.vivos.filter((e) => e.vivo && !e.intocavel && Math.abs(e.x - x) < 290 && Math.abs(e.y - y) < 165).sort((a, b) => b.vida - a.vida);
    if (!vistos.length) return;
    this.carga = 0;
    const alvos = [];
    for (const e of vistos) {
      if (alvos.length >= quantos) break;
      if (alvos.every((a) => Math.hypot(a.e.x - e.x, a.e.y - e.y) >= dados.espaco)) alvos.push({ e, forca: 1 });
    }
    const fortes = vistos.filter((e) => e.tipo.chefe || e.elite);
    for (let i = 0; alvos.length < quantos && fortes.length; i++) alvos.push({ e: fortes[i % fortes.length], forca: dados.repetido });
    this.fila = alvos.map((a, i) => ({ ...a, x: a.e.x, y: a.e.y, t: dados.marca + i * dados.intervalo, marcado: false }));
    jogador.posar('magia_0', 0.3);
  }

  cair(p, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    const raio = n.raio * atributos.area;
    efeitos.anim('coluna', 6, p.x, p.y - 92, { duracao: 0.3, camada: 15, alfa: 0.9 });
    efeitos.raio(p.x + 14, p.y - 200, p.x, p.y, 0xfff080, 0.14);
    efeitos.luz.explode(4, p.x, p.y);
    efeitos.tremer(1.5, 80);
    horda.noCirculo(p.x, p.y, raio, (e) => {
      horda.prender(e, dados.trava);
      cena.danificar(e, n.dano * p.forca * atributos.dano, 'sentenca', p.x, p.y, 40);
    });
    tocar('sentenca', { x: p.x, y: p.y });
  }
}
