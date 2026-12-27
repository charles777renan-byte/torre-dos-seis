import { tocar } from '../sistemas/som.js';

const NO_AR = 8; // blocos no ar ao mesmo tempo
const ALTO = 74; // pixels que o bloco sobe no meio do voo
const DA_MAO = 34; // de onde ele sai, acima dos pés
const LANCA = 0.28; // segundos com o braço para a frente
const VAZIO = 0.5; // e depois, de mãos vazias
const LASCA_DURA = 0.3;
const FOLGA = 40; // além da distância dele, ainda lança
const DA_MURALHA = 340; // quem está atrás da parede alcança mais longe
const RECUA = 0.6; // parte do passo com que se afasta de você
const PERTO = 230; // só perto de você a queda treme a tela
const VOLTA = Math.PI * 2;

/**
 * Os Arremessadores: param longe, erguem um bloco e ele cai na marca, em quem estiver embaixo.
 * Modos: 1 ergue, 2 lançou. A marca só existe depois do lançamento, e daí em diante é do bloco: ele cai mesmo que quem o lançou já não esteja lá.
 */
export class Arremessos {
  constructor(horda) {
    const { cena } = horda;
    this.horda = horda;
    this.blocos = Array.from({ length: NO_AR }, () => ({
      voando: false, perigo: null, x: 0, y: 0, px: 0, py: 0, parte: 0, muralha: false, caiu: -1, giro: 1,
      sprite: cena.add.image(0, 0, 'arte', 'rocha_0').setDepth(18.5).setVisible(false),
      sombra: cena.add.image(0, 0, 'arte', 'sombra').setDepth(9.4).setVisible(false),
    }));
    this.preparando = 0;
    this.naMuralha = false; // há quem defenda a parede: só eles lançam, para o chão não passar de quatro marcas
    this.alvos = [];
    this.guardarAlvo = (e) => { if (!e.tipo.chefe) this.alvos.push(e); };
    this.cair = this.cair.bind(this);
  }

  /** Marcas de Arremessadores soltos no chão. Os da muralha não contam. */
  get noAr() {
    let n = 0;
    for (const b of this.blocos) if (b.voando && !b.muralha) n++;
    return n;
  }

  avancar(dt) {
    let n = 0;
    this.naMuralha = false;
    for (const e of this.horda.vivos) {
      if (!e.vivo || e.modulo !== this) continue;
      if (e.daCena) this.naMuralha = true;
      else if (e.modo === 1) n += this.peso(e);
    }
    this.preparando = n;
    const { lista } = this.horda.cena.perigos;
    for (const b of this.blocos) {
      if (b.caiu >= 0) b.caiu += dt;
      if (b.voando && !lista.includes(b.perigo)) b.voando = false; // o andar apagou a marca: o bloco vai junto
    }
  }

  /** Um quadro de um deles. Devolve quanto do passo comum ele dá, ou -1 se este módulo já o moveu. */
  mover(e, dt, dist) {
    const a = e.tipo.arremesso;
    const { mundo } = this.horda.cena;
    e.espera -= dt;
    if (e.altura > 0) { e.manso = Math.max(e.manso, 0.2); this.pousar(e, dt); return -1; } // no alto ele não encosta em ninguém
    if (mundo.chefes?.length) { this.largar(e); return 1; } // com o guardião em cena, quem sobrou só anda e encosta
    const perto = dist < a.cala;
    if (perto || e.tonto > 0) this.largar(e);
    if (e.modo === 1) { if (e.espera <= 0) this.arremessar(e); return 0; }
    if (e.modo === 2 && e.espera <= a.descanso - LANCA - VAZIO) e.modo = 0;
    if (perto) { this.recuar(e, dt, dist); return 0; }
    const longe = e.daCena ? DA_MURALHA : a.distancia + FOLGA;
    if (e.modo === 0 && e.espera <= 0 && dist <= longe && !(e.tonto > 0) && this.podeErguer(e)) this.erguer(e);
    return e.modo || e.daCena || dist <= a.distancia ? 0 : 1;
  }

  /** O elite lança três de uma vez, então espera o chão ficar limpo e ninguém lança junto. */
  peso(e) { return e.elite ? e.tipo.arremesso.juntos : 1; }

  podeErguer(e) { return e.daCena || (!this.naMuralha && this.noAr + this.preparando + this.peso(e) <= e.tipo.arremesso.juntos); }

  erguer(e) {
    if (!e.daCena) this.preparando += this.peso(e);
    e.modo = 1;
    e.espera = e.tipo.arremesso.ergue;
    tocar('rochaErgue', e);
  }

  recuar(e, dt, dist) {
    const { jogador } = this.horda.cena;
    const passo = (e.velocidade * RECUA * dt) / dist;
    e.x += (e.x - jogador.x) * passo;
    e.y += (e.y - jogador.y) * passo;
  }

  /** Quem defende a muralha salta de cima dela. */
  pousar(e, dt) {
    e.altura = Math.max(0, e.altura - 340 * dt);
    if (e.altura > 0) return;
    this.horda.cena.efeitos.fagulhas?.('tempo', 5, e.x, e.y + 8, 60);
  }

