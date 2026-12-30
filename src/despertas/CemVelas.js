import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida } = CONTRASTE;
const [LIVRE, VOA, VELA, VOLTA] = [0, 1, 2, 3];

/** Martírio desperto: a lança fica fincada como vela, e as velas voltam todas juntas. */
export class CemVelas extends forma(Poder, 'martirio') {
  constructor(cena, dados) {
    super(cena, dados);
    this.espera = 0.4;
    this.pontos = 0;
    this.ritmo = 0;
    this.lancas = Array.from({ length: 34 }, () => ({ sprite: this.imagem('lanca_santa', 0, nitida), modo: LIVRE, t: 0, tique: 0, x: 0, y: 0, feridos: new Set() }));
    this.aureola = this.imagem('aureola_velas', 0, 19.4);
  }

  get velas() { return this.lancas.reduce((s, l) => s + (l.modo === VELA ? 1 : 0), 0); }

  medidor() { return Math.min(1, this.velas / this.forma.velas); }

  aoPerderVida(pontos) { this.guardar(pontos); }

  aoCurar(entrou) { this.guardar(entrou); }

  guardar(pontos) { this.pontos = Math.min(this.dados.guarda, this.pontos + pontos); }

  avancar(dt, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda } = cena;
    this.ritmo -= dt;
    if ((this.espera -= dt) <= 0 && horda.maisProximos(jogador.x, jogador.y, dados.alcance, 1).length) {
      this.espera = dados.recarga * atributos.recarga;
      this.guardar(n.sozinhas);
    }
    if (this.pontos >= 1 && this.ritmo <= 0) this.lancar(n);
    for (const l of this.lancas) {
      if (l.modo === VOA) this.voar(l, dt, n, atributos);
      else if (l.modo === VELA) this.arder(l, dt, n, atributos);
      else if (l.modo === VOLTA) this.voltar(l, dt, n, atributos);
    }
    if (this.velas >= f.velas) this.chamar();
  }

  lancar(n) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    const alvos = horda.maisProximos(jogador.x, jogador.y, dados.alcance, 10);
    const l = this.lancas.find((q) => q.modo === LIVRE);
    if (!alvos.length || !l) return;
    this.pontos -= 1;
    this.ritmo = dados.ritmo;
    const alvo = alvos[Math.floor(Math.random() * alvos.length)];
    const s = Math.random() * Math.PI;
    const x = jogador.x + Math.cos(s) * 26;
    const y = jogador.y - 8 - Math.sin(s) * 22;
    l.feridos.clear();
    // Cai um pouco além do alvo, e não no fim do voo: as velas ficam no meio da horda.
    const longe = Math.min(dados.alcance, Math.hypot(alvo.x - x, alvo.y - y) + 26);
    Object.assign(l, { modo: VOA, x, y, a: Math.atan2(alvo.y - y, alvo.x - x), t: longe / dados.velocidade, fura: n.fura });
    l.sprite.setVisible(true).setTexture('lanca_santa', 0).setOrigin(0.5).setRotation(l.a);
    tocar('martirio');
  }

  cortar(l, raio, dano, atributos) {
    this.cena.horda.noCirculo(l.x, l.y, raio * atributos.area, (e) => {
      if (l.fura <= 0 || l.feridos.has(e.serie)) return;
      l.feridos.add(e.serie);
      l.fura--;
      this.cena.efeitos.anim('cruz_luz', 5, e.x, e.y - e.sobe, { escala: 0.9, duracao: 0.26, camada: nitida, eco: false });
      this.ferir(e, dano, atributos, l.x - Math.cos(l.a) * 100, l.y - Math.sin(l.a) * 100, 50);
    });
  }

  voar(l, dt, n, atributos) {
    const { velocidade, raio } = this.dados;
    l.x += Math.cos(l.a) * velocidade * dt;
    l.y += Math.sin(l.a) * velocidade * dt;
    this.cortar(l, raio, n.dano, atributos);
    if ((l.t -= dt) > 0) return;
    Object.assign(l, { modo: VELA, t: this.forma.dura, tique: Math.random() * this.forma.ritmoVela });
    l.sprite.setTexture('vela_santa', 0).setOrigin(0.5, 0.88).setRotation(0);
  }

  arder(l, dt, n, atributos) {
    const { forma: f } = this;
    if ((l.t -= dt) <= 0) { this.largar(l); return; }
    if ((l.tique -= dt) > 0) return;
    l.tique += f.ritmoVela;
    this.cena.horda.noCirculo(l.x, l.y, f.raioVela * atributos.area, (e) => this.ferir(e, n.dano * f.parteVela, atributos, l.x, l.y));
  }

  /** As velas se arrancam do chão e voltam para você, atravessando tudo. */
  chamar() {
    const { cena } = this;
    for (const l of this.lancas) {
      if (l.modo !== VELA) continue;
      l.feridos.clear();
      Object.assign(l, { modo: VOLTA, t: 1.2, fura: 99 });
      l.sprite.setTexture('lanca_santa', 0).setOrigin(0.5);
    }
    cena.efeitos.anim('anel_luz', 6, cena.jogador.x, cena.jogador.y, { escala: 1.6, duracao: 0.4, camada: 9 });
    cena.efeitos.tremer(2.5, 160);
    tocar('presenca');
  }

  voltar(l, dt, n, atributos) {
    const { jogador } = this.cena;
    const { volta, parteVolta } = this.forma;
    const d = Math.hypot(jogador.x - l.x, jogador.y - l.y);
    l.a = Math.atan2(jogador.y - l.y, jogador.x - l.x);
    if (d < 14 || (l.t -= dt) <= 0) { this.largar(l); return; }
    const passo = Math.min(d, volta * dt);
    l.x += Math.cos(l.a) * passo;
    l.y += Math.sin(l.a) * passo;
    this.cortar(l, this.dados.raio * 1.5, n.dano * parteVolta, atributos);
  }

  largar(l) { l.modo = LIVRE; l.sprite.setVisible(false); }

  desenhar(tempo) {
    this.lancas.forEach((l, i) => {
      if (l.modo === LIVRE) return;
      l.sprite.setPosition(Math.round(l.x), Math.round(l.y));
      if (l.modo === VELA) l.sprite.setFrame(Math.floor(tempo * 8 + i) % 4).setAlpha(l.t < 1 && Math.floor(tempo * 12) % 2 ? 0.5 : 1);
      else l.sprite.setAlpha(1).setRotation(l.a);
    });
    const { x, y } = this.cena.jogador;
    this.aureola.setVisible(true).setFrame(Math.floor(tempo * 6) % 2).setPosition(Math.round(x), Math.round(y) - 14).setAlpha(0.35 + 0.65 * this.medidor());
  }
}
