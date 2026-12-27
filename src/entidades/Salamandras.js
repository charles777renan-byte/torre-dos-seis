import { serie } from '../dados/visual.js';
import { tocar } from '../sistemas/som.js';

const CHEGA = 0; const GESTO = 1; const RISCA = 3; // os modos. O 1 faz o corpo tremer: ver Horda.desenhar
const FOGO = serie('salamandra_fogo_', 8);
const FOGO_ELITE = FOGO.map((q) => `${q}_e`);
const TAU = Math.PI * 2;
const FAIXA = 90; // em quantos pixels ela passa de "vir até você" para "dar a volta"
const LARGA = 80; // tão longe assim ela para de riscar e volta a correr atrás
const ATRAS = 12; // o fogo nasce na cauda
const PE = 7;
const SOA = 5; // um som a cada tantos fogos

const giroCurto = (d) => d - Math.round(d / TAU) * TAU;
const entre = ([de, ate]) => de + Math.random() * (ate - de);

/**
 * As Salamandras: dão a volta em você em curva larga, riscando o chão com fogo. De tempos em tempos param, sacodem e voltam pelo outro lado,
 * mais perto ou mais longe: nenhuma fecha um círculo. Na cerca, correm em fila numa linha reta: ver MomentosDoRio.
 */
export class Salamandras {
  constructor(horda) { this.horda = horda; }

  avancar() {}

  /** O que é só dela mora num objeto do corpo, refeito quando outra o ocupa. */
  curvaDe(e) {
    const c = (e.curva ??= { serie: -1, rumo: 0, lado: 1, volta: 0, varreu: 0, polar: 0, x: 0, y: 0, soa: 0, fila: null });
    if (c.serie === e.serie) return c;
    const { jogador } = this.horda.cena;
    const [de, ate] = e.tipo.rastro.volta;
    c.serie = e.serie;
    c.rumo = Math.atan2(jogador.y - e.y, jogador.x - e.x);
    c.lado = e.serie & 1 ? 1 : -1;
    c.volta = entre([e.elite ? (de + ate) / 2 : de, ate]); // a Crescida risca por mais tempo: só dá voltas largas
    c.varreu = 0;
    c.polar = c.rumo;
    c.x = e.x;
    c.y = e.y;
    c.soa = 0;
    c.fila = null;
    return c;
  }

  /** Um quadro de uma delas. Sempre devolve -1: quem a move é este módulo. */
  mover(e, dt, dist, pressa) {
    const c = this.curvaDe(e);
    const r = e.tipo.rastro;
    if (c.fila) { this.cruzar(e, c, dt, pressa); return -1; }
    const { jogador } = this.horda.cena;
    const paraVoce = Math.atan2(jogador.y - e.y, jogador.x - e.x);
    c.varreu += Math.abs(giroCurto(paraVoce - c.polar));
    c.polar = paraVoce;
    if (e.modo === GESTO) {
      if ((e.espera -= dt) <= 0) this.virar(e, c, r);
      return -1;
    }
    // De longe ela vem quase reto, mas sempre em curva; na distância dela, anda de lado; perto demais, abre.
    const k = Math.max(-0.6, Math.min(1, (dist - c.volta) / FAIXA));
    const quer = paraVoce + c.lado * (Math.PI / 2) * (1 - 0.75 * k);
    const falta = giroCurto(quer - c.rumo);
    const vira = r.giro * pressa * dt;
    c.rumo += Math.max(-vira, Math.min(vira, falta));
    this.andar(e, c, e.velocidade * pressa * dt);
    if (e.modo === CHEGA) {
      if (dist < r.volta[1] + r.perto) this.riscar(e, c, r);
      return -1;
    }
    if (dist > r.volta[1] + r.perto + LARGA) { e.modo = CHEGA; return -1; }
    this.queimar(e, c);
    if ((e.espera -= dt) <= 0 || c.varreu >= r.arco) this.parar(e, r);
    return -1;
  }

