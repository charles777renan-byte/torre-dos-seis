import { PECAS } from '../dados/colosso.js';
import { nomesDaPose } from '../arte/chefes.js';
import { pontoDeSurgimento } from '../sistemas/surgimento.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, atan2, hypot, min, max, floor, random, PI } = Math;
const PERTO = 46; // a esta distância ela para: quem fere é o golpe, nunca o encosto
const LONGE = 440; // daqui para fora, ela volta a aparecer na borda da tela
const TENTA = 0.35; // sem vez ou sem saída para você, espera isto e tenta de novo
const ENTRE = 0.5; // entre dois começos de golpe: os avisos nunca acendem no mesmo instante
const PROCURA = 0.5; // de quanto em quanto a morsa olha onde há esteira
const CORPO = 5; // de quem joga
const suave = (f) => f * f * (3 - 2 * f);

/**
 * As peças que o Colosso já perdeu. Cada uma está na horda, como um inimigo comum, e este é o módulo dela: a Horda pergunta aqui como ela se move.
 * fase: voa (acabou de cair) → acorda → anda → avisa → age → cansa → anda. É em "acorda" e "cansa" que dá gosto de quebrá-la.
 */
export class PecasSoltas {
  constructor(chefe) {
    this.chefe = chefe;
    this.cena = chefe.cena;
    this.lista = []; // só as que ainda estão de pé
    this.quebradas = 0;
    this.comecou = 0; // segundos desde o último golpe que começou
    this.poses = {};
    this.comum = false; // a Horda não tira nenhuma da tela para abrir vaga
  }

  /** Quantas estão com um golpe marcado ou acontecendo. */
  get agindo() { let n = 0; for (const p of this.lista) if (p.fase === 'avisa' || p.fase === 'age') n++; return n; }

  registroDe(e) { for (const p of this.lista) if (p.e === e && p.serie === e.serie) return p; return null; }

  /** Arranca a peça do corpo, em arco, para o lado dela. Devolve null se não coube na horda: aí ela só some. */
  soltar(id, multVida) {
    const { chefe, chefe: { e: corpo, dados: { solta } }, cena } = this;
    const tipo = PECAS[id];
    const e = cena.horda.criar(tipo, corpo.x, corpo.y, multVida, chefe.dano);
    if (!e) return null;
    const p = { id, e, serie: e.serie, tipo, n: tipo.golpe, fase: 'voa', t: 0, x0: corpo.x, y0: corpo.y, x1: 0, y1: 0, ux: 0, uy: 0, anda: 0, dura: 0, espera: tipo.golpe.espera, vezes: 0, procura: 0, alvo: null, perigo: null, bateu: false, passos: 0 };
    const a = tipo.angulo + (random() - 0.5) * 0.4;
    const d = solta.longe[0] + random() * (solta.longe[1] - solta.longe[0]);
    p.x1 = corpo.x + cos(a) * d;
    p.y1 = corpo.y + 10 + sin(a) * d * 0.8;
    Object.assign(e, { modulo: this, daCena: true, estreia: true, manso: 1, velocidade: tipo.velocidade, escudo: false });
    this.lista.push(p);
    return p;
  }

