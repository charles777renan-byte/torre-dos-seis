// Protótipos do estudo de impacto. Tudo fica neste arquivo: ele embrulha as classes do jogo, sem editar nenhuma.
// Uso, com o jogo aberto em ?teste=1:
//   const p = await import('/ferramentas/prototipos.js'); p.ligar(); p.versao.golpe = 'A';
// Cada chave aceita '' (como o jogo é hoje), 'A', 'B' ou 'C'.
import { Jogo } from '/src/cenas/Jogo.js';
import { Horda } from '/src/entidades/Horda.js';
import { Efeitos } from '/src/sistemas/efeitos.js';
import { Impacto } from '/src/sistemas/impacto.js';
import { Contraste } from '/src/sistemas/contraste.js';
import { Mundo } from '/src/sistemas/mundo.js';
import { Energia } from '/src/entidades/Energia.js';
import { TONS } from '/src/dados/impacto.js';
import { opcoes } from '/src/sistemas/opcoes.js';

export const versao = { golpe: '', morte: '', magias: '', chefe: '', nivel: '' };

const TAU = Math.PI * 2;
const { FILL, MULTIPLY, SCREEN } = Phaser.TintModes;
const ELEMENTO_DO_TOM = new Map(Object.entries(TONS).map(([e, t]) => [t.tom, e]));
const escurecer = (cor, f) => (((cor >> 16) & 255) * f << 16) | (((cor >> 8) & 255) * f << 8) | ((cor & 255) * f);
const suave = (t) => 1 - (1 - t) ** 3;

/* ---------- 1. Golpe ---------- */
// A: um branco curto por inimigo e, depois, só a cor do elemento por cima do desenho.
// B: o mesmo, e o branco corre a partir de quem bateu, como uma onda.
// C: nunca branco: o inimigo acende na cor do elemento e o rosto continua à vista.
const GOLPE = { branco: 0.05, descanso: 0.3, cor: 0.14, brancosPorVez: 10, onda: 620 };

function marcarGolpe(cena, e, ox, oy) {
  const agora = cena.efeitos.relogio;
  e.brilho = 0;
  e.pElemento = ELEMENTO_DO_TOM.get(e.tom) ?? 'luz';
  const espera = versao.golpe === 'B' ? Math.min(0.14, Math.hypot(e.x - ox, e.y - oy) / GOLPE.onda) : 0;
  e.pCorDe = agora + espera;
  e.pCorAte = agora + espera + GOLPE.cor;
  if (versao.golpe === 'C' || agora - (e.pUltimo ?? -9) < GOLPE.descanso) return;
  const brancos = cena.horda.vivos.reduce((n, o) => n + (o.vivo && o.pBrancoAte > agora ? 1 : 0), 0);
  if (versao.golpe === 'A' && brancos >= GOLPE.brancosPorVez) return;
  e.pUltimo = agora;
  e.pBrancoDe = agora + espera;
  e.pBrancoAte = agora + espera + GOLPE.branco;
}

function pintarHorda(horda) {
  const { cena } = horda;
  const agora = cena.efeitos.relogio;
  const recuar = versao.magias === 'C' ? cena.contraste.forca : 0;
  for (const e of horda.vivos) {
    if (!e.vivo || e.tipo.chefe) continue;
    if (versao.golpe && agora >= e.pBrancoDe && agora < e.pBrancoAte) e.sprite.setTintMode(FILL).setTint(0xffffff);
    else if (versao.golpe && agora >= e.pCorDe && agora < e.pCorAte) {
      const k = 1 - (agora - e.pCorDe) / GOLPE.cor;
      e.sprite.setTintMode(SCREEN).setTint(escurecer(TONS[e.pElemento].fagulhas[e.pElemento === 'fogo' ? 2 : 1], (versao.golpe === 'C' ? 1 : 0.8) * Math.sqrt(k)));
    } else if (recuar > 0 && e.sprite.tintMode === MULTIPLY && e.sprite.tintTopLeft === 0xffffff) {
      const f = 1 - 0.45 * recuar;
      e.sprite.setTint((255 * f << 16) | (255 * f << 8) | (255 * Math.min(1, f + 0.1)));
    }
  }
}

