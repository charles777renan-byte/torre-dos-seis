import { manaDoNivel } from '../sistemas/niveis.js';
import { TELA } from '../sistemas/tela.js';
import { COR } from '../arte/paleta.js';
import { tocar } from '../sistemas/som.js';

/** O que faz parte só das Minas: o vagonete, o trem de minério e o cardume de montinhos. */
export const FAIXAS_DAS_MINAS = {
  vagonete: ['Vagonete', 'O trilho apita. Saia dele e deixe a horda lá', 0xe0b070],
  trem: ['Trem de minério', 'São cinco. Para cruzar, use o vão azul', 0xe0b070],
  montinhos: ['Montinhos', 'Eles saltam em fila. Ache o vão', 0xe0b070],
};
/** "atras": a que distância do primeiro cada carrinho vem, em pixels. O vão do trem é o espaço grande no meio. */
export const TRILHO = {
  aviso: 1.2, meia: 13, corpo: 24, dano: 14, parte: 0.5, empurra: 130,
  perto: 125, // só apita quando o trilho está bem à vista
  espera: 40, desiste: 15, // segundos à espera de você chegar perto; depois serve qualquer trilho na tela, e por fim ele passa sem você
  vagonete: { velocidade: 330, atras: [0], cristais: 8, barra: 0.12 },
  trem: { velocidade: 190, atras: [0, 58, 116, 370, 428], cristais: 14, barra: 0.25 },
  causa: { nome: 'Vagonete', artigo: 'o' },
};
export const MONTINHOS = { casas: 10, vazias: 2, passo: 42, longe: 235, leva: 1.5, cada: 0.1, inclina: 0.35, minimo: 5, folga: 3.6, espera: 20 };
const TENTA = 0.25;
const ALEM = 70; // o que o carrinho anda fora da tela, de cada lado
const PE = 10; // o desenho fica acima do meio do trilho, com as rodas nele
const JUNTO = 9; // raio com que o vento dele empurra um comum que ficou bem na frente
const FOLGA = TRILHO.corpo + 12; // o azul do vão começa um pouco depois do carrinho
const RODAS = 14; // px por quadro da roda

const quadros = (nome) => [0, 1, 2, 3].map((i) => `${nome}${i}`);
const CHEIO = quadros('vagonete_');

export class MomentosDasMinas {
  constructor(momentos) {
    const { cena } = momentos;
    this.momentos = momentos;
    this.cena = cena;
    this.pedidos = []; // o que espera a hora boa: { tipo, resta }
    this.tenta = 0;
    // A passagem que está no trilho, uma por vez
    this.passa = null; // os números dela
    this.t = 0;
    this.y = 0;
    this.x0 = 0; // de onde o primeiro sai
    this.rumo = 1;
    this.fim = 0;
    this.saiu = false;
    this.soltos = 0;
    this.feridos = new Set(); // cada comum apanha uma vez por passagem
    this.alvos = [];
    this.carros = TRILHO.trem.atras.map(() => ({
      sprite: cena.add.image(0, 0, 'arte', CHEIO[0]).setVisible(false),
      sombra: cena.add.image(0, 0, 'arte', 'sombra').setDepth(9.4).setVisible(false),
    }));
    this.g = cena.add.graphics().setDepth(1.3);
    this.riscado = false;
  }

  // Os pedidos do andar

  vagonete() { this.pedir('vagonete', TRILHO.espera); }

  trem() { this.pedir('trem', TRILHO.espera); }

  montinhos() { this.pedir('montinhos', MONTINHOS.espera); }

  pedir(tipo, resta) {
    if (!this.pedidos.some((p) => p.tipo === tipo)) this.pedidos.push({ tipo, resta });
    this.tenta = 0;
    // Na sala de testes, quem apertou o botão precisa saber o que falta.
    if (this.cena.treino && tipo !== 'montinhos' && Math.abs(this.trilho() - this.cena.jogador.y) > TRILHO.perto) this.momentos.avisar(['Vagonete', 'Ande até um trilho para ele passar', 0xe0b070]);
  }

  avancar(dt) {
    if (this.pedidos.length) this.insistir(dt);
    if (this.passa) this.correr(dt);
  }

  insistir(dt) {
    for (const p of this.pedidos) p.resta -= dt;
    if ((this.tenta -= dt) > 0) return;
    this.tenta = TENTA;
    const [p] = this.pedidos;
    const foi = p.tipo === 'montinhos' ? this.cavarFila() : this.apitar(p);
    if (foi || p.resta < -TRILHO.desiste) this.pedidos.shift();
  }

  // O trilho

  /** O trilho deitado do mapa mais perto de você. Num andar sem trilho, um pouco abaixo dos seus pés. */
  trilho() {
    const { mare, jogador } = this.cena;
    return mare?.trilhoPerto?.(jogador.y) ?? Math.round(jogador.y + 40);
  }

