import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

const { nitida, fundo } = CONTRASTE;

/** Obelisco desperto: gigantes de pedra tombam sobre a horda, um nascendo da ponta do outro. O círculo que protege segue você. */
export class QuedaDosGigantes extends forma(Poder, 'obelisco') {
  constructor(cena, dados) {
    super(cena, dados);
    this.chao = this.imagem('circulo_sol', 0, 3.5);
    this.gigantes = Array.from({ length: 10 }, () => ({ sprite: this.imagem('gigante_sol', 0, fundo).setOrigin(0.5, 0.94), fase: null, t: 0, x: 0, y: 0, a: 0, resta: 0 }));
    Object.assign(this, { espera: 0.4, guardado: 0, raio: 60, t: 1 });
  }

  // A marca da fusão pergunta onde está o círculo.
  get x() { return this.cena.jogador.x; }
  get y() { return this.cena.jogador.y; }

  medidor() { return Math.max(0, Math.min(1, 1 - this.espera / this.forma.recarga)); }

  amortecer(dano) {
    this.guardado += dano * this.dados.protege;
    return dano * (1 - this.dados.protege);
  }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador, horda } = cena;
    this.raio = n.raio * f.circulo * atributos.area;
    if ((this.espera -= dt) <= 0) {
      const alvo = horda.maisDenso(jogador.x, jogador.y, 190, 55);
      if (alvo) { this.espera = f.recarga * atributos.recarga; this.erguer(jogador.x, jogador.y, alvo, f.fila - 1); }
    }
    for (const g of this.gigantes) if (g.fase) this.mover(g, dt, n, atributos);
  }

  /** Nasce a meio caminho do alvo, para o corpo dele cair em cheio no grupo. */
  erguer(x, y, alvo, resta) {
    const g = this.gigantes.find((q) => !q.fase);
    if (!g) return;
    const a = Math.atan2(alvo.y - y, alvo.x - x);
    const recuo = Math.max(18, Math.hypot(alvo.x - x, alvo.y - y) - this.forma.longo * 0.6);
    Object.assign(g, { fase: 'nasce', t: this.forma.nasce, x: x + Math.cos(a) * recuo, y: y + Math.sin(a) * recuo, a, resta });
    g.sprite.setVisible(true);
    tocar('obelisco');
  }

  mover(g, dt, n, atributos) {
    const { forma: f } = this;
    if ((g.t -= dt) > 0) return;
    if (g.fase === 'nasce') { g.fase = 'tomba'; g.t = f.tomba; } else if (g.fase === 'tomba') { g.fase = 'fica'; g.t = f.fica; this.bater(g, n, atributos); } else { g.fase = null; g.sprite.setVisible(false); }
  }

  bater(g, n, atributos) {
    const { cena, dados, forma: f } = this;
    const { horda, efeitos, jogador } = cena;
    const escala = Math.min(1.4, atributos.area);
    const [px, py] = [g.x + Math.cos(g.a) * f.longo * escala, g.y + Math.sin(g.a) * f.longo * escala];
    // O dano que o círculo segurou cai junto com este.
    const dano = n.clarao + this.guardado * dados.devolve;
    this.guardado = 0;
    horda.naFaixa(g.x, g.y, px, py, f.largura * escala, (e) => { horda.tontear(e, 0.8); this.ferir(e, dano, atributos, g.x, g.y, 0); });
    const raio = f.ponta * escala;
    efeitos.anim('gigante_bate', 6, px, py, { escala: raio / 46, duracao: 0.4, camada: nitida, eco: false });
    efeitos.pedacos.explode(8, (g.x + px) / 2, (g.y + py) / 2);
    efeitos.tremer(3.5, 150);
    tocar('obeliscoClarao', { x: px, y: py });
    horda.noCirculo(px, py, raio, (e) => this.ferir(e, dano * f.parteDaPonta, atributos, px, py, 70));
    if (!g.resta) return;
    // O próximo nasce da ponta e tomba para outro lado, sem fugir da tela.
    const longe = Math.hypot(px - jogador.x, py - jogador.y) > 190;
    const alvo = longe ? { x: jogador.x, y: jogador.y } : horda.maisProximos(px, py, 170, 14).filter((e) => Math.hypot(e.x - px, e.y - py) > 45)[0] ?? horda.maisProximos(px, py, 170, 1)[0];
    if (alvo) this.erguer(px, py, alvo, g.resta - 1);
  }

  desenhar(tempo) {
    const { jogador } = this.cena;
    this.chao.setVisible(true).setFrame(Math.floor(tempo * 6) % 4).setPosition(Math.round(jogador.x), Math.round(jogador.y)).setScale(this.raio / 80).setAlpha(this.guardado > 0 ? 1 : 0.6);
    const { forma: f } = this;
    const area = Math.min(1.4, this.areaMinha ?? this.cena.atuais.area ?? 1);
    for (const g of this.gigantes) {
      if (!g.fase) continue;
      // De pé ele aponta para cima; tomba acelerando, pelo lado mais curto.
      const fim = Math.atan2(Math.sin(g.a + Math.PI / 2), Math.cos(g.a + Math.PI / 2));
      const k = g.fase === 'nasce' ? 0 : g.fase === 'fica' ? 1 : (1 - g.t / f.tomba) ** 2;
      const nasce = g.fase === 'nasce' ? 1 - g.t / f.nasce : 1;
      g.sprite.setFrame(g.fase === 'fica' ? 2 : Math.floor(tempo * 8) % 2).setPosition(Math.round(g.x), Math.round(g.y)).setRotation(fim * k).setScale(area, area * Math.max(0.1, nasce))
        .setAlpha(g.fase === 'fica' ? Math.min(1, g.t / 0.25) : 1);
    }
  }
}
