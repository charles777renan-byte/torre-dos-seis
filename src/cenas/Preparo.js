import { ESPECIAIS, especialDe, especiaisDe } from '../dados/especiais.js';
import { ESPACOS } from '../dados/equipamentos.js';
import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';
import { GOLPES, niveisQueSobem } from '../dados/golpes.js';
import { carregar, mudarProgresso, escolherComeco, escolherEspecial, escolherHeroi } from '../sistemas/salvamento.js';
import { blocoAberto, descansa, ondeEsta } from '../sistemas/mapa.js';
import { rostoDe } from '../arte/retratos.js';
import { BLOCOS, blocoCompleto, cartasDoComeco } from '../dados/andares/index.js';
import { calcularAtributos } from '../sistemas/atributos.js';
import { criarEstado } from '../sistemas/estado.js';
import { descreverPeca, descreverConjunto, grausAdiante, pecaDe, equipadas, bonusDe, valoresDaPeca, resumoDoValor } from '../sistemas/equipamentos.js';
import { skinVestida, temSkin } from '../sistemas/skins.js';
import { MISSOES, PREMIO } from '../dados/missoes.js';
import { SKINS } from '../dados/skins.js';
import { PRATOS } from '../dados/vila.js';
import { COR_DA_PROVACAO, MOEDAS_POR_PROVACAO, PROVACOES } from '../dados/provacoes.js';
import { PODERES } from '../dados/poderes.js';
import { blocoDoComeco, liberadas, provacaoDoComeco } from '../sistemas/provacoes.js';
import { comEsteTraje, guardarTraje, mora, pecaDoTraje, trajesDe, vestirTraje } from '../sistemas/vila.js';
import { folhaDe } from '../arte/vestir.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto } from './ui.js';
import { larguraDe } from '../arte/fonte.js';
import { PEDRA, ret, painelDePedra, vaga, cadeado, botao, navegar, fundoDaCor, casaDePeca } from './pecas.js';

const QUANTAS = { 2: 'duas', 4: 'quatro' };
/** De onde a subida parte, dito no botão Subir, nos de escolher o bloco e no Mapa. */
export const deOndeSobe = (comeco) => (comeco > 1 ? `Começa no andar ${comeco}, do nível 1, com ${QUANTAS[cartasDoComeco(comeco)]} cartas a mais.` : 'Começa no andar 1 com a habilidade e as peças escolhidas.');

const VAO = { x: 212, l: 216 }; // entre os dois painéis, por onde passa a linha "Começar em"
const ROTULO = 58; // "Começar em" e o respiro depois dele
/** Onde fica cada bloco aberto na linha "Começar em": [{ id, nome, x, l }]. Se os nomes não couberem, cada um vira o número do andar em que começa. */
export function linhaDosComecos(abertos) {
  const arrumar = (nomes, folga, minimo) => {
    const l = nomes.map((n) => Math.max(minimo, larguraDe(n) + folga));
    return { nomes, l, total: ROTULO + l.reduce((s, v) => s + v + 3, -3) };
  };
  const nomes = abertos.map((id) => BLOCOS[id].nome);
  const { nomes: vale, l, total } = [18, 12].map((folga) => arrumar(nomes, folga, 0)).find((q) => q.total <= VAO.l) ?? arrumar(abertos.map((id) => String(BLOCOS[id].de)), 12, 26);
  const inicio = VAO.x + Math.floor((VAO.l - total) / 2);
  let x = inicio + ROTULO;
  return { inicio, itens: abertos.map((id, i) => { const q = { id, nome: vale[i], x, l: l[i] }; x += l[i] + 3; return q; }) };
}

/** Vida e velocidade com que o herói começa, já com as peças. É a mesma conta da partida. */
export function comecoDe(heroi, bonus) {
  const { vidaMax, velocidade } = calcularAtributos(Object.assign(criarEstado(heroi), { equipamento: bonus }));
  return [['Vida', vidaMax], ['Velocidade', Math.round(velocidade)]];
}

