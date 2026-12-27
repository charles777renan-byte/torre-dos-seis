import { EFEITOS } from '../dados/equipamentos.js';
import { manaDoNivel } from '../sistemas/niveis.js';
import { tocar } from '../sistemas/som.js';
import { PecaRara } from './PecaRara.js';

const { sin, cos, atan2, hypot, floor, round, min, max, PI } = Math;
const TAU = PI * 2;

// ---------- Cajado Estelar ----------

const NOITE = 0x141a4e;
const NOITE_CLARA = 0x2c3a96;
const LINHA = 0xb9c4ff;
const BRANCO = 0xffffff;
const OURO = 0xfff2b0;
const PONTOS_DE_CEU = 26;

/** O ponto está dentro do desenho? "pontos" vem em volta do meio, na ordem dos ângulos. */
export function dentroDoDesenho(x, y, pontos) {
  let dentro = false;
  for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {
    const a = pontos[i];
    const b = pontos[j];
    if ((a.y > y) !== (b.y > y) && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) dentro = !dentro;
  }
  return dentro;
}

export class CajadoEstelar extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'estelar');
    const { estrelas } = this.d;
    this.abates = 0;
    this.espera = 0;
    this.n = 0;
    this.t = -1; // desde que o desenho começou a se ligar
    this.queimou = false;
    this.meio = { x: 0, y: 0, raio: 0 };
    this.estrelas = Array.from({ length: estrelas }, (_, i) => ({ x: 0, y: 0, a: 0, nasceu: 0, sprite: this.imagem('estrela_viva', 12.3), i }));
    this.ordem = [];
    this.largos = Array.from({ length: estrelas }, () => ({ x: 0, y: 0 })); // o desenho com a folga: é ele que fere
    this.caem = Array.from({ length: estrelas }, () => ({ t: -1, x: 0, y: 0 }));
    this.chao = cena.add.graphics().setDepth(9.2);
    this.fio = cena.add.graphics().setDepth(12.2);
  }

  aoAbater(e) {
    const { d, cena: { jogador, estado } } = this;
    if (this.t >= 0) return;
    this.abates++;
    if (this.abates < d.abates || this.espera > 0 || this.n >= d.estrelas) return;
    if (hypot(e.x - jogador.x, e.y - jogador.y) > d.alcance) return;
    // Longe umas das outras, para o desenho ser grande. Quem cai em cima de uma estrela deixa a vez para o próximo.
    for (let i = 0; i < this.n; i++) if (hypot(e.x - this.estrelas[i].x, e.y - this.estrelas[i].y) < d.vao) return;
    this.abates = 0;
    this.espera = d.entre;
    const s = this.estrelas[this.n++];
    s.x = e.x;
    s.y = e.y;
    s.nasceu = estado.tempo;
    this.cena.efeitos.fagulhas('luz', 5, e.x, e.y, 80);
    tocar('estrelaAcende', { x: e.x, y: e.y, tom: 1 + this.n * 0.07 });
    if (this.n >= d.estrelas) this.ligar();
  }

  ligar() {
    const { meio, estrelas, d } = this;
    meio.x = meio.y = 0;
    for (const s of estrelas) { meio.x += s.x / estrelas.length; meio.y += s.y / estrelas.length; }
    meio.raio = 0;
    for (const s of estrelas) { s.a = atan2(s.y - meio.y, s.x - meio.x); meio.raio = max(meio.raio, hypot(s.x - meio.x, s.y - meio.y) + d.folga); }
    this.ordem = [...estrelas].sort((a, b) => a.a - b.a);
    this.ordem.forEach((s, i) => { this.largos[i].x = s.x + cos(s.a) * d.folga; this.largos[i].y = s.y + sin(s.a) * d.folga; });
    this.t = 0;
    this.queimou = false;
    tocar('constelacao', meio);
  }

  queimar() {
    const { cena, d, meio, largos } = this;
    this.queimou = true;
    this.ferir((fn) => cena.horda.noCirculo(meio.x, meio.y, meio.raio, fn), this.dano, meio.x, meio.y, d.empurrao, (e) => dentroDoDesenho(e.x, e.y, largos));
    cena.efeitos.tremer(2, 140);
    for (const s of this.ordem) cena.efeitos.fagulhas('luz', 3, s.x, s.y, 120);
    if (!this.dom.segunda) return;
    this.ordem.forEach((s, i) => { const c = this.caem[i]; c.t = 0.05 + i * d.intervalo; c.x = s.x; c.y = s.y; });
  }

  avancar(dt) {
    const { d, cena } = this;
    this.espera -= dt;
    for (const c of this.caem) {
      if (c.t < 0 || (c.t -= dt) > 0) continue;
      c.t = -1;
      const raio = d.raioDaCadente * cena.atuais.area;
      cena.efeitos.anim('estrela_cai', 7, c.x, c.y - 44, { escala: raio / 34, duracao: 0.42, camada: 16, eco: false });
      this.ferir((fn) => cena.horda.noCirculo(c.x, c.y, raio, fn), this.dano * d.parteDaCadente, c.x, c.y, 60);
      tocar('estrelaCai', c);
    }
    if (this.t >= 0) {
      this.t += dt;
      if (!this.queimou && this.t >= d.liga) this.queimar();
      if (this.t >= d.liga + d.some) this.apagar();
      return;
    }
    // As que ficaram para trás se apagam: o desenho é sempre perto de você.
    const { jogador } = cena;
    for (let i = this.n - 1; i >= 0; i--) {
      const s = this.estrelas[i];
      if (hypot(s.x - jogador.x, s.y - jogador.y) <= d.solta) continue;
      s.sprite.setVisible(false);
      this.estrelas.push(...this.estrelas.splice(i, 1));
      this.n--;
    }
  }

  apagar() {
    this.t = -1;
    this.n = 0;
    this.abates = 0;
    for (const s of this.estrelas) s.sprite.setVisible(false);
  }

  limpar() { this.apagar(); for (const c of this.caem) c.t = -1; }

  desenhar(tempo) {
    const { d, n, estrelas } = this;
    const g = this.chao.clear();
    const f = this.fio.clear();
    for (let i = 0; i < n; i++) {
      const s = estrelas[i];
      const nova = min(1, (tempo - s.nasceu) / 0.2);
      s.sprite.setPosition(round(s.x), round(s.y - (1 - nova) * 26)).setFrame(floor(tempo * 7 + i) % 4).setScale(this.t >= 0 ? 1.4 : 1).setVisible(true);
    }
    if (this.t < 0) return;
    const { ordem, meio } = this;
    const total = ordem.length;
    const acaba = this.t - d.liga; // positivo depois da queima
    if (acaba >= 0) {
      // Um pedaço do céu no chão: clarão, noite, e some aos pedaços.
      const clarao = acaba < 0.07;
      for (let i = 0; i < total; i++) {
        if (acaba > d.some * 0.55 && (i + floor(acaba * 22)) % 2) continue;
        const a = this.largos[i];
        const b = this.largos[(i + 1) % total];
        g.fillStyle(clarao ? BRANCO : i % 2 ? NOITE : NOITE_CLARA, clarao ? 0.75 : 0.62).fillTriangle(meio.x, meio.y, a.x, a.y, b.x, b.y);
      }
      for (let k = 0; k < PONTOS_DE_CEU; k++) {
        const a = this.largos[k % total];
        const b = this.largos[(k + 1) % total];
        const u = (k * 0.618) % 1;
        const v = ((k * 0.377) % 1) * 0.9;
        const [x, y] = [meio.x + (a.x + (b.x - a.x) * u - meio.x) * v, meio.y + (a.y + (b.y - a.y) * u - meio.y) * v];
        if ((k + floor(tempo * 12)) % 3) g.fillStyle(k % 4 ? LINHA : OURO, 1).fillRect(round(x), round(y), k % 5 ? 2 : 3, k % 5 ? 2 : 3);
      }
    }
    // As linhas correm de estrela em estrela, e uma cruza o meio.
    const corre = min(1, this.t / (d.liga * 0.85)) * total;
    for (let i = 0; i < total; i++) {
      const parte = max(0, min(1, corre - i));
      if (!parte || (acaba > d.some * 0.5 && (i + floor(acaba * 26)) % 2)) continue;
      const a = ordem[i];
      const b = ordem[(i + 1) % total];
      const [x, y] = [a.x + (b.x - a.x) * parte, a.y + (b.y - a.y) * parte];
      f.lineStyle(5, NOITE_CLARA, 0.55).lineBetween(a.x, a.y, x, y);
      f.lineStyle(acaba >= 0 ? 3 : 2, acaba >= 0 ? BRANCO : LINHA, 1).lineBetween(a.x, a.y, x, y);
      if (parte < 1) f.fillStyle(OURO, 1).fillRect(round(x) - 2, round(y) - 2, 5, 5);
    }
  }
}

