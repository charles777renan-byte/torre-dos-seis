import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Boca do Vazio desperta: um buraco que não fecha, anda atrás da horda e engole quem está no fim. */
export class HorizonteFinal extends forma(Poder, 'vazio') {
  constructor(cena, dados) {
    super(cena, dados);
    this.disco = this.imagem('horizonte', 0, CONTRASTE.fundo);
    this.mortos = 0;
    this.vida = 0; // quanto está aberto, de 0 a 1; a marca da fusão pergunta por "vida", "x" e "y"
    this.raio = 0;
    this.tique = 0;
    this.busca = 0;
    this.desde = 0;
    this.alvo = null;
    this.x = null;
    this.y = 0;
  }

  medidor() { return this.mortos / this.forma.mortos; }

  aoAbater(e) { if (this.vida > 0 && Math.hypot(e.x - this.x, e.y - this.y) <= this.raio) this.mortos++; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    if (this.x === null) { this.x = jogador.x + f.longe * jogador.olhar; this.y = jogador.y; tocar('vazio', this); }
    this.vida = Math.min(1, this.vida + dt / f.renasce);
    this.desde += dt;
    this.andar(dt);
    const { x, y } = this;
    const raio = this.raio = n.raio * atributos.area * (0.35 + 0.65 * this.vida);
    horda.noCirculo(x, y, raio, (e) => horda.puxar(e, x, y, dados.puxao, dt));
    if ((this.tique -= dt) <= 0) {
      this.tique += dados.ritmo;
      horda.noCirculo(x, y, raio * 0.65, (e) => {
        this.ferir(e, n.dano * 1.1, atributos, x, y);
        if (e.vivo && !e.elite && !e.tipo.chefe && e.vida < e.vidaMax * f.engole && Math.hypot(e.x - x, e.y - y) < raio * 0.4) this.engolir(e);
      });
    }
    if (this.mortos >= f.mortos || (this.desde >= f.maximo && this.vida >= 1)) this.implodir(n, atributos);
  }

  engolir(e) {
    this.cena.efeitos.sombras.explode(4, e.x, e.y);
    this.cena.danificar(e, e.vida + 1, 'vazio', this.x, this.y, 0, true);
  }

  /** Vai para onde há mais gente, sem nunca passar perto demais de você. */
  andar(dt) {
    const { jogador, horda } = this.cena;
    const { velocidade, longe } = this.forma;
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo) { this.busca = 0.8; this.alvo = horda.maisDenso(jogador.x, jogador.y, this.dados.alcance); }
    const a = this.alvo;
    if (a) {
      const d = Math.hypot(a.x - this.x, a.y - this.y);
      const passo = Math.min(d, velocidade * (d > 230 ? 6 : 1) * dt);
      if (d > 1) { this.x += ((a.x - this.x) / d) * passo; this.y += ((a.y - this.y) / d) * passo; }
    }
    const dx = this.x - jogador.x;
    const dy = this.y - jogador.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < longe) { this.x = jogador.x + (dx / d || 1) * longe; this.y = jogador.y + (dy / d) * longe; }
  }

  implodir(n, atributos) {
    const { cena, dados, forma: f, x, y } = this;
    const cheio = Math.min(1, this.mortos / f.mortos);
    const raio = n.raio * atributos.area * (0.9 + 0.35 * cheio);
    cena.efeitos.anim('horizonte_fim', 7, x, y, { escala: raio / 78, duracao: 0.5, camada: CONTRASTE.nitida, eco: false });
    cena.efeitos.sombras.explode(18, x, y);
    cena.efeitos.tremer(3 + 2 * cheio, 240);
    tocar('implosao', { x, y });
    // Empurra a partir do herói, para a sobra não voar em cima dele.
    const { x: hx, y: hy } = cena.jogador;
    cena.horda.noCirculo(x, y, raio, (e) => this.ferir(e, n.implosao * (1 + dados.limiteDeMortos * dados.porMorto * cheio), atributos, hx, hy, 150));
    Object.assign(this, { mortos: 0, vida: 0.01, desde: 0 });
  }

  desenhar(tempo) {
    if (this.x === null) return;
    this.disco.setVisible(true).setPosition(Math.round(this.x), Math.round(this.y)).setFrame(Math.floor(tempo * 14) % 8).setScale((this.raio / 88) * (1 + 0.15 * this.medidor()));
  }
}
