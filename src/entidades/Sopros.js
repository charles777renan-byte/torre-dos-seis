import { tocar } from '../sistemas/som.js';

const ALCANCE = 25; // folga além da distância dele em que o sopro ainda vale a pena
const CIRCULA = 0.45; // parte do passo com que ele dá a volta em você enquanto espera
const GELO = 0xbfe6ff;
const VENTO = 0xf2fbff;

/**
 * Os Filhotes: param no ar, sopram, e o sopro vira uma estrada de gelo até eles. Depois ficam sentados na neve, cansados.
 * Modos: 0 voa, 1 enche a barriga com o cone no chão, 2 sopra, 3 está sentado, 5 dorme (o do Ritual).
 */
export class Sopros {
  constructor(horda) {
    this.horda = horda;
    this.soprando = 0; // cones no chão agora
    this.alvos = [];
    this.g = null;
    this.sujo = false;
    this.guardar = (o) => { if (o !== this.dono && !o.tipo.chefe && !o.dorme) this.alvos.push(o); };
    this.soltar = (p) => this.soprar(p.dono, p);
  }

  avancar(_dt) {
    let n = 0;
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && (e.modo === 1 || e.modo === 2)) n++;
    this.soprando = n;
  }

  /** Um quadro de um deles. Devolve quanto do passo comum ele dá, ou -1 se este módulo já o moveu. */
  mover(e, dt, dist, pressa) {
    const { cena } = this.horda;
    const s = e.tipo.sopro;
    if (e.modo === 5) { // quem acorda é o Ritual; o relógio é só para ninguém dormir para sempre
      e.manso = 0.2;
      if ((e.espera -= dt) <= 0) this.despertar(e);
      return -1;
    }
    e.espera -= dt;
    if (e.modo === 1) {
      if (e.espera < -0.3) e.modo = 0; // a marca foi apagada por fora
      return -1;
    }
    if (e.modo === 2) { if (e.espera <= 0) this.cansar(e); return -1; }
    if (e.modo === 3) { if (e.espera <= 0) this.levantar(e, s.descanso); return -1; }
    // Com o guardião em cena, o Crescido que sobrou só voa e encosta.
    if (cena.mundo?.chefes?.length) return 1;
    if (e.espera <= 0 && e.tonto <= 0 && dist <= s.distancia + ALCANCE && this.soprando < s.juntos) {
      this.soprando++;
      e.sopros = e.elite ? s.crescido.vezes : 1;
      this.mirar(e, s.aviso);
      return -1;
    }
    if (dist > s.distancia) return 1;
    this.circular(e, dt, dist, pressa);
    return 0;
  }

  /** Em volta de você, cada um para o seu lado, enquanto o próximo sopro não vem. */
  circular(e, dt, dist, pressa) {
    const { jogador } = this.horda.cena;
    const lado = e.serie & 1 ? 1 : -1;
    const passo = (e.velocidade * CIRCULA * pressa * dt * lado) / (dist || 1);
    const dx = e.x - jogador.x;
    const dy = e.y - jogador.y;
    e.x -= dy * passo;
    e.y += dx * passo;
  }

  /** O cone nasce apontado para onde você estará, e não gira mais. */
  mirar(e, aviso) {
    const { jogador, perigos } = this.horda.cena;
    const s = e.tipo.sopro;
    const alvo = jogador.onde?.(s.adianta) ?? jogador;
    e.vx = alvo.x - e.x;
    e.sprite.flipX = e.vx < 0;
    e.modo = 1;
    e.espera = aviso;
    perigos.criar({ forma: 'leque', x: e.x, y: e.y, raio: e.elite ? s.crescido.raio : s.raio, angulo: Math.atan2(alvo.y - e.y, alvo.x - e.x), abertura: s.abertura, aviso, ativo: s.ativo, dano: (e.dano / e.tipo.dano) * s.dano, causa: e.tipo, dono: e, aoDisparar: this.soltar });
    tocar('filhotePuxa', e);
  }

  /** O sopro saiu: congela os comuns da marca e deixa a estrada, dele até além do cone. */
  soprar(e, p) {
    if (!e.vivo || e.modo !== 1) return;
    const { horda } = this;
    const { cena } = horda;
    const s = e.tipo.sopro;
    this.dono = e;
    this.alvos.length = 0;
    horda.noLeque(p.x, p.y, p.raio, p.angulo, p.abertura, this.guardar);
    for (const o of this.alvos) horda.soprar(o);
    const ux = Math.cos(p.angulo);
    const uy = Math.sin(p.angulo);
    const longe = p.raio + s.sobra;
    cena.chao?.porEstrada(p.x, p.y, p.x + ux * longe, p.y + uy * longe, s.largura, s.estrada);
    for (let i = 1; i <= 5; i++) cena.efeitos.fagulhas?.('gelo', 2, p.x + (ux * longe * i) / 5, p.y + (uy * longe * i) / 5, 60);
    cena.dicas?.mostrar('filhote');
    tocar('filhoteSopra', e);
    if (--e.sopros > 0) { this.mirar(e, s.crescido.entre); return; } // o Crescido sopra de novo, para onde você foi
    e.modo = 2;
    e.espera = s.ativo;
  }

  /** Ele não se firma no próprio gelo: cai sentado, sem ferir quem encosta e levando mais dano. */
  cansar(e) {
    const s = e.tipo.sopro;
    this.sentar(e, e.elite ? s.crescido.cansa : s.cansa, s.fragil);
    this.horda.cena.efeitos.pedacos?.explode(5, e.x, e.y + 4);
    tocar('filhoteCansa', e);
  }

  sentar(e, tempo, fragil) {
    e.modo = 3;
    e.espera = tempo;
    e.manso = tempo;
    this.horda.fragilizar(e, tempo, fragil);
  }

  levantar(e, descanso) { e.modo = 0; e.espera = descanso; }

  /** O quadro em que ele aparece. Enquanto prepara o segundo sopro, o primeiro ainda está saindo. */
  quadro(e) {
    const { quadros, ataque } = e.visual;
    if (e.modo === 1) {
      const s = e.tipo.sopro;
      if (e.elite && e.sopros < s.crescido.vezes && e.espera > s.crescido.entre - s.ativo) return ataque[2 + (Math.floor(e.espera * 16) & 1)];
      return ataque[e.espera > s.aviso / 2 ? 0 : 1];
    }
    if (e.modo === 2) return ataque[2 + (Math.floor(e.espera * 16) & 1)];
    if (e.modo === 3) return ataque[4 + (Math.floor(e.espera * 2.5) & 1)];
    if (e.modo === 5) return ataque[6];
    return quadros[Math.floor(e.fase) % quadros.length];
  }

  /** Foi preso ou erguido no meio do que fazia. Quem dorme continua dormindo. */
  largar(e) {
    if (e.modo !== 1) return;
    this.horda.cena.perigos.apagarDe(e);
    this.levantar(e, e.tipo.sopro.descanso);
  }

  /** Põe um Filhote para dormir por "tempo" segundos: não anda, não fere e pode levar dano. Usado pelo Ritual. */
  adormecer(e, tempo) {
    this.largar(e);
    e.modo = 5;
    e.dorme = true;
    e.espera = tempo;
    e.manso = 0.2;
  }

  /** Acorda quem dormia. "sentado" diz por quantos segundos ele fica no chão, levando mais dano; 0 é acordar inteiro. */
  despertar(e, sentado = 0, fragil = 0) {
    e.dorme = false;
    if (sentado > 0) this.sentar(e, sentado, fragil);
    else this.levantar(e, 0.8);
    tocar(sentado > 0 ? 'filhoteCansa' : 'filhotePuxa', e);
  }

  limpar() { this.soprando = 0; this.alvos.length = 0; }

  /** O ar que entra enquanto a barriga acende, o vento do sopro e a respiração de quem dorme. */
  desenhar(tempo) {
    if (this.sujo) { this.g.clear(); this.sujo = false; }
    for (const e of this.horda.vivos) {
      if (!e.vivo || e.modulo !== this || !e.modo || e.modo === 3) continue;
      const g = (this.g ??= this.horda.cena.add.graphics().setDepth(12.4));
      this.sujo = true;
      if (e.modo === 5) this.desenharSono(g, e, tempo);
      else if (e.modo === 1) this.desenharFolego(g, e, tempo);
    }
  }

  /** Flocos que correm para a boca dele. */
  desenharFolego(g, e, tempo) {
    const lado = e.sprite.flipX ? -1 : 1;
    const x = e.x + lado * 17 * e.escala;
    const y = e.y - e.sobe - 3;
    for (let i = 0; i < 6; i++) {
      const p = (tempo * 2.4 + i / 6) % 1;
      const a = (i - 2.5) * 0.42;
      const d = (1 - p) * 26;
      g.fillStyle(i & 1 ? GELO : VENTO, p * 0.95).fillRect(Math.round(x + lado * Math.cos(a) * d), Math.round(y + Math.sin(a) * d), 2, 2);
    }
  }

  /** Bolinhas de ar frio que sobem devagar. */
  desenharSono(g, e, tempo) {
    for (let i = 0; i < 3; i++) {
      const p = (tempo * 0.45 + i / 3) % 1;
      const r = 1 + Math.round(p * 2);
      g.fillStyle(VENTO, Math.min(1, p * 4, (1 - p) * 2) * 0.85).fillRect(Math.round(e.x + 12 + Math.sin(p * 5 + i) * 4 + p * 8), Math.round(e.y - 14 - p * 26), r, r);
    }
  }
}
