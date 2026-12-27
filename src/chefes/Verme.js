import { Fera } from './Fera.js';
import { INIMIGOS } from '../dados/inimigos.js';
import * as desenho from '../arte/verme.js';
import { nomesDaPose } from '../arte/chefes.js';
import { COR } from '../arte/paleta.js';
import { anguloDoAnel, fimDoPerigo, raioDoAnel } from '../sistemas/perigo.js';
import { diferencaDeAngulo } from '../sistemas/geometria.js';
import { TELA } from '../sistemas/tela.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, atan2, hypot, min, max, floor, round, random, PI, abs } = Math;
const TAU = PI * 2;
const PASSO = 20; // entre dois gomos do corpo deitado
const GOMOS = 46;
const RACHAS = 26; // pedaços da rachadura à vista
const PASSO_DA_RACHA = 24;
const VELHA = 1.5; // segundos que um pedaço fica no chão
const BOCA_DO_BURACO = 21; // do ponto de colisão até o buraco, no desenho
const DO_ALTO = 200; // de onde a pedra cospida cai
const VOO = 0.55; // segundos da pedra no ar
const SOPRO = 0.6; // de uma lufada da boca à outra: o som para junto com ela
const POEIRA = 0xe0b070; // nunca rosa: o vento da boca não fere
const LEVANTA = 0.9; // depois do aperto, tempo em que encostar nele ainda não fere
const FOLEGO = 2.1; // passou disto embaixo da terra, ele volta de qualquer jeito
const ROSA = COR.perigo;

/**
 * Verme das Minas. Vive num buraco que ele mesmo abre: salta de outro, cospe a mina, deita o corpo em volta de você e suga o que houver na frente.
 * Debaixo da terra nada o fere, por no máximo dois segundos de cada vez e menos de um quarto da luta.
 */
