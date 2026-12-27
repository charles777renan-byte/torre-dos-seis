import { tocar } from '../sistemas/som.js';

const VERDE = 0x7fe0c8; // nunca rosa: o rito não fere
const CLARO = 0xe2fff4;
const FUNDO = 0x1d5a58;
const GELO = 0xbfe6ff;
const FIOS = 24; // dois de 4, os elites de 6 e os três do Ritual
const LONGE = 230; // o fio não estica mais que isto
const RESPIRA = 0.5; // de braços baixos, logo depois de terminar
const PULSOS = 3;
const VOLTA = 28; // pontos da roda
const ARCO = 32; // e do aro nos pés dele

/**
 * Os Cultistas: ajoelham, ligam os feridos da roda com fios e, se ninguém os parar, devolvem parte da vida deles.
 * Modos: 0 anda, 1 ajoelha com a roda enchendo, 2 segura os fios, 3 termina. "dorme" é estar no Ritual, com o fio no Filhote.
 */
export class Ritos {
  constructor(horda) {
    this.horda = horda;
    this.ligando = 0; // quantos estão no rito agora, fora os do Ritual
    // Os corpos são reaproveitados: o número de série diz se ainda é o mesmo.
    this.fios = Array.from({ length: FIOS }, () => ({ de: null, deSerie: 0, para: null, paraSerie: 0 }));
    this.roda = []; // quem pode ser ligado, só durante a busca
    this.g = null;
    this.sujo = false;
    this.anotar = (o) => { if (o !== this.dono && !o.ligado && !o.tipo.chefe && !o.tipo.rito && !o.suspenso && !o.dorme && !(o.elite && o.curado)) this.roda.push(o); };
    this.maisFerido = (a, b) => a.vida / a.vidaMax - b.vida / b.vidaMax;
  }

