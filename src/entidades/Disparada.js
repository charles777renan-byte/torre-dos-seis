import { DISPARADA, GELO } from '../dados/gelo.js';
import { topoNoGelo } from '../sistemas/gelo.js';
import { tocar } from '../sistemas/som.js';
import { diferencaDeAngulo } from '../sistemas/geometria.js';

const AZUL = 0x8fe4ff;
const ENTRE_RASTROS = 0.065; // mais junto que isto, o rastro vira uma mancha só
const VOO = 0.5; // segundos em que o mesmo inimigo não gasta outra faísca
const NO_BROQUEL = 150; // tranco em quem levou a faísca no escudo: ele cai sentado, sem voar
const VIZINHO = 210; // empurrão de quem levou o corpo de outro
const ALCANCE = 9; // folga entre dois corpos para um derrubar o outro
/** Em que ponto entre o passo comum e o topo ela acende e apaga. Assim ela existe também para quem já corre perto do limite. */
const parte = (vezes) => (vezes - 1) / (GELO.topo - 1);
const ACENDE = parte(DISPARADA.acende);
const APAGA = parte(DISPARADA.apaga);

/** Correr no gelo acende três faíscas: cada uma atropela um inimigo comum sem ferir você, e quem voa derruba os vizinhos. */
export class Disparada {
  constructor(jogador) {
    this.jogador = jogador;
    this.acesa = false;
    this.faiscas = 0;
    this.trava = 0; // segundos sem poder passar do passo comum
    this.relogio = 0;
    this.rastro = 0;
    this.seco = 0; // segundos seguidos fora do gelo
    this.voando = Array.from({ length: DISPARADA.faiscas }, () => ({ e: null, serie: 0, resta: 0, batidas: 0, outro: 0 }));
    this.achados = new Array(DISPARADA.batidas).fill(null);
    this.imagens = null;
    this.juntar = (e) => this.anotar(e);
    this.perto = new Array(DISPARADA.atingidos).fill(null);
    this.cercar = (o) => { if (this.quantos < DISPARADA.atingidos && o !== this.alvo && !o.elite && !o.tipo.chefe && !o.suspenso) this.perto[this.quantos++] = o; };
  }

  get travada() { return this.trava > 0; }

  avancar(dt, noGelo, velocidade, v) {
    this.relogio += dt;
    this.trava = Math.max(0, this.trava - dt);
    const folga = topoNoGelo(v) - v;
    if (this.acesa) {
      this.seco = noGelo ? 0 : this.seco + dt; // um passo na neve não apaga: os trilhos são estreitos
      if (this.seco > DISPARADA.neve || (noGelo && velocidade < v + folga * APAGA)) this.apagar();
      else if ((this.rastro -= dt) <= 0) this.deixarRastro();
    } else if (noGelo && !this.travada && folga > 0 && velocidade > v + folga * ACENDE) this.acender();
    if (!this.jogador.cena.especial?.mundoParado) this.derrubar(dt);
  }

  acender() {
    if (this.acesa) return;
    const { cena, x, y } = this.jogador;
    this.acesa = true;
    this.faiscas = DISPARADA.faiscas;
    this.rastro = 0;
    this.seco = 0;
    this.trava = 0;
    cena.efeitos.anim('anel_luz', 6, x, y + 4, { escala: 1.1, duracao: 0.25, camada: 9 });
    cena.dicas?.mostrar('disparada');
    tocar('disparadaAcende');
  }

  apagar() {
    this.acesa = false;
    this.faiscas = 0;
    if (this.imagens) for (const i of this.imagens) i.setVisible(false);
  }

  deixarRastro() {
    const j = this.jogador;
    this.rastro = ENTRE_RASTROS;
    j.cena.efeitos.imagem(j.x, j.y, AZUL, { quadro: j.quadroAtual, espelhar: j.olhar < 0, alfa: 0.4, duracao: 0.24 });
  }

  /** Um inimigo encostou. Devolve true se ele foi atropelado: nesse caso, você não se fere. */
  atropelar(e) {
    const j = this.jogador;
    const { cena } = j;
    if (e.elite || e.tipo.chefe || cena.especial?.mundoParado) return false;
    // Quem acabou de voar ainda está em cima de você no quadro seguinte: não fere e não gasta outra faísca.
    if (this.voandoAgora(e)) return true;
    // Na esquiva nada encosta em você, e ela tem o prêmio dela por escapar por um fio.
    if (!this.acesa || j.esquivando > 0) return false;
    const m = Math.hypot(j.vx, j.vy) || 1;
    if (this.contraOBroquel(e, m)) return true;
    const livre = e.soprado && e.preso > 0; // já é gelo puro: parte sem gastar faísca
    const ox = j.x - (j.vx / m) * 14; // de trás de você, para ele voar para a frente
    const oy = j.y - (j.vy / m) * 14;
    const casca = e.escudo;
    const { serie } = e;
    this.espalhar(e);
    cena.danificar(e, e.vidaMax * DISPARADA.dano, 'disparada', ox, oy, DISPARADA.empurrao, true);
    if (casca && e.vivo) this.empurrar(e, ox, oy, DISPARADA.empurrao); // a casca segura o dano, não o tranco
    if (e.vivo) this.soltar(e, serie);
    cena.efeitos.pedacos.explode(5, e.x, e.y);
    cena.efeitos.anim('impacto_vento', 5, e.x, e.y - 4, { angulo: Math.atan2(j.vy, j.vx), duracao: 0.2, camada: 13 });
    tocar(`atropelo_${DISPARADA.faiscas - this.faiscas}`);
    cena.dons?.aoAtropelar?.();
    if (!livre && --this.faiscas <= 0) this.gastar(m);
    return true;
  }