/** Antes da subida: quem vai, a habilidade da barra de espaço e as três peças. Quem vai espera no meio, diante da torre. */
export class Preparo extends Phaser.Scene {
  constructor() { super('Preparo'); }

  /** "foco" e "chegou" vêm só quando se troca de herói: a tela se refaz com a roupa dele. */
  create({ foco = null, chegou = false } = {}) {
    this.scene.settings.data = {}; // o Phaser repetiria isto na próxima vez
    const salvo = this.salvo = carregar();
    const { colecao, especial, heroi, herois, comeco } = salvo;
    this.saindo = false; // duas teclas no mesmo instante não abrem duas telas
    this.pronto = chegou ? 0 : performance.now() + 300; // nem o clique duplo da tela anterior começa a subida
    Object.assign(this, { especial, heroi, comeco, bonus: bonusDe(equipadas(colecao, heroi)) });
    // A torre fica atrás do herói: a paisagem anda para a esquerda, e o resto se completa espelhado.
    this.add.image(-186, 0, 'paisagem').setOrigin(0);
    this.add.image(454, 0, 'paisagem').setOrigin(0).setFlipX(true);
    // Com mais de um começo, a linha "Começar em" passa embaixo: o herói sobe para ela não cobrir os pés.
    const pisa = Object.keys(BLOCOS).filter((id) => blocoAberto(salvo, id)).length > 1 ? 243 : 259;
    this.corpo = this.add.image(322, pisa, folhaDe(this, heroi, skinVestida(salvo, heroi)), `${heroi}_parada_0`).setScale(5);
    this.g = this.add.graphics(); // por cima do corpo: as fitas de Nagi passam por trás do painel
    this.itens = [];
    painelDePedra(this, this.g, 10, 12, 200, 290, 'Quem vai subir');
    this.herois({ [HEROI_PADRAO]: 1, ...herois });
    this.habilidades();
    this.quem = painelDePedra(this, this.g, 430, 12, 200, 290, HEROIS[heroi].nome);
    this.ficha();
    this.pecas(colecao);
    this.daVila();
    this.comecos();
    this.itens.push(
      botao(this, 12, 314, 94, { tecla: 'Esc', nome: 'Voltar', sobre: 'Volta ao início sem começar.', usar: () => this.voltar() }),
      botao(this, 114, 314, 94, { tecla: 'C', nome: 'Arsenal', sobre: 'Troque as peças de cada herói. De lá também se melhora, forja e vende.', usar: () => this.arsenal('cajado') }),
      botao(this, 222, 332, 94, { a: 20, tecla: 'G', nome: 'Missões', titulo: `Missões da Guilda: ${PREMIO} moedas cada`, sobre: salvo.missoes.ids.map((id) => MISSOES[id].texto).join('\n'), usar: () => this.abrir('Missoes') }),
      botao(this, 324, 332, 94, { a: 20, tecla: 'V', nome: 'Skins', sobre: `Outras roupas para ${HEROIS[heroi].nome}. Mudam só a aparência.`, usar: () => this.skins() }),
      this.botaoSubir = botao(this, 432, 312, 196, { a: 32, escala: 2, nome: 'Subir', tom: 'azul', titulo: 'Tudo pronto', sobre: deOndeSobe(comeco), usar: () => this.subir() }),
    );
    // O que está em foco se explica entre os painéis, acima do herói.
    this.caixa = this.add.graphics();
    this.nome = texto(this, 320, 18, '', { origem: 0.5, cor: PEDRA.ouro });
    this.sobre = texto(this, 320, 32, '', { origem: 0.5, largura: 188, alinhar: 1, cor: PEDRA.texto });
    const nav = this.nav = navegar(this, this.itens, { inicial: foco ?? this.itens.length - 1, aoFocar: (q) => this.explicar(q) });
    // Quem acabou de ser escolhido chega com um passo para a frente.
    if (chegou) { this.corpo.setY(pisa - 8); this.tweens.add({ targets: this.corpo, y: pisa, duration: 160, ease: 'Quad.in' }); }
    aoTeclar(this, {
      ...Object.fromEntries(this.casas.flatMap((_, i) => ['Digit', 'Numpad'].map((t) => [`${t}${i + 1}`, () => this.escolher(this.casas[i].especial)]))),
      ...nav.teclas, KeyC: () => this.arsenal('cajado'), KeyV: () => this.skins(), KeyG: () => this.abrir('Missoes'), Escape: () => this.voltar(),
    });
  }

