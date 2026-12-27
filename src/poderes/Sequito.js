import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';
import { CONTRASTE } from '../dados/contraste.js';
import { caixaDe } from '../sistemas/restos.js';

const NASCE = 0.45; // segundos para subir do poço

/** Sombra: uma adaga, e os abatidos que se erguem para lutar por Asahi. */
export class Sequito extends Poder {
  constructor(cena, dados, fonte = 'sombra') {
    super(cena, dados);
    this.fonte = fonte; // em nome de quem os soldados ferem
    this.espera = 0.3;
    this.contagem = 0;
    this.nivel = dados.niveis[0];
    this.adagas = [0, 1, 2, 3].map(() => ({ sprite: this.imagem('adaga_voo', 0, 14), ativa: false }));
    this.soldados = Array.from({ length: 9 }, () => ({ sprite: this.imagem('arte', 'slime_s0', 11.5), quadros: ['slime_s0'], vivo: false, x: 0, y: 0 }));
  }

  medidor() { return this.contagem / this.nivel.abates; }

  aoAbater(e) {
    if (!e.tipo.sombra) return; // chefes não se erguem
    // Um elite sempre se ergue, como capitão.
    if (!e.elite) {
      if (++this.contagem < this.nivel.abates) return;
      this.contagem = 0;
    }
    const ativos = this.soldados.filter((s) => s.vivo);
    if (this.caminho?.porte && ativos.length) { this.crescer(ativos[0], e); return; }
    const s = ativos.length >= this.nivel.soldados
      ? ativos.reduce((a, b) => (a.tempo < b.tempo ? a : b))
      : this.soldados.find((q) => !q.vivo);
    if (!s.vivo) this.cena.aliados.push(s);
    Object.assign(s, { vivo: true, x: e.x, y: e.y, tempo: this.nivel.duracao * this.cena.atributos.aliados, nasce: NASCE, golpe: 0, busca: 0, alvo: null, fase: Math.random() * 6, capitao: e.elite, porte: 0, quadros: e.tipo.sombra, sobe: e.tipo.sobe ?? 0 });
    s.sprite.setFrame(e.tipo.sombra[0]).setScale(this.escalaDe(s)).setVisible(true);
    this.abrirPoco(e.x, e.y, this.escalaDe(s));
    this.cena.efeitos.sombras.explode(8, e.x, e.y);
    tocar('erguer', { x: e.x, y: e.y });
  }

  /** O chão se abre, e o soldado sobe dele. Fica atrás dele. */
  abrirPoco(x, y, escala) { this.cena.efeitos.anim('poco_sombra', 8, x, y - 9, { escala: Math.min(1.7, 0.8 * escala), duracao: 0.62, camada: 11.4, eco: false }); }

  /** Três riscos em quem apanhou. */
  riscar(x, y, angulo, escala) { this.cena.efeitos.anim('riscos_sombra', 5, x, y - 3, { escala, angulo, espelhar: Math.cos(angulo) < 0, duracao: 0.24, camada: CONTRASTE.nitida, eco: false }); }

  /** Campeão: quem se ergueria se junta a ele, e ele fica maior, mais forte e mais tempo. */
  crescer(s, e) {
    const { porte } = this.caminho;
    s.porte = Math.min(porte, s.porte + (e.elite ? 2 : 1));
    s.tempo = this.nivel.duracao * this.cena.atributos.aliados;
    s.sprite.setScale(this.escalaDe(s));
    this.abrirPoco(e.x, e.y, 0.8);
    this.cena.efeitos.sombras.explode(10, s.x, s.y);
    this.cena.efeitos.raio(e.x, e.y, s.x, s.y, 0xb070ff, 0.14);
    tocar('erguer', { x: s.x, y: s.y });
  }

  escalaDe(s) { return this.caminho?.porte ? this.caminho.tamanho + s.porte * this.caminho.estica : s.capitao ? 1.5 : 1; }

  /** O golpe do gigante pega o alvo em cheio e quem está junto dele, com menos força. */
  esmagar(s, alvo, n, atributos) {
    const { cena } = this;
    const { cresce, raio, juntos, parte } = this.caminho;
    const alcance = (raio + s.porte * 2) * atributos.area;
    const dano = n.dano[1] * (1 + s.porte * cresce) * atributos.dano;
    const { x, y } = alvo;
    cena.efeitos.anim('garras', 5, x, y - 3, { escala: alcance / 24, angulo: Math.atan2(y - s.y, x - s.x), duracao: 0.28, camada: CONTRASTE.nitida });
    cena.efeitos.tremer(1 + s.porte * 0.15, 90);
    for (const e of cena.horda.maisProximos(x, y, alcance, juntos + 1)) if (e !== alvo) cena.danificar(e, dano * parte, this.fonte, s.x, s.y, 110);
    cena.danificar(alvo, dano, this.fonte, s.x, s.y, 110);
  }

  dispensar(s) {
    s.vivo = false;
    s.sprite.setVisible(false);
    this.cena.aliados.splice(this.cena.aliados.indexOf(s), 1);
    this.cena.efeitos.sombras.explode(6, s.x, s.y);
  }

