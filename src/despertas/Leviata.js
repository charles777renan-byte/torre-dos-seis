import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { fita, lembrar } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;
const PASSO = 5; // de quantos em quantos pontos o corpo morde

/** Enguias de Raio despertas: uma serpente só, em que o corpo inteiro fere e a mordida corre por quem está molhado. */
export class Leviata extends forma(Poder, 'enguias') {
  constructor(cena, dados) {
    super(cena, dados);
    this.corpo = this.risco(nitida - 0.01);
    this.cabeca = this.imagem('leviata', 0, nitida);
    this.rastro = [];
    this.x = null;
    this.y = 0;
    this.a = Math.random() * 6.28;
    this.busca = 0;
    this.alvo = null;
    this.arcos = []; // quem foi mordido e espera o fim da busca
  }

  medidor() { return Math.min(1, this.rastro.length / 2 / this.forma.corpo); }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    if (this.x === null) { this.x = jogador.x; this.y = jogador.y; tocar('enguias'); }
    const longe = Math.hypot(jogador.x - this.x, jogador.y - this.y) > dados.visao + 60;
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo) {
      this.busca = 0.5;
      const perto = longe ? [] : horda.maisProximos(this.x, this.y, 170, 14).filter((e) => (this.marcas.get(e) ?? 0) < this.relogio);
      this.alvo = perto[Math.floor(Math.random() * perto.length)] ?? null;
    }
    const alvo = this.alvo ?? { x: jogador.x + Math.cos(this.relogio * 1.6) * 80, y: jogador.y + Math.sin(this.relogio * 1.6) * 60 };
    const quer = Math.atan2(alvo.y - this.y, alvo.x - this.x) + Math.sin(this.relogio * 6) * 0.4;
    const giro = Math.atan2(Math.sin(quer - this.a), Math.cos(quer - this.a));
    this.a += Math.max(-f.curva * dt, Math.min(f.curva * dt, giro));
    const v = f.velocidade * (longe ? 1.8 : 1) * dt;
    this.x += Math.cos(this.a) * v;
    this.y += Math.sin(this.a) * v;
    lembrar(this.rastro, this.x, this.y, f.corpo);
    this.morder(this.x, this.y, f.mordida * atributos.area, 1, n, atributos);
    for (let i = PASSO; i * 2 < this.rastro.length; i += PASSO) this.morder(this.rastro[i * 2], this.rastro[i * 2 + 1], f.meia * atributos.area, 0.7, n, atributos);
    if (this.marcas.size > 200) this.marcas.clear();
    for (const p of this.arcos.splice(0)) this.saltar(p, n, atributos);
  }

  morder(x, y, raio, parte, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos } = cena;
    horda.noCirculo(x, y, raio, (e) => {
      if (!this.pode(e, f.intervalo * atributos.recarga)) return;
      if (parte === 1 && e.molhado > 0 && this.arcos.length < 2) this.arcos.push({ x: e.x, y: e.y, de: e });
      horda.molhar(e, dados.tempoMolhado, dados.molha / 100);
      horda.prender(e, dados.trava);
      this.ferir(e, n.dano * 1.9 * parte, atributos, x, y, 40);
      if (parte === 1) { efeitos.anim('mordida_agua', 5, e.x, e.y - 4, { duracao: 0.26, camada: nitida, eco: false, escala: 1.4 }); tocar('enguias', { x, y }); }
    });
  }

  /** O raio da mordida procura os molhados em volta. */
  saltar({ x, y, de }, n, atributos) {
    const { cena, forma: f } = this;
    const perto = cena.horda.maisProximos(x, y, f.alcanceDoArco * atributos.area, f.arcos * 4).filter((e) => e !== de && e.molhado > 0).slice(0, f.arcos);
    for (const e of perto) {
      cena.efeitos.raio(x, y - 4, e.x, e.y - 4, 0xffe14a, 0.16, 2, true);
      this.ferir(e, n.dano * 1.9 * f.parteDoArco, atributos, x, y);
    }
  }

  desenhar(tempo) {
    const g = this.corpo.clear().setVisible(this.x !== null);
    if (this.x === null) return;
    const { rastro } = this;
    const { meia } = this.forma;
    const pontos = rastro.length / 2;
    // Barbatanas de raio, alternadas dos dois lados, por baixo do corpo.
    for (let i = 4; i < pontos - 4; i += 4) {
      const [x, y, px, py] = [rastro[i * 2], rastro[i * 2 + 1], rastro[i * 2 - 4], rastro[i * 2 - 3]];
      const d = Math.hypot(px - x, py - y) || 1;
      const larg = meia * (1 - i / pontos) ** 0.7;
      const [nx, ny] = [-(py - y) / d, (px - x) / d];
      const pulsa = 5 + 3 * Math.sin(tempo * 9 - i * 0.5);
      for (const s of [-1, 1]) g.fillStyle(0xffe14a, 1).fillTriangle(x + nx * s * larg * 0.7, y + ny * s * larg * 0.7, x + ((px - x) / d) * 8, y + ((py - y) / d) * 8, x + nx * s * (larg + pulsa) - ((px - x) / d) * 6, y + ny * s * (larg + pulsa) - ((py - y) / d) * 6);
    }
    fita(g, rastro, meia, [[1, 0x101c4a], [0.82, 0x2458b8], [0.52, 0x4ab8f0], [0.2, 0xdffaff]]);
    for (let i = 3; i < pontos; i += 3) if ((i / 3 + Math.floor(tempo * 14)) % 4 < 2) { const l = Math.max(2, Math.round(5 * (1 - i / pontos))); g.fillStyle(0xfff6a0, 1).fillRect(Math.round(rastro[i * 2] - l / 2), Math.round(rastro[i * 2 + 1] - l / 2), l, l); }
    this.cabeca.setVisible(true).setFrame(Math.floor(tempo * 6) % 2).setRotation(this.a).setFlipY(Math.cos(this.a) < 0).setPosition(Math.round(this.x), Math.round(this.y));
  }
}
