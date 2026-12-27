import { BIGORNA } from '../dados/bigorna.js';
import { aplicarCarta, sortearNaBigorna } from '../sistemas/cartas.js';
import { tocar } from '../sistemas/som.js';

const RODA = { x: 40, y: 28 }; // o anel de brasas, no tamanho em que foi desenhado
const TENTATIVAS = 8;
const LUZ = [[66, 0.07], [50, 0.09], [34, 0.12]]; // o clarão âmbar no chão: raio e força de cada camada

/** A Bigorna da Forja: uma por andar com lava. Encostar nela abre a escolha de uma segunda Ruptura; quem escolhe é a tela de cartas. */
export class Bigorna {
  constructor(cena) {
    this.cena = cena;
    this.x = 0;
    this.y = 0;
    this.g = cena.add.graphics().setDepth(3.2);
    this.anel = cena.add.image(0, 0, 'bigorna_anel').setDepth(3.3).setVisible(false);
    this.sprite = cena.add.image(0, 0, 'bigorna').setDepth(9.5).setVisible(false);
    this.reiniciar();
  }

  /** Andar novo: a de baixo fica para trás. */
  reiniciar() {
    this.noAndar = false; // ela está de pé em algum lugar deste andar
    this.usada = false;
    this.ajeitada = false; // já conferiu se está perto da escadaria
    this.t = 0;
    this.feito = 0;
    this.mostrar(false);
  }

  mostrar(sim) { for (const o of [this.anel, this.sprite]) o.setVisible(sim); }

  /** Pode ser usada agora. As setas, o radar e o robô olham aqui. Com o guardião em cena, ela dorme. */
  get espera() { return this.noAndar && !this.usada && !this.cena.mundo.chefes.length; }

  /** Põe a Bigorna em pé ao seu lado, pronta para usar. "perto" e "longe" dizem a que distância. */
  surgir(perto = 56, longe = perto) {
    this.reiniciar();
    this.noAndar = true;
    this.por(this.acharLugar(perto, longe));
    if (!this.cena.escadaria.aberta) this.cena.mundo.avisar(BIGORNA.faixa.titulo, BIGORNA.faixa.texto, BIGORNA.cor, BIGORNA.faixa.dura); // depois da luta a faixa é outra
  }

  por({ x, y }) {
    this.x = Math.round(x);
    this.y = Math.round(y);
    this.t = 0;
    this.feito = 0;
    this.sprite.setPosition(this.x, this.y - 24).setAlpha(1); // o pé dela está 24 px abaixo do meio do desenho
    this.anel.setPosition(this.x, this.y).setScale(BIGORNA.raio / RODA.x);
    this.mostrar(true);
    this.cena.efeitos.anim('anel_luz', 6, this.x, this.y, { escala: 1.8, duracao: 0.45, camada: 9 });
    tocar('bigornaSurge', this);
  }

