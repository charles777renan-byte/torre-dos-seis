import { Evento } from './Evento.js';
import { CICLO } from '../dados/eventos.js';
import { LAJE } from '../dados/lava.js';
import { danoDaTorre } from '../sistemas/torre.js';
import { tocar } from '../sistemas/som.js';
import { opcoes } from '../sistemas/opcoes.js';
import { TELA } from '../sistemas/tela.js';

const CAUSA = { artigo: 'a', nome: 'pedra da Erupção' };
const PES = 6;
const OLHA = 0.2; // segundos entre duas olhadas na laje em que você está
const PALPITES = 12;

/**
 * Pedras caem em marcas no chão, ferem você e a horda, e cada uma vira chão seguro. No Vulcão a lava recua no aviso e depois sobe em ondas,
 * mais do que o normal, com uma leva de pedras na frente de cada uma. Onde não há lava, é só a chuva de pedras, com cristais.
 */
export class Erupcao extends Evento {
  constructor(cena, dados) {
    super(cena, dados);
    this.cinzas = this.clima('cinzas_erupcao', 25);
    this.vinheta = this.bordas('vinheta_brasa');
    const { width, height } = TELA;
    this.clarao = this.guardar(cena.add.rectangle(0, 0, width, height, 0xffa04a).setOrigin(0).setScrollFactor(0).setDepth(27).setAlpha(0));
    this.luz = 0;
    this.ativo = false;
    this.relogio = 0;
    this.onda = 0; // quando vem a próxima
    this.leva = 0; // pedras que ainda faltam na leva
    this.espera = 0;
    this.olha = 0;
    const { mare } = cena;
    this.comMare = Boolean(mare?.ativa) && !mare.reveza; // nos canais da Oficina, o revezamento segue como está
    if (this.comMare) mare.forcar('baixa', CICLO.aviso + 1); // o mar recua antes da onda
    tocar('erupcaoRonca');
  }

  /** Sem lava, a pedra não vira chão seguro. */
  get texto() { return this.cena.mare?.ativa ? null : this.dados.semLava; }

  get pedras() { return this.cena.pedras; }

  ativar() {
    this.ativo = true;
    this.relogio = 0;
    this.onda = 0;
    if (this.comMare) this.cena.mare.maior(true);
  }

  avancar(dt) {
    this.luz = Math.max(0, this.luz - dt * 1.6);
    if (!this.ativo) return;
    const { dados: d, cena: { mare, mundo, jogador } } = this;
    this.relogio += dt;
    const falta = mundo?.agora?.falta ?? Infinity;
    if (this.relogio >= this.onda && falta > d.minimo && (!this.comMare || mare.fase === 'baixa')) {
      this.onda = this.relogio + d.volta;
      this.leva = d.leva;
      this.espera = this.comMare ? d.antes : 0;
      this.luz = 1;
      this.cena.efeitos.tremer(3, 420);
      if (this.relogio > dt) tocar('erupcaoRonca');
      if (this.comMare) mare.forcar('cheia', d.cheia);
    }
    if ((this.olha -= dt) <= 0) { this.olha = OLHA; this.socorrer(); }
    if ((this.espera -= dt) > 0) return;
    this.espera = this.leva > 0 ? d.entre : d.ritmo;
    // A última pedra da leva e uma em cada quatro das outras miram você, mas nunca quando a laje é tudo o que você tem.
    const mira = Math.random() < d.mira && (!mare?.ativa || (mare.seco(jogador.x, jogador.y + PES) && !mare.emLava(jogador.x, jogador.y + PES)));
    if (this.leva > 0) this.leva--;
    if (mira) { const a = Math.random() * Math.PI * 2; const r = Math.random() * 12; this.largar(jogador.x + Math.cos(a) * r, jogador.y + PES + Math.sin(a) * r); return; }
    const p = this.escolher();
    if (p) this.largar(p.x, p.y);
  }

  largar(x, y) {
    const { dados: d, cena } = this;
    const p = cena.perigos.criar({ forma: 'circulo', x: Math.round(x), y: Math.round(y), raio: d.raio, aviso: d.aviso, ativo: 0.1, dano: d.dano * danoDaTorre(cena.estado), causa: CAUSA });
    this.pedras?.prender(p, d);
    return p;
  }

