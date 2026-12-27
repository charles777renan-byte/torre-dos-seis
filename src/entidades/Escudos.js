import { diferencaDeAngulo } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

const NO_CORPO = 14; // golpe que nasce a menos disto do corpo (fogo, veneno) não tem lado: passa direto
const NA_TELA = 26; // broquéis desenhados ao mesmo tempo
const NO_BRACO = 12; // distância do escudo ao corpo
const DE_FRENTE = 0.45; // só avança com o escudo já apontado para você, em radianos
const RESPINGO = { a_cada: 0.1, faiscas: 6, batidas: 2, cortes: 3 }; // o que a horda inteira solta de luz e de som neste tempo
const CLARO = 0.07; // segundos em que o escudo acende ao segurar um golpe
const LASCAS = 10;
const LASCA_DURA = 0.34;
const CORTE_DURA = 0.16;
const FAISCAS = [0xffffff, 0xfff0c0, 0xaab4c4];
const TRONCO = 6; // o escudo fica na altura do peito
const GELO = 0x9fdcff; // as cores de quem está preso, iguais às da Horda
const CHOQUE = 0xffe88a;

/**
 * Os Escudeiros. O broquel é uma segunda barra que só existe na frente: gasta com o que vem de lá, e o que sobra passa para a vida.
 * Pelas costas, com ele inteiro, dói mais. Não confundir com e.escudo, que é a casca da Nevasca.
 * Modos: 1 avisa o avanço, 2 corre, 3 está de guarda baixa ou sentado, com o broquel partido.
 */
export class Escudos {
  constructor(horda) {
    const { cena } = horda;
    this.horda = horda;
    this.gasto = 0; // quanto o broquel segurou no último "receber"
    this.avancando = 0;
    this.imagens = Array.from({ length: NA_TELA }, () => cena.add.image(0, 0, 'arte', 'broquel_f0').setVisible(false));
    this.emUso = 0;
    this.lascas = Array.from({ length: LASCAS }, () => ({ sprite: cena.add.image(0, 0, 'arte', 'broquel_m0').setDepth(12).setVisible(false), t: -1, x: 0, y: 0, vx: 0 }));
    this.cortes = Array.from({ length: LASCAS }, () => ({ sprite: cena.add.image(0, 0, 'corte_selo', 0).setDepth(14.8).setVisible(false), t: -1 }));
    this.proximo = { lascas: 0, cortes: 0 };
    this.janela = 0; // o respingo de luz e de som desta fração de segundo
    this.faiscas = 0;
    this.batidas = 0;
    this.cortados = 0;
  }

  /** Um Escudeiro acabou de entrar. A barra do broquel cresce junto com a vida dele. */
  nascer(e) {
    const { jogador } = this.horda.cena;
    e.broquelMax = (e.tipo.broquel.vida * e.vidaMax) / e.tipo.vida;
    e.broquel = e.broquelMax;
    e.mira = Math.atan2(jogador.y - e.y, jogador.x - e.x);
  }

