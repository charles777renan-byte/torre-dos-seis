import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { linha } from './tracos.js';
import { tocar } from '../sistemas/som.js';

const { nitida, fundo } = CONTRASTE;
const FIO = 0.26; // segundos da descarga na tela

/** Raio + Sangue: o coração solta descargas, e bate mais rápido conforme a vida cai. */
export class Batimento extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.5;
    this.ritmo = 1;
    this.pulso = 0;
    this.coracao = this.imagem('coracao_vivo', 0, 21);
    this.fios = []; // { x, y, t }: quem levou a descarga desta batida
    this.tela = this.risco(nitida);
  }

  medidor() { return this.cena.ferida; }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    this.pulso = Math.max(0, this.pulso - dt);
    this.fios = this.fios.filter((f) => (f.t -= dt) > 0);
    if ((this.espera -= dt) > 0) return;
    const alvos = horda.maisProximos(jogador.x, jogador.y, n.alcance * atributos.area, n.alvos);
    if (!alvos.length) return;
    this.ritmo = (dados.calmo + (dados.aflito - dados.calmo) * cena.ferida) * atributos.recarga;
    this.espera = this.ritmo;
    this.pulso = 0.22;
    if (cena.estado.vida < cena.atributos.vidaMax * 0.8) this.provar(1);
    const { x, y } = jogador;
    efeitos.anim('onda_coracao', 6, x, y, { escala: (n.alcance * atributos.area) / 84, duracao: 0.42, camada: fundo, seguir: jogador, eco: false });
    tocar('batimento');
    const faiscas = new Set();
    for (const e of alvos) {
      if (!e.vivo) continue;
      this.fios.push({ x: e.x, y: e.y - 4, t: FIO });
      horda.noCirculo(e.x, e.y, dados.faisca * atributos.area, (v) => { if (v !== e) faiscas.add(v); });
      horda.prender(e, dados.trava);
      cena.danificar(e, n.dano * atributos.dano, 'batimento', x, y, 60);
    }
    // A descarga passa para quem está colado, uma vez por batida.
    for (const e of faiscas) if (!alvos.includes(e)) cena.danificar(e, n.dano * dados.forcaDaFaisca * atributos.dano, 'batimento', x, y, 0);
  }

  /** A linha do coração: reta, um pico para cada lado, e reta outra vez. */
  tracarBatida(g, x, y, f) {
    const d = Math.hypot(f.x - x, f.y - y) || 1;
    const [ux, uy] = [(f.x - x) / d, (f.y - y) / d];
    const curto = Math.min(1, d / 60); // perto demais, o pico tamparia o alvo
    const anda = Math.min(1, (1 - f.t / FIO) * 2.4); // o pico corre de você até o alvo
    const p = [];
    for (const [onde, alto] of [[-99, 0], [-13, 0], [-8, -5], [-3, 15], [3, -18], [8, 6], [12, 0], [999, 0]]) {
      const k = Math.max(0, Math.min(d, anda * d + onde));
      p.push(x + ux * k - uy * alto * curto, y + uy * k + ux * alto * curto);
    }
    linha(g, p, 5, 0xc8283c);
    linha(g, p, 2, 0xffffff);
  }

  desenhar() {
    const { x, y } = this.cena.jogador;
    this.coracao.setVisible(true).setFrame(this.pulso > 0.14 ? 2 : this.pulso > 0 ? 1 : 0).setPosition(Math.round(x), Math.round(y) - 38);
    const g = this.tela.clear().setVisible(true);
    for (const f of this.fios) this.tracarBatida(g, x, y - 8, f);
  }
}