  /** O que a Vila põe à mão antes de subir: a Provação de Orin, a magia do Arquimago e o prato de Berta à esquerda e os trajes de Lina à direita. */
  daVila() {
    const { salvo } = this;
    // De baixo para cima, sem deixar vão no lugar de quem ainda não voltou.
    let y = 254;
    if (mora(salvo.vila, 'berta')) { this.casaDoPrato(216, y, PRATOS[salvo.vila.prato]); y -= 56; }
    if (mora(salvo.vila, 'arquimago')) { this.casaDaMagia(216, y, PODERES[salvo.vila.primeira]); y -= 56; }
    if (mora(salvo.vila, 'orin')) this.casaDaProvacao(216, y);
    if (!mora(salvo.vila, 'lina')) return;
    this.plaquinha(368, 190, 58, 'Trajes');
    trajesDe(salvo.vila, this.heroi).forEach((t, i) => this.casaDoTraje(368, 206 + i * 31, t, i));
  }

  /** O nome fica sobre pedra: o cajado e o chapéu de algumas skins passam por ali. */
  plaquinha(x, y, l, nome) {
    const g = this.add.graphics().setDepth(1);
    ret(g, x, y, l, 15, PEDRA.junta);
    ret(g, x + 1, y + 1, l - 2, 13, PEDRA.funda);
    texto(this, x + l / 2, y + 2, nome, { origem: 0.5, cor: PEDRA.texto }).setDepth(1.1);
  }

  casaDaMagia(x, y, d) {
    const g = this.add.graphics();
    this.plaquinha(x, y - 16, 38, 'Magia');
    if (d) this.add.image(x + 19, y + 19, 'arte', d.icone).setScale(2); else texto(this, x + 20, y + 5, '?', { escala: 2, origem: 0.5, cor: PEDRA.fraco }).setDepth(1);
    const { magia, nome } = HEROIS[this.heroi];
    const vem = !d ? 'A sorte escolhe a primeira magia.' : !magia ? `${nome} já entra na torre com ${d.elemento}.` : PODERES[magia] === d ? `${nome} sempre começa com ${d.elemento}.` : `${nome} recebe ${d.elemento} na primeira escolha, com certeza.`;
    const q = { x, y, l: 38, a: 38, dentro: 2, titulo: d ? `Primeira magia: ${d.elemento}` : 'Primeira magia', sobre: `${vem}\nEnter abre o observatório, para trocar.`, usar: () => this.abrir('PrimeiraMagia'), pintar: (foco) => { g.clear(); vaga(g, x, y, 38, d?.cor ?? PEDRA.pedra, foco ? PEDRA.aceso : d ? fundoDaCor(d.cor) : PEDRA.funda); } };
    q.pintar(false);
    this.itens.push(q);
  }

