import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Sentença Celeste desperta: um pilar que fica de pé e caminha, do mais forte ao próximo. */
export class JuizoFinal extends forma(Poder, 'sentenca') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.5;
    this.pilares = [0, 1].map(() => ({ selo: this.imagem('selo_juizo', 0, fundo - 0.01), luz: this.imagem('juizo', 0, fundo).setOrigin(0.5, 0.97), t: 0, x: 0, y: 0, tique: 0, alvo: null, chegou: 0 }));
    this.raio = 0;
  }

  medidor() { return Math.max(0, this.pilares[0].t) / this.forma.dura; }

  /** O mais forte à vista que não foi visitado há pouco e que o outro pilar não persegue. */
  procurar(p) {
    const { jogador, horda } = this.cena;
    let melhor = null;
    for (const e of horda.vivos) {
      if (!e.vivo || e.intocavel || Math.abs(e.x - jogador.x) > 290 || Math.abs(e.y - jogador.y) > 165) continue;
      if ((this.marcas.get(e) ?? 0) > this.relogio || this.pilares.some((q) => q !== p && q.alvo === e)) continue;
      if (!melhor || e.vida > melhor.vida) melhor = e;
    }
    return melhor;
  }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador } = cena;
    this.relogio += dt;
    this.raio = n.raio * f.raio * atributos.area;
    if (this.pilares.every((p) => p.t <= 0) && (this.espera -= dt) <= 0) {
      this.marcas.clear();
      const quantos = jogador.parada ? 2 : 1;
      for (const p of this.pilares.slice(0, quantos)) {
        const alvo = this.procurar(p);
        if (!alvo) break;
        Object.assign(p, { t: f.dura, x: alvo.x, y: alvo.y, alvo, tique: 0.12, chegou: 0 });
        cena.efeitos.tremer(3, 160);
        tocar('sentenca', { x: p.x, y: p.y });
      }
      if (this.pilares[0].t > 0) { this.espera = f.recarga * atributos.recarga; jogador.posar('magia_0', 0.3); }
    }
    for (const p of this.pilares) if (p.t > 0) this.caminhar(p, dt, n, atributos);
  }

  caminhar(p, dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda } = cena;
    if (!p.alvo?.vivo || p.chegou > f.visita) {
      if (p.alvo) this.marcas.set(p.alvo, this.relogio + 1.5);
      p.alvo = this.procurar(p) ?? (p.alvo?.vivo ? p.alvo : null);
      p.chegou = 0;
    }
    if (p.alvo) {
      const dx = p.alvo.x - p.x;
      const dy = p.alvo.y - p.y;
      const d = Math.hypot(dx, dy);
      const passo = Math.min(d, f.velocidade * dt);
      if (d > 1) { p.x += (dx / d) * passo; p.y += (dy / d) * passo; }
      if (d < 12) p.chegou += dt;
    }
    if ((p.tique -= dt) <= 0) {
      p.tique += f.ritmo;
      horda.noCirculo(p.x, p.y, this.raio, (e) => { horda.prender(e, 0.25); this.ferir(e, n.dano * f.parte, atributos, p.x, p.y); });
    }
    if ((p.t -= dt) > 0) return;
    const { x, y } = p;
    p.alvo = null;
    cena.efeitos.anim('juizo_fim', 7, x, y, { escala: (f.raioDoFim * atributos.area) / 84, duracao: 0.5, camada: nitida, eco: false });
    cena.efeitos.luz.explode(14, x, y);
    cena.efeitos.tremer(4, 200);
    horda.noCirculo(x, y, f.raioDoFim * atributos.area, (e) => { horda.prender(e, dados.trava); this.ferir(e, n.dano * f.fim, atributos, x, y, 120); });
    tocar('sentenca', { x, y });
  }

  desenhar(tempo) {
    for (const p of this.pilares) {
      const de = p.t > 0;
      p.luz.setVisible(de);
      p.selo.setVisible(de);
      if (!de) continue;
      const abre = Math.min(1, (this.forma.dura - p.t) * 7) * Math.min(1, 0.35 + p.t * 3);
      const [x, y] = [Math.round(p.x), Math.round(p.y)];
      p.selo.setPosition(x, y).setFrame(Math.floor(tempo * 8) % 4).setScale(this.raio / 44);
      p.luz.setPosition(x, y + 6).setFrame(Math.floor(tempo * 12) % 4).setScale(Math.max(0.15, abre) * (this.raio / 44), 1).setAlpha(0.9);
    }
  }
}
