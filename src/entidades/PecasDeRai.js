import { CONTRASTE } from '../dados/contraste.js';
import { EFEITOS } from '../dados/equipamentos.js';
import { EMBALO } from '../dados/herois.js';
import { dentroDoPoligono, entreSegmentos } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';
import { PecasDoHeroi } from './PecasDoHeroi.js';

const PES = 6;
const RISCO = 0.35; // segundos do fio de enfeite, antes do Épico
const [COBRE, FIO, MIOLO, FUNDO] = [0xb4622f, 0xffe14a, 0xffffff, 0x3a2018];

/**
 * O Embalo Elétrico e as três peças de Rai. Desde o Comum elas mudam o visual; do Épico em diante, a luta:
 * o raio que o cajado chama, as bobinas do manto e o fio que as luvas deixam na esquiva.
 */
export class PecasDeRai extends PecasDoHeroi {
  constructor(cena, dons) {
    super(cena, dons, 'bobinas');
    this.andou = 0; // pixels corridos desde o último golpe do Embalo
    this.pronto = false;
    this.criticos = 0; // golpes do Embalo desde o último raio
    this.haste = null; // { x, y, t, ritmo }
    this.ligadas = false; // as bobinas estavam acesas no quadro anterior
    this.proxima = 0; // segundos até a próxima descarga
    this.partida = null; // de onde a esquiva saiu
    this.fios = []; // { x1, y1, x2, y2, t, fere, tocados, presos }
    this.relogio = 0;

    this.faisca = this.imagem('faisca_embalo', 19.7);
    this.torres = this.veste.bobinas ? this.imagem('bobinas', 19.8) : null;
    this.paraRaios = this.imagem('haste_raio', CONTRASTE.nitida);
    this.linhas = cena.add.graphics().setDepth(CONTRASTE.nitida); // fino, e quem joga precisa ver onde o fio ficou
  }

  // ---------- Dom: Embalo Elétrico ----------

  correr() {
    if (this.pronto) return;
    const { jogador, estado, efeitos } = this.cena;
    this.andou += jogador.andado * (1 + estado.equipamento.embalo);
    if (this.andou < EMBALO) return;
    this.andou = 0;
    this.pronto = true;
    efeitos.fagulhas('raio', 5, jogador.x, jogador.y + PES, 60);
    tocar('embaloPronto');
  }

  /** O golpe vai sair: gasta o Embalo e diz se ele estava pronto. */
  gastarEmbalo() {
    const tinha = this.pronto;
    this.pronto = false;
    return tinha;
  }

  /** Um golpe do Embalo acabou de acertar. */
  golpeDoEmbalo() {
    if (!this.efeitos.paraRaios || ++this.criticos < EFEITOS.paraRaios.criticos) return;
    if (this.chamarRaio()) this.criticos = 0;
  }

  // ---------- Cajado: o raio ----------

  get arco() { return this.veste.paraRaios ? 'par_cobre' : null; }

  /** O mais forte da tela, com os chefes na frente. */
  maisForte() {
    const { jogador, horda } = this.cena;
    let melhor = null;
    for (const e of horda.vivos) {
      if (!e.vivo || e.intocavel || Math.abs(e.x - jogador.x) > 300 || Math.abs(e.y - jogador.y) > 170) continue;
      if (!melhor || e.vida > melhor.vida) melhor = e;
    }
    return melhor;
  }

  chamarRaio() {
    const alvo = this.maisForte();
    if (!alvo) return false;
    const { cena } = this;
    const { efeitos, horda } = cena;
    const d = EFEITOS.paraRaios;
    const { x, y } = alvo;
    const dano = this.dons.dano('paraRaios');
    efeitos.anim('raio_chamado', 6, x, y - 72, { duracao: 0.36, camada: 13.4 });
    efeitos.anim('estouro_trovao', 6, x, y, { duracao: 0.3, camada: 13 });
    efeitos.tremer(4, 180);
    cena.danificar(alvo, dano, 'peca_paraRaios', x, y, 0);
    horda.noCirculo(x, y, d.raio * cena.atuais.area, (e) => { if (e !== alvo) cena.danificar(e, dano * d.parteEmVolta, 'peca_paraRaios', x, y, 80); });
    if (this.efeitos.paraRaios.segunda) this.haste = { x, y, t: d.dura, ritmo: 0 };
    tocar('raioChamado', { x, y });
    return true;
  }

