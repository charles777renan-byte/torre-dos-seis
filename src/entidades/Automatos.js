import { INIMIGOS } from '../dados/inimigos.js';
import { manaDoNivel } from '../sistemas/niveis.js';
import { tocar } from '../sistemas/som.js';

const { rua: RUA, estalo: ESTALO, antes: ANTES, fila: FILA, alinha: ALINHA } = INIMIGOS.automato.eixos;
const MEIA_RUA = RUA / 2;
const NA_MESMA_FILA = 8; // px de lado: além disto, já é a rua vizinha
const OUVE = 260; // o estalo só soa se alguém virou perto de você
const SEM_CORDA = 0x8a8ea6; // parado, ele perde o brilho do latão
const CACOS_DURAM = 5;
const POUCAS_VAGAS = 2;

const nomes = (nome, n) => ['', '_e'].map((fim) => Array.from({ length: n }, (_, i) => `automato_${nome}${i}${fim}`));
const VIRA = nomes('vira_', 4);
const DESCE = nomes('frente_', 8);
const SOBE = nomes('costas_', 8);
// Só a lente acesa, no mesmo lugar do bicho: é o que se vê deles no escuro
const LUZ = { vira: nomes('vira_luz_', 4)[0], desce: nomes('frente_luz_', 8)[0], lado: nomes('luz_', 8)[0] };
const GOLPES = [0, 1, 2].map((dano) => [0, 1, 2, 3].map((golpe) => `prensa_${dano}_${golpe}`));
const QUEBRA = ['prensa_quebra_0', 'prensa_quebra_1', 'prensa_quebrada'];
const ENTRE_CACOS = 0.12;

/**
 * Os Autômatos. Andam só nos quatro rumos, por ruas invisíveis, e todos viram no mesmo estalo: quem corre na frente deles
 * junta uma fila, e na diagonal eles ficam para trás.
 * O rumo mora em vx e vy. Modos: 1 está virando, 3 ficou sem corda.
 */
export class Automatos {
  constructor(horda) {
    this.horda = horda;
    this.comum = true; // é a massa do andar: pode dar a vaga para uma cena, como qualquer comum
    this.relogio = 0;
    this.todos = false; // é a hora do estalo
    this.elites = false; // os elites viram duas vezes mais
    this.par = 0;
    this.calado = false; // um estalo só, por mais que virem
  }

  avancar(dt) {
    const antes = this.relogio;
    this.relogio += dt;
    this.todos = Math.floor(antes / ESTALO) !== Math.floor(this.relogio / ESTALO);
    this.elites = Math.floor((antes * 2) / ESTALO) !== Math.floor((this.relogio * 2) / ESTALO);
    this.calado = false;
    this.par ^= 1;
    // O elite caiu neste quadro: a corda dos outros acaba. Quem só foi tirado de cena não conta.
    for (const e of this.horda.vivos) if (!e.vivo && e.elite && e.modulo === this && e.vida <= 0) this.pararEmVolta(e.x, e.y, e.tipo.eixos.corda.raio, e.tipo.eixos.corda.tempo);
  }

  /** Um quadro de um deles. O módulo sempre o move: devolve -1. */
  mover(e, dt, dist, pressa) {
    if (e.modo === 3) {
      if ((e.espera -= dt) <= 0) this.darCorda(e);
      return -1;
    }
    if (!e.vx && !e.vy) this.comecar(e);
    else if (e.atravessa) this.endireitar(e);
    else if (e.modo === 1) { if ((e.espera -= dt) <= 0) e.modo = 0; return -1; }
    else if (e.elite ? this.elites : this.todos) { this.decidir(e); if (e.modo) return -1; }
    if ((e.serie & 1) === this.par) e.naFila = !e.atravessa && this.temGenteNaFrente(e);
    if (e.naFila) { e.fase -= dt * e.tipo.ritmo * pressa; return -1; } // espera a vez sem marchar no lugar
    const passo = e.velocidade * pressa * dt;
    e.x += e.vx * passo;
    e.y += e.vy * passo;
    if (!e.atravessa) this.alinhar(e, ALINHA * dt);
    if (e.vx) e.sprite.flipX = e.vx < 0;
    return -1;
  }

