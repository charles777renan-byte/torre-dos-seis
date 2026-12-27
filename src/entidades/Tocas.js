import { INIMIGOS } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';

const DEBAIXO = 12; // tocas prontas: as oito de sempre e uma folga para o segundo mergulho dos elites
const COVAS = 16; // buracos que ficam no chão um instante
const COVA_DURA = 1.4;
const GRAOS = 0.11; // segundos entre dois punhados de terra do montinho
const DESLIZA = 0.6; // parte do aviso em que o montinho ainda corre até o meio da marca
const LONGE = 200; // você fugiu: ele sai onde está, sem marca, porque não há quem ferir
const ESPERA_SECO = 60; // até onde a marca se afasta para cair em chão seco
const QUALQUER_SECO = 420;
const ALTURA_DO_QUADRO = 12; // o mesmo lugar em que a Horda desenha: 3 px e mais "sobe"

const nomes = (nome, n) => [Array.from({ length: n }, (_, i) => `kobold_${nome}_${i}`), Array.from({ length: n }, (_, i) => `kobold_${nome}_${i}_e`)];
const CAVA = nomes('cava', 4);
const SALTA = nomes('salta', 4);
const TONTO = nomes('tonto', 3);
const MONTINHO = nomes('montinho', 6);
const COVA = nomes('cova', 4)[0]; // o buraco é igual para todos

/**
 * Os Kobolds que cavam. Debaixo da terra, o corpo sai da horda: nada o fere, mira nem encosta, como o peixe debaixo do gelo.
 * A vaga dele fica guardada, então ele sempre tem para onde voltar, com a vida e o tamanho que tinha.
 * Modos: 1 afunda, 2 está no ar, 3 pousou ou saiu tonto.
 */
export class Tocas {
  constructor(horda) {
    const { cena } = horda;
    this.horda = horda;
    this.comum = true; // é a massa do andar: pode dar a vaga para uma cena, como qualquer comum
    this.lista = [];
    this.livres = Array.from({ length: DEBAIXO }, () => ({
      sprite: cena.add.image(0, 0, 'arte', 'kobold_montinho_0').setVisible(false),
      e: null, x: 0, y: 0, dx: 1, t: 0, quadros: 0, graos: 0, marcada: false, desde: 0, perigo: null, px: 0, py: 0, ox: 0, oy: 0, parado: false, leva: 0, atraso: 0, expulso: false,
    }));
    this.covas = Array.from({ length: COVAS }, () => ({ sprite: cena.add.image(0, 0, 'arte', 'kobold_cova_0').setDepth(1.1).setVisible(false), t: -1 }));
    this.proximaCova = 0;
    this.afundando = 0;
    this.semCavar = 0; // até o próximo poder sumir
    this.semMarca = 0; // até a próxima marca
    this.ponto = { x: 0, y: 0 };
    this.disparar = this.disparar.bind(this);
  }

  /** Quantos estão debaixo da terra ou a caminho. */
  get quantos() { return this.lista.length + this.afundando; }

  avancar(dt) {
    if (this.semCavar > 0) this.semCavar -= dt;
    if (this.semMarca > 0) this.semMarca -= dt;
    let n = 0;
    for (const e of this.horda.vivos) if (e.vivo && e.modo === 1 && e.modulo === this) n++;
    this.afundando = n;
    for (let i = this.lista.length - 1; i >= 0; i--) this.cuidar(this.lista[i], dt);
    for (const c of this.covas) if (c.t >= 0) c.t += dt;
  }

  // Na horda

  /** Um quadro de um deles. Devolve quanto do passo comum ele dá, ou -1 se este módulo já cuidou dele. */
  mover(e, dt, dist) {
    e.espera -= dt;
    if (!e.modo) {
      if (e.espera > 0 || !this.podeCavar(e, dist)) return 1;
      this.cavar(e);
    } else if (e.modo === 1) {
      if (e.espera <= 0) this.enterrar(e);
    } else if (e.modo === 2) {
      const { sobe, alto } = e.tipo.toca;
      e.altura = alto * Math.sin(Math.PI * Math.max(0, Math.min(1, e.espera / sobe)));
      if (e.espera <= 0) this.pousar(e);
    } else if (e.espera <= 0) this.levantar(e);
    return -1;
  }

  podeCavar(e, dist) {
    const { toca } = e.tipo;
    const { cena } = this.horda;
    if (this.semCavar > 0 || this.quantos >= this.agora(toca)[1] || dist < toca.perto || dist > toca.longe) return false;
    // O caçador do pacto precisa ficar à vista, quem marcha segue na fila e quem está com o tempo parado não se mexe.
    if (e.tonto > 0 || e.daCena || e.cacador || e.atravessa || e.foraDoTempo || e.acumulado > 0 || e.alvo?.vivo) return false;
    if (cena.mundo.chefes?.length) return false; // com o guardião em cena, o chão é dele
    return this.terraSeca(e);
  }

