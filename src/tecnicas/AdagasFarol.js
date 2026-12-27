import { Tecnica } from './Tecnica.js';
import { diferencaDeAngulo } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 4;
const SOBRA = 0.04; // segundos de esquiva que restam na chegada

/** Rai: adagas marcam lugares no chão. A esquiva na direção de uma delas vira um salto de raio até lá. */
export class AdagasFarol extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.espera = 0.8;
    this.adagas = Array.from({ length: MAXIMO }, () => ({ sprite: this.imagem('adaga_farol', 0, 9.8), t: -1, resta: 0, vez: 0, x: 0, y: 0, de: { x: 0, y: 0 }, ate: { x: 0, y: 0 }, angulo: 0, feridos: new Set() }));
    this.vez = 0;
    this.alvo = null; // a adaga para onde a esquiva levaria agora
    this.mira = this.imagem('farol_alvo', 0, 9.4);
  }

  medidor() { return Math.max(0, 1 - this.espera / this.n.recarga); }

  aoTrocarDeAndar() { for (const q of this.adagas) q.resta = 0; }

  get noChao() { return this.adagas.filter((q) => q.resta > 0 && q.t < 0); }

  agir(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    for (const q of this.adagas) {
      if (q.resta <= 0) continue;
      if (q.t < 0) { q.resta -= dt; continue; }
      const antes = { x: q.x, y: q.y };
      q.t += dt;
      const f = Math.min(1, q.t / dados.voo);
      q.x = q.de.x + (q.ate.x - q.de.x) * f;
      q.y = q.de.y + (q.ate.y - q.de.y) * f;
      horda.naFaixa(antes.x, antes.y, q.x, q.y, 14, (e) => {
        if (q.feridos.has(e.serie)) return;
        q.feridos.add(e.serie);
        cena.danificar(e, n.dano * atributos.dano, 'adagas', antes.x, antes.y, 40);
      });
      if (f >= 1) { q.t = -1; tocar('adagaCrava', q); }
    }
    this.alvo = this.procurar();
    if ((this.espera -= dt) > 0) return;
    const alcance = dados.alcance * atributos.area;
    const alvo = horda.maisDenso(jogador.x, jogador.y, alcance) ?? horda.maisProximos(jogador.x, jogador.y, alcance, 1)[0];
    if (!alvo) return;
    this.espera = n.recarga * atributos.recarga;
    this.lancar(Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x), Math.max(dados.minimo, Math.hypot(alvo.x - jogador.x, alvo.y - jogador.y) + dados.passa), n);
  }

  /** Passa do alvo, para a adaga cravar do outro lado do grupo. Com todas no chão, a mais antiga dá lugar. */
  lancar(angulo, longe, n) {
    const { jogador } = this.cena;
    const minhas = this.adagas.slice(0, n.adagas);
    const q = minhas.find((a) => a.resta <= 0) ?? minhas.reduce((a, b) => (b.vez < a.vez ? b : a));
    Object.assign(q, { t: 0, resta: this.dados.dura, vez: ++this.vez, angulo, x: jogador.x, y: jogador.y, de: { x: jogador.x, y: jogador.y }, ate: { x: jogador.x + Math.cos(angulo) * longe, y: jogador.y + Math.sin(angulo) * longe } });
    q.feridos.clear();
    jogador.posar('corte_0', 0.16);
    tocar('adagaVoa', jogador);
  }

  /** A adaga que estiver mais na direção da esquiva. */
  procurar() {
    const { jogador } = this.cena;
    const { abertura, perto, longe } = this.dados;
    const rumo = jogador.parada ? (jogador.olhar < 0 ? Math.PI : 0) : Math.atan2(jogador.dir.y, jogador.dir.x);
    let melhor = null;
    let menor = abertura;
    for (const q of this.noChao) {
      const d = Math.hypot(q.x - jogador.x, q.y - jogador.y);
      const fora = diferencaDeAngulo(Math.atan2(q.y - jogador.y, q.x - jogador.x), rumo);
      if (d >= perto && d <= longe && fora < menor) { menor = fora; melhor = q; }
    }
    return melhor;
  }

  aoEsquivar() {
    if (this.cena.especial?.correndo) return; // a habilidade está levando quem luta, e o salto se perderia
    const q = this.procurar();
    if (q) this.saltar(q);
  }

  saltar(q) {
    const { cena, dados, n } = this;
    const { jogador, horda, efeitos, atuais } = cena;
    const de = { x: jogador.x, y: jogador.y };
    const dano = n.salto * atuais.dano;
    const raio = dados.raio * atuais.area;
    q.resta = 0;
    this.alvo = null;
    // Quem salta com um inimigo colado sai dali antes de ele tocar: vale como esquiva perfeita.
    let colado = false;
    horda.noCirculo(de.x, de.y, 6, (e) => { colado ||= !e.intocavel; });
    if (colado) jogador.porUmFio(true);
    Object.assign(jogador, { x: q.x, y: q.y, vx: 0, vy: 0, esquivando: Math.min(jogador.esquivando, SOBRA), invulneravel: Math.max(jogador.invulneravel, dados.invulneravel) });
    if (cena.olho) cena.olho.folga = 1; // a tela vai atrás, em vez de pular
    const feridos = new Set();
    const ferir = (parte) => (e) => {
      if (feridos.has(e.serie)) return;
      feridos.add(e.serie);
      horda.prender(e, dados.trava);
      cena.danificar(e, dano * parte, 'adagas', q.x, q.y, 60);
    };
    horda.noCirculo(q.x, q.y, raio, ferir(1));
    horda.naFaixa(de.x, de.y, q.x, q.y, dados.largura, ferir(1));
    efeitos.raio(de.x, de.y - 4, q.x, q.y - 4, dados.cor, 0.24);
    efeitos.imagem(de.x, de.y, dados.cor, { quadro: 'desliza_0', espelhar: q.x < de.x, duracao: 0.3 });
    efeitos.anim('farol_salto', 6, q.x, q.y, { escala: raio / 44, duracao: 0.32, camada: 12 });
    efeitos.tremer(2.5, 140);
    tocar('adagaSalto');
    if (!this.final) return;
    // Constelação: um raio passa por todas as outras, da mais perto à mais longe, e cada uma explode onde está.
    let ponto = q;
    const resto = this.noChao;
    while (resto.length) {
      resto.sort((a, b) => Math.hypot(b.x - ponto.x, b.y - ponto.y) - Math.hypot(a.x - ponto.x, a.y - ponto.y));
      const o = resto.pop();
      horda.naFaixa(ponto.x, ponto.y, o.x, o.y, dados.largura, ferir(dados.final.parte));
      horda.noCirculo(o.x, o.y, raio, ferir(dados.final.parte));
      efeitos.raio(ponto.x, ponto.y - 4, o.x, o.y - 4, dados.cor, 0.24);
      efeitos.anim('farol_salto', 6, o.x, o.y, { escala: raio / 44, duracao: 0.32, camada: 12 });
      ponto = o;
    }
  }

  desenhar(tempo) {
    for (const q of this.adagas) {
      const vivo = q.resta > 0 && (q.resta > 2 || Math.floor(tempo * 10) % 2 === 0);
      q.sprite.setVisible(vivo);
      if (!vivo) continue;
      if (q.t >= 0) q.sprite.setFrame(4).setRotation(q.angulo).setDepth(14).setPosition(Math.round(q.x), Math.round(q.y - 3));
      else q.sprite.setFrame(Math.floor(tempo * 6) % 4).setRotation(0).setDepth(9.8).setPosition(Math.round(q.x), Math.round(q.y - 6));
    }
    const { alvo } = this;
    this.mira.setVisible(Boolean(alvo));
    if (alvo) this.mira.setPosition(Math.round(alvo.x), Math.round(alvo.y)).setFrame(Math.floor(tempo * 9) % 4).setAlpha(this.cena.jogador.guardadas > 0 ? 1 : 0.35);
  }
}
