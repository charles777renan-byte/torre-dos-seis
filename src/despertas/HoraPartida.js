import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Instante Zero desperto: quando o tempo volta, o círculo se parte em outros três. */
export class HoraPartida extends forma(Poder, 'instante') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.4;
    this.circulos = Array.from({ length: 1 + this.forma.partes }, () => ({ falta: 0, dura: 1, x: 0, y: 0, raio: 0, parte: 1, presos: new Map(), face: this.imagem('hora_partida', 0, 3.7), aro: this.imagem('hora_aro', 0, CONTRASTE.nitida) }));
  }

  medidor() { const c = this.circulos[0]; return c.falta > 0 ? c.falta / c.dura : 0; }

  abrir(c, x, y, raio, dura, parte) {
    Object.assign(c, { x, y, raio, dura, falta: dura, parte });
    this.cena.efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.3, camada: 13 });
    tocar('instante', c);
  }

  avancar(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.espera -= dt;
    const [maior] = this.circulos;
    if (this.espera <= 0 && this.circulos.every((c) => c.falta <= 0)) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, dados.alcance, n.raio * 0.7);
      if (alvo) {
        const dura = n.dura * atributos.efeitos;
        this.espera = dados.recarga * atributos.recarga + dura;
        this.abrir(maior, alvo.x, alvo.y, n.raio * atributos.area, dura, 1);
      }
    }
    for (const c of this.circulos) if (c.falta > 0) this.parar(c, dt, n, atributos);
  }

  parar(c, dt, n, atributos) {
    const { cena } = this;
    const { horda } = cena;
    horda.noCirculo(c.x, c.y, c.raio, (e) => {
      horda.prender(e, 0.1);
      if (e.tipo.chefe) return; // chefes só ficam lentos, e levam o dano na hora
      e.foraDoTempo = true;
      c.presos.set(e, e.serie);
    });
    for (const p of cena.projeteis.ativos) {
      if (Math.hypot(p.x - c.x, p.y - c.y) > c.raio) continue;
      p.x -= p.vx * dt;
      p.y -= p.vy * dt;
      p.vida += dt;
    }
    if ((c.falta -= dt) <= 0) this.soltar(c, n, atributos);
  }

  soltar(c, n, atributos) {
    const { cena, dados } = this;
    const { efeitos, horda } = cena;
    c.falta = 0;
    efeitos.anim('hora_cacos', 7, c.x, c.y, { escala: c.raio / 80, duracao: 0.6, camada: CONTRASTE.nitida, eco: false });
    efeitos.tremer(c.parte === 1 ? 3 : 1.5, 180);
    cena.projeteis.apagarNoCirculo(c.x, c.y, c.raio);
    tocar('instanteFim', c);
    const chefes = [];
    horda.noCirculo(c.x, c.y, c.raio, (e) => { if (e.tipo.chefe) chefes.push(e); });
    const presos = [...c.presos];
    c.presos.clear();
    for (const [e, serie] of presos) {
      if (!e.vivo || e.serie !== serie) continue;
      const guardado = e.acumulado;
      e.foraDoTempo = false;
      e.acumulado = 0;
      if (guardado > 0) cena.descontar(e, guardado);
      if (e.vivo && guardado > 0) cena.danificar(e, guardado * dados.juros * cena.herancas.forca('instante', e), 'instante', c.x, c.y, 0, true);
      if (e.vivo) this.ferir(e, n.dano * c.parte, atributos, c.x, c.y, 60);
    }
    for (const e of chefes) this.ferir(e, n.dano * c.parte, atributos, c.x, c.y);
    if (c.parte === 1) this.partir(c, atributos);
  }

  /** Três círculos menores, cada um num grupo diferente. */
  partir(c, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    const usados = [];
    const lista = horda.maisProximos(jogador.x, jogador.y, f.alcance, 60);
    for (const menor of this.circulos.slice(1)) {
      const e = lista.find((q) => usados.every((u) => Math.hypot(u.x - q.x, u.y - q.y) > f.espaco * atributos.area));
      if (!e) break;
      usados.push(e);
      this.abrir(menor, e.x, e.y, c.raio * f.menor, f.dura * atributos.efeitos, f.parte);
      cena.efeitos.corte(c.x, c.y, e.x, e.y, 0xb8e4ff, 0.3, 3);
    }
  }

  desenhar(tempo) {
    for (const c of this.circulos) {
      const ha = c.falta > 0;
      c.face.setVisible(ha);
      c.aro.setVisible(ha);
      if (!ha) continue;
      const fim = c.falta < 0.4 && Math.floor(tempo * 16) % 2;
      // O ponteiro anda aos trancos, e as rachaduras crescem até o fim.
      const q = Math.min(3, Math.floor((1 - c.falta / c.dura) * 4));
      c.face.setPosition(Math.round(c.x), Math.round(c.y)).setFrame(q).setScale(c.raio / 80).setAlpha(fim ? 0.95 : 0.7);
      c.aro.setPosition(Math.round(c.x), Math.round(c.y)).setScale(c.raio / 80);
    }
  }

  destruir() {
    for (const c of this.circulos) for (const [e, serie] of c.presos) if (e.serie === serie) { e.foraDoTempo = false; if (e.vivo && e.acumulado > 0) { const d = e.acumulado; e.acumulado = 0; this.cena.descontar(e, d); } }
    super.destruir();
  }
}