/* ---------- 2. Morte ---------- */
// A: o corpo estala e se parte em pedaços do próprio desenho.
// B: cada elemento mata do seu jeito.
// C: o corpo se fecha num ponto de luz e o cristal de mana salta dali.
const CACOS = 260;
class Restos {
  constructor(cena) {
    this.cena = cena;
    this.lista = Array.from({ length: CACOS }, () => ({ s: cena.add.image(0, 0, 'arte', 'slime_0').setVisible(false), t: -1 }));
    this.vez = 0;
    this.noQuadro = 0;
  }

  novo(dados) {
    const c = this.lista[this.vez];
    this.vez = (this.vez + 1) % CACOS;
    Object.assign(c, { t: 0, dura: 0.4, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, giro: 0, a: 0, sx: 1, sy: 1, sx2: 1, sy2: 1, freio: 0, tinta: null, modo: MULTIPLY, espera: 0, pisca: true, faixa: null, some: false }, dados);
    c.s.setTexture(c.textura ?? 'arte', c.quadro).setCrop().setOrigin(0.5).setAlpha(1).setRotation(c.a).setFlipX(Boolean(c.espelho)).setDepth(c.camada ?? 9.7).setVisible(c.espera <= 0);
    if (c.corte) {
      const [i, j, n, m] = c.corte;
      const { width: l, height: a } = c.s.frame;
      c.s.setCrop(Math.floor(i * l / n), Math.floor(j * a / m), Math.ceil(l / n), Math.ceil(a / m));
      c.s.setOrigin((c.espelho ? n - 1 - i + 0.5 : i + 0.5) / n, (j + 0.5) / m);
    }
    return c;
  }

  /** Parte o desenho em n por m. "forca" abre os pedaços para fora do centro; (bx, by) é o empurrão do golpe. */
  partir(e, quadro, n, m, { forca = 70, bx = 0, by = 0, sobe = 70, g = 340, dura = 0.5, tinta = null, modo = MULTIPLY, espera = 0, giro = 9, encolhe = 0.7, camada = 9.7 } = {}) {
    const { s } = e;
    const f = s.frame;
    for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
      const lx = ((i + 0.5) / n - 0.5) * f.width * s.scaleX;
      const ly = ((j + 0.5) / m - 0.5) * f.height * s.scaleY;
      const d = Math.hypot(lx, ly) || 1;
      const v = forca * (0.6 + Math.random() * 0.7);
      this.novo({ quadro, corte: [s.flipX ? n - 1 - i : i, j, n, m], espelho: s.flipX, x: s.x + lx, y: s.y + ly + 6, z: 6, vx: lx / d * v + bx, vy: ly / d * v * 0.55 + by, vz: sobe * (0.5 + Math.random() * 0.8), g, giro: (Math.random() - 0.5) * giro, dura: dura * (0.75 + Math.random() * 0.4), camada, tinta, modo, espera, sx: e.escala, sy: e.escala, sx2: e.escala * encolhe, sy2: e.escala * encolhe });
    }
  }

  avancar(dt) {
    this.noQuadro = 0;
    for (const c of this.lista) {
      if (c.t < 0) continue;
      if (c.espera > 0) { c.espera -= dt; if (c.espera > 0) continue; c.s.setVisible(true); }
      if ((c.t += dt) >= c.dura) { c.t = -1; c.s.setVisible(false); c.aoFim?.(); continue; }
      const f = c.t / c.dura;
      if (c.freio) { const k = Math.exp(-c.freio * dt); c.vx *= k; c.vy *= k; }
      c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.vz -= c.g * dt; c.a += c.giro * dt;
      if (c.g > 0 && c.z < 0) { c.z = 0; c.vz *= -0.3; c.vx *= 0.5; c.vy *= 0.5; c.giro *= 0.4; }
      const k = c.curva ? c.curva(f) : f;
      const { width: l, height: a } = c.s.frame;
      c.s.setPosition(Math.round(c.x), Math.round(c.y - c.z)).setRotation(c.a).setScale(c.sx + (c.sx2 - c.sx) * k, c.sy + (c.sy2 - c.sy) * k)
        .setVisible(!c.pisca || c.dura - c.t > 0.12 || Math.floor(c.t * 40) % 2 === 0);
      const tinta = Array.isArray(c.tinta) ? c.tinta[Math.min(c.tinta.length - 1, Math.floor(f * c.tinta.length))] : c.tinta;
      if (tinta !== null) c.s.setTintMode(c.modo).setTint(tinta); else c.s.setTintMode(MULTIPLY).setTint(0xffffff);
      if (c.pes) c.s.setOrigin(0.5, 1).setPosition(Math.round(c.x), Math.round(c.y + a * c.sy / 2)); // estica ou murcha com os pés no lugar
      if (c.some) c.s.setCrop(0, Math.floor(a * f), l, a); // some de cima para baixo
    }
  }

  limpar() { for (const c of this.lista) { c.t = -1; c.s.setVisible(false); } }
}

