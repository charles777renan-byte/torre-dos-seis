import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const { nitida, fundo } = CONTRASTE;

/** Gelo + Sombra: guardas que atraem a horda, apanham por Asahi e congelam tudo ao cair. */
export class GuardaAbissal extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.guardas = Array.from({ length: 4 }, (_, i) => ({
      sprite: this.imagem('arte', 'guarda_0', 11.5), vivo: false, x: 0, y: 0, provoca: dados.provoca, t: i * 0.3, vida: 0, golpe: 0, mordida: 0, fase: i,
    }));
    this.usados = 2;
  }

  medidor() {
    const vivos = this.guardas.filter((g) => g.vivo);
    return vivos.reduce((s, g) => s + g.vida, 0) / (this.usados * this.dados.vida);
  }

  erguer(g, i) {
    const { jogador, aliados, efeitos } = this.cena;
    const a = (i / this.usados) * Math.PI * 2 + this.relogio;
    Object.assign(g, { vivo: true, x: jogador.x + Math.cos(a) * 42, y: jogador.y + Math.sin(a) * 34, vida: this.dados.vida * this.cena.atributos.aliados, golpe: 0.4, nasce: 0.35 });
    g.sprite.setVisible(true);
    aliados.push(g);
    efeitos.sombras.explode(8, g.x, g.y);
    tocar('erguer');
  }

  dispensar(g) {
    g.vivo = false;
    g.sprite.setVisible(false);
    this.cena.aliados.splice(this.cena.aliados.indexOf(g), 1);
  }

  avancar(dt, n, atributos) {
    this.relogio += dt;
    this.usados = n.guardas;
    this.guardas.forEach((g, i) => {
      if (i >= n.guardas) return;
      if (g.vivo) this.avancarGuarda(g, i, dt, n, atributos);
      else if ((g.t -= dt) <= 0) this.erguer(g, i);
    });
  }

  avancarGuarda(g, i, dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    if (g.nasce > 0) { g.nasce -= dt; return; }
    // Cada guarda cuida de um lado: vai até quem chega por ali, sem se afastar de Asahi.
    const a = (i / this.usados) * Math.PI * 2 + this.relogio * 0.25;
    const cx = jogador.x + Math.cos(a) * 58;
    const cy = jogador.y + Math.sin(a) * 48;
    const alvo = horda.maisProximos(cx, cy, 80, 1)[0];
    const dx = (alvo ? alvo.x : cx) - g.x;
    const dy = (alvo ? alvo.y : cy) - g.y;
    const d = Math.hypot(dx, dy) || 1;
    const longe = Math.hypot(jogador.x - g.x, jogador.y - g.y) > 170;
    if (d > (alvo ? 14 : 4)) {
      const v = Math.min(d, dados.velocidade * (longe ? 2.2 : 1) * dt);
      g.x += (dx / d) * v;
      g.y += (dy / d) * v;
      g.sprite.setFlipX(dx < 0);
    }
    g.fase += dt * 6;

    let cercado = 0;
    horda.noCirculo(g.x, g.y, 12, () => { cercado++; });
    g.vida -= (dados.desgaste + cercado * dados.mordida) * dt;
    if ((g.golpe -= dt) <= 0 && cercado) {
      const raio = dados.alcance * atributos.area;
      g.golpe = dados.ritmo * atributos.recarga;
      g.bote = 0.14;
      efeitos.anim('nova_abissal', 6, g.x, g.y + 4, { escala: raio / 84, duracao: 0.28, camada: fundo });
      horda.noCirculo(g.x, g.y, raio, (e) => cena.danificar(e, n.dano * atributos.dano, 'guarda', g.x, g.y, 40));
      tocar('guarda', { x: g.x, y: g.y });
    }
    if (g.bote > 0) g.bote -= dt;
    if (g.vida <= 0) this.cair(g, n, atributos);
  }

  cair(g, n, atributos) {
    const { cena, dados } = this;
    const { horda, efeitos } = cena;
    const raio = n.raio * atributos.area;
    this.dispensar(g);
    g.t = dados.volta * atributos.recarga;
    efeitos.anim('nova_abissal', 6, g.x, g.y, { escala: raio / 84, duracao: 0.52, camada: nitida });
    efeitos.sombras.explode(10, g.x, g.y);
    efeitos.tremer(2, 130);
    tocar('selo', { x: g.x, y: g.y });
    let gelados = 0;
    horda.noCirculo(g.x, g.y, raio, (e) => {
      gelados++;
      horda.prender(e, dados.congela, n.explosao * 0.3 * atributos.dano, 'guarda');
      cena.danificar(e, n.explosao * (e.tipo.chefe ? 2 : 1) * atributos.dano, 'guarda', g.x, g.y, 0);
    });
    this.provar(gelados);
  }

  desenhar(tempo) {
    for (const g of this.guardas) {
      if (!g.vivo) continue;
      const nasce = Math.max(0, g.nasce) / 0.35;
      const fraco = g.vida < 25 && Math.floor(tempo * 12) % 2;
      g.sprite.setFrame(g.bote > 0 ? 'guarda_a2' : g.golpe < 0.25 ? 'guarda_a1' : `guarda_${Math.floor(g.fase) % 4}`)
        .setPosition(Math.round(g.x + (fraco ? 1 : 0)), Math.round(g.y - 5 + nasce * 12 - (g.bote > 0 ? 3 : 0))).setAlpha(1 - nasce * 0.7);
    }
  }

  destruir() {
    for (const g of this.guardas) if (g.vivo) this.dispensar(g);
    super.destruir();
  }
}
