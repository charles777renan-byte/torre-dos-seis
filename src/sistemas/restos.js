import { opcoes } from './opcoes.js';
import { FINS, RESTOS, TONS, elementosDaFonte } from '../dados/impacto.js';

const TAU = Math.PI * 2;
const sorte = (de, ate) => de + Math.random() * (ate - de);
const RITMOS = {
  freia: (f) => 1 - (1 - f) ** 3,
  baque: (f) => Math.min(1, f * 4), // chega ao fim no primeiro quarto e fica
};
const PISCA = 0.12; // no fim, o pedaço pisca antes de sumir

/** Um pedaço parado, com tudo o que um passo de FINS pode mudar. */
const VAZIO = { dura: 0.4, espera: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, cai: 0, giro: 0, a: 0, sx: 1, sy: 1, sx2: 1, sy2: 1, freio: 0, tinta: null, modo: 'tinge', ritmo: null, firme: false, afunda: false, corte: null, lado: 1, ox: 0.5, oy: 0.5, caixa: null, camada: 9.7, textura: 'arte', quadro: '' };

/**
 * A parte visível de um desenho, dentro do tamanho cheio dele (L por A): a folha guarda os bichos sem as margens vazias.
 * O espelho vem da escala negativa. Com setFlipX, o Phaser recorta o lado errado de um desenho guardado assim.
 */
export function caixaDe(f) {
  const s = f.data?.trim ? f.data.spriteSourceSize : null;
  return { x: s?.x ?? 0, y: s?.y ?? 0, l: f.cutWidth ?? f.width, a: f.cutHeight ?? f.height, L: f.realWidth ?? f.width, A: f.realHeight ?? f.height };
}

/** O que sobra de quem foi vencido: o próprio desenho dele, inteiro ou em pedaços, no jeito de cada elemento. Só desenha. */
export class Restos {
  constructor(cena) {
    this.cena = cena;
    this.lista = Array.from({ length: RESTOS.total }, () => ({ s: cena.add.image(0, 0, 'arte', 'slime_0').setVisible(false), t: -1, ...VAZIO }));
    this.vez = 0;
    this.noQuadro = 0; // quantos caíram neste quadro
    this.emUso = 0;
  }

  /** Preso no gelo, ele quebra; virado em pedra, esmigalha. No resto, vale o último elemento que o feriu. */
  elementoDe(e, fonte) {
    if (e.gelo && e.preso > 0) return 'gelo';
    if (e.pedra) return 'terra';
    return e.elemento ?? elementosDaFonte(fonte ?? '')[0];
  }

  cair(e, fonte = null) {
    this.noQuadro++;
    const { jogador } = this.cena;
    if (Math.abs(e.x - jogador.x) > RESTOS.largura || Math.abs(e.y - jogador.y) > RESTOS.altura) return;
    const elemento = this.elementoDe(e, fonte);
    if (this.noQuadro > RESTOS.cheio) {
      this.inteiro(e, { dura: RESTOS.estalo, tinta: TONS[elemento].tom, modo: opcoes.claroes ? 'cheio' : 'tinge', largura: 0.2, altura: 0.2, firme: true });
      return;
    }
    for (const p of FINS[elemento]) {
      // Sem clarões, o corpo não vira um vulto aceso: ele só ganha a cor do elemento.
      const passo = p.modo === 'cheio' && !p.partes && !opcoes.claroes ? { ...p, tinta: TONS[elemento].tom, modo: 'tinge' } : p;
      if (passo.partes) this.partir(e, passo); else if (passo.faixas) this.fatiar(e, passo); else this.inteiro(e, passo);
    }
  }

  /** O começo de todo pedaço: com que desenho e com que tamanho o inimigo estava. */
  base(e, { espera = 0, dura, tinta = null, modo = 'tinge', camada = 9.7, firme = false }) {
    const { sprite: s, escala, elite } = e;
    return { espera, dura: dura * (elite ? RESTOS.elite : 1), tinta, modo, camada, firme, textura: s.texture.key, quadro: s.frame.name, lado: s.flipX ? -1 : 1, caixa: caixaDe(s.frame), sx: escala, sy: escala, sx2: escala, sy2: escala };
  }

  /** Prende o pedaço no ponto (cx, cy) do desenho: é por ele que o pedaço gira, estica e encolhe. */
  prender(e, b, cx, cy) {
    const { sprite: s } = e;
    const { L, A } = b.caixa;
    return { ox: cx / L, oy: cy / A, x: s.x + (cx - L * (s.originX ?? 0.5)) * b.sx * b.lado, y: s.y + (cy - A * (s.originY ?? 0.5)) * b.sy };
  }

  /** A parte do golpe que o corpo leva junto, sem voar longe demais. */
  impulso(e) {
    const forca = Math.hypot(e.kx, e.ky);
    const f = Math.min(1, RESTOS.empurrao / (forca || 1));
    // Sem empurrão, ele é levado para longe de você.
    const angulo = forca > 5 ? Math.atan2(e.ky, e.kx) : Math.atan2(e.y - this.cena.jogador.y, e.x - this.cena.jogador.x);
    return { x: e.kx * f, y: e.ky * f, angulo };
  }

  inteiro(e, passo) {
    const { largura = 1, altura = 1, leva, sobe = 0, cai = 0, giro = 0, freio = 0, pes = false, afunda = false, ritmo = null } = passo;
    const b = this.base(e, passo);
    const { angulo } = this.impulso(e);
    const { x, y, l, a } = b.caixa;
    this.novo({
      ...b, ...this.prender(e, b, x + l / 2, y + (pes || afunda ? a : a / 2)),
      sx2: b.sx * largura, sy2: b.sy * altura, vz: sobe, cai, giro: giro * b.lado, freio, ritmo, afunda,
      vx: leva ? Math.cos(angulo) * leva[0] : 0, vy: leva ? Math.sin(angulo) * leva[1] : 0,
    });
  }