  /** De frente contra um Escudeiro, a faísca parte o broquel: ninguém se fere, e ele cai sentado. De outro lado, é atropelo comum. */
  contraOBroquel(e, m) {
    if (!(e.broquel > 0) || e.modo === 3 || (e.soprado && e.preso > 0)) return false; // congelado pelo sopro, ele se parte inteiro
    const j = this.jogador;
    const { cena } = j;
    if (diferencaDeAngulo(Math.atan2(j.y - e.y, j.x - e.x), e.mira) > e.tipo.broquel.cobre) return false;
    cena.horda.quebrarBroquel(e);
    this.empurrar(e, j.x, j.y, NO_BROQUEL);
    this.soltar(e, e.serie); // ainda está em cima de você: não gasta outra faísca no quadro seguinte
    cena.efeitos.anim('impacto_vento', 5, e.x, e.y - 4, { angulo: Math.atan2(j.vy, j.vx), duracao: 0.2, camada: 13 });
    cena.dons?.aoAtropelar?.();
    if (--this.faiscas <= 0) this.gastar(m);
    return true;
  }

  /** O tranco abre a horda: quem estava em volta também leva e voa para longe de você. */
  espalhar(e) {
    const { cena, x, y } = this.jogador;
    this.alvo = e;
    this.quantos = 0;
    cena.horda.noCirculo(e.x, e.y, DISPARADA.raio, this.cercar);
    for (let i = 0; i < this.quantos; i++) {
      const o = this.perto[i];
      if (o.vivo) cena.danificar(o, o.vidaMax * DISPARADA.onda, 'disparada', x, y, VIZINHO, true);
    }
  }

  /** A terceira faísca: você volta ao passo comum, com um instante de proteção. */
  gastar(velocidade) {
    const j = this.jogador;
    this.apagar();
    this.trava = DISPARADA.trava;
    const k = Math.min(1, j.passo / velocidade);
    j.vx *= k;
    j.vy *= k;
    j.sobra = 0;
    j.invulneravel = Math.max(j.invulneravel, DISPARADA.protege);
    j.cena.efeitos.luz.explode(8, j.x, j.y);
  }

  empurrar(e, ox, oy, forca) {
    const dx = e.x - ox;
    const dy = e.y - oy;
    const f = (forca * (1 - e.firmeza)) / (Math.hypot(dx, dy) || 1);
    e.kx = dx * f;
    e.ky = dy * f;
  }

  soltar(e, serie) {
    let v = this.voando[0];
    for (const q of this.voando) if (q.resta < v.resta) v = q;
    v.e = e;
    v.serie = serie;
    v.resta = VOO;
    v.batidas = 0;
    v.outro = 0;
  }

  voandoAgora(e) {
    for (const v of this.voando) if (v.resta > 0 && v.e === e && v.serie === e.serie) return true;
    return false;
  }

  /** Quem voa bate em até dois vizinhos, e a batida dói nos dois. */
  derrubar(dt) {
    let total = 0;
    for (const v of this.voando) {
      if (v.resta <= 0) continue;
      v.resta -= dt;
      const { e } = v;
      if (!e.vivo || e.serie !== v.serie) { v.resta = 0; continue; }
      if (v.batidas >= DISPARADA.vizinhos || total >= DISPARADA.batidas || Math.hypot(e.kx, e.ky) < DISPARADA.voa) continue;
      this.voador = v;
      this.quantos = 0;
      this.cabem = Math.min(DISPARADA.vizinhos - v.batidas, DISPARADA.batidas - total);
      this.jogador.cena.horda.noCirculo(e.x, e.y, e.raio + ALCANCE, this.juntar);
      for (let i = 0; i < this.quantos; i++) { this.bater(v, this.achados[i]); total++; }
    }
  }

  /** A busca da horda não aceita outra busca dentro dela: primeiro anota, depois bate. */
  anotar(o) {
    const v = this.voador;
    if (this.quantos >= this.cabem || o === v.e || o.serie === v.outro || o.elite || o.tipo.chefe || o.suspenso || this.voandoAgora(o)) return;
    this.achados[this.quantos++] = o;
  }

  bater(v, o) {
    const { cena } = this.jogador;
    const { e } = v;
    v.batidas++;
    v.outro = o.serie;
    if (o.vivo) cena.danificar(o, o.vidaMax * DISPARADA.danoDoVizinho, 'disparada', e.x, e.y, VIZINHO, true);
    if (e.vivo) cena.danificar(e, e.vidaMax * DISPARADA.danoDoVizinho, 'disparada', o.x, o.y, 0, true);
  }

  /** As faíscas que restam brilham nos pés. */
  desenhar(x, y) {
    if (!this.acesa) return;
    const { cena } = this.jogador;
    this.imagens ??= Array.from({ length: DISPARADA.faiscas }, () => cena.add.image(0, 0, 'arte', 'faisca_gelo').setDepth(20.2).setVisible(false));
    for (let i = 0; i < this.imagens.length; i++) {
      const s = this.imagens[i];
      if (i >= this.faiscas) { if (s.visible) s.setVisible(false); continue; }
      const a = this.relogio * 7 + (i / DISPARADA.faiscas) * Math.PI * 2;
      s.setVisible(true).setPosition(Math.round(x + Math.cos(a) * 13), Math.round(y + 8 + Math.sin(a) * 5)).setDepth(Math.sin(a) < 0 ? 19.8 : 20.2);
    }
  }
}