  /** A Provação acompanha o bloco em que a subida começa. */
  casaDaProvacao(x, y) {
    const g = this.add.graphics();
    this.plaquinha(x, y - 16, 48, 'Provação');
    const t = texto(this, x + 20, y + 5, '', { escala: 2, origem: 0.5, cor: PEDRA.texto }).setDepth(1);
    const q = this.prova = {
      x, y, l: 38, a: 38, dentro: 2, usar: () => this.abrir('Provacoes'),
      get titulo() { return this.n ? `Provação ${this.n}: +${Math.round(this.n * MOEDAS_POR_PROVACAO * 100)}% moedas` : 'Sem Provação'; },
      get sobre() { return `${this.n ? `${PROVACOES.slice(0, this.n).map((d) => `${d.regra}.`).join('\n')}` : this.livres ? 'Regras a mais, para uma subida mais difícil que rende mais.' : !this.completo ? 'Quem começa aqui sobe sem Provação, por enquanto.' : `Vença ${this.bloco} uma vez, começando aqui, para abrir a primeira.`}\nEnter abre a oficina de Orin.`; },
      pintar: (foco) => {
        const salvo = { ...this.salvo, comeco: this.comeco };
        const bloco = blocoDoComeco(this.comeco);
        Object.assign(q, { n: provacaoDoComeco(salvo, this.comeco), livres: liberadas(salvo, bloco), bloco: BLOCOS[bloco].nome, completo: blocoCompleto(bloco) });
        g.clear();
        vaga(g, x, y, 38, q.n ? COR_DA_PROVACAO : PEDRA.pedra, foco ? PEDRA.aceso : q.n ? fundoDaCor(COR_DA_PROVACAO) : PEDRA.funda);
        t.setText(q.n ? String(q.n) : '-');
      },
    };
    q.pintar(false);
    this.itens.push(q);
  }

  casaDoPrato(x, y, d) {
    const g = this.add.graphics();
    this.plaquinha(x, y - 16, 38, 'Prato');
    this.add.image(x + 19, y + 19, 'arte', d.icone).setScale(2);
    const q = { x, y, l: 38, a: 38, dentro: 2, titulo: d.nome, sobre: `${d.texto}\nEnter abre a taverna, para trocar.`, usar: () => this.abrir('Taverna'), pintar: (foco) => { g.clear(); vaga(g, x, y, 38, d.cor, foco ? PEDRA.aceso : fundoDaCor(d.cor)); } };
    q.pintar(false);
    this.itens.push(q);
  }

  /** Duas casinhas: o cajado e a habilidade. Um toque veste; vazio, guarda o que o herói usa agora. */
  casaDoTraje(x, y, t, i) {
    const { salvo, heroi } = this;
    const { nome } = HEROIS[heroi];
    const g = this.add.graphics();
    const usa = comEsteTraje(salvo, heroi, t);
    const peca = t && pecaDoTraje(salvo, t, 'cajado');
    const d = t && ESPECIAIS[especialDe(heroi, t.especial)];
    const veste = t?.veste && temSkin(salvo, t.veste) ? SKINS[t.veste].nome : 'Roupa de sempre';
    if (peca) this.add.image(x + 15, y + 14, 'arte', descreverPeca(peca).icone).setDepth(1);
    if (d) this.add.image(x + 43, y + 14, 'arte', d.icone).setDepth(1);
    else texto(this, x + 29, y + 7, '+', { origem: 0.5, cor: PEDRA.fraco }).setDepth(1);
    const q = {
      x, y, l: 58, a: 28, dentro: 2, titulo: `Traje ${i + 1}${usa ? ': vestindo' : t ? '' : ': vazio'}`,
      sobre: !t ? `Um toque guarda aqui o que ${nome} usa agora: peças, habilidade e skin.` : [...Object.keys(ESPACOS).map((e) => pecaDoTraje(salvo, t, e)).filter(Boolean).map((o) => descreverPeca(o).nome), d.nome, veste, usa ? 'Enter abre o ateliê.' : 'Enter veste tudo.'].join('\n'),
      usar: () => (usa ? this.abrir('Trajes', { heroi }) : this.usarTraje(t, i)),
      pintar: (foco) => {
        g.clear();
        vaga(g, x, y, 58, usa ? PEDRA.ouro : foco ? PEDRA.clara : PEDRA.junta, foco ? PEDRA.aceso : PEDRA.funda, 28);
        if (!t) return;
        vaga(g, x + 4, y + 3, 22, peca ? descreverPeca(peca).cor : PEDRA.junta, peca ? fundoDaCor(descreverPeca(peca).cor) : PEDRA.funda);
        vaga(g, x + 32, y + 3, 22, d.cor, fundoDaCor(d.cor));
      },
    };
    q.pintar(false);
    this.itens.push(q);
  }