  /** O trilho pisca e apita. Espera você estar perto dele, para o carrinho nunca passar onde ninguém vê. */
  apitar({ tipo, resta }) {
    if (this.passa) return false;
    const { cena } = this;
    const { x } = cena.jogador;
    const y = this.trilho();
    const longe = Math.abs(y - cena.jogador.y);
    if (longe > (resta > 0 ? TRILHO.perto : TELA.height / 2 - 20)) return false;
    const n = TRILHO[tipo];
    this.passa = n;
    this.t = 0;
    this.y = y;
    this.rumo = Math.random() < 0.5 ? 1 : -1;
    const meio = TELA.width / 2 + ALEM;
    this.x0 = x - this.rumo * meio;
    this.saiu = false;
    this.soaram = 0; // carrinhos que já se ouvem
    this.soltos = 0;
    this.feridos.clear();
    this.percurso = meio * 2 + n.atras.at(-1);
    cena.perigos.criar({ forma: 'faixa', x: this.x0, y, x2: x + this.rumo * meio, y2: y, largura: TRILHO.meia * 2, aviso: TRILHO.aviso, ativo: 0, dano: 0, dono: this });
    this.momentos.avisar(FAIXAS_DAS_MINAS[tipo]);
    tocar('vagoneteApita', { x, y });
    return true;
  }

  /** Quanto o primeiro já andou. */
  get andou() { return Math.max(0, this.t - TRILHO.aviso) * this.passa.velocidade; }

  lugar(i) { return this.x0 + this.rumo * (this.andou - this.passa.atras[i]); }

  correr(dt) {
    const { cena, passa: n } = this;
    const antes = this.andou;
    this.t += dt;
    if (this.t <= TRILHO.aviso) return;
    if (!this.saiu) { this.saiu = true; cena.efeitos.tremer(1.1, 500); }
    const { andou } = this;
    // Cada carrinho tem o seu barulho, que começa um segundo antes de ele passar por você.
    while (this.soaram < n.atras.length && andou >= n.atras[this.soaram] + (this.percurso - n.atras.at(-1)) / 2 - n.velocidade) { this.soaram++; tocar('vagonetePassa', { x: cena.jogador.x, y: this.y }); }
    this.atropelar(antes, andou);
    // Os cristais caem atrás do último: quem vai buscá-los já pode pisar no trilho.
    const cada = (this.percurso - n.atras.at(-1)) / (n.cristais + 1);
    while (this.soltos < n.cristais && andou - n.atras.at(-1) - 40 >= cada * (this.soltos + 1)) {
      this.soltos++;
      cena.energia.soltar(this.x0 + this.rumo * cada * this.soltos, this.y + (this.soltos % 2 ? -5 : 5), (n.barra * manaDoNivel(cena.estado)) / n.cristais);
    }
    if (andou >= this.percurso) this.guardar();
  }

  /** O corpo do carrinho fere quem está no trilho: você, a cada carrinho; os comuns, uma vez; os barris acendem. */
  atropelar(antes, andou) {
    const { cena, alvos, passa: n } = this;
    const { jogador, horda, barris } = cena;
    if (Math.abs(jogador.y - this.y) <= TRILHO.meia + 5) {
      for (let i = 0; i < n.atras.length; i++) {
        if (andou < n.atras[i] || Math.abs(this.lugar(i) - jogador.x) > TRILHO.corpo + 5) continue;
        jogador.ferir(TRILHO.dano * this.momentos.dano, TRILHO.causa);
        break;
      }
    }
    alvos.length = 0;
    for (const e of horda.vivos) {
      if (!e.vivo || e.elite || e.tipo.chefe || e.suspenso || e.altura > JUNTO || Math.abs(e.y - this.y) > TRILHO.meia + e.raio || this.feridos.has(e.serie)) continue;
      const d = (e.x - this.x0) * this.rumo; // onde ele está, contado do começo do trilho
      for (const a of n.atras) if (d >= antes - a - TRILHO.corpo && d <= andou - a + TRILHO.corpo && andou >= a) { alvos.push(e); break; }
    }
    for (const e of alvos) {
      this.feridos.add(e.serie);
      if (e.modulo === barris) barris.acender(e, 0.8);
      else cena.danificar(e, e.vidaMax * TRILHO.parte, 'barril', e.x - this.rumo * 20, this.y, TRILHO.empurra, true);
    }
  }

  /** Quem está em (x, y) seria atropelado daqui a "daqui" segundos? É o rosa do trilho, visto pelo robô. */
  fere(x, y, daqui, folga = 6) {
    const { passa: n } = this;
    if (!n || Math.abs(y - this.y) > TRILHO.meia + 5 + folga) return false;
    const andou = Math.max(0, this.t + daqui - TRILHO.aviso) * n.velocidade;
    if (this.t + daqui <= TRILHO.aviso) return false;
    return n.atras.some((a) => andou >= a && Math.abs(this.x0 + this.rumo * (andou - a) - x) < TRILHO.corpo + 5 + folga);
  }

  guardar() {
    this.passa = null;
    for (const c of this.carros) { c.sprite.setVisible(false); c.sombra.setVisible(false); }
    if (this.riscado) { this.riscado = false; this.g.clear(); }
  }

