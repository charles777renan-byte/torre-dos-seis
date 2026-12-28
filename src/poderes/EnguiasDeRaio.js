import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita, lembrar } from './tracos.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 12;
const CORPO = 30; // pontos do rastro que viram corpo

const { nitida } = CONTRASTE;

/** Raio + Água: enguias que encharcam e, ao morder quem já está encharcado, se dividem. */
export class EnguiasDeRaio extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.enguias = Array.from({ length: MAXIMO }, () => ({
      cabeca: this.imagem('enguia_grande', 0, nitida),
      viva: false, rastro: [], x: 0, y: 0,
    }));
    this.corpos = this.risco(nitida - 0.01);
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
    if (this.enguias.filter((g) => g.viva && g.vida < 1e6).length >= 8) this.provar(dt);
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
    lembrar(g.rastro, g.x, g.y, CORPO);
    horda.noCirculo(g.x, g.y, dados.alcance * atributos.area, (e) => {
      if ((g.ferida.get(e) ?? 0) > this.relogio) return;
      g.ferida.set(e, this.relogio + dados.intervalo * atributos.recarga);
      if (e.molhado > 0 && this.nascer.length < 3) this.nascer.push({ x: g.x, y: g.y, a: g.a + (Math.random() < 0.5 ? 1.4 : -1.4) });
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      horda.prender(e, dados.trava);
      cena.danificar(e, n.dano * (g.escala < 1 ? 0.6 : 1) * atributos.dano, 'enguias', g.x, g.y, 0);
      if (Math.random() < 0.4) efeitos.anim('mordida_agua', 5, e.x, e.y - 4, { duracao: 0.26, camada: nitida, eco: false, escala: efeitos.apertado ? 0.6 : 1 });
      tocar('enguias', { x: g.x, y: g.y });
    });
    if (g.ferida.size > 60) g.ferida.clear();
  }

  recolher(g) {
    g.viva = false;
    g.cabeca.setVisible(false);
    this.cena.efeitos.anim('respingo', 5, g.x, g.y, { duracao: 0.2, camada: 12 });
  }

  desenhar(tempo) {
    const q = Math.floor(tempo * 10) % 2;
    const tela = this.corpos.clear().setVisible(true);
    for (const g of this.enguias) {
      if (!g.viva) continue;
      g.cabeca.setFrame(q).setRotation(g.a).setFlipY(Math.cos(g.a) < 0).setPosition(Math.round(g.x), Math.round(g.y));
      fita(tela, g.rastro, 8.4 * g.escala, [[1, 0x1f3274], [0.74, 0x3aa6e8], [0.4, 0x8fd8ff]]);
      // A carga corre do rabo para a cabeça.
      for (let i = 2; i * 2 < g.rastro.length; i++) if ((i + Math.floor(tempo * 30)) % 7 < 3) tela.fillStyle(0xffe14a, 1).fillRect(Math.round(g.rastro[i * 2]) - 1, Math.round(g.rastro[i * 2 + 1]) - 1, 3, 3);
    }
  }
}