/** O jeito de cada elemento acabar com alguém. */
const FINS = {
  fogo(r, b, m) { // vira carvão e sobe em cinzas
    r.novo({ ...b, dura: 0.1, tinta: [0xfff0b0, 0xff8a2c], modo: FILL, pisca: false });
    r.partir(m, b.quadro, 4, 4, { forca: 20, sobe: 44, g: -40, dura: 0.65, tinta: [0xff7a2c, 0x7a2a14, 0x2a1618, 0x1a1016], modo: FILL, espera: 0.08, giro: 3, encolhe: 0.15 });
  },
  gelo(r, b, m) { // fica de vidro e se parte
    r.novo({ ...b, dura: 0.09, tinta: 0xdff8ff, modo: FILL, pisca: false });
    r.partir(m, b.quadro, 3, 3, { forca: 95, sobe: 90, dura: 0.55, tinta: 0x5aa8d8, modo: SCREEN, espera: 0.08, giro: 14 });
  },
  raio(r, b, m) { // pisca em negativo e racha ao meio
    r.novo({ ...b, dura: 0.16, tinta: [0xffffff, 0x18102c, 0xfff07a, 0x18102c, 0xffffff], modo: FILL, pisca: false });
    r.partir(m, b.quadro, 2, 1, { forca: 150, sobe: 40, dura: 0.32, tinta: [0xfff07a, 0x4a4030, 0x241c28], modo: FILL, espera: 0.15, giro: 5 });
  },
  vento(r, b, m, a) { // é levado, girando
    r.novo({ ...b, dura: 0.6, vx: Math.cos(a) * 240, vy: Math.sin(a) * 170, vz: 130, g: 260, z: 0, giro: 22, sx2: b.sx * 0.25, sy2: b.sy * 0.25, freio: 1.2 });
  },
  sombra(r, b) { // o chão o engole
    r.novo({ ...b, dura: 0.42, tinta: [0xb070ff, 0x4a2488, 0x2a1450, 0x160c2c], modo: FILL, some: true, vy: 34, sx2: b.sx * 1.15, pisca: false, camada: 9.5 });
  },
  luz(r, b) { // afina e sobe num fio de luz
    r.novo({ ...b, dura: 0.34, tinta: [0xffffff, 0xfff4c0, 0xffd35c], modo: FILL, sx2: b.sx * 0.06, sy2: b.sy * 3.2, pes: true, curva: (f) => f * f, pisca: false, camada: 12 });
  },
  terra(r, b, m) { // é esmagado
    r.novo({ ...b, dura: 0.3, tinta: [0xffffff, 0x8b8791, 0x5d5a6b], modo: MULTIPLY, sx2: b.sx * 1.7, sy2: b.sy * 0.12, pes: true, curva: (f) => Math.min(1, f * 4) });
    r.partir(m, b.quadro, 3, 2, { forca: 60, sobe: 80, dura: 0.45, tinta: 0x9a948c, espera: 0.05, encolhe: 0.4 });
  },
  agua(r, b) { // derrete numa poça
    r.novo({ ...b, dura: 0.45, tinta: [0xeaf6ff, 0x5a94ff, 0x2c58c0], modo: FILL, sx2: b.sx * 1.5, sy2: b.sy * 0.1, pes: true, curva: suave, pisca: false });
  },
  sangue(r, b, m) { // escurece e se desfaz em gotas
    r.novo({ ...b, dura: 0.1, tinta: 0xcc3c58, modo: FILL, pisca: false });
    r.partir(m, b.quadro, 3, 3, { forca: 60, sobe: 60, g: 420, dura: 0.45, tinta: [0xcc3c58, 0x941a3c, 0x5c1030], modo: FILL, espera: 0.08, encolhe: 0.25 });
  },
  tempo(r, b) { // para, perde a cor e se apaga em partes
    r.novo({ ...b, dura: 0.22, tinta: 0x98a4c0, modo: FILL, pisca: false, sx2: b.sx, sy2: b.sy });
    for (let j = 0; j < 4; j++) r.novo({ ...b, corte: [0, j, 1, 4], y: b.y + ((j + 0.5) / 4 - 0.5) * r.alturaDe(b), dura: 0.12 + j * 0.05, espera: 0.21, tinta: 0xd4def4, modo: FILL, vx: j % 2 ? 60 : -60 });
  },
};
Restos.prototype.alturaDe = function alturaDe(b) { return this.cena.textures.get('arte').get(b.quadro).height * b.sy; };