  usarTraje(t, i) {
    if (this.cedo) return;
    const { feito } = mudarProgresso((p) => (t ? vestirTraje : guardarTraje)(p, this.heroi, i));
    if (!feito) return;
    tocar(t ? 'equipar' : 'carta');
    this.scene.restart({ foco: this.nav.foco, chegou: Boolean(t) });
  }

  /** Com mais de um bloco aberto, a subida pode começar mais acima. O jogo lembra a última escolha. */
  comecos() {
    const abertos = Object.keys(BLOCOS).filter((id) => blocoAberto(this.salvo, id));
    this.blocos = [];
    if (abertos.length < 2) return;
    const { inicio, itens } = linhaDosComecos(abertos);
    texto(this, inicio, 311, 'Começar em', { contorno: true, cor: PEDRA.texto });
    for (const { id, nome, x, l } of itens) {
      const { de } = BLOCOS[id];
      this.blocos.push(botao(this, x, 307, l, { a: 18, nome, de, tom: de === this.comeco ? 'azul' : 'pedra', titulo: `Começar em: ${BLOCOS[id].nome}`, sobre: deOndeSobe(de), usar: () => this.comecarEm(de) }));
    }
    this.itens.push(...this.blocos);
  }

  comecarEm(de) {
    this.comeco = de;
    escolherComeco(de);
    tocar('carta');
    this.botaoSubir.sobre = deOndeSobe(de);
    this.prova?.pintar(false);
    for (const q of this.blocos) { q.tom = q.de === de ? 'azul' : 'pedra'; q.pintar(q === this.itens[this.nav.foco]); }
  }

  /** Um quadro por luz do pergaminho. Quem está livre se escolhe; quem só descansa mostra o rosto, na sombra; quem está preso é um vulto com a cor da sua magia. */
  herois(livres) {
    Object.entries(HEROIS).forEach(([id, h], i) => {
      const x = 20 + (i % 3) * 61;
      const y = 40 + Math.floor(i / 3) * 57;
      const livre = Boolean(livres[id]);
      const conhecido = livre || descansa(this.salvo, id);
      const g = this.add.graphics();
      // Só o rosto: um recorte do quadro parado.
      const [cx, cy] = rostoDe(id);
      if (conhecido) this.add.image(x + 29 - (cx - 29) * 3, y + 48 - (cy - 23) * 3, folhaDe(this, id, skinVestida(this.salvo, id)), `${id}_parada_0`).setScale(3).setCrop(cx, cy, 18, 12).setTint(livre ? 0xffffff : 0x9a9ab8);
      const t = texto(this, x + 29, y + 39, conhecido ? h.nome : '?', { origem: 0.5 });
      this.itens.push({
        x, y, l: 57, a: 53, dentro: 3, heroi: id, titulo: conhecido ? h.nome : 'Quem será?',
        sobre: livre ? `${h.titulo}.\nDom: ${h.dom.nome}. ${h.dom.texto}` : ondeEsta(this.salvo, id),
        usar: livre ? () => this.escolherQuemSobe(id) : undefined,
        pintar: () => {
          const vai = id === this.heroi;
          g.clear();
          vaga(g, x, y, 57, vai ? PEDRA.ouro : PEDRA.junta, vai ? 0x3a5a9c : livre ? PEDRA.aceso : 0x18172a, 53);
          if (!conhecido) this.vulto(g, x, y, h.cor); else if (!livre) g.fillStyle(fundoDaCor(h.cor)).fillRect(x + 1, y + 1, 55, 38);
          g.fillStyle(PEDRA.funda).fillRect(x + 1, y + 39, 55, 13);
          t.setTint(vai ? PEDRA.ouro : livre ? PEDRA.texto : PEDRA.pedra);
        },
      });
      this.itens.at(-1).pintar();
    });
  }

