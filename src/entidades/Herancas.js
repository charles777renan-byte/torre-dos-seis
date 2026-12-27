import { PODERES } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';
import { herancasDe } from '../sistemas/herancas.js';
import { Sequito } from '../poderes/Sequito.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { dadosDoPoder } from '../sistemas/cartas.js';
import { rupturaDe, valorDe } from '../sistemas/rupturas.js';
import { tocar } from '../sistemas/som.js';

const POR_QUADRO = 6; // efeitos que saem de uma vez; os outros esperam o quadro seguinte
const FILA = 24;
const NADA = [];
const SEM_RUPTURA = {};

/** Junta as heranças de uma fusão num objeto só, com os relógios de cada uma. */
function juntar(lista) {
  const h = { lista, dano: 1, area: 1, recarga: 1, critico: 0, preso: 1, forte: 1, cheio: 0, ferida: 0, espera: {}, abates: 0, queda: 0, dobro: 0, tropa: null, rup: null, valor: 0, com: SEM_RUPTURA };
  for (const d of lista) {
    for (const k of ['dano', 'area', 'recarga', 'preso', 'forte']) h[k] *= d[k] ?? 1;
    for (const k of ['critico', 'ferida', 'cheio']) h[k] += d[k] ?? 0;
    for (const k of ['chamas', 'salto', 'puxao', 'soldados', 'cura', 'rocha', 'molha', 'jorro', 'banquete', 'hora']) if (d[k]) h[k] = d[k];
  }
  return h;
}

/** Os danos das heranças têm um número por nível de fusão; uma magia comum passa do terceiro. */
const nivelDaHeranca = (cena, fonte) => Math.min((cena.estado.poderes[fonte] ?? 1) - 1, 2);

/** O valor de cada Ruptura da magia, por id: { estouro: 0.14, trinca: 0.15 }. Quem luta só pergunta pelo nome dela. */
const forcas = (rup) => Object.fromEntries([rup, rup.outra].filter(Boolean).map((r) => [r.id, valorDe(r)]));

/** O que os caminhos das magias deixam nas fusões e o que as Rupturas fazem em qualquer magia. A cena pergunta aqui ao ferir, ao abater e ao mover cada uma. */
export class Herancas {
  constructor(cena) {
    this.cena = cena;
    this.ativas = {}; // por magia; só as que herdaram algo ou romperam
    this.agindo = false; // o golpe que está ferindo agora saiu de uma herança, e não da fusão
    this.soldado = false; // quem está batendo é um soldado herdado: conta como aliado nas relíquias e nos emblemas
    this.fila = []; // efeitos que precisam procurar inimigos: esperam o golpe terminar
    this.vizinhos = []; // de quem explode; a mesma lista sempre
  }

  /** Acompanha as magias que entram, saem, mudam de herança ou rompem. A Ruptura fica fora da "lista": trocar a lista desfaz os soldados. */
  sincronizar() {
    const { estado } = this.cena;
    for (const id in this.ativas) if (!estado.poderes[id]) this.largar(id);
    for (const id in estado.poderes) {
      const lista = FUSOES[id] ? herancasDe(estado, id) : NADA;
      const rup = rupturaDe(estado, id);
      const agora = this.ativas[id]?.lista ?? NADA;
      if (lista !== agora && !(lista.length === agora.length && lista.every((d, i) => d === agora[i]))) this.largar(id);
      if (!lista.length && !rup) { if (this.ativas[id]) this.largar(id); continue; }
      const h = this.ativas[id] ??= juntar(lista);
      if (h.rup !== rup) { h.rup = rup; h.valor = rup ? valorDe(rup) : 0; h.com = rup ? forcas(rup) : SEM_RUPTURA; }
    }
  }

  largar(id) {
    this.ativas[id]?.tropa?.destruir();
    delete this.ativas[id];
  }

