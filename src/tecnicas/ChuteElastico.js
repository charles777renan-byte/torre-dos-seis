import { Tecnica } from './Tecnica.js';
import { diferencaDeAngulo } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

const novo = () => ({ t: -1, atraso: 0, parte: 1, angulo: 0, ponta: { x: 0, y: 0 }, feridos: new Set(), voltando: false });

/** Nagi: um chute de vento que estica até a aglomeração e volta, batendo nos dois caminhos. Na forma final sai uma rajada deles. */
export class ChuteElastico extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.espera = 0.6;
    // t: segundos desde que o chute saiu; -1 em repouso.   atraso: quanto ele ainda espera a vez na rajada.
    this.chutes = Array.from({ length: dados.final.chutes }, () => ({ ...novo(), bota: this.imagem('bota_vento', 0, 14.2) }));
    this.fita = cena.add.graphics().setDepth(14);
    this.imagens.push(this.fita);
  }

  get emUso() { return this.chutes.some((c) => c.t >= 0 || c.atraso > 0); }

  medidor() { return this.emUso ? 1 : Math.max(0, 1 - this.espera / this.n.recarga); }

  agir(dt, n, atributos) {
    if (!this.emUso) {
      if ((this.espera -= dt) > 0) return;
      const angulos = this.mirar(n.alcance * atributos.area);
      if (!angulos.length) return;
      this.espera = n.recarga * atributos.recarga;
      const { intervalo, parte } = this.dados.final;
      angulos.forEach((angulo, i) => Object.assign(this.chutes[i], { angulo, atraso: i * intervalo, parte: i ? parte : 1 }));
      this.sair(this.chutes[0]);
    }
    for (const c of this.chutes) {
      if (c.atraso > 0 && (c.atraso -= dt) <= 0) this.sair(c);
      if (c.t >= 0) this.esticar(c, dt, n, atributos);
    }
  }

  /** O maior grupo primeiro. A rajada da forma final abre para os lados, cada chute com o seu alvo. */
  mirar(alcance) {
    const { jogador, horda } = this.cena;
    const angulo = (e) => Math.atan2(e.y - jogador.y, e.x - jogador.x);
    const alvo = horda.maisDenso(jogador.x, jogador.y, alcance) ?? horda.maisProximos(jogador.x, jogador.y, alcance, 1)[0];
    if (!alvo) return [];
    const angulos = [angulo(alvo)];
    if (!this.final) return angulos;
    const { chutes, abertura } = this.dados.final;
    for (const e of horda.maisProximos(jogador.x, jogador.y, alcance, 40)) {
      if (angulos.length >= chutes) break;
      const a = angulo(e);
      if (angulos.every((b) => diferencaDeAngulo(a, b) > abertura)) angulos.push(a);
    }
    return angulos;
  }

  sair(c) {
    const { jogador } = this.cena;
    const { ida, espera, volta } = this.dados;
    Object.assign(c, { t: 0, atraso: 0, voltando: false });
    Object.assign(c.ponta, { x: jogador.x, y: jogador.y });
    c.feridos.clear();
    jogador.posar('avanco_0', ida + espera + volta);
    tocar('elastico');
  }

  esticar(c, dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    c.t += dt;
    const fimDaIda = dados.ida + dados.espera;
    const p = c.t < dados.ida ? 1 - (1 - c.t / dados.ida) ** 2 : c.t < fimDaIda ? 1 : 1 - ((c.t - fimDaIda) / dados.volta) ** 2;
    if (c.t >= fimDaIda + dados.volta) { c.t = -1; return; }
    if (!c.voltando && c.t >= dados.ida) {
      c.voltando = true;
      c.feridos.clear();
      cena.efeitos.anim('impacto_vento', 5, c.ponta.x, c.ponta.y, { escala: 1.1 * atributos.area, duracao: 0.24, camada: 14.4 });
      cena.efeitos.tremer(1, 80);
      tocar('elasticoBate', c.ponta);
    }
    const longe = Math.max(0, p) * n.alcance * atributos.area;
    const antes = { ...c.ponta };
    c.ponta.x = jogador.x + Math.cos(c.angulo) * longe;
    c.ponta.y = jogador.y + Math.sin(c.angulo) * longe;
    const dano = n.dano[c.voltando ? 1 : 0] * c.parte * atributos.dano;
    horda.naFaixa(antes.x, antes.y, c.ponta.x, c.ponta.y, dados.raio * 2 * atributos.area, (e) => {
      if (c.feridos.has(e.serie)) return;
      c.feridos.add(e.serie);
      cena.danificar(e, dano, 'elastico', jogador.x, jogador.y, c.voltando ? 0 : dados.empurra);
    });
  }

  desenhar(tempo) {
    this.fita.clear();
    for (const c of this.chutes) {
      c.bota.setVisible(c.t >= 0);
      if (c.t >= 0) this.desenharChute(c, tempo);
    }
  }

  desenharChute(c, tempo) {
    const g = this.fita;
    const { x, y } = this.cena.jogador;
    const dx = c.ponta.x - x;
    const dy = c.ponta.y - y;
    const d = Math.hypot(dx, dy) || 1;
    // A fita ondula na volta, como um elástico solto.
    const solta = c.voltando ? 4 : 1;
    const pontos = [];
    for (let k = 8; k < d - 6; k += 3) {
      const o = Math.sin(k * 0.16 - tempo * 40) * solta * Math.sin((k / d) * Math.PI);
      pontos.push([Math.round(x + (dx * k - dy * o) / d), Math.round(y + (dy * k + dx * o) / d)]);
    }
    g.fillStyle(0x2a9a84);
    for (const [px, py] of pontos) g.fillRect(px - 3, py - 3, 6, 6);
    g.fillStyle(0x6ff0c0);
    for (const [px, py] of pontos) g.fillRect(px - 2, py - 2, 4, 4);
    g.fillStyle(0xffffff);
    pontos.forEach(([px, py], i) => { if ((i + Math.floor(tempo * 30)) % 6 < 2) g.fillRect(px - 1, py - 1, 2, 2); });
    c.bota.setFrame(Math.floor(tempo * 18) % 4).setPosition(Math.round(c.ponta.x), Math.round(c.ponta.y)).setRotation(c.angulo).setFlipY(Math.cos(c.angulo) < 0);
  }
}
