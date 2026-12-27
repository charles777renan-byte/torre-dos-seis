import { EFEITOS } from '../dados/equipamentos.js';
import { tocar } from '../sistemas/som.js';

const BOMBAS = 8;
const POCAS = 3;
const POR_QUADRO = 2; // quantas explosões cabem num quadro: as outras esperam o seguinte, e ninguém percebe
const LOGO = 0.06; // o corpo cai, e só então explode
const PERTO = 230; // só perto de você a explosão treme a tela
const AJUDA = 0xaee4ff; // o azul claro de tudo que é seu e não fere você
const PONTOS = 14; // pontos da volta que cura

/** As duas peças que a Forja deixa para qualquer herói: Cajado de Pavio e Manto de Fuligem. Quem guarda é Dons. */
export class PecasDaForja {
  constructor(cena, dons) {
    this.cena = cena;
    this.dons = dons;
    this.abates = 0;
    this.pronto = false; // o próximo a cair explode
    this.nesteQuadro = 0;
    const imagem = (textura, camada) => cena.add.image(0, 0, textura, 0).setDepth(camada).setVisible(false);
    this.chama = imagem('pavio_aceso', 20.5);
    this.bombas = Array.from({ length: BOMBAS }, () => ({ e: null, serie: 0, t: -1, x: 0, y: 0, alto: 0, parte: 1, sprite: imagem('pavio_aceso', 17.05) }));
    this.pocas = Array.from({ length: POCAS }, () => ({ t: 0, tique: 0, x: 0, y: 0, raio: 0, sprite: imagem('poca_fuligem', 9.15) }));
    this.curando = false;
    this.alvos = [];
    this.vizinhos = Array.from({ length: EFEITOS.pavio.vizinhos }, () => ({ e: null, longe: 0 }));
    this.quantos = 0;
    this.guardarAlvo = (e) => { if (!e.intocavel) this.alvos.push(e); };
    this.guardarVizinho = (e) => this.verVizinho(e);
    this.volta = cena.add.graphics().setDepth(9.25);
    this.desenhada = false;
  }

  // ---------- Cajado de Pavio ----------

  aoAbater(e) {
    if (!this.dons.efeitos.pavio) return;
    if (this.pronto) {
      this.pronto = false;
      this.acender(null, e.x, e.y, LOGO, 1);
    } else if (++this.abates >= EFEITOS.pavio.abates) {
      this.abates = 0;
      this.pronto = true;
      const { jogador } = this.cena;
      this.cena.efeitos.fagulhas('fogo', 9, jogador.x - jogador.olhar * 11, jogador.y - 22, 90);
      tocar('pavioCurto');
    }
  }

  /** Um pavio correndo, num inimigo vivo ou no lugar onde alguém caiu. Sem vaga, este não acende. */
  acender(e, x, y, tempo, parte) {
    for (const b of this.bombas) {
      if (b.t >= 0) continue;
      Object.assign(b, { e, serie: e?.serie ?? 0, t: tempo, x, y, alto: (e?.sprite?.displayHeight ?? 30) * 0.5 + 6, parte });
      return true;
    }
    return false;
  }

  queimarPavios(dt) {
    this.nesteQuadro = 0;
    for (const b of this.bombas) {
      if (b.t < 0) continue;
      // Caiu ou deu lugar a outro antes da hora: explode já, onde estava.
      if (b.e && (!b.e.vivo || b.e.serie !== b.serie)) { b.e = null; b.t = 0; }
      if (b.e) { b.x = b.e.x; b.y = b.e.y; }
      b.t = Math.max(0, b.t - dt);
      if (b.t > 0 || this.nesteQuadro >= POR_QUADRO) continue;
      this.nesteQuadro++;
      b.t = -1;
      b.e = null;
      this.explodir(b.x, b.y, b.parte);
    }
  }

  /** Primeiro anota, depois fere: ferir pode chamar outra busca na horda. */
  explodir(x, y, parte) {
    const dom = this.dons.efeitos.pavio;
    if (!dom) return;
    const d = EFEITOS.pavio;
    const { cena, alvos } = this;
    const raio = d.raio * cena.atuais.area * parte;
    const dano = this.dons.dano('pavio') * parte;
    alvos.length = 0;
    cena.horda.noCirculo(x, y, raio, this.guardarAlvo);
    for (const e of alvos) cena.danificar(e, e.elite || e.tipo.chefe ? dano : Math.max(dano, e.vidaMax * d.daVida * parte), 'peca_pavio', x, y, d.empurrao);
    alvos.length = 0;
    cena.efeitos.anim('barril_explode', 7, x, y, { escala: raio / 52, duracao: 0.4, camada: 16, eco: false });
    cena.efeitos.marcar('fogo', x, y, raio * 0.7);
    if (Math.hypot(x - cena.jogador.x, y - cena.jogador.y) < PERTO) cena.efeitos.tremer(1.6 * parte, 110);
    tocar('pavioEstoura', { x, y, v: parte, tom: parte < 1 ? 1.2 : 1 });
    if (dom.segunda && parte === 1) this.acenderVizinhos(x, y, raio);
  }

