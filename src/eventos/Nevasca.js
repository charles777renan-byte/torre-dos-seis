import { Evento } from './Evento.js';
import { semente } from '../arte/pisos.js';
import { OLHO } from '../dados/inimigosDoNinho.js';
import { tocar } from '../sistemas/som.js';

const CELULA = 210;
const VENTO = 0xdff6ff;
const FUNDO = 0x3a5f86;
const RISCOS = 12;

/** Placas escorregadias, visão curta e cascas que absorvem o primeiro golpe. No Ninho, com uma roda sem vento que tira as cascas. */
export class Nevasca extends Evento {
  constructor(cena, dados) {
    super(cena, dados);
    this.placas = Array.from({ length: 20 }, () => this.guardar(cena.add.image(0, 0, 'placa').setDepth(-8).setAlpha(0)));
    this.longe = this.clima('flocos', 24).setTileScale(1);
    this.perto = this.clima('flocos', 25).setTileScale(2);
    this.vinheta = this.bordas('vinheta_neve');
    this.ativo = false;
    this.lembradas = new Map(); // célula → placa: quem voa pergunta muitas vezes por quadro
    this.olho = cena.mundo?.andar?.nevasca === 'olho' ? this.criarOlho() : null;
  }

  ativar() {
    this.ativo = true;
    if (this.olho) this.virarOlho();
    for (const e of this.cena.horda.vivos) this.aoSurgir(e);
  }

  aoSurgir(e) { if (this.ativo && !e.elite && !e.tipo.chefe && !(this.olho && this.noOlho(e))) e.escudo = true; }

  // --- O olho (só no andar com nevasca: 'olho')

  criarOlho() {
    const { x, y } = this.cena.jogador;
    return {
      x, y, vx: 0, vy: 0, vira: 0,
      chao: this.guardar(this.cena.add.image(0, 0, 'olho_nevasca').setDepth(-8.4).setAlpha(0)),
      g: this.guardar(this.cena.add.graphics().setDepth(-7.8)),
    };
  }

  noOlho({ x, y }) { const { olho } = this; return (x - olho.x) ** 2 + (y - olho.y) ** 2 < OLHO.raio ** 2; }

  /** De tempos em tempos ele mira em você, com um desvio. */
  virarOlho() {
    const { olho, cena: { jogador } } = this;
    const a = Math.atan2(jogador.y - olho.y, jogador.x - olho.x) + (Math.random() * 2 - 1) * OLHO.desvio;
    olho.vx = Math.cos(a) * OLHO.deriva;
    olho.vy = Math.sin(a) * OLHO.deriva;
    olho.vira = OLHO.vira;
    tocar('olhoVenta', olho);
  }

  avancar(dt) {
    const { olho, cena: { jogador, horda, efeitos } } = this;
    if (!olho) return;
    if (!this.ativo) { olho.x = jogador.x; olho.y = jogador.y; return; } // no aviso ele ainda está em cima de você
    if ((olho.vira -= dt) <= 0) this.virarOlho();
    olho.x += olho.vx * dt;
    olho.y += olho.vy * dt;
    // Quem corre em linha reta o arrasta pela borda: ele está sempre a um passo.
    const d = Math.hypot(olho.x - jogador.x, olho.y - jogador.y);
    const longe = OLHO.raio + OLHO.folga;
    if (d > longe) { olho.x = jogador.x + ((olho.x - jogador.x) / d) * longe; olho.y = jogador.y + ((olho.y - jogador.y) / d) * longe; }
    let cacos = 3;
    for (const e of horda.vivos) {
      if (!e.escudo || !this.noOlho(e)) continue;
      e.escudo = false;
      if (cacos-- > 0) efeitos.fagulhas?.('gelo', 3, e.x, e.y - 4, 55);
    }
  }

  /** Um chão mais claro, a borda azul e doze riscos de vento que correm em volta. */
  desenharOlho(tempo, forca) {
    const { x, y, chao, g } = this.olho;
    chao.setPosition(Math.round(x), Math.round(y)).setAlpha(forca);
    g.clear();
    if (forca <= 0) return;
    for (let i = 0; i < RISCOS; i++) {
      const raio = OLHO.raio + 5 + (i % 3) * 8;
      const a = (i / RISCOS) * Math.PI * 2 + tempo * (1.5 - (i % 3) * 0.25);
      const comprido = 0.2 + (i % 4) * 0.06;
      // Cada risco afina na cauda.
      g.lineStyle(4, FUNDO, forca * 0.35).beginPath().arc(x, y, raio, a - comprido * 0.4, a + comprido * 0.8).strokePath();
      g.lineStyle(1, VENTO, forca * 0.4).beginPath().arc(x, y, raio, a - comprido, a).strokePath();
      g.lineStyle(2, VENTO, forca * 0.85).beginPath().arc(x, y, raio, a, a + comprido * 0.8).strokePath();
    }
  }

  terminar() {
    this.ativo = false;
    for (const e of this.cena.horda.vivos) e.escudo = false;
  }

  /** Placa da célula, sempre a mesma para a mesma posição; null se não houver. */
  placa(c, l) {
    const chave = c * 100003 + l;
    let p = this.lembradas.get(chave);
    if (p === undefined) {
      if (this.lembradas.size > 400) this.lembradas.clear();
      const r = semente(Math.imul(c, 83492791) ^ Math.imul(l, 29834723));
      p = r() > 0.62 ? null : { x: c * CELULA + 50 + r() * (CELULA - 100), y: l * CELULA + 40 + r() * (CELULA - 80) };
      this.lembradas.set(chave, p);
    }
    return p;
  }

  /** Cada placa fica inteira dentro da sua célula, então basta olhar uma. */
  chaoEm(x, y) {
    const p = this.ativo && this.placa(Math.floor(x / CELULA), Math.floor(y / CELULA));
    return p && Math.hypot(x - p.x, (y - p.y) * 1.4) < this.dados.raioPlaca ? 'gelo' : null;
  }

  desenhar(tempo, forca) {
    const { scrollX, scrollY } = this.cena.cameras.main;
    const c = Math.floor((scrollX - 50) / CELULA);
    const l = Math.floor((scrollY - 40) / CELULA);
    this.placas.forEach((img, n) => {
      const p = this.placa(c + (n % 5), l + Math.floor(n / 5));
      img.setVisible(Boolean(p)).setAlpha(forca * 0.9);
      if (p) img.setPosition(Math.round(p.x), Math.round(p.y));
    });
    if (this.olho) this.desenharOlho(tempo, forca);
    const flocos = forca * (this.olho ? OLHO.flocos : 1);
    this.longe.setAlpha(flocos * 0.75).setTilePosition(Math.round(scrollX * 0.9 + tempo * 60), Math.round(scrollY * 0.9 - tempo * 70));
    this.perto.setAlpha(flocos * 0.7).setTilePosition(Math.round((scrollX + tempo * 190) / 2), Math.round((scrollY - tempo * 150) / 2));
    this.vinheta.setAlpha(forca * 0.8);
  }
}
