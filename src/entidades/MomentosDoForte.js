import { pontosDaFormacao } from '../sistemas/formacoes.js';
import { COR } from '../arte/paleta.js';
import { tocar } from '../sistemas/som.js';
import { Botas, pisar, pontosDasPisadas } from './Pisadas.js';

/** O que faz parte só do Forte dos Gigantes: a fileira de escudos, os passos do Rei e a muralha que sobe. */
export const FAIXAS_DO_FORTE = {
  fileira: ['Fileira de escudos', 'Passe pelo vão e bata nas costas', 0xaab4c4],
  passos: ['Passos do Rei', 'As pisadas abrem buracos. Saia da linha', 0xc4b8a8],
  muralha: ['A muralha sobe', 'Passe por um portão e pare os arremessadores', 0x9fdcff],
};
const FILEIRA = { velocidade: 46, marcha: 12, longe: 400, repete: 2.08, some: 380 }; // repete: quatro passos do som da marcha
const PASSOS = {
  pisadas: 7, passo: 58, lado: 20, cada: 0.35, folga: 2.4, vira: [1.05, 2.1],
  raio: 34, aviso: 1.1, dano: 12, parte: 0.6,
  cratera: { raio: 22, dura: 12, entre: 62, maximo: 6 },
  causa: { nome: 'Passos do Rei', artigo: 'os' },
};
const MURALHA = {
  comprimento: 560, longe: 130, largura: 24, vaos: [150, 410], meia: 34,
  sobe: 1.5, segura: 1, desce: 0.6, // já segura quando passou de dois terços da altura
  atras: 80, entre: 84, salto: 130, cada: 0.35, // os quatro que lançam por cima dela
  aviso: 0.8, // sem ninguém lá atrás, ela espera isto e desce
};
const PEDRA = 40; // altura de um trecho desenhado
const PES = 10; // o pé do trecho fica abaixo do ponto dele

const SOMBRA = 0x0b0e1c;
const PILAR = 6; // folga do desenho da ombreira: assim a pedra dela acaba bem na beira do portão

/** Os trechos da parede, de cima para baixo, e por cima deles uma ombreira de cada lado de cada portão. "y" conta do começo da parede até o pé do trecho. */
export function trechosDaMuralha({ comprimento, vaos, meia } = MURALHA) {
  const trechos = [];
  let de = 0;
  for (let i = 0; i <= vaos.length; i++) {
    const ate = i < vaos.length ? vaos[i] - meia : comprimento;
    const quantos = Math.ceil((ate - de) / PEDRA);
    // O que não fecha a conta sobra para fora da tela, nas pontas, ou se divide entre todos, no meio.
    const passo = i > 0 && i < vaos.length ? (ate - de - PEDRA) / (quantos - 1) : PEDRA;
    for (let k = 0; k < quantos; k++) trechos.push({ y: i ? de + PEDRA + k * passo : ate - (quantos - 1 - k) * passo, quadro: `muralha_${(k + i) % 2}`, portao: false });
    if (i > 0) trechos.push({ y: de + PEDRA - PILAR, quadro: 'muralha_p', portao: true });
    if (i < vaos.length) trechos.push({ y: ate + PILAR, quadro: 'muralha_p', portao: true });
    de = ate + meia * 2;
  }
  return trechos.sort((a, b) => a.portao - b.portao || a.y - b.y);
}
const TRECHOS = trechosDaMuralha();

export class MomentosDoForte {
  constructor(momentos) {
    const { cena } = momentos;
    this.momentos = momentos;
    this.cena = cena;
    this.marcham = []; // a fileira que está em cena
    this.semMarcha = 0; // segundos até o som da marcha recomeçar
    // Passos do Rei: uma passagem por vez, com as marcas nascendo na ordem em que ele pisa.
    this.passagens = 0;
    this.intervalo = 0;
    this.semPasso = 0;
    this.rumo = 0;
    this.linha = null;
    this.t = 0;
    this.postas = 0;
    this.botas = new Botas(cena);
    this.pisou = this.pisou.bind(this);
    // A muralha
    this.fase = ''; // sobe, fica ou desce
    this.relogio = 0;
    this.x = 0;
    this.y = 0;
    this.lado = 1;
    this.dura = 0;
    this.parede = null;
    this.defensores = [];
    this.pedras = TRECHOS.map((p) => cena.add.image(0, 0, 'arte', p.quadro).setOrigin(0.5, 1).setVisible(false));
    this.chao = cena.add.graphics().setDepth(1.2);
    this.riscado = false;
  }