  /** De volta ao meio da rua, depois de um empurrão ou de uma esteira. */
  alinhar(e, passo) {
    if (e.vx) e.y += Math.max(-passo, Math.min(passo, Math.round(e.y / RUA) * RUA - e.y));
    else e.x += Math.max(-passo, Math.min(passo, Math.round(e.x / RUA) * RUA - e.x));
  }

  /** Quem ele procura: você, ou o aliado que chama a atenção dele. */
  alvoDe(e) { return e.alvo?.vivo ? e.alvo : this.horda.cena.jogador; }

  /** Acabou de chegar. Entra na sua rua primeiro, pelo lado mais curto, e a fila se forma sozinha. */
  comecar(e) {
    const { x, y } = this.alvoDe(e);
    const dx = x - e.x;
    const dy = y - e.y;
    const deitado = Math.abs(dy) <= MEIA_RUA || (Math.abs(dx) > MEIA_RUA && Math.abs(dx) < Math.abs(dy));
    this.apontar(e, deitado ? dx : 0, deitado ? 0 : dy);
  }

  apontar(e, dx, dy) {
    e.vx = dx ? Math.sign(dx) : 0;
    e.vy = e.vx ? 0 : dy < 0 ? -1 : 1;
  }

  /** Numa parede da horda ele também anda reto. */
  endireitar(e) { if (e.vx && e.vy) { if (Math.abs(e.vx) >= Math.abs(e.vy)) this.apontar(e, e.vx, 0); else this.apontar(e, 0, e.vy); } }

  /** Segue em frente, ou vira para um dos dois lados. Meia-volta ele não dá. */
  decidir(e) {
    e.alvo = this.horda.cena.aliados.length ? this.horda.aliadoPerto(e) : null;
    const { x, y } = this.alvoDe(e);
    const dx = x - e.x;
    const dy = y - e.y;
    const frente = e.vx ? dx * e.vx : dy * e.vy;
    const lado = e.vx ? dy : dx;
    const longe = Math.abs(lado);
    if (longe <= MEIA_RUA) { if (frente > -MEIA_RUA) return; } // está na sua rua, ou em cima de você
    else if (frente > MEIA_RUA && longe > frente * ANTES) return;
    const s = lado || (e.serie & 1 ? 1 : -1);
    if (e.vx) this.apontar(e, 0, s); else this.apontar(e, s, 0);
    e.modo = 1;
    e.espera = e.tipo.eixos.gira;
    e.naFila = false;
    if (!this.calado && Math.abs(dx) < OUVE && Math.abs(dy) < OUVE) { this.calado = true; tocar('automatoVira', e); }
  }

  /** Há outro na mesma rua, no mesmo rumo, colado à frente? */
  temGenteNaFrente(e) {
    const { grade, vizinhos, vivos } = this.horda;
    const n = grade.consultar(e.x + e.vx * MEIA_RUA, e.y + e.vy * MEIA_RUA, MEIA_RUA, vizinhos);
    for (let k = 0; k < n; k++) {
      const o = vivos[vizinhos[k]];
      if (o === e || o.modulo !== this || !o.vivo || o.vx !== e.vx || o.vy !== e.vy) continue;
      const dx = o.x - e.x;
      const dy = o.y - e.y;
      const frente = dx * e.vx + dy * e.vy;
      if (frente < 0 || frente >= FILA || Math.abs(dx * e.vy - dy * e.vx) > NA_MESMA_FILA) continue;
      if (frente > 0.5 || o.serie < e.serie) return true; // no mesmo ponto, o mais velho vai na frente
    }
    return false;
  }