  /** Um quadro do chefe: quem foi quebrada sai da conta e deixa o prêmio. */
  avancar(dt) {
    this.comecou += dt;
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const p = this.lista[i];
      if (p.e.vivo && p.e.serie === p.serie) continue;
      this.lista.splice(i, 1);
      this.quebrou(p);
    }
  }

  quebrou(p) {
    const { cena, chefe } = this;
    cena.perigos.apagarDe(p.e);
    this.quebradas++;
    cena.curarPontos?.(chefe.dados.solta.cura);
    cena.efeitos.queda(p.e, true);
    cena.efeitos.explosao(p.e.x, p.e.y, 26, false);
    cena.efeitos.fagulhas('luz', 14, p.e.x, p.e.y, 150);
    cena.efeitos.tremer(3, 180);
    tocar('colossoPeca', p.e);
  }

  // --- O que a Horda pede

  mover(e, dt, dist, pressa) {
    const p = this.registroDe(e);
    if (!p) return 0;
    e.manso = 1; // quem fere é o golpe marcado
    p.t += dt;
    p.espera -= dt * pressa;
    if (p.fase === 'voa') this.voar(p);
    else if (p.fase === 'acorda') { if (p.t >= this.chefe.dados.solta.acorda) this.trocar(p, 'anda'); }
    else if (p.fase === 'cansa') { if (p.t >= p.n.cansa) this.trocar(p, 'anda'); }
    else if (p.fase === 'anda') this.andar(p, dt, dist, pressa);
    else this.golpear(p, dt);
    return -1;
  }

  /** Presa, erguida ou assustada no meio do golpe: o aviso some, e ela precisa se recompor. */
  largar(e) {
    const p = this.registroDe(e);
    if (!p || p.fase === 'voa' || p.fase === 'acorda' || p.fase === 'cansa' || p.fase === 'anda') return;
    this.cena.perigos.apagarDe(e);
    this.descansar(p);
  }

  quadro(e) {
    const p = this.registroDe(e);
    if (!p) return null;
    const { fase, t, n } = p;
    const salta = p.id === 'martelo' || p.id === 'cabeca';
    if (fase === 'avisa') {
      if (salta && t > n.aviso - n.voo) return this.pose(p.id, 'ataca')[0];
      const l = this.pose(p.id, 'aviso');
      return l[floor(t * 9) % l.length];
    }
    if (fase === 'age') {
      const l = this.pose(p.id, 'ataca');
      return salta ? l[min(l.length - 1, 1 + floor(t * 9))] : p.id === 'engrenagem' ? l[floor(t * 16) % l.length] : p.id === 'pernas' ? l[min(l.length - 1, floor((t % n.entre) * 13))] : l[min(l.length - 1, floor(t * 10))];
    }
    const l = this.pose(p.id, fase === 'anda' ? 'anda' : 'cansa');
    return fase === 'anda' ? l[floor(t * 8) % l.length] : l[floor(t * 2) % 2]; // caída, ela só se mexe um pouco
  }

  pose(id, gesto) { return (this.poses[id + gesto] ??= nomesDaPose('colosso', `s_${id}_${gesto}`) ?? PECAS[id].quadros); }

  // --- O jeito de cada uma

  trocar(p, fase) { p.fase = fase; p.t = 0; }

  descansar(p) {
    p.e.altura = 0;
    p.perigo = null;
    p.espera = p.n.espera;
    p.vezes = 0;
    this.trocar(p, 'cansa');
  }

  voar(p) {
    const { voa, altura } = this.chefe.dados.solta;
    const { e } = p;
    const f = min(1, p.t / voa);
    e.x = p.x0 + (p.x1 - p.x0) * f;
    e.y = p.y0 + (p.y1 - p.y0) * f;
    e.altura = 4 * altura * f * (1 - f) + 24 * (1 - f);
    if (f < 1) return;
    e.altura = 0;
    e.estreia = false;
    this.cena.efeitos.fagulhas('terra', 10, e.x, e.y + 8, 110);
    this.cena.efeitos.tremer(2, 140);
    tocar('impacto', e);
    this.trocar(p, 'acorda');
  }

  andar(p, dt, dist, pressa) {
    const { cena: { jogador: j }, chefe } = this;
    const { e, n } = p;
    if (dist > LONGE) {
      const q = pontoDeSurgimento(j.x, j.y, j.dir.x, j.dir.y);
      e.x = q.x;
      e.y = q.y;
      return;
    }
    e.fase += dt * 7;
    const para = p.id === 'morsa' ? this.rumoDaEsteira(p, dt) ?? j : j;
    const dx = para.x - e.x;
    const dy = para.y - e.y;
    const d = hypot(dx, dy) || 1;
    if (p.id !== 'cabeca' && d > (para === j ? PERTO : 6) && dist > PERTO * 0.8) {
      const passo = min(d, e.velocidade * pressa * dt);
      e.x += (dx / d) * passo;
      e.y += (dy / d) * passo;
    }
    e.sprite.setFlipX(j.x < e.x);
    if (p.espera > 0 || dist > n.alcance) return;
    p.espera = TENTA;
    if (this.comecou < ENTRE || this.agindo >= (chefe.nucleo ? chefe.dados.comCoracao : chefe.dados.aoMesmoTempo)) return;
    if (this.comecar(p)) this.comecou = 0;
  }

  /** O ponto de esteira mais perto de você, se houver uma ao alcance. */
  rumoDaEsteira(p, dt) {
    if ((p.procura -= dt) <= 0) {
      p.procura = PROCURA;
      const { jogador: j, esteiras } = this.cena;
      const q = esteiras?.perto?.(j.x, j.y) ?? null;
      p.alvo = q && q.d < 80 ? q : null;
    }
    return p.alvo;
  }

  /** Marca o golpe, se ele deixar saída. Os números são os da ficha; cada peça tem a sua forma. */
  comecar(p) {
    const { chefe, cena: { jogador: j } } = this;
    const { e, n } = p;
    const formas = p.id === 'pernas' ? this.formasDeMarcha(p) : p.id === 'martelo' || p.id === 'cabeca' ? this.formasDeSalto(p) : p.id === 'ombro' ? this.formasDeTiro(p) : this.formasDeCorrida(p);
    if (chefe.comSaida(formas) < 0) return false;
    p.bateu = false;
    this.trocar(p, 'avisa');
    e.sprite.setFlipX((p.id === 'martelo' || p.id === 'cabeca' ? p.x1 : j.x) < e.x);
    p.dura = n.aviso;
    return true;
  }

  /** O aviso é da peça, e não do corpo: some com ela, e para com ela no Tempo Parado. */
  marcar(p, dados) { const q = this.chefe.perigo(dados); q.dono = p.e; return q; }

  /** Martelo e bigorna sobem e caem na marca. A bigorna alcança pouco por vez, e vem em três saltos. */
  formasDeSalto(p) {
    const { e, n } = p;
    const { jogador: j } = this.cena;
    const d = hypot(j.x - e.x, j.y - e.y) || 1;
    const vai = min(d, n.passo ?? n.alcance);
    const cair = (longe, raio) => () => {
      Object.assign(p, { x0: e.x, y0: e.y, x1: e.x + ((j.x - e.x) / d) * longe, y1: e.y + ((j.y - e.y) / d) * longe });
      p.perigo = this.marcar(p, { forma: 'circulo', x: p.x1, y: p.y1, raio, aviso: n.aviso, dano: n.dano, aoDisparar: () => this.caiu(p, raio) });
    };
    return [cair(vai, n.raio), cair(max(0, vai - n.raio * 0.8), n.raio), cair(max(0, vai - n.raio), n.raio * 0.75)];
  }

  caiu(p, raio) {
    const { cena, chefe } = this;
    cena.efeitos.explosao(p.x1, p.y1, raio, false);
    cena.efeitos.tremer(2, 130);
    chefe.ferirComuns(0.5, 'gigantes', p.x1, p.y1, (fn) => cena.horda.noCirculo(p.x1, p.y1, raio, fn));
    tocar('impacto', p.e);
  }

  /** O ombro finca no chão e atira três rebites em leque. O vão entre eles é largo o bastante para esperar ali. */
  formasDeTiro(p) {
    const { e, n } = p;
    const { jogador: j } = this.cena;
    const mira = atan2(j.y - e.y, j.x - e.x);
    const atirar = (giro, linhas) => () => {
      for (let i = 0; i < linhas; i++) {
        const a = mira + giro + (i - (linhas - 1) / 2) * n.abertura;
        const [x, y] = [e.x + cos(a) * 14, e.y + sin(a) * 14];
        const [x2, y2] = [x + cos(a) * n.comprimento, y + sin(a) * n.comprimento];
        this.marcar(p, { forma: 'faixa', x, y, x2, y2, largura: n.largura, aviso: n.aviso, ativo: n.ativo, dano: n.dano, aoDisparar: () => {
          this.cena.efeitos.fagulhas('luz', 4, x, y, 160);
          this.chefe.ferirComuns(0.4, 'gigantes', x, y, (fn) => this.cena.horda.naFaixa(x, y, x2, y2, n.largura, fn));
          if (!i) tocar('impacto', e);
        } });
      }
    };
    return [atirar(0, n.linhas), atirar(n.abertura / 2, n.linhas - 1), atirar(0, 1)];
  }

  /** Engrenagem e morsa correm em linha reta e passam de você. Na esteira, a morsa agarra a borda e corre por ela. */
  formasDeCorrida(p) {
    const { e, n } = p;
    const { jogador: j, esteiras } = this.cena;
    const correr = (a, longe) => () => {
      Object.assign(p, { x0: e.x, y0: e.y, ux: cos(a), uy: sin(a), anda: longe });
      const tempo = longe / n.velocidade;
      p.perigo = this.marcar(p, { forma: 'faixa', x: e.x, y: e.y, x2: e.x + p.ux * longe, y2: e.y + p.uy * longe, largura: n.largura, aviso: n.aviso, ativo: tempo, fraca: true, fica: true, aoDisparar: () => tocar('impacto', e) });
    };
    const d = hypot(j.x - e.x, j.y - e.y);
    const mira = atan2(j.y - e.y, j.x - e.x);
    const longe = min(n.maximo, d + n.passa);
    const formas = [correr(mira, longe), correr(mira + 0.12, longe * 0.85), correr(mira - 0.12, longe * 0.85)];
    const pista = p.id === 'morsa' && esteiras?.em(e.x, e.y);
    if (pista) {
      const sentido = (j.x - e.x) * pista.ux + (j.y - e.y) * pista.uy < 0 ? -1 : 1;
      formas.unshift(correr(atan2(pista.uy * sentido, pista.ux * sentido), n.maximo));
    }
    return formas;
  }

  /** As pernas marcham em linha reta na sua direção, e cada passo afunda o chão. */
  formasDeMarcha(p) {
    const { e, n } = p;
    const { jogador: j } = this.cena;
    const mira = atan2(j.y - e.y, j.x - e.x);
    const marchar = (a, passos) => () => {
      Object.assign(p, { x0: e.x, y0: e.y, ux: cos(a), uy: sin(a), anda: passos });
      for (let i = 1; i <= passos; i++) {
        const [x, y] = [e.x + p.ux * n.passo * i, e.y + p.uy * n.passo * i];
        this.marcar(p, { forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, atraso: (i - 1) * n.entre, dano: n.dano, aoDisparar: () => {
          this.cena.efeitos.explosao(x, y, n.raio, false);
          this.cena.efeitos.tremer(1, 90);
          this.chefe.ferirComuns(0.4, 'gigantes', x, y, (fn) => this.cena.horda.noCirculo(x, y, n.raio, fn));
          tocar('impacto', e);
        } });
      }
    };
    return [marchar(mira, n.passos), marchar(mira + 0.25, n.passos), marchar(mira - 0.25, n.passos), marchar(mira, 2)];
  }

  /** O golpe marcado e depois o corpo dela. Tudo sai do relógio do aviso, para o desenho cair junto com a marca. */
  golpear(p, dt) {
    const { e, n, id } = p;
    if (id === 'ombro') { if (p.t >= n.aviso) { if (p.fase === 'avisa') this.trocar(p, 'age'); else if (p.t >= n.ativo + 0.2) this.descansar(p); } return; }
    if (id === 'pernas') this.marchar(p);
    else if (id === 'martelo' || id === 'cabeca') this.saltar(p);
    else this.correr(p, dt);
  }

  /** Cada pé chega junto com a marca dele. */
  marchar(p) {
    const { e, n } = p;
    const t = p.fase === 'avisa' ? p.t - n.aviso : p.t;
    const f = max(0, min(p.anda, t / n.entre + 1));
    const inteiro = floor(f);
    const andou = min(p.anda, inteiro + suave(f - inteiro));
    e.x = p.x0 + p.ux * n.passo * andou;
    e.y = p.y0 + p.uy * n.passo * andou;
    if (p.fase === 'avisa') { if (p.t >= n.aviso) this.trocar(p, 'age'); return; }
    if (p.t > (p.anda - 1) * n.entre + 0.2) this.descansar(p);
  }

  saltar(p) {
    const { e, n } = p;
    if (p.fase === 'avisa') {
      const f = (p.t - (n.aviso - n.voo)) / n.voo;
      if (f <= 0) return;
      const g = min(1, suave(min(1, f)));
      e.x = p.x0 + (p.x1 - p.x0) * g;
      e.y = p.y0 + (p.y1 - p.y0) * g;
      e.altura = 4 * n.altura * min(1, f) * (1 - min(1, f));
      if (f < 1) return;
      e.altura = 0;
      this.trocar(p, 'age');
      return;
    }
    if (p.t < (n.entre ?? 0.2)) return;
    if (++p.vezes < (n.saltos ?? 1)) { if (!this.comecar(p)) this.descansar(p); return; }
    this.descansar(p);
  }

  correr(p, dt) {
    const { e, n } = p;
    const { jogador: j } = this.cena;
    if (p.fase === 'avisa') {
      e.x = p.x0;
      e.y = p.y0;
      if (p.t >= n.aviso) this.trocar(p, 'age');
      return;
    }
    const andou = min(p.anda, p.t * n.velocidade);
    e.x = p.x0 + p.ux * andou;
    e.y = p.y0 + p.uy * andou;
    if (!p.bateu && andou < p.anda && hypot(j.x - e.x, j.y - e.y) < n.largura / 2 + CORPO) p.bateu = Boolean(j.ferir(n.dano * this.chefe.dano, this.chefe.dados));
    if (floor(p.t * 12) !== floor((p.t - dt) * 12)) this.cena.efeitos.fagulhas('fogo', 2, e.x, e.y + 8, 70);
    if (andou < p.anda || p.t < p.anda / n.velocidade + n.entre) return;
    if (++p.vezes < n.vezes) { if (!this.comecar(p)) this.descansar(p); return; }
    this.descansar(p);
  }

  /** O Colosso caiu: nenhuma fica, e nenhuma conta como abate. */
  limpar(comRestos = true) {
    const { cena } = this;
    for (const { e, serie } of this.lista) {
      cena.perigos.apagarDe(e);
      if (!e.vivo || e.serie !== serie) continue;
      e.vivo = false;
      e.altura = 0;
      if (comRestos) cena.efeitos.fim(e, 'luz');
      e.sprite.setVisible(false);
    }
    this.lista.length = 0;
  }
}
