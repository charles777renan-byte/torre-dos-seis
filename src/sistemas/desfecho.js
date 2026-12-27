import { DESFECHO } from '../dados/impacto.js';
import { caixaDe } from './restos.js';
import { opcoes } from './opcoes.js';
import { tocar } from './som.js';
import { TELA } from './tela.js';

const TAU = Math.PI * 2;
const limitar = (v, de, ate) => Math.max(de, Math.min(ate, v));
const suave = (f) => f * f * (3 - 2 * f);
const fraco = (cor, f) => (Math.round(((cor >> 16) & 255) * f) << 16) | (Math.round(((cor >> 8) & 255) * f) << 8) | Math.round((cor & 255) * f);
const DEITADA = 0.75; // a onda corre pelo chão, visto de cima e de lado
const ESTALO = 0.07; // o disco claro do estouro: curto e do tamanho dele, nunca a tela toda
const ESPALHA = 2.399; // o ângulo de ouro: raios e rachas nunca se alinham

/**
 * A queda do guardião: o corpo racha em luz, estoura, e a onda leva a horda. As cartas esperam por ela.
 * Enquanto dura, Jogo.update não chama avancar: o mundo está parado, nada fere ninguém e nenhuma regra passa por aqui.
 * O prêmio já foi dado e salvo em Mundo.derrotarChefe, antes do primeiro quadro.
 */
export class Desfecho {
  constructor(cena) {
    this.cena = cena;
    const { veu, raios, corpo, frente } = DESFECHO.camadas;
    this.veu = cena.add.rectangle(0, 0, TELA.width + 80, TELA.height + 80, DESFECHO.noite).setScrollFactor(0).setDepth(veu).setVisible(false);
    this.raios = cena.add.graphics().setDepth(raios);
    this.corpo = cena.add.image(0, 0, 'arte', 'golem_morte_0').setDepth(corpo).setVisible(false);
    this.frente = cena.add.graphics().setDepth(frente);
    this.olhar = { x: 0, y: 0 }; // quanto a tela sai do lugar para mostrar um guardião que caiu longe
    this.alvo = { x: 0, y: 0 };
    this.t = -1;
    this.chefe = null;
    this.estourou = false;
    this.onda = 0;
    this.terminou = -Infinity; // em tempo de partida
  }

  get ativo() { return this.t >= 0; }

  /** Devolve false quando não há cena: nas medições, quando já há uma, e na sala de testes, quando ele só foi retirado. */
  comecar(chefe) {
    const { cena } = this;
    const { e } = chefe;
    const quadro = e.visual?.morte?.[0];
    if (this.ativo || e.vivo || !quadro || cena.teste?.robo || cena.teste?.medicao) return false;
    this.t = 0;
    this.chefe = chefe;
    this.estourou = false;
    this.onda = 0;
    this.x = e.sprite.x;
    this.y = Math.round(e.y - 3 - (e.altura ?? 0) - (e.sobe ?? 0)); // a conta da Horda, e não o desenho: o Verme pode cair deitado, e aqui ele já está de pé
    this.pe = e.y;
    this.corpo.setTexture('arte', quadro).setFlipX(e.sprite.flipX).setScale(e.escala);
    // Se ele caiu na beira ou fora da tela, ela vai até lá. Meio passo para o lado não compensa.
    const { x, y } = this.naTela();
    const { folga } = DESFECHO;
    this.alvo.x = x - limitar(x, -folga.x, folga.x);
    this.alvo.y = y - limitar(y, -folga.y, folga.y);
    // O corpo agora é desta cena.
    for (const q of cena.efeitos.quedas) if (q.t >= 0 && q.quadros === e.visual.morte) { q.t = -1; q.sprite.setVisible(false); }
    cena.efeitos.tremer(5, 200);
    return true;
  }

  /** Onde ele está, a partir do meio da tela. */
  naTela() {
    const { olho } = this.cena;
    return { x: this.x - olho.x, y: this.y - olho.y + (olho.ceu ?? 0) };
  }

  avancar(dt) {
    const { cena } = this;
    const { mundo, efeitos } = cena;
    if (this.t === 0 && mundo.caiu) { cena.perigos.lista.length = 0; cena.projeteis.apagarNoCirculo(this.x, this.y, Infinity); } // a luta acabou: nenhum aviso fica aceso
    this.t += dt;
    if (!this.estourou && this.t >= DESFECHO.estouro) this.estourar();
    if (this.estourou) {
      if (mundo.caiu) this.varrer(dt); // com outro guardião de pé, a horda fica
      cena.lume?.avancar(dt);
    }
    efeitos.avancar(dt);
    efeitos.congelado = 0; // aqui quem segura o tempo é a própria cena
    this.apontar();
    if (this.t >= DESFECHO.fim) this.terminar();
  }

  /** A tela vai depressa e volta antes de a luta seguir. */
  apontar() {
    const { vai, volta, fim } = DESFECHO;
    const f = suave(limitar(Math.min(this.t / vai, (fim - this.t) / volta), 0, 1));
    this.olhar.x = this.alvo.x * f;
    this.olhar.y = this.alvo.y * f;
  }

