import { PACTOS } from '../dados/pactos.js';
import { UNIAO } from '../dados/uniao.js';
import { COR } from '../arte/paleta.js';
import { dadosDoPoder } from '../sistemas/cartas.js';
import { espacosDePoder } from '../sistemas/equipamentos.js';
import { PODERES } from '../dados/poderes.js';
import { EVENTOS } from '../dados/eventos.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { BIGORNA } from '../dados/bigorna.js';
import { comForma, desperta, parteDaProva } from '../sistemas/despertas.js';
import { rupturaDe } from '../sistemas/rupturas.js';
import { FRENESI } from '../dados/frenesi.js';
import { AGENDA } from '../dados/chefes.js';
import { parteDoFrenesi } from '../sistemas/frenesi.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { nivelDaTecnica } from '../sistemas/tecnicas.js';
import { TRACOS } from '../dados/tracos.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { opcoes } from '../sistemas/opcoes.js';
import { ambientar, perigoDaPartida } from '../sistemas/musica.js';
import { DESPERTAR } from '../dados/despertar.js';
import { pronto } from '../sistemas/despertar.js';
import { manaDoNivel } from '../sistemas/niveis.js';
import { velaAcesa } from '../sistemas/reliquias.js';
import { PRATOS } from '../dados/vila.js';
import { FUSOES } from '../dados/fusoes.js';
import { fusoesProntas } from '../sistemas/treino.js';
import { alvoAtual, caminho } from '../sistemas/plano.js';
import { texto, relogio, milhar, vidaEmNumero } from './ui.js';
import { AvisoDaGuilda } from './avisoDaGuilda.js';
import { PEDRA, TOM, VIDA, ret, vaga, bloco, barra, caveira } from './pecas.js';
import { RADAR, pontosDoRadar, pontoDaSeta } from './radar.js';
import { TELA, escalaDaInterface, lugaresDaInterface } from '../sistemas/tela.js';
import { quebrar } from '../sistemas/mudancas.js';

const X = 10; // margem da coluna esquerda
const PASSO = 24; // de uma casa de 22 para a outra
/** Esquiva, habilidade e Despertar, com a tecla embaixo de cada um. */
const ACOES = [{ tecla: 'Q', x: -48, l: 28, escala: 1 }, { tecla: 'Espaço', x: 0, l: 40, escala: 2 }, { tecla: 'E', x: 48, l: 28, escala: 1 }];

/** Uma lasca de luz para cada nível da Ruptura, na borda de cima da casa. "nivel" pode vir de fora, para mostrar o que a carta em foco faria. */
export function marcasDaRuptura(g, x, y, l, ruptura, desde = 0) {
  const cor = RUPTURAS[ruptura?.id]?.cor;
  if (cor === undefined) return;
  // A segunda desce pela borda da esquerda, uma lasca por nível: em cima não há lugar para as duas.
  const { outra } = ruptura;
  for (let i = 0; i < (outra?.nivel ?? 0); i++) {
    const yi = y + 3 + i * 6;
    ret(g, x - 2, yi, 4, 6, PEDRA.funda);
    ret(g, x - 1, yi + 1, 2, 4, RUPTURAS[outra.id].cor);
    ret(g, x - 1, yi + 1, 1, 1, 0xffffff);
  }
  const passo = ruptura.nivel > 3 ? 5 : 6; // quatro só cabem na casa de 22 encostadas
  const x0 = Math.round(x + (l - ruptura.nivel * passo) / 2);
  // As quatro ficam em outro passo: pintadas todas, elas cobrem as três de antes.
  for (let i = ruptura.nivel > 3 ? 0 : desde; i < ruptura.nivel; i++) {
    ret(g, x0 + i * passo, y - 2, 6, 4, PEDRA.funda);
    ret(g, x0 + i * passo + 1, y - 1, 4, 2, cor);
    ret(g, x0 + i * passo + 1, y - 1, 1, 1, 0xffffff);
  }
}

/** Os dois desenhos pequenos ao lado dos abates: a luz dos guardiões e o Brilho. */
const LOSANGO = [1, 3, 5, 7, 5, 3, 1];
const PONTA = [1, 1, 3, 7, 3, 1, 1];
function luzinha(g, x, y, linhas, cor, contorno = PEDRA.funda) {
  linhas.forEach((l, i) => ret(g, x - (l - 1) / 2 - 1, y + i - 4, l + 2, 3, contorno));
  linhas.forEach((l, i) => ret(g, x - (l - 1) / 2, y + i - 3, l, 1, cor));
  ret(g, x, y - 1, 1, 3, 0xffffff);
}
export const COR_DO_LUME = 0xffe08c;
export const COR_DO_BRILHO = 0x8fdcff;

const VEU_DA_BARRA = 0.3; // quanto sobra das barras de vida com um guardião atrás

/** Informações sobre a partida, desenhadas por cima do jogo. */
export class Interface extends Phaser.Scene {
  constructor() { super('Interface'); }

