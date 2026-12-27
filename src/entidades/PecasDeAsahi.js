import { EFEITOS } from '../dados/equipamentos.js';
import { ESQUIVA } from '../dados/movimento.js';
import { distanciaAoSegmento } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';
import { PecasDoHeroi } from './PecasDoHeroi.js';

const GOLPE = 'golpe_asahi';

/**
 * As três peças de Asahi. Desde o Comum elas mudam o visual; do Épico em diante, a luta:
 * a lâmina que cresce com os acertos, as asas do Despertar e a fila de fogo da esquiva.
 */
export class PecasDeAsahi extends PecasDoHeroi {
  constructor(cena, dons) {
    super(cena, dons, 'aveSolar');
    this.acertos = 0;
    this.aberta = 0; // segundos que a lâmina ainda fica
    this.asas = { batida: 0, desde: 9 };
    this.penas = []; // { x, y, e, serie, t }
    this.fila = []; // fogos que vão explodir
    this.esperaFogo = 0;
    // Lâmina e asas ficam abaixo dos avisos de ataque (camada 18), para nunca esconder o perigo.
    this.lamina = this.imagem('lamina_sol', 17.5).setOrigin(0, 0.5);
    this.aneis = Array.from({ length: 3 }, () => this.imagem('anel_sol', 20.8));
    this.lados = [1, -1].map((lado) => ({ lado, asa: this.imagem('asa_fogo', 17.2).setFlipX(lado < 0).setOrigin(lado < 0 ? 1 : 0, 0.75), pequena: this.imagem('asinha', 19.3).setFlipX(lado < 0).setOrigin(lado < 0 ? 1 : 0, 0.75) }));
  }

  // ---------- Cajado: a lâmina ----------

  /** Com a lâmina aberta, o golpe alcança mais e abre mais. */
  get golpeMaior() { return this.aberta > 0 ? EFEITOS.amanhecer : null; }

  get arco() { return this.aberta > 0 ? 'arco_lamina' : this.veste.amanhecer ? 'arco_sol' : 'arco_cajado'; }

  /** Que peça merece este dano do golpe, para a tela de fim. A queimadura chega sem empurrão. */
  pecaNoGolpe(fonte, empurrao) { return this.aberta > 0 && fonte === GOLPE && empurrao > 0 ? 'amanhecer' : null; }

