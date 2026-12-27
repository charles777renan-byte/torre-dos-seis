import { tocar } from '../sistemas/som.js';

const ACESOS = 16; // pavios correndo ao mesmo tempo: os oito de sempre e os menores dos elites
const JUNTO = 24; // aceso, ele não sobe em cima de você
const ESPERA_A_VEZ = 74; // sem vez para acender, para a esta distância
const NA_LAVA = 0.7; // o pavio de quem a lava pegou
const FAGULHA = 0.07;
const PAVIO_INTEIRO = 1.4;
const PERTO = 230; // só perto de você a explosão treme a tela
const SEM_LADO = 4; // o golpe nasceu em cima dele: vai para onde você olha

const QUADROS = ['', '_e'].map((fim) => ({
  aceso: [0, 1, 2, 3].map((pavio) => [0, 1, 2, 3].map((passo) => `barril_aceso_${pavio}_${passo}${fim}`)),
  rola: [0, 1, 2, 3].map((i) => `barril_rola_${i}${fim}`),
}));

/**
 * Os Barris Vivos. Perto de você acendem, correm e explodem, em você e na horda. O golpe corpo a corpo os chuta, já acesos.
 * Modos: 1 está aceso, 2 voa depois do chute. O pavio é contado aqui, e não na horda: preso ou erguido, ele queima do mesmo jeito.
 */
export class Barris {
  constructor(horda) {
    const { cena } = horda;
    this.horda = horda;
    this.lista = []; // os acesos
    this.livres = Array.from({ length: ACESOS }, () => ({
      sombra: cena.add.image(0, 0, 'arte', 'sombra').setDepth(9.4).setVisible(false),
      e: null, serie: 0, t: 0, dura: 0, raio: 0, faisca: 0, perigo: null, voa: false, vx: 0, vy: 0, seu: false, pronto: false, salta: 0, ox: 0, oy: 0, px: 0, py: 0,
    }));
    this.semAcender = 0;
    this.nesteQuadro = 0; // quantos já explodiram: o resto da cadeia espera o quadro seguinte
    this.alvos = [];
    this.guardarAlvo = (e) => { if (!e.tipo.chefe) this.alvos.push(e); };
    this.voando = null;
    this.bateu = null;
    this.verBatida = (e) => { if (e !== this.voando && !e.intocavel && !e.suspenso) this.bateu ??= e; };
    this.disparar = this.disparar.bind(this);
  }

