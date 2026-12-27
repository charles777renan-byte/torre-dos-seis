import { Poder } from './Poder.js';
import { melhorDirecao } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

const GIROS = 4;

/** Vento: clones levam esferas que prendem, trituram 4 vezes e estouram. */
export class EspiralGemea extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.3;
    this.clones = Array.from({ length: 6 }, () => ({
      corpo: this.imagem(cena.folha, cena.quadro('parada_0'), 16).setTint(0x8fffd8).setAlpha(0.85),
      esfera: this.imagem('esfera', 0, 17),
      fase: 'livre', x: 0, y: 0, t: 0, feridos: new Set(),
    }));
  }

  avancar(dt, n, atributos) {
    this.espera -= dt;
    if (this.espera <= 0 && this.chamar(n)) this.espera = n.recarga * atributos.recarga;
    for (const c of this.clones) if (c.fase !== 'livre') this.avancarClone(c, dt, n, atributos);
  }

  chamar(n) {
    const { jogador, horda } = this.cena;
    if (!horda.maisProximos(jogador.x, jogador.y, this.dados.alcance, 1).length) return false;
    const inicio = Math.random() * Math.PI * 2;
    for (let i = 0; i < n.clones; i++) {
      const c = this.clones.find((q) => q.fase === 'livre');
      if (!c) break;
      const a = n.clones === 1 ? (jogador.olhar > 0 ? Math.PI : 0) : inicio + (i / n.clones) * Math.PI * 2;
      Object.assign(c, { fase: 'preparo', x: jogador.x + Math.cos(a) * 24, y: jogador.y + Math.sin(a) * 20, t: this.dados.preparo, alvo: null, giros: 0 });
      c.corpo.setVisible(true).setFrame(this.cena.quadro('carga_0'));
      c.esfera.setVisible(true);
      this.cena.efeitos.luz.explode(3, c.x, c.y);
    }
    tocar('vento');
    return true;
  }

  /** O mais resistente por perto que nenhum outro clone já escolheu. */
  escolher(c) {
    const ocupados = new Set(this.clones.map((q) => q.alvo));
    let melhor = null;
    for (const e of this.cena.horda.maisProximos(c.x, c.y, this.dados.alcance, 14)) {
      if (!ocupados.has(e) && (!melhor || e.vida > melhor.vida * 1.3)) melhor = e;
    }
    return melhor;
  }

  avancarClone(c, dt, n, atributos) {
    const { cena } = this;
    const { horda } = cena;
    const area = atributos.area;
    c.t -= dt;
    if (c.fase === 'preparo') {
      let tocado = false;
      horda.noCirculo(c.x, c.y, 3, () => { tocado = true; });
      if (tocado) { this.estourar(c, c.x, c.y, n, atributos, 0.8); return; }
      if (c.t > 0) return;
      if (this.caminho?.alcance) { this.lancar(c, atributos); return; }
      c.alvo = this.escolher(c);
      if (!c.alvo) { this.desfazer(c); return; }
      c.fase = 'corrida';
      c.t = 1.2;
    } else if (c.fase === 'voo') this.voar(c, dt, n, atributos);
    else if (c.fase === 'corrida') {
      if (!c.alvo.vivo) c.alvo = this.escolher(c);
      if (!c.alvo || c.t <= 0) { this.desfazer(c); return; }
      const dx = c.alvo.x - c.x;
      const dy = c.alvo.y - c.y;
      const d = Math.hypot(dx, dy) || 1;
      const passo = 300 * dt;
      c.corpo.setFlipX(dx < 0);
      if (d > passo + 14) { c.x += (dx / d) * passo; c.y += (dy / d) * passo; return; }
      c.fase = 'giro';
      c.lado = Math.sign(dx) || 1;
      c.ex = c.alvo.x;
      c.ey = c.alvo.y;
      c.t = 0;
      c.giros = 0;
    } else {
      if (c.alvo?.vivo) { horda.prender(c.alvo, 0.15); c.ex = c.alvo.x; c.ey = c.alvo.y; }
      if (this.caminho?.puxa) this.puxar(c, dt, area);
      if (c.t > 0) return;
      c.t = 0.11;
      if (c.giros++ < GIROS) {
        horda.noCirculo(c.ex, c.ey, this.dados.raioGiro * area, (e) => cena.danificar(e, n.dano * atributos.dano, 'vento', c.x, c.y, 0));
        return;
      }
      this.estourar(c, c.ex, c.ey, n, atributos, 1);
    }
  }

  /** Redemoinho: a roda de vento traz para a esfera quem está por perto. */
  puxar(c, dt, area) {
    const { horda, efeitos } = this.cena;
    const { puxa, forca } = this.caminho;
    horda.noCirculo(c.ex, c.ey, puxa * area, (e) => { if (e !== c.alvo) horda.puxar(e, c.ex, c.ey, forca, dt); });
    if ((c.roda = (c.roda ?? 0) - dt) > 0) return;
    c.roda = 0.16;
    efeitos.anim('redemoinho', 6, c.ex, c.ey, { escala: (puxa * area) / 48, duracao: 0.3, camada: 9, eco: false, marca: false });
  }

  /** Rajada: a esfera sai em linha reta, na direção em que mais gente está. */
  lancar(c, atributos) {
    const { horda, jogador } = this.cena;
    const { alcance } = this.caminho;
    const angulo = melhorDirecao(horda.vivos, c.x, c.y, alcance, this.dados.raioGiro * 2 * atributos.area);
    if (angulo === null) { this.desfazer(c); return; }
    c.feridos.clear();
    Object.assign(c, { fase: 'voo', angulo, ex: c.x, ey: c.y, t: alcance / this.caminho.velocidade, velocidade: this.caminho.velocidade, rastro: 0 });
    c.corpo.setFlipX(Math.cos(angulo) < 0).setFrame(this.cena.quadro('corte_1'));
    if (jogador.parada) jogador.olhar = Math.sign(Math.cos(angulo)) || 1;
    tocar('vento');
  }

  voar(c, dt, n, atributos) {
    const { cena } = this;
    c.ex += Math.cos(c.angulo) * c.velocidade * dt;
    c.ey += Math.sin(c.angulo) * c.velocidade * dt;
    if ((c.rastro -= dt) <= 0) {
      c.rastro = 0.05;
      cena.efeitos.anim('rajada', 5, c.ex, c.ey, { escala: atributos.area, angulo: c.angulo, duracao: 0.24, camada: 12, eco: false, marca: false });
    }
    cena.horda.noCirculo(c.ex, c.ey, this.dados.raioGiro * atributos.area, (e) => {
      if (c.feridos.has(e.serie)) return;
      c.feridos.add(e.serie);
      cena.danificar(e, n.dano * atributos.dano, 'vento', c.ex - Math.cos(c.angulo) * 20, c.ey - Math.sin(c.angulo) * 20, 90);
    });
    if (c.t <= 0) this.estourar(c, c.ex, c.ey, n, atributos, 1);
  }

  /** Clone tocado antes da hora estoura ali mesmo, mais fraco e sem os giros. */
  estourar(c, x, y, n, atributos, forca) {
    const { cena } = this;
    const raio = this.dados.raioEstouro * atributos.area;
    cena.efeitos.anim('estouro_vento', 6, x, y, { escala: raio / 36, duracao: 0.3 });
    if (this.apice && forca === 1) cena.efeitos.anim('tufao', 6, x, y - 40 * (raio / 46), { escala: raio / 46, duracao: 0.4, camada: 13, eco: false });
    cena.efeitos.tremer(1.5, 90);
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, n.estouro * forca * atributos.dano, 'vento', c.x, c.y, 220));
    this.desfazer(c);
  }

  desfazer(c) {
    this.cena.efeitos.luz.explode(4, c.x, c.y);
    c.fase = 'livre';
    c.alvo = null;
    c.corpo.setVisible(false);
    c.esfera.setVisible(false);
  }

  desenhar(tempo) {
    for (const c of this.clones) {
      if (c.fase === 'livre') continue;
      const lado = c.corpo.flipX ? -1 : 1;
      const giro = c.fase === 'giro' || c.fase === 'voo';
      c.corpo.setPosition(Math.round(c.x), Math.round(c.y) - 6);
      if (c.fase === 'corrida') c.corpo.setFrame(this.cena.quadro(`corre_${Math.floor(tempo * 18) % 8}`));
      if (c.fase === 'giro') c.corpo.setFrame(this.cena.quadro('corte_1'));
      c.esfera.setFrame(Math.floor(tempo * 24) % 4).setScale((giro ? 1.5 : 1) * (this.apice ? 1.35 : 1))
        .setPosition(Math.round(giro ? c.ex : c.x + lado * 13), Math.round(giro ? c.ey - 3 : c.y - 5));
    }
  }
}