  /** Está longe das lajes de agora e das pedras a caminho? */
  livre(x, y) {
    const { cena: { mare }, dados: { raio } } = this;
    if (this.pedras?.vem(x, y, raio * 1.75)) return false;
    return !mare?.ativa || mare.foraDaLaje(x, y) > raio * 0.75;
  }

  /** Metade das vezes, em cima da horda. Onde há lava, de preferência no chão que vai sumir e a um passo de onde já se pisa: é assim que nasce um caminho. */
  escolher() {
    const { cena: { mare, jogador, horda }, dados: { perto, longe, raio } } = this;
    let melhor = null;
    let nota = -Infinity;
    for (let i = 0; i < PALPITES; i++) {
      const alvo = i % 2 && horda.vivos.length ? horda.vivos[Math.floor(Math.random() * horda.vivos.length)] : null;
      let x; let y;
      if (alvo) { x = alvo.x; y = alvo.y; if (Math.hypot(x - jogador.x, y - jogador.y) > longe) continue; } else {
        const a = Math.random() * Math.PI * 2;
        const r = perto + Math.random() * (longe - perto);
        x = jogador.x + Math.cos(a) * r;
        y = jogador.y + PES + Math.sin(a) * r * 0.8;
      }
      if (!this.livre(x, y)) continue;
      let n = Math.random() + (alvo ? 0.6 : 0);
      if (mare?.ativa) {
        if (mare.vaiAlagar(x, y)) {
          const fundura = mare.fundura(x, y);
          const salto = Math.min(fundura, mare.temLaje ? Math.max(0, mare.foraDaLaje(x, y)) : 60) - raio; // px de lava entre ela e o chão mais perto
          n += mare.reveza ? 2.4 : fundura < raio * 0.7 ? 0.8 : salto < 6 ? 2.4 : salto < 24 ? 1.6 : 0.4; // rente ao chão firme ela quase não acrescenta nada
          if (mare.fundo?.(x, y)) n -= 1; // onde a lava nunca seca, a laje deixaria você no meio dela
        }
      }
      if (n > nota) { nota = n; melhor = { x, y }; }
    }
    return melhor;
  }

  /** Quem espera numa laje nunca fica sem a próxima: antes de ela acabar, outra pedra cai ao lado, no rumo do chão firme. */
  socorrer() {
    const { cena: { mare, jogador }, dados: { raio } } = this;
    if (!mare?.ativa || !mare.temLaje) return;
    const x = jogador.x;
    const y = jogador.y + PES;
    const l = mare.lajeEm(x, y);
    if (!l || !mare.coberto(x, y)) return;
    const resta = mare.tempoDaLaje(l);
    if (resta > this.dados.aviso + LAJE.avisa + 0.4 || resta < LAJE.avisa * 0.4) return;
    const ate = l.raio + raio - 6; // as duas se encostam
    if (this.pedras?.vem(l.x, l.y, ate + 8)) return;
    for (const o of mare.lajes) if (o !== l && mare.tempoDaLaje(o) > resta + 1.5 && Math.hypot(o.x - l.x, o.y - l.y) < l.raio + o.raio + 14) return;
    const seco = mare.secoPerto(l.x, l.y, 240, 6, true);
    if (seco && Math.hypot(seco.x - l.x, seco.y - l.y) < l.raio + 10) return; // o chão firme já encosta nela
    const a = seco ? Math.atan2(seco.y - l.y, seco.x - l.x) : Math.random() * Math.PI * 2;
    this.largar(l.x + Math.cos(a) * ate, l.y + Math.sin(a) * ate);
  }

  terminar() {
    this.ativo = false;
    if (this.comMare) this.cena.mare.maior(false);
  }

  desenhar(tempo, forca) {
    const { scrollX, scrollY } = this.cena.cameras.main;
    this.cinzas.setAlpha(forca * 0.8).setTilePosition(Math.round(scrollX + Math.sin(tempo * 0.6) * 14 + tempo * 16), Math.round(scrollY - tempo * 34));
    this.vinheta.setAlpha(forca * (0.5 + 0.12 * Math.sin(tempo * 2.2)));
    this.clarao.setAlpha(opcoes.claroes ? this.luz * this.luz * 0.16 : 0);
  }
}