  /** Os atributos com que a magia age: área e recarga próprias. */
  atributos(id, base) {
    const h = this.ativas[id];
    const mare = h?.com.mare;
    if (!h || (h.area === 1 && h.recarga === 1 && !mare)) return base;
    h.meus = Object.assign(h.meus ?? {}, base);
    h.meus.area *= h.area * (mare ? 1 + mare : 1);
    h.meus.recarga *= h.recarga;
    return h.meus;
  }

  critico(fonte) { return this.ativas[fonte]?.critico ?? 0; }

  /** Quanto o golpe desta magia cresce neste alvo. */
  forca(fonte, e) {
    const h = this.ativas[fonte];
    if (!h) return 1;
    let v = h.dano;
    if (h.preso > 1 && (e.preso > 0 || e.lento > 0 || e.tonto > 0)) v *= h.preso;
    if (h.forte > 1 && (e.elite || e.tipo.chefe)) v *= h.forte;
    if (h.cheio) v *= 1 + h.cheio * Math.max(0, Math.min(1, (e.vida - e.acumulado) / e.vidaMax));
    if (h.ferida) v *= 1 + h.ferida * this.cena.ferida;
    if (h.hora) {
      if (h.dobro <= 0 && this.livre(h, 'hora', h.hora.ritmo)) { h.dobro = h.hora.dura; this.badalar(); }
      if (h.dobro > 0) v *= h.hora.vezes;
    }
    return h.rup ? v * this.forcaDaRuptura(h, e) : v;
  }

  /** Arremate olha a vida antes do golpe; Insistência, os acertos seguidos desta magia no mesmo alvo. */
  forcaDaRuptura(h, e) {
    const { arremate, insistencia } = h.com;
    const v = arremate && (e.vida - e.acumulado) / e.vidaMax < arremate ? RUPTURAS.arremate.vezes : 1;
    if (!insistencia) return v;
    if (!(e.insisteAte > this.cena.estado.tempo)) { e.insiste = 0; return v; }
    return v * (1 + Math.min(insistencia, RUPTURAS.insistencia.porAcerto * e.insiste));
  }

  /** Trinca: quanto o alvo sofre a mais das outras magias. Quem trincou não aproveita a própria racha. */
  trinca(fonte, e) {
    return e.trincaAte > this.cena.estado.tempo && e.trincaDe !== fonte && dadosDoPoder(fonte) ? 1 + e.trincaForca : 1;
  }