  /** Um ponto que nunca alaga, à frente de quem anda, longe dos santuários. */
  acharLugar(perto, longe, rumo = null) {
    const { jogador, mare, santuarios, escadaria: q } = this.cena;
    const emCima = (p) => Boolean(q?.aberta) && Math.abs(p.x - q.x) < 66 + raio + 14 && Math.abs(p.y - q.y) < raio + 24; // dos degraus ou de um dos prêmios
    const { raio, procura } = BIGORNA;
    const base = rumo ?? (jogador.parada ? -Math.random() * Math.PI : Math.atan2(jogador.dir.y, jogador.dir.x));
    let reserva = null;
    for (let i = 0; i < TENTATIVAS; i++) {
      // Com você em pé, ela nasce para cima, onde a faixa não a cobre. Começa à frente e vai abrindo para os dois lados.
      const a = base + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 4);
      const d = perto + Math.random() * (longe - perto);
      const x = jogador.x + Math.cos(a) * d;
      const y = jogador.y + Math.sin(a) * d * 0.8;
      const p = mare?.secoPerto ? mare.secoPerto(x, y, procura, raio, true) ?? mare.secoPerto(x, y, procura, 0, true) : { x, y };
      if (!p) continue;
      const folga = Math.hypot(p.x - jogador.x, p.y - jogador.y);
      if (folga > raio + 8 && !emCima(p) && !santuarios.lista.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < s.dados.raio + raio)) return p;
      const nota = folga - (emCima(p) ? 1000 : 0);
      if (!reserva || nota > reserva.nota) reserva = { x: p.x, y: p.y, nota };
    }
    return reserva ?? { x: jogador.x + perto, y: jogador.y };
  }

  avancar(dt) {
    const { cena } = this;
    const { estado, mundo, escadaria, jogador } = cena;
    if (!this.noAndar) {
      if (mundo.andar.lava && estado.bigornaEm !== estado.andar && estado.noAndar >= BIGORNA.aos && !mundo.chefes.length && !(escadaria.subindo > 0)) this.surgir(BIGORNA.perto, BIGORNA.longe);
      return;
    }
    this.t += dt;
    if (this.usada) { if (mundo.chefes.length) this.sumir(); return; }
    if (mundo.chefes.length) { this.feito = 0; return; }
    if (escadaria.aberta && !this.ajeitada) this.ajeitar(escadaria);
    const dentro = Math.hypot(this.x - jogador.x, this.y - jogador.y) <= BIGORNA.raio;
    this.feito = Math.max(0, this.feito + (dentro ? dt : -dt * BIGORNA.perda));
    if (this.feito >= BIGORNA.tempo) this.usar();
  }

  /** Depois da luta ela ainda está aqui. Se ficou longe, ou debaixo dos degraus, reaparece perto de você, do lado oposto à escadaria. */
  ajeitar({ x, y }) {
    const { jogador, mundo } = this.cena;
    this.ajeitada = true;
    if (Math.hypot(this.x - jogador.x, this.y - jogador.y) > BIGORNA.volta || Math.hypot(this.x - x, this.y - y) < 110) this.por(this.acharLugar(70, 90, Math.atan2(jogador.y - y, jogador.x - x)));
    mundo.esperar({ ...BIGORNA.depois, cor: BIGORNA.cor, falta: BIGORNA.depois.dura });
  }

  /** Sem nada para forjar, ela dá um Brilho na hora. */
  usar() {
    const { cena } = this;
    const { estado } = cena;
    this.usada = true;
    this.feito = 0;
    cena.efeitos.anim('anel_luz', 6, this.x, this.y, { escala: 2.2, duracao: 0.4, camada: 13 });
    cena.efeitos.luz.explode(20, this.x, this.y - 12);
    tocar('bigornaBate', this);
    if (sortearNaBigorna(estado).length) { cena.bigornasPendentes = 1; return; }
    estado.bigornaEm = estado.andar;
    aplicarCarta(estado, { tipo: 'reserva', id: 'brilho', nivel: 0 });
    cena.recalcular();
    cena.somarBrilho(1);
  }

  /** Já usada, ela não divide o chão com o guardião. */
  sumir() {
    this.mostrar(false);
    this.noAndar = false;
    this.cena.estado.bigornaEm = this.cena.estado.andar;
  }

  desenhar(tempo) {
    const g = this.g.clear();
    if (!this.noAndar) return;
    const { x, y, espera, feito } = this;
    this.sprite.setFrame(this.usada ? 8 : (feito > 0 ? 4 : 0) + Math.floor(tempo * 7) % 4).setAlpha(espera || this.usada ? 1 : 0.5);
    this.anel.setVisible(espera);
    if (!espera) return;
    const nasce = Math.min(1, this.t / 0.4);
    const pulsa = 1 + Math.sin(tempo * 3) * 0.06;
    for (const [r, forca] of LUZ) g.fillStyle(BIGORNA.cor, forca * nasce).fillEllipse(x, y, r * 2 * pulsa, r * 1.4 * pulsa);
    this.anel.setFrame(Math.floor(tempo * 8) % 6).setAlpha(nasce);
    if (feito <= 0) return;
    // Quanto falta: um arco que se fecha por cima das brasas.
    const parte = Math.min(1, feito / BIGORNA.tempo);
    g.lineStyle(4, BIGORNA.cor, 1).beginPath();
    for (let i = 0, n = Math.ceil(parte * 32); i <= n; i++) {
      const a = -Math.PI / 2 + Math.min(parte, i / 32) * Math.PI * 2;
      const px = x + Math.cos(a) * BIGORNA.raio;
      const py = y + Math.sin(a) * BIGORNA.raio * (RODA.y / RODA.x);
      if (i) g.lineTo(px, py); else g.moveTo(px, py);
    }
    g.strokePath();
  }
}
