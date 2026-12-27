import { INIMIGOS, serie } from '../dados/inimigos.js';
import { danoDaTorre } from '../sistemas/torre.js';
import { tocar } from '../sistemas/som.js';

const MAXIMO = 24;
const QUADROS = serie('buraco_', 4); // racha azul, cada vez maior, até abrir
const TENTATIVAS = 8;
const ADIANTE = 0.5; // o salto mira onde você estará
const JUNTO = 34; // dois buracos nunca nascem mais perto que isto
const FECHA = 0.7; // segundos em que o buraco vazio some
const ALTO = 58; // pixels que o peixe sobe no meio do salto
const SEMPRE = [[0, 3]]; // andar sem regra própria: até três avisos ao mesmo tempo

/**
 * Peixes submersos. Aqui eles são só buracos no gelo: fora da horda, nada os fere nem mira.
 * O gelo racha, o círculo avisa onde ele cai, e só ao cair ele vira um inimigo.
 */
export class Buracos {
  constructor(cena) {
    this.cena = cena;
    this.lista = [];
    this.livres = Array.from({ length: MAXIMO }, () => ({
      furo: cena.add.image(0, 0, 'arte', QUADROS[0]).setDepth(1).setVisible(false),
      peixe: cena.add.image(0, 0, 'arte', QUADROS[0]).setDepth(18.5).setVisible(false),
      id: '', x: 0, y: 0, px: 0, py: 0, t: 0, extra: 1, saltou: false, caiu: false, parado: false,
    }));
    this.fechado = false;
    this.espera = 0;
    this.alvos = [];
    this.guardarAlvo = (e) => { if (!e.elite && !e.tipo.chefe && !e.tipo.buraco) this.alvos.push(e); }; // um peixe não fura o outro
    this.cair = this.cair.bind(this);
  }

  /** Quantos ainda não caíram: já contam no limite de vivos. */
  get aCaminho() {
    let n = 0;
    for (const b of this.lista) if (!b.caiu) n++;
    return n;
  }

  /** Quantos avisos o andar aceita ao mesmo tempo, agora. */
  get limite() {
    const { cena } = this;
    let n = 0;
    for (const [de, quantos] of cena.mundo?.andar?.saltos ?? SEMPRE) if (cena.estado.noAndar >= de) n = quantos;
    return n;
  }

  /** Abre um buraco perto de você. Devolve false se não coube ou não há gelo: quem pediu chama a massa. */
  pedir(id, extraVida = 1, ponto = null) {
    const { cena } = this;
    if (this.fechado || this.espera > 0 || !this.livres.length) return false;
    const pedidos = this.aCaminho;
    if (pedidos >= this.limite || !cena.horda.cabe(id, pedidos)) return false;
    const p = ponto ?? this.acharGelo(INIMIGOS[id].salto);
    if (!p) return false;
    this.espera = INIMIGOS[id].salto.entre;
    this.abrir(p.x, p.y, 0, id, extraVida);
    return true;
  }

  acharGelo({ perto, longe }) {
    const { chao, jogador } = this.cena;
    for (let i = 0; i < TENTATIVAS; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = perto + Math.random() * (longe - perto);
      const x = jogador.x + Math.cos(a) * d;
      const y = jogador.y + Math.sin(a) * d;
      if (chao?.em(x, y) === 'gelo' && !this.lista.some((b) => Math.hypot(b.x - x, b.y - y) < JUNTO)) return { x, y };
    }
    return null;
  }

  /** "parado": sobe e cai no mesmo lugar, sem mirar em você. É assim que o cardume salta. */
  abrir(x, y, atraso = 0, id = 'peixe', extra = 1, parado = false) {
    const b = this.livres.pop();
    if (!b) return;
    Object.assign(b, { id, x, y, px: x, py: y, t: -atraso, extra, saltou: false, caiu: false, parado });
    this.lista.push(b);
  }

  fechar() { this.fechado = true; }