  /** Cabeça e ombros no escuro, com o cadeado. */
  vulto(g, x, y, cor) {
    const f = (c, dx, dy, l, a) => g.fillStyle(c).fillRect(x + dx, y + dy, l, a);
    f(fundoDaCor(cor), 1, 1, 55, 38);
    for (const [c, d] of [[PEDRA.funda, 0], [0x34334f, 1]]) {
      f(c, 20 + d, 5 + d, 17 - d * 2, 22); f(c, 17 + d, 9 + d, 23 - d * 2, 15); f(c, 25, 25, 7, 6);
      f(c, 13 + d, 29 + d, 31 - d * 2, 10); f(c, 9 + d, 33 + d, 39 - d * 2, 6);
    }
    cadeado(g, x + 28, y + 16);
  }

  /** O golpe do herói, a habilidade própria em destaque e as quatro que valem para todos. */
  habilidades() {
    this.g.fillStyle(PEDRA.junta).fillRect(18, 155, 184, 1);
    this.casas = [];
    this.casa(20, 160, 178, 24, true);
    texto(this, 22, 187, 'Habilidade', { cor: PEDRA.ouro });
    this.casa(20, 203, 178, 27, true);
    // As de todos: até quatro têm o nome embaixo. Com as que a Vila ensina, viram uma fileira de quadrados, e a escolhida se apresenta embaixo.
    this.ids = especiaisDe(this.heroi, this.salvo.vila.moradores);
    const n = this.ids.length - 1;
    const lado = Math.min(30, Math.floor((178 - (n - 1) * 2) / n));
    this.escolhida = n > 4 ? texto(this, 109, 268, '', { origem: 0.5, cor: PEDRA.texto }) : null;
    this.recarga = n > 4 ? texto(this, 109, 281, '', { origem: 0.5, cor: PEDRA.fraco }) : null;
    for (let i = 0; i < n; i++) {
      if (n > 4) this.casa(20 + i * (lado + 2), 234, lado, lado, false, true);
      else this.casa(20 + (i % 2) * 91, 233 + Math.floor(i / 2) * 32, 87, 30, false);
    }
    this.vaiComGolpe = this.casas.shift();
    this.vestirCasas();
  }

  casa(x, y, l, a, deitada, soIcone = false) {
    const g = this.add.graphics();
    const icone = this.add.image(deitada ? x + 16 : x + l / 2, deitada || soIcone ? y + a / 2 : y + 9, 'arte', 'icone_pausa');
    const t = deitada ? texto(this, x + 32, y + a / 2 - 7, '') : texto(this, x + 43, y + 15, '', { origem: 0.5 });
    const q = { x, y, l, a, dentro: 3, icone, t, soIcone };
    q.pintar = () => {
      const usa = q.especial && q.especial === this.especial;
      g.clear();
      vaga(g, x, y, l, usa ? PEDRA.ouro : PEDRA.junta, usa ? PEDRA.aceso : PEDRA.funda, a);
      t.setTint(usa ? PEDRA.texto : q.especial ? PEDRA.fraco : GOLPES[this.heroi].cor);
    };
    this.casas.push(q);
    this.itens.push(q);
  }