  /** Com a lava subindo ou cheia, ninguém entra na terra. */
  terraSeca(e) {
    const { mare } = this.horda.cena;
    return !mare?.ativa || ((mare.fase === 'baixa' || mare.fase === 'desce') && !mare.emLava(e.x, e.y));
  }

  cavar(e) {
    const { toca } = e.tipo;
    this.semCavar = this.agora(toca)[3];
    this.afundando++;
    e.modo = 1;
    e.espera = toca.afunda;
    e.manso = toca.afunda;
    e.mergulhos = e.elite ? 1 : 0;
    e.sprite.flipX = this.horda.cena.jogador.x < e.x;
    tocar('koboldCava', e);
  }

  /** Some da horda. O corpo continua guardado aqui, e a Horda só o tira da lista dos que estão em cima da terra. */
  enterrar(e) {
    const { cena } = this.horda;
    const o = this.livres.pop();
    if (!o) { this.levantar(e); return null; }
    if (e.estreia) cena.momentos?.soltarEstreia?.();
    Object.assign(e, { vivo: false, debaixo: true, modo: 0, altura: 0, kx: 0, ky: 0, alvo: null, queima: 0, molhado: 0, manso: 0.3 });
    e.sprite.setVisible(false);
    Object.assign(o, { e, x: e.x, y: e.y, dx: 1, t: 0, quadros: 0, graos: 0, marcada: false, desde: 0, perigo: null, parado: false, leva: 0, atraso: 0, expulso: false });
    this.lista.push(o);
    this.abrirCova(e.x, e.y);
    cena.efeitos.fagulhas?.('terra', 5, e.x, e.y + 6, 60);
    return o;
  }

  /** Saiu: por um instante ele só respira, e encostar nele não fere. O elite mergulha outra vez. */
  pousar(e) {
    const { toca } = e.tipo;
    e.altura = 0;
    e.modo = 3;
    e.espera = e.mergulhos > 0 ? toca.volta : toca.cansa;
    e.manso = e.espera;
    this.horda.cena.efeitos.fagulhas?.('terra', 3, e.x, e.y + 6, 50);
  }

  levantar(e) {
    if (e.mergulhos > 0 && e.modo === 3 && !(e.tonto > 0) && this.livres.length && !this.horda.cena.mundo.chefes?.length && this.terraSeca(e)) {
      e.mergulhos--;
      tocar('koboldCava', e);
      this.enterrar(e);
      return;
    }
    e.mergulhos = 0;
    e.modo = 0;
    e.altura = 0;
    e.espera = e.tipo.toca.descanso * (0.8 + Math.random() * 0.5);
  }

  /** Foi preso ou erguido no meio do gesto. */
  largar(e) {
    if (!e.modo) return;
    e.mergulhos = 0;
    this.levantar(e);
  }

  /** O quadro em que ele aparece; null deixa o passo e a picareta com a Horda. */
  quadro(e) {
    if (!e.modo) return null;
    const { toca } = e.tipo;
    const v = e.elite ? 1 : 0;
    if (e.modo === 1) return CAVA[v][Math.min(3, Math.floor((1 - e.espera / toca.afunda) * 4))];
    if (e.modo === 2) return SALTA[v][Math.min(2, Math.floor((1 - e.espera / toca.sobe) * 3))];
    return e.tonto > 0 || e.espera < toca.cansa - 0.15 ? TONTO[v][Math.floor(e.espera * 6) % 3] : SALTA[v][3];
  }

  // Debaixo da terra

  cuidar(o, dt) {
    const { cena } = this.horda;
    const { toca } = o.e.tipo;
    o.t += dt;
    o.quadros++;
    if (o.expulso) { if (o.quadros > 1) this.sairTonto(o); return; }
    if ((o.graos -= dt) <= 0) { o.graos = GRAOS; cena.efeitos.fagulhas?.('terra', 1, o.x - o.dx * 9, o.y + 6, 35); }
    if (o.marcada) {
      const f = Math.min(1, (o.t - o.desde) / (toca.aviso * DESLIZA));
      o.x = o.ox + (o.px - o.ox) * f;
      o.y = o.oy + (o.py - o.oy) * f;
      if (o.t > o.desde + toca.aviso + 0.25) this.surgir(o); // a marca foi apagada por outro: ele sai mesmo assim
      return;
    }
    if (o.parado) this.irAoPosto(o, dt); else this.perseguir(o, dt);
  }

