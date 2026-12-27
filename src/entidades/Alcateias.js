import { INIMIGOS } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';

const REPARA = 400; // distância em que os dois de trás já se abrem para os lados
const PERTO = 230; // só com alguém da alcateia a esta distância o relógio da caça corre
const ALCANCE = 175; // mais longe que isto, o lobo não pula: seria um aviso fora da tela
const DESISTE_LONGE = 480; // você fugiu: outro trio pode caçar
const NO_LUGAR = 20;
const ADIANTE = 0.35; // o pulo mira onde você estará
const DESISTE = 4; // segundos: um lobo preso não segura a caça do trio para sempre
const VEZ = [2, 0, 1]; // quem pula em cada vez: primeiro os dois lados, por último quem vem atrás

/**
 * Trios de lobos: um persegue, dois fecham os lados, e os três pulam em ordem.
 * Cada lobo que cai é um pulo a menos. Sozinho, o último só persegue.
 */
export class Alcateias {
  constructor(horda) {
    this.horda = horda;
    this.trios = [];
  }

  juntar(lista) {
    const trio = { lobos: [...lista], fase: 'segue', t: 0, pulou: [false, false, false], rumo: 0 };
    for (const e of trio.lobos) e.trio = trio;
    this.trios.push(trio);
    return trio;
  }

  /** O corpo de quem caiu volta a ser usado por outro inimigo: só vale quem ainda é deste trio. */
  vale(trio, n) { const e = trio.lobos[n]; return e.vivo && e.trio === trio; }

  quantos(trio) { return (this.vale(trio, 0) ? 1 : 0) + (this.vale(trio, 1) ? 1 : 0) + (this.vale(trio, 2) ? 1 : 0); }

  /** Sobrou um: acabou a caça. Se ele já avisou o pulo, termina o que começou. */
  desfazer(trio) {
    trio.fase = 'acabou';
    for (const e of trio.lobos) if (e.trio === trio && !(e.vivo && e.modo)) e.trio = null;
    this.trios.splice(this.trios.indexOf(trio), 1);
  }

  avancar(dt) {
    const { trios } = this;
    if (!trios.length) return;
    let cacando = 0;
    for (let i = trios.length - 1; i >= 0; i--) {
      if (this.quantos(trios[i]) < 2) this.desfazer(trios[i]);
      else if (trios[i].fase === 'cerca' || trios[i].fase === 'pula') cacando++;
    }
    const p = INIMIGOS.lobo.pulo;
    for (const trio of trios) {
      trio.t += dt;
      if (trio.fase === 'descansa') {
        if (trio.t >= p.volta) trio.fase = 'segue';
      } else if (trio.fase === 'segue') {
        if (cacando >= p.trios || this.distancia(trio) > REPARA) continue;
        cacando++;
        trio.fase = 'cerca';
        trio.t = 0;
      } else if (trio.fase === 'cerca') {
        const longe = this.distancia(trio);
        if (longe > DESISTE_LONGE) { trio.fase = 'segue'; cacando--; continue; }
        this.virar(trio);
        if (longe > PERTO) trio.t = 0;
        else if (trio.t >= p.reune || (this.noLugar(trio, 1) && this.noLugar(trio, 2))) this.uivar(trio);
      } else if (trio.t > DESISTE || this.terminou(trio)) {
        trio.fase = 'descansa';
        trio.t = 0;
      }
    }
  }

  /** A que distância está o lobo mais perto de você. */
  distancia(trio) {
    const { jogador } = this.horda.cena;
    let menor = Infinity;
    for (let n = 0; n < 3; n++) if (this.vale(trio, n)) menor = Math.min(menor, Math.hypot(trio.lobos[n].x - jogador.x, trio.lobos[n].y - jogador.y));
    return menor;
  }

  /** O rumo do cerco é o seu; com você parado, é para longe de quem vem atrás. */
  virar(trio) {
    const { jogador } = this.horda.cena;
    const [atras] = trio.lobos;
    if (jogador.dir.x || jogador.dir.y) trio.rumo = Math.atan2(jogador.dir.y, jogador.dir.x);
    else if (this.vale(trio, 0)) trio.rumo = Math.atan2(jogador.y - atras.y, jogador.x - atras.x);
  }

  uivar(trio) {
    trio.fase = 'pula';
    trio.t = 0;
    for (let n = 0; n < 3; n++) trio.pulou[n] = !this.vale(trio, n);
    tocar('uivo', this.vale(trio, 0) ? trio.lobos[0] : trio.lobos[1]);
  }