  /** De onde vem uma fila: pela sua rua, de fora da tela, de um dos quatro lados. */
  deOnde(x, y) {
    const lado = Math.floor(Math.random() * 4);
    return { x: x + [348, -348, 0, 0][lado], y: y + [0, 0, 208, -208][lado] };
  }

  // A corda

  /** Para um deles, frágil. O elite e quem se apresenta não param. */
  tirarCorda(e, tempo) {
    if (!e.vivo || e.modulo !== this || e.elite || e.estreia || e.suspenso) return;
    Object.assign(e, { modo: 3, espera: tempo, manso: tempo, cor: SEM_CORDA, naFila: false });
    this.horda.fragilizar(e, tempo, e.tipo.eixos.corda.fragil);
  }

  darCorda(e) {
    e.modo = 0;
    e.cor = null;
  }

  /** A corda de todos os que estão neste círculo acaba ao mesmo tempo. Devolve quantos pararam. */
  pararEmVolta(x, y, raio, tempo) {
    const { cena, vivos } = this.horda;
    let n = 0;
    for (const e of vivos) {
      if (!e.vivo || e.modulo !== this || Math.hypot(e.x - x, e.y - y) > raio) continue;
      this.tirarCorda(e, tempo);
      n++;
    }
    if (n) cena.efeitos.anim('anel_luz', 6, x, y, { escala: raio / 60, duracao: 0.4, camada: 9 });
    return n;
  }

  // O que a Horda chama

  largar(e) { if (e.modo === 1) e.modo = 0; }

  quadro(e) {
    const v = e.elite ? 1 : 0;
    if (e.modo === 1) return VIRA[v][this.volta(e)];
    const passo = e.modo === 3 ? 0 : Math.floor(e.fase) & 7;
    return e.vy > 0 ? DESCE[v][passo] : e.vy < 0 ? SOBE[v][passo] : e.visual.quadros[passo];
  }

  volta(e) { return Math.max(0, Math.min(3, Math.floor((1 - e.espera / e.tipo.eixos.gira) * 4))); }

  /** O quadro da lente acesa, ou null: de costas ela não aparece, e sem corda ela apaga. */
  luz(e) {
    if (e.modo === 3) return null;
    if (e.modo === 1) return LUZ.vira[this.volta(e)];
    return e.vy < 0 ? null : (e.vy > 0 ? LUZ.desce : LUZ.lado)[Math.floor(e.fase) & 7];
  }

  limpar() {}

  desenhar() {}
}

/**
 * A Prensa da linha de montagem. Bate e solta um autômato por vez na esteira, até cair ou cansar.
 * Está na horda para as suas magias a acharem. Quem decide onde ela aparece é MomentosDaOficina.
 */
export class Prensas {
  constructor(horda) {
    const { cena } = horda;
    this.horda = horda;
    this.comum = false;
    this.agora = null; // a que está de pé, uma por vez
    this.serie = 0;
    this.t = 0;
    this.bate = 0;
    this.soltos = 0;
    this.ux = 0;
    this.uy = 1;
    this.cacos = cena.add.image(0, 0, 'arte', 'prensa_0').setDepth(1.2).setVisible(false); // o que sobra dela no chão
    this.semCacos = 0;
  }

  /** "ux, uy" é para onde os autômatos saem. */
  erguer(x, y, ux, uy) {
    const { cena } = this.horda;
    if (this.agora) return null;
    const e = cena.surgir('prensa', 1, { x, y }, { reserva: true });
    if (!e) return null;
    Object.assign(e, { daCena: true, manso: Infinity, modo: 0 });
    Object.assign(this, { agora: e, serie: e.serie, t: 0, bate: INIMIGOS.prensa.prensa.cada, soltos: 0, ux, uy });
    cena.efeitos.fagulhas?.('terra', 9, x, y + 8, 110);
    cena.efeitos.tremer(1.6, 220);
    tocar('prensaBate', e);
    return e;
  }