  /** Corre até perto de você. Se você fugiu ou o tempo acabou, sai de onde está. */
  perseguir(o, dt) {
    const { cena } = this.horda;
    const { jogador } = cena;
    const { toca } = o.e.tipo;
    const dx = jogador.x - o.x;
    const dy = jogador.y - o.y;
    const d = Math.hypot(dx, dy) || 1;
    o.dx = dx < 0 ? -1 : 1;
    if (d > toca.para) {
      const passo = Math.min(d - toca.para, toca.corre * dt);
      o.x += (dx / d) * passo;
      o.y += (dy / d) * passo;
    }
    const cansou = o.t >= toca.prazo;
    if (d > toca.para + 1 && !cansou) return;
    if (cansou && d > LONGE) { this.surgir(o); return; }
    if (!this.podeMarcar(toca) && o.t < toca.prazo * 1.5) return;
    if (d > toca.para + 40) { this.marcar(o, o.x, o.y); return; }
    const alvo = jogador.onde?.(toca.adianta) ?? jogador;
    this.marcar(o, alvo.x, alvo.y);
  }

  /** Numa cena, cada um tem o seu lugar na linha, e todos chegam juntos. */
  irAoPosto(o, dt) {
    const falta = o.leva - o.t;
    if (falta > 0) {
      const f = Math.min(1, dt / (falta + dt));
      o.x += (o.px - o.x) * f;
      o.y += (o.py - o.y) * f;
    } else if (falta <= -o.atraso) this.marcar(o, o.px, o.py, true);
  }

  podeMarcar(toca) {
    if (this.semMarca > 0) return false;
    let n = 0;
    for (const o of this.lista) if (o.marcada && !o.parado) n++;
    return n < this.agora(toca)[2];
  }

  marcar(o, x, y, fixa = false) {
    const { cena } = this.horda;
    const { e } = o;
    const { toca, dano } = e.tipo;
    const p = this.ponto;
    p.x = x;
    p.y = y;
    if (!fixa) this.separar(p, toca.separa);
    this.secar(p);
    Object.assign(o, { marcada: true, desde: o.t, ox: o.x, oy: o.y, px: p.x, py: p.y, dx: p.x < o.x ? -1 : 1 });
    o.perigo = cena.perigos.criar({ forma: 'circulo', x: p.x, y: p.y, raio: toca.raio, aviso: toca.aviso, dano: (e.dano * toca.dano) / dano, causa: e.tipo, dono: o, aoDisparar: this.disparar });
    if (!fixa) this.semMarca = toca.entreMarcas;
  }

  /** Duas marcas no mesmo lugar pareceriam uma só. A segunda nunca vai para a frente de quem está correndo: ali não daria tempo de sair. */
  separar(p, longe) {
    for (const o of this.lista) {
      if (!o.marcada) continue;
      const dx = p.x - o.px;
      const dy = p.y - o.py;
      const d = Math.hypot(dx, dy);
      if (d >= longe) continue;
      const { vx = 0, vy = 0 } = this.horda.cena.jogador;
      let a = d > 1 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
      if (Math.cos(a) * vx + Math.sin(a) * vy > 0) a += Math.PI;
      p.x = o.px + Math.cos(a) * longe;
      p.y = o.py + Math.sin(a) * longe;
      return;
    }
  }

  /** Ninguém sai dentro da lava, nem de onde ela já está chegando. */
  secar(p) {
    const { mare } = this.horda.cena;
    if (!mare?.ativa || !this.molhado(mare, p.x, p.y)) return;
    const q = mare.secoPerto(p.x, p.y, ESPERA_SECO) ?? mare.secoPerto(p.x, p.y, QUALQUER_SECO);
    if (q) { p.x = q.x; p.y = q.y; }
  }

  molhado(mare, x, y) { return mare.emLava(x, y) || (mare.fase !== 'baixa' && mare.fase !== 'desce' && mare.vaiAlagar(x, y)); }

  disparar(p) { if (p.dono.perigo === p) this.surgir(p.dono, true); }

  /** Volta para a horda, no lugar da marca. Sem marca, nunca em cima de você. */
  surgir(o, saltou = false) {
    const { toca } = o.e.tipo;
    const p = this.ponto;
    p.x = saltou ? o.px : o.x;
    p.y = saltou ? o.py : o.y;
    if (!saltou) { this.afastar(p, toca.folga); this.secar(p); }
    const e = this.devolver(o, p.x, p.y);
    e.modo = 2;
    e.espera = toca.sobe;
    e.manso = toca.sobe + 0.1; // quem fere é a marca, uma vez só
    this.horda.cena.efeitos.fagulhas?.('terra', 7, p.x, p.y + 4, 95);
    tocar('koboldSalta', e);
  }

