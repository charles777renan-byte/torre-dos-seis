import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { linha } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;
const SOME = 0.3; // segundos que o traço fica depois de atravessar

/** Batimento desperto: cada batida vira o traço de um coração que atravessa a tela inteira e salta em cada inimigo do caminho. */
export class LinhaDaVida extends forma(Poder, 'batimento') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.5;
    this.pulso = 0;
    this.coracao = this.imagem('coracao_raio', 0, 21);
    this.tela = this.risco(nitida);
    this.tracos = []; // { pontos, alvos, t, x, y, deitado }
  }

  medidor() { return this.cena.ferida; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.pulso = Math.max(0, this.pulso - dt);
    for (const q of this.tracos) this.correr(q, dt, n, atributos);
    if (this.tracos.some((q) => q.t > f.corre + SOME)) this.tracos = this.tracos.filter((q) => q.t <= f.corre + SOME);
    if ((this.espera -= dt) > 0) return;
    const alvos = horda.maisProximos(jogador.x, jogador.y, f.alcance * atributos.area, 70);
    if (!alvos.length) return;
    this.espera = (dados.calmo + (dados.aflito - dados.calmo) * cena.ferida) * atributos.recarga;
    this.pulso = 0.24;
    cena.efeitos.anim('pulso_vida', 6, jogador.x, jogador.y, { duracao: 0.4, camada: CONTRASTE.fundo, seguir: jogador, eco: false });
    tocar('batimento');
    this.tracar(alvos, true);
    if (cena.ferida >= f.segunda || alvos[0].tipo.chefe) this.tracar(alvos, false); // com pouca vida, uma linha em cada direção
  }

  /** Escolhe os alvos espalhados ao longo da linha e liga um ao outro com picos. */
  tracar(todos, deitado) {
    const { cena, forma: f } = this;
    const { x, y } = cena.jogador;
    const eixo = (e) => (deitado ? e.x - x : e.y - y);
    const alvos = [];
    for (const e of todos) if (alvos.length < f.alvos && (e.tipo.chefe || alvos.every((q) => Math.abs(q.em - eixo(e)) > f.vao))) alvos.push({ e, serie: e.serie, em: eixo(e), levou: false });
    alvos.sort((a, b) => a.em - b.em);
    const pontos = [-f.longe, 0];
    for (const q of alvos) {
      const fora = (deitado ? q.e.y - y : q.e.x - x);
      const s = Math.sign(fora) || 1;
      pontos.push(q.em - 5, -s * Math.min(12, Math.abs(fora) * 0.25), q.em, fora, q.em + 4, -s * Math.min(18, Math.abs(fora) * 0.4), q.em + 7, 0);
    }
    pontos.push(f.longe, 0);
    this.tracos.push({ pontos, alvos, t: 0, x, y, deitado });
  }

  correr(q, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    q.t += dt;
    const ate = -f.longe + 2 * f.longe * Math.min(1, q.t / f.corre);
    for (const a of q.alvos) {
      if (a.levou || a.em > ate) continue;
      a.levou = true;
      const { e } = a;
      if (!e.vivo || e.serie !== a.serie) continue;
      const { x, y } = e;
      cena.horda.prender(e, dados.trava * 1.5);
      cena.efeitos.anim('vida_salta', 5, x, y - 4, { duracao: 0.26, camada: nitida, eco: false });
      cena.horda.noCirculo(x, y, f.faisca * atributos.area, (v) => { if (v !== e) this.ferir(v, n.dano * f.parte, atributos, q.x, q.y, 0); });
      this.ferir(e, n.dano, atributos, q.x, q.y, 60);
    }
  }

  desenhar() {
    const { x, y } = this.cena.jogador;
    this.coracao.setVisible(true).setFrame(this.pulso > 0.16 ? 2 : this.pulso > 0 ? 1 : 0).setPosition(Math.round(x), Math.round(y) - 42);
    const g = this.tela.clear().setVisible(true);
    const { corre, longe } = this.forma;
    for (const q of this.tracos) {
      const ate = -longe + 2 * longe * Math.min(1, q.t / corre);
      const de = q.t < corre ? -longe : -longe + 2 * longe * ((q.t - corre) / SOME); // depois de atravessar, some de trás para a frente
      const p = [];
      const por = (em, fora) => { if (q.deitado) p.push(q.x + em, q.y - 6 + fora); else p.push(q.x + fora, q.y - 6 + em); };
      for (let i = 0; i < q.pontos.length; i += 2) {
        const [em, fora] = [q.pontos[i], q.pontos[i + 1]];
        const [em0, fora0] = i ? [q.pontos[i - 2], q.pontos[i - 1]] : [em, fora];
        const corta = (c) => fora0 + (fora - fora0) * (em === em0 ? 1 : (c - em0) / (em - em0));
        if (i && em0 < de && em > de) por(de, corta(de));
        if (i && em0 < ate && em > ate) { por(ate, corta(ate)); break; }
        if (em >= de && em <= ate) por(em, fora);
      }
      if (p.length < 4) continue;
      linha(g, p, 8, 0x6a0c1c);
      linha(g, p, 5, 0xe8283c);
      linha(g, p, 2, 0xfff2b0);
      if (q.t < corre) g.fillStyle(0xffffff, 1).fillCircle(p.at(-2), p.at(-1), 5);
    }
  }
}