function morrer(efeitos, e) {
  const { cena } = efeitos;
  const r = cena.pRestos;
  const { sprite: s } = e;
  r.noQuadro++;
  const muitos = r.noQuadro > 14; // a horda inteira de uma vez: só o estalo
  const quadro = s.frame.name;
  const m = { s, escala: e.escala };
  const b = { quadro, espelho: s.flipX, x: s.x, y: s.y, sx: e.escala, sy: e.escala, sx2: e.escala, sy2: e.escala };
  const imp = Math.hypot(e.kx, e.ky);
  const f = Math.min(1, 160 / (imp || 1));
  const a = imp > 5 ? Math.atan2(e.ky, e.kx) : Math.random() * TAU;
  const { jogador } = cena;
  if (Math.abs(e.x - jogador.x) > 350 || Math.abs(e.y - jogador.y) > 210) return;
  if (versao.morte === 'A') {
    r.novo({ ...b, dura: 0.06, tinta: 0xffffff, modo: FILL, sx: e.escala * 1.1, sy: e.escala * 1.1, sx2: e.escala * 1.35, sy2: e.escala * 1.35, pisca: false, camada: 9.9 });
    const n = muitos ? 2 : e.elite ? 4 : 3;
    r.partir(m, quadro, n, muitos ? 1 : n, { forca: 85, bx: e.kx * f * 0.9, by: e.ky * f * 0.7, sobe: 95, dura: 0.55, espera: 0.05 });
  } else if (versao.morte === 'B') {
    if (muitos) r.novo({ ...b, dura: 0.12, tinta: TONS[e.pElemento ?? 'luz'].tom, modo: FILL, sx2: e.escala * 0.2, sy2: e.escala * 0.2, pisca: false });
    else FINS[e.pElemento ?? ELEMENTO_DO_TOM.get(e.tom) ?? 'luz'](r, b, m, a);
  } else {
    r.novo({ ...b, dura: 0.16, tinta: [0xffffff, 0xc8fbff, 0x6fe8f0], modo: FILL, sx: e.escala * 1.1, sy: e.escala * 1.1, sx2: 0.05, sy2: 0.05, curva: (q) => q * q, pisca: false, camada: 9.9 });
    if (!muitos) for (let i = 0; i < 4; i++) r.novo({ quadro: 'ponto', x: s.x + Math.cos(i * TAU / 4 + 0.78) * 14, y: s.y + Math.sin(i * TAU / 4 + 0.78) * 14, vx: -Math.cos(i * TAU / 4 + 0.78) * 90, vy: -Math.sin(i * TAU / 4 + 0.78) * 90, dura: 0.16, sx: 2, sy: 2, tinta: 0xaef6ff, modo: FILL, pisca: false });
  }
}

/* ---------- 4 e 5. Queda do chefe e subida de nível ---------- */
// As cartas esperam a cena acabar. É só isso que a versão A do chefe muda.
const CENA_DO_CHEFE = { A: 1.5, B: 1.75, C: 2.1 };
const CENA_DO_NIVEL = { A: 0.45, B: 0.5, C: 0.6 };