  // O cardume de montinhos

  /** Uma linha de saltos que cruza você, com um vão perto. Eles correm juntos por baixo da terra e saltam um depois do outro. */
  cavarFila() {
    const { cena } = this;
    const { tocas, horda, mare, jogador: { x, y } } = cena;
    const quantos = MONTINHOS.casas - MONTINHOS.vazias;
    if (mare?.ativa && !(mare.fase === 'desce' || (mare.fase === 'baixa' && mare.resta > MONTINHOS.folga))) return false; // a lava os expulsaria no meio do caminho
    tocas.semCavar = Math.max(tocas.semCavar, TENTA * 2); // os soltos esperam, para a fila sair inteira
    if (tocas.cabemNaCena < quantos || !horda.abrirVagas(quantos)) return false;
    const a = (Math.random() * 2 - 1) * MONTINHOS.inclina + (Math.random() < 0.5 ? Math.PI : 0);
    const lado = Math.random() < 0.5 ? 1 : -1;
    const [cx, cy] = [Math.cos(a), Math.sin(a)];
    const meio = (MONTINHOS.casas - 1) / 2;
    // O vão nunca é a sua casa, mas fica perto dela.
    const vao = Math.random() < 0.5 ? 1 + Math.floor(Math.random() * 2) : MONTINHOS.casas - 3 - Math.floor(Math.random() * 2);
    let n = 0;
    for (let i = 0; i < MONTINHOS.casas; i++) {
      if (i >= vao && i < vao + MONTINHOS.vazias) continue;
      const d = (i - meio) * MONTINHOS.passo;
      const px = x + cx * d;
      const py = y + cy * d;
      if (mare?.ativa && mare.emLava(px, py)) continue; // ali não há terra de onde saltar
      if (tocas.correrAte(px - cy * lado * MONTINHOS.longe, py + cx * lado * MONTINHOS.longe, px, py, MONTINHOS.leva, i * MONTINHOS.cada)) n++;
    }
    if (n) { this.momentos.avisar(FAIXAS_DAS_MINAS.montinhos); tocar('koboldCava', cena.jogador); }
    return true;
  }

  // O que o andar chama

  /** O guardião chegou, ou a torre parou: nada novo começa. O que já apitou termina de passar. */
  parar() { this.pedidos.length = 0; }

  limpar() {
    this.parar();
    if (!this.passa) return;
    this.cena.perigos?.apagarDe(this);
    this.guardar();
  }

  desenhar(tempo) {
    if (!this.passa) return;
    const { passa: n, cena, rumo, y } = this;
    this.riscar(tempo);
    if (this.t <= TRILHO.aviso) return;
    const base = cena.jogador.y;
    const quadro = Math.floor(this.andou / RODAS) % 4;
    n.atras.forEach((_, i) => {
      const x = Math.round(this.lugar(i));
      const c = this.carros[i];
      const pula = Math.floor(tempo * 18 + i) % 5 === 0 ? 1 : 0;
      c.sprite.setFrame(CHEIO[quadro]).setPosition(x, Math.round(y) - PE - pula).setFlipX(rumo < 0).setDepth(10 + Math.round(y - base) / 2000).setVisible(true);
      c.sombra.setPosition(x, Math.round(y) + 9).setScale(2.2, 1).setAlpha(0.4).setVisible(true);
    });
  }

  pintar(de, ate, cor, alfa) {
    if (ate <= de) return;
    const y = Math.round(this.y);
    this.g.fillStyle(cor, alfa).fillRect(de, y - TRILHO.meia, ate - de, TRILHO.meia * 2)
      .fillStyle(cor, 0.9).fillRect(de, y - TRILHO.meia, ate - de, 1).fillRect(de, y + TRILHO.meia - 1, ate - de, 1);
  }

  /** As duas barras do trilho piscam em rosa antes. Com os carrinhos na tela, ele fica rosa, menos no vão do trem, que vai em azul. */
  riscar(tempo) {
    const g = this.g.clear();
    const y = Math.round(this.y);
    const meia = TELA.width / 2 + ALEM;
    const [de, ate] = [this.cena.jogador.x - meia, this.cena.jogador.x + meia];
    this.riscado = true;
    if (this.t <= TRILHO.aviso) {
      if (Math.floor(tempo * 8) % 2) g.fillStyle(COR.perigo, 0.95).fillRect(de, y - 9, meia * 2, 3).fillRect(de, y + 7, meia * 2, 3);
      return;
    }
    if (this.passa.atras.length < 2) { this.pintar(de, ate, COR.perigo, 0.34); return; }
    const [frente, fundo] = [this.lugar(2) - this.rumo * FOLGA, this.lugar(3) + this.rumo * FOLGA];
    const a = Math.max(de, Math.min(ate, Math.min(frente, fundo)));
    const b = Math.max(de, Math.min(ate, Math.max(frente, fundo)));
    this.pintar(de, a, COR.perigo, 0.34);
    this.pintar(a, b, COR.seguro, 0.3);
    this.pintar(b, ate, COR.perigo, 0.34);
  }
}