  /** A lava encheu: quem está debaixo da terra é cuspido, tonto. */
  expulsar() {
    for (const o of this.lista) o.expulso = true;
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && e.modo === 1) this.largar(e);
  }

  sairTonto(o) {
    const { cena } = this.horda;
    const { toca } = o.e.tipo;
    const p = this.ponto;
    p.x = o.x;
    p.y = o.y;
    this.afastar(p, toca.folga + 6);
    this.secar(p);
    this.afastar(p, toca.folga); // o chão seco mais perto pode ser o seu
    const e = this.devolver(o, p.x, p.y);
    e.mergulhos = 0;
    e.modo = 3;
    e.espera = toca.tonto;
    e.manso = toca.tonto;
    e.tonto = Math.max(e.tonto, toca.tonto);
    e.kx = 0;
    e.ky = 0;
    cena.efeitos.fagulhas?.('terra', 7, p.x, p.y + 4, 95);
    tocar('koboldSalta', e);
  }

  afastar(p, longe) {
    const { jogador } = this.horda.cena;
    const dx = p.x - jogador.x;
    const dy = p.y - jogador.y;
    const d = Math.hypot(dx, dy);
    if (d >= longe) return;
    const a = d > 0.5 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2;
    p.x = jogador.x + Math.cos(a) * longe;
    p.y = jogador.y + Math.sin(a) * longe;
  }

  /** O corpo volta para cima da terra como estava, sem o que o prendia. */
  devolver(o, x, y) {
    const { e } = o;
    Object.assign(e, { vivo: true, debaixo: false, x, y, kx: 0, ky: 0, preso: 0, gelo: false, estilhaco: 0, suspenso: false, altura: 0, brilho: 0, amassa: 0, quadro: '' });
    e.sprite.setVisible(true).setPosition(Math.round(x), Math.round(y - ALTURA_DO_QUADRO));
    if (!this.horda.vivos.includes(e)) this.horda.vivos.push(e);
    this.abrirCova(x, y);
    this.soltar(o);
    return e;
  }

  soltar(o) {
    if (o.perigo && !o.perigo.disparou) this.horda.cena.perigos.apagarDe(o);
    o.perigo = null;
    o.e = null;
    o.sprite.setVisible(false);
    const i = this.lista.indexOf(o);
    if (i >= 0) this.lista.splice(i, 1);
    this.livres.push(o);
  }

  abrirCova(x, y) {
    const c = this.covas[this.proximaCova];
    this.proximaCova = (this.proximaCova + 1) % COVAS;
    c.t = 0;
    c.sprite.setPosition(Math.round(x), Math.round(y - ALTURA_DO_QUADRO));
  }

  // Para as cenas do andar

  /** Um montinho que nasce em (x, y), leva "leva" segundos até (px, py) e salta ali. Devolve false se não couber. */
  correrAte(x, y, px, py, leva, atraso) {
    const { cena } = this.horda;
    if (!this.livres.length) return false;
    const e = cena.surgir('kobold', 1, { x, y });
    if (!e) return false;
    const o = this.enterrar(e);
    if (!o) return false;
    Object.assign(o, { parado: true, px, py, leva, atraso, dx: px < x ? -1 : 1 });
    return true;
  }

  /** O degrau de agora: no começo do andar, um salto por vez. */
  agora({ cresce }) {
    const t = this.horda.cena.estado?.noAndar ?? Infinity;
    let i = cresce.length - 1;
    while (i > 0 && t < cresce[i][0]) i--;
    return cresce[i];
  }

  get cabemNaCena() { return Math.min(this.livres.length, INIMIGOS.kobold.toca.juntos - this.quantos); }

  /** Andar vencido: quem estava debaixo da terra devolve o corpo, sem sair. */
  limpar() {
    while (this.lista.length) {
      const o = this.lista[this.lista.length - 1];
      const { e } = o;
      this.soltar(o);
      e.debaixo = false;
      if (!this.horda.vivos.includes(e)) this.horda.guardar(e); // senão, é a Horda que o recolhe
    }
    this.afundando = 0;
    for (const c of this.covas) { c.t = -1; c.sprite.setVisible(false); }
  }

  desenhar() {
    const base = this.horda.cena.jogador.y;
    for (const o of this.lista) {
      const treme = o.marcada && Math.floor(o.t * 24) % 2 ? 1 : 0;
      o.sprite.setFrame(MONTINHO[o.e.elite ? 1 : 0][Math.floor(o.t * 12) % 6]).setFlipX(o.dx < 0).setScale(o.e.escala)
        .setPosition(Math.round(o.x) + treme, Math.round(o.y - ALTURA_DO_QUADRO)).setDepth(9.9 + Math.round(o.y - base) / 4000).setVisible(true);
    }
    for (const c of this.covas) {
      if (c.t < 0) continue;
      const f = c.t / COVA_DURA;
      if (f >= 1) { c.t = -1; c.sprite.setVisible(false); continue; }
      c.sprite.setFrame(COVA[Math.min(3, Math.floor(f * 4))]).setVisible(true);
    }
  }
}
