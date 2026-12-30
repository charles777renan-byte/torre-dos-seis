import { Poder } from '../poderes/Poder.js';
import { CONTRASTE } from '../dados/contraste.js';
import { distanciaAoSegmento } from '../sistemas/geometria.js';
import { ziguezague } from '../poderes/tracos.js';
import { tocar } from '../sistemas/som.js';
import { forma } from './Forma.js';

/** Cerca Supercondutora desperta: as lâminas não saem mais do chão. Cada uma se liga às vizinhas, e cheia a teia descarrega. */
export class TeiaPolar extends forma(Poder, 'cerca') {
  constructor(cena, dados) {
    super(cena, dados);
    this.fios = this.risco(9.62);
    this.nos = Array.from({ length: this.forma.nos }, () => ({ sprite: this.imagem('lamina_polar', 0, 10.8).setOrigin(0.5, 0.86), vivo: false, x: 0, y: 0, nasce: 0 }));
    this.ordem = []; // os de pé, do mais velho ao mais novo
    this.ligas = [];
    this.espera = 0.2;
    this.clarao = 0;
    this.cheia = 0;
  }

  medidor() { return this.ordem.length / this.nos.length; }

  avancar(dt, n, atributos) {
    const { cena, forma: f } = this;
    const { jogador } = cena;
    this.clarao -= dt;
    for (const p of this.ordem) p.nasce = Math.max(0, p.nasce - dt);
    if (this.ordem.some((p) => Math.hypot(p.x - jogador.x, p.y - jogador.y) > f.solta)) {
      for (const p of [...this.ordem]) if (Math.hypot(p.x - jogador.x, p.y - jogador.y) > f.solta) this.tirar(p);
      this.ligar();
    }
    if (this.ordem.length < this.nos.length) {
      if ((this.espera -= dt) <= 0) { this.espera = f.ritmo * atributos.recarga; this.fincar(atributos); }
      this.cheia = f.carga * atributos.recarga;
    } else if ((this.cheia -= dt) <= 0) this.descarregar(n, atributos);
    this.eletrificar(n, atributos);
  }

  fincar(atributos) {
    const { cena, dados, forma: f } = this;
    const { jogador, horda, efeitos } = cena;
    const perto = horda.maisProximos(jogador.x, jogador.y, dados.alcance * Math.min(1.3, atributos.area), 60);
    const serve = (e) => this.ordem.every((p) => Math.hypot(p.x - e.x, p.y - e.y) >= dados.distancia) && Math.hypot(e.x - jogador.x, e.y - jogador.y) > 34;
    const alvos = perto.filter(serve);
    if (!alvos.length) return;
    // De preferência ao alcance de outra lâmina, para a teia não nascer partida.
    const ligados = alvos.filter((e) => this.ordem.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < f.liga));
    const lista = ligados.length ? ligados : alvos;
    const e = lista[Math.floor(Math.random() * lista.length)];
    const p = this.nos.find((q) => !q.vivo);
    Object.assign(p, { vivo: true, x: e.x, y: e.y, nasce: 0.2 });
    this.ordem.push(p);
    this.ligar();
    efeitos.raio(jogador.x, jogador.y - 6, p.x, p.y, 0x8fd8ff, 0.2, 2);
    efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: 0.4, duracao: 0.3, camada: 9, eco: false });
    tocar('cerca', p);
  }

  tirar(p) {
    p.vivo = false;
    p.sprite.setVisible(false);
    this.ordem.splice(this.ordem.indexOf(p), 1);
    this.cena.efeitos.luz.explode(4, p.x, p.y);
  }

  /** Cada lâmina se liga às três mais próximas. */
  ligar() {
    this.ligas.length = 0;
    const feitas = new Set();
    for (const [i, a] of this.ordem.entries()) {
      const vizinhas = this.ordem.map((b, j) => ({ b, j, d: Math.hypot(a.x - b.x, a.y - b.y) })).filter((q) => q.j !== i && q.d < this.forma.liga).sort((q, r) => q.d - r.d).slice(0, 3);
      for (const { b, j } of vizinhas) {
        const nome = Math.min(i, j) * 100 + Math.max(i, j);
        if (!feitas.has(nome)) { feitas.add(nome); this.ligas.push([a, b]); }
      }
    }
  }

  /** Chama fn para cada inimigo a até "folga" de algum fio, uma vez só. */
  nosFios(folga, fn) {
    for (const e of this.cena.horda.vivos) {
      if (e.vivo && this.ligas.some(([a, b]) => distanciaAoSegmento(e.x, e.y, a.x, a.y, b.x, b.y) <= folga + e.raio)) fn(e);
    }
  }

  eletrificar(n, atributos) {
    const { cena, dados, forma: f } = this;
    const agora = cena.estado.tempo;
    this.nosFios(5, (e) => {
      if (e.cercaAte > agora) return;
      e.cercaAte = agora + f.imunidade;
      const dano = n.dano * atributos.dano;
      cena.horda.prender(e, dados.trava, dano * 0.5, 'cerca');
      this.ferir(e, n.dano, atributos, e.x, e.y);
    });
  }

  /** Cheia, a teia inteira acende de uma vez e as lâminas mais velhas se partem. */
  descarregar(n, atributos) {
    const { cena, dados, forma: f } = this;
    this.clarao = 0.35;
    this.nosFios(f.folga * atributos.area, (e) => { cena.horda.prender(e, dados.trava * 1.6, n.dano * 0.5 * atributos.dano, 'cerca'); this.ferir(e, n.dano * f.descarga, atributos, e.x, e.y); });
    for (const p of this.ordem) cena.efeitos.anim('teia_no', 6, p.x, p.y - 8, { duracao: 0.4, camada: CONTRASTE.nitida, eco: false });
    cena.efeitos.tremer(3, 200);
    tocar('cerca');
    for (const p of this.ordem.slice(0, Math.floor(this.nos.length / 2))) this.tirar(p);
    this.antes = this.ligas.map(([a, b]) => [a.x, a.y, b.x, b.y]); // o clarão mostra a teia como ela era
    this.ligar();
  }

  desenhar(tempo) {
    const g = this.fios.clear().setVisible(true);
    const aceso = this.clarao > 0;
    this.ligas.forEach(([a, b], i) => {
      g.lineStyle(5, 0x14306a, 1).lineBetween(a.x, a.y - 6, b.x, b.y - 6);
      ziguezague(g, a.x, a.y - 6, b.x, b.y - 6, 0x5ac8ff, tempo, i, 1.4);
    });
    if (aceso) for (const [i, [x, y, x2, y2]] of this.antes.entries()) { g.lineStyle(13, 0x3a8ad0, 0.8).lineBetween(x, y - 6, x2, y2 - 6); ziguezague(g, x, y - 6, x2, y2 - 6, 0xffe14a, tempo, i, 3); }
    for (const p of this.nos) if (p.vivo) p.sprite.setVisible(true).setFrame(Math.floor(tempo * 6 + Math.abs(p.x)) % 3).setPosition(Math.round(p.x), Math.round(p.y) + 6 - Math.round(p.nasce * 90)).setDepth(p.y > this.cena.jogador.y ? 20.3 : 10.8);
  }
}