  /** Quem vai subir muda o golpe e a primeira habilidade. */
  vestirCasas() {
    const golpe = GOLPES[this.heroi];
    const { nome } = HEROIS[this.heroi];
    const g = this.vaiComGolpe;
    const graus = grausAdiante({ heroi: this.heroi, equipamento: this.bonus });
    const niveis = niveisQueSobem(graus);
    Object.assign(g, { titulo: `Golpe: ${golpe.nome}`, sobre: `${golpe.resumo}\nSai sozinho quando há alguém perto, não ocupa espaço de magia e melhora nos níveis ${niveis.slice(0, -1).join(', ')} e ${niveis.at(-1)}.${graus ? ' Com o conjunto, já começa no grau 2.' : ''}` });
    g.icone.setFrame(golpe.icone);
    g.t.setText(golpe.nome);
    g.pintar();
    this.ids.forEach((id, i) => {
      const d = ESPECIAIS[id];
      const q = this.casas[i];
      Object.assign(q, { especial: id, titulo: d.nome, sobre: `${d.dono ? `Só de ${nome}. ` : ''}${d.resumo} ${d.usos > 1 ? `${d.usos} usos, ${d.recarga} s cada` : `Recarga de ${d.recarga} s`}.`, usar: () => this.escolher(id) });
      q.icone.setFrame(d.icone);
      q.t.setText(q.soIcone ? '' : d.nome);
      q.pintar();
    });
    this.apresentar();
  }

  /** Com a fileira só de ícones, o nome da habilidade que vai subir fica escrito embaixo dela. */
  apresentar() {
    if (!this.escolhida) return;
    const d = ESPECIAIS[this.especial];
    this.escolhida.setText(`Vai com ${d.nome}`);
    this.recarga.setText(d.usos > 1 ? `${d.usos} usos, ${d.recarga} s cada` : `Recarga de ${d.recarga} s`);
  }

  /** Frase, vida e velocidade de quem vai subir. */
  ficha() {
    this.frase = texto(this, 442, 38, '', { largura: 184, cor: PEDRA.fraco });
    this.numeros = comecoDe(this.heroi, this.bonus).map(([nome], i) => {
      const x = 440 + i * 91;
      this.g.fillStyle(PEDRA.funda).fillRect(x, 72, 89, 18);
      texto(this, x + 6, 74, nome, { cor: PEDRA.fraco });
      return texto(this, x + 83, 74, '', { origem: 1, cor: PEDRA.texto });
    });
    this.preencher();
  }

  preencher() {
    this.quem.setText(HEROIS[this.heroi].nome);
    this.frase.setText(HEROIS[this.heroi].sobre);
    comecoDe(this.heroi, this.bonus).forEach(([, valor], i) => this.numeros[i].setText(String(valor)));
  }

  /** À direita do título, o conjunto do herói e quantas peças dele estão vestidas. */
  conjunto() {
    const c = this.doConjunto = descreverConjunto(this.heroi, this.bonus.conjunto);
    const { nome } = ESPECIAIS[c.pede];
    const g = this.add.graphics();
    texto(this, 444, 94, 'Equipamento', { cor: PEDRA.ouro });
    const conta = texto(this, 618, 94, c.conta, { origem: 1 });
    const q = {
      x: 440, y: 92, l: 180, a: 16, dentro: 2, titulo: c.conta, usar: () => this.arsenal('cajado'),
      get sobre() { return `${c.partes.join('\n')}${this.falta() ? `\nPede ${nome} como habilidade.` : ''}`; },
      falta: () => this.especial !== c.pede,
      pintar: (foco) => {
        g.clear();
        if (foco) g.fillStyle(PEDRA.aceso).fillRect(440, 92, 180, 16);
        // Dourado só quando tudo vale, com a habilidade certa.
        conta.setTint(c.vale === 3 && !q.falta() ? PEDRA.ouro : c.vale ? PEDRA.sobe : PEDRA.fraco);
      },
    };
    q.pintar(false);
    this.itens.push(q);
  }

