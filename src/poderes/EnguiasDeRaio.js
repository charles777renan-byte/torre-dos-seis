import { Poder } from './Poder.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 12;
const RASTRO = 3; // quadros entre um gomo e o seguinte

/** Raio + Água: enguias que encharcam e, ao morder quem já está encharcado, se dividem. */
export class EnguiasDeRaio extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.enguias = Array.from({ length: MAXIMO }, () => ({
      cabeca: this.imagem('enguia', 0, 13.2),
      gomos: Array.from({ length: dados.partes - 1 }, (_, i) => this.imagem('enguia', 2, 13).setScale(1 - i * 0.12)),
      viva: false, rastro: [], x: 0, y: 0,
    }));
    this.nascer = []; // filhotes esperam o fim da busca
    this.nivel = dados.niveis[0];
  }

  medidor() { return this.enguias.filter((g) => g.viva && g.vida < 1e6).length / this.nivel.filhotes; }

  soltar(x, y, a, vida) {
    const g = this.enguias.find((q) => !q.viva);
    if (!g) return;
    Object.assign(g, { viva: true, x, y, a, vida, busca: 0, alvo: null, ferida: new Map(), escala: vida < 1e6 ? 0.75 : 1 });
    g.rastro.length = 0;
    g.cabeca.setVisible(true).setScale(g.escala);
    g.gomos.forEach((s, i) => s.setVisible(true).setScale(g.escala * (1 - i * 0.11)));
  }

  avancar(dt, n, atributos) {
    const { jogador, efeitos } = this.cena;
    this.nivel = n;
    this.relogio += dt;
    const adultas = this.enguias.filter((g) => g.viva && g.vida > 1e6).length;
    if (adultas < n.enguias) this.soltar(jogador.x, jogador.y, Math.random() * 6.28, 1e9);
    for (const f of this.nascer.splice(0)) {
      if (this.enguias.filter((g) => g.viva && g.vida < 1e6).length >= n.filhotes) break;
      this.soltar(f.x, f.y, f.a, this.dados.vidaDoFilhote * this.cena.atributos.aliados);
      efeitos.anim('respingo', 5, f.x, f.y, { duracao: 0.25, camada: 13 });
    }
    for (const g of this.enguias) if (g.viva) this.nadar(g, dt, n, atributos);
  }

  nadar(g, dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    if ((g.vida -= dt) <= 0) { this.recolher(g); return; }
    const longe = Math.hypot(jogador.x - g.x, jogador.y - g.y) > dados.visao + 60;
    if ((g.busca -= dt) <= 0 || !g.alvo?.vivo) {
      g.busca = 0.35;
      // Prefere quem não mordeu há pouco, para atravessar a horda em vez de girar no mesmo lugar.
      const perto = longe ? [] : horda.maisProximos(g.x, g.y, 110, 8).filter((e) => (g.ferida.get(e) ?? 0) < this.relogio);
      g.alvo = perto[Math.floor(Math.random() * Math.min(4, perto.length))] ?? null;
    }
    const alvo = g.alvo ?? { x: jogador.x + Math.cos(this.relogio * 2 + g.a) * 40, y: jogador.y + Math.sin(this.relogio * 2 + g.a) * 40 };
    const quer = Math.atan2(alvo.y - g.y, alvo.x - g.x) + Math.sin(this.relogio * 9 + g.escala * 5) * 0.35;
    const giro = Math.atan2(Math.sin(quer - g.a), Math.cos(quer - g.a));
    g.a += Math.max(-dados.curva * dt, Math.min(dados.curva * dt, giro));
    const v = dados.velocidade * (longe ? 1.8 : 1);
    g.x += Math.cos(g.a) * v * dt;
    g.y += Math.sin(g.a) * v * dt;
    g.rastro.unshift(g.x, g.y);
    g.rastro.length = Math.min(g.rastro.length, dados.partes * RASTRO * 2);
    horda.noCirculo(g.x, g.y, dados.alcance * atributos.area, (e) => {
      if ((g.ferida.get(e) ?? 0) > this.relogio) return;
      g.ferida.set(e, this.relogio + dados.intervalo * atributos.recarga);
      if (e.molhado > 0 && this.nascer.length < 3) this.nascer.push({ x: g.x, y: g.y, a: g.a + (Math.random() < 0.5 ? 1.4 : -1.4) });
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      horda.prender(e, dados.trava);
      cena.danificar(e, n.dano * (g.escala < 1 ? 0.6 : 1) * atributos.dano, 'enguias', g.x, g.y, 0);
      if (Math.random() < 0.4) efeitos.raio(g.x, g.y, e.x, e.y - 4, 0x9ac0ff, 0.1);
      tocar('enguias', { x: g.x, y: g.y });
    });
    if (g.ferida.size > 60) g.ferida.clear();
  }

  recolher(g) {
    g.viva = false;
    g.cabeca.setVisible(false);
    for (const s of g.gomos) s.setVisible(false);
    this.cena.efeitos.anim('respingo', 5, g.x, g.y, { duracao: 0.2, camada: 12 });
  }

  desenhar(tempo) {
    const q = Math.floor(tempo * 10) % 2;
    for (const g of this.enguias) {
      if (!g.viva) continue;
      g.cabeca.setFrame(q).setRotation(g.a).setFlipY(Math.cos(g.a) < 0).setPosition(Math.round(g.x), Math.round(g.y));
      g.gomos.forEach((s, i) => {
        const k = Math.min(g.rastro.length - 2, (i + 1) * RASTRO * 2 * g.escala & ~1);
        if (k >= 0) s.setFrame(2 + ((q + i) % 2)).setPosition(Math.round(g.rastro[k]), Math.round(g.rastro[k + 1]));
      });
    }
  }
}