  avancar(dt) {
    if ((this.janela -= dt) <= 0) { this.janela = RESPINGO.a_cada; this.faiscas = this.batidas = this.cortados = 0; }
    let n = 0;
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && (e.modo === 1 || e.modo === 2)) n++;
    this.avancando = n;
    for (const l of this.lascas) if (l.t >= 0) l.t += dt;
    for (const c of this.cortes) if (c.t >= 0) c.t += dt;
  }

  /** Um quadro de um deles. Devolve quanto do passo comum ele dá, ou -1 se este módulo já o moveu. */
  mover(e, dt, dist, pressa) {
    e.espera -= dt;
    if (e.modo === 1) return this.avisado(e);
    if (e.modo === 2) return this.correr(e, dt, pressa);
    if (e.modo === 3) { if (e.espera <= 0) this.levantar(e); return -1; }
    if (e.marcha > 0) return this.marchar(e, dt, pressa);
    if (e.broquel <= 0) return 1; // sem broquel, é um soldado comum e lento
    const alvo = e.alvo?.vivo ? e.alvo : this.horda.cena.jogador;
    this.virar(e, Math.atan2(alvo.y - e.y, alvo.x - e.x), e.tipo.broquel.giro * Math.min(1, pressa) * dt);
    if (alvo === e.alvo) return 1; // ocupado com um aliado seu: as costas ficam para você
    if (this.podeAvancar(e, dist)) { this.avisar(e); return -1; }
    return 1;
  }

  virar(e, angulo, passo) {
    const d = Math.atan2(Math.sin(angulo - e.mira), Math.cos(angulo - e.mira));
    e.mira += Math.abs(d) <= passo ? d : Math.sign(d) * passo;
  }

  /** Na fileira: em linha reta, no mesmo passo, sem virar e sem avançar. */
  marchar(e, dt, pressa) {
    const passo = e.velocidade * pressa * dt;
    e.x += e.vx * passo;
    e.y += e.vy * passo;
    e.sprite.flipX = e.vx < 0;
    return -1;
  }

  // O avanço

  podeAvancar(e, dist) {
    const { avanco } = e.tipo;
    if (e.espera > 0 || e.tonto > 0 || this.avancando >= avanco.juntos || dist > avanco.alcance) return false;
    const { jogador } = this.horda.cena;
    return diferencaDeAngulo(Math.atan2(jogador.y - e.y, jogador.x - e.x), e.mira) < DE_FRENTE;
  }

  avisar(e) {
    const { avanco } = e.tipo;
    const [comprimento, largura] = avanco.faixa;
    this.avancando++;
    e.modo = 1;
    e.espera = avanco.preparo;
    e.vx = Math.cos(e.mira);
    e.vy = Math.sin(e.mira);
    this.horda.cena.perigos.criar({
      forma: 'faixa', x: e.x, y: e.y, x2: e.x + e.vx * comprimento, y2: e.y + e.vy * comprimento,
      largura: largura * e.escala, aviso: avanco.preparo, ativo: 0, dono: e,
    });
    tocar('avancoAvisa', e);
  }

  avisado(e) {
    if (e.espera > 0) return -1;
    e.modo = 2;
    e.espera = e.tipo.avanco.distancia / e.tipo.avanco.velocidade;
    tocar('avancoCorre', e);
    return -1;
  }

  /** Nunca passa do fim da faixa: a pressa da Fúria não estica o avanço, só o que o atrasa o encurta. */
  correr(e, dt, pressa) {
    const { avanco } = e.tipo;
    const passo = avanco.velocidade * Math.min(1, pressa) * Math.min(dt, Math.max(0, e.espera + dt));
    e.x += e.vx * passo;
    e.y += e.vy * passo;
    if (e.espera <= 0) this.baixar(e);
    return -1;
  }

  /** Acabou o avanço: o escudo encosta no chão, e a frente dele fica aberta. */
  baixar(e) {
    const { baixa } = e.tipo.avanco;
    e.modo = 3;
    e.espera = baixa;
    e.manso = baixa; // é a sua vez de chegar perto
    this.horda.cena.dicas?.mostrar('guarda');
  }

  levantar(e) {
    e.modo = 0;
    e.espera = e.tipo.avanco.descanso;
  }

  // O que aparece

  /** O quadro em que ele aparece: a0 e a1 preparam, a2 e a3 correm, a4 é a guarda baixa, a5 e a6 o tombo. */
  quadro(e) {
    const { quadros, ataque } = e.visual;
    if (e.modo === 1) return ataque[e.espera > e.tipo.avanco.preparo / 2 ? 0 : 1];
    if (e.modo === 2) return ataque[2 + (Math.floor(e.espera * 12) & 1)];
    if (e.modo === 3) return ataque[e.quebrado ? 5 + (Math.floor(e.espera * 3) & 1) : 4];
    return quadros[Math.floor(e.fase) % quadros.length];
  }

  /** Foi preso ou erguido no meio do que fazia. */
  largar(e) {
    if (e.modo !== 1 && e.modo !== 2) return;
    if (e.modo === 1) this.horda.cena.perigos.apagarDe(e);
    this.levantar(e);
  }

  /**
   * Um golpe com origem em (ox, oy). Devolve o que chega à vida e deixa em "gasto" o que ficou no broquel.
   * "repetido" e golpe sem lado passam direto, sem bônus. Roda dentro de danificar: não pode ferir ninguém nem procurar na horda.
   */
  receber(e, valor, ox, oy, repetido) {
    this.gasto = 0;
    if (repetido || e.broquel <= 0 || e.modo === 3) return valor;
    const dx = ox - e.x;
    const dy = oy - e.y;
    if (dx * dx + dy * dy < NO_CORPO * NO_CORPO) return valor;
    const { cobre, costas } = e.tipo.broquel;
    const angulo = Math.atan2(dy, dx);
    if (diferencaDeAngulo(angulo, e.mira) > cobre) { this.cortar(e, angulo); return valor * (1 + costas); }
    this.gasto = Math.min(e.broquel, valor);
    e.broquel -= this.gasto;
    if (e.broquel <= 0) this.quebrar(e);
    else this.segurar(e, angulo);
    return valor - this.gasto;
  }

  /** Segurou: faísca na borda do escudo e uma batida seca. A horda inteira divide o mesmo tanto de luz e de som. */
  segurar(e, angulo) {
    const { cena } = this.horda;
    e.segurou = cena.estado.tempo;
    if (this.batidas < RESPINGO.batidas) { this.batidas++; tocar('broquel', e); }
    if (this.faiscas >= RESPINGO.faiscas) return;
    const n = Math.min(2, RESPINGO.faiscas - this.faiscas);
    this.faiscas += n;
    const longe = (NO_BRACO + 8) * e.escala;
    for (let i = 0; i < n; i++) cena.efeitos.impacto?.lascar(FAISCAS, e.x + Math.cos(angulo) * longe, e.y - TRONCO + Math.sin(angulo) * longe * 0.7, 70, Math.cos(angulo) * 45, Math.sin(angulo) * 30, 1);
  }

  /** Pelas costas: um corte branco e curto atravessa o corpo. */
  cortar(e, angulo) {
    if (this.cortados >= RESPINGO.cortes) return;
    this.cortados++;
    const c = this.cortes[this.proximo.cortes];
    this.proximo.cortes = (this.proximo.cortes + 1) % LASCAS;
    c.t = 0;
    c.sprite.setPosition(Math.round(e.x + Math.cos(angulo) * 5), Math.round(e.y - TRONCO - e.sobe * 0.4 + Math.sin(angulo) * 4))
      .setRotation(angulo + Math.PI / 2 + 0.5).setScale(0.5 * e.escala, 0.8).setTintMode(Phaser.TintModes.FILL).setTint(0xffffff);
  }

  /** O broquel se parte: ele cai sentado, levando mais dano, e levanta sem escudo. */
  quebrar(e) {
    if (!e.broquelMax || e.quebrado) return false;
    const b = e.elite ? e.tipo.broquel.elite : e.tipo.broquel;
    this.largar(e);
    e.broquel = 0;
    e.quebrado = true;
    e.modo = 3;
    e.espera = b.quebrado;
    e.manso = b.quebrado; // sentado, encostar nele não fere
    if (e.marcha > 0) { e.marcha = 0; e.atravessa = false; } // saiu da fileira
    this.horda.fragilizar(e, b.quebrado, b.fragil);
    this.estilhacar(e);
    tocar('broquelQuebra', e);
    return true;
  }

  /** A tábua parte e voa para o lado em que o escudo estava. */
  estilhacar(e) {
    const l = this.lascas[this.proximo.lascas];
    this.proximo.lascas = (this.proximo.lascas + 1) % LASCAS;
    l.t = 0;
    l.x = e.x + Math.cos(e.mira) * NO_BRACO;
    l.y = e.y - TRONCO + Math.sin(e.mira) * NO_BRACO * 0.6;
    l.vx = Math.cos(e.mira) * 34;
    l.sprite.setScale(e.escala).setFlipX(l.vx < 0);
    for (let i = 0; i < 5; i++) this.horda.cena.efeitos.impacto?.lascar(FAISCAS, l.x, l.y, 95, l.vx, 0, 1);
  }

  limpar() {
    this.guardar(0);
    for (const l of this.lascas) { l.t = -1; l.sprite.setVisible(false); }
    for (const c of this.cortes) { c.t = -1; c.sprite.setVisible(false); }
    this.avancando = 0;
  }

  guardar(de) {
    for (let i = de; i < this.emUso; i++) this.imagens[i].setVisible(false);
    this.emUso = de;
  }

  desenhar(tempo) {
    let n = 0;
    const base = this.horda.cena.jogador.y;
    for (const e of this.horda.vivos) {
      if (!e.vivo || e.modulo !== this || e.broquel <= 0) continue;
      if (!(e.marcha > 0)) e.sprite.flipX = Math.cos(e.mira) < 0; // o corpo olha para onde o escudo aponta
      if (n < NA_TELA) this.desenharBroquel(e, this.imagens[n++], tempo, 10 + Math.round(e.y - base) / 2000);
    }
    this.guardar(n);
    for (const l of this.lascas) {
      if (l.t < 0) continue;
      const f = l.t / LASCA_DURA;
      if (f >= 1) { l.t = -1; l.sprite.setVisible(false); continue; }
      l.sprite.setFrame(QUADROS.m[Math.min(2, Math.floor(f * 3))]).setPosition(Math.round(l.x + l.vx * l.t), Math.round(l.y - Math.sin(f * Math.PI) * 10)).setAlpha(f > 0.7 ? 0.6 : 1).setVisible(true);
    }
    for (const c of this.cortes) {
      if (c.t < 0) continue;
      if (c.t >= CORTE_DURA) { c.t = -1; c.sprite.setVisible(false); continue; }
      c.sprite.setFrame(Math.min(4, Math.floor((c.t / CORTE_DURA) * 5))).setVisible(true);
    }
  }

  /** Três vistas e três estados. De frente e de lado ele cobre o corpo, menos os olhos; de costas, o corpo é que cobre o escudo. */
  desenharBroquel(e, s, tempo, camada) {
    const cx = Math.cos(e.mira);
    const cy = Math.sin(e.mira);
    const vista = Math.abs(cx) > 0.72 ? 'l' : cy > 0 ? 'f' : 'c';
    const parte = e.broquel / e.broquelMax;
    const baixa = e.modo === 3;
    // No aviso ele puxa o escudo para o peito; na corrida, estende o braço.
    const longe = (e.modo === 1 ? NO_BRACO - 3 : e.modo === 2 ? NO_BRACO + 4 : NO_BRACO) * e.escala;
    const treme = e.modo === 1 && Math.floor(e.espera * 30) % 2 ? 1 : e.modo === 1 ? -1 : 0;
    const passo = e.modo || e.preso > 0 ? 0 : Math.floor(e.fase / 2) & 1; // sobe e desce com o andar
    s.setFrame(QUADROS[vista][parte > 0.66 ? 0 : parte > 0.33 ? 1 : 2])
      .setPosition(Math.round(e.x + cx * longe) + treme, Math.round(e.y - TRONCO * e.escala + cy * longe * 0.6 - e.altura) - passo + (vista === 'f' ? 8 : vista === 'c' ? -9 * e.escala : 0) + (baixa ? Math.round(9 * e.escala) : 0))
      .setFlipX(vista === 'l' && cx < 0).setScale(e.escala, e.escala * (baixa ? 0.62 : 1)).setDepth(camada + (vista === 'c' ? -0.0002 : 0.0002)).setVisible(true);
    // O golpe que ele segurou acende o escudo, e não o corpo.
    const aceso = tempo - e.segurou < CLARO && e.segurou >= 0;
    if (aceso) { e.brilho = 0; e.aceso = 0; e.amassa = 0; }
    const modo = aceso ? Phaser.TintModes.FILL : Phaser.TintModes.MULTIPLY;
    if (s.tintMode !== modo) s.setTintMode(modo);
    const cor = aceso ? 0xffffff : e.preso > 0 ? (e.gelo ? GELO : CHOQUE) : 0xffffff;
    if (s.tintTopLeft !== cor) s.setTint(cor);
  }
}

const tres = (nome) => [0, 1, 2].map((i) => `broquel_${nome}${i}`);
const QUADROS = { f: tres('f'), l: tres('l'), c: tres('c'), m: tres('m') };