class Cenas {
  constructor(cena) {
    this.cena = cena;
    this.veu = cena.add.rectangle(0, 0, 900, 600, 0x0a0a18).setScrollFactor(1).setDepth(17.1).setVisible(false);
    this.raios = cena.add.graphics().setDepth(17.2);
    this.corpo = cena.add.image(0, 0, 'arte', 'slime_0').setDepth(17.3).setVisible(false);
    this.frente = cena.add.graphics().setDepth(17.6);
    this.chao = cena.add.graphics().setDepth(17.05); // acima da horda e do contraste, atrás do herói
    this.t = -1;
    this.nivel = -1;
  }

  get ocupada() { return this.t >= 0 || this.nivel >= 0; }

  chefe(e) {
    const { cena } = this;
    this.v = versao.chefe;
    this.t = 0;
    this.fim = CENA_DO_CHEFE[this.v];
    this.onda = 0;
    this.estourou = false;
    this.onde = { x: e.sprite.x, y: e.sprite.y, pe: e.y };
    this.escala = e.escala;
    cena.ferirAntes ??= cena.jogador.ferir;
    if (this.v === 'A') { cena.desacelerar(0.55, 0.3); return; }
    for (const q of cena.efeitos.quedas) if (q.t >= 0 && Math.hypot(q.x - e.sprite.x, q.y - e.sprite.y) < 4) { q.t = -1; q.sprite.setVisible(false); } // o corpo agora é nosso
    for (const x of cena.efeitos.explosoes) { x.t = -1; x.sprite.setVisible(false); }
    this.corpo.setTexture(e.sprite.texture.key, e.sprite.frame.name).setFlipX(e.sprite.flipX).setCrop().setScale(e.escala).setPosition(this.onde.x, this.onde.y).setTintMode(FILL).setTint(0xffffff).setAlpha(1).setVisible(true);
    cena.efeitos.congelar(110);
    cena.efeitos.tremer(5, 200);
  }

  subir() {
    this.nivel = 0;
    this.vn = versao.nivel;
    this.varreu = 0;
    this.cristais = Array.from({ length: 14 }, (_, i) => ({ a: i / 14 * TAU, r: 70 + (i % 3) * 16 }));
  }

  avancar(dt) {
    const { cena } = this;
    if (this.t >= 0) {
      this.t += dt;
      const estouro = this.v === 'B' ? 0.75 : 0.95;
      if (this.v !== 'A' && !this.estourou && this.t >= estouro) this.estourar();
      if (this.estourou || (this.v === 'A' && this.t > 0.5)) this.varrer(dt);
      if (this.t >= this.fim) { this.t = -1; this.corpo.setVisible(false); this.veu.setVisible(false); this.raios.clear(); this.frente.clear(); cena.pVencer?.(); cena.pVencer = null; }
    }
    if (this.nivel >= 0) {
      this.nivel += dt;
      const { jogador } = cena;
      const fim = CENA_DO_NIVEL[this.vn];
      if (this.vn !== 'A') {
        const raio = suave(Math.min(1, this.nivel / (fim * 0.8))) * 125;
        for (const e of cena.horda.vivos) { // a onda abre espaço
          if (!e.vivo || e.elite || e.tipo.chefe) continue;
          const dx = e.x - jogador.x; const dy = e.y - jogador.y; const d = Math.hypot(dx, dy) || 1;
          if (d < raio && d >= this.varreu - 12) { const f = 210 * (1 - e.firmeza) / d; e.kx = dx * f; e.ky = dy * f; e.pElemento = 'luz'; e.pCorDe = cena.efeitos.relogio; e.pCorAte = cena.efeitos.relogio + 0.14; }
        }
        this.varreu = raio;
      }
      if (this.nivel >= fim) { this.nivel = -1; this.frente.clear(); this.chao.clear(); }
    }
  }