  terminou(trio) {
    for (let n = 0; n < 3; n++) if (this.vale(trio, n) && (!trio.pulou[n] || trio.lobos[n].modo)) return false;
    return true;
  }

  noLugar(trio, n) { const e = trio.lobos[n]; return !this.vale(trio, n) || Math.hypot(this.ladoX(trio, n) - e.x, this.ladoY(trio, n) - e.y) <= NO_LUGAR; }

  /** O lugar de quem fecha o lado: 1 à esquerda do rumo, 2 à direita. */
  ladoX(trio, n) { const p = INIMIGOS.lobo.pulo; return this.horda.cena.jogador.x + Math.cos(trio.rumo + (n === 1 ? -1 : 1) * p.desvio * Math.PI / 180) * p.lado; }

  ladoY(trio, n) { const p = INIMIGOS.lobo.pulo; return this.horda.cena.jogador.y + Math.sin(trio.rumo + (n === 1 ? -1 : 1) * p.desvio * Math.PI / 180) * p.lado; }

  /** Move um lobo do trio. Devolve true se já cuidou dele neste quadro. */
  mover(e, dt, dist, pressa) {
    const { trio } = e;
    const p = e.tipo.pulo;
    if (e.modo) {
      e.espera -= dt;
      if (e.modo === 2) {
        e.x += e.vx * p.velocidade * pressa * dt;
        e.y += e.vy * p.velocidade * pressa * dt;
        if (e.espera <= 0) this.pousar(e);
      } else if (e.espera <= 0) {
        if (e.modo === 1) { e.modo = 2; e.espera = p.duracao; tocar('loboBote', e); } else e.modo = 0;
      }
      return true;
    }
    if (trio.fase === 'acabou') { e.trio = null; return false; }
    const n = trio.lobos.indexOf(e);
    if (trio.fase === 'pula' && !trio.pulou[n] && trio.t >= VEZ[n] * p.ordem && e.tonto <= 0) {
      trio.pulou[n] = true;
      if (dist <= ALCANCE) { this.pular(e); return true; }
    }
    if (n === 0 || trio.pulou[n] || (trio.fase !== 'cerca' && trio.fase !== 'pula')) return false;
    // Fecha o lado: corre até o lugar e espera ali, de frente para você.
    const dx = this.ladoX(trio, n) - e.x;
    const dy = this.ladoY(trio, n) - e.y;
    const d = Math.hypot(dx, dy) || 1;
    const passo = Math.min(d, p.corre * pressa * dt);
    e.x += (dx / d) * passo;
    e.y += (dy / d) * passo;
    e.sprite.flipX = (d > 8 ? dx : this.horda.cena.jogador.x - e.x) < 0;
    return true;
  }

  /** Avisa a linha do pulo, mirando onde você estará. */
  pular(e) {
    const { jogador, perigos } = this.horda.cena;
    const p = e.tipo.pulo;
    const alvo = jogador.onde?.(ADIANTE) ?? jogador;
    const a = Math.atan2(alvo.y - e.y, alvo.x - e.x);
    e.vx = Math.cos(a);
    e.vy = Math.sin(a);
    e.sprite.flipX = e.vx < 0;
    e.modo = 1;
    e.espera = p.preparo;
    const alcance = p.velocidade * p.duracao;
    perigos.criar({ forma: 'faixa', x: e.x, y: e.y, x2: e.x + e.vx * alcance, y2: e.y + e.vy * alcance, largura: p.largura, aviso: p.preparo, ativo: 0, dono: e });
  }

  /** No gelo ele não consegue parar em pé: fica mais tempo no chão e leva mais dano. */
  pousar(e) {
    const { horda } = this;
    const p = e.tipo.pulo;
    const gelo = horda.cena.chao?.em(e.x, e.y) === 'gelo';
    e.modo = 3;
    e.espera = gelo ? p.tombo : p.descanso;
    if (gelo) { e.manso = p.tombo; horda.fragilizar(e, p.tombo, p.fragil); } // tombado, encostar nele não fere
  }

  /** Quem ficou para trás reaparece junto dos companheiros, para o trio não se espalhar. */
  lugarDe(e) {
    const { jogador } = this.horda.cena;
    const o = e.trio.lobos.find((x) => x !== e && x.vivo && x.trio === e.trio && Math.hypot(x.x - jogador.x, x.y - jogador.y) < 460);
    return o ? { x: o.x + (Math.random() - 0.5) * 50, y: o.y + (Math.random() - 0.5) * 50 } : null;
  }

  limpar() {
    for (const trio of this.trios) for (const e of trio.lobos) if (e.trio === trio) e.trio = null;
    this.trios.length = 0;
  }
}