// ---------- Manto Desmedido ----------

const CRESCE = 0.28;
const ENCOLHE = 0.16;

export class MantoDesmedido extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'desmedido');
    this.abates = 0;
    this.espera = 0;
    this.t = 0; // segundos que faltam do seu tamanho grande
    this.idade = 0;
    this.andou = 0;
    this.pe = 1;
    this.escala = 1;
  }

  get grande() { return this.t > 0; }

  aoAbater() {
    if (this.t > 0 || this.espera > 0 || ++this.abates < this.d.abates) return;
    const { cena, d } = this;
    this.abates = 0;
    this.t = d.dura;
    this.idade = 0;
    this.andou = 0;
    cena.efeitos.anim('anel_luz', 6, cena.jogador.x, cena.jogador.y, { escala: 2.2, duracao: 0.35, camada: 19 });
    cena.efeitos.tremer(3, 220);
    tocar('ficaEnorme');
  }

  /** Um comum encostou em você: de perto do chão, ele nem alcança. */
  atropela() { return this.t > 0; }

  avancar(dt) {
    const { cena, d } = this;
    const { jogador } = cena;
    if (this.t <= 0) { this.espera -= dt; this.escala = max(1, this.escala - (dt / ENCOLHE) * (d.vezes - 1)); return; }
    this.t -= dt;
    this.idade += dt;
    const c = min(1, this.idade / CRESCE);
    this.escala = 1 + (d.vezes - 1) * (c < 1 ? c * (1.35 - 0.35 * c) : 1); // passa um pouco do tamanho e assenta
    if (this.t <= 0) { this.encolher(); return; }
    this.andou += jogador.andado;
    if (this.andou < d.passo) return;
    this.andou = 0;
    this.pe = -this.pe;
    const raio = d.raio * cena.atuais.area;
    const [x, y] = [jogador.x + this.pe * 9, jogador.y + 8];
    cena.efeitos.anim('batida', 5, x, y, { escala: raio / 34, duracao: 0.26, camada: 9 });
    cena.efeitos.tremer(1.5, 80);
    tocar('passoEnorme', { x, y });
    this.ferir((fn) => cena.horda.noCirculo(x, y, raio, fn), this.dano, x, y, d.empurrao);
  }

  encolher() {
    const { cena, d, dom } = this;
    const { x, y } = cena.jogador;
    this.t = 0;
    this.espera = d.espera;
    if (!dom.segunda) { tocar('pena'); return; }
    const raio = d.raioDaQueda * cena.atuais.area;
    cena.efeitos.anim('batida', 5, x, y + 8, { escala: raio / 30, duracao: 0.36, camada: 9 });
    cena.efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.34, camada: 13 });
    cena.efeitos.tremer(5, 300);
    tocar('caiEnorme', { x, y });
    this.ferir((fn) => cena.horda.noCirculo(x, y, raio, fn), this.dano * d.parteDaQueda, x, y, d.empurraoDaQueda);
  }

  limpar() { if (this.t > 0) { this.t = 0; this.espera = this.d.espera; } }

  /** Depois do herói: o corpo cresce para cima, com os pés no mesmo lugar. */
  desenhar(tempo) {
    const { sprite, sombra, aura, x, y } = this.cena.jogador;
    if (!sprite?.setScale) return;
    // No último segundo ele pisca entre os dois tamanhos.
    const e = this.t > 0 && this.t < 1 && floor(tempo * 9) % 2 ? this.escala * 0.86 : this.escala;
    if (e === 1 && this.igual) return;
    this.igual = e === 1;
    sprite.setScale(e).setPosition(round(x), round(y) - 6 - round(14 * (e - 1)));
    sombra?.setScale(e);
    aura?.setScale(1.3 * e).setPosition(round(x), round(y) - 16 - round(20 * (e - 1)));
  }
}

