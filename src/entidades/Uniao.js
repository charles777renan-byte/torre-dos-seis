import { PODERES } from '../dados/poderes.js';
import { UNIAO, GOLPES_DA_UNIAO } from '../dados/uniao.js';
import { tocar } from '../sistemas/som.js';

const VOLTA = Math.PI * 2;
/** O desenho que marca alguns dos atingidos: [textura, quadros, escala, quanto sobe]. */
const MARCAS = {
  fogo: ['coluna_fogo', 7, 0.7, 32], gelo: ['nova_gelo', 7, 0.34, 0], raio: ['estouro_trovao', 6, 0.8, 0], vento: ['impacto_vento', 5, 1, 0], sombra: ['garras', 5, 0.8, 3],
  luz: ['clarao', 6, 0.7, 0], terra: ['espinhos', 6, 0.5, 0], agua: ['jato', 7, 0.55, 22], sangue: ['flor_sangue', 6, 1, 0], tempo: ['cacos_tempo', 6, 0.35, 0],
};
const MARCADOS = 12; // quantos ganham desenho por onda; os outros só piscam

/** Seis luzes em volta de você. A cada 2 s uma solta o golpe do elemento dela na tela inteira; no fim, as seis juntas. */
export class Uniao {
  constructor(cena) {
    this.cena = cena;
    this.elementos = null; // os seis, enquanto ela dura
    this.t = 0;
    this.espera = 0;
    this.vez = 0;
    this.fila = []; // golpes do fim, que saem um atrás do outro
    this.ondas = [];
    this.tocando = 'luz'; // o elemento do golpe que está ferindo agora
    this.g = cena.add.graphics().setDepth(12.8);
    this.bolas = cena.add.graphics().setDepth(19.2); // as luzes passam por cima dos efeitos e atrás de você
    this.luzes = Array.from({ length: 6 }, () => cena.add.image(0, 0, 'halo').setBlendMode(Phaser.BlendModes.ADD).setVisible(false));
  }

  get ativa() { return this.elementos !== null; }

  /** A cor da vez, para a aura e o botão. */
  get cor() { return PODERES[this.elementos?.[Math.floor(this.t * 6) % 6] ?? this.tocando].cor; }

  comecar(elementos) {
    Object.assign(this, { elementos, t: 0, espera: UNIAO.ritmo, vez: 0 });
    this.fila.length = 0;
    elementos.forEach((e, i) => this.luzes[i].setTint(PODERES[e].cor));
    this.cena.mundo.avisar(UNIAO.nome, `${elementos.slice(0, 5).map((e) => PODERES[e].elemento).join(', ')} e ${PODERES[elementos[5]].elemento}`, UNIAO.cor, 3);
    tocar('seisLuzes');
  }

  /** O Despertar acabou: as seis atacam juntas. */
  terminar() {
    if (!this.elementos) return;
    this.fila = this.elementos.map((e, i) => ({ e, falta: i * UNIAO.entre }));
    this.elementos = null;
    this.cena.efeitos.tremer(4, 500);
    tocar('seisJuntas');
  }

  /** Andar novo: as ondas ficam para trás. */
  limpar() { this.fila.length = this.ondas.length = 0; }

  /** Some sem o golpe do fim. */
  apagar() {
    this.elementos = null;
    this.limpar();
    this.desenhar();
  }

  avancar(dt) {
    this.t += dt;
    if (this.elementos && (this.espera -= dt) <= 0) {
      this.espera += UNIAO.ritmo;
      const e = this.elementos[this.vez++ % 6];
      tocar(`elemento_${e}`);
      this.soltar(e);
    }
    for (const q of this.fila) q.falta -= dt;
    while (this.fila[0]?.falta <= 0) this.soltar(this.fila.shift().e);
    for (const o of this.ondas) this.varrer(o, dt);
    this.ondas = this.ondas.filter((o) => o.r < UNIAO.tela.x * 1.2);
  }

  soltar(elemento) {
    const { jogador, efeitos } = this.cena;
    this.ondas.push({ elemento, x: jogador.x, y: jogador.y, r: 0, feridos: new Set(), marcas: 0, bebeu: 0 });
    efeitos.tremer(2, 160);
    const { cura } = GOLPES_DA_UNIAO[elemento];
    if (cura) this.cena.curarPontos(cura);
  }