  avancar(dt, n, atributos) {
    const { cena } = this;
    const { jogador, horda } = cena;
    this.nivel = n;
    this.espera -= dt;
    if (this.espera <= 0) {
      const alvo = horda.maisProximos(jogador.x, jogador.y, this.dados.alcance, 1)[0];
      const a = this.adagas.find((q) => !q.ativa);
      if (alvo && a) {
        this.espera = n.recarga * atributos.recarga;
        const ang = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
        Object.assign(a, { ativa: true, x: jogador.x, y: jogador.y, vx: Math.cos(ang) * 380, vy: Math.sin(ang) * 380, vida: 0.5 });
        a.sprite.setVisible(true).setRotation(ang).setScale(this.apice ? 1.25 : 1);
        tocar('sombra');
      }
    }
    for (const a of this.adagas) {
      if (!a.ativa) continue;
      a.x += a.vx * dt;
      a.y += a.vy * dt;
      a.vida -= dt;
      let alvo = null;
      horda.noCirculo(a.x, a.y, 4, (e) => { alvo ??= e; });
      cena.efeitos.sombras.emitParticleAt(a.x, a.y, 1);
      if (alvo) {
        cena.danificar(alvo, n.dano[0] * atributos.dano, this.fonte, a.x - a.vx, a.y - a.vy, 60);
        this.riscar(a.x, a.y, Math.atan2(a.vy, a.vx), this.apice ? 0.95 : 0.7);
      }
      if (alvo || a.vida <= 0) { a.ativa = false; a.sprite.setVisible(false); }
    }
    // O caminho escolhido no meio da luta: o gigante nasce de um dos soldados, e os outros vão embora.
    if (this.caminho?.porte) this.soldados.filter((s) => s.vivo).slice(1).forEach((s) => this.dispensar(s));
    let vaga = 0;
    for (const s of this.soldados) if (s.vivo) { s.provoca = this.caminho?.provoca ?? this.dados.provoca; this.avancarSoldado(s, dt, n, atributos, vaga++); }
  }

  avancarSoldado(s, dt, n, atributos, vaga) {
    const { cena } = this;
    const { jogador, horda } = cena;
    s.tempo -= dt;
    s.fase += dt * 8;
    if (s.tempo <= 0) { this.dispensar(s); return; }
    if (s.nasce > 0) { s.nasce -= dt; return; }
    s.golpe -= dt;
    s.busca -= dt;
    const longe = Math.hypot(jogador.x - s.x, jogador.y - s.y) > 210;
    if (s.busca <= 0 || !s.alvo?.vivo) {
      s.busca = 0.3;
      s.alvo = longe ? null : horda.maisProximos(s.x, s.y, 150, 1)[0] ?? null;
    }
    const a = (vaga / Math.max(6, n.soldados)) * Math.PI * 2;
    const tx = s.alvo ? s.alvo.x : jogador.x + Math.cos(a) * 34;
    const ty = s.alvo ? s.alvo.y : jogador.y + Math.sin(a) * 28;
    const dx = tx - s.x;
    const dy = ty - s.y;
    const d = Math.hypot(dx, dy) || 1;
    const parar = s.alvo ? s.alvo.raio + 9 + (this.caminho?.porte ? 8 : 0) : 4;
    if (d > parar) {
      const v = Math.min(d, this.dados.velocidadeSoldado * (longe ? 1.8 : 1) * dt);
      s.x += (dx / d) * v;
      s.y += (dy / d) * v;
      s.sprite.setFlipX(dx < 0);
    } else if (s.alvo && s.golpe <= 0) {
      s.golpe = this.dados.ritmoSoldado;
      const { alvo } = s; // se o golpe matar, este mesmo soldado pode ser chamado de volta, já sem alvo
      s.bote = 0.12;
      if (this.caminho?.porte) { this.esmagar(s, alvo, n, atributos); return; }
      cena.danificar(alvo, n.dano[1] * (s.capitao ? this.dados.forcaDoCapitao : 1) * atributos.dano, this.fonte, s.x, s.y, 70);
      this.riscar(alvo.x, alvo.y, Math.atan2(dy, dx), s.capitao ? 0.95 : this.apice ? 0.75 : 0.58);
    }
    if (s.bote > 0) s.bote -= dt;
  }

  desenhar(tempo) {
    for (const a of this.adagas) if (a.ativa) a.sprite.setFrame(Math.floor(tempo * 20) % 3).setPosition(Math.round(a.x), Math.round(a.y));
    for (const s of this.soldados) {
      if (!s.vivo) continue;
      const sobe = s.nasce > 0 ? s.nasce / NASCE : 0;
      const salto = s.bote > 0 ? 3 : Math.abs(Math.round(Math.sin(s.fase) * 1.4));
      s.sprite.setFrame(s.quadros[Math.floor(s.fase * 0.8) % s.quadros.length]).setPosition(Math.round(s.x), Math.round(s.y - 3 - s.sobe * s.sprite.scaleX - salto - (s.sprite.scaleX > 1.5 ? (s.sprite.scaleX - 1.5) * 8 : 0))).setScale(this.escalaDe(s)).setAlpha(s.tempo < 2 && Math.floor(tempo * 10) % 2 ? 0.4 : 1);
      this.emergir(s.sprite, sobe);
    }
  }

  /** Enquanto sobe, só aparece o que já passou da boca do poço. "sobe" vai de 1, todo embaixo, a 0. */
  emergir(sprite, sobe) {
    if (!sobe) { if (sprite.isCropped) sprite.setCrop(); return; }
    const c = caixaDe(sprite.frame);
    const some = Math.round(c.a * sobe * sobe);
    sprite.setCrop(0, 0, c.L, c.y + c.a - some).setY(sprite.y + some * sprite.scaleY);
  }

  destruir() {
    for (const s of this.soldados) if (s.vivo) this.dispensar(s);
    super.destruir();
  }
}