  /** Antes de a Horda recolher os caídos: é a hora de saber de quem era cada fio. */
  avancar(_dt) {
    let n = 0;
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && (e.modo === 1 || e.modo === 2) && !e.dorme) n++;
    this.ligando = n;
    let cortou = null;
    for (const f of this.fios) {
      if (!f.de) continue;
      const { de, para } = f;
      const valePara = para.vivo && para.serie === f.paraSerie;
      if (de.vivo && de.serie === f.deSerie) {
        if (!valePara || (!de.dorme && Math.hypot(de.x - para.x, de.y - para.y) > LONGE)) this.soltarFio(f);
        continue;
      }
      // Caiu com os fios acesos: quem ele curava congela. Dispensado pela torre (com vida), não.
      this.soltarFio(f);
      if (de.vida > 0) continue;
      cortou = de;
      if (valePara && !para.dorme) this.horda.soprar(para, de.tipo.rito.gela);
    }
    if (cortou) this.estalar(cortou);
  }

  estalar(e) {
    this.horda.cena.efeitos.fagulhas?.('gelo', 14, e.x, e.y - 8, 90);
    tocar('fioEstala', e);
  }

  soltarFio(f) {
    if (f.para.serie === f.paraSerie && f.para.ligado === f.de) f.para.ligado = null;
    f.de = null;
    f.para = null;
  }

  soltarDe(e) { for (const f of this.fios) if (f.de === e) this.soltarFio(f); }

  ligar(e, o) {
    for (const f of this.fios) {
      if (f.de) continue;
      f.de = e;
      f.deSerie = e.serie;
      f.para = o;
      f.paraSerie = o.serie;
      o.ligado = e;
      return true;
    }
    return false;
  }

  /** Um quadro de um deles. Devolve quanto do passo comum ele dá, ou -1 se este módulo já o moveu. */
  mover(e, dt, dist) {
    if (e.dorme) { e.fase += dt * 2; return -1; } // no Ritual, quem conta o tempo é o Ninho
    const { cena } = this.horda;
    const r = e.tipo.rito;
    e.espera -= dt;
    if (cena.mundo?.chefes?.length) { this.largar(e); return 1; } // com o guardião em cena, o que sobrou só anda
    if (e.modo === 1) {
      if (e.espera <= 0) this.acender(e);
      return -1;
    }
    if (e.modo === 2) {
      if (!this.temFio(e)) this.descansar(e, r.descanso / 2); // caíram todos antes da hora
      else if (e.espera <= 0) this.terminar(e);
      return -1;
    }
    if (e.modo === 3) { if (e.espera <= 0) this.descansar(e, r.descanso - RESPIRA); return -1; }
    if (e.espera <= 0 && e.tonto <= 0 && dist <= r.alcance && this.ligando < r.juntos && this.procurar(e)) {
      this.ligando++;
      e.modo = 1;
      e.espera = r.ajoelha;
      return -1;
    }
    return dist > r.distancia ? 1 : 0;
  }

  temFio(e) { for (const f of this.fios) if (f.de === e) return true; return false; }

  descansar(e, tempo) { e.modo = 0; e.espera = tempo; }

  /** Junta em this.roda quem está perto dele. Devolve quantos são; sem ninguém, ele espera um pouco e olha de novo. */
  procurar(e) {
    this.dono = e;
    this.roda.length = 0;
    this.horda.noCirculo(e.x, e.y, e.tipo.rito.roda, this.anotar);
    if (!this.roda.length) e.espera = 0.4;
    return this.roda.length;
  }

  /** A roda encheu: um fio para cada um dos mais feridos. */
  acender(e) {
    const r = e.tipo.rito;
    const { alvos, liga } = e.elite ? r.elite : r;
    if (!this.procurar(e)) { this.descansar(e, r.descanso / 2); return; }
    this.roda.sort(this.maisFerido);
    for (let i = 0; i < alvos && i < this.roda.length; i++) this.ligar(e, this.roda[i]);
    this.roda.length = 0;
    e.modo = 2;
    e.espera = liga;
    this.horda.cena.dicas?.mostrar('fio');
    tocar('ritoLiga', e);
  }

  /** Ninguém o parou: cada ligado recupera vida, e os comuns ganham casca. */
  terminar(e) {
    const { horda } = this;
    const { efeitos } = horda.cena;
    const r = e.tipo.rito;
    for (const f of this.fios) {
      if (f.de !== e) continue;
      const o = f.para;
      this.soltarFio(f);
      if (!o.vivo) continue;
      const curou = horda.curar(o, o.elite ? r.curaElite : r.cura);
      if (!o.elite) o.escudo = true;
      if (curou > 0) efeitos.numero?.(o, curou, false, VERDE);
      efeitos.fagulhas?.('gelo', 4, o.x, o.y - 6, 50);
    }
    e.modo = 3;
    e.espera = RESPIRA;
    tocar('ritoCura', e);
  }

  // --- O Ritual, que o Ninho conduz

  /** Põe um Cultista no Ritual: ajoelhado, com o fio aceso no Filhote que dorme. */
  prenderNoRitual(e, filhote) {
    e.dorme = true;
    e.modo = 2;
    e.espera = 0;
    this.ligar(e, filhote);
  }

  /** O Ritual acabou, e este sobrou: volta a ser um Cultista comum. */
  soltarDoRitual(e) {
    e.dorme = false;
    this.soltarDe(e);
    this.descansar(e, e.tipo.rito.descanso / 2);
  }

  /** O quadro em que ele aparece. */
  quadro(e) {
    const { quadros, ataque } = e.visual;
    if (e.modo === 1) return ataque[0];
    if (e.modo === 2) return ataque[1 + (Math.floor((e.dorme ? e.fase : e.espera * 3)) & 1)];
    if (e.modo === 3) return ataque[3];
    return quadros[Math.floor(e.fase) % quadros.length];
  }

  /** Foi preso ou erguido no meio do que fazia: os fios se apagam sem curar nem congelar. No Ritual, ele segue de joelhos. */
  largar(e) {
    if (e.dorme || (e.modo !== 1 && e.modo !== 2)) return;
    this.soltarDe(e);
    this.descansar(e, e.tipo.rito.descanso / 2);
  }

  limpar() {
    this.ligando = 0;
    for (const f of this.fios) if (f.de) this.soltarFio(f);
  }

  // --- Desenho: a roda no chão e os fios, num Graphics só, por baixo dos corpos

  desenhar(tempo) {
    if (this.sujo) { this.g.clear(); this.sujo = false; }
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && (e.modo === 1 || (e.modo === 2 && !e.dorme))) this.desenharRoda(this.pincel(), e, tempo);
    for (const f of this.fios) if (f.de?.vivo && f.para.vivo) this.desenharFio(this.pincel(), f, tempo);
  }

  pincel() {
    this.sujo = true;
    return (this.g ??= this.horda.cena.add.graphics().setDepth(9.6));
  }

  /** Ajoelhado, a roda enche até a borda. Depois ela só mostra quanto falta. */
  desenharRoda(g, e, tempo) {
    const r = e.tipo.rito;
    if (e.modo === 1) {
      const p = 1 - Math.max(0, e.espera) / r.ajoelha;
      g.fillStyle(VERDE, 0.1).fillCircle(e.x, e.y + 6, r.roda);
      g.fillStyle(VERDE, 0.16).fillCircle(e.x, e.y + 6, r.roda * p);
      g.fillStyle(CLARO, 0.9);
      for (let i = 0; i < VOLTA; i++) {
        const a = (i / VOLTA) * Math.PI * 2 + tempo * 0.7;
        g.fillRect(Math.round(e.x + Math.cos(a) * r.roda) - 1, Math.round(e.y + 6 + Math.sin(a) * r.roda) - 1, i % 2 ? 2 : 3, i % 2 ? 2 : 3);
      }
      return;
    }
    // Um aro nos pés dele que se fecha: quando completa, a cura vem.
    const p = 1 - Math.max(0, e.espera) / (e.elite ? r.elite.liga : r.liga);
    this.arco(g, e, 1, 6, FUNDO, 0.8);
    this.arco(g, e, p, 3, VERDE, 1);
  }

  /** Parte de uma elipse deitada nos pés dele, a partir de cima. */
  arco(g, e, parte, grossura, cor, alfa) {
    g.lineStyle(grossura, cor, alfa).beginPath();
    const ate = Math.max(1, Math.round(parte * ARCO));
    for (let i = 0; i <= ate; i++) {
      const a = (i / ARCO) * Math.PI * 2 - Math.PI / 2;
      const x = e.x + Math.cos(a) * 27 * e.escala;
      const y = e.y + 11 + Math.sin(a) * 13 * e.escala;
      if (i) g.lineTo(x, y); else g.moveTo(x, y);
    }
    g.strokePath();
  }

  /** Fio grosso, com uma barriga, e pulsos de luz que correm até quem está sendo curado. */
  desenharFio(g, f, tempo) {
    const { de, para } = f;
    const cor = de.dorme ? GELO : VERDE;
    const x0 = de.x;
    const y0 = de.y - de.sobe - 4;
    const x1 = para.x;
    const y1 = para.y - (para.dorme ? 2 : para.sobe);
    const passos = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 5));
    this.tracar(g, x0, y0, x1, y1, passos, 6, FUNDO, 0.85, tempo);
    this.tracar(g, x0, y0, x1, y1, passos, 3, cor, 1, tempo);
    for (let i = 0; i < PULSOS; i++) {
      const p = (tempo * 0.9 + i / PULSOS) % 1;
      const x = Math.round(x0 + (x1 - x0) * p);
      const y = Math.round(y0 + (y1 - y0) * p + barriga(p, tempo));
      g.fillStyle(CLARO, 1).fillRect(x - 3, y - 1, 6, 3).fillRect(x - 2, y - 2, 4, 5);
    }
    g.lineStyle(2, cor, 0.55 + 0.35 * Math.sin(tempo * 8)).strokeEllipse(para.x, para.y + 7, para.raio * 3.4, para.raio * 1.9);
  }

  tracar(g, x0, y0, x1, y1, passos, grossura, cor, alfa, tempo) {
    g.lineStyle(grossura, cor, alfa).beginPath().moveTo(x0, y0);
    for (let i = 1; i <= passos; i++) { const p = i / passos; g.lineTo(x0 + (x1 - x0) * p, y0 + (y1 - y0) * p + barriga(p, tempo)); }
    g.strokePath();
  }
}

/** O fio pende no meio e balança um pouco. */
const barriga = (p, tempo) => Math.sin(p * Math.PI) * (7 + Math.sin(tempo * 4) * 2);
