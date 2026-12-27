import { CADEIA } from '../dados/inimigosDoVulcao.js';
import { manaDoNivel } from '../sistemas/niveis.js';
import { TELA } from '../sistemas/tela.js';
import { opcoes } from '../sistemas/opcoes.js';
import { tocar } from '../sistemas/som.js';

const INCHA = 1; const ACESA = 2; // os modos
const LUGARES = 340; // a horda inteira pode cair de uma vez
const PERTO = 230; // só perto de você a cadeia treme a tela
const CRESCE = [[60, 1.3], [30, 1.2], [12, 1.1]]; // [a partir de quantos elos, o tamanho do desenho]: só o desenho, o alcance é sempre o mesmo
const TAU = Math.PI * 2;
const OURO = 0xffd35c; const AMARELO = 0xffe14a; const BRANCO = 0xfff6dc;

/**
 * As Centelhas. Toda uma que cai estoura, fere a horda e acende as vizinhas: uma basta para a fila inteira. Esses estouros nunca ferem você.
 * Perto de você ela para e incha: só essa, com a marca rosa, dói. Derrubá-la antes desfaz a marca, e o estouro vira seu.
 * Modos: 1 incha, 2 está acesa e já não tem volta.
 */
export class Centelhas {
  constructor(horda) {
    const { cena } = horda;
    this.horda = horda;
    this.comum = true; // as que só andam, longe da tela, podem dar lugar a uma cena do andar
    this.fila = []; // estouros marcados, por ordem de chegada
    this.livres = Array.from({ length: LUGARES }, () => ({ e: null, serie: 0, x: 0, y: 0, t: 0, elo: 0, elite: false, raio: 0, sozinha: false, tipo: null }));
    this.caindo = null; // a que este módulo está derrubando agora
    this.semInchar = 0;
    this.inchando = 0;
    this.relogio = 0;
    this.alvos = [];
    this.guardarAlvo = (e) => { if (!e.tipo.chefe) this.alvos.push(e); };
    this.disparar = this.disparar.bind(this);
    this.cadeia = { n: 0, x: 0, y: 0, falta: 0 };
    this.total = { n: 0, x: 0, y: 0, t: -1 }; // o resultado da última, subindo na tela
    this.recorde = 0;
    this.placar = cena.add.bitmapText?.(0, 0, 'fonteContorno2', '').setDepth(31).setOrigin(0.5).setVisible(false) ?? null;
    this.escrito = '';
  }

  // --- A fila de estouros

  marcar(e, x, y, t, elo, tipo, raio) {
    const r = this.livres.pop();
    if (!r) return null;
    Object.assign(r, { e, serie: e?.serie ?? 0, x, y, t, elo, elite: false, raio, sozinha: false, tipo });
    this.fila.push(r);
    return r;
  }

  /** Alguém a derrubou: o estouro vem logo depois, onde ela caiu. Jogo.abater chama. */
  cair(e) {
    if (this.caindo === e) return;
    const d = e.tipo.estoura;
    const r = this.marcar(null, e.x, e.y, d.pavio, 0, e.tipo, e.elite ? d.elite.raio : d.raio);
    if (r) r.elite = e.elite;
  }

  /** Uma vizinha estourou. Daqui em diante nada a apaga, e ela não fere mais você. */
  acender(e, elo = 0) {
    if (!e.vivo || e.modulo !== this || e.elite || e.modo === ACESA || (e.intocavel && e.daCena)) return false; // o rastilho só acende perto de você, para a cadeia ser vista
    const d = e.tipo.estoura;
    if (!this.marcar(e, e.x, e.y, d.pavio, elo, e.tipo, d.raio)) return false;
    if (e.modo === INCHA) this.horda.cena.perigos.apagarDe(e);
    Object.assign(e, { modo: ACESA, espera: d.pavio, manso: 9, intocavel: true, preso: 0, gelo: false, estilhaco: 0, marcha: 0, atravessa: false, brilho: opcoes.claroes ? 0.06 : 0 });
    return true;
  }

