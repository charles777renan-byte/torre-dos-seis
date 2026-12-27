import { INIMIGOS } from '../dados/inimigos.js';
import { CERCA, VAZANTE } from '../dados/inimigosDoRio.js';
import { COR } from '../arte/paleta.js';

/** O que faz parte só do Rio de Lava: a vazante longa, com cristais pelo leito, e a cerca de fogo. */
export const FAIXAS_DO_RIO = {
  vazante: ['O rio baixou', 'Há cristais no leito. Volte antes do contorno rosa', 0xffb02e],
  cerca: ['Cerca de fogo', 'Elas cruzam em fila. Passe pelo vão azul', 0xffb02e],
};
const VIRADAS = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]; // quanto o fio de cristais pode virar de um para o outro
const RUMOS = 16;
const PES = 7;
const TRACO = 16; // da linha que mostra por onde elas vêm

export class MomentosDoRio {
  constructor(momentos) {
    this.momentos = momentos;
    this.cena = momentos.cena;
    // Vazante
    this.descendo = false;
    this.seca = 0; // segundos que o leito ainda fica seco
    this.dura = 0;
    this.veios = 0;
    this.semVeio = 0;
    this.ponta = null; // onde acabou o último fio, e para onde ele ia
    this.trilha = Array.from({ length: 8 }, () => ({ x: 0, y: 0 }));
    // Cerca
    this.fila = null;
    this.t = 0;
    this.quantas = 0;
    this.bichos = [];
    this.g = null;
    this.sujo = false;
  }

  // Vazante

  /** A lava desce e fica embaixo. Se ela estava no alto, primeiro espera descer. */
  vazante({ dura = VAZANTE.dura } = {}) {
    const { mare } = this.cena;
    if (!mare?.ativa) return;
    this.dura = dura;
    this.descendo = true;
    this.seca = 0;
    this.momentos.avisar(FAIXAS_DO_RIO.vazante);
  }

  vazar(dt) {
    const { mare } = this.cena;
    if (this.descendo) {
      if (mare.fase === 'cheia' || mare.fase === 'sobe') mare.forcar('desce');
      if (mare.nivel > 0) return;
      this.descendo = false;
      mare.forcar('baixa', 1);
      mare.segurar(this.dura);
      this.seca = this.dura;
      this.veios = VAZANTE.veios;
      this.semVeio = 0;
      this.ponta = null;
      return;
    }
    this.seca -= dt;
    if (this.veios <= 0 || (this.semVeio -= dt) > 0) return;
    this.veios--;
    this.semVeio = VAZANTE.entre;
    this.porVeio();
  }

  /** Chão que a cheia cobre e que agora está seco, com um pouco de folga da beira. */
  noLeito(x, y) {
    const { mare } = this.cena;
    return mare.vaiAlagar(x, y) && !mare.emLava(x, y) && mare.beira(x, y) >= VAZANTE.folga;
  }

  /** Um fio de cristais que segue o leito do rio. Sem leito por perto, o fio comum. */
  porVeio() {
    const { momentos } = this;
    const { fio } = momentos;
    if (!this.achar(fio)) { momentos.veio({ forma: 's' }); return; }
    momentos.postos = 0;
    momentos.semFio = 0;
  }

  achar(fio) {
    const { jogador } = this.cena;
    const { ponta } = this;
    if (ponta && Math.hypot(ponta.x - jogador.x, ponta.y - jogador.y) < 200 && this.seguir(ponta.x + Math.cos(ponta.rumo) * VAZANTE.passo, ponta.y + Math.sin(ponta.rumo) * VAZANTE.passo, ponta.rumo, fio)) return true;
    for (let d = 36; d <= VAZANTE.procura; d += 18) {
      for (let i = 0; i < RUMOS; i++) {
        const a = (i / RUMOS) * Math.PI * 2;
        const x = jogador.x + Math.cos(a) * d;
        const y = jogador.y + Math.sin(a) * d;
        if (!this.noLeito(x, y)) continue;
        for (let k = 0; k < RUMOS; k++) if (this.seguir(x, y, a + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * ((Math.PI * 2) / RUMOS), fio)) return true;
      }
    }
    return false;
  }

  /** Anda pelo leito a partir de um ponto. Só vale se couberem todos. */
  seguir(x, y, rumo, fio) {
    if (!this.noLeito(x, y)) return false;
    const { trilha } = this;
    trilha[0].x = x;
    trilha[0].y = y;
    for (let i = 1; i < trilha.length; i++) {
      let achou = false;
      for (const v of VIRADAS) {
        const px = x + Math.cos(rumo + v) * VAZANTE.passo;
        const py = y + Math.sin(rumo + v) * VAZANTE.passo;
        if (!this.noLeito(px, py)) continue;
        x = px;
        y = py;
        rumo += v;
        achou = true;
        break;
      }
      if (!achou) return false;
      trilha[i].x = x;
      trilha[i].y = y;
    }
    fio.forEach((p, i) => { p.x = trilha[i].x; p.y = trilha[i].y; });
    this.ponta = { x, y, rumo };
    return true;
  }

  // Cerca

