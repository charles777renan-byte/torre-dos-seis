import { Evento } from './Evento.js';
import { tocar } from '../sistemas/som.js';

const RESPINGO = 0.14; // segundos entre dois respingos nos seus pés

/**
 * Quatro ondas de 15 s, ou cinco quando uma Provação estica o evento: o chão racha, a água corre em faixas, para, acende e congela com quem estiver dentro.
 * As faixas moram no Chao, porque os corredores de gelo ficam depois que o evento acaba.
 */
export class Degelo extends Evento {
  constructor(cena, dados) {
    super(cena, dados);
    this.relogio = -1; // segundos desde que começou; -1 enquanto é só aviso
    this.onda = -1;
    this.fase = null;
    this.respingo = 0;
  }

  ativar() { this.relogio = 0; }

  avancar(dt) {
    if (this.relogio < 0) return;
    const { dados: d, cena: { chao } } = this;
    if (!chao) return;
    this.relogio += dt;
    const cabem = Math.max(d.ondas, Math.floor((this.cena.mundo?.calendario?.duracao ?? 0) / d.onda));
    const onda = Math.min(cabem - 1, Math.floor(this.relogio / d.onda));
    if (onda !== this.onda) { this.onda = onda; this.rachar(); }
    const t = this.relogio - onda * d.onda;
    if (this.fase === 'racha' && t >= d.corre) { this.fase = 'agua'; chao.inundar(); tocar('aguaChega'); }
    if (this.fase === 'agua' && t >= d.brilha) { this.fase = 'brilha'; chao.acalmar(); }
    if (this.fase === 'brilha' && t >= d.congela) { this.fase = 'gelo'; this.congelar(); }
    if (this.fase === 'agua' || this.fase === 'brilha') this.molhar(dt);
  }

  /** O chão seco fica centrado em você: a água nunca nasce sob os seus pés. */
  rachar() {
    const { dados: d, cena: { chao, jogador } } = this;
    this.fase = 'racha';
    chao.rachar(jogador.x, jogador.y + 6, (Math.random() * 2 - 1) * d.inclinacao);
    tocar('geloRacha');
  }

  /** A água leva você e a horda, cada um no seu passo. Quem voa e os chefes ficam de fora. */
  molhar(dt) {
    const { dados: d, cena } = this;
    const { chao, horda, jogador } = cena;
    const corre = this.fase === 'agua';
    for (const e of horda.vivos) {
      if (!e.vivo || e.suspenso || e.tipo.voa || e.tipo.chefe) continue;
      const f = chao.aguaEm(e.x, e.y);
      if (!f) continue;
      horda.molhar(e, d.molha, d.molhado);
      if (!corre) continue;
      const passo = chao.sentido(f, e.x, e.y) * d.levaHorda * dt;
      horda.deslocar(e, f.ux * passo, f.uy * passo);
    }
    const f = chao.aguaEm(jogador.x, jogador.y + 6);
    if (!f) return;
    if (corre) {
      const s = chao.sentido(f, jogador.x, jogador.y + 6) * d.leva;
      jogador.arrastar(f.ux * s, f.uy * s);
    }
    if ((this.respingo -= dt) <= 0) { this.respingo = RESPINGO; cena.efeitos.fagulhas('agua', 2, jogador.x, jogador.y + 8, 40); }
  }

  /** A faixa vira corredor. Quem estava na água fica preso; você sai dela com a Disparada acesa. */
  congelar() {
    const { dados: d, cena } = this;
    const { chao, horda, jogador } = cena;
    for (const e of horda.vivos) {
      if (e.vivo && !e.suspenso && !e.tipo.voa && !e.tipo.chefe && chao.aguaEm(e.x, e.y)) horda.prender(e, d.prende, e.vidaMax * d.estilhaco, 'degelo');
    }
    const f = chao.aguaEm(jogador.x, jogador.y + 6);
    const lado = f ? chao.sentido(f, jogador.x, jogador.y + 6) : 0;
    chao.congelar();
    tocar('congela');
    cena.efeitos.tremer(2, 180);
    if (!f) return;
    // Sem direção apertada, é a correnteza que diz para onde você sai.
    if (jogador.parada) jogador.lancar(f.ux * lado, f.uy * lado);
    else jogador.lancar(jogador.dir.x, jogador.dir.y);
    jogador.disparada.acender();
  }

  terminar() {
    this.relogio = -1;
    this.cena.chao?.secar();
  }

  destruir() {
    this.terminar();
    super.destruir();
  }
}