  avancar(dt) {
    this.nesteQuadro = 0;
    if (this.semAcender > 0) this.semAcender -= dt;
    for (let i = this.lista.length - 1; i >= 0; i--) {
      const r = this.lista[i];
      if (!r) continue; // uma explosão recolheu outros
      if (!r.e.vivo || r.e.serie !== r.serie) this.soltar(r);
      else if (r.e.suspenso && r.e.intocavel && !r.pronto) { r.e.modo = 0; this.soltar(r); } // o Verme o engoliu: o pavio agora é dele
      else if (r.pronto) this.estourar(r);
      else if (r.voa) this.voar(r, dt);
      else this.queimar(r, dt);
    }
    const { mare } = this.horda.cena;
    if (!mare?.ativa) return;
    // O que o Verme chamou (isca) atravessa a lava sem queimar.
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && !e.modo && e.isca !== e.serie && mare.emLava(e.x, e.y)) this.acender(e, NA_LAVA);
  }

  /** Um quadro de um deles. Devolve quanto do passo comum ele dá, ou -1 se este módulo já o moveu. */
  mover(e, dt, dist, pressa) {
    if (e.modo === 2) return -1;
    const { pavio } = e.tipo;
    if (!e.modo) {
      if (dist > pavio.acende) return 1;
      if (this.temVez(e, pavio)) { this.semAcender = pavio.entre; this.acender(e); return -1; }
      return dist < ESPERA_A_VEZ ? 0 : 1;
    }
    if (e.menor || e.espera <= pavio.planta || dist < JUNTO) return -1; // no fim ele para e treme: é a hora de sair de perto
    const { jogador } = this.horda.cena;
    const passo = (pavio.corre * Math.min(1.2, pressa) * dt) / dist;
    e.x += (jogador.x - e.x) * passo;
    e.y += (jogador.y - e.y) * passo;
    e.sprite.flipX = jogador.x < e.x;
    return -1;
  }

  /** Só dois correm atrás de você ao mesmo tempo. Os que outra coisa acendeu não contam. */
  temVez(e, pavio) {
    if (this.semAcender > 0 || e.tonto > 0 || e.daCena) return false;
    let n = 0;
    for (const r of this.lista) if (!r.voa && !r.seu && !r.e.menor) n++;
    return n < pavio.juntos;
  }

  /** Acende o pavio e põe a roda no chão. "seu": quem começou a cadeia foi um chute, e o prêmio é seu. */
  acender(e, tempo = e.tipo.pavio?.dura, seu = false) {
    if (!e.vivo || e.modulo !== this || e.modo) return false;
    const r = this.registrar(e);
    if (!r) return false;
    const { pavio, dano } = e.tipo;
    const n = e.menor ? pavio.menor : pavio;
    Object.assign(r, { dura: tempo, raio: n.raio, seu });
    e.modo = 1;
    e.espera = tempo;
    e.manso = tempo + 0.2; // quem fere é a explosão
    r.perigo = this.horda.cena.perigos.criar({ forma: 'circulo', x: e.x, y: e.y, raio: n.raio, aviso: tempo, ativo: 0.12, dano: (e.dano * n.dano) / dano, causa: e.tipo, dono: e, aoDisparar: this.disparar });
    if (tempo >= PAVIO_INTEIRO) tocar('pavioAcende', e); // o chiado dura um pavio inteiro: na cadeia ele passaria da explosão
    return true;
  }

  registrar(e) {
    const r = this.livres.pop();
    if (!r) return null;
    Object.assign(r, { e, serie: e.serie, t: 0, faisca: 0, perigo: null, voa: false, pronto: false, salta: 0, seu: false });
    this.lista.push(r);
    return r;
  }

  registroDe(e) { for (const r of this.lista) if (r.e === e && r.serie === e.serie) return r; return null; }

  queimar(r, dt) {
    const { e, perigo } = r;
    r.t += dt;
    e.espera = Math.max(0, r.dura - r.t);
    this.faiscar(r, dt);
    if (r.salta > 0) this.pular(r);
    else if (perigo && !perigo.disparou) { perigo.x = e.x; perigo.y = e.y; } // a roda anda com ele
    if (r.t > r.dura + 0.1) this.estourar(r); // apagaram a marca: ele explode mesmo assim
  }

  /** Os menores do elite saltam para o lugar da marca deles, que já está no chão. */
  pular(r) {
    const { e } = r;
    const f = Math.min(1, r.t / r.salta);
    e.x = r.ox + (r.px - r.ox) * f;
    e.y = r.oy + (r.py - r.oy) * f;
    e.altura = Math.sin(f * Math.PI) * 16;
    if (f >= 1) r.salta = 0;
  }

  faiscar(r, dt) {
    if ((r.faisca -= dt) > 0) return;
    r.faisca = FAGULHA;
    const { e } = r;
    this.horda.cena.efeitos.fagulhas?.('fogo', 1, e.x, e.y - 20 * e.escala - e.altura, 40);
  }

  // O chute

  /** O seu golpe corpo a corpo o pegou: ele voa para longe, já aceso, e não fere você. Roda dentro de danificar: não pode procurar na horda. Devolve true se o golpe virou chute. */
  chutar(e, ox, oy) {
    if (e.modo === 2) return true;
    if (!e.vivo || e.suspenso || e.modulo !== this) return false;
    const { cena } = this.horda;
    const r = this.registroDe(e) ?? this.registrar(e);
    if (!r || r.pronto) return true;
    const { chute } = e.tipo.pavio;
    if (r.perigo && !r.perigo.disparou) cena.perigos.apagarDe(e);
    let dx = e.x - ox;
    let dy = e.y - oy;
    const d = Math.hypot(dx, dy);
    if (d < SEM_LADO) { dx = cena.jogador.olhar || 1; dy = 0; } else { dx /= d; dy /= d; }
    Object.assign(r, { perigo: null, voa: true, seu: true, t: 0, dura: chute.voa, vx: dx * chute.velocidade, vy: dy * chute.velocidade, raio: (e.menor ? e.tipo.pavio.menor : e.tipo.pavio).raio, salta: 0 });
    Object.assign(e, { modo: 2, espera: chute.voa, manso: chute.voa + 0.2, preso: 0, gelo: false, estilhaco: 0, kx: 0, ky: 0, brilho: 0.075 });
    e.sprite.flipX = dx < 0;
    cena.efeitos.fagulhas?.('fogo', 5, e.x, e.y - 6, 120);
    tocar('barrilChuta', e);
    return true;
  }

  /** O barril aceso mais perto que um golpe com este alcance chuta. Roda antes do golpe, e não olha a horda. */
  paraChutar(x, y, alcance) {
    let melhor = null;
    let menor = alcance;
    for (const r of this.lista) {
      if (r.voa || r.pronto || r.salta > 0 || !r.e.vivo) continue;
      const d = Math.hypot(r.e.x - x, r.e.y - y) - r.e.raio;
      if (d < menor) { menor = d; melhor = r.e; }
    }
    return melhor;
  }

  voar(r, dt) {
    const { e } = r;
    const { chute } = e.tipo.pavio;
    const { mare } = this.horda.cena;
    r.t += dt;
    e.espera = Math.max(0, r.dura - r.t);
    e.x += r.vx * dt;
    e.y += r.vy * dt;
    e.altura = Math.sin(Math.min(1, r.t / r.dura) * Math.PI) * chute.alto;
    this.faiscar(r, dt);
    if (r.t >= r.dura || (mare?.ativa && mare.emLava(e.x, e.y))) { this.estourar(r); return; }
    if (r.t < chute.livre) return;
    this.voando = e;
    this.bateu = null;
    this.horda.noCirculo(e.x, e.y, chute.toque, this.verBatida);
    if (this.bateu) this.estourar(r);
  }

  // A explosão

  /** A marca chegou ao fim. A partir daqui nada mais o derruba, mesmo que a explosão espere um quadro. */
  disparar(p) {
    const r = this.registroDe(p.dono);
    if (!r || r.perigo !== p) return;
    r.pronto = true;
    r.e.intocavel = true;
    this.estourar(r);
  }

  /** Explode já, aceso ou não. Não chame de dentro de uma busca da horda. */
  explodir(e) {
    if (!e.vivo || e.modulo !== this) return false;
    const r = this.registroDe(e) ?? this.registrar(e);
    if (!r) return false;
    if (!r.raio || !e.modo) r.raio = (e.menor ? e.tipo.pavio.menor : e.tipo.pavio).raio;
    this.estourar(r);
    return true;
  }

  /** Fere os comuns e acende os outros barris. Poucos por quadro: uma cadeia grande se espalha por alguns quadros, e ninguém percebe. */
  estourar(r) {
    const { horda, alvos } = this;
    const { cena } = horda;
    const { e, raio, seu } = r;
    const { pavio } = e.tipo;
    if (this.nesteQuadro >= pavio.porQuadro) { r.pronto = true; e.intocavel = true; return; }
    this.nesteQuadro++;
    const { x, y } = e;
    const parte = e.elite && !e.menor ? pavio.menor : null;
    this.soltar(r);
    e.intocavel = false;
    if (seu) cena.abater(e, 'barril'); else this.sumir(e);
    // Primeiro anota, depois fere: ferir pode chamar outra busca.
    alvos.length = 0;
    horda.noCirculo(x, y, raio, this.guardarAlvo);
    for (const o of alvos) {
      if (o.modulo === this) this.acender(o, pavio.cadeia, seu);
      else if (!o.elite) cena.danificar(o, o.vidaMax * pavio.parte, 'barril', x, y, 90, true);
    }
    if (parte) this.partir(x, y, parte);
    cena.efeitos.anim('barril_explode', 7, x, y, { escala: raio / 52, duracao: 0.42, camada: 16, eco: false });
    cena.efeitos.marcar?.('fogo', x, y, raio * 0.7);
    if (Math.hypot(x - cena.jogador.x, y - cena.jogador.y) < PERTO) cena.efeitos.tremer(2.2, 140);
    tocar('barrilExplode', { x, y });
  }

  sumir(e) {
    e.vivo = false;
    e.sprite.setVisible(false);
  }

  /** O elite solta dois menores, um para cada lado, já acesos e com a marca onde vão cair. */
  partir(x, y, menor) {
    const { cena } = this.horda;
    const { jogador } = cena;
    const giro = Math.atan2(y - jogador.y, x - jogador.x) + Math.PI / 2; // de lado para você: sempre sobra a frente e as costas
    for (let i = 0; i < menor.quantos; i++) {
      const o = cena.surgir('barril', 1, { x, y }, { reserva: true });
      if (!o) return;
      const a = giro + (i / menor.quantos) * Math.PI * 2;
      Object.assign(o, { menor: true, energia: 0, escala: menor.escala, raio: o.raio * menor.escala });
      o.sprite.setScale(menor.escala);
      if (!this.acender(o, menor.dura)) { this.sumir(o); return; }
      const r = this.registroDe(o);
      Object.assign(r, { salta: menor.salta, ox: x, oy: y, px: x + Math.cos(a) * menor.longe, py: y + Math.sin(a) * menor.longe });
      r.perigo.x = r.px;
      r.perigo.y = r.py;
    }
  }

  // Para o Verme

  /** O barril que ele pode engolir ali: de preferência um aceso, e o mais perto. Null se não houver. */
  noAlcance(x, y, raio) {
    let melhor = null;
    let menor = Infinity;
    for (const e of this.horda.vivos) {
      if (!e.vivo || e.modulo !== this || this.registroDe(e)?.pronto) continue;
      const d = Math.hypot(e.x - x, e.y - y) - e.raio;
      const nota = e.modo ? d : d + 1000;
      if (d <= raio && nota < menor) { menor = nota; melhor = e; }
    }
    return melhor;
  }

  /** Some sem explodir e sem prêmio. */
  engolir(e) {
    if (!e?.vivo || e.modulo !== this) return false;
    const r = this.registroDe(e);
    if (r) this.soltar(r);
    this.sumir(e);
    return true;
  }

  // O que a Horda chama

  /** Preso ou erguido, o pavio continua queimando. */
  largar() {}

  quadro(e) {
    const q = QUADROS[e.elite ? 1 : 0];
    if (e.modo === 2) return q.rola[Math.floor(e.espera * 14) % 4];
    if (e.modo !== 1) return null;
    const pavio = e.menor ? 3 : Math.min(3, Math.floor((1 - e.espera / e.tipo.pavio.dura) * 4));
    return q.aceso[Math.max(0, pavio)][Math.floor(e.espera * 10) % 4];
  }

  soltar(r) {
    if (r.perigo && !r.perigo.disparou) this.horda.cena.perigos.apagarDe(r.e);
    r.e.altura = 0;
    r.perigo = null;
    r.sombra.setVisible(false);
    const i = this.lista.indexOf(r);
    if (i < 0) return;
    this.lista.splice(i, 1);
    this.livres.push(r);
  }

  limpar() {
    while (this.lista.length) this.soltar(this.lista[this.lista.length - 1]);
    this.semAcender = 0;
  }

  desenhar() {
    for (const r of this.lista) {
      const noAr = r.voa || r.salta > 0;
      if (noAr) r.sombra.setPosition(Math.round(r.e.x), Math.round(r.e.y + 6)).setScale(r.e.escala).setAlpha(0.35).setVisible(true);
      else if (r.sombra.visible) r.sombra.setVisible(false);
    }
  }
}