  create({ jogo }) {
    this.jogo = jogo;
    const e = escalaDaInterface();
    const { l: width, a: height, direita: DIREITA } = this.lugar = lugaresDaInterface(TELA.width / e, TELA.height / e);
    this.escala = e;
    this.dica = '';
    this.veu = 1;
    const t = (x, y, dados = {}) => texto(this, x, y, '', { contorno: true, ...dados });
    const casa = (i, conta = {}) => ({ icone: this.add.image(X + 11 + i * PASSO, 0, 'arte', 'icone_fogo').setVisible(false), conta: t(X + 22 + i * PASSO, 0, { origem: 1, ...conta }) });
    this.barras = this.add.graphics();

    // Esquerda: o que é seu
    this.abates = t(X + 13, 10);
    this.lumes = t(0, 10);
    this.brilhos = t(0, 10);
    this.vida = t(X + 58, 27, { origem: 0.5 });
    this.espacos = Array.from({ length: 5 }, (_, i) => casa(i, { cor: COR.ouro }));
    this.tecnicas = Array.from({ length: 2 }, (_, i) => casa(i, { cor: COR.ouro }));
    this.reliquias = Array.from({ length: 4 }, (_, i) => casa(i));
    this.regras = Array.from({ length: 9 }, (_, i) => casa(i)); // 2 emblemas, 3 traços, 3 pactos e o prato, na mesma fileira
    this.alvo = [this.add.image(X + 11, 0, 'arte', 'icone_fogo'), ...[0, 1].flatMap((i) => [this.add.image(X + 37 + i * 42, 0, 'arte', 'icone_fogo'), t(X + 47 + i * 42, 0)])];
    this.alvoPronto = texto(this, X + 28, 0, 'Fusão pronta!', { contorno: true, cor: COR.ouro });
    this.objetivo = texto(this, X + 18, 0, '');

    // Centro: relógio e chefes
    this.tempo = t(width / 2, 7, { origem: 0.5, escala: 2 });
    this.andar = t(width / 2, 34, { origem: 0.5 });
    this.chefes = [0, 1].map((i) => t(width / 2, 33 + i * 30, { origem: 0.5 }).setVisible(false));
    this.vidasDosChefes = [0, 1].map((i) => t(width / 2, 47 + i * 30, { origem: 0.5 }).setVisible(false));

    // Direita: o que vem de fora
    this.nivel = t(DIREITA, 7, { origem: 1, escala: 2 });
    this.fundoDoRadar();
    this.pontos = this.add.graphics();
    this.esperaDoRadar = 0;
    this.evento = texto(this, DIREITA - 8, 102, '', { origem: 1 });
    this.favorecidos = [0, 1, 2].map((i) => this.add.image(DIREITA - 11 - i * PASSO, 133, 'arte', 'icone_fogo').setVisible(false));
    this.frenesi = t(DIREITA, 0, { origem: 1 });
    this.semSom = texto(this, DIREITA, height - 18, 'Sem som (M)', { origem: 1, contorno: true, cor: PEDRA.fraco }).setVisible(false);

    this.criarAcoes();
    this.setas = Array.from({ length: 8 }, () => this.add.image(0, 0, 'arte', 'seta').setVisible(false));
    this.faixa = this.add.graphics();
    const { faixa } = this.lugar;
    this.tituloDaFaixa = t(width / 2, faixa + 4, { origem: 0.5, escala: 2 });
    this.textoDaFaixa = t(width / 2, faixa + 28, { origem: 0.5 });
    this.iconesDaFaixa = [0, 1, 2].map(() => this.add.image(0, 0, 'arte', 'icone_fogo').setVisible(false));
    this.conselho = t(width / 2, faixa + 23, { origem: 0.5, cor: COR.ouro, alinhar: 1 });
    this.dano = this.add.graphics().setAlpha(0);
    for (let i = 0; i < 6; i++) {
      this.dano.lineStyle(3, COR.vermelho, 0.75 - i * 0.12).strokeRect(i * 3 + 1, i * 3 + 1, width - i * 6 - 2, height - i * 6 - 2);
    }
    this.guilda = new AvisoDaGuilda(this, jogo);
    const ferido = () => this.dano.setAlpha(1);
    jogo.events.on('ferido', ferido);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => jogo.events.off('ferido', ferido));
  }

  fundoDoRadar() {
    const { y, raio } = RADAR;
    const x = this.lugar.radarX;
    this.add.graphics().fillStyle(PEDRA.funda).fillCircle(x, y, raio + 3).fillStyle(PEDRA.pedra).fillCircle(x, y, raio + 2)
      .fillStyle(PEDRA.funda, 1).fillCircle(x, y, raio).lineStyle(1, PEDRA.junta).strokeCircle(x, y, raio * 0.55);
  }

  criarAcoes() {
    const { base, meio } = this.lugar;
    this.casasDeAcao = this.add.graphics();
    const teclas = this.add.graphics();
    const icones = ['icone_esquiva', this.jogo.especial.dados.icone, 'icone_despertar'];
    this.acoes = ACOES.map(({ tecla, x: lado, l, escala }, i) => {
      const x = meio + lado;
      const y = base - l;
      const apagado = this.add.image(x, y + l / 2, 'arte', icones[i]).setScale(escala).setAlpha(0.28);
      const icone = this.add.image(x, y + l / 2, 'arte', icones[i]).setScale(escala);
      const nome = texto(this, x, base + 1, tecla, { origem: 0.5, cor: PEDRA.texto });
      const larg = Math.ceil(nome.width) + 8;
      bloco(teclas, x - larg / 2, base + 2, larg, 13, TOM.pedra);
      const conta = texto(this, x + l / 2, y + l - 14, '', { origem: 1, contorno: true, cor: COR.ouro });
      return { x, y, l, icone, apagado, conta, partes: [apagado, icone, nome, conta] };
    });
    this.partesDasAcoes = [this.casasDeAcao, teclas, ...this.acoes.flatMap((a) => a.partes)];
  }

  escrever(t, valor) { if (t.text !== valor) t.setText(valor); }

  /** Mostra ícone e número numa casa, ou esconde os dois. */
  encher({ icone, conta }, y, quadro, valor = '') {
    icone.setVisible(Boolean(quadro));
    if (quadro) { icone.setFrame(quadro).setY(y + 11); conta.setY(y + 10); }
    this.escrever(conta, quadro ? valor : '');
  }

  desenharVida(g, estado, atributos, tempo) {
    const parte = Math.max(0, estado.vida / atributos.vidaMax);
    const [cor, luz] = parte <= 0.3 && Math.floor(tempo / 220) % 2 ? VIDA.aviso : VIDA.cheia;
    barra(g, X, 29, 116, 10, parte, cor, luz);
    // O escudo do Cálice Escuro é uma faixa por cima da vida.
    const escudo = estado.reliquias.calice?.escudo ?? 0;
    if (escudo >= 1) ret(g, X, 29, 116 * Math.min(1, escudo / atributos.vidaMax), 3, RELIQUIAS.calice.cor);
    this.escrever(this.vida, `${Math.ceil(estado.vida)}/${atributos.vidaMax}`);
  }

  /** Ao lado dos abates, quanta luz de guardião e quanto Brilho você já tem. Quem acabou de chegar pisca. */
  desenharLuzes(g, estado, tempo) {
    let x = this.abates.x + this.abates.width + 14;
    for (const [t, quantos, forma, cor] of [[this.lumes, estado.lumes ?? 0, LOSANGO, COR_DO_LUME], [this.brilhos, estado.brilhos ?? 0, PONTA, COR_DO_BRILHO]]) {
      this.escrever(t, quantos ? String(quantos) : '');
      if (t.quantos !== quantos) { t.pisca = t.quantos !== undefined && quantos > t.quantos ? tempo + 1200 : 0; t.quantos = quantos; }
      if (!quantos) continue;
      const aceso = t.pisca > tempo && Math.floor(tempo / 120) % 2 === 0;
      luzinha(g, x, 17, forma, aceso ? 0xffffff : cor, aceso ? cor : PEDRA.funda);
      t.setX(x + 7).setTint(aceso ? 0xffffff : cor);
      x += 7 + t.width + 11;
    }
  }

  /** Casas de poder. A borda engrossa e fica dourada nos que o evento favorece; embaixo, o medidor de cada um. */
  desenharPoderes(g, estado) {
    const ids = Object.keys(estado.poderes);
    const total = Math.max(espacosDePoder(estado), ids.length);
    this.espacos.forEach((e, i) => {
      const id = ids[i];
      const dados = id && comForma(estado, id, dadosDoPoder(id));
      const x = X + i * PASSO;
      this.encher(e, 45, dados?.icone, id ? String(estado.poderes[id]) : '');
      if (i >= total) return;
      if (!id) { ret(g, x, 45, 22, 22, PEDRA.junta, 0.6); ret(g, x + 1, 46, 20, 20, PEDRA.funda, 0.6); return; }
      if (this.jogo.mundo.bonus(id) > 1) ret(g, x - 1, 44, 24, 24, PEDRA.ouro);
      vaga(g, x, 45, 22, dados.cor);
      if (desperta(estado, id)) for (const [cx, cy] of [[0, 0], [19, 0], [0, 19], [19, 19]]) ret(g, x + cx, 45 + cy, 3, 3, PEDRA.brilho); // quinas de luz: a forma acordou
      marcasDaRuptura(g, x, 45, 22, rupturaDe(estado, id));
      // A prova da fusão enche de baixo para cima, na beira direita da casa.
      const prova = parteDaProva(estado, id);
      if (prova > 0) { const alto = Math.max(1, Math.round(20 * prova)); ret(g, x + 21, 45, 4, 22, PEDRA.funda); ret(g, x + 22, 66 - alto, 2, alto, PEDRA.ouro); }
      const m = this.jogo.poderes[id]?.medidor() ?? null;
      if (m === null) return;
      ret(g, x, 68, 22, 4, PEDRA.funda);
      ret(g, x + 1, 69, 20 * Math.max(0, Math.min(1, m)), 2, m >= 1 ? 0xffffff : dados.cor);
    });
  }

  /** Técnicas, logo abaixo das magias: borda da cor delas, nível e medidor. */
  desenharTecnicas(g, estado, y) {
    const ids = Object.keys(estado.tecnicas);
    this.tecnicas.forEach((casa, i) => {
      const id = ids[i];
      this.encher(casa, y, id && TECNICAS[id].icone, id ? String(nivelDaTecnica(estado, id)) : '');
      if (!id) return;
      const { cor, magia } = TECNICAS[id];
      const x = X + i * PASSO;
      if (this.jogo.mundo.bonus(magia) > 1) ret(g, x - 1, y - 1, 24, 24, PEDRA.ouro);
      const final = Boolean(estado.tecnicas[id].final);
      vaga(g, x, y, 22, final ? PEDRA.ouro : cor, PEDRA.faixa);
      if (final) for (const [cx, cy] of [[0, 0], [19, 0], [0, 19], [19, 19]]) ret(g, x + cx, y + cy, 3, 3, PEDRA.brilho); // quinas de luz: forma final
      const m = this.jogo.poderes[id]?.medidor() ?? null;
      if (m === null) return;
      ret(g, x, y + 23, 22, 4, PEDRA.funda);
      ret(g, x + 1, y + 24, 20 * Math.max(0, Math.min(1, m)), 2, m >= 1 ? 0xffffff : cor);
    });
    return ids.length ? y + 30 : y;
  }

  /** Relíquias carregadas, com o que algumas contam. */
  desenharReliquias(g, { reliquias }, y) {
    const ids = Object.keys(reliquias);
    this.reliquias.forEach((casa, i) => {
      const id = ids[i];
      const r = reliquias[id];
      const conta = id === 'colar' ? String(RELIQUIAS.colar.abates - r.abates) : id === 'pedra' && r.espera > 0 ? String(Math.ceil(r.espera)) : id === 'calice' && r.escudo >= 1 ? String(Math.floor(r.escudo)) : id === 'duasFaces' ? String(RELIQUIAS.duasFaces.abates - r.elites) : '';
      this.encher(casa, y, id && RELIQUIAS[id].icone, conta);
      if (!id) return;
      const gasta = (id === 'pedra' && r.espera > 0) || (id === 'ponteiro' && this.jogo.reliquias.voltou) || (id === 'calice' && r.escudo < 1) || (id === 'vela' && !velaAcesa(this.jogo.estado, this.jogo.atributos.vidaMax));
      casa.icone.setAlpha(gasta ? 0.45 : 1);
      vaga(g, X + i * PASSO, y, 22, PEDRA.pedra);
    });
    return ids.length ? y + 25 : y;
  }

  /** Emblemas, com borda de bronze, e traços, com o que cada um conta. */
  desenharRegras(g, { emblemas, tracos, pactos, vila }, y) {
    const prato = PRATOS[vila.prato];
    const lista = [
      ...Object.keys(emblemas).map((id) => {
        const e = emblemas[id];
        const ganho = id === 'andarilho' ? Math.round(e.forca * EMBLEMAS.andarilho.dano * 100) : id === 'ceifador' ? e.bonus : id === 'raiz' ? (e.parada >= EMBLEMAS.raiz.espera ? 25 : 0) : 0;
        return [EMBLEMAS[id].icone, ganho ? String(ganho) : '', PEDRA.bronze];
      }),
      ...Object.keys(tracos).map((id) => {
        const falta = id === 'golpeUnico' ? TRACOS.golpeUnico.abates - tracos.golpeUnico.abates : id === 'marcha' ? Math.ceil(tracos.marcha.resta) : id === 'exagero' ? Math.ceil(tracos.exagero.espera) : 0;
        return [TRACOS[id].icone, id === 'teimosia' ? String(tracos.teimosia.vezes) : falta > 0 ? String(falta) : id === 'golpeUnico' ? '!' : '', PEDRA.pedra];
      }),
      ...Object.keys(pactos).map((id) => [PACTOS[id].icone, id === 'promessa' && this.jogo.cacadas.espera <= 60 ? String(Math.max(0, Math.ceil(this.jogo.cacadas.espera))) : '', PACTOS[id].cor]),
      ...(prato ? [[prato.icone, '', prato.cor, vila.gasto || (vila.prato === 'mingau' && this.jogo.estado.nivel > prato.niveis)]] : []),
    ];
    this.regras.forEach((casa, i) => {
      this.encher(casa, y, lista[i]?.[0], lista[i]?.[1]);
      casa.icone.setAlpha(lista[i]?.[3] ? 0.45 : 1); // o prato que já deu o que tinha se apaga
      if (lista[i]) vaga(g, X + i * PASSO, y, 22, lista[i][2]);
    });
    return lista.length ? y + 25 : y;
  }

  /** A fusão perseguida e quanto falta em cada elemento. */
  desenharAlvo(g, estado, tempo, y) {
    const id = alvoAtual(estado);
    const c = id && caminho(estado, id);
    const [fusao, ...resto] = this.alvo;
    fusao.setVisible(Boolean(c)).setY(y + 11);
    this.alvoPronto.setVisible(Boolean(c) && !c.falta).setY(y + 3).setAlpha(Math.floor(tempo / 250) % 2 ? 1 : 0.6);
    for (const o of resto) o.setVisible(Boolean(c?.falta));
    if (!c) return y;
    if (this.coberto(y + 22)) { for (const o of [...this.alvo, this.alvoPronto]) o.setVisible(false); return y + 25; }
    ret(g, X, y, 116, 22, PEDRA.funda, 0.75);
    vaga(g, X, y, 22, PEDRA.ouro);
    fusao.setFrame(FUSOES[id].icone);
    c.partes.forEach((p, i) => {
      resto[i * 2].setFrame(PODERES[p.elemento].icone).setY(y + 11);
      this.escrever(resto[i * 2 + 1], `${p.nivel}/${p.pede}`);
      resto[i * 2 + 1].setY(y + 3).setTint(p.nivel >= p.pede ? COR.ouro : COR.texto);
    });
    return y + 25;
  }

  /** O que fazer agora: a missão do Chamado ou o passo seguinte do andar. */
  oQueFazer({ tracos, noAndar }, mundo) {
    const m = tracos.chamado?.missao;
    if (m) return `${Math.min(m.feito, m.meta)}/${m.meta} ${TRACOS.chamado.missoes[m.tipo].texto} (${Math.ceil(m.falta)} s)`;
    if (this.jogo.treino && fusoesProntas(this.jogo.estado).length) return 'Aperte F para fundir';
    if (this.jogo.escadaria.aberta) return 'Suba a escadaria';
    if (mundo.chefes[0]?.objetivo) return mundo.chefes[0].objetivo;
    const chefe = mundo.chefes[0]?.dados;
    if (chefe) return `Derrote ${chefe.artigo || 'o'} ${chefe.nome.replace(/^O /, '')}`;
    if (this.jogo.treino?.calmo) return 'Aperte T para testar';
    return noAndar < AGENDA.chega ? `Chefe em ${relogio(AGENDA.chega - noAndar)}` : '';
  }

  desenharObjetivo(g, estado, mundo, y) {
    const frase = this.coberto(y + 18) ? '' : this.oQueFazer(estado, mundo);
    this.escrever(this.objetivo, frase);
    if (!frase) return;
    const missao = Boolean(estado.tracos.chamado?.missao);
    this.objetivo.setY(y + 2).setTint(missao ? TRACOS.chamado.cor : PEDRA.texto);
    ret(g, X, y, this.objetivo.width + 24, 18, PEDRA.funda, 0.85);
    ret(g, X + 5, y + 5, 8, 8, missao ? TRACOS.chamado.cor : PEDRA.texto);
    ret(g, X + 6, y + 6, 6, 6, PEDRA.funda);
  }

  /** Algum guardião está com a cabeça atrás das barras de vida? A folga do desenho em volta do corpo não conta. */
  atrasDaBarra(chefes) {
    const { meio, barraDoChefe: m } = this.lugar;
    const { scrollX, scrollY } = this.jogo.cameras.main;
    const embaixo = 42 + chefes.length * 30; // com as brasas do Titã
    return chefes.some(({ e: { sprite: s } }) => {
      if (!s.visible) return false;
      const x = (s.x - scrollX) / this.escala;
      const topo = (s.y - s.displayHeight * (s.originY - 0.2) - scrollY) / this.escala;
      const base = (s.y + s.displayHeight * (1 - s.originY) - scrollY) / this.escala;
      return topo < embaixo && base > 33 && Math.abs(x - meio) < m + (s.displayWidth * 0.3) / this.escala;
    });
  }

  desenharChefes(g, chefes, delta) {
    const { meio, barraDoChefe: m } = this.lugar;
    // Com a cabeça de um guardião atrás delas, as barras ficam quase transparentes: a pose dele é o aviso.
    const passo = delta / 200;
    const alvo = this.atrasDaBarra(chefes) ? VEU_DA_BARRA : 1;
    this.veu = alvo < this.veu ? Math.max(alvo, this.veu - passo) : Math.min(alvo, this.veu + passo);
    const { veu } = this;
    this.chefes.forEach((t, i) => {
      const c = chefes[i];
      const vida = this.vidasDosChefes[i];
      t.setVisible(Boolean(c));
      vida.setVisible(Boolean(c));
      if (!c) return;
      t.setAlpha(Math.min(1, veu + 0.25)); // o nome continua legível
      const y = 48 + i * 30;
      vida.setAlpha(Math.min(1, veu + 0.5)); // pequeno e em cima da cor, ele some antes do nome
      this.escrever(vida, vidaEmNumero(c));
      // Onde o título não cabe, fica só o nome.
      const quem = c.rotulo ?? c.dados; // a Fênix troca o nome da barra pelo do ovo
      if (t.chefe !== quem) { t.chefe = quem; t.setText(`${quem.nome}, ${quem.titulo}`); if (t.width > m * 2 + 12) t.setText(quem.nome); }
      const parte = Math.max(0, c.parteDaVida);
      const cheia = Math.min(1, veu + 0.2); // a vida se lê mesmo assim
      ret(g, meio - t.width / 2 - 6, y - 15, t.width + 12, 15, PEDRA.funda, 0.6 * veu);
      ret(g, meio - m, y, m * 2, 13, PEDRA.funda, veu);
      ret(g, meio - m + 1, y + 1, m * 2 - 2, 11, PEDRA.pedra, veu);
      ret(g, meio - m + 3, y + 3, (m * 2 - 6), 7, VIDA.fundo, veu);
      ret(g, meio - m + 3, y + 3, (m * 2 - 6) * parte, 7, c.e.cor ?? VIDA.cheia[0], cheia);
      ret(g, meio - m + 3, y + 3, (m * 2 - 6) * parte, 2, c.e.cor ? 0xffffff : VIDA.cheia[1], (c.e.cor ? 0.45 : 1) * cheia);
      for (const x of [meio - m - 2, meio + m - 4]) { ret(g, x, y, 6, 13, PEDRA.funda, veu); ret(g, x + 1, y + 1, 4, 11, PEDRA.bronze, veu); }
      c.desenharMarca?.(g, meio + m, y + 16, meio - m); // o tamanho do Titã, em brasas, e o tempo do ovo da Fênix
    });
  }

  /** O relógio é o do andar. Com a escadaria aberta, ele conta quanto falta para subir. */
  escreverAndar(estado, mundo) {
    const { escadaria } = this.jogo;
    this.escrever(this.tempo, escadaria.aberta ? `0:${String(Math.ceil(escadaria.falta)).padStart(2, '0')}` : relogio(estado.noAndar));
    this.tempo.setTint(escadaria.aberta ? COR.ouro : COR.texto);
    this.escrever(this.andar, mundo.chefes.length ? '' : escadaria.aberta ? 'A subida continua sozinha' : `${mundo.andar.numero}. ${mundo.andar.nome}`);
  }

  /** Evento ativo e os elementos que ele fortalece. Devolve onde a coluna continua. */
  desenharEvento(g, mundo) {
    const { direita: DIREITA } = this.lugar;
    const d = mundo.ativo ? EVENTOS[mundo.agora.id] : null;
    this.escrever(this.evento, d ? `${d.nome} ${Math.ceil(mundo.agora.falta)} s` : '');
    this.favorecidos.forEach((i, k) => {
      const id = d?.favorece[k];
      i.setVisible(Boolean(id));
      if (!id) return;
      i.setFrame(PODERES[id].icone);
      vaga(g, DIREITA - 22 - k * PASSO, 122, 22, PEDRA.ouro);
    });
    if (!d) return 100;
    this.evento.setTint(d.cor);
    const l = this.evento.width + 16;
    ret(g, DIREITA - l, 100, l, 18, PEDRA.funda, 0.85);
    ret(g, DIREITA - 3, 100, 3, 18, d.cor);
    return 147;
  }

  /** Frenesi: só aparece a partir do primeiro grau. */
  desenharFrenesi(g, { frenesi }, y) {
    const { direita: DIREITA } = this.lugar;
    const grau = this.coberto(y + 24) ? null : FRENESI.graus[frenesi.grau - 1];
    this.escrever(this.frenesi, grau ? `${grau.nome} +${Math.round(grau.energia * 100)}%` : '');
    if (!grau) return;
    this.frenesi.setTint(grau.cor).setY(y);
    ret(g, DIREITA - 87, y, 90, 24, PEDRA.funda, 0.6);
    barra(g, DIREITA - 83, y + 17, 82, 4, parteDoFrenesi(frenesi), grau.cor);
  }

  desenharRadar() {
    const { jogador, horda, santuarios, escadaria, mundo } = this.jogo;
    const alvos = horda.vivos.filter((e) => e.vivo && !e.tipo.chefe).map((e) => ({ x: e.x, y: e.y, cor: e.cacador ? PACTOS.promessa.cor : e.elite ? 0xffb04c : PEDRA.cai, lado: e.cacador ? 5 : e.elite ? 3 : 2, fixo: Boolean(e.cacador) }));
    if (mundo.ativo) for (const f of mundo.evento.alvos()) alvos.push({ x: f.x, y: f.y, cor: 0xd8a0ff, lado: 4, fixo: true });
    for (const s of santuarios.lista) alvos.push({ x: s.x, y: s.y, cor: s.dados.cor, lado: 4, fixo: true });
    const { bigorna } = this.jogo;
    if (bigorna?.espera) alvos.push({ x: bigorna.x, y: bigorna.y, cor: BIGORNA.cor, lado: 4, fixo: true });
    if (escadaria.aberta) alvos.push({ x: escadaria.x, y: escadaria.y, cor: 0xffffff, lado: 5, fixo: true });
    for (const c of mundo.chefes) alvos.push({ x: c.e.x, y: c.e.y, cor: COR.perigo, lado: 6, fixo: true });
    const g = this.pontos.clear();
    for (const p of pontosDoRadar(jogador, alvos)) ret(g, this.lugar.radarX + p.x - p.lado / 2, RADAR.y + p.y - p.lado / 2, p.lado, p.lado, p.cor);
    ret(g, this.lugar.radarX - 2, RADAR.y - 2, 5, 5, PEDRA.funda);
    ret(g, this.lugar.radarX - 1, RADAR.y - 1, 3, 3, 0x7ab8ff);
  }

  /** Cada ação se enche de baixo para cima conforme recarrega. Pronta, a casa acende. */
  desenharAcoes({ despertar: d }, tempo) {
    const { especial, jogador } = this.jogo;
    const aberta = this.jogo.scene.isActive();
    if (this.partesDasAcoes[0].visible !== aberta) for (const p of this.partesDasAcoes) p.setVisible(aberta);
    if (!aberta) return;
    const g = this.casasDeAcao.clear();
    const ativo = d.ativo > 0;
    const cheio = pronto(d);
    // Com a segunda parte à espera, o ícone vira de lado e se esvazia com o tempo.
    const volta = especial.emVolta;
    for (const o of [this.acoes[1].icone, this.acoes[1].apagado]) o.setFlipX(volta > 0);
    const estados = [
      { parte: jogador.cargaDaEsquiva, pronta: jogador.cargaDaEsquiva >= 1, conta: jogador.guardadas > 1 ? jogador.guardadas : '', borda: PEDRA.ouro },
      { parte: volta || especial.emUso || especial.carga, pronta: volta > 0 || especial.emUso > 0 || especial.usos > 0, conta: especial.dados.usos > 1 ? especial.usos : '', borda: volta ? (Math.floor(tempo / 120) % 2 ? 0xffffff : 0xff9a3c) : especial.emUso ? especial.dados.cor : PEDRA.ouro },
      { parte: ativo ? d.ativo / (d.dura ?? DESPERTAR.duracao) : d.pontos / d.custo, pronta: cheio || ativo, conta: '', borda: ativo ? this.jogo.corDaAura : Math.floor(tempo / 180) % 2 ? 0xffffff : PEDRA.ouro },
    ];
    this.acoes.forEach(({ x, y, l, icone, conta }, i) => {
      const { parte, pronta, conta: n, borda } = estados[i];
      if (pronta) ret(g, x - l / 2 - 1, y - 1, l + 2, l + 2, borda);
      vaga(g, x - l / 2, y, l, pronta ? borda : PEDRA.pedra, pronta ? PEDRA.aceso : PEDRA.funda);
      const alto = Math.floor(18 * Math.max(0, Math.min(1, parte)));
      icone.setCrop(0, 18 - alto, 18, alto);
      this.escrever(conta, String(n));
    });
    const quadro = this.jogo.seis ? UNIAO.icone : 'icone_despertar';
    if (this.acoes[2].icone.frame.name !== quadro) for (const o of [this.acoes[2].icone, this.acoes[2].apagado]) o.setFrame(quadro);
    // Depois do Despertar, Asahi fica exausta: a casa apaga até passar.
    this.acoes[2].icone.setTint(d.exaustao > 0 ? 0x8a88a4 : 0xffffff);
  }

  dicaDaVez(faixa) { return faixa || !this.jogo.scene.isActive() ? '' : this.jogo.contraste.recado || this.jogo.recado?.texto || (this.jogo.dicas?.texto ?? ''); }

  /** No tamanho Grande, a faixa do meio pode cruzar o fim das colunas: a linha que ela cobriria espera. */
  coberto(fim) { return fim > this.tarjaEm; }

  desenharFaixa(faixa) {
    const { l: width, faixa: y } = this.lugar;
    const g = this.faixa.clear();
    this.escrever(this.tituloDaFaixa, faixa?.titulo ?? '');
    this.escrever(this.textoDaFaixa, faixa?.texto ?? '');
    const meia = Math.max(this.tituloDaFaixa.width, this.textoDaFaixa.width) / 2 + 14;
    this.iconesDaFaixa.forEach((i, k) => {
      const id = faixa?.favorece?.[k];
      i.setVisible(Boolean(id));
      // O primeiro fica à esquerda; os outros, empilhados à direita.
      if (id) i.setFrame(PODERES[id].icone).setPosition(Math.round(width / 2 + (k ? 1 : -1) * (meia + 6)), y + (faixa.favorece.length < 3 || !k ? 22 : k === 1 ? 12 : 32));
    });
    const dica = this.dicaDaVez(faixa);
    if (dica !== this.dica) { this.dica = dica; this.conselho.setText(quebrar(dica, width - 48).join('\n')); }
    if (dica) this.tarja(g, y + 19, this.conselho.height + 8, this.conselho.width / 2 + 14, PEDRA.ouro);
    if (!faixa) return;
    this.tituloDaFaixa.setTint(faixa.cor);
    // Com chefe em campo a faixa fica quase transparente, para não esconder o aviso no chão.
    this.tarja(g, y, 45, meia + (faixa.favorece ? 20 : 0), faixa.cor, this.jogo.mundo.chefes.length ? 0.35 : 0.78);
  }

  tarja(g, y, a, meia, cor, alfa = 0.78) {
    const x = this.lugar.meio - meia;
    ret(g, x, y, meia * 2, a, PEDRA.funda, alfa);
    ret(g, x, y, meia * 2, 1, cor);
    ret(g, x, y + a - 1, meia * 2, 1, cor);
  }

  /** Setas na borda para chefes, santuários, escadaria e fendas fora da tela. */
  desenharSetas(mundo) {
    const { l, a: alto, zonas } = this.lugar;
    const { escala } = this;
    const { x, y } = this.jogo.jogador;
    const alvos = [
      ...(this.jogo.escadaria.aberta ? [{ x: this.jogo.escadaria.x, y: this.jogo.escadaria.y, cor: 0xfff2b0 }] : []),
      ...this.jogo.santuarios.lista.map((s) => ({ x: s.x, y: s.y, cor: s.dados.cor })),
      ...(this.jogo.bigorna?.espera ? [{ x: this.jogo.bigorna.x, y: this.jogo.bigorna.y, cor: BIGORNA.cor }] : []),
      ...mundo.chefes.map((c) => ({ x: c.e.x, y: c.e.y, cor: COR.perigo, chama: c.forma === 'ovo' })), // o ovo da Fênix tem hora: a seta dele pulsa
      ...(mundo.ativo ? mundo.evento.alvos().map((f) => ({ x: f.x, y: f.y, cor: 0xd8a0ff })) : []),
    ];
    const livres = mundo.chefes.length ? zonas.map(([x1, y1, x2, y2], i) => [x1, y1, x2, i === 1 ? y2 + 14 : y2]) : zonas; // por baixo da barra do chefe há marcas
    this.setas.forEach((s, i) => {
      const a = alvos[i];
      const p = a && pontoDaSeta((a.x - x) / escala, (a.y - y + (this.jogo.olho?.ceu ?? 0)) / escala, l, alto, livres);
      s.setVisible(Boolean(p));
      if (p) s.setPosition(p.x, p.y).setRotation(Math.atan2(a.y - y, a.x - x)).setTint(a.cor).setScale(a.chama ? 1.6 + 0.4 * Math.sin(this.time.now / 90) : 1);
    });
  }

  update(tempo, delta) {
    const { estado, atributos, especial, mundo } = this.jogo;
    const { l: width } = this.lugar;
    // Estas telas ocupam tudo e mostram o que importa por conta própria.
    this.scene.setVisible(!['Cartas', 'Fusao', 'Pausa', 'Vitoria', 'Fim', 'Resgate', 'Acolhida', 'AcolhidaDeRai'].some((c) => this.scene.isActive(c) || this.scene.isPaused(c)));
    const g = this.barras.clear();
    ret(g, 0, 0, width, 6, PEDRA.funda);
    const xp = width * Math.min(1, estado.energia / manaDoNivel(estado));
    ret(g, 0, 0, xp, 5, PEDRA.mana);
    ret(g, 0, 0, xp, 1, 0xc4f4ff);

    this.guilda.atualizar();
    const faixa = mundo.faixa();
    this.tarjaEm = faixa ? this.lugar.faixa : this.dicaDaVez(null) ? this.lugar.faixa + 19 : Infinity;

    caveira(g, X + 5, 17);
    this.escrever(this.abates, `${milhar(estado.abates)} abates`);
    this.desenharLuzes(g, estado, tempo);
    this.desenharVida(g, estado, atributos, tempo);
    this.desenharPoderes(g, estado);
    let y = this.desenharReliquias(g, estado, this.desenharTecnicas(g, estado, 75));
    y = this.desenharRegras(g, estado, y);
    y = this.desenharAlvo(g, estado, tempo, y);
    this.desenharObjetivo(g, estado, mundo, y + 1);

    this.escreverAndar(estado, mundo);
    this.desenharChefes(g, mundo.chefes, delta);

    this.escrever(this.nivel, `Nível ${estado.nivel}`);
    this.desenharFrenesi(g, estado, this.desenharEvento(g, mundo));
    if ((this.esperaDoRadar -= delta / 1000) <= 0) { this.esperaDoRadar = RADAR.ritmo; this.desenharRadar(); }
    this.semSom.setVisible(!opcoes.som);

    this.desenharAcoes(estado, tempo);
    this.desenharFaixa(faixa);
    this.desenharSetas(mundo);
    this.dano.setAlpha(Math.max(0, this.dano.alpha - delta / 350));
    ambientar({
      cena: 'jogo', andar: mundo.andar.id, perigo: perigoDaPartida(this.jogo.horda.vivos.length, estado.tempo), evento: mundo.ativo ? mundo.agora.id : null,
      chefe: mundo.chefes.length > 0, desperta: estado.despertar.ativo > 0, frenesi: estado.frenesi.grau, abafada: !this.jogo.scene.isActive() || especial.mundoParado, quieto: Boolean(mundo.quieto),
      mare: this.jogo.mare?.ativa ? this.jogo.mare.nivel : null,
    });
  }
}