// ---------- Manto do Prodígio ----------

export class MantoDoProdigio extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'prodigio');
    this.solta = false;
  }

  /** A onda sai no quadro seguinte: se houver cartas para escolher, você a vê quando elas fecham. */
  aoSubirDeNivel() { this.solta = true; }

  avancar() {
    if (!this.solta) return;
    this.solta = false;
    const { cena, d, dom } = this;
    const { x, y } = cena.jogador;
    const raio = d.raio * cena.atuais.area;
    cena.energia.atrairTudo();
    cena.efeitos.anim('onda_do_saber', 7, x, y, { escala: raio / 96, duracao: 0.42, camada: 12.4, marca: false });
    cena.efeitos.fagulhas('luz', 12, x, y - 6, 130);
    cena.efeitos.tremer(2, 140);
    tocar('ondaDoSaber', { x, y });
    // Empurrar passa por ferir: sem a segunda parte, o golpe não tira quase nada.
    this.ferir((fn) => cena.horda.noCirculo(x, y, raio, fn), dom.segunda ? this.dano : 1, x, y, d.empurrao);
  }

  limpar() { this.solta = false; }
}

// ---------- Luvas da Sorte ----------

const FACES = [null, ['Vento', 0x9ff0d8], ['Gelo', 0xaee4ff], ['Mana', 0x4ae0e8], ['Cura', 0x9af07a], ['Fúria', 0xffb04a], ['Tudo', 0xffe27a]];
const ROLANDO = 4; // quadros do dado no ar