  /** A corrente entre a haste e ele fere quem está no caminho. */
  passarCorrente(dt) {
    const h = this.haste;
    if (!h) return;
    const { cena } = this;
    const { jogador } = cena;
    const d = EFEITOS.paraRaios;
    if ((h.t -= dt) <= 0) { this.haste = null; return; }
    if ((h.ritmo -= dt) > 0 || Math.hypot(jogador.x - h.x, jogador.y - h.y) > d.alcance) return;
    h.ritmo = d.ritmo;
    const dano = (d.choque + d.choquePorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano * this.efeitos.paraRaios.forca;
    cena.efeitos.raio(h.x, h.y - 16, jogador.x, jogador.y - 4, FIO, 0.16, 1);
    cena.horda.naFaixa(h.x, h.y, jogador.x, jogador.y, d.largura * cena.atuais.area, (e) => cena.danificar(e, dano, 'peca_paraRaios', h.x, h.y, 0));
    tocar('correntePassa', h);
  }

  // ---------- Manto: as bobinas ----------

  transformar() {
    const { jogador, efeitos } = this.cena;
    this.proxima = 0.15;
    efeitos.anim('estalo_raio', 5, jogador.x, jogador.y - 10, { escala: 1.6, duracao: 0.3, camada: 13 });
    tocar('bobinaLiga');
  }

  descarregar(dt) {
    const acesas = this.transformada;
    if (this.ligadas && !acesas) this.desligar();
    this.ligadas = acesas;
    if (!acesas || (this.proxima -= dt) > 0) return;
    const { cena } = this;
    const { jogador, horda, efeitos } = cena;
    const d = EFEITOS.bobinas;
    this.proxima = d.ritmo;
    const dano = this.dons.dano('bobinas');
    let lado = 1;
    let bateu = false;
    for (const e of horda.maisProximos(jogador.x, jogador.y, d.alcance * cena.atuais.area, d.alvos)) {
      if (e.intocavel) continue;
      bateu = true;
      efeitos.raio(jogador.x + 7 * lado, jogador.y - 21, e.x, e.y - 4, FIO, 0.16, 1);
      lado = -lado;
      cena.danificar(e, dano, 'peca_bobinas', jogador.x, jogador.y, 30);
    }
    if (bateu) tocar('bobinaDescarga', jogador);
  }

  desligar() {
    if (!this.efeitos.bobinas?.segunda) return;
    const { cena } = this;
    const { jogador: { x, y }, efeitos, horda } = cena;
    const d = EFEITOS.bobinas;
    const raio = d.anel * cena.atuais.area;
    const dano = (d.danoDoAnel + d.danoDoAnelPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano * this.efeitos.bobinas.forca;
    efeitos.anim('anel_choque', 6, x, y, { escala: raio / 72, duracao: 0.36, camada: 13 });
    efeitos.tremer(3, 160);
    horda.noCirculo(x, y, raio, (e) => { cena.danificar(e, dano, 'peca_bobinas', x, y, d.empurrao); if (e.vivo) horda.tontear(e, d.tonteia); });
    tocar('bobinaAnel');
  }

  // ---------- Luvas: o fio ----------

  aoEsquivar(x, y) { if (this.veste.cobre) this.partida = { x, y }; }

  /** A esquiva acabou: o fio fica esticado de onde ele saiu até onde chegou. */
  esticar() {
    const { partida, cena: { jogador } } = this;
    if (!partida || jogador.esquivando > 0) return;
    this.partida = null;
    const d = EFEITOS.cobre;
    const dom = this.efeitos.cobre;
    const f = { x1: partida.x, y1: partida.y, x2: jogador.x, y2: jogador.y, t: !dom ? RISCO : dom.segunda ? d.duraMais : d.dura, fere: Boolean(dom), tocados: new Map(), ligado: false };
    if (Math.hypot(f.x2 - f.x1, f.y2 - f.y1) < 8) return;
    this.fios.push(f);
    if (this.fios.length > d.fios) this.fios.shift();
    if (!dom) return;
    tocar('fioEstica', jogador);
    if (dom.segunda) this.ligarFios(f);
  }

  /** Dois fios que se tocam: quem está no vão entre eles leva o choque e fica preso. */
  ligarFios(novo) {
    const { cena } = this;
    const d = EFEITOS.cobre;
    for (const f of this.fios) {
      if (f === novo || !f.fere || entreSegmentos(f, novo) > d.toca) continue;
      const pontos = [[f.x1, f.y1], [f.x2, f.y2], [novo.x1, novo.y1], [novo.x2, novo.y2]].map(([x, y]) => ({ x, y }));
      const x = pontos.reduce((s, p) => s + p.x, 0) / 4;
      const y = pontos.reduce((s, p) => s + p.y, 0) / 4;
      pontos.sort((a, b) => Math.atan2(a.y - y, a.x - x) - Math.atan2(b.y - y, b.x - x)); // em roda, para o contorno não se cruzar
      const dano = this.dons.dano('cobre');
      cena.horda.noCirculo(x, y, Math.max(...pontos.map((p) => Math.hypot(p.x - x, p.y - y))), (e) => {
        if (!dentroDoPoligono(pontos, e.x, e.y)) return;
        cena.danificar(e, dano, 'peca_cobre', x, y, 0);
        if (e.vivo) cena.horda.prender(e, d.prende);
      });
      for (let i = 0; i < 4; i++) { const [a, b] = [pontos[i], pontos[(i + 1) % 4]]; cena.efeitos.raio(a.x, a.y, b.x, b.y, FIO, 0.24, 1); }
      tocar('fiosTocam', { x, y });
    }
  }

  darChoque(dt) {
    if (!this.fios.length) return;
    const { cena, relogio } = this;
    const d = EFEITOS.cobre;
    for (const f of this.fios) {
      f.t -= dt;
      if (!f.fere) continue;
      const dano = this.dons.dano('cobre');
      cena.horda.naFaixa(f.x1, f.y1, f.x2, f.y2, d.largura * cena.atuais.area, (e) => {
        if ((f.tocados.get(e.serie) ?? -1) > relogio) return;
        f.tocados.set(e.serie, relogio + d.descanso);
        cena.danificar(e, dano, 'peca_cobre', e.x, e.y, 0);
        if (e.vivo) cena.horda.tontear(e, d.tonteia);
        cena.efeitos.anim('estalo_raio', 5, e.x, e.y, { escala: 0.8, duracao: 0.2, camada: 13 });
        tocar('fioChoque', e);
      });
    }
    this.fios = this.fios.filter((f) => f.t > 0);
  }

  // ---------- A cada quadro ----------

  noInstante(atuais) { atuais.velocidade *= this.cena.especial?.corrida ?? 1; }

  aoTrocarDeAndar() { this.haste = null; this.fios = []; this.partida = null; }

  avancar(dt) {
    this.relogio += dt;
    this.correr();
    this.passarCorrente(dt);
    this.descarregar(dt);
    this.contarManto(dt);
    this.esticar();
    this.darChoque(dt);
  }

  desenhar(tempo) {
    const { cena: { jogador, morrendo } } = this;
    const vivo = morrendo < 0;
    const x = Math.round(jogador.x);
    const y = Math.round(jogador.y);
    this.faisca.setVisible(vivo && this.pronto).setPosition(x, y + PES).setFrame(Math.floor(tempo * 12) % 4);
    this.torres?.setVisible(vivo).setPosition(x - jogador.olhar * 2, y - 15).setFlipX(jogador.olhar < 0).setFrame(this.transformada ? 1 + (Math.floor(tempo * 12) % 3) : 0);
    this.paraRaios.setVisible(Boolean(this.haste));
    if (this.haste) this.paraRaios.setPosition(Math.round(this.haste.x), Math.round(this.haste.y) - 12).setFrame(Math.floor(tempo * 10) % 2).setAlpha(this.haste.t < 0.6 && Math.floor(tempo * 14) % 2 ? 0.4 : 1);
    const g = this.linhas.clear();
    this.fios.forEach((f, i) => this.desenharFio(g, f, tempo + i * 0.37));
  }

  /** Fio de cobre com as duas pontas presas. O que fere treme e tem luz correndo; o de enfeite só some. */
  desenharFio(g, { x1, y1, x2, y2, t, fere }, tempo) {
    const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 8));
    const [nx, ny] = [-(y2 - y1), x2 - x1].map((v) => v / Math.hypot(x2 - x1, y2 - y1));
    const alfa = fere ? (t < 0.6 && Math.floor(tempo * 14) % 2 ? 0.4 : 1) : t / RISCO;
    const pontos = Array.from({ length: n + 1 }, (_, i) => {
      const treme = fere && i && i < n ? Math.sin(tempo * 38 + i * 2.1) * 1.6 : 0;
      return { x: Math.round(x1 + ((x2 - x1) * i) / n + nx * treme), y: Math.round(y1 + ((y2 - y1) * i) / n + ny * treme) + PES };
    });
    for (const [largura, cor] of fere ? [[5, FUNDO], [3, FIO], [1, MIOLO]] : [[3, FUNDO], [1, COBRE]]) g.lineStyle(largura, cor, alfa).strokePoints(pontos, false, false);
    if (!fere) return;
    for (const p of [pontos[0], pontos[n]]) { g.fillStyle(FUNDO, alfa).fillRect(p.x - 3, p.y - 5, 6, 8); g.fillStyle(COBRE, alfa).fillRect(p.x - 2, p.y - 4, 4, 6); g.fillStyle(MIOLO, alfa).fillRect(p.x - 1, p.y - 4, 2, 2); }
  }
}