  /** Mira onde você estará. A marca nasce agora, com o tempo inteiro de aviso. */
  arremessar(e) {
    const a = e.tipo.arremesso;
    const alvo = this.horda.cena.jogador.onde?.(a.adianta) ?? this.horda.cena.jogador;
    const { x, y } = alvo;
    e.modo = 2;
    e.espera = e.daCena ? a.naMuralha : a.descanso;
    if (!e.elite) { this.lancar(e, x, y); return; }
    const giro = Math.random() * VOLTA;
    for (let i = 0; i < 3; i++) this.lancar(e, x + Math.cos(giro + (i * VOLTA) / 3) * a.triangulo, y + Math.sin(giro + (i * VOLTA) / 3) * a.triangulo);
  }

  /** Um bloco sai de "dono" e cai em (x, y), com a marca, o voo e a queda. Devolve false se já há blocos demais no ar. */
  lancar(dono, x, y) {
    const { cena } = this.horda;
    let b = null;
    for (const o of this.blocos) if (!o.voando && (!b || o.caiu < b.caiu)) b = o; // de preferência, um que não esteja se partindo
    if (!b) return false;
    const { raio, aviso, parte } = dono.tipo.arremesso;
    b.voando = true;
    b.caiu = -1;
    b.x = dono.x;
    b.y = dono.y;
    b.px = x;
    b.py = y;
    b.parte = parte;
    b.muralha = Boolean(dono.daCena);
    b.giro = x < dono.x ? -1 : 1;
    b.perigo = cena.perigos.criar({ forma: 'circulo', x, y, raio, aviso, dano: dono.dano, causa: dono.tipo, dono: b, aoDisparar: this.cair });
    return true;
  }

  /** Caiu: parte escudos, fere os comuns e vira lascas. Primeiro anota, depois fere: ferir pode chamar outra busca. */
  cair(p) {
    const { cena } = this.horda;
    const b = p.dono;
    const { alvos } = this;
    b.voando = false;
    b.caiu = 0;
    alvos.length = 0;
    this.horda.noCirculo(p.x, p.y, p.raio, this.guardarAlvo);
    for (const e of alvos) {
      this.horda.quebrarBroquel(e);
      if (!e.elite) cena.danificar(e, e.vidaMax * b.parte, 'gigantes', p.x, p.y, 70, true);
    }
    cena.efeitos.fagulhas?.('terra', 8, p.x, p.y, 110);
    cena.efeitos.marcar?.('terra', p.x, p.y, p.raio * 0.8);
    if (Math.hypot(p.x - cena.jogador.x, p.y - cena.jogador.y) < PERTO) cena.efeitos.tremer(1.6, 110);
    tocar('rochaCai', p);
  }

  /** O quadro em que ele aparece: a0 e a1 erguem, a2 lança, a3 fica de braços vazios. */
  quadro(e) {
    const { quadros, ataque } = e.visual;
    const { ergue, descanso, naMuralha } = e.tipo.arremesso;
    if (e.modo === 1) return ataque[e.espera > ergue / 2 ? 0 : 1];
    if (e.modo === 2) return ataque[(e.daCena ? naMuralha : descanso) - e.espera < LANCA ? 2 : 3];
    return quadros[Math.floor(e.fase) % quadros.length];
  }

  /** Foi preso, erguido ou encurralado antes de lançar: o bloco fica no chão. */
  largar(e) {
    e.altura = 0;
    if (e.modo !== 1) return;
    e.modo = 0;
    e.espera = e.tipo.arremesso.descanso / 2;
  }

  limpar() {
    for (const b of this.blocos) {
      if (b.voando) this.horda.cena.perigos.apagarDe(b);
      b.voando = false;
      b.caiu = -1;
      b.sprite.setVisible(false);
      b.sombra.setVisible(false);
    }
  }

  desenhar() {
    for (const b of this.blocos) {
      if (b.voando) this.desenharVoo(b);
      else if (b.caiu >= 0) this.desenharLascas(b);
      else if (b.sprite.visible) { b.sprite.setVisible(false); b.sombra.setVisible(false); }
    }
  }

  /** O relógio do voo é o da marca: os dois chegam ao chão no mesmo quadro, também com o tempo mais lento. */
  desenharVoo(b) {
    const f = Math.max(0, Math.min(1, b.perigo.t / b.perigo.aviso));
    const x = b.x + (b.px - b.x) * f;
    const chao = b.y + (b.py - b.y) * f;
    const altura = DA_MAO * (1 - f) + Math.sin(f * Math.PI) * ALTO;
    b.sprite.setFrame(Math.floor(f * 8) & 1 ? 'rocha_1' : 'rocha_0').setPosition(Math.round(x), Math.round(chao - altura))
      .setRotation(b.giro * Math.floor(f * 8) * (Math.PI / 2)).setScale(1 + 0.25 * Math.sin(f * Math.PI)).setAlpha(1).setVisible(true);
    b.sombra.setPosition(Math.round(x), Math.round(chao + 4)).setScale(0.6 + f * 0.9).setAlpha(0.2 + f * 0.3).setVisible(true);
  }

  desenharLascas(b) {
    const f = b.caiu / LASCA_DURA;
    if (f >= 1) { b.caiu = -1; b.sprite.setVisible(false); b.sombra.setVisible(false); return; }
    b.sombra.setVisible(false);
    b.sprite.setFrame(LASCAS[Math.min(2, Math.floor(f * 3))]).setPosition(Math.round(b.px), Math.round(b.py - 6)).setRotation(0).setScale(1.2).setAlpha(f > 0.7 ? 0.7 : 1).setVisible(true);
  }
}

const LASCAS = ['rocha_m0', 'rocha_m1', 'rocha_m2'];
