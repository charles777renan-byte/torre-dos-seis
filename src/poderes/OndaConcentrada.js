import { Poder } from './Poder.js';
import { diferencaDeAngulo, melhorDirecao } from '../sistemas/geometria.js';
import { tocar } from '../sistemas/som.js';

/** Luz: carrega (duas vezes mais rápido com Asahi parada) e dispara um feixe. */
export class OndaConcentrada extends Poder {
  constructor(cena, dados) {
    super(cena, dados);
    this.carga = 0;
    this.parada = 0; // a parte da carga que veio com o herói parado
    this.feixe = null;
    this.busca = 0;
    this.sprite = this.imagem('feixe', 0, 13).setOrigin(0, 0.5);
    this.bola = this.imagem('carga', 0, 21);
    this.fios = this.imagem('helice', 0, 13.1).setOrigin(0, 0.5); // só no último nível
  }

  medidor() { return this.feixe ? 1 : Math.min(1, this.carga); }

  avancar(dt, n, atributos) {
    const { cena } = this;
    const { jogador, horda, efeitos } = cena;
    const largura = n.largura * atributos.area;
    const ganho = dt * (jogador.parada ? 2 : 1) / (n.recarga * atributos.recarga);
    if (this.carga < 1 && jogador.parada) this.parada += ganho;
    this.carga += ganho;
    const pulsos = this.caminho?.pulsos ?? this.dados.pulsos;
    const duracao = this.caminho?.duracao ?? this.dados.duracao;
    if (this.feixe) {
      const f = this.feixe;
      f.t += dt;
      if (f.varre) f.angulo = f.inicio + f.varre * Math.min(1, f.t / duracao);
      // Varrendo, o último pulso cai no fim do arco, e cada um fere tudo por onde o feixe passou desde o anterior.
      const partes = f.varre ? pulsos - 1 : pulsos;
      while (f.pulsos < pulsos && f.t >= (f.pulsos / partes) * duracao) {
        const { x, y } = jogador;
        if (f.varre) this.varrer(f, partes, largura, n, atributos);
        f.pulsos++;
        efeitos.tremer(1, 60);
        if (f.varre) continue;
        const x2 = x + Math.cos(f.angulo) * this.dados.alcance;
        const y2 = y + Math.sin(f.angulo) * this.dados.alcance;
        horda.naFaixa(x, y, x2, y2, largura, (e) => cena.danificar(e, n.dano * atributos.dano, 'luz', x, y, 30));
      }
      jogador.posar('corte_1', 0.05);
      if (f.t >= duracao) this.feixe = null;
      return;
    }
    if (jogador.parada && this.carga > 0.25 && this.carga < 1) jogador.posar('carga_0', 0.05);
    if (this.carga < 1 || (this.busca -= dt) > 0) return;
    this.busca = 0.15;
    const angulo = melhorDirecao(horda.vivos, jogador.x, jogador.y, this.dados.alcance - 20, largura);
    if (angulo === null) return;
    if (this.caminho?.cura && this.parada >= this.caminho.parte) this.rezar();
    this.carga = 0;
    this.parada = 0;
    this.feixe = { angulo, t: 0, pulsos: 0, inicio: angulo, varre: 0 };
    // Alvorada: começa de um lado da melhor direção e termina do outro, trocando de lado a cada vez.
    if (this.caminho?.giro) {
      this.lado = -(this.lado ?? -1);
      this.feixe.varre = this.caminho.giro * this.lado;
      this.feixe.angulo = this.feixe.inicio = angulo - this.feixe.varre / 2;
    }
    if (Math.abs(Math.cos(angulo)) > 0.1) jogador.olhar = Math.sign(Math.cos(angulo));
    this.sprite.setRotation(angulo).setScale(1, largura / 22);
    this.fios.setRotation(angulo).setScale(1, largura / 30);
    tocar('luz');
    // O disparo afasta quem está colado, para carregar parada não ser suicídio.
    const { x, y } = jogador;
    efeitos.luz.explode(10, x, y);
    efeitos.coice(angulo + Math.PI, 3);
    for (let d = 60; d <= this.dados.alcance; d += 60) efeitos.marcar('luz', x + Math.cos(angulo) * d, y + Math.sin(angulo) * d, 14);
    horda.noCirculo(x, y, this.dados.raioRecuo * atributos.area, (e) => cena.danificar(e, n.dano * atributos.dano, 'luz', x, y, 230));
  }

  /** Alvorada: quem está entre o ângulo do pulso anterior e o deste, com a folga da largura do feixe. */
  varrer(f, partes, largura, n, atributos) {
    const { cena } = this;
    const { x, y } = cena.jogador;
    const meio = f.inicio + f.varre * (Math.max(0, f.pulsos - 0.5) / partes);
    const abre = f.pulsos ? Math.abs(f.varre) / partes / 2 : 0;
    cena.horda.noCirculo(x, y, this.dados.alcance, (e) => {
      const d = Math.hypot(e.x - x, e.y - y);
      const fora = diferencaDeAngulo(Math.atan2(e.y - y, e.x - x), meio) - abre;
      if (d > largura / 2 + e.raio && fora > 0 && (fora > Math.PI / 2 || d * Math.sin(fora) > largura / 2 + e.raio)) return;
      cena.danificar(e, n.dano * atributos.dano, 'luz', x, y, 30);
    });
  }

  rezar() {
    const { cena } = this;
    const { x, y } = cena.jogador;
    cena.curarPontos(this.caminho.cura);
    cena.efeitos.anim('anel_luz', 6, x, y + 4, { escala: 0.8, duracao: 0.4, camada: 7, eco: false, seguir: cena.jogador });
    cena.efeitos.luz.explode(8, x, y - 6);
    tocar('gota');
  }

  desenhar(tempo) {
    const { jogador } = this.cena;
    const f = this.feixe;
    const q = Math.floor(tempo * 20) % 4;
    this.sprite.setVisible(Boolean(f));
    this.fios.setVisible(Boolean(f && this.apice));
    if (f?.varre) { this.sprite.setRotation(f.angulo); this.fios.setRotation(f.angulo); }
    if (f) this.sprite.setFrame(q).setPosition(Math.round(jogador.x + Math.cos(f.angulo) * 9), Math.round(jogador.y - 3 + Math.sin(f.angulo) * 9)).setAlpha(f.t > (this.caminho?.duracao ?? this.dados.duracao) - 0.1 ? 0.7 : 0.92);
    if (f) this.fios.setFrame(q).setPosition(this.sprite.x, this.sprite.y);
    const c = Math.min(1, this.carga);
    this.bola.setVisible(!f && c > 0.15).setFrame(q).setScale(0.3 + c * 0.7).setPosition(Math.round(jogador.x + jogador.olhar * 13), Math.round(jogador.y - 11));
  }
}