  // Fileira de escudos

  /** Nove Escudeiros ombro a ombro atravessam a tela em linha reta, com um vão. */
  fileira({ quantos }) {
    const { cena } = this;
    if (!cena.horda.abrirVagas(quantos)) return false;
    const { x, y } = cena.jogador;
    this.marcham.length = 0;
    for (const p of pontosDaFormacao('parede', x, y, quantos, Math.random, 0)) {
      const e = cena.surgir('escudeiro', 1, p);
      if (!e) break;
      e.velocidade = FILEIRA.velocidade;
      e.atravessa = true;
      e.marcha = FILEIRA.marcha;
      e.vx = p.vx;
      e.vy = p.vy;
      e.mira = Math.atan2(p.vy, p.vx);
      e.fase = 0; // todos com o mesmo pé
      e.daCena = true;
      this.marcham.push(e);
    }
    this.momentos.avisar(FAIXAS_DO_FORTE.fileira);
    this.semMarcha = 0;
    return true;
  }

  /** Quem terminou de marchar vira um Escudeiro comum. Quem ficou longe demais sai em paz, em vez de reaparecer na sua frente. */
  acompanhar(dt) {
    const { marcham } = this;
    if ((this.semMarcha -= dt) <= 0) this.soarMarcha();
    for (let i = marcham.length - 1; i >= 0; i--) {
      const e = marcham[i];
      if (e.vivo && e.daCena && e.marcha > 0) continue;
      if (e.vivo && e.daCena) this.liberar(e);
      marcham[i] = marcham[marcham.length - 1];
      marcham.pop();
    }
  }

  /** O som da marcha vem de quem está mais perto, e cresce com a chegada dele. */
  soarMarcha() {
    const { jogador } = this.cena;
    this.semMarcha = FILEIRA.repete;
    let perto = null;
    let menor = Infinity;
    for (const e of this.marcham) {
      const d = Math.hypot(e.x - jogador.x, e.y - jogador.y);
      if (e.vivo && e.marcha > FILEIRA.repete / 2 && d < menor) { menor = d; perto = e; } // o último começa a tempo de acabar com a marcha
    }
    if (perto) tocar('fileiraMarcha', { x: perto.x, y: perto.y, v: 1 - 0.5 * Math.min(1, menor / FILEIRA.some) });
  }

  liberar(e) {
    const { jogador } = this.cena;
    e.daCena = false;
    e.velocidade = e.tipo.velocidade;
    if (Math.hypot(e.x - jogador.x, e.y - jogador.y) < FILEIRA.longe) return;
    e.vivo = false;
    e.sprite.setVisible(false);
  }

  // Passos do Rei

  passos({ vezes, intervalo }) {
    this.passagens = vezes;
    this.intervalo = intervalo;
    this.semPasso = PASSOS.folga; // a faixa aparece antes da primeira marca
    this.rumo = Math.random() * Math.PI * 2;
    this.momentos.avisar(FAIXAS_DO_FORTE.passos);
  }

  /** Ele atravessa por cima de você, a pisada do meio bem no seu lugar. A passagem seguinte vem de outro rumo. */
  comecarPassagem() {
    const { x, y } = this.cena.jogador;
    this.passagens--;
    this.semPasso = this.intervalo;
    this.linha = pontosDasPisadas({ x, y, angulo: this.rumo, pisadas: PASSOS.pisadas, passo: PASSOS.passo, lado: PASSOS.lado });
    this.t = 0;
    this.postas = 0;
    const [de, ate] = PASSOS.vira;
    this.rumo += (de + Math.random() * (ate - de)) * (Math.random() < 0.5 ? 1 : -1);
  }

  andarPassagem(dt) {
    const { cena, linha } = this;
    this.t += dt;
    while (this.linha && this.t >= this.postas * PASSOS.cada) {
      const i = this.postas++;
      const { x, y } = linha[i];
      cena.perigos.criar({ forma: 'circulo', x, y, raio: PASSOS.raio, aviso: PASSOS.aviso, dano: PASSOS.dano * this.momentos.dano, causa: PASSOS.causa, dono: this, abre: i % 2 === 1, aoDisparar: this.pisou });
      this.botas.descer(x, y, PASSOS.aviso, i % 2 === 1);
      if (this.postas >= linha.length) this.linha = null;
    }
  }

