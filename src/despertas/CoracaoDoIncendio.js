import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Tornado Flamejante desperto: um funil só, azul, que carrega a horda no giro e a cospe em chamas. */
export class CoracaoDoIncendio extends forma(Poder, 'tornado') {
  constructor(cena, dados) {
    super(cena, dados);
    this.chao = this.imagem('azul_chao', 0, 4);
    this.funil = this.imagem('tornado_azul', 0, CONTRASTE.fundo).setOrigin(0.5, 0.9);
    this.x = null;
    this.y = 0;
    this.forca = 0;
    this.tique = 0;
    this.busca = 0;
    this.alvo = null;
    this.jato = this.forma.cospe;
    this.raio = 0;
  }

  medidor() { return 1 - Math.max(0, this.jato) / this.forma.cospe; }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    if (this.x === null) { this.x = jogador.x + 50; this.y = jogador.y; }
    if ((this.busca -= dt) <= 0 || !this.alvo?.vivo) { this.busca = 0.7; this.alvo = horda.maisDenso(jogador.x, jogador.y, 230); }
    const destino = this.alvo ?? { x: jogador.x + 60, y: jogador.y };
    const dx = destino.x - this.x;
    const dy = destino.y - this.y;
    const d = Math.hypot(dx, dy);
    const passo = Math.min(d, f.velocidade * (d > 260 ? 4 : 1) * dt);
    if (d > 1) { this.x += (dx / d) * passo; this.y += (dy / d) * passo; }
    // Nunca em cima de você: ele carrega a horda, e você ficaria no meio dela.
    const fx = this.x - jogador.x;
    const fy = this.y - jogador.y;
    const folga = Math.hypot(fx, fy) || 1;
    if (folga < f.longe) { this.x = jogador.x + (fx / folga || 1) * f.longe; this.y = jogador.y + (fy / folga) * f.longe; }
    const { x, y } = this;
    const raio = this.raio = n.raio * f.raio * atributos.area * (1 + dados.crescimento * this.forca);
    horda.noCirculo(x, y, raio * 1.7, (e) => {
      const ex = e.x - x;
      const ey = e.y - y;
      const longe = Math.hypot(ex, ey) || 1;
      if (longe > raio) { horda.puxar(e, x, y, dados.puxao, dt); return; }
      // Dentro dele ninguém anda por conta própria: gira com o fogo e fica numa volta só.
      const volta = f.giro * dt;
      const leito = (raio * 0.6 - longe) * Math.min(1, dt * 3);
      horda.tontear(e, 0.2);
      horda.deslocar(e, -ey * volta + (ex / longe) * leito, ex * volta + (ey / longe) * leito);
    });
    if ((this.jato -= dt) <= 0) this.cuspir(n, atributos, raio);
    if ((this.tique -= dt) > 0) return;
    this.tique = dados.ritmo;
    let acertos = 0;
    horda.noCirculo(x, y, raio, (e) => {
      acertos++;
      horda.queimar(e, dados.tempoQueima, dados.queima * atributos.dano, 'tornado');
      this.ferir(e, n.dano * 1.35, atributos, x, y);
    });
    this.forca = Math.max(0, Math.min(1, this.forca + (acertos ? 0.05 : -0.12)));
    efeitos.fogo.explode(2, x, y);
  }

  cuspir(n, atributos, raio) {
    const { cena, forma: f, x, y } = this;
    this.jato = f.cospe;
    let pegou = 0;
    // O empurrão parte do herói: do meio do funil, metade da horda cairia em cima dele.
    const { x: hx, y: hy } = cena.jogador;
    cena.horda.noCirculo(x, y, raio * 1.15, (e) => { pegou++; this.ferir(e, n.dano * f.jato, atributos, hx, hy, f.arremesso); });
    if (!pegou) { this.jato = 0.4; return; }
    cena.efeitos.anim('azul_onda', 6, x, y, { escala: (raio * 1.5) / 74, duracao: 0.42, camada: CONTRASTE.nitida, eco: false });
    cena.efeitos.tremer(2.5, 160);
    tocar('implosao', { x, y });
  }

  desenhar(tempo) {
    if (this.x === null) return;
    const [x, y] = [Math.round(this.x), Math.round(this.y)];
    // Antes de cuspir ele incha.
    const incha = 1 + Math.max(0, 0.4 - this.jato) * 0.5;
    this.chao.setVisible(true).setPosition(x, y).setFrame(Math.floor(tempo * 12) % 4).setScale(this.raio / 60);
    this.funil.setVisible(true).setPosition(x, y + 10).setFrame(Math.floor(tempo * 18) % 6).setScale((this.raio / 62) * incha).setAlpha(0.95);
  }
}