export class LuvasDaSorte extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'dado');
    this.espera = this.d.espera / 2;
    this.furia = 0;
    this.forcaDaFuria = 0;
    this.dados = [0, 1].map((i) => ({ t: -1, face: 1, vezes: 1, lado: 0, caiu: false, i, sprite: this.imagem('dado', 22.4), nome: cena.add.bitmapText?.(0, 0, 'fonteContorno', '').setOrigin(0.5).setDepth(22.5).setVisible(false) ?? null }));
  }

  noInstante(atuais) { if (this.furia > 0) atuais.dano *= 1 + this.forcaDaFuria; }

  rolar() {
    const { d, dom } = this;
    const faces = [0, 0].map(() => 1 + floor(Math.random() * 6));
    const quantos = dom.segunda ? 2 : 1;
    const vezes = quantos === 2 && faces[0] === faces[1] ? 2 : 1;
    for (let i = 0; i < quantos; i++) Object.assign(this.dados[i], { t: -i * 0.18, face: faces[i], vezes, caiu: false, lado: quantos === 2 ? (i ? 14 : -14) : 0, vivo: true });
    this.espera = d.espera;
    tocar('dadoRola');
  }

  avancar(dt) {
    const { d } = this;
    if (this.furia > 0) this.furia -= dt;
    if ((this.espera -= dt) <= 0) this.rolar();
    for (const q of this.dados) {
      if (!q.vivo) continue;
      q.t += dt;
      if (!q.caiu && q.t >= d.rola) { q.caiu = true; this.cair(q); }
      if (q.t >= d.rola + d.mostra) q.vivo = false;
    }
  }

  cair({ face, vezes, i }) {
    tocar(face === 6 ? 'dadoSeis' : 'dadoCai', { tom: 1 + face * 0.04 + i * 0.05 });
    for (const f of face === 6 ? [1, 2, 3, 4, 5] : [face]) this.valer(f, vezes);
  }

  valer(face, vezes) {
    const { cena, d, dom: { forca } } = this;
    const { jogador: { x, y }, horda, efeitos } = cena;
    const raio = d.raio * cena.atuais.area;
    if (face === 1) {
      efeitos.anim('impacto_vento', 5, x, y, { escala: raio / 26, duracao: 0.34, camada: 12.4 });
      efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.3, camada: 9 });
      this.ferir((fn) => horda.noCirculo(x, y, raio, fn), this.dano * vezes, x, y, d.empurrao * (vezes > 1 ? 1.3 : 1));
    } else if (face === 2) {
      efeitos.anim('nova_gelo', 7, x, y, { escala: raio / 80, duracao: 0.36, camada: 12.4 });
      this.juntar((fn) => horda.noCirculo(x, y, raio, fn));
      for (const e of this.alvos) horda.congelar(e, d.prende * vezes * min(1.6, forca));
    } else if (face === 3) {
      cena.energia.atrairTudo();
      cena.energiaExtra += manaDoNivel(cena.estado) * d.mana * vezes * forca;
      efeitos.luz.explode(12, x, y);
    } else if (face === 4) {
      cena.curarPontos(d.cura * vezes * forca);
      efeitos.luz.explode(12, x, y);
    } else {
      this.furia = d.dura;
      this.forcaDaFuria = d.furia * vezes * forca;
      efeitos.fagulhas('fogo', 16, x, y - 6, 140);
    }
  }

  limpar() { for (const q of this.dados) q.vivo = false; }

  desenhar(tempo) {
    const { d, cena: { jogador } } = this;
    const alto = 34 + 30 * (this.dons.tamanho - 1);
    for (const q of this.dados) {
      const { sprite, nome } = q;
      const aparece = Boolean(q.vivo) && q.t >= 0;
      if (!aparece) { if (sprite.visible !== false) { sprite.setVisible(false); nome?.setVisible(false); } continue; }
      const f = min(1, q.t / d.rola);
      const pulo = q.caiu ? 0 : Math.abs(sin(f * PI * 2.5)) * 26 * (1 - f * 0.7);
      const x = round(jogador.x + q.lado * f);
      const y = round(jogador.y - alto - pulo);
      const some = q.t > d.rola + d.mostra - 0.25 && floor(tempo * 20) % 2;
      sprite.setPosition(x, y).setFrame(q.caiu ? ROLANDO + q.face - 1 : floor(q.t * 18) % ROLANDO).setScale(q.caiu && q.t < d.rola + 0.08 ? 1.35 : 1).setVisible(!some);
      const [palavra, cor] = FACES[q.face];
      const escreve = q.caiu && !some && (q.i === 0 || !this.dados[0].vivo || this.dados[0].face !== q.face);
      nome?.setText(q.vezes > 1 ? `${palavra} em dobro` : palavra).setTint(cor).setPosition(q.vezes > 1 ? round(jogador.x) : x + (q.lado ? Math.sign(q.lado) * 8 : 0), y - 16).setVisible(escreve);
    }
  }
}