  /** A onda cresce e fere, uma vez cada, quem ela alcança na tela. */
  varrer(o, dt) {
    const { cena } = this;
    o.r += UNIAO.onda * dt;
    const golpe = GOLPES_DA_UNIAO[o.elemento];
    const dano = (UNIAO.dano + UNIAO.danoPorNivel * cena.estado.nivel) * golpe.dano * cena.atuais.dano;
    this.tocando = o.elemento;
    const { vivos } = cena.horda;
    for (let i = 0; i < vivos.length; i++) {
      const e = vivos[i];
      if (!e.vivo || e.intocavel || o.feridos.has(e.serie)) continue;
      const dx = Math.abs(e.x - o.x);
      const dy = Math.abs(e.y - o.y);
      if (dx > UNIAO.tela.x || dy > UNIAO.tela.y || Math.hypot(dx, dy) > o.r + e.raio) continue;
      o.feridos.add(e.serie);
      this.atingir(e, o, golpe, dano);
    }
  }

  atingir(e, o, golpe, dano) {
    const { cena } = this;
    const { horda, efeitos } = cena;
    const comum = !e.elite && !e.tipo.chefe;
    if (o.marcas < MARCADOS) {
      o.marcas++;
      const [textura, quadros, escala, sobe] = MARCAS[o.elemento];
      if (o.elemento === 'raio') efeitos.raio(e.x + (Math.random() - 0.5) * 30, e.y - 190, e.x, e.y, 0xffe88a, 0.2);
      efeitos.anim(textura, quadros, e.x, e.y - sobe, { escala, duracao: 0.36, camada: 13, eco: false });
    }
    if (golpe.queima) horda.queimar(e, golpe.queima, dano * 0.2, 'uniao');
    if (golpe.preso) horda.prender(e, golpe.preso);
    if (golpe.tonto) horda.tontear(e, golpe.tonto);
    if (golpe.molha) horda.molhar(e, golpe.molha, golpe.forca);
    if (golpe.lento) e.lento = Math.max(e.lento, golpe.lento * cena.atuais.efeitos);
    if (golpe.bebe && o.bebeu < golpe.ate) { o.bebeu += golpe.bebe; cena.curarPontos(golpe.bebe); }
    // A Sombra leva de vez quem já estava por um fio.
    const ceifado = golpe.ceifa && comum && e.vida - e.acumulado <= e.vidaMax * golpe.ceifa;
    const forca = dano * (e.tipo.chefe ? UNIAO.noChefe : 1);
    cena.danificar(e, ceifado ? Math.max(forca, e.vida) : forca, 'uniao', o.x, o.y, golpe.empurrao ?? 60);
  }

  desenhar() {
    const g = this.g.clear();
    for (const o of this.ondas) {
      const { cor } = PODERES[o.elemento];
      const some = Math.max(0, 1 - o.r / (UNIAO.tela.x * 1.2));
      g.lineStyle(12, cor, 0.16 + some * 0.2).strokeCircle(o.x, o.y, Math.max(1, o.r - 8));
      g.lineStyle(4, cor, 0.35 + some * 0.5).strokeCircle(o.x, o.y, o.r);
      g.lineStyle(1, 0xffffff, 0.3 + some * 0.6).strokeCircle(o.x, o.y, o.r + 2);
    }
    const b = this.bolas.clear();
    const { jogador } = this.cena;
    this.luzes.forEach((luz, i) => {
      luz.setVisible(this.ativa);
      if (!this.ativa) return;
      const a = this.t * 1.9 + (i / 6) * VOLTA;
      // A próxima a atacar cresce até soltar o golpe.
      const chama = i === this.vez % 6 ? 1 - this.espera / UNIAO.ritmo : 0;
      const abre = Math.min(1, this.t * 3);
      const x = Math.round(jogador.x + Math.cos(a) * UNIAO.orbita * abre);
      const y = Math.round(jogador.y - 8 + Math.sin(a) * UNIAO.orbita * 0.62 * abre);
      const r = 5 + chama * 2;
      luz.setPosition(x, y).setScale(0.8 + chama * 0.6).setDepth(19.1);
      b.fillStyle(0x12142a, 1).fillCircle(x, y, r + 1).fillStyle(PODERES[this.elementos[i]].cor, 1).fillCircle(x, y, r).fillStyle(0xffffff, 1).fillCircle(x - 1, y - 1, r * 0.4);
    });
  }
}