  /** A segunda, a quarta e a sexta deixam um buraco. */
  pisou(p) { pisar(this.cena, p.x, p.y, { raio: PASSOS.raio, parte: PASSOS.parte, cratera: p.abre ? PASSOS.cratera : null }); }

  // A muralha

  /** Uma parede de cima a baixo da tela, do lado para onde você olha, com dois portões e quatro Arremessadores atrás. */
  muralha({ quantos, dura }) {
    const { cena } = this;
    if (this.fase || !cena.horda.abrirVagas(quantos)) return false;
    const { jogador } = cena;
    this.lado = jogador.olhar < 0 ? -1 : 1;
    this.x = Math.round(jogador.x + this.lado * MURALHA.longe);
    this.y = Math.round(jogador.y - MURALHA.comprimento / 2);
    this.dura = dura;
    this.quantos = quantos;
    this.fase = 'sobe';
    this.relogio = 0;
    this.semNinguem = 0;
    this.momentos.avisar(FAIXAS_DO_FORTE.muralha);
    tocar('muralhaSobe', this.meio());
    cena.efeitos.tremer(1.8, MURALHA.sobe * 1000);
    return true;
  }

  /** O ponto da parede mais perto de você: é de lá que vem o som. */
  meio() { return { x: this.x, y: this.cena.jogador.y }; }

  avancarMuralha(dt) {
    const antes = this.relogio;
    this.relogio += dt;
    if (this.fase === 'sobe') {
      if (antes < MURALHA.segura && this.relogio >= MURALHA.segura) this.firmar();
      if (this.relogio >= MURALHA.sobe) { this.fase = 'fica'; this.relogio = 0; }
    } else if (this.fase === 'fica') {
      let restam = 0;
      for (const e of this.defensores) if (e.vivo && e.daCena) restam++;
      this.semNinguem = restam ? 0 : this.semNinguem + dt;
      if (this.relogio >= this.dura || this.semNinguem >= MURALHA.aviso) this.descerMuralha();
    } else if (this.relogio >= MURALHA.desce) this.guardarMuralha();
  }

  /** Já alta o bastante para segurar: quem estava embaixo é empurrado, e os quatro saltam para trás dela. */
  firmar() {
    const { cena } = this;
    this.parede = cena.barreiras?.segmento({
      x: this.x, y: this.y, x2: this.x, y2: this.y + MURALHA.comprimento, largura: MURALHA.largura,
      vaos: MURALHA.vaos, meia: MURALHA.meia, tempo: this.dura + MURALHA.sobe,
    });
    this.defensores.length = 0;
    for (let i = 0; i < this.quantos; i++) {
      const e = cena.surgir('arremessador', 1, { x: this.x + this.lado * MURALHA.atras, y: this.y + MURALHA.comprimento / 2 + (i - (this.quantos - 1) / 2) * MURALHA.entre }, { reserva: true });
      if (!e) break;
      e.daCena = true;
      e.altura = MURALHA.salto + i * 45; // um depois do outro
      e.espera = MURALHA.sobe - MURALHA.segura + i * MURALHA.cada; // um a cada tanto: a chuva não para, mas nunca cai junta
      this.defensores.push(e);
    }
  }

  descerMuralha() {
    if (this.fase !== 'sobe' && this.fase !== 'fica') return;
    this.fase = 'desce';
    this.relogio = 0;
    this.soltarParede();
    tocar('muralhaDesce', this.meio());
    this.cena.efeitos.tremer(1.4, MURALHA.desce * 1000);
    for (const p of TRECHOS) if (p.portao) this.cena.efeitos.fagulhas?.('gelo', 4, this.x, this.y + p.y, 80);
  }

  /** O caminho abre, e quem sobrou vira Arremessador comum. */
  soltarParede() {
    this.parede?.retirar();
    this.parede = null;
    for (const e of this.defensores) if (e.vivo && e.daCena) { e.daCena = false; e.altura = 0; }
    this.defensores.length = 0;
  }

  guardarMuralha() {
    this.fase = '';
    this.soltarParede();
    for (const s of this.pedras) s.setVisible(false);
    if (this.riscado) { this.riscado = false; this.chao.clear(); }
  }