  /** Divide o desenho em colunas e linhas, e cada pedaço sai para o seu lado. */
  partir(e, passo) {
    const { forca = 60, sobe = 70, cai = 340, giro = 9, encolhe = 0.7, empurra = 0.5 } = passo;
    let [n, m] = passo.partes;
    if (this.emUso > RESTOS.apertado) { n = Math.min(n, 2); m = Math.min(m, 2); } // muita gente caindo: pedaços maiores e em menor número
    else if (e.elite && m > 1) { n++; m++; }
    const b = this.base(e, passo);
    const { x, y, l, a } = b.caixa;
    const golpe = this.impulso(e);
    for (let j = 0; j < m; j++) {
      for (let i = 0; i < n; i++) {
        const p = this.prender(e, b, x + ((i + 0.5) * l) / n, y + ((j + 0.5) * a) / m);
        const lx = ((i + 0.5) / n - 0.5) * l * b.lado;
        const ly = ((j + 0.5) / m - 0.5) * a;
        const d = Math.hypot(lx, ly) || 1;
        const v = forca * sorte(0.6, 1.3);
        this.novo({
          ...b, ...p, corte: [i, j, n, m], dura: b.dura * sorte(0.75, 1.15), y: p.y + 6, z: 6,
          vx: (lx / d) * v + golpe.x * empurra, vy: (ly / d) * v * 0.55 + golpe.y * empurra, vz: sobe * sorte(0.5, 1.3), cai, giro: sorte(-0.5, 0.5) * giro,
          sx2: b.sx * encolhe, sy2: b.sy * encolhe,
        });
      }
    }
  }

  /** Corta o corpo em faixas deitadas, que escorregam para os lados e somem de cima para baixo. */
  fatiar(e, passo) {
    const { faixas: n, entre, desliza } = passo;
    const b = this.base(e, passo);
    const { x, y, l, a } = b.caixa;
    for (let j = 0; j < n; j++) this.novo({ ...b, ...this.prender(e, b, x + l / 2, y + ((j + 0.5) * a) / n), corte: [0, j, 1, n], dura: b.dura + j * entre, vx: j % 2 ? desliza : -desliza });
  }

  novo(dados) {
    const c = this.lista[this.vez]; // sem lugar, sai o mais velho
    this.vez = (this.vez + 1) % this.lista.length;
    if (c.t < 0) this.emUso++;
    Object.assign(c, VAZIO, dados, { t: 0 });
    c.s.setTexture(c.textura, c.quadro).setCrop().setOrigin(c.ox, c.oy).setDepth(c.camada).setVisible(false);
    if (!c.corte) return;
    const [i, j, n, m] = c.corte;
    const { x, y, l, a } = c.caixa;
    const de = Math.floor((i * l) / n);
    const topo = Math.floor((j * a) / m);
    c.s.setCrop(x + de, y + topo, Math.floor(((i + 1) * l) / n) - de, Math.floor(((j + 1) * a) / m) - topo);
  }

  soltar(c) {
    c.t = -1;
    c.s.setVisible(false);
    this.emUso--;
  }

  avancar(dt) {
    this.noQuadro = 0;
    if (!this.emUso) return;
    for (const c of this.lista) {
      if (c.t < 0) continue;
      if (c.espera > 0 && (c.espera -= dt) > 0) continue;
      if ((c.t += dt) >= c.dura) { this.soltar(c); continue; }
      if (c.freio) { const k = Math.exp(-c.freio * dt); c.vx *= k; c.vy *= k; }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.z += c.vz * dt;
      c.vz -= c.cai * dt;
      c.a += c.giro * dt;
      if (c.cai <= 0 || c.z >= 0) continue;
      c.z = 0;
      c.vz *= -0.3;
      c.vx *= 0.5;
      c.vy *= 0.5;
      c.giro *= 0.4;
    }
  }

  desenhar() {
    if (!this.emUso) return;
    const modos = { cheio: Phaser.TintModes.FILL, luz: Phaser.TintModes.SCREEN, tinge: Phaser.TintModes.MULTIPLY };
    for (const c of this.lista) {
      if (c.t < 0) continue;
      const { s } = c;
      if (c.espera > 0) { s.setVisible(false); continue; }
      const f = c.t / c.dura;
      const k = c.ritmo ? RITMOS[c.ritmo](f) : f;
      const sy = c.sy + (c.sy2 - c.sy) * k;
      s.setScale((c.sx + (c.sx2 - c.sx) * k) * c.lado, sy).setRotation(c.a % TAU).setTintMode(modos[c.modo])
        .setTint(Array.isArray(c.tinta) ? c.tinta[Math.min(c.tinta.length - 1, Math.floor(f * c.tinta.length))] : c.tinta ?? 0xffffff)
        .setVisible(c.firme || c.dura - c.t > PISCA || Math.floor(c.t * 40) % 2 === 0);
      const { y, a, L } = c.caixa;
      s.setPosition(Math.round(c.x), Math.round(c.y - c.z + (c.afunda ? a * sy * f : 0)));
      if (c.afunda) s.setCrop(0, 0, L, y + Math.ceil(a * (1 - f))); // o que passou da linha do chão some
    }
  }

  limpar() { for (const c of this.lista) if (c.t >= 0) this.soltar(c); }
}