export class Verme extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.fila = [...this.dados.abertura];
    this.escondido = 0; // segundos em que nada o feriu, somados
    this.submerso = 0; // segundos seguidos debaixo da terra; 0 à mostra
    this.segue = 0; // segundos em que a rachadura ainda corre atrás de você
    this.vezes = 0; // saltos que faltam na sequência
    this.volta = null; // o perigo do anel, enquanto o corpo está deitado
    this.sorvo = null; // a boca: { angulo, aberta, falta }
    this.semFome = 0; // até quando ele não abre a boca de novo
    this.mansoAte = 0;
    this.isca = null; // o barril que serve para a boca
    this.preso = null; // o barril que já voa para dentro da boca: { t, x, y }
    this.engolidos = [];
    this.brechas = 0; // quantas vezes ele engasgou
    this.rumo = 0;
    this.entrou = 0; // relógio do momento em que a pose de entrar começou
    if (!this.e) return;
    const imagem = (quadro, camada) => cena.add.image(0, 0, 'arte', quadro).setDepth(camada).setVisible(false);
    this.gomos = Array.from({ length: GOMOS }, (_, i) => imagem(i ? `verme_gomo_${i % 3}` : 'verme_rabo', 9.7));
    this.sombras = Array.from({ length: GOMOS }, () => imagem('verme_gomo_sombra', 9.1).setAlpha(0.5));
    this.rachas = Array.from({ length: RACHAS }, () => ({ x: 0, y: 0, a: 0, t: VELHA, sprite: imagem('verme_racha_3', 9.05) }));
    this.proximaRacha = 0;
    this.pedras = Array.from({ length: 9 }, () => ({ alvo: null, x: 0, y: 0, alto: 0, sprite: imagem('verme_pedra_0', 21) }));
    this.bala = imagem('barril_0', 21); // o barril no caminho da boca
    this.cova = imagem('verme_buraco_0', 9.2); // onde ele vai saltar
    this.antiga = imagem('verme_buraco_2', 9.15); // de onde ele saiu
    this.fechou = -9; // relógio de quando ele deixou o buraco antigo
    this.chao = cena.add.graphics().setDepth(9.3);
    this.sinais = cena.add.graphics().setDepth(17.9); // acima da horda, logo abaixo dos perigos
    // Funções criadas uma vez: rodam com a tela cheia.
    this.dt = 0;
    this.sugar = (o) => this.arrastarUm(o);
    this.afastar = (o) => this.empurrarUm(o);
    this.e.sprite.setVisible(false);
    this.submerso = 1e-6;
    tocar('vermeRacha', this.e);
  }

  // Chega por baixo

  alturaDaChegada() { return 0; }

  pousar() {
    this.emergir(this.e.x, this.e.y);
    this.cena.efeitos.tremer(4, 260);
    tocar(this.dados.pouso, this.e);
  }

  /** Longe demais, ele cava até você em vez de pular. Se já se escondeu muito, cospe de onde está. */
  surgirPerto() {
    if (this.ocupado > 0 || this.espera > 0 || !this.livre()) return false;
    this.buscando = true;
    this.fazer(this.podeCavar ? 'mergulho2' : 'cuspe', true);
    return false;
  }

  avancar(dt) {
    const { e, cena: { jogador } } = this;
    this.dt = dt;
    super.avancar(dt);
    if (!this.gomos) return;
    if (e.intocavel) this.escondido += dt;
    if (this.submerso > 0) this.submerso += dt;
    for (const r of this.rachas) if (r.t < VELHA) r.t += dt;
    if (this.chegando > 0) return;
    this.virarEtapa();
    if (this.segue > 0) this.perseguir(dt, jogador);
    if (this.submerso > FOLEGO && !this.agenda.length) this.emergir(e.x, e.y);
    if (this.volta) this.avancarAnel(dt);
    if (this.sorvo) this.avancarBoca(dt);
    if (this.preso) this.avancarPreso(dt);
    if (this.volta || this.sorvo || this.relogio < this.mansoAte) e.manso = 1; // deitado ou sugando, só fere o que está marcado no chão
    // Quem passou muito tempo longe da luta não fica esperando: ele cava até lá.
    if (hypot(jogador.x - e.x, jogador.y - e.y) > this.dados.mergulho2.longe) this.surgirPerto();
  }

  // Quando cada golpe serve

  /** Os três primeiros ataques são sempre os mesmos: a boca aparece cedo, porque ela é a lição da luta. */
  atacar() {
    const opcoes = this.opcoes();
    while (this.fila.length) { const id = this.fila.shift(); if (opcoes.includes(id)) { this.fazer(id); return; } }
    if (this.evento) opcoes.push('absorvido');
    const livres = opcoes.filter((a) => a !== this.ultimo);
    const lista = livres.length ? livres : opcoes;
    this.fazer(lista[floor(random() * lista.length)]);
  }

  opcoes() {
    this.buscando = false;
    return super.opcoes().filter((id) => (id === 'boca' ? this.relogio >= this.semFome : id === 'mergulho2' ? this.podeCavar : true));
  }

  get saltos() { const { fases, mergulho2: n } = this.dados; return n.vezes[fases.filter((f) => this.parteDaVida <= f.vida).length]; }

  /** A luta é com ele à mostra: se já se escondeu demais, dá outro golpe. */
  get podeCavar() {
    const n = this.dados.mergulho2;
    const saltos = this.buscando ? 1 : this.saltos;
    const some = n.segue + n.aviso - (n.entra - 0.2);
    return this.escondido + some * saltos <= n.fatia * (this.relogio + saltos * (n.segue + n.aviso + n.parado) + 1);
  }

  fazer(id, perto = false) {
    this.buscando = perto; // só foi atrás de você: um salto basta
    super.fazer(id);
    if (id === 'salva') tocar('chefe_cuspe', this.e);
  }

  // O salto

  mergulho2() {
    const n = this.dados.mergulho2;
    this.vezes = this.buscando ? 1 : this.saltos;
    this.descer();
    this.cacar(n.segue);
    this.parar(0.2 + n.segue + n.aviso + 0.5);
  }

  /** Curva-se e entra no chão, ainda à mostra. */
  descer() {
    this.entrou = this.relogio;
    this.entrando = true;
    this.e.sprite.setFlipX(this.cena.jogador.x < this.e.x);
    this.marcar(this.dados.mergulho2.entra, () => this.sumir());
  }

  sumir() {
    const { e, cena: { efeitos } } = this;
    this.entrando = false;
    this.submerso = 1e-6;
    e.intocavel = true;
    e.sprite.setVisible(false);
    this.fechou = this.relogio;
    this.antiga.setPosition(round(e.x), round(e.y + BOCA_DO_BURACO));
    efeitos.fagulhas('terra', 12, e.x, e.y + 16, 110);
    efeitos.tremer(2, 160);
  }

  /** A rachadura segue você sem ferir, para e vira o golpe. */
  cacar(tempo) {
    const n = this.dados.mergulho2;
    this.marcar(0.2, () => {
      const { e } = this;
      this.segue = tempo;
      this.ponta = { x: e.x, y: e.y + BOCA_DO_BURACO, andou: PASSO_DA_RACHA };
      tocar('vermeRacha', e);
    });
    this.marcar(0.2 + tempo, () => {
      const { e, cena: { efeitos } } = this;
      const { x, y } = this.ondeSaltar();
      this.segue = 0;
      this.ponta = null;
      e.x = x;
      e.y = y;
      this.alvo = this.perigo({ forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, ativo: n.ativo, dano: n.dano, aoDisparar: () => this.saltar(x, y) });
      efeitos.fagulhas('terra', 6, x, y, 70);
    });
  }

  /** Debaixo de você, a não ser que ali seja lava ou vá virar: nela ninguém o alcançaria. */
  ondeSaltar() {
    const { jogador, mare } = this.cena;
    const { x, y } = jogador;
    const perto = mare?.ativa && (mare.emLava?.(x, y) || mare.fase !== 'baixa' && mare.fase !== 'desce' && mare.vaiAlagar?.(x, y));
    return (perto && mare.secoPerto?.(x, y, this.dados.mergulho2.seco, 12)) || { x, y };
  }

  perseguir(dt, { x, y }) {
    const { ponta: p } = this;
    // Alcança você bem na hora em que para, venha de onde vier.
    const f = min(1, dt / this.segue);
    this.segue -= dt;
    if (!p) return;
    const dx = (x - p.x) * f;
    const dy = (y - p.y) * f;
    p.x += dx;
    p.y += dy;
    if (this.submerso > 0) { this.e.x = p.x; this.e.y = p.y; }
    this.rumo = atan2(dy, dx);
    if ((p.andou += hypot(dx, dy)) < PASSO_DA_RACHA) return;
    p.andou = 0;
    const r = this.rachas[this.proximaRacha];
    this.proximaRacha = (this.proximaRacha + 1) % RACHAS;
    r.x = p.x;
    r.y = p.y;
    r.a = this.rumo;
    r.t = 0;
    this.cena.efeitos.pedacos?.explode?.(1, p.x, p.y);
  }

  saltar(x, y) {
    const { cena: { efeitos, horda } } = this;
    const n = this.dados.mergulho2;
    this.emergir(x, y);
    this.ferirComuns(n.horda, 'feras', x, y, (fn) => horda.noCirculo(x, y, n.raio, fn));
    if (--this.vezes <= 0) return;
    this.marcar(n.parado, () => { this.descer(); this.cacar(n.segue); });
    super.parar(n.parado + 0.2 + n.segue + n.aviso + 0.5);
  }

  emergir(x, y) {
    const { e, cena: { jogador, efeitos } } = this;
    this.submerso = 0;
    this.segue = 0;
    this.entrando = false;
    this.ponta = null;
    this.alvo = null;
    e.x = x;
    e.y = y;
    e.intocavel = false;
    e.sprite.setVisible(true).setFlipX(jogador.x < x);
    this.saltou = this.relogio;
    efeitos.tremer(4, 220);
    efeitos.fagulhas('terra', 18, x, y + 10, 150);
    efeitos.anim('racha_chao', 7, x, y + BOCA_DO_BURACO, { duracao: 0.4, camada: 9.1 });
  }

  // As pedras

  cuspe() { this.cuspir(this.anguloDaHeroina()); this.parar(this.dados.cuspe.aviso + this.dados.cuspe.quantidade * this.dados.cuspe.intervalo + 0.45); }

  /** Extra da segunda volta: a outra leva cai onde a primeira deixou passagem. */
  salva() {
    const n = this.dados.cuspe;
    const a = this.anguloDaHeroina();
    const longe = this.alcanceDoCuspe();
    this.cuspir(a, { longe });
    this.cuspir(a, { longe, quantidade: n.quantidade - 1, atraso: this.dados.salva.depois });
    this.parar(n.aviso + this.dados.salva.depois + 0.75);
  }

  alcanceDoCuspe() {
    const { e, cena: { jogador }, dados: { cuspe: n } } = this;
    return min(n.longe, max(n.perto, hypot(jogador.x - e.x, jogador.y - e.y)));
  }

  /** Um leque de marcas com um vão entre cada duas. "levas" são os engolidos que voltam com cada pedra. */
  cuspir(angulo, { quantidade = this.dados.cuspe.quantidade, longe = this.alcanceDoCuspe(), atraso = 0, levas = null } = {}) {
    const { e, cena: { efeitos, horda } } = this;
    const n = this.dados.cuspe;
    const entre = (n.raio * 2 + n.vao) / longe;
    const boca = desenho.vermeEm('verme_cuspe_0') ?? { x: 0, y: -30 };
    e.sprite.setFlipX(cos(angulo) < 0);
    for (let i = 0; i < quantidade; i++) {
      const lado = i - (quantidade - 1) / 2;
      const a = angulo + lado * entre;
      const d = longe + (floor(abs(lado)) % 2 ? n.desnivel : 0);
      const x = e.x + cos(a) * d;
      const y = e.y + sin(a) * d;
      const p = this.perigo({ forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, atraso: atraso + i * n.intervalo, dano: n.dano, aoDisparar: () => {
        efeitos.tremer(2, 90);
        efeitos.fagulhas('terra', 9, x, y, 120);
        this.ferirComuns(n.horda, 'feras', x, y, (fn) => horda.noCirculo(x, y, n.raio, fn));
        if (levas) this.devolver(levas[i], x, y);
      } });
      const pedra = this.pedras.find((q) => !q.alvo);
      if (pedra) { pedra.alvo = p; pedra.x = e.x + boca.x * (e.sprite.flipX ? -1 : 1); pedra.y = e.y; pedra.alto = this.dados.sobe - boca.y; }
    }
  }

  // O corpo em volta de você

  /** A cabeça corre em volta de você deitando o corpo. A saída fica entre ela e o rabo, e gira no rumo dela. */
  anel() {
    const { e, cena: { jogador, horda, efeitos } } = this;
    const n = this.dados.anel;
    const { x, y } = jogador;
    const vem = atan2(e.y - y, e.x - x);
    const fecha = (n.raio - n.ate) / n.velocidade;
    this.lado = this.ladoSeco(x, y, vem);
    this.deOnde = hypot(e.x - x, e.y - y);
    this.volta = this.perigo({ forma: 'anel', corpo: true, x, y, r0: n.raio, velocidade: -n.velocidade, espessura: n.espessura, brecha: n.brecha, giro: this.lado * n.gira,
      angulo: vem - this.lado * (n.brecha + n.gira * n.deita), aviso: n.aviso, ativo: fecha, dano: n.dano, aoDisparar: () => efeitos.tremer(3, 260) });
    // O meio também cai no fim: ficar parado nele não é saída.
    this.perigo({ forma: 'circulo', x, y, raio: n.meio, aviso: n.aviso + fecha, dano: n.dano, aoDisparar: () => {
      efeitos.tremer(4, 260);
      efeitos.fagulhas('terra', 20, x, y, 150);
      this.ferirComuns(n.horda, 'feras', x, y, (fn) => horda.noCirculo(x, y, n.meio + 10, fn));
      this.erguer();
    } });
    this.parar(n.aviso + fecha + 0.6);
  }

  /** Entre os dois rumos, o que leva a saída para longe da lava. */
  ladoSeco(x, y, vem) {
    const { mare } = this.cena;
    const n = this.dados.anel;
    const algum = random() < 0.5 ? 1 : -1;
    if (!mare?.ativa || !mare.vaiAlagar) return algum;
    const molhado = (lado) => {
      const a = vem - lado * n.brecha + lado * n.gira * n.aviso;
      let soma = 0;
      for (const d of [60, 100, 140, 180]) if (mare.vaiAlagar(x + cos(a) * d, y + sin(a) * d)) soma++;
      return soma;
    };
    return molhado(algum) <= molhado(-algum) ? algum : -algum;
  }

  /** De 0 a 1: quanto do corpo já está no chão. */
  get deitado() { const n = this.dados.anel; return min(1, max(0, (this.volta.t - n.deita) / (n.aviso - n.deita - 0.1))); }

  /** Onde fica, em volta de você, a fração f do corpo: 0 é o rabo, 1 é a cabeça. */
  noAnel(f) {
    const { volta: p, lado } = this;
    const o = (this.lugar ??= { x: 0, y: 0, a: 0 });
    const a = anguloDoAnel(p, p.t) + lado * (p.brecha + f * (TAU - 2 * p.brecha));
    // Ele parte de onde estava e só entra na roda no primeiro terço da volta.
    const fora = max(0, 1 - f * 3) * (1 - this.deitado);
    const r = raioDoAnel(p, p.t) + (this.deOnde - p.r0) * fora;
    o.x = p.x + cos(a) * r;
    o.y = p.y + sin(a) * r;
    o.a = a + (lado * PI) / 2;
    return o;
  }

  avancarAnel(dt) {
    const { e, volta: p, cena } = this;
    const n = this.dados.anel;
    if (p.t >= fimDoPerigo(p) || !cena.perigos.lista.includes(p)) { this.erguer(); return; }
    if (p.t < n.deita) return;
    const c = this.noAnel(this.deitado);
    e.x = c.x;
    e.y = c.y;
    e.sobe = 0;
    e.sprite.setFlipX(false).setFlipY(cos(c.a) < 0).setRotation(c.a);
    if (!p.disparou) { if (random() < 0.5) cena.efeitos.pedacos?.explode?.(1, c.x, c.y); return; }
    this.passoDaCerca = n.empurra * dt;
    this.raioDaCerca = raioDoAnel(p, p.t);
    cena.horda.noCirculo(p.x, p.y, this.raioDaCerca + n.espessura, this.afastar);
  }

  /** O corpo é parede para a horda: quem está fora fica fora, e quem está dentro vai com ele. */
  empurrarUm(o) {
    const { volta: p } = this;
    if (o.tipo.chefe || o.suspenso || o.daCena || o.intocavel) return;
    const dx = o.x - p.x;
    const dy = o.y - p.y;
    const d = hypot(dx, dy) || 1;
    const falta = this.dados.anel.espessura / 2 + o.raio - abs(d - this.raioDaCerca);
    if (falta <= 0 || diferencaDeAngulo(atan2(dy, dx), anguloDoAnel(p, p.t)) <= p.brecha) return;
    const passo = (min(falta, this.passoDaCerca) * (d < this.raioDaCerca ? -1 : 1)) / d;
    this.cena.horda.deslocar(o, dx * passo, dy * passo);
  }

  /** O corpo volta para dentro da terra, e ele se ergue onde a cabeça parou. */
  erguer() {
    if (!this.volta) return;
    const { e, cena: { jogador, efeitos } } = this;
    for (let i = 0; i < 9; i++) { const { x, y } = this.noAnel(i / 9); efeitos.fagulhas('terra', 3, x, y, 80); } // o corpo afunda
    this.volta = null;
    this.endireitar();
    this.saltou = this.relogio;
    this.mansoAte = this.relogio + LEVANTA;
    e.sprite.setFlipX(jogador.x < e.x);
    efeitos.fagulhas('terra', 14, e.x, e.y + 10, 120);
  }

  endireitar() {
    this.e.sobe = this.dados.sobe;
    this.e.sprite.setRotation(0).setFlipY(false);
  }

  // A boca

  boca() {
    const { e, cena } = this;
    const n = this.dados.boca;
    const angulo = this.anguloDaHeroina();
    cena.dicas?.mostrar('boca');
    e.sprite.setFlipX(cos(angulo) < 0);
    this.sorvo = { angulo, aberta: false, falta: n.aviso + n.dura };
    // Só a goela fere, e ela está marcada. O vento em volta só puxa.
    this.perigo({ forma: 'circulo', x: e.x + cos(angulo) * n.goela.adiante, y: e.y + sin(angulo) * n.goela.adiante, raio: n.goela.raio, aviso: n.aviso, ativo: n.dura, dano: n.goela.dano, aoDisparar: () => { if (this.sorvo) this.sorvo.aberta = true; } });
    this.chamarIsca(angulo);
    this.parar(n.aviso + n.dura + 0.3);
  }

  /** Durante a boca sempre há um barril por perto. Se nenhum estiver, um entra pela borda da tela, do lado oposto ao dele. */
  chamarIsca(angulo) {
    const { cena, cena: { jogador, horda } } = this;
    const n = this.dados.boca;
    this.isca = null;
    if (!INIMIGOS.barril) return;
    let perto = n.isca.perto;
    for (const o of horda.vivos) {
      if (!this.serveDeIsca(o)) continue;
      const d = hypot(o.x - jogador.x, o.y - jogador.y);
      if (d < perto) { perto = d; this.isca = o; }
    }
    if (this.isca) { this.proteger(this.isca); return; }
    const ux = cos(angulo);
    const uy = sin(angulo);
    const longe = min((TELA.width / 2 + n.isca.borda) / max(1e-6, abs(ux)), (TELA.height / 2 + n.isca.borda) / max(1e-6, abs(uy)));
    // Entra na hora certa para chegar com a boca já aberta.
    const { e } = this;
    const ate = max(0, longe + hypot(jogador.x - e.x, jogador.y - e.y) - n.alcance);
    this.marcar(max(0.05, n.aviso + n.isca.chega - ate / n.isca.velocidade), () => {
      if (!this.sorvo || this.preso) return;
      const o = cena.surgir('barril', 1, { x: jogador.x + ux * longe, y: jogador.y + uy * longe }, { reserva: true });
      if (!o) return;
      o.velocidade = n.isca.velocidade;
      this.proteger(o);
      this.isca = o;
    });
  }

  /** Nem as suas magias nem a lava derrubam no caminho o barril que ele vai engolir. */
  proteger(o) { o.intocavel = true; o.isca = o.serie; }

  /** Um Barril Vivo ainda de pé, que não foi chutado nem está para explodir. */
  serveDeIsca(o) { return o.vivo && o.tipo === INIMIGOS.barril && !o.elite && !o.suspenso && !(o.modo > 0); }

  noCone(x, y, alcance = this.dados.boca.alcance) {
    const { e, sorvo: s } = this;
    const dx = x - e.x;
    const dy = y - e.y;
    return dx * dx + dy * dy <= alcance * alcance && diferencaDeAngulo(atan2(dy, dx), s.angulo) <= this.dados.boca.abertura;
  }

  avancarBoca(dt) {
    const { e, sorvo: s, cena: { jogador, horda } } = this;
    const n = this.dados.boca;
    s.falta -= dt;
    if (s.aberta && !this.preso) {
      if ((s.sopro = (s.sopro ?? 0) - dt) <= 0) { s.sopro = SOPRO; tocar('vermePuxa', e); }
      if (this.noCone(jogador.x, jogador.y)) {
        const d = hypot(e.x - jogador.x, e.y - jogador.y) || 1;
        jogador.arrastar?.(((e.x - jogador.x) / d) * n.puxa, ((e.y - jogador.y) / d) * n.puxa);
      }
      this.achado = null;
      this.buscarBarril();
      if (this.achado) { this.engolirBarril(this.achado); return; }
      horda.noCirculo(e.x, e.y, n.alcance, this.sugar);
    }
    if (s.falta <= 0 && !this.preso) this.fecharBoca();
  }

  buscarBarril() {
    const { barril } = INIMIGOS;
    if (!barril) return;
    for (const o of this.cena.horda.vivos) if (o.vivo && o.tipo === barril && !o.suspenso && this.noCone(o.x, o.y)) { this.achado = o; return; }
  }

  /** O vento leva a horda depressa. Os comuns que chegam à boca somem lá dentro, até ela encher. */
  arrastarUm(o) {
    const { e, sorvo: s, engolidos } = this;
    const n = this.dados.boca;
    if (o === e || o.tipo.chefe || o.suspenso || o.intocavel || o.daCena || o.estreia || o.preso > 0 || (o.modulo && o.modo > 0) || !this.noCone(o.x, o.y, n.alcance + o.raio)) return;
    const x = e.x + cos(s.angulo) * n.goela.adiante;
    const y = e.y + sin(s.angulo) * n.goela.adiante;
    this.cena.horda.puxar(o, x, y, n.horda, this.dt);
    if (o.elite || engolidos.length >= n.cabem || (o.x - x) ** 2 + (o.y - y) ** 2 > n.goela.raio ** 2 || !this.cena.horda.suspender(o)) return;
    o.intocavel = true;
    o.sprite.setVisible(false);
    engolidos.push({ e: o, serie: o.serie });
  }

  /** Nenhum barril entrou: ele fecha a boca e devolve o que não quis. */
  fecharBoca() {
    const { engolidos } = this;
    const n = this.dados.boca;
    const { angulo } = this.sorvo;
    this.sorvo = null;
    this.soltarIsca();
    if (!engolidos.length) return;
    const quantidade = min(n.marcas, engolidos.length);
    const levas = Array.from({ length: quantidade }, () => []);
    engolidos.forEach((q, i) => levas[i % quantidade].push(q));
    this.ultimo = 'cuspe';
    this.tempoDePose = 0;
    this.cuspir(angulo, { quantidade, levas });
    this.parar(this.dados.cuspe.aviso + 0.5);
    tocar('chefe_cuspe', this.e);
  }

  /** Põe de volta no chão quem ele tinha engolido. A vaga pode já ser de outro inimigo: a série diz. */
  devolver(leva, x, y) {
    const { horda } = this.cena;
    leva.forEach(({ e: o, serie }, i) => {
      const k = this.engolidos.findIndex((q) => q.e === o);
      if (k >= 0) this.engolidos.splice(k, 1);
      if (!o.vivo || o.serie !== serie) return;
      const a = (i / leva.length) * TAU + random();
      horda.soltar(o);
      o.intocavel = false;
      o.x = x + cos(a) * 8;
      o.y = y + sin(a) * 8;
      o.kx = cos(a) * 110;
      o.ky = sin(a) * 110;
      o.manso = 0.4;
      o.sprite.setVisible(true);
    });
  }

  soltarIsca() {
    const { isca: o } = this;
    this.isca = null;
    if (!o?.vivo || o.isca !== o.serie) return;
    o.intocavel = false;
    o.isca = 0;
    o.velocidade = min(o.velocidade, o.tipo.velocidade * 1.1);
  }

  /** O barril entrou no vento: dali em diante ele é do Verme, com o pavio e tudo. */
  engolirBarril(o) {
    const { cena, e } = this;
    if (this.isca !== o) this.soltarIsca(); // entrou outro na frente: a isca volta a ser um barril comum
    this.isca = null;
    this.preso = { t: 0, x: o.x, y: o.y };
    if (!cena.barris?.engolir(o)) { o.vivo = false; o.sprite.setVisible(false); }
    this.semFome = this.relogio + this.dados.boca.folga;
    this.parar(this.dados.boca.isca.engole + 0.2);
    tocar('vermeEngole', e);
  }

  avancarPreso(dt) {
    const { preso: p, e, bala } = this;
    p.t += dt;
    const f = min(1, p.t / this.dados.boca.isca.engole);
    const boca = desenho.vermeEm?.(e.quadro);
    const x = e.x + (boca ? boca.x * (e.sprite.flipX ? -1 : 1) : 0);
    const y = e.y + (boca ? boca.y - this.dados.sobe : -40);
    bala.setPosition(round(p.x + (x - p.x) * f * f), round(p.y + (y - p.y) * f * f - sin(f * PI) * 18)).setRotation(p.t * 14).setScale(1 - 0.4 * f).setVisible(f < 1);
    if (f >= 1) this.engasgar();
  }

  /** O truque da luta: o barril explode por dentro, e quem já estava lá vai junto. */
  engasgar() {
    const { e, cena, cena: { efeitos, horda } } = this;
    this.preso = null;
    this.sorvo = null;
    this.brechas++;
    cena.perigos.apagarDe(this);
    for (const q of this.pedras) q.alvo = null;
    const levas = [...this.engolidos];
    this.devolver(levas, e.x, e.y);
    for (const q of levas) if (q.e.vivo && q.e.serie === q.serie) cena.danificar(q.e, q.e.vidaMax * 2, 'feras', e.x, e.y, 160, true);
    this.tombar(this.dados.engasgado);
    this.semFome = this.relogio + this.dados.boca.folga;
    efeitos.explosao(e.x, e.y - 20, 46);
    efeitos.explosao(e.x + (e.sprite.flipX ? -40 : 40), e.y - 34, 30);
    efeitos.fagulhas('fogo', 22, e.x, e.y - 20, 170);
    horda.noCirculo(e.x, e.y, 60, (q) => { if (!q.tipo.chefe && !q.suspenso) { q.kx += (q.x - e.x) * 4; q.ky += (q.y - e.y) * 4; } });
    tocar('vermeEngasga', e);
  }

  // A pose

  quadroDoAtaque() {
    const { quadros } = this.dados;
    if (this.tombada > 0) return super.quadroDoAtaque();
    if (this.volta) {
      if (this.volta.t >= this.dados.anel.deita) return 'verme_cabeca';
      return this.quadroUnico('anel_aviso', this.volta.t, 9) ?? quadros[0];
    }
    if (this.entrando) return this.quadroUnico('mergulho2_aviso', this.relogio - this.entrou, 15) ?? quadros[0];
    const desde = this.relogio - this.saltou;
    if (desde < 0.42) return this.quadroUnico('mergulho2', desde, 12) ?? quadros[0];
    const id = this.ultimo === 'salva' ? 'cuspe' : this.ultimo;
    if (id !== 'boca' && id !== 'cuspe') return quadros[floor(this.relogio * 7) % quadros.length];
    const aviso = this.dados[id].aviso - (id === 'cuspe' ? VOO : 0); // a pedra já sai no fim do aviso, para bater na hora
    const segunda = this.ultimo === 'salva' && this.tempoDePose > aviso + 0.45; // ele enche a garganta outra vez
    const t = this.tempoDePose - (segunda ? this.dados.salva.depois : 0);
    if (t < aviso) return this.quadroUnico(`${id}_aviso`, t, 6) ?? quadros[0];
    if (id === 'cuspe') return t < aviso + 0.5 ? this.quadroUnico('cuspe', t - aviso, 9) ?? quadros[0] : quadros[floor(this.relogio * 7) % quadros.length];
    if (!this.sorvo) return quadros[0];
    const p = (this.poses.boca ??= nomesDaPose(this.id, 'boca') ?? quadros);
    return p[floor(this.relogio * 9) % p.length];
  }

  /** Quadro de uma pose que toca uma vez e para no último. */
  quadroUnico(pose, t, porSegundo) {
    const p = (this.poses[pose] ??= nomesDaPose(this.id, pose) ?? []);
    return p[min(p.length - 1, max(0, floor(t * porSegundo)))];
  }

  // O que se vê

  desenhar(tempo) {
    if (!this.gomos) return;
    this.desenharCorpo();
    this.desenharRachadura(tempo);
    this.desenharBuracos();
    this.desenharPedras(tempo);
    this.desenharVento(tempo);
  }

  /** O corpo deitado, do rabo até onde a cabeça já passou. */
  desenharCorpo() {
    const { volta: p, gomos, sombras } = this;
    if (!p || p.t < this.dados.anel.deita) {
      if (this.cercado) { this.cercado = false; for (let i = 0; i < GOMOS; i++) { gomos[i].setVisible(false); sombras[i].setVisible(false); } }
      return;
    }
    this.cercado = true;
    const ate = this.deitado;
    const cabem = min(GOMOS, floor(((TAU - 2 * p.brecha) * raioDoAnel(p, p.t)) / PASSO));
    for (let i = 0; i < GOMOS; i++) {
      const f = i / cabem;
      const aparece = i < cabem && f <= ate;
      gomos[i].setVisible(aparece);
      sombras[i].setVisible(aparece);
      if (!aparece) continue;
      const { x, y, a } = this.noAnel(f);
      // O rabo aponta para trás. Virado para a esquerda, o gomo se espelha para a luz continuar vindo de cima.
      const giro = i ? a : a + PI;
      gomos[i].setPosition(round(x), round(y)).setRotation(giro).setFlipY(cos(giro) < 0).setDepth(9.6 + (y - p.y) / 5000);
      sombras[i].setPosition(round(x), round(y + 5));
    }
  }

  desenharRachadura(tempo) {
    const { chao: g, rachas, ponta } = this;
    g.clear();
    for (const r of rachas) {
      const viva = r.t < VELHA;
      if (r.sprite.visible !== viva) r.sprite.setVisible(viva);
      if (!viva) continue;
      const some = min(1, (VELHA - r.t) / 0.5);
      r.sprite.setFrame(`verme_racha_${min(3, floor(r.t / 0.14))}`).setPosition(round(r.x), round(r.y)).setRotation(r.a).setFlipY(cos(r.a) < 0).setAlpha(some);
      // O risco rosa por cima diz que ela é perigo.
      const [c, s] = [cos(r.a), sin(r.a)];
      g.lineStyle(3, ROSA, 0.85 * some).beginPath().moveTo(r.x - c * 13, r.y - s * 13).lineTo(r.x - c * 4 - s * 4, r.y - s * 4 + c * 4).lineTo(r.x + c * 4 + s * 4, r.y + s * 4 - c * 4).lineTo(r.x + c * 13, r.y + s * 13).strokePath();
    }
    if (ponta && this.segue > 0) g.lineStyle(2, ROSA, 0.7 + 0.3 * sin(tempo * 20)).strokeEllipse(ponta.x, ponta.y, 26, 14);
  }

  desenharBuracos() {
    const { cova, antiga, alvo } = this;
    const marca = alvo && !alvo.disparou;
    const chega = this.chegando > 0;
    cova.setVisible(Boolean(marca || chega));
    if (marca || chega) {
      const { x, y } = marca ? alvo : this.e;
      cova.setPosition(round(x) + (floor(this.relogio * 24) % 2), round(y + (marca ? 4 : BOCA_DO_BURACO)));
    }
    const some = this.fechou + 1.2 - this.relogio;
    antiga.setVisible(some > 0);
    if (some > 0) antiga.setAlpha(min(1, some / 0.5));
  }

  /** A pedra sai da boca no fim do aviso e cai na marca dela. */
  desenharPedras(tempo) {
    for (const q of this.pedras) {
      const { alvo: p, sprite: s } = q;
      if (!p) { if (s.visible) s.setVisible(false); continue; }
      const f = 1 - (p.aviso - p.t) / VOO;
      if (f >= 1) { q.alvo = null; s.setVisible(false); continue; }
      if (f < 0) { s.setVisible(false); continue; }
      const alto = q.alto * (1 - f) + 4 * f * (1 - f) * DO_ALTO * 0.45;
      s.setFrame(`verme_pedra_${floor(tempo * 14) % 4}`).setPosition(round(q.x + (p.x - q.x) * f), round(q.y + (p.y - q.y) * f - alto)).setVisible(true);
    }
  }

  /** O vento da boca, na cor da poeira, e em azul claro o barril que serve. */
  desenharVento(tempo) {
    const { sinais: g, sorvo: s, e, isca } = this;
    g.clear();
    if (!s) return;
    const n = this.dados.boca;
    const { x, y } = e;
    const [de, ate] = [s.angulo - n.abertura, s.angulo + n.abertura];
    const cheio = s.aberta ? 1 : min(1, this.tempoDePose / n.aviso);
    g.fillStyle(POEIRA, 0.05 + 0.06 * cheio).slice(x, y, n.alcance, de, ate).fillPath();
    g.lineStyle(1, POEIRA, 0.35 + 0.35 * cheio).slice(x, y, n.alcance, de, ate).strokePath();
    // Os riscos correm para dentro: é o rumo do puxão.
    for (let i = 0; i < 14; i++) {
      const f = 1 - ((tempo * (s.aberta ? 1.5 : 0.5) + i * 0.37) % 1);
      const a = de + (((i * 5) % 14) + 0.5) / 14 * (ate - de);
      const r = 40 + f * (n.alcance - 46);
      const c = 8 + 12 * f;
      g.lineStyle(s.aberta ? 2 : 1, POEIRA, (s.aberta ? 0.75 : 0.35) * (1 - f * 0.6)).lineBetween(x + cos(a) * r, y + sin(a) * r, x + cos(a) * (r + c), y + sin(a) * (r + c));
    }
    if (!isca?.vivo || isca.isca !== isca.serie) return; // o corpo já pode ser de outro inimigo
    const pulsa = sin(tempo * 9);
    g.lineStyle(2, COR.seguro, 0.95).strokeCircle(isca.x, isca.y - 6, 15 + pulsa * 1.5);
    const a = atan2(y - isca.y, x - isca.x);
    for (let i = 0; i < 3; i++) {
      const r = 24 + i * 9 + ((tempo * 24) % 9);
      const [px, py] = [isca.x + cos(a) * r, isca.y - 6 + sin(a) * r];
      g.lineStyle(2, COR.seguro, 0.85 - i * 0.2).beginPath().moveTo(px - cos(a - 0.7) * 5, py - sin(a - 0.7) * 5).lineTo(px, py).lineTo(px - cos(a + 0.7) * 5, py - sin(a + 0.7) * 5).strokePath();
    }
  }

  cair() {
    const { cena } = this;
    this.devolver([...this.engolidos], this.e.x, this.e.y);
    this.soltarIsca();
    this.volta = this.sorvo = this.preso = this.alvo = this.ponta = null;
    this.segue = this.submerso = 0;
    this.endireitar(); // antes da cena, que o mostra de pé
    super.cair();
    for (const lista of [this.gomos, this.sombras]) for (const s of lista ?? []) s.destroy();
    for (const q of [...(this.rachas ?? []), ...(this.pedras ?? [])]) q.sprite.destroy();
    for (const s of [this.cova, this.antiga, this.bala, this.chao, this.sinais]) s?.destroy();
    this.gomos = null;
    cena.efeitos.fagulhas('terra', 26, this.e.x, this.e.y, 170);
  }
}