  /** Salamandras em fila riscam uma linha de lado a lado da tela. A passagem já nasce marcada. */
  cerca({ quantos = CERCA.quantos } = {}) {
    const { horda, jogador } = this.cena;
    const tipo = INIMIGOS.salamandra;
    const cabem = Math.min(quantos, tipo.maximo - (horda.contagem.get(tipo) ?? 0));
    if (this.fila || cabem < CERCA.minimo || !horda.abrirVagas(cabem)) return false;
    const vira = Math.random() < 0.5 ? -1 : 1;
    const rumo = (Math.random() * 2 - 1) * CERCA.inclina + (vira < 0 ? Math.PI : 0);
    const ux = Math.cos(rumo);
    const uy = Math.sin(rumo);
    const acima = (jogador.dir.y || (Math.random() < 0.5 ? -1 : 1)) < 0 ? -1 : 1; // do lado para onde você anda
    this.fila = {
      x: jogador.x - ux * CERCA.longe, y: jogador.y + PES + acima * CERCA.ao - uy * CERCA.longe,
      ux, uy, rumo, meia: CERCA.vao, vao: CERCA.longe + (Math.random() < 0.5 ? -1 : 1) * CERCA.desvio, velocidade: CERCA.velocidade, dura: CERCA.dura,
    };
    this.t = 0;
    this.quantas = cabem;
    this.bichos.length = 0;
    this.momentos.avisar(FAIXAS_DO_RIO.cerca);
    return true;
  }

  cercar(dt) {
    const { cena, fila: f } = this;
    const antes = this.t;
    this.t += dt;
    if (antes < CERCA.aviso && this.t >= CERCA.aviso) this.soltarFila();
    if (this.t < CERCA.aviso) return;
    const { jogador } = cena;
    for (let i = this.bichos.length - 1; i >= 0; i--) {
      const e = this.bichos[i];
      const vale = e.vivo && e.daCena && e.curva?.fila === f;
      if (vale && (e.x - f.x) * f.ux + (e.y - f.y) * f.uy < CERCA.longe + CERCA.sai) continue;
      if (vale) {
        this.liberar(e);
        if (Math.hypot(e.x - jogador.x, e.y - jogador.y) >= CERCA.sai * 0.8) { e.vivo = false; e.sprite.setVisible(false); } // já fora da tela: vai embora em paz
      }
      this.bichos.splice(i, 1);
    }
    if (!this.bichos.length && (this.fim += dt) >= CERCA.brilha) this.fila = null; // o vão ainda brilha enquanto o fogo dura
  }

  soltarFila() {
    const { cena, fila: f } = this;
    this.fim = 0;
    for (let i = 0; i < this.quantas; i++) {
      const e = cena.surgir('salamandra', 1, { x: f.x - f.ux * i * CERCA.entre, y: f.y - PES - f.uy * i * CERCA.entre });
      if (!e) break;
      e.daCena = true;
      cena.horda.salamandras.curvaDe(e).fila = f;
      this.bichos.push(e);
    }
  }

  liberar(e) {
    e.daCena = false;
    e.modo = 0;
    if (e.curva) e.curva.fila = null;
  }

  // O que o andar chama

  avancar(dt) {
    if (this.descendo || this.seca > 0) this.vazar(dt);
    if (this.fila) this.cercar(dt);
  }

  /** O guardião chegou, ou a torre parou: nada novo começa. Quem já está na tela termina de cruzar. */
  parar() {
    this.descendo = false;
    this.seca = 0;
    this.veios = 0;
    if (this.fila && this.t < CERCA.aviso) this.fila = null;
  }

  limpar() {
    this.parar();
    for (const e of this.bichos) if (e.vivo && e.daCena) this.liberar(e);
    this.bichos.length = 0;
    this.fila = null;
    if (this.sujo) { this.sujo = false; this.g.clear(); }
  }

  desenhar(tempo) {
    if (this.sujo) { this.sujo = false; this.g.clear(); }
    if (this.fila) this.desenharCerca(tempo);
  }

  /** Um tracejado rosa por onde a fila vem, até ela chegar, e o azul da passagem até o fogo apagar. */
  desenharCerca(tempo) {
    const g = (this.g ??= this.cena.add.graphics().setDepth(9.05));
    const f = this.fila;
    const { t } = this;
    this.sujo = true;
    if (t < CERCA.aviso + 1) {
      const anda = Math.floor((tempo * 40) % (TRACO * 2));
      g.lineStyle(1, COR.perigo, 0.8 * Math.min(1, CERCA.aviso + 1 - t));
      for (let d = anda; d < CERCA.longe * 2; d += TRACO * 2) if (Math.abs(d + TRACO / 2 - f.vao) > f.meia + TRACO / 2) g.lineBetween(f.x + f.ux * d, f.y + f.uy * d, f.x + f.ux * (d + TRACO), f.y + f.uy * (d + TRACO));
    }
    const pulsa = 0.75 + 0.25 * Math.sin(tempo * 6);
    const de = f.vao - f.meia + 3;
    const ate = f.vao + f.meia - 3;
    const canto = (d, lado) => ({ x: f.x + f.ux * d - f.uy * lado, y: f.y + f.uy * d + f.ux * lado });
    g.fillStyle(COR.seguro, 0.3 * pulsa).fillPoints([canto(de, -14), canto(ate, -14), canto(ate, 14), canto(de, 14)], true);
    g.lineStyle(2, COR.seguro, pulsa);
    for (const d of [de, ate]) { const a = canto(d, -14); const b = canto(d, 14); g.lineBetween(a.x, a.y, b.x, b.y); }
  }
}
