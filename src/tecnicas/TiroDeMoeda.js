import { Tecnica } from './Tecnica.js';
import { diferencaDeAngulo, distanciaAoSegmento } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

const TIRO = 0.3; // segundos do raio na tela

/** Rai: a moeda sobe, cai na mão e sai como um raio na linha que pega mais gente. */
export class TiroDeMoeda extends Tecnica {
  constructor(cena, dados, id) {
    super(cena, dados, id);
    this.espera = 1.2;
    this.preparo = 0;
    this.tiro = 0;
    this.moeda = this.imagem('moeda_gira', 0, 21);
    this.raios = Array.from({ length: dados.final.raios }, () => this.imagem('raio_moeda', 0, 15).setOrigin(0, 0.5));
    this.saiu = 0; // raios do último tiro
  }

  medidor() { return this.preparo > 0 ? 1 : Math.max(0, 1 - this.espera / this.dados.niveis[this.nivel - 1].recarga); }

  agir(dt, n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    if (this.tiro > 0) this.tiro -= dt;
    if (this.preparo > 0) {
      if ((this.preparo -= dt) <= 0) this.atirar(n, atributos);
      return;
    }
    if ((this.espera -= dt) > 0 || !horda.maisProximos(jogador.x, jogador.y, dados.alcance * 0.6, 1).length) return;
    this.espera = n.recarga * atributos.recarga;
    this.preparo = dados.preparo;
    tocar('moedaSobe');
  }

  /** Os ângulos que mais rendem, do melhor em diante e bem separados: chefes e elites pesam mais que a horda. */
  mirar(largura, quantos) {
    const { jogador, horda, mundo } = this.cena;
    const { alcance } = this.dados;
    const perto = horda.vivos.filter((e) => e.vivo && !e.intocavel && Math.hypot(e.x - jogador.x, e.y - jogador.y) < alcance);
    const passo = Math.max(1, Math.floor(perto.length / 14));
    const tentar = [...perto.filter((_, i) => i % passo === 0), ...(mundo.chefes ?? []).map((c) => c.e).filter((e) => perto.includes(e))];
    const notas = [];
    for (const alvo of tentar) {
      const a = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
      const x2 = jogador.x + Math.cos(a) * alcance;
      const y2 = jogador.y + Math.sin(a) * alcance;
      let soma = 0;
      for (const e of perto) if (distanciaAoSegmento(e.x, e.y, jogador.x, jogador.y, x2, y2) <= largura / 2 + e.raio) soma += e.tipo.chefe ? 14 : e.elite ? 4 : 1;
      notas.push({ a, soma });
    }
    notas.sort((p, q) => q.soma - p.soma);
    const angulos = [];
    for (const { a } of notas) if (angulos.length < quantos && angulos.every((b) => diferencaDeAngulo(a, b) > this.dados.final.abertura)) angulos.push(a);
    return angulos;
  }

  atirar(n, atributos) {
    const { cena, dados } = this;
    const { jogador, horda, efeitos } = cena;
    const largura = n.largura * atributos.area;
    const angulos = this.mirar(largura, this.final ? dados.final.raios : 1);
    if (!angulos.length) angulos.push(jogador.olhar < 0 ? Math.PI : 0);
    const [a] = angulos;
    angulos.forEach((b, i) => {
      const x2 = jogador.x + Math.cos(b) * dados.alcance;
      const y2 = jogador.y + Math.sin(b) * dados.alcance;
      const dano = n.dano * (i ? dados.final.parte : 1) * atributos.dano;
      horda.naFaixa(jogador.x, jogador.y, x2, y2, largura, (e) => {
        horda.prender(e, dados.trava);
        cena.danificar(e, dano, 'moeda', jogador.x, jogador.y, 90);
      });
      this.raios[i].setPosition(Math.round(jogador.x + Math.cos(b) * 10), Math.round(jogador.y - 3 + Math.sin(b) * 10)).setRotation(b).setScale(1, (largura / 20) * (i ? 0.75 : 1));
      efeitos.raio(jogador.x, jogador.y - 3, x2, y2 - 3, dados.cor, 0.18);
      efeitos.luz.explode(10, jogador.x + Math.cos(b) * 14, jogador.y + Math.sin(b) * 14);
    });
    this.tiro = TIRO;
    this.saiu = angulos.length;
    efeitos.tremer(3, 160);
    if (Math.cos(a)) jogador.olhar = Math.sign(Math.cos(a));
    jogador.posar('corte_1', 0.28);
    tocar('moedaTiro');
  }

  desenhar(tempo) {
    const { x, y } = this.cena.jogador;
    const p = 1 - this.preparo / this.dados.preparo;
    this.moeda.setVisible(this.preparo > 0);
    if (this.preparo > 0) this.moeda.setPosition(Math.round(x), Math.round(y - 20 - Math.sin(p * Math.PI) * 26)).setFrame(Math.floor(tempo * 24) % 6);
    this.raios.forEach((r, i) => { r.setVisible(this.tiro > 0 && i < this.saiu); if (this.tiro > 0) r.setFrame(Math.min(4, Math.floor((1 - this.tiro / TIRO) * 5))); });
  }
}
