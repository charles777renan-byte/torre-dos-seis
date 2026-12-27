import { Fera } from './Fera.js';
import { pinheiroEm } from '../arte/urso.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, hypot, min, sign, random, PI } = Math;
const TAU = PI * 2;
const ENTRE_CORRIDAS = 0.2;
const CORPO_NO_BLOCO = 16; // o quanto do corpo os blocos seguram: maior que o vão entre dois deles
const CAINDO = 0.35; // segundos em que o pedaço do teto aparece antes de bater
const DO_ALTO = 230;
const PASSO_DE_LADO = 90; // px/s que um bloco no caminho o empurra

/** Levanta paredes de gelo e corre através delas. Atrás de um bloco, quem cai é ele. */
export class Urso extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.fila = [...this.dados.abertura];
    this.corridas = 0; // investidas que ainda faltam na sequência
    this.barrado = null; // o bloco que a faixa mostrou no caminho
    this.fase = 0;
    this.gelos = Array.from({ length: this.dados.teto.quantidade }, () => ({ alvo: null, sprite: cena.add.image(0, 0, 'arte', 'bloco_1').setOrigin(0.5, 1).setVisible(false) }));
    if (this.e) this.pinheiro = cena.add.image(0, 0, 'arte', 'urso_pinheiro_0').setOrigin(0.5, 1).setVisible(false);
  }

  /** Na patada dupla, a pose recomeça para a segunda. */
  quadroDoAtaque() {
    const { aviso, dupla } = this.dados.patada;
    const t = this.tempoDePose;
    if (this.tombada > 0 || this.ultimo !== 'patada' || !this.dupla || t < aviso + 0.25) return super.quadroDoAtaque();
    this.tempoDePose -= dupla.depois;
    const q = super.quadroDoAtaque();
    this.tempoDePose = t;
    return q;
  }

  /** Os dois primeiros ataques são sempre os mesmos: a parede sobe, e ele corre contra ela. */
  atacar() {
    if (this.fila.length) this.fazer(this.fila.shift());
    else super.atacar();
  }

  opcoes() {
    const { dados, e, cena: { jogador, barreiras } } = this;
    const d = hypot(jogador.x - e.x, jogador.y - e.y);
    return super.opcoes().filter((id) => (id === 'patada' ? d <= dados.patada.ate
      : id === 'investida' ? d > dados.investida.desde
        : id === 'muro' ? (barreiras?.quantos ?? 0) >= dados.muro.minimo : true));
  }

  avancar(dt) {
    super.avancar(dt);
    const { e, cena } = this;
    if (this.chegando > 0 || this.arranque || !cena.barreiras?.quantos) return;
    // Ele não cabe entre dois blocos: andando, contorna ou fica atrás deles.
    const p = (this.lugar ??= { x: 0, y: 0 });
    p.x = e.x;
    p.y = e.y;
    if (!cena.barreiras.desviar(p, CORPO_NO_BLOCO)) return;
    const d = hypot(p.x - e.x, p.y - e.y) || 1;
    const passo = min(d, PASSO_DE_LADO * dt) / d;
    e.x += (p.x - e.x) * passo;
    e.y += (p.y - e.y) * passo;
  }

  // Ataques

  patada() {
    const n = this.dados.patada;
    this.cena.dicas?.mostrar('patada');
    const angulo = this.anguloDaHeroina();
    this.golpear(angulo);
    this.dupla = this.parteDaVida < n.dupla.vida;
    if (!this.dupla) { this.parar(n.aviso + 0.45); return; }
    // A segunda vem girada para o lado em que você está quando ela aparece.
    this.marcar(n.dupla.depois, () => {
      const a = this.anguloDaHeroina();
      this.golpear(angulo + (sign(sin(a - angulo)) || 1) * n.dupla.giro);
    });
    this.parar(n.aviso + n.dupla.depois + 0.45);
  }

  golpear(angulo) {
    const { e, cena } = this;
    const n = this.dados.patada;
    e.sprite.flipX = cos(angulo) < 0;
    this.perigo({ forma: 'leque', x: e.x, y: e.y, raio: n.raio, angulo, abertura: n.abertura, aviso: n.aviso, dano: n.dano, aoDisparar: () => {
      cena.efeitos.tremer(4, 200);
      cena.efeitos.fagulhas('gelo', 10, e.x + cos(angulo) * 60, e.y + sin(angulo) * 60, 110);
      this.erguerArco(angulo);
    } });
  }

  /** Quatro blocos em arco. Você passa entre eles; ele não. */
  erguerArco(angulo) {
    const { e } = this;
    const n = this.dados.patada;
    let subiu = false;
    for (let i = 0; i < n.blocos; i++) {
      const a = angulo + (i - (n.blocos - 1) / 2) * (n.passo / n.longe);
      subiu = this.erguer(e.x + cos(a) * n.longe, e.y + sin(a) * n.longe) || subiu;
    }
    if (subiu) tocar('blocoErgue', e);
  }

  erguer(x, y) {
    const { e, cena } = this;
    if (hypot(x - e.x, y - e.y) < this.dados.raio + 24) return false; // não embaixo dele
    if (!cena.barreiras?.erguer(x, y)) return false;
    cena.efeitos.fagulhas('gelo', 4, x, y + 6, 70);
    return true;
  }

  investida() {
    const n = this.dados.investida;
    this.corridas = this.parteDaVida < n.seguidas.vida ? n.seguidas.vezes : 1;
    this.disparar();
  }

  /** A faixa mostra a corrida inteira: até o bloco, se houver um no caminho, ou mais longe, se ela terminar no gelo. */
  disparar() {
    const { e, cena } = this;
    const { chao, barreiras } = cena;
    const n = this.dados.investida;
    const a = this.anguloDaHeroina();
    const vx = cos(a);
    const vy = sin(a);
    const meia = n.largura / 2;
    const liso = chao?.em(e.x + vx * n.distancia, e.y + vy * n.distancia + 6) === 'gelo';
    let corre = n.distancia + (liso ? n.noGelo : 0) - meia; // o focinho para onde a faixa termina
    const b = barreiras?.blocoNaLinha(e.x, e.y, e.x + vx * corre, e.y + vy * corre, n.largura);
    this.barrado = b?.bloco ?? null;
    if (b) corre *= b.t;
    const tempo = corre / n.velocidade;
    if (b) barreiras.manter(b.bloco, n.aviso + tempo + 0.3);
    this.corridas--;
    this.tempoDePose = 0;
    e.sprite.flipX = vx < 0;
    const fim = corre + meia;
    this.perigo({ forma: 'faixa', x: e.x, y: e.y, x2: e.x + vx * fim, y2: e.y + vy * fim, largura: n.largura, aviso: n.aviso, ativo: tempo, fraca: true, aoDisparar: () => {
      this.arranque = { vx: vx * n.velocidade, vy: vy * n.velocidade, t: tempo, raio: meia, dano: n.dano };
    } });
    this.parar(n.aviso + tempo + 0.35);
  }

  avancarArranque(dt) {
    const { e, arranque: r, cena } = this;
    // Um bloco que subiu no meio da corrida também o derruba.
    const b = cena.barreiras?.blocoNaLinha(e.x, e.y, e.x + r.vx * dt, e.y + r.vy * dt, this.dados.investida.largura);
    if (b) { this.bater(b.bloco); return; }
    super.avancarArranque(dt);
    if (this.arranque) return;
    if (this.barrado?.vivo) { this.bater(this.barrado); return; }
    if (this.corridas > 0) this.marcar(ENTRE_CORRIDAS, () => { this.disparar(); tocar('chefe_investida', e); });
  }

  bater(bloco) {
    const { cena, e } = this;
    this.corridas = 0;
    this.barrado = null;
    cena.barreiras.derreter(bloco);
    this.tombar(this.dados.caido);
    cena.efeitos.anim('nova_gelo', 7, bloco.x, bloco.y, { escala: 0.6, duracao: 0.35 });
    tocar('ursoCai', e);
  }

  levantar() {
    super.levantar();
    tocar('roncoUrso', this.e);
  }

  teto() {
    const { cena, cena: { jogador, efeitos, horda } } = this;
    const n = this.dados.teto;
    const giro = random() * TAU;
    for (let i = 0; i < n.quantidade; i++) {
      const a = giro + (i / (n.quantidade - 1)) * TAU;
      const d = i && n.perto + random() * (n.longe - n.perto);
      this.gelos[i].alvo = this.perigo({ forma: 'circulo', x: jogador.x + cos(a) * d, y: jogador.y + sin(a) * d, raio: n.raio, aviso: n.aviso, atraso: i * n.intervalo, dano: n.dano, aoDisparar: (p) => {
        efeitos.fagulhas('gelo', 6, p.x, p.y, 90);
        efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: n.raio / 80, duracao: 0.28 });
        this.ferirComuns(n.horda, 'feras', p.x, p.y, (fn) => horda.noCirculo(p.x, p.y, p.raio, fn));
        if (i >= n.quantidade - n.blocos && this.erguer(p.x, p.y)) tocar('blocoErgue', p);
      } });
    }
    cena.efeitos.tremer(2, 700);
    this.parar(n.aviso + n.quantidade * n.intervalo + 0.2);
  }

  /** Os blocos dele desabam em ordem, do mais perto ao mais longe. */
  muro() {
    const { e, cena: { barreiras, efeitos } } = this;
    const n = this.dados.muro;
    const longe = (b) => hypot(b.x - e.x, b.y - e.y);
    const alvos = (barreiras?.blocos ?? []).filter((b) => b.vivo).sort((p, q) => longe(p) - longe(q)).slice(0, n.quantidade);
    alvos.forEach((b, i) => {
      barreiras.manter(b, n.aviso + i * n.intervalo + 0.5);
      this.perigo({ forma: 'circulo', x: b.x, y: b.y, raio: n.raio, aviso: n.aviso, atraso: i * n.intervalo, dano: n.dano, aoDisparar: (p) => {
        barreiras.derreter(b);
        efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: n.raio / 80, duracao: 0.3 });
        efeitos.tremer(2, 90);
      } });
    });
    this.parar(n.aviso + alvos.length * n.intervalo + 0.2);
  }

  /** Extra da segunda volta: um urro que se abre, com uma brecha perto de você. */
  rugido() {
    const { e, cena: { efeitos } } = this;
    const n = this.dados.rugido;
    const r0 = this.dados.raio;
    this.perigo({
      forma: 'anel', x: e.x, y: e.y, r0, velocidade: n.velocidade, espessura: n.espessura, brecha: n.brecha, aviso: n.aviso, dano: n.dano,
      angulo: this.anguloDaHeroina() + (random() * 2 - 1) * n.desvio, ativo: (n.alcance - r0) / n.velocidade, aoDisparar: () => efeitos.tremer(4, 500),
    });
    this.parar(n.aviso + 0.8);
  }

  // O pinheiro que congelou nas costas dele

  /** Perde galhos a cada fase. */
  get faseDoPinheiro() { return this.parteDaVida < this.dados.investida.seguidas.vida ? 2 : this.parteDaVida < this.dados.patada.dupla.vida ? 1 : 0; }

  desenhar() {
    const { e, pinheiro, cena } = this;
    if (!pinheiro) return;
    this.desenharQueda();
    const { sprite: s } = e;
    const p = e.vivo && pinheiroEm(e.quadro);
    pinheiro.setVisible(Boolean(p));
    const fase = this.faseDoPinheiro;
    if (fase > this.fase) {
      this.fase = fase;
      cena.efeitos.fagulhas('terra', 12, e.x, e.y - 40, 110); // galhos
      cena.efeitos.tremer(3, 260);
    }
    if (!p) return;
    pinheiro.setFrame(`urso_pinheiro_${this.fase}`).setPosition(s.x + (s.flipX ? -p.x : p.x), s.y + p.y).setFlipX(s.flipX).setDepth(s.depth + 1e-4);
    if (pinheiro.tintMode !== s.tintMode) pinheiro.setTintMode(s.tintMode);
    if (pinheiro.tintTopLeft !== s.tintTopLeft) pinheiro.setTint(s.tintTopLeft);
  }

  /** O gelo do teto despenca sobre cada círculo no fim do aviso. */
  desenharQueda() {
    for (const g of this.gelos) {
      const { alvo: p, sprite: s } = g;
      if (!p) continue;
      const falta = p.aviso - p.t;
      if (falta > CAINDO) continue;
      if (falta <= 0 || this.chegando > 0) { g.alvo = null; s.setVisible(false); continue; }
      const f = falta / CAINDO;
      s.setPosition(Math.round(p.x), Math.round(p.y + 12 - DO_ALTO * f)).setFlipY(true).setAlpha(min(1, (1 - f) * 4)).setDepth(21).setVisible(true);
    }
  }

  cair() {
    for (const g of this.gelos) g.sprite.destroy();
    this.gelos.length = 0;
    this.pinheiro?.destroy();
    this.pinheiro = null;
    super.cair();
    for (const b of this.cena.barreiras?.blocos ?? []) this.cena.barreiras.derreter(b, false); // o gelo era dele
    this.cena.efeitos.fagulhas('gelo', 24, this.e.x, this.e.y, 150);
  }
}
