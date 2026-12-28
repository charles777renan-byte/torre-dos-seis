import { Especial } from './Especial.js';
import { CONTRASTE } from '../dados/contraste.js';
import { conjuntoDeTres } from '../sistemas/equipamentos.js';
import { dentroDoPoligono, distanciaAoSegmento, voltaDoFio } from '../sistemas/geometria.js';
import { opcoes } from '../sistemas/opcoes.js';
import { tocar } from '../sistemas/som.js';

const SALTO = 70; // mais que isso em um quadro é teleporte: o fio recomeça de lá
const PES = 6; // o fio fica no chão
const CLARAO = 0.4; // segundos que a descarga fica na tela
const [FUNDO, FIO, MIOLO] = [0x4a2c10, 0xffe14a, 0xffffff];

/**
 * Só de Rai: por alguns segundos ele corre mais e deixa um fio de luz no chão. Quando o fio se cruza, tudo dentro da volta leva a descarga.
 * Se o tempo acaba com ele aberto, o fio inteiro estoura, mais fraco. Com as três peças da Linha Viva dá para fechar duas voltas.
 */
export class CircuitoFechado extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.falta = 0;
    this.voltas = 0; // quantas ainda pode fechar neste uso
    this.fio = []; // por onde ele passou, do ponto mais novo ao mais velho
    this.claroes = []; // { pontos, t, fechado }
    this.risco = cena.add.graphics().setDepth(CONTRASTE.nitida); // por cima da horda e sem clarear: é por ele que se sabe onde fechar a volta
    this.luz = cena.add.graphics().setDepth(12.6);
  }

  get emCircuito() { return this.falta > 0; }

  /** Quantas vezes mais depressa ele corre agora. */
  get corrida() { return this.emCircuito ? this.dados.corre : 1; }

  get emUso() { return Math.max(0, this.falta / this.dados.duracao); }

  pode() { return !this.emCircuito; }

  get danoCheio() { const { cena, dados } = this; return (dados.dano + dados.danoPorNivel * (cena.estado.nivel - 1)) * cena.atuais.dano; }

  ativar() {
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    this.falta = dados.duracao;
    this.voltas = conjuntoDeTres(cena.estado)?.voltas ?? 1;
    this.fio = [{ x: jogador.x, y: jogador.y }];
    jogador.invulneravel = Math.max(jogador.invulneravel, 0.2);
    efeitos.anim('estalo_raio', 5, jogador.x, jogador.y, { escala: 1.8, duracao: 0.3, camada: 13 });
    efeitos.fagulhas('raio', 12, jogador.x, jogador.y, 110);
    cena.dicas?.mostrar('circuitoFechado');
    tocar('circuitoAbre');
  }

  avancar(dt) {
    super.avancar(dt);
    for (const c of this.claroes) c.t -= dt;
    if (this.claroes.length) this.claroes = this.claroes.filter((c) => c.t > 0);
    if (!this.emCircuito) return;
    this.puxarFio();
    if (this.emCircuito && (this.falta -= dt) <= 0) this.soltar();
  }

  /** Anota o caminho em pontos de distância igual e, a cada um, vê se o fio se fechou. */
  puxarFio() {
    const { cena: { jogador: { x, y } }, dados } = this;
    let [p] = this.fio;
    let d = Math.hypot(x - p.x, y - p.y);
    if (d > SALTO) { this.fio = [{ x, y }]; return; }
    for (; d >= dados.passo; d -= dados.passo) {
      p = { x: p.x + ((x - p.x) / d) * dados.passo, y: p.y + ((y - p.y) / d) * dados.passo };
      this.fio.unshift(p);
      const volta = voltaDoFio(this.fio, dados);
      if (volta) { this.fechar(volta); return; }
    }
  }

  fechar(volta) {
    const { cena, dados } = this;
    const { jogador, efeitos, horda } = cena;
    const tres = conjuntoDeTres(cena.estado);
    const x = volta.reduce((s, p) => s + p.x, 0) / volta.length;
    const y = volta.reduce((s, p) => s + p.y, 0) / volta.length;
    const raio = Math.max(...volta.map((p) => Math.hypot(p.x - x, p.y - y)));
    const dano = this.danoCheio;
    const rente = (e) => volta.some((p) => Math.hypot(p.x - e.x, p.y - e.y) < dados.borda + e.raio);
    horda.noCirculo(x, y, raio + dados.borda, (e) => {
      if (!dentroDoPoligono(volta, e.x, e.y) && !rente(e)) return;
      cena.danificar(e, dano, 'circuitoFechado', x, y, 0);
      if (e.vivo) horda.prender(e, dados.prende);
    });
    this.claroes.push({ pontos: volta, t: CLARAO, fechado: true });
    // Raios que cortam a volta de lado a lado.
    for (let i = 0; i < 7; i++) {
      const a = volta[Math.floor((i / 7) * volta.length)];
      const b = volta[Math.floor((i / 7 + 0.38 + Math.random() * 0.24) * volta.length) % volta.length];
      efeitos.raio(a.x, a.y, b.x, b.y, FIO, 0.26, i % 3 ? 1 : 2);
    }
    efeitos.fagulhas('raio', 22, x, y, 170);
    efeitos.tremer(4, 220);
    efeitos.congelar(50);
    jogador.invulneravel = Math.max(jogador.invulneravel, dados.invulneravel);
    jogador.posar('magia_2', 0.25);
    tocar('circuitoFecha');
    this.fio = [{ x: jogador.x, y: jogador.y }];
    this.voltas--;
    this.falta = this.voltas > 0 ? Math.max(this.falta, tres?.folego ?? 0) : 0;
  }

  /** O tempo acabou com o fio aberto: ele estoura inteiro, mais fraco, em quem está por cima. */
  soltar() {
    const { cena, dados, fio } = this;
    this.falta = 0;
    this.fio = [];
    if (fio.length < 2) { tocar('circuitoApaga'); return; }
    const meia = (dados.largura / 2) * cena.atuais.area;
    const xs = fio.map((p) => p.x);
    const ys = fio.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const dano = this.danoCheio * dados.solto;
    cena.horda.noCirculo((x0 + x1) / 2, (y0 + y1) / 2, Math.hypot(x1 - x0, y1 - y0) / 2 + meia, (e) => {
      for (let i = 1; i < fio.length; i++) {
        if (distanciaAoSegmento(e.x, e.y, fio[i - 1].x, fio[i - 1].y, fio[i].x, fio[i].y) > meia + e.raio) continue;
        cena.danificar(e, dano, 'circuitoFechado', fio[i].x, fio[i].y, 90);
        return;
      }
    });
    for (let i = 0; i < fio.length; i += 9) cena.efeitos.anim('estalo_raio', 5, fio[i].x, fio[i].y, { duracao: 0.24, camada: 12.6 });
    this.claroes.push({ pontos: fio, t: CLARAO * 0.6, fechado: false });
    cena.efeitos.tremer(2, 120);
    tocar('circuitoSolta');
  }

  aoTrocarDeAndar() { this.falta = 0; this.fio = []; this.claroes = []; }

  destruir() { this.risco.destroy(); this.luz.destroy(); }

  desenhar(tempo) {
    const { cena, fio } = this;
    const g = this.risco.clear();
    const l = this.luz.clear();
    if (this.emCircuito && fio.length) {
      const { jogador } = cena;
      const no = (p) => ({ x: Math.round(p.x), y: Math.round(p.y) + PES });
      const pontos = [no(jogador), ...fio.map(no)];
      // No último segundo o fio pisca: é a hora de fechar.
      const forte = this.falta > 1 || Math.floor(tempo * 10) % 2 === 0;
      for (const [largura, cor, alfa] of [[7, FUNDO, 0.45], [3, FIO, forte ? 1 : 0.55], [1, MIOLO, 1]]) g.lineStyle(largura, cor, alfa).strokePoints(pontos, false, false);
      // A luz corre pelo fio, do começo até os pés dele.
      for (let i = pontos.length - 1 - (Math.floor(tempo * 40) % 9); i > 0; i -= 9) {
        const p = pontos[i];
        g.fillStyle(MIOLO, 1).fillRect(p.x - 2, p.y - 2, 5, 5);
        g.lineStyle(1, FIO, 1).lineBetween(p.x, p.y, p.x + (i % 2 ? 5 : -5), p.y - 5);
      }
      // O começo do fio: uma tomada acesa, para dar para mirar nela.
      const c = pontos.at(-1);
      const r = 6 + (Math.floor(tempo * 6) % 2);
      g.fillStyle(FUNDO, 0.6).fillCircle(c.x, c.y, r + 2);
      g.lineStyle(2, FIO, 1).strokeCircle(c.x, c.y, r);
      g.fillStyle(MIOLO, 1).fillRect(c.x - 2, c.y - 1, 2, 3).fillRect(c.x + 1, c.y - 1, 2, 3);
    }
    for (const { pontos, t, fechado } of this.claroes) {
      const k = t / CLARAO;
      if (fechado) l.fillStyle(k > 0.75 ? MIOLO : FIO, (opcoes.claroes ? 0.75 : 0.35) * k).fillPoints(pontos, true, true);
      for (const [largura, cor] of [[2 + 7 * k, FIO], [1 + 3 * k, MIOLO]]) l.lineStyle(largura, cor, Math.min(1, k * 1.6)).strokePoints(pontos, fechado, fechado);
    }
  }
}