  /** Os três de pé mais perto dali ficam com o pavio aceso. As explosões deles não acendem mais ninguém. */
  acenderVizinhos(x, y, raio) {
    const d = EFEITOS.pavio;
    this.quantos = 0;
    this.deX = x;
    this.deY = y;
    this.cena.horda.noCirculo(x, y, raio * d.alcanca, this.guardarVizinho);
    for (let i = 0; i < this.quantos; i++) {
      const { e } = this.vizinhos[i];
      this.acender(e, e.x, e.y, d.pavio + i * d.entre, d.menor); // um depois do outro: dá para contar
      this.vizinhos[i].e = null;
    }
  }

  verVizinho(e) {
    if (!e.vivo || e.intocavel || e.suspenso || e.tipo.chefe) return;
    const { vizinhos } = this;
    const longe = Math.hypot(e.x - this.deX, e.y - this.deY);
    let vaga = this.quantos < vizinhos.length ? vizinhos[this.quantos] : null;
    if (vaga) this.quantos++;
    else {
      vaga = vizinhos[0];
      for (const v of vizinhos) if (v.longe > vaga.longe) vaga = v;
      if (vaga.longe <= longe) return;
    }
    vaga.e = e;
    vaga.longe = longe;
  }

  // ---------- Manto de Fuligem ----------

  /** Um golpe entrou: a poça nasce onde você estava. Com as três acesas, a mais velha dá a vez. */
  aoSofrer(x, y) {
    if (!this.dons.efeitos.fuligem) return;
    const d = EFEITOS.fuligem;
    let p = this.pocas[0];
    for (const q of this.pocas) if (q.t < p.t) p = q;
    Object.assign(p, { x, y, t: d.dura, tique: d.ritmo / 2, raio: d.raio * this.cena.atuais.area });
    p.sprite.setPosition(Math.round(x), Math.round(y)).setScale(p.raio / 44).setVisible(true);
    this.cena.efeitos.fagulhas('fogo', 6, x, y, 110);
    tocar('cascaQuente', { x, y });
  }

  ferver(dt) {
    const d = EFEITOS.fuligem;
    const dom = this.dons.efeitos.fuligem;
    const { cena, alvos } = this;
    const { jogador } = cena;
    this.curando = false;
    for (const p of this.pocas) {
      if (p.t <= 0) continue;
      p.t -= dt;
      if (p.t <= 0 || !dom) { p.t = 0; p.sprite.setVisible(false); continue; }
      if (dom.segunda && Math.hypot(p.x - jogador.x, p.y - jogador.y) <= p.raio + d.perto) this.curando = true;
      if ((p.tique -= dt) > 0) continue;
      p.tique += d.ritmo;
      const dano = this.dons.dano('fuligem');
      alvos.length = 0;
      cena.horda.noCirculo(p.x, p.y, p.raio, this.guardarAlvo);
      for (const e of alvos) cena.danificar(e, dano, 'peca_fuligem', p.x, p.y, 0);
    }
    alvos.length = 0;
    if (this.curando) cena.curarPontos(d.cura * dt); // duas poças juntas não curam em dobro
  }

  // ---------- A cada quadro ----------

  avancar(dt) {
    this.queimarPavios(dt);
    this.ferver(dt);
  }

  /** O que ficou no chão é do andar que passou. */
  limpar() {
    for (const b of this.bombas) { b.t = -1; b.e = null; }
    for (const p of this.pocas) { p.t = 0; p.sprite.setVisible(false); }
    this.curando = false;
  }

  desenhar(tempo) {
    const { jogador } = this.cena;
    const passo = Math.floor(tempo * 12);
    // A chama fica do lado de trás, na altura do ombro: não cobre o rosto nem o que vem pela frente.
    if (this.pronto) this.chama.setPosition(Math.round(jogador.x - jogador.olhar * 11), Math.round(jogador.y - 20 + Math.sin(tempo * 5) * 1.5)).setFrame(passo % 4).setVisible(true);
    else if (this.chama.visible) this.chama.setVisible(false);
    for (let i = 0; i < BOMBAS; i++) {
      const { t, e, x, y, alto, sprite } = this.bombas[i];
      if (t >= 0 && e) sprite.setPosition(Math.round(x), Math.round(y - alto - (e.sobe ?? 0))).setFrame((passo + i) % 4).setVisible(true);
      else if (sprite.visible) sprite.setVisible(false);
    }
    this.desenharPocas(tempo);
  }

  desenharPocas(tempo) {
    if (this.desenhada) { this.volta.clear(); this.desenhada = false; }
    const cura = this.dons.efeitos.fuligem?.segunda;
    for (let i = 0; i < POCAS; i++) {
      const p = this.pocas[i];
      if (p.t <= 0) continue;
      p.sprite.setFrame(Math.floor(tempo * 6 + i) % 4).setVisible(p.t > 0.6 || Math.floor(tempo * 14) % 2 === 0); // pisca antes de sumir, como todo fogo seu
      if (!cura) continue;
      // Até onde vai a cura: pontos que giram, mais vivos com você dentro.
      this.desenhada = true;
      const r = p.raio + EFEITOS.fuligem.perto;
      this.volta.fillStyle(AJUDA, this.curando ? 1 : 0.7);
      for (let k = 0; k < PONTOS; k++) {
        const a = (k / PONTOS) * Math.PI * 2 + tempo * 0.5;
        this.volta.fillRect(Math.round(p.x + Math.cos(a) * r) - 1, Math.round(p.y + Math.sin(a) * r) - 1, 3, 3);
      }
    }
  }
}
