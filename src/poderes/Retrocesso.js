import { Poder } from './Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';

const COR_DO_FIO = 0xb8f0e4;

const { fundo } = CONTRASTE;

/** Vento + Tempo: guarda por onde cada inimigo passou e faz a horda desandar o caminho. */
export class Retrocesso extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 1.2;
    this.amostra = 0;
    this.trilhas = new Map(); // inimigo → { serie, pontos: [x, y, ...] do mais novo ao mais velho }
    this.voltando = [];
    this.fios = this.risco(fundo);
    this.vultos = Array.from({ length: 40 }, () => this.imagem('arte', 'ponto', fundo + 0.02).setTintMode(Phaser.TintModes.FILL).setTint(COR_DO_FIO));
  }

  medidor() { return this.voltando.length ? 1 : Math.max(0, 1 - Math.max(0, this.espera) / this.dados.recarga); }

  lembrar() {
    const { dados } = this;
    for (const e of this.cena.horda.vivos) {
      if (!e.vivo || e.tipo.chefe || e.suspenso) continue;
      let t = this.trilhas.get(e);
      if (!t) this.trilhas.set(e, t = { serie: 0, pontos: [] });
      const p = t.pontos;
      // Outro inimigo no mesmo lugar da memória, ou um salto pelo mapa: a trilha recomeça.
      if (t.serie !== e.serie || (p.length && Math.hypot(p[0] - e.x, p[1] - e.y) > dados.salto)) { t.serie = e.serie; p.length = 0; }
      p.unshift(e.x, e.y);
      if (p.length > dados.lembra * 2) p.length = dados.lembra * 2;
    }
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    if ((this.amostra -= dt) <= 0) { this.amostra = dados.amostra; this.lembrar(); }
    if (this.voltando.length) this.desandar(dt, n, atributos);
    if (this.espera > 0) return;
    const raio = n.raio * atributos.area;
    const perto = [];
    horda.noCirculo(jogador.x, jogador.y, raio, (e) => perto.push(e));
    const chefe = perto.some((e) => e.tipo.chefe);
    if (perto.length < dados.minimo && !chefe) return;
    this.espera = dados.recarga * atributos.recarga;
    cena.efeitos.anim('rebobina', 6, jogador.x, jogador.y, { escala: raio / 85, duracao: 0.6, camada: fundo - 0.05, seguir: jogador, eco: false });
    tocar('retrocesso');
    for (const e of perto) {
      if (e.tipo.chefe) { cena.danificar(e, n.dano * atributos.dano, 'retrocesso', jogador.x, jogador.y, 0); continue; }
      const p = this.trilhas.get(e);
      const pontos = p && p.serie === e.serie ? [e.x, e.y, ...p.pontos] : [e.x, e.y];
      let total = 0;
      for (let i = 2; i < pontos.length; i += 2) total += Math.hypot(pontos[i] - pontos[i - 2], pontos[i + 1] - pontos[i - 1]);
      if (!horda.suspender(e)) continue;
      this.voltando.push({ e, serie: e.serie, pontos, total, t: 0 });
    }
    this.provar(this.voltando.length);
  }

  desandar(dt, n, atributos) {
    const { cena, dados } = this;
    const { horda } = cena;
    const fim = [];
    this.voltando = this.voltando.filter((v) => {
      if (!v.e.vivo || v.e.serie !== v.serie) return false;
      v.t += dt / dados.demora;
      const [x, y] = this.noCaminho(v.pontos, v.total * Math.min(1, v.t));
      v.e.x = x;
      v.e.y = y;
      if (v.t < 1) return true;
      fim.push(v);
      return false;
    });
    for (const v of fim) {
      horda.soltar(v.e);
      horda.prender(v.e, n.para);
      const parte = Math.max(dados.menor, Math.min(dados.maior, v.total / 100));
      cena.danificar(v.e, n.dano * parte * atributos.dano, 'retrocesso', v.e.x, v.e.y, 0);
    }
  }

  noCaminho(p, quanto) {
    for (let i = 2; i < p.length; i += 2) {
      const d = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
      if (quanto <= d) { const k = d ? quanto / d : 0; return [p[i - 2] + (p[i] - p[i - 2]) * k, p[i - 1] + (p[i + 1] - p[i - 1]) * k]; }
      quanto -= d;
    }
    return p.slice(-2);
  }

  desenhar() {
    const g = this.fios.clear().setVisible(this.voltando.length > 0);
    for (const v of this.voltando.slice(0, 60)) {
      g.lineStyle(2, COR_DO_FIO, 1 - v.t * 0.6).beginPath().moveTo(v.pontos[0], v.pontos[1]);
      for (let i = 2; i < v.pontos.length; i += 2) g.lineTo(v.pontos[i], v.pontos[i + 1]);
      g.strokePath();
    }
    // O vulto de cada um fica um passo atrás, no ponto em que ele estava.
    this.vultos.forEach((s, i) => {
      const v = this.voltando[i];
      s.setVisible(Boolean(v?.e.vivo));
      if (!v?.e.vivo) return;
      const { sprite } = v.e;
      const [x, y] = this.noCaminho(v.pontos, v.total * Math.max(0, Math.min(1, v.t) - 0.22));
      s.setTexture(sprite.texture.key, sprite.frame.name).setPosition(Math.round(x + sprite.x - v.e.x), Math.round(y + sprite.y - v.e.y)).setFlipX(sprite.flipX).setScale(sprite.scaleX, sprite.scaleY).setAlpha(0.6 * (1 - v.t * 0.5));
    });
  }

  destruir() {
    for (const v of this.voltando) if (v.e.serie === v.serie) this.cena.horda.soltar(v.e);
    super.destruir();
  }
}
