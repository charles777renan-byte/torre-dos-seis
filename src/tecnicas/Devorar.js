import { Tecnica } from './Tecnica.js';
import { tocar } from '../sistemas/som.js';

const DENTES = 10;
const FALA = 1.6; // segundos do nome do poder sobre a cabeça

/** Yoru: a sombra engole quem estiver mais perto e empresta o poder dele por um tempo. */
export class Devorar extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.espera = 1.5;
    this.meus = []; // { id, resta, tique, quadros }
    this.fala = 0;
    this.dentes = Array.from({ length: DENTES }, () => ({ sprite: this.imagem('dente_sombra', 0, 14.2), vida: 0, x: 0, y: 0, vx: 0, vy: 0 }));
    this.vultos = [0, 1].map(() => this.imagem('arte', 'slime_s0', 19.6));
    this.nome = cena.add.bitmapText(0, 0, 'fonteContorno', '').setDepth(30).setVisible(false).setOrigin(0.5).setTint(dados.cor);
    this.imagens.push(this.nome);
  }

  medidor() { return this.meus.length ? this.meus.at(-1).resta / this.n.dura : Math.max(0, 1 - this.espera / this.n.recarga); }

  tem(id) { return this.meus.some((p) => p.id === id); }

  velocidade() { return this.tem('asas') ? this.dados.poderes.asas.velocidade : 0; }

  amortecer(dano) { return this.tem('couraca') ? dano * (1 - this.dados.poderes.couraca.defesa) : dano; }

  aoTrocarDeAndar() { for (const q of this.dentes) q.vida = 0; }

  agir(dt, n, atributos) {
    if (this.fala > 0) this.fala -= dt;
    for (const p of this.meus) { p.resta -= dt; if (p.resta > 0) this.usar(p, dt, n, atributos); }
    if (this.meus.some((p) => p.resta <= 0)) this.meus = this.meus.filter((p) => p.resta > 0);
    this.voar(dt, n, atributos);
    if ((this.espera -= dt) <= 0) this.cacar(n, atributos);
  }

  cacar(n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    const perto = horda.maisProximos(jogador.x, jogador.y, dados.alcance * atributos.area, 40).filter((e) => !e.intocavel);
    const presas = perto.filter((e) => !e.elite && !e.tipo.chefe && !e.tipo.porGolpe).slice(0, this.final ? dados.final.presas : 1);
    if (presas.length) {
      this.espera = n.recarga * atributos.recarga;
      // Todas marcadas antes: a mordida na primeira já pode derrubar a segunda.
      for (const e of presas) Object.assign(e, { engolido: true, escudo: false });
      for (const e of presas) this.engolir(e, n, atributos);
    } else if (perto.length) {
      // Só há quem não cabe na boca: morde forte e a fome volta mais cedo.
      this.espera = (n.recarga * atributos.recarga) / 2;
      this.morder(perto[0].x, perto[0].y, n.dano * dados.noForte * atributos.dano, atributos);
    }
  }

  engolir(e, n, atributos) {
    const { cena } = this;
    const { x, y } = e;
    const especie = e.tipo.som;
    // Marcado como engolido, não deixa ossos nem se parte. Com o tempo parado, ele só cai quando o tempo volta.
    cena.danificar(e, e.vida, 'devorar', x, y, 0, true);
    if (e.vivo && !(e.acumulado >= e.vida)) e.engolido = false;
    this.morder(x, y, n.dano * atributos.dano, atributos);
    this.receber(especie, e.tipo.sombra, n);
  }

  morder(x, y, dano, atributos) {
    const { cena, dados } = this;
    const raio = dados.raio * atributos.area;
    cena.horda.noCirculo(x, y, raio, (o) => cena.danificar(o, dano, 'devorar', x, y, 0));
    cena.efeitos.anim('boca_sombra', 7, x, y - 6, { escala: raio / 34, duracao: 0.4, camada: 14 });
    cena.efeitos.sombras.explode(10, x, y);
    cena.efeitos.tremer(2, 120);
    tocar('devorar', { x, y });
  }

  /** O mesmo poder recomeça a contagem; um novo toma o lugar do mais antigo. */
  receber(especie, quadros, n) {
    const { dados } = this;
    const id = Object.keys(dados.poderes).find((k) => dados.poderes[k].de.includes(especie));
    if (!id) return;
    this.meus = this.meus.filter((p) => p.id !== id);
    while (this.meus.length >= (this.final ? dados.final.presas : 1)) this.meus.shift();
    this.meus.push({ id, resta: n.dura, tique: 0, quadros });
    this.nome.setText(`${dados.poderes[id].nome}: ${dados.poderes[id].texto}`);
    this.fala = FALA;
  }

  usar(p, dt, n, atributos) {
    const { cena } = this;
    const { jogador, horda } = cena;
    const d = this.dados.poderes[p.id];
    if (p.id === 'gosma') { cena.curarPontos(cena.atributos.vidaMax * d.cura * dt); return; }
    if (!d.ritmo || (p.tique -= dt) > 0) return;
    if (p.id === 'disparo') {
      const alvo = horda.maisProximos(jogador.x, jogador.y, d.alcance * atributos.area, 1)[0];
      if (!alvo) return;
      const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
      const q = this.dentes.reduce((m, o) => (o.vida < m.vida ? o : m));
      Object.assign(q, { vida: 1, x: jogador.x, y: jogador.y - 6, vx: Math.cos(a) * d.velocidade, vy: Math.sin(a) * d.velocidade });
      tocar('dente', jogador);
    } else {
      if (jogador.parada) return;
      const x = jogador.x + jogador.dir.x * 16;
      const y = jogador.y + jogador.dir.y * 16;
      let bateu = false;
      horda.noCirculo(x, y, d.raio * atributos.area, (e) => { bateu = true; cena.danificar(e, n.forca * atributos.dano, 'devorar', jogador.x, jogador.y, d.empurra); });
      if (!bateu) return;
      cena.efeitos.sombras.explode(4, x, y);
    }
    p.tique = d.ritmo * atributos.recarga;
  }

  voar(dt, n, atributos) {
    const { cena } = this;
    for (const q of this.dentes) {
      if (q.vida <= 0) continue;
      q.vida -= dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      let alvo = null;
      cena.horda.noCirculo(q.x, q.y, 5, (e) => { if (!e.intocavel) alvo ??= e; });
      if (!alvo) continue;
      q.vida = 0;
      cena.danificar(alvo, n.forca * 1.6 * atributos.dano, 'devorar', q.x - q.vx, q.y - q.vy, 50);
    }
  }

  desenhar(tempo) {
    const { x, y, olhar } = this.cena.jogador;
    for (const q of this.dentes) {
      q.sprite.setVisible(q.vida > 0);
      if (q.vida > 0) q.sprite.setPosition(Math.round(q.x), Math.round(q.y)).setRotation(Math.atan2(q.vy, q.vx)).setFrame(Math.floor(tempo * 14) % 2);
    }
    // O vulto de quem foi engolido flutua junto ao ombro e pisca antes de sumir.
    this.vultos.forEach((v, i) => {
      const p = this.meus[i];
      const vivo = Boolean(p) && (p.resta > 2 || Math.floor(tempo * 10) % 2 === 0);
      v.setVisible(vivo);
      if (vivo) v.setFrame(p.quadros[Math.floor(tempo * 6) % p.quadros.length]).setPosition(Math.round(x - olhar * 22 * (i ? -1 : 1)), Math.round(y - 20 + Math.sin(tempo * 4 + i * 2) * 2)).setFlipX(olhar < 0).setAlpha(0.9);
    });
    this.nome.setVisible(this.fala > 0);
    if (this.fala > 0) this.nome.setPosition(Math.round(x), Math.round(y - 40 - (FALA - this.fala) * 5));
  }
}