  aoFerir(fonte, empurrao) {
    if (!this.efeitos.amanhecer || this.aberta > 0 || fonte !== GOLPE || !(empurrao > 0)) return;
    if (++this.acertos < EFEITOS.amanhecer.acertos) return;
    this.acertos = 0;
    this.aberta = EFEITOS.amanhecer.dura;
    const { jogador, efeitos } = this.cena;
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 1.8, duracao: 0.35, camada: 19 });
    efeitos.fogo.explode(20, jogador.x, jogador.y - 8);
    tocar('laminaAbre');
  }

  cairLamina() {
    const { cena, efeitos: { amanhecer } } = this;
    if (!amanhecer?.segunda) return;
    const d = EFEITOS.amanhecer;
    const { jogador, efeitos, horda, atuais } = cena;
    const a = jogador.parada ? (jogador.olhar < 0 ? Math.PI : 0) : Math.atan2(jogador.dir.y, jogador.dir.x);
    const longe = d.comprimento * atuais.area;
    const largura = d.largura * atuais.area;
    const { x, y } = jogador;
    const em = (k) => [x + Math.cos(a) * longe * k, y + Math.sin(a) * longe * k];
    const dano = this.dons.dano('amanhecer');
    horda.naFaixa(x, y, ...em(1), largura, (e) => cena.danificar(e, dano, 'peca_amanhecer', x, y, d.empurrao));
    efeitos.anim('lamina_cai', 6, ...em(0.5), { escala: longe / 190, angulo: a, duracao: 0.4, camada: 13 });
    for (const k of [0.25, 0.5, 0.75, 1]) efeitos.anim('racha_chao', 7, ...em(k), { escala: 0.6, duracao: 0.7, camada: 4 });
    efeitos.fogo.explode(16, ...em(0.8));
    efeitos.tremer(4, 200);
    jogador.posar('baque', 0.35);
    tocar('laminaCai', jogador);
  }

  // ---------- Manto: as asas ----------

  transformar() {
    this.asas.batida = 0.18;
    this.asas.desde = 0;
    this.cena.efeitos.fogo.explode(16, this.cena.jogador.x, this.cena.jogador.y - 6);
    tocar('asasAbrem');
  }

  baterAsas() {
    const { cena } = this;
    const d = EFEITOS.aveSolar;
    const { x, y } = cena.jogador;
    const raio = d.raio * cena.atuais.area;
    const dano = this.dons.dano('aveSolar');
    this.asas.desde = 0;
    // Quem está colado entra nos dois leques, mas só se queima uma vez.
    const vistos = new Set();
    for (const angulo of [0, Math.PI]) {
      cena.horda.noLeque(x, y, raio, angulo, d.abertura, (e) => { if (vistos.has(e)) return; vistos.add(e); cena.danificar(e, dano, 'peca_aveSolar', x, y, d.empurrao); });
      cena.efeitos.anim('lufada_fogo', 5, x + Math.cos(angulo) * raio * 0.55, y, { escala: raio / 85, angulo, duracao: 0.26, camada: 12.6 });
    }
    tocar('asaBate');
  }

  /** O Despertar acabou: penas sobem, param e caem sobre os mais próximos. */
  aoAdormecer() {
    if (!this.efeitos.aveSolar?.segunda) return;
    const { cena } = this;
    const d = EFEITOS.aveSolar;
    cena.estado.despertar.exaustao = 0;
    const { x, y } = cena.jogador;
    const alvos = cena.horda.maisProximos(x, y, d.alcance, d.penas).filter((e) => !e.intocavel);
    if (!alvos.length) return;
    // Com poucos por perto, cada um recebe no máximo três.
    for (let i = 0; i < Math.min(d.penas, alvos.length * 3); i++) {
      const e = alvos[i % alvos.length];
      this.penas.push({ e, serie: e.serie, x: e.x, y: e.y, t: 0.5 + i * 0.06, caindo: false });
    }
    cena.efeitos.fogo.explode(24, x, y - 14);
    tocar('asasAbrem');
  }

  cairPenas(dt) {
    if (!this.penas.length) return;
    const { cena } = this;
    const d = EFEITOS.aveSolar;
    const raio = d.raioDaPena * cena.atuais.area;
    const forca = this.efeitos.aveSolar?.forca ?? 1;
    const dano = (d.danoDaPena + d.danoDaPenaPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano * forca;
    this.penas = this.penas.filter((p) => {
      p.t -= dt;
      if (p.e.vivo && p.e.serie === p.serie && !p.caindo) { p.x = p.e.x; p.y = p.e.y; }
      if (!p.caindo && p.t <= 0.2) { p.caindo = true; cena.efeitos.anim('pena_cai', 6, p.x, p.y - 22, { duracao: 0.34, camada: 14 }); }
      if (p.t > 0) return true;
      cena.horda.noCirculo(p.x, p.y, raio, (e) => cena.danificar(e, dano, 'peca_aveSolar', p.x, p.y, 50));
      cena.efeitos.fogo.explode(5, p.x, p.y);
      tocar('penaCai', p);
      return false;
    });
  }

  // ---------- Luvas: a fila de fogo ----------

  aoEsquivar(x, y) {
    const { rasteiras } = this.efeitos;
    if (!rasteiras) return;
    const { cena } = this;
    const d = EFEITOS.rasteiras;
    const { rumo } = cena.jogador;
    const fogos = cena.brasas.perto(x, y, d.alcance);
    if (rasteiras.segunda && this.esperaFogo <= 0 && fogos.some((b) => distanciaAoSegmento(b.x, b.y, x, y, x + rumo.x * ESQUIVA.distancia, y + rumo.y * ESQUIVA.distancia) <= d.perto)) {
      this.esperaFogo = d.descanso;
      cena.jogador.devolverEsquiva();
      cena.efeitos.anim('anel_luz', 6, x, y, { escala: 1.2, duracao: 0.3, camada: 19 });
      tocar('esquivaVolta');
    }
    const vezes = new Map(); // inimigo → explosões que já levou desta esquiva
    let de = { x, y };
    fogos.slice(0, d.fogos).forEach((b, i) => {
      b.naFila = true;
      this.fila.push({ b, vez: b.vez, x: b.x, y: b.y, de, t: 0.05 + i * d.intervalo, vezes });
      de = { x: b.x, y: b.y };
    });
  }

  explodirFogos(dt) {
    if (!this.fila.length) return;
    const { cena } = this;
    const d = EFEITOS.rasteiras;
    const raio = d.raio * cena.atuais.area;
    const prontos = this.fila.filter((f) => (f.t -= dt) <= 0);
    if (!prontos.length) return;
    this.fila = this.fila.filter((f) => f.t > 0);
    const dano = this.dons.dano('rasteiras');
    for (const f of prontos) {
      cena.efeitos.raio(f.de.x, f.de.y + 6, f.x, f.y + 4, 0xffa23c, 0.12);
      cena.efeitos.explosao(f.x, f.y, raio, false);
      cena.efeitos.tremer(1.5, 70);
      cena.brasas.apagar(f.b, f.vez);
      cena.horda.noCirculo(f.x, f.y, raio, (e) => {
        const n = f.vezes.get(e) ?? 0;
        if (n >= d.porInimigo) return;
        f.vezes.set(e, n + 1);
        cena.danificar(e, dano, 'peca_rasteiras', f.x, f.y, d.empurrao);
      });
      tocar('filaDeFogo', f);
    }
  }

  // ---------- A cada quadro ----------

  avancar(dt) {
    if (this.aberta > 0 && (this.aberta -= dt) <= 0) { this.aberta = 0; this.cairLamina(); }
    const { asas } = this;
    asas.desde += dt;
    if (this.transformada && (asas.batida -= dt) <= 0) { asas.batida += EFEITOS.aveSolar.ritmo; this.baterAsas(); }
    this.contarManto(dt);
    this.esperaFogo = Math.max(0, this.esperaFogo - dt);
    this.cairPenas(dt);
    this.explodirFogos(dt);
  }

  desenhar(tempo) {
    const { cena: { jogador, golpe, estado, morrendo }, efeitos } = this;
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y);
    const vivo = morrendo < 0;
    // Três anéis no alto do cajado dizem quanto falta; abertos, apagam um a um.
    const cheios = this.aberta > 0 ? (3 * this.aberta) / EFEITOS.amanhecer.dura : (3 * this.acertos) / EFEITOS.amanhecer.acertos;
    this.aneis.forEach((a, i) => a.setVisible(vivo && Boolean(efeitos.amanhecer)).setPosition(x - 7 + i * 7, y - 33).setFrame(cheios >= i + 1 ? 2 : cheios > i ? 1 : 0));
    this.lamina.setVisible(vivo && this.aberta > 0);
    if (this.aberta > 0) {
      const bate = jogador.tempoPose > 0 && golpe?.angulo !== undefined;
      const a = bate ? golpe.angulo : jogador.olhar < 0 ? Math.PI + 0.9 : -0.9;
      this.lamina.setPosition(x + Math.round(Math.cos(a) * 9), y - 6 + Math.round(Math.sin(a) * 7)).setRotation(a).setFrame(Math.floor(tempo * 14) % 4);
    }
    const abertas = vivo && this.transformada;
    // As asas já mostram o Despertar: a chama dele, por cima, as esconderia.
    if (abertas) jogador.aura?.setVisible(false);
    const quadro = Math.min(4, Math.floor(this.asas.desde / 0.07));
    const { ativo } = estado.despertar;
    const desperta = ativo > 0;
    // Como a chama, as asas piscam nos últimos 2 segundos.
    const fraca = desperta && ativo <= 2 && Math.floor(tempo * 10) % 2 === 1;
    for (const { lado, asa, pequena } of this.lados) {
      asa.setVisible(abertas).setPosition(x + lado * 3, y - 4).setFrame(quadro).setAlpha(fraca ? 0.35 : 1);
      // Fechadas: aparecem ao despertar e, do Épico em diante, brilham quando estão prontas para um elite.
      const mostra = vivo && !abertas && this.veste.aveSolar && (desperta || Boolean(efeitos.aveSolar));
      const pronta = desperta || this.mantoPronto;
      pequena.setVisible(mostra).setPosition(x + lado * 4, y - 6).setAlpha(pronta ? 1 : 0.3).setFrame(pronta ? Math.floor(tempo * 5) % 2 : 0);
    }
  }
}