  // O que o andar chama

  /** Roda em todo quadro, também com o guardião em cena, para o que já começou terminar. */
  avancar(dt) {
    if (this.marcham.length) this.acompanhar(dt);
    if (this.linha) this.andarPassagem(dt);
    else if (this.passagens > 0 && (this.semPasso -= dt) <= 0) this.comecarPassagem();
    this.botas.avancar(dt);
    if (this.fase) this.avancarMuralha(dt);
  }

  /** O guardião chegou, ou a torre parou: nada novo começa. O que tem aviso no chão termina. */
  parar() {
    this.passagens = 0;
    this.linha = null; // as marcas que já estão no chão ainda caem
    this.descerMuralha();
  }

  /** Some com tudo, na hora. */
  limpar() {
    this.passagens = 0;
    this.linha = null;
    this.cena.perigos?.apagarDe(this);
    this.botas.limpar();
    this.guardarMuralha();
    for (const e of this.marcham) if (e.vivo && e.daCena) { e.daCena = false; e.marcha = 0; e.atravessa = false; e.velocidade = e.tipo.velocidade; }
    this.marcham.length = 0;
  }

  desenhar(tempo) {
    this.botas.desenhar(tempo);
    if (this.fase) this.desenharMuralha();
  }

  /** Cada trecho sobe do chão um pouco depois do vizinho, dos portões para as pontas. No chão, o azul mostra por onde se passa. */
  desenharMuralha() {
    const { fase, relogio, x, y } = this;
    for (let i = 0; i < TRECHOS.length; i++) {
      const p = TRECHOS[i];
      const espera = Math.min(Math.abs(p.y - MURALHA.vaos[0]), Math.abs(p.y - MURALHA.vaos[1])) / 400;
      const s = this.pedras[i];
      const f = fase === 'sobe' ? Math.max(0, Math.min(1, (relogio - espera) / (MURALHA.sobe * 0.62))) : fase === 'fica' ? 1 : 1 - relogio / MURALHA.desce;
      if (f <= 0) { s.setVisible(false); continue; }
      const altura = fase === 'sobe' && f < 1 ? f * (1.7 - 0.7 * f) : f;
      const treme = f < 1 && Math.floor(relogio * 24 + i) % 2 ? 1 : 0;
      s.setPosition(x + treme, y + p.y + PES).setScale(1, altura).setAlpha(1).setDepth(9.8 + i / 10000).setVisible(true);
    }
    this.riscar(fase === 'sobe' ? relogio / MURALHA.sobe : fase === 'fica' ? 1 : 1 - relogio / MURALHA.desce, fase === 'sobe');
  }

  riscar(f, nasce) {
    const g = this.chao.clear();
    const { x, y } = this;
    this.riscado = true;
    const l = MURALHA.largura / 2;
    if (nasce) g.fillStyle(COR.seguro, 0.16 + 0.12 * (Math.floor(this.relogio * 8) % 2)).fillRect(x - l, y, l * 2, MURALHA.comprimento);
    // A luz vem da esquerda, como em todo o andar: a sombra deitada é o que dá altura à parede.
    let de = 0;
    for (let i = 0; i <= MURALHA.vaos.length; i++) {
      const ate = i < MURALHA.vaos.length ? MURALHA.vaos[i] - MURALHA.meia : MURALHA.comprimento;
      g.fillStyle(SOMBRA, 0.42 * f).fillRect(x + l, y + de + 6, Math.round(13 * f), ate - de + 4);
      g.fillStyle(SOMBRA, 0.2 * f).fillRect(x + l + Math.round(13 * f), y + de + 10, Math.round(6 * f), ate - de);
      de = ate + MURALHA.meia * 2;
    }
    for (const v of MURALHA.vaos) {
      g.fillStyle(COR.seguro, 0.22 * f).fillRect(x - l - 6, y + v - MURALHA.meia + 4, l * 2 + 12, MURALHA.meia * 2 - 8);
      g.fillStyle(COR.seguro, 0.7 * f).fillRect(x - l - 6, y + v - MURALHA.meia + 4, l * 2 + 12, 2).fillRect(x - l - 6, y + v + MURALHA.meia - 6, l * 2 + 12, 2);
    }
  }
}