  /** Galope: verdadeiro enquanto a magia corre. Quem move a magia a move duas vezes neste quadro. */
  dobra(id) {
    const h = this.ativas[id];
    if (!h?.com.galope) return false;
    const { ritmo } = RUPTURAS.galope;
    if (this.livre(h, 'galope', ritmo)) {
      const { jogador, efeitos } = this.cena;
      efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 0.9, duracao: 0.35, camada: 9 });
    }
    return h.espera.galope > ritmo - h.com.galope;
  }

  /** Anteparo: verdadeiro se segurou o golpe inteiro. Começa pronto. */
  gastarAnteparo() {
    for (const id in this.ativas) {
      const h = this.ativas[id];
      if (h.com.anteparo) return this.livre(h, 'anteparo', h.com.anteparo);
    }
    return false;
  }

  badalar() {
    const { jogador, efeitos } = this.cena;
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 0.7, duracao: 0.3, camada: 9 });
  }

  /** Verdadeiro se este efeito já pode sair de novo; aí o relógio dele recomeça. */
  livre(h, qual, ritmo) {
    if ((h.espera[qual] ?? 0) > 0) return false;
    h.espera[qual] = ritmo;
    return true;
  }

  /** Um golpe da magia, ou de um soldado dela, feriu. Chamas, rochas, jorros e saltos não passam por aqui, para não se repetirem sem fim. */
  aoFerir(e, valor, fonte) {
    const h = this.ativas[fonte];
    if (!h) return;
    const { cena } = this;
    const nivel = nivelDaHeranca(cena, fonte);
    if (h.rup) this.marcarRuptura(h, e, fonte);
    if (h.molha) cena.horda.molhar(e, h.molha.tempo, h.molha.forca);
    if (h.cura && this.livre(h, 'cura', h.cura.ritmo)) cena.curarPontos(1);
    if (h.chamas && this.livre(h, 'chamas', h.chamas.ritmo)) {
      const { raio, tempo, dano } = h.chamas;
      cena.brasas.acender(e.x, e.y, raio * cena.atuais.area, tempo, dano[nivel] * cena.atuais.dano, fonte, true);
    }
    if (h.salto && Math.random() < h.salto.chance) this.esperar({ tipo: 'salto', x: e.x, y: e.y, de: e, dano: valor * h.salto.parte / (e.tipo.chefe && !this.agindo ? FUSOES[fonte].noChefe ?? 1 : 1), fonte, d: h.salto });
    if (h.puxao && this.livre(h, 'puxao', h.puxao.ritmo)) this.esperar({ tipo: 'puxao', x: e.x, y: e.y, de: e, d: h.puxao });
    if (h.rocha && this.livre(h, 'rocha', h.rocha.ritmo)) this.esperar({ tipo: 'rocha', x: e.x, y: e.y, dano: h.rocha.dano[nivel] * cena.atuais.dano, fonte, d: h.rocha });
  }

  /** O que a Ruptura deixa em quem levou o golpe. */
  marcarRuptura(h, e, fonte) {
    const { estado, atributos } = this.cena;
    const { insistencia, trinca, sede } = h.com;
    if (insistencia) {
      e.insiste = e.insisteAte > estado.tempo ? e.insiste + 1 : 1;
      e.insisteAte = estado.tempo + RUPTURAS.insistencia.esquece;
    }
    if (trinca) {
      e.trincaAte = estado.tempo + RUPTURAS.trinca.tempo;
      e.trincaForca = trinca;
      e.trincaDe = fonte;
    }
    if (sede && this.livre(h, 'sede', RUPTURAS.sede.ritmo)) this.cena.curarPontos(Math.max(1, atributos.vidaMax * sede));
  }

  /** A magia deu o último golpe em alguém. */
  aoAbater(e, fonte) {
    const h = this.ativas[fonte];
    if (!h) return;
    const { cena } = this;
    const nivel = nivelDaHeranca(cena, fonte);
    if (h.com.estouro && !this.agindo) this.esperar({ tipo: 'estouro', x: e.x, y: e.y, dano: e.vidaMax * h.com.estouro * (RUPTURAS.estouro.contido[fonte] ?? 1), fonte });
    if (h.banquete && ++h.abates >= h.banquete) { h.abates = 0; cena.curarPontos(1); }
    if (h.jorro && ++h.queda >= h.jorro.abates) {
      h.queda = 0;
      this.esperar({ tipo: 'jorro', x: e.x, y: e.y, dano: h.jorro.dano[nivel] * cena.atuais.dano, fonte, d: h.jorro });
    }
    if (h.soldados) this.tropaDe(h, fonte, nivel).aoAbater(e);
  }

  /** Os soldados da fusão são os do Séquito, com outros números e sem a adaga. */
  tropaDe(h, fonte, nivel) {
    h.tropa ??= new Sequito(this.cena, { ...PODERES.sombra, provoca: h.soldados.provoca }, fonte);
    const { abates, quantos, duracao, dano } = h.soldados;
    h.tropa.nivel = (h.niveis ??= dano.map((d) => ({ dano: [0, d], recarga: 1, abates, soldados: quantos, duracao })))[nivel];
    return h.tropa;
  }

  esperar(x) { if (this.fila.length < FILA) this.fila.push(x); }

  avancar(dt) {
    for (const id in this.ativas) {
      const h = this.ativas[id];
      for (const k in h.espera) if (h.espera[k] > 0) h.espera[k] -= dt;
      if (h.dobro > 0) h.dobro -= dt;
      if (h.tropa) { h.tropa.espera = 1; this.agindo = this.soldado = true; h.tropa.avancar(dt, h.tropa.nivel, this.cena.atuais); this.agindo = this.soldado = false; }
    }
    if (this.fila.length) for (const x of this.fila.splice(0, POR_QUADRO)) this[x.tipo](x);
  }

  /** Fere em nome da magia, sem acordar a herança nem a Ruptura outra vez. */
  ferir(...golpe) { this.calada(() => this.cena.danificar(...golpe)); }

  calada(fn) {
    const { cena } = this;
    const antes = [cena.ardendo, this.agindo];
    cena.ardendo = true;
    this.agindo = true;
    fn();
    [cena.ardendo, this.agindo] = antes;
  }

  salto({ x, y, de, dano, fonte, d }) {
    const alvo = this.cena.horda.maisProximos(x, y, d.alcance, 2).find((e) => e !== de && !e.intocavel);
    if (!alvo) return;
    this.cena.efeitos.raio(x, y - 4, alvo.x, alvo.y - 4, 0x9fdcff, 0.14);
    this.ferir(alvo, dano, fonte, x, y, 0, true);
  }

  puxao({ x, y, de, d }) {
    const { horda, efeitos, atuais, especial } = this.cena;
    if (especial.mundoParado) return;
    efeitos.anim('redemoinho', 6, x, y, { escala: 0.55, duracao: 0.3, camada: 9.5, eco: false });
    horda.noCirculo(x, y, d.raio * atuais.area, (e) => {
      if (e === de || e.tipo.chefe || e.foraDoTempo) return;
      const l = Math.hypot(x - e.x, y - e.y);
      if (l < 8) return;
      const f = (d.forca * (1 - e.firmeza)) / l;
      e.kx = (x - e.x) * f;
      e.ky = (y - e.y) * f;
    });
  }

  rocha({ x, y, dano, fonte, d }) {
    const { horda, efeitos, atuais } = this.cena;
    const raio = d.raio * atuais.area;
    efeitos.anim('espinhos', 6, x, y, { escala: raio / 54, duracao: 0.4, camada: 12.4, eco: false });
    efeitos.fagulhas('terra', 10, x, y, 110);
    efeitos.marcar('terra', x, y, raio * 0.6);
    horda.noCirculo(x, y, raio, (e) => { horda.tontear(e, d.tonto); this.ferir(e, dano, fonte, x, y, 60); });
  }

  jorro({ x, y, dano, fonte, d }) {
    const { horda, efeitos, atuais } = this.cena;
    const raio = d.raio * atuais.area;
    efeitos.anim('jato', 7, x, y - 24, { escala: 0.6, duracao: 0.4, camada: 12, eco: false });
    efeitos.marcar('agua', x, y, raio * 0.6);
    horda.noCirculo(x, y, raio, (e) => { horda.molhar(e, d.tempo, d.forca); this.ferir(e, dano, fonte, x, y, 40); });
  }

  /** Quem caiu leva os vizinhos junto. Primeiro junta, depois fere: uma queda no meio da procura mudaria a lista. */
  estouro({ x, y, dano, fonte }) {
    const { horda, efeitos } = this.cena;
    const { raio, vizinhos, empurrao } = RUPTURAS.estouro;
    const perto = this.vizinhos;
    perto.length = 0;
    efeitos.explosao(x, y, raio * 0.8, false);
    tocar('magmaCospe', { x, y });
    horda.noCirculo(x, y, raio, (e) => { if (perto.length < vizinhos && !e.intocavel) perto.push(e); });
    for (const e of perto) this.ferir(e, dano, fonte, x, y, empurrao, true);
  }

  desenhar(tempo) { for (const id in this.ativas) this.ativas[id].tropa?.desenhar(tempo); }
}