  avancar(dt) {
    if (this.semCacos > 0) {
      if ((this.semCacos -= dt) <= 0) this.cacos.setVisible(false);
      else this.cacos.setFrame(QUEBRA[Math.min(2, Math.floor((CACOS_DURAM - this.semCacos) / ENTRE_CACOS))]);
    }
    const e = this.agora;
    if (!e) return;
    if (e.serie !== this.serie || !e.vivo) { this.agora = null; if (e.serie === this.serie && e.vida <= 0) this.quebrar(e); return; }
    const { dura, cada, quantos } = e.tipo.prensa;
    this.t += dt;
    if (this.t >= dura) { this.guardar(); return; }
    if (e.preso > 0 || this.soltos >= quantos || (this.bate -= dt) > 0) return; // congelada, ela não bate
    this.bate += cada;
    this.soltar(e);
  }

  soltar(e) {
    const { cena } = this.horda;
    const { solta, marcha } = e.tipo.prensa;
    tocar('prensaBate', e);
    cena.efeitos.fagulhas?.('fogo', 3, e.x + this.ux * solta, e.y + this.uy * solta, 70);
    if (!this.horda.abrirVagas(POUCAS_VAGAS)) return;
    const o = cena.surgir('automato', 1, { x: e.x + this.ux * solta, y: e.y + this.uy * solta });
    if (!o) return;
    this.soltos++;
    Object.assign(o, { vx: this.ux, vy: this.uy, atravessa: true, marcha }); // sai em fila pela esteira, e só depois procura você
  }

  /** Você a quebrou: chove cristal, e a corda de quem saiu dela acaba. */
  quebrar(e) {
    const { cena } = this.horda;
    const { cristais, barra, raio, cacos } = e.tipo.prensa;
    const { corda } = INIMIGOS.automato.eixos;
    for (let i = 0; i < cristais; i++) {
      const a = i * 2.4; // espiral: nenhum cai em cima do outro
      const d = 14 + i * 3.4;
      cena.energia.soltar(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.8, (barra * manaDoNivel(cena.estado)) / cristais);
    }
    this.horda.automatos.pararEmVolta(e.x, e.y, raio, corda.tempo);
    this.largarCacos(e);
    cena.efeitos.fagulhas?.('fogo', cacos * 3, e.x, e.y, 170);
    cena.efeitos.tremer(3, 260);
    tocar('prensaQuebra', e);
  }

  largarCacos(e) {
    this.cacos.setFrame(QUEBRA[0]).setPosition(Math.round(e.x), Math.round(e.y - 3 - e.tipo.sobe)).setAlpha(1).setVisible(true);
    this.semCacos = CACOS_DURAM;
  }

  /** O tempo dela acabou, ou o guardião chegou: desmonta sozinha, sem prêmio. */
  guardar() {
    const e = this.agora;
    this.agora = null;
    if (!e?.vivo || e.serie !== this.serie) return;
    e.vivo = false;
    e.sprite.setVisible(false);
    this.horda.cena.efeitos.queda(e);
  }

  /** Presa no lugar: nada a tira dali. */
  mover() { return -1; }

  largar() {}

  /** Racha conforme apanha. No alto, descendo, embaixo na hora da batida, e subindo com o que fez. */
  quadro(e) {
    const falta = this.agora === e && this.soltos < e.tipo.prensa.quantos ? this.bate / e.tipo.prensa.cada : 0.5;
    const dano = Math.min(2, Math.floor((1 - e.vida / e.vidaMax) * 3));
    return GOLPES[Math.max(0, dano)][falta > 0.88 ? 2 : falta > 0.6 ? 3 : falta < 0.1 ? 1 : 0];
  }

  limpar() {
    this.guardar();
    this.semCacos = 0;
    this.cacos.setVisible(false);
  }

  desenhar() { if (this.semCacos > 0 && this.semCacos < 1) this.cacos.setAlpha(this.semCacos); }
}
