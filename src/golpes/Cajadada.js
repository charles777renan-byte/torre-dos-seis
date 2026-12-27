import { Golpe } from './Golpe.js';
import { tocar } from '../sistemas/som.js';

/** Asahi: duas cajadadas em leque e uma batida no chão, que racha e deixa brasas. */
export class Cajadada extends Golpe {
  get pecas() { return this.cena.dons?.doHeroi; }

  /** A Lâmina do Amanhecer, aberta, faz as cajadadas irem mais longe. */
  alcance(atributos) { return this.n.alcance * atributos.area * (this.pecas?.golpeMaior?.alcance ?? 1); }

  /** Duas cajadadas e a batida no chão; o Cajado do Amanhecer põe mais uma antes da batida. */
  get quantas() { return 3 + this.cena.estado.equipamento.batidas; }

  avancar(dt, atributos) {
    super.avancar(dt, atributos);
    // A batida cai um instante depois de o cajado subir.
    if (this.caindo > 0 && (this.caindo -= dt) <= 0) this.rachar(this.n, atributos);
  }

  bater(batida, n, atributos, jogador) {
    const { cena, dados } = this;
    const alcance = this.alcance(atributos);
    const alvo = this.alvo(alcance + 40);
    if (alvo) this.angulo = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    const angulo = this.angulo ?? 0;
    if (batida === this.quantas - 1) {
      this.caindo = dados.demora;
      jogador.posar('baque', 0.42);
      return;
    }
    const { x, y } = jogador;
    const volta = batida % 2;
    jogador.posar(volta ? 'corte_1' : 'corte_0', 0.2);
    cena.efeitos.anim(this.pecas?.arco ?? 'arco_cajado', 6, x, y, { escala: alcance / 60, angulo, espelhar: volta === 1, seguir: jogador, duracao: 0.22 });
    cena.horda.noLeque(x, y, alcance, angulo, this.pecas?.golpeMaior?.abertura ?? dados.abertura, (e) => cena.danificar(e, this.forca(n.dano[volta]), dados.id, x, y, dados.empurrao));
    tocar('cajadada', jogador);
  }

  rachar(n, atributos) {
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    const angulo = this.angulo ?? 0;
    const x = jogador.x + Math.cos(angulo) * dados.adiante;
    const y = jogador.y + Math.sin(angulo) * dados.adiante * 0.8;
    const raio = n.raio * atributos.area;
    efeitos.anim('racha_chao', 7, x, y + 4, { escala: raio / 44, duracao: 0.5, camada: 4 });
    efeitos.anim('batida', 5, x, y + 4, { escala: raio / 30, duracao: 0.24, camada: 9 });
    efeitos.fogo.explode(8, x, y);
    efeitos.fagulhas('terra', 6 + this.grau * 2, x, y, 90);
    efeitos.coice(angulo, 2.5);
    if (this.grau >= 5) efeitos.peso(40);
    efeitos.tremer(this.grau >= 5 ? 3 : 1.5, 110);
    const dano = this.forca(n.dano[2]);
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, dados.id, x, y, dados.empurraoForte));
    cena.brasas.acender(x, y, raio * 0.75, n.brasa, dano * dados.parteDaBrasa, dados.id);
    tocar('cajadadaChao', { x, y });
  }
}