  estourar() {
    const { cena, corpo, x, y, pe } = this;
    const { efeitos, efeitos: { restos } } = cena;
    const { cacos, premio, camadas } = DESFECHO;
    this.estourou = true;
    corpo.setVisible(false);
    efeitos.tremer(7, 380);
    restos.limpar();
    corpo.setPosition(x, y);
    restos.partir({ sprite: corpo, escala: corpo.scaleY, x, y: pe, kx: 0, ky: 0, elite: false }, { ...cacos, camada: camadas.cacos });
    for (let i = 0; i < premio.quantos; i++) {
      const a = (i / premio.quantos) * TAU;
      const quadro = `cristal_${i % 3}`;
      restos.novo({
        quadro, caixa: caixaDe(cena.textures.get('arte').get(quadro)), camada: camadas.premio, dura: premio.dura, x, y: pe, z: 10,
        vx: Math.cos(a) * (60 + (i % 4) * 32), vy: Math.sin(a) * (38 + (i % 4) * 20), vz: premio.sobe + (i % 5) * 26, cai: premio.cai, firme: true,
      });
    }
    efeitos.luz.explode(50, x, y);
    this.chefe.desabar();
    tocar('golpeUnico');
    tocar('vitoria');
  }

  /** A luz corre do lugar da queda para fora. Quem ela alcança some como em Horda.dissipar: sem prêmio e sem contar abate. */
  varrer(dt) {
    const { cena, x, pe } = this;
    this.onda += DESFECHO.onda * dt;
    for (const e of cena.horda.vivos) {
      if (!e.vivo || e.tipo.chefe || Math.hypot(e.x - x, (e.y - pe) / DEITADA) > this.onda) continue;
      e.vivo = false;
      e.sprite.setVisible(false);
      Object.assign(e, { elemento: 'luz', gelo: false, pedra: false, kx: 0, ky: 0 });
      cena.efeitos.restos.cair(e);
    }
  }

  /** Quem quiser as cartas logo. Os primeiros instantes não contam: a mão ainda está na luta. */
  pular() { if (this.ativo && this.t >= DESFECHO.pula) this.terminar(); }

  terminar() {
    if (!this.ativo) return;
    if (!this.estourou) this.estourar();
    const { jogador } = this.cena;
    jogador.invulneravel = Math.max(jogador.invulneravel ?? 0, DESFECHO.folego);
    this.terminou = this.cena.estado?.tempo ?? -Infinity;
    this.limpar();
  }

  limpar() {
    this.t = -1;
    this.chefe = null;
    this.olhar.x = this.olhar.y = 0;
    this.corpo.setVisible(false);
    this.veu.setVisible(false);
    this.raios.clear();
    this.frente.clear();
  }

  desenhar() {
    if (!this.ativo) return;
    const { t, estourou, veu, raios: r, frente: g, cena } = this;
    const { estouro, escuro, luz } = DESFECHO;
    const depois = t - estouro;
    r.clear();
    g.clear();
    veu.setPosition(TELA.width / 2, TELA.height / 2).setVisible(true).setAlpha(estourou ? Math.max(0, escuro - depois * 1.6) : Math.min(escuro, t * 5));
    if (!estourou) { this.desenharRachas(r, g, Math.min(1, t / estouro)); return; }
    if (opcoes.claroes && depois < ESTALO) g.fillStyle(luz.clara, 1).fillCircle(this.x, this.y, 42 + depois * 700).fillStyle(luz.branca, 1).fillCircle(this.x, this.y, 28 + depois * 500);
    if (!cena.mundo.caiu) return;
    const f = Math.max(0, 1 - this.onda / DESFECHO.some);
    if (f <= 0) return;
    g.lineStyle(Math.round(3 + 9 * f), luz.cor, 0.8).strokeEllipse(this.x, this.pe, this.onda * 2, this.onda * 2 * DEITADA);
    g.lineStyle(Math.round(1 + 4 * f), luz.branca, 1).strokeEllipse(this.x, this.pe, this.onda * 2 + 4, this.onda * 2 * DEITADA + 4);
  }

  /** O corpo treme e se enche de luz: primeiro por cima do desenho, com o rosto à vista, e no fim ele é só luz. */
  desenharRachas(r, g, f) {
    const { t, x, y, corpo } = this;
    const { luz } = DESFECHO;
    const treme = 5 * f;
    const cx = Math.round(x + (Math.random() - 0.5) * treme);
    const { FILL, SCREEN } = Phaser.TintModes;
    const cheio = f > 0.82 || (opcoes.claroes && t < 0.07);
    corpo.setPosition(cx, Math.round(y)).setTintMode(cheio ? FILL : SCREEN).setTint(cheio ? luz.branca : fraco(luz.cor, 0.15 + 0.85 * f)).setVisible(true);
    const n = Math.floor(f * 12);
    for (let i = 0; i < n; i++) {
      const a = i * ESPALHA + t * 0.7;
      const idade = limitar(f * 12 - i, 0, 1); // cada raio sai de dentro dele, e não aparece pronto
      const alcance = (60 + 330 * f) * (0.7 + ((i * 37) % 10) / 18) * idade;
      const largo = 0.03 + 0.05 * f;
      r.fillStyle(i % 3 ? luz.cor : luz.branca, 0.9).fillTriangle(x, y, x + Math.cos(a - largo) * alcance, y + Math.sin(a - largo) * alcance, x + Math.cos(a + largo) * alcance, y + Math.sin(a + largo) * alcance);
    }
    if (cheio) return;
    // As rachas ficam dentro do corpo.
    const { l, a: alto } = caixaDe(corpo.frame);
    for (let i = 0; i < 3 + n; i++) {
      const a = i * ESPALHA + 1;
      let px = cx;
      let py = y;
      for (let k = 1; k <= 3; k++) {
        const d = (k / 3) * (0.25 + 0.6 * f);
        const torto = a + ((i + k) % 2 ? 0.35 : -0.35);
        const nx = cx + Math.cos(torto) * l * 0.42 * d;
        const ny = y + Math.sin(torto) * alto * 0.42 * d;
        g.lineStyle(k < 3 ? 2 : 1, k < 2 ? luz.branca : luz.clara, 1).lineBetween(px, py, nx, ny);
        px = nx;
        py = ny;
      }
    }
  }
}