  estourar() {
    const { cena, corpo, onde } = this;
    this.estourou = true;
    corpo.setVisible(false);
    const e = { s: corpo, escala: this.escala };
    if (this.v === 'B') cena.pRestos.partir(e, corpo.frame.name, 6, 6, { camada: 17.4, forca: 190, sobe: 150, g: 330, dura: 1, giro: 12 });
    cena.efeitos.anim('anel_luz', 6, onde.x, onde.y, { escala: 4, duracao: 0.4, camada: 17.4, eco: false });
    cena.efeitos.luz.explode(50, onde.x, onde.y);
    cena.efeitos.tremer(7, 380);
    cena.efeitos.marcar('fogo', onde.x, onde.pe, 80);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; cena.pRestos.novo({ quadro: `cristal_${i % 3}`, x: onde.x, y: onde.pe, z: 10, vx: Math.cos(a) * (60 + i % 4 * 32), vy: Math.sin(a) * (38 + i % 4 * 20), vz: 190 + i % 5 * 26, g: 520, dura: 1, sx: 1, sy: 1, pisca: false, camada: 17.5 }); }
  }

  /** A luz corre do lugar da queda para fora e leva a horda. */
  varrer(dt) {
    const { cena, onde } = this;
    const antes = this.onda;
    this.onda += 470 * dt;
    for (const e of cena.horda.vivos) {
      if (!e.vivo || e.tipo.chefe) continue;
      const d = Math.hypot(e.x - onde.x, e.y - onde.pe);
      if (d >= this.onda || d < antes - 30) continue;
      e.pElemento = 'luz';
      const f = 150 / (d || 1);
      e.kx = (e.x - onde.x) * f; e.ky = (e.y - onde.pe) * f;
      e.vivo = false;
      const v = versao.morte; versao.morte = this.v === 'C' ? 'B' : 'A';
      cena.efeitos.queda(e);
      versao.morte = v;
      e.sprite.setVisible(false);
    }
  }

  desenhar() {
    const g = this.frente.clear();
    const r = this.raios.clear();
    this.chao.clear();
    if (this.t >= 0) this.desenharChefe(r, g);
    if (this.nivel >= 0) this.desenharNivel(g);
  }

  desenharChefe(r, g) {
    const { cena, t, onde, corpo } = this;
    const { x, y } = onde;
    if (this.v === 'A') { if (this.onda) this.anel(g, x, onde.pe, this.onda); return; }
    const estouro = this.v === 'B' ? 0.75 : 0.95;
    const antes = Math.min(1, t / estouro);
    const depois = Math.max(0, t - estouro);
    this.veu.setPosition(cena.jogador.x, cena.jogador.y).setVisible(true).setAlpha(this.estourou ? Math.max(0, 0.72 - depois * 1.6) : Math.min(0.72, t * 5));
    if (!this.estourou) {
      corpo.setPosition(Math.round(x + (Math.random() - 0.5) * 5 * antes), Math.round(y - (this.v === 'C' ? antes * antes * 26 : 0)));
      if (this.v === 'B') { // rachaduras de luz que se multiplicam
        const n = 3 + Math.floor(antes * 9);
        for (let i = 0; i < n; i++) {
          const a = i * 2.399 + t * 0.7;
          const alc = (60 + 330 * antes) * (0.7 + (i * 37 % 10) / 18);
          const larg = 0.03 + 0.05 * antes;
          r.fillStyle(i % 3 ? 0xffd35c : 0xffffff, 0.9).fillTriangle(x, y, x + Math.cos(a - larg) * alc, y + Math.sin(a - larg) * alc, x + Math.cos(a + larg) * alc, y + Math.sin(a + larg) * alc);
        }
        corpo.setTint(t < 0.12 ? 0xffffff : Math.floor(t * 24) % 2 ? 0xffffff : 0xffe9a8);
      } else { // coluna que desce do céu
        const l = Math.round(10 + 62 * suave(antes));
        for (const [k, cor, al] of [[1.35, 0xffb03c, 0.35], [1, 0xffd35c, 0.75], [0.62, 0xfff2b0, 0.95], [0.3, 0xffffff, 1]]) r.fillStyle(cor, al).fillRect(Math.round(x - l * k), y - 420, Math.round(l * k * 2), 420 + (onde.pe - y) + 14);
        r.fillStyle(0xffd35c, 0.8).fillEllipse(x, onde.pe + 14, l * 2.6, l * 0.7);
        corpo.setTint(0x3a2410);
        const f = corpo.frame.height;
        const some = Math.max(0, (antes - 0.35) / 0.65);
        corpo.setCrop(0, 0, corpo.frame.realWidth, Math.max(1, Math.round(f * (1 - some))));
        if (Math.random() < 0.9) cena.pRestos.novo({ quadro: 'ponto', x: x + (Math.random() - 0.5) * corpo.displayWidth * 0.8, y: corpo.y + (0.5 - some) * corpo.displayHeight, vy: -150, dura: 0.5, sx: 3, sy: 3, sx2: 1, sy2: 1, tinta: [0xffffff, 0xffd35c], modo: FILL, camada: 17.5, pisca: false });
      }
      return;
    }
    if (opcoes.claroes && depois < 0.12) g.fillStyle(0xfff6dc, 0.85 * (1 - depois / 0.12)).fillCircle(x, y, 90 + depois * 1600);
    if (this.v === 'C') { const l = Math.round(72 * Math.max(0, 1 - depois / 0.5)); if (l > 1) r.fillStyle(0xffd35c, 0.8).fillRect(x - l, y - 420, l * 2, 420 + 40).fillStyle(0xffffff, 1).fillRect(x - Math.round(l * 0.4), y - 420, Math.round(l * 0.8), 420 + 40); }
    this.anel(g, x, onde.pe, this.onda);
  }

  anel(g, x, y, raio) {
    const f = Math.max(0, 1 - raio / 420);
    if (f <= 0) return;
    g.lineStyle(Math.round(3 + 9 * f), 0xffd35c, 0.8).strokeEllipse(x, y, raio * 2, raio * 1.5);
    g.lineStyle(Math.round(1 + 4 * f), 0xffffff, 1).strokeEllipse(x, y, raio * 2 + 4, raio * 1.5 + 4);
  }

  desenharNivel(g) {
    const { cena: { jogador }, nivel: t, vn } = this;
    const fim = CENA_DO_NIVEL[vn];
    const f = t / fim;
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y) + 8;
    const c = this.chao;
    if (vn !== 'B') {
      const l = Math.round(24 * Math.sin(Math.PI * Math.min(1, 0.15 + f * 0.85)));
      const alto = Math.round(230 * suave(Math.min(1, f * 2.4)));
      for (const [k, cor, al] of [[1.5, 0xffd35c, 0.3], [1, 0xffe9a8, 0.55], [0.5, 0xffffff, 0.8]]) c.fillStyle(cor, al).fillRect(Math.round(x - l * k), y - alto, Math.round(l * k * 2), alto);
      c.fillStyle(0xffd35c, 0.55).fillEllipse(x, y, l * 4.2, l * 1.5);
      for (let i = 0; i < 9; i++) { const u = (i * 0.37 + t * 2.2) % 1; g.fillStyle(0xffffff, 1).fillRect(Math.round(x + Math.sin(i * 2.4) * l * 1.3), Math.round(y - u * alto * 0.7), 2, 5); }
    }
    if (vn !== 'A') {
      const raio = suave(Math.min(1, f / 0.8)) * 125;
      const k = Math.max(0, 1 - f);
      c.lineStyle(Math.round(2 + 10 * k), 0xffd35c, 0.75).strokeEllipse(x, y, raio * 2, raio * 1.5);
      c.lineStyle(Math.round(1 + 4 * k), 0xffffff, 1).strokeEllipse(x, y, raio * 2 + 3, raio * 1.5 + 3);
    }
    if (vn === 'C') for (const q of this.cristais) {
      const r = q.r * (1 - suave(Math.min(1, f * 1.3)));
      const a = q.a + f * 7;
      const px = Math.round(x + Math.cos(a) * r); const py = Math.round(y - 14 + Math.sin(a) * r * 0.75);
      g.fillStyle(0xffffff, 1).fillRect(px - 1, py - 3, 3, 7).fillStyle(0x6fe8f0, 1).fillRect(px - 2, py - 2, 5, 5).fillStyle(0xffffff, 1).fillRect(px - 1, py - 1, 1, 2);
    }
  }
}