  avancar(dt) {
    if (this.espera > 0) this.espera -= dt;
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const b = this.lista[i];
      const { racha, aviso } = INIMIGOS[b.id].salto;
      const antes = b.t;
      b.t += dt;
      if (antes <= 0 && b.t > 0) tocar('buraco', b);
      if (!b.saltou && b.t >= racha) this.saltar(b);
      if (b.t < racha + aviso + FECHA) continue;
      this.lista[i] = this.lista[this.lista.length - 1];
      this.lista.pop();
      this.soltar(b);
    }
  }

  /** O gelo abriu: o peixe já está no ar, e o círculo mostra onde ele cai. */
  saltar(b) {
    const { cena } = this;
    const tipo = INIMIGOS[b.id];
    const { aviso, raio } = tipo.salto;
    b.saltou = true;
    if (!b.parado) {
      const alvo = cena.jogador.onde?.(ADIANTE) ?? cena.jogador;
      b.px = alvo.x;
      b.py = alvo.y;
    }
    cena.perigos.criar({
      forma: 'circulo', x: b.px, y: b.py, raio, aviso, dano: tipo.dano * danoDaTorre(cena.estado),
      causa: tipo, dono: b, aoDisparar: this.cair,
    });
    cena.efeitos.fagulhas?.('agua', 5, b.x, b.y);
    tocar('peixeSalta', b);
  }

  /** Caiu: fere a horda embaixo e fica preso no gelo, se debatendo. */
  cair(p) {
    const { cena, alvos } = this;
    const b = p.dono;
    const { salto } = INIMIGOS[b.id];
    b.caiu = true;
    alvos.length = 0;
    cena.horda.noCirculo(p.x, p.y, p.raio, this.guardarAlvo);
    for (const e of alvos) cena.danificar(e, e.vidaMax * salto.parte, 'feras', p.x, p.y, 0, true);
    cena.efeitos.fagulhas?.('gelo', 7, p.x, p.y);
    if (!cena.horda.cabe(b.id)) return; // o limite encheu: este volta para a água
    const e = cena.surgir(b.id, b.extra, { x: p.x, y: p.y });
    if (!e) return;
    e.modo = 3;
    e.espera = salto.preso;
    e.manso = salto.preso; // preso, ele não morde: é a sua vez de bater
    e.sprite.setFlipX(b.px < b.x);
    cena.horda.fragilizar(e, salto.preso, salto.fragil);
    cena.dicas?.mostrar('peixe');
  }

  soltar(b) {
    b.furo.setVisible(false);
    b.peixe.setVisible(false);
    this.livres.push(b);
  }

  /** Andar novo ou vencido: some tudo, e os buracos podem abrir de novo. */
  limpar() {
    for (const b of this.lista) { this.cena.perigos.apagarDe(b); this.soltar(b); }
    this.lista.length = 0;
    this.fechado = false;
    this.espera = 0;
  }

  desenhar() {
    for (const b of this.lista) {
      const { racha, aviso } = INIMIGOS[b.id].salto;
      if (b.t <= 0) continue;
      const resta = racha + aviso + FECHA - b.t;
      const q = b.t >= racha ? 3 : Math.min(2, Math.floor((b.t / racha) * 3));
      const treme = q < 3 && Math.floor(b.t * 24) % 2 ? 1 : 0;
      b.furo.setFrame(QUADROS[q]).setPosition(Math.round(b.x) + treme, Math.round(b.y) + 4).setAlpha(Math.min(1, resta / FECHA)).setVisible(true);
      const f = (b.t - racha) / aviso;
      if (f < 0 || f >= 1 || b.caiu) { b.peixe.setVisible(false); continue; }
      const x = b.x + (b.px - b.x) * f;
      const y = b.y + (b.py - b.y) * f - Math.sin(f * Math.PI) * ALTO;
      b.peixe.setFrame(f < 0.5 ? 'peixe_a2' : 'peixe_a3').setPosition(Math.round(x), Math.round(y)).setFlipX(b.px < b.x).setVisible(true);
    }
  }
}