  pecas(colecao) {
    this.conjunto();
    Object.entries(ESPACOS).forEach(([espaco, nome], i) => {
      const y = 111 + i * 62;
      const peca = pecaDe(colecao, colecao.equipado[this.heroi][espaco]);
      const d = peca && descreverPeca(peca);
      const cor = d?.cor ?? PEDRA.junta;
      const g = this.add.graphics();
      const titulo = d ? `${d.nome}` : `${nome}: vazio`;
      const sobre = d ? [`${d.selo}.`, ...d.linhas.map((l) => `${l}.`), d.preco && `${d.preco}.`, ...d.dons.map((o) => `${o.nome}: ${o.texto}.`)].filter(Boolean).join('\n') : 'Os chefes da torre trazem peças. As que você tem ficam no Arsenal, e cada herói veste as suas.';
      this.itens.push({ x: 440, y, l: 180, a: 58, dentro: 3, titulo, sobre, usar: () => this.arsenal(espaco), pintar: (foco) => { g.clear().fillStyle(foco ? PEDRA.aceso : 0x232238).fillRect(440, y, 180, 58).fillStyle(cor).fillRect(440, y, 2, 58); if (!d) vaga(g, 444, y + 6, 46, cor, PEDRA.funda); } });
      this.itens.at(-1).pintar(false);
      if (!d) { texto(this, 496, y + 22, `${espaco === 'luvas' ? 'Sem' : 'Nenhum'} ${nome.toLowerCase()}`, { cor: PEDRA.fraco }); return; }
      casaDePeca(this, 444, y + 6, 46, peca.raridade);
      this.add.image(467, y + 28, 'arte', d.icone).setScale(2);
      texto(this, 485, y + 33, String(peca.nivel), { origem: 1, contorno: true, cor: PEDRA.ouro });
      const { ganha, paga, extra } = valoresDaPeca(peca);
      const linhas = [...ganha.map((v) => [resumoDoValor(v, peca.modelo), PEDRA.sobe]), ...(extra ? [[resumoDoValor(extra, peca.modelo), PEDRA.sobe]] : []), ...paga.map((v) => [resumoDoValor(v, peca.modelo), PEDRA.cai])];
      texto(this, 494, y + 2, d.nome, { cor });
      // Cabem três linhas: se passar disso, o preço fica, e o resto aparece ao passar por cima.
      (linhas.length > 3 ? [...linhas.slice(0, 2), linhas.at(-1)] : linhas).forEach(([t, c], k) => texto(this, 494, y + 16 + k * 13, t, { cor: c }));
    });
  }

  explicar({ titulo, nome, sobre }) {
    this.nome.setText(titulo ?? nome);
    this.sobre.setText(sobre);
    this.caixa.clear().fillStyle(PEDRA.funda, 0.88).fillRect(218, 14, 204, this.sobre.height + 24).fillStyle(PEDRA.panoLuz).fillRect(218, 14, 204, 2);
  }

  escolher(id) {
    this.especial = id;
    escolherEspecial(id);
    tocar('carta');
    for (const q of this.itens) if (q.especial || q.falta) q.pintar();
    this.apresentar();
  }

  escolherQuemSobe(id) {
    if (id === this.heroi) return;
    escolherHeroi(id);
    tocar('confirmar');
    // Cada herói tem a própria roupa, golpe e habilidade: a tela inteira se refaz.
    this.scene.restart({ foco: this.nav.foco, chegou: true });
  }

  get cedo() { return this.saindo || performance.now() < this.pronto; }

  arsenal(espaco) { this.abrir('Arsenal', { espaco }); }

  abrir(cena, dados) {
    if (this.cedo) return;
    this.saindo = true;
    tocar('confirmar');
    this.events.once(Phaser.Scenes.Events.RESUME, () => this.scene.restart());
    this.scene.launch(cena, { volta: 'Preparo', ...dados }).pause();
  }

  skins() { this.abrir('Skins', { heroi: this.heroi }); }

  subir() {
    if (this.cedo) return;
    this.saindo = true;
    tocar('confirmar');
    this.scene.start('Jogo', { comeco: this.comeco });
  }

  voltar() {
    if (this.cedo) return;
    this.saindo = true;
    this.scene.start('Titulo');
  }

  update(tempo) { this.corpo.setFrame(`${this.heroi}_parada_${Math.floor(tempo / 170) % 6}`); }
}