/* ---------- Encaixe ---------- */
let ligado = false;
export function ligar() {
  if (ligado) return versao;
  ligado = true;
  const embrulhar = (classe, nome, novo) => { const velho = classe.prototype[nome]; classe.prototype[nome] = function embrulho(...a) { return novo.call(this, velho.bind(this), ...a); }; };

  embrulhar(Jogo, 'create', function criar(velho, ...a) { this.pRestos = this.pCenas = null; velho(...a); if (versao.semAvisos) this.mundo.avisar = () => {}; this.pRestos = new Restos(this); this.pCenas = new Cenas(this); });
  embrulhar(Jogo, 'danificar', function ferir(velho, e, dano, fonte, ox, oy, ...mais) {
    const vivo = e.vivo && !e.intocavel && !e.escudo;
    velho(e, dano, fonte, ox, oy, ...mais);
    if (vivo && versao.golpe && !e.tipo.chefe) marcarGolpe(this, e, ox, oy);
  });
  embrulhar(Impacto, 'acertar', function acertar(velho, e, ...a) { velho(e, ...a); e.pElemento = ELEMENTO_DO_TOM.get(e.tom); });
  embrulhar(Horda, 'criar', function criar(velho, ...a) { const e = velho(...a); if (e) Object.assign(e, { pBrancoDe: 0, pBrancoAte: 0, pCorDe: 0, pCorAte: 0, pUltimo: -9, pElemento: null }); return e; });
  embrulhar(Horda, 'desenhar', function desenhar(velho) { velho(); if (versao.golpe || versao.magias === 'C') pintarHorda(this); });

  embrulhar(Efeitos, 'queda', function queda(velho, e, parado) { if (!versao.morte || parado || e.tipo.chefe) velho(e, parado); else morrer(this, e); });
  embrulhar(Efeitos, 'avancar', function avancar(velho, dt) { velho(dt); this.cena.pRestos?.avancar(dt); this.cena.pCenas?.avancar(dt); });
  embrulhar(Efeitos, 'desenhar', function desenhar(velho) { velho(); this.cena.pCenas?.desenhar(); });
  embrulhar(Efeitos, 'limpar', function limpar(velho) { velho(); this.cena.pRestos?.limpar(); });

  // C da morte: o cristal salta do ponto de luz, um instante depois.
  embrulhar(Energia, 'soltar', function soltar(velho, x, y, valor) { velho(x, y, valor); this.ativos[this.ativos.length - 1].pNasce = versao.morte === 'C' ? 0 : 9; });
  embrulhar(Energia, 'desenhar', function desenhar(velho, tempo) {
    velho(tempo);
    if (versao.morte !== 'C') return;
    for (const c of this.ativos) {
      if (c.pNasce > 0.55) { if (c.pGrande) { c.sprite.setScale(1); c.pGrande = false; } continue; }
      c.pNasce += 1 / 60;
      const f = Math.max(0, (c.pNasce - 0.12) / 0.4);
      c.pGrande = true;
      c.sprite.setVisible(c.pNasce > 0.12).setScale(f < 0.35 ? 2 : 1).setY(Math.round(c.y - 26 * Math.sin(Math.PI * Math.min(1, f))));
    }
  });

  // Magias em tela cheia.
  embrulhar(Contraste, 'desenhar', function desenhar(velho) {
    velho();
    const v = versao.magias;
    this.frente.setDepth(v === 'B' ? 9.3 : 12.9); // B: as magias passam por baixo da horda
    if (!v || !this.filtro || !this.filtro.active) return;
    const k = this.forca;
    // O que é claro continua inteiro; o miolo escuro e médio fica leve.
    const [fixo, luz, corte] = v === 'B' ? [0.62, 0.13, 0] : [0.22, 0.3, 0.2];
    const m = (a) => a * k;
    this.filtro.colorMatrix.set([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, m(luz), m(luz), m(luz), 1 - (1 - fixo) * k, -m(corte)]);
  });

  // As cartas esperam a cena.
  embrulhar(Jogo, 'abrirCartas', function abrir(velho, inicial = false) {
    const c = this.pCenas;
    if (c?.ocupada) return undefined;
    if (!inicial && versao.nivel && this.niveisPendentes > 0 && !this.pSubiu) { this.pSubiu = true; c.subir(); return undefined; }
    this.pSubiu = false;
    return velho(inicial);
  });
  embrulhar(Mundo, 'derrotarChefe', function cair(velho, e) { velho(e); if (versao.chefe) this.cena.pCenas.chefe(e); });
  embrulhar(Mundo, 'vencerAndar', function vencer(velho) { // a horda não some de uma vez: a onda de luz a leva
    if (!versao.chefe || !this.cena.pCenas.ocupada) { velho(); return; }
    const { caiu } = this;
    this.caiu = null;
    this.vencido = true;
    this.cena.perigos.lista.length = 0;
    this.cena.pVencer = () => { this.caiu = caiu; };
  });
  return versao;
}