  andar(e, c, passo) {
    const ux = Math.cos(c.rumo);
    e.x += ux * passo;
    e.y += Math.sin(c.rumo) * passo;
    if (Math.abs(ux) > 0.12) e.sprite.flipX = ux < 0;
  }

  riscar(e, c, r) {
    e.modo = RISCA;
    e.espera = entre(r.vira);
    c.varreu = 0;
    c.x = e.x;
    c.y = e.y;
  }

  /** O gesto: ela para, ergue a cauda e sacode. O rastro acaba ali. */
  parar(e, r) {
    e.modo = GESTO;
    e.espera = r.gesto;
    this.horda.cena.efeitos.fagulhas?.('fogo', 4, e.x - (e.sprite.flipX ? -1 : 1) * 18, e.y - 12, 45);
  }

  /** Volta pelo outro lado, por fora se vinha por dentro. */
  virar(e, c, r) {
    const [de, ate] = r.volta;
    const meio = (de + ate) / 2;
    c.lado = -c.lado;
    c.volta = e.elite || c.volta < meio ? entre([meio, ate]) : entre([de, meio]);
    c.rumo = c.polar + c.lado * (Math.PI / 2);
    this.riscar(e, c, r);
  }

  /** Um fogo a cada tantos pixels andados. Com você no caminho da maré que vai subir, ela não fecha mais nada. */
  queimar(e, c) {
    const r = e.tipo.rastro;
    const dx = e.x - c.x;
    const dy = e.y - c.y;
    const d = dx * dx + dy * dy;
    if (d < r.passo * r.passo) return;
    c.x = e.x;
    c.y = e.y;
    if (d > 1600) return; // foi empurrada ou mudou de lugar: não há rastro entre um ponto e outro
    const { mare, jogador, rastros } = this.horda.cena;
    if (!c.fila && (mare?.fase === 'aviso' || mare?.fase === 'sobe') && mare.vaiAlagar(jogador.x, jogador.y)) return;
    const f = c.fila;
    let x = e.x - Math.cos(c.rumo) * ATRAS;
    let y = e.y + PE - Math.sin(c.rumo) * ATRAS;
    if (f) { // na cerca todas põem o fogo nos mesmos lugares: quem vem atrás só renova
      const k = Math.round(((x - f.x) * f.ux + (y - f.y) * f.uy) / r.passo) * r.passo;
      x = f.x + f.ux * k;
      y = f.y + f.uy * k;
    }
    if (rastros?.por(x, y, r.raio, f ? f.dura : e.elite ? r.duraElite : r.dura) && c.soa++ % SOA === 0) tocar('salamandraRastro', e);
  }

  /** Na cerca: reto pela linha, sem fogo na passagem. */
  cruzar(e, c, dt, pressa) {
    const f = c.fila;
    e.modo = RISCA;
    c.rumo = f.rumo;
    this.andar(e, c, f.velocidade * Math.min(1, pressa) * dt);
    const d = (e.x - f.x) * f.ux + (e.y + PE - f.y) * f.uy - ATRAS;
    if (Math.abs(d - f.vao) > f.meia + e.tipo.rastro.raio + e.tipo.rastro.passo / 2) this.queimar(e, c);
    else { c.x = e.x; c.y = e.y; }
  }

  /** Presa ou erguida no meio do gesto: recomeça a curva. */
  largar(e) { if (e.modo === GESTO) { e.modo = RISCA; e.espera = 1; } }

  quadro(e) {
    const q = Math.floor(e.fase) % 8;
    if (e.modo === RISCA) return (e.elite ? FOGO_ELITE : FOGO)[q];
    return e.visual.quadros[q];
  }

  /** A horda se desfez: o fogo dela e os slimes que ainda se abriam também. */
  limpar() {
    this.horda.cena.rastros?.limpar();
    this.horda.cena.magmas?.limpar();
  }

  desenhar() {}
}
