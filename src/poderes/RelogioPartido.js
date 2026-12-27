import { Poder } from './Poder.js';
import { misturarCor } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

const VOLTA = Math.PI * 2;

/** Tempo: um relógio no chão. O ponteiro fere e, ao fechar a volta, repete parte do dano dos outros poderes. */
export class RelogioPartido extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.angulo = -Math.PI / 2;
    this.volta = 0; // de 0 a 1
    this.guardado = 0;
    this.voltas = 0; // Pressa Antiga: voltas que ainda aceleram
    this.semVolta = 0;
    this.raio = dados.niveis[0].raio;
    this.face = this.imagem('relogio', 0, 3.6);
    this.ponteiro = this.imagem('ponteiro', 0, 9.4).setOrigin(0.06, 0.5);
    this.rastros = [0.4, 0.26, 0.14].map((alfa) => this.imagem('ponteiro', 0, 9.3).setOrigin(0.06, 0.5).setAlpha(alfa));
  }

  medidor() { return this.volta; }

  pressa() { return this.caminho?.passo ? this.voltas * this.caminho.passo : 0; }

  aoFerir(e, dano, fonte) {
    if (fonte === 'tempo') return;
    const { x, y } = this.cena.jogador;
    if (Math.hypot(e.x - x, e.y - y) <= this.raio + e.raio) this.guardado += dano;
  }

  avancar(dt, n, atributos) {
    const { cena } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    this.raio = n.raio * atributos.area;
    if ((this.semVolta += dt) > (this.caminho?.dura ?? 0)) this.voltas = 0;
    const passo = dt / (n.volta * atributos.recarga);
    const antes = this.angulo;
    this.angulo += passo * VOLTA;
    this.volta += passo;
    horda.noCirculo(jogador.x, jogador.y, this.raio, (e) => {
      const d = Math.hypot(e.x - jogador.x, e.y - jogador.y) || 1;
      const folga = Math.min(0.6, e.raio / d);
      const a = (((Math.atan2(e.y - jogador.y, e.x - jogador.x) - antes + folga) % VOLTA) + VOLTA) % VOLTA;
      if (a <= passo * VOLTA + folga * 2 && this.pode(e, n.volta * atributos.recarga * 0.5)) cena.danificar(e, n.dano * atributos.dano, 'tempo', jogador.x, jogador.y, 40);
    });
    if (this.volta < 1) return;
    this.volta -= 1;
    this.repetir(n);
  }

  /** A volta fechou: o dano guardado cai de novo, dividido entre quem está no relógio. */
  repetir(n) {
    const { cena } = this;
    const { jogador, horda, efeitos } = cena;
    const total = this.guardado * (n.repete / 100);
    this.guardado = 0;
    const dentro = [];
    horda.noCirculo(jogador.x, jogador.y, this.raio, (e) => dentro.push(e));
    if (!dentro.length) return;
    if (this.caminho?.passo) { this.voltas = Math.min(this.caminho.maximo, this.voltas + 1); this.semVolta = 0; }
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: this.raio / 47, duracao: 0.35, camada: 9, seguir: jogador });
    if (this.apice) efeitos.anim('cacos_tempo', 6, jogador.x, jogador.y, { escala: this.raio / 80, duracao: 0.42, camada: 9.1, eco: false });
    tocar('tempo');
    if (total < 1) return;
    efeitos.tremer(1.5, 90);
    for (const e of dentro.slice(0, 6)) efeitos.marcar('tempo', e.x, e.y, 13);
    this.eco = 0.2;
    for (const e of dentro) cena.danificar(e, total / dentro.length, 'tempo', e.x, e.y, 0, true);
  }

  desenhar() {
    const { x, y } = this.cena.jogador;
    const grossa = this.apice ? 1.8 : 1.2;
    if (this.eco > 0) this.eco -= 1 / 60;
    this.face.setVisible(true).setPosition(Math.round(x), Math.round(y)).setScale(this.raio / 80).setAlpha(this.eco > 0 ? 1 : 0.62);
    // Pressa Antiga: o ponteiro clareia a cada volta. Meia-Noite: ele escurece até a hora bater.
    const tinta = this.caminho?.passo ? misturarCor(0xffffff, 0xffe08a, this.voltas / this.caminho.maximo) : this.caminho ? misturarCor(0xffffff, 0x7a86e0, this.volta) : 0xffffff;
    this.face.setTint(tinta);
    this.ponteiro.setTint(tinta).setVisible(true).setPosition(Math.round(x), Math.round(y)).setRotation(this.angulo).setScale(this.raio / 80, grossa);
    // O ponteiro arrasta o próprio vulto.
    this.rastros.forEach((r, i) => r.setVisible(true).setPosition(this.ponteiro.x, this.ponteiro.y).setRotation(this.angulo - (i + 1) * 0.07).setScale(this.raio / 80, grossa));
  }
}