  avancar(dt) {
    this.relogio += dt;
    if (this.semInchar > 0) this.semInchar -= dt;
    let n = 0;
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && e.modo === INCHA) n++;
    this.inchando = n;
    this.contar(dt);
    const { fila } = this;
    if (!fila.length) return;
    // Poucos por quadro: a cadeia grande corre em onda, e nenhum quadro paga por ela inteira.
    let fica = 0;
    let feitos = 0;
    const havia = fila.length;
    for (let i = 0; i < havia; i++) {
      const r = fila[i];
      r.t -= dt;
      if (r.e && (!r.e.vivo || r.e.serie !== r.serie)) { this.livres.push(r); continue; }
      if (r.t > 0 || feitos >= r.tipo.estoura.porQuadro) { fila[fica++] = r; continue; }
      feitos++;
      this.estourar(r);
      this.livres.push(r);
    }
    // Os que estes acenderam entraram no fim da lista.
    for (let i = havia; i < fila.length; i++) fila[fica++] = fila[i];
    fila.length = fica;
  }

  estourar(r) {
    const { horda, alvos } = this;
    const { cena } = horda;
    const { e, tipo, elo, raio } = r;
    const d = tipo.estoura;
    if (e) { r.x = e.x; r.y = e.y; r.elite = e.elite; }
    const { x, y } = r;
    if (e) {
      e.intocavel = false;
      if (r.sozinha) { e.vivo = false; e.sprite.setVisible(false); } else { this.caindo = e; cena.abater(e, 'centelha'); this.caindo = null; }
    }
    // Primeiro anota, depois fere: ferir pode chamar outra busca.
    alvos.length = 0;
    horda.noCirculo(x, y, raio, this.guardarAlvo);
    let acendeu = 0;
    for (const o of alvos) {
      if (!o.vivo) continue;
      if (this.acender(o, elo + 1)) { acendeu++; continue; }
      if (o.modo === ACESA && o.modulo === this) continue;
      if (this.relogio < (o.semEstouro ?? 0)) continue;
      o.semEstouro = this.relogio + d.descansa;
      const forca = o.elite ? d.noElite : 1;
      cena.danificar(o, (d.dano + o.vidaMax * d.parte) * forca, 'centelha', x, y, d.empurra, true);
    }
    if (r.elite) this.rodar(x, y, tipo, elo);
    if (elo || acendeu) this.somar(x, y);
    this.mostrar(x, y, raio / d.raio);
  }

  /** O rojão da Crescida: mais estouros em roda, um depois do outro. */
  rodar(x, y, tipo, elo) {
    const d = tipo.estoura;
    const { roda, longe, entre } = d.elite;
    for (let i = 0; i < roda; i++) {
      const a = (i / roda) * TAU;
      this.marcar(null, x + Math.cos(a) * longe, y + Math.sin(a) * longe, d.pavio + i * entre, elo + 1, tipo, d.raio);
    }
  }

  mostrar(x, y, escala) {
    const { cena } = this.horda;
    const { n } = this.cadeia;
    for (const [de, k] of CRESCE) if (n >= de) { escala *= k; break; }
    cena.efeitos.anim('centelha_estoura', 6, x, y, { escala, duracao: 0.34, camada: 12, eco: false, alfa: opcoes.claroes ? 1 : 0.75 });
    if (n % 3 === 0) cena.efeitos.marcar?.('fogo', x, y, 20);
    if (n && n % 10 === 0 && Math.hypot(x - cena.jogador.x, y - cena.jogador.y) < PERTO) cena.efeitos.tremer(Math.min(3, 1 + n / 25), 120);
    tocar('centelhaEstoura', { x, y, tom: Math.min(CADEIA.tomMaximo, 1 + n * CADEIA.tom) });
  }

  // --- A contagem

  somar(x, y) {
    const c = this.cadeia;
    if (!c.n) { c.x = x; c.y = y; }
    c.n++;
    c.falta = CADEIA.junta;
    c.x += (x - c.x) * 0.25;
    c.y += (y - c.y) * 0.25;
  }

  contar(dt) {
    const c = this.cadeia;
    if (this.total.t >= 0 && (this.total.t += dt) >= CADEIA.fica) this.total.t = -1;
    if (!c.n || (c.falta -= dt) > 0) return;
    const { n, x, y } = c;
    c.n = 0;
    this.recorde = Math.max(this.recorde, n);
    if (n < CADEIA.mostra) return;
    Object.assign(this.total, { n, x, y, t: 0 });
    if (n >= CADEIA.premia) this.premiar(n, x, y);
  }

  /** Cadeia longa deixa cristais em roda onde acabou. */
  premiar(n, x, y) {
    const { cena } = this.horda;
    const valor = manaDoNivel(cena.estado) * Math.min(CADEIA.teto, n * CADEIA.porElo);
    for (let i = 0; i < CADEIA.cristais; i++) {
      const a = (i / CADEIA.cristais) * TAU;
      cena.energia.soltar(x + Math.cos(a) * 14, y + Math.sin(a) * 10, valor / CADEIA.cristais);
    }
    cena.efeitos.luz?.explode(8, x, y);
  }

  // --- A que incha

  /** Um quadro de uma delas. Devolve quanto do passo comum ela dá, ou -1 se fica no lugar. */
  mover(e, dt, dist) {
    if (e.modo) { e.espera -= dt; return -1; }
    if (e.marcha > 0) return 1;
    const { incha } = e.tipo.estoura;
    if (dist > incha.espera || e.alvo?.vivo) return 1;
    const pode = this.semInchar <= 0 && this.inchando < incha.juntas && !(e.tonto > 0);
    if (!pode) return dist > incha.espera - 8 ? 0 : 1;
    if (dist > incha.perto + (e.elite ? 10 : 0)) return 1;
    this.inchar(e);
    return -1;
  }

  inchar(e) {
    const d = e.tipo.estoura;
    const n = e.elite ? { tempo: d.elite.tempo, raio: d.elite.fere, dano: d.elite.dano / 1.5 } : d.incha; // o elite já bate 1,5 vez mais forte
    this.semInchar = d.incha.entre;
    this.inchando++;
    Object.assign(e, { modo: INCHA, espera: n.tempo, manso: n.tempo + 0.2, kx: 0, ky: 0 }); // quem fere é o estouro
    this.horda.cena.perigos.criar({ forma: 'circulo', x: e.x, y: e.y, raio: n.raio, aviso: n.tempo, ativo: 0.1, dano: (e.dano * n.dano) / e.tipo.dano, causa: e.tipo, dono: e, aoDisparar: this.disparar });
    tocar('centelhaIncha', e);
  }

  /** A marca chegou ao fim. O estouro de verdade espera a vez na fila, porque ferir pode mexer nas marcas do chão. */
  disparar(p) {
    const e = p.dono;
    if (!e.vivo || e.modo !== INCHA) return;
    const d = e.tipo.estoura;
    const r = this.marcar(e, e.x, e.y, 0, 0, e.tipo, e.elite ? d.elite.raio : d.raio);
    Object.assign(e, { modo: ACESA, intocavel: true, espera: 0 });
    if (r) r.sozinha = true; else { e.vivo = false; e.sprite.setVisible(false); } // essa não conta como sua; as que ela acender, sim
  }

  // --- O que a Horda chama

  /** Presa ou erguida enquanto incha: murcha, e a marca some. */
  largar(e) {
    if (e.modo !== INCHA) return;
    this.horda.cena.perigos.apagarDe(e);
    e.modo = 0;
    e.manso = 0;
  }

  quadro(e) {
    const { ataque } = e.visual;
    if (e.modo === ACESA) return ataque[2];
    if (e.modo !== INCHA) return null;
    const { incha, elite } = e.tipo.estoura;
    return ataque[Math.max(0, Math.min(2, Math.floor((1 - e.espera / (e.elite ? elite.tempo : incha.tempo)) * 3)))];
  }

  limpar() {
    while (this.fila.length) this.livres.push(this.fila.pop());
    this.cadeia.n = 0;
    this.total.t = -1;
    this.semInchar = 0;
    this.inchando = 0;
  }

  /** O número da cadeia anda junto do fogo e cresce com ela; no fim, sobe e some. */
  desenhar() {
    const { placar: p, cadeia: c, total } = this;
    if (!p) return;
    const viva = c.n >= CADEIA.mostra;
    if (!viva && total.t < 0) { if (p.visible) p.setVisible(false); return; }
    const n = viva ? c.n : total.n;
    const texto = viva ? String(n) : `Cadeia de ${n}`;
    if (texto !== this.escrito) { this.escrito = texto; p.setText(texto); }
    const { scrollX, scrollY } = this.horda.cena.cameras.main;
    const { x, y } = viva ? c : total;
    const pulo = viva ? Math.max(0, c.falta / CADEIA.junta - 0.7) : 0; // salta a cada elo
    const sobe = viva ? 0 : total.t * 14;
    p.setPosition(Math.round(Math.max(scrollX + 60, Math.min(scrollX + TELA.width - 60, x))), Math.round(Math.max(scrollY + 70, Math.min(scrollY + TELA.height - 60, y - 44 - sobe))))
      .setScale(viva ? (n >= 20 ? 2 : 1) * (1 + pulo * 0.6) : 1).setTint(n >= 50 ? BRANCO : n >= 20 ? AMARELO : OURO)
      .setAlpha(viva ? 1 : Math.min(1, (CADEIA.fica - total.t) * 3)).setVisible(true);
  }
}
