import { CONQUISTAS, GRUPOS, MEDALHAS, medalhaDe } from '../dados/conquistas.js';
import { HEROIS, HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { SKINS, skinDaConquista } from '../dados/skins.js';
import { carregar, conferirConquistas, receberConquistas } from '../sistemas/salvamento.js';
import { estaPronta, foiRecebida, medir, moedasDe, prontas, quantasFeitas } from '../sistemas/conquistas.js';
import { ondeEsta } from '../sistemas/mapa.js';
import { quebrar } from '../sistemas/mudancas.js';
import { skinVestida } from '../sistemas/skins.js';
import { folhaDe } from '../arte/vestir.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { medalha } from '../arte/medalhas.js';
import { larguraDe } from '../arte/fonte.js';
import { texto, moedas, milhar, relogio, vizinho } from './ui.js';
import { PEDRA, TOM, ret, painelDePedra, bloco, vaga, barra, pontos, botao, cantosDeFoco, cadeado, fundoDaCor, seletorDeHerois } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const ABAS = Object.keys(GRUPOS);
const TODAS = Object.keys(CONQUISTAS).length;
const CASA = { x: 16, y: 63, l: 301, a: 46, passoX: 307, passoY: 49 };
const PORTAS = { colunas: 4, l: 149, passoX: 153, vao: 3, fim: 308, inteira: 70 }; // aba Guardiões: uma fileira por bloco da torre. inteira: a altura em que o pedido também cabe
const SALA = { x: 16, y: 102, l: 301, a: 203 }; // aba Heróis: quem está escolhido fica à esquerda, e as cinco dele, à direita
const PALCO = { x: SALA.x + 206, chao: 288, escala: 4 };
export const LARGURA_DO_TEXTO = 190;
const LARGURA_DAS_ABAS = 608;
const PROTECAO = 300; // ms sem aceitar outro toque, contra clique duplo

/** Onde fica o guardião de número "i" quando há "quantos". Nunca menos de três fileiras, para a casa não esticar demais. */
export function lugarDaPorta(i, quantos) {
  const fileiras = Math.max(3, Math.ceil(quantos / PORTAS.colunas));
  const passo = Math.floor((PORTAS.fim - CASA.y + PORTAS.vao) / fileiras);
  return { x: CASA.x + (i % PORTAS.colunas) * PORTAS.passoX, y: CASA.y + Math.floor(i / PORTAS.colunas) * passo, l: PORTAS.l, a: passo - PORTAS.vao };
}

/** A lista das conquistas e a entrega dos prêmios. Com "guarda", é a da sala de testes, que paga de mentira. */
export class Conquistas extends Phaser.Scene {
  constructor() { super('Conquistas'); }

  /** Sem "aba" nem "heroi", ela abre onde há um prêmio esperando. */
  create({ volta, guarda, aba, heroi, foco = 0 }) {
    this.scene.bringToTop();
    const { width, height } = TELA;
    if (!guarda) conferirConquistas();
    this.p = carregar(guarda);
    const comPremio = prontas(this.p)[0];
    Object.assign(this, { volta, guarda, foco, fila: null, partes: [], saindo: false, pronto: performance.now() + PROTECAO, aba: aba ?? CONQUISTAS[comPremio]?.grupo ?? ABAS[0], fala: '' });
    const quem = heroi ?? this.quemEspera ?? this.p.heroi;
    this.heroi = this.livres.includes(quem) ? quem : HEROI_PADRAO;
    if (comPremio && !aba) this.foco = this.lista.findIndex((c) => c.id === comPremio);
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    painelDePedra(this, this.add.graphics(), 8, 8, 624, 306, ' ');
    this.fundo = this.add.graphics();
    this.corpo = this.add.image(PALCO.x, PALCO.chao - 13 * PALCO.escala, 'arte', `${this.heroi}_parada_0`).setScale(PALCO.escala); // atrás das casas: capas e asas não as cobrem
    this.g = this.add.graphics();
    this.luz = this.add.graphics();
    this.frente = this.add.graphics().setDepth(2);
    this.cantos = cantosDeFoco(this);
    this.montar();
    const mover = (dx, dy) => () => this.focar(vizinho(this.casas, this.foco, dx, dy));
    const lado = (d) => () => (this.deHerois ? this.andarHeroi(d) : mover(d, 0)());
    const usar = () => this.usar();
    aoTeclar(this, {
      ArrowLeft: lado(-1), KeyA: lado(-1), ArrowRight: lado(1), KeyD: lado(1), ArrowUp: mover(0, -1), KeyW: mover(0, -1), ArrowDown: mover(0, 1), KeyS: mover(0, 1),
      Tab: () => this.andarAba(1), KeyE: () => this.andarAba(1), KeyQ: () => this.andarAba(-1), Enter: usar, NumpadEnter: usar, Space: usar,
      KeyR: () => this.receber(prontas(this.p)), Escape: () => this.voltar(),
    });
  }

  get deHerois() { return this.aba === 'herois'; }

  /** As da aba: até dez, uma por andar pronto em Guardiões e, em Heróis, só as cinco de quem está escolhido. */
  get lista() { return Object.keys(GRUPOS[this.aba].lista).map((id) => CONQUISTAS[id]).filter((c) => !c.heroi || c.heroi === this.heroi); }

  /** Quem o seletor deixa escolher: os soltos e, por garantia, quem já tem uma conquista feita. */
  get livres() { return JOGAVEIS.filter((id) => id === HEROI_PADRAO || this.p.herois[id] || Object.keys(this.p.conquistas.feitas).some((c) => CONQUISTAS[c].heroi === id)); }

  /** Quantos prêmios esperam em cada herói, e o primeiro que tem algum. */
  get esperam() { const n = {}; for (const id of prontas(this.p)) { const { heroi } = CONQUISTAS[id]; if (heroi) n[heroi] = (n[heroi] ?? 0) + 1; } return n; }
  get quemEspera() { return CONQUISTAS[prontas(this.p).find((id) => CONQUISTAS[id].heroi)]?.heroi ?? null; }

  /** Quem ainda está preso não aparece, nem o que se faz com ele. */
  escondida(c) { return Boolean(c.heroi) && c.heroi !== HEROI_PADRAO && !this.p.herois[c.heroi] && !this.p.conquistas.feitas[c.id]; }

  andarAba(d) { this.trocarAba(ABAS[(ABAS.indexOf(this.aba) + d + ABAS.length) % ABAS.length]); }

  trocarAba(aba) {
    if (aba === this.aba) return;
    Object.assign(this, { aba, foco: 0, fala: '' });
    // Chegando aos heróis, abre em quem tem prêmio, a menos que o de antes também tenha.
    if (this.deHerois && !this.esperam[this.heroi]) this.heroi = this.quemEspera ?? this.heroi;
    tocar('menu');
    this.montar();
  }

  andarHeroi(d) { const { livres } = this; this.trocarHeroi(livres[(livres.indexOf(this.heroi) + d + livres.length) % livres.length]); }

  trocarHeroi(heroi) {
    if (heroi === this.heroi) return;
    Object.assign(this, { heroi, fala: '' });
    this.foco = Math.max(0, this.lista.findIndex((c) => estaPronta(this.p, c.id)));
    tocar('menu');
    this.montar();
  }

  focar(i) {
    if (i < 0 || i >= this.casas.length || i === this.foco) return;
    this.foco = i;
    this.fala = '';
    tocar('menu');
    this.montar();
  }

  /** Recebe o prêmio em foco. Se ele é uma skin que já é sua, mostra ela. */
  usar() {
    const { id } = this.lista[this.foco];
    if (foiRecebida(this.p, id) && skinDaConquista(id)) this.verSkin(skinDaConquista(id));
    else this.receber([id]);
  }

  verSkin(skin) {
    if (this.saindo || performance.now() < this.pronto) return;
    tocar('confirmar');
    this.saindo = true;
    this.events.once(Phaser.Scenes.Events.RESUME, () => { Object.assign(this, { saindo: false, pronto: performance.now() + PROTECAO, p: carregar(this.guarda), fala: '' }); this.montar(); });
    this.scene.launch('Skins', { volta: 'Conquistas', guarda: this.guarda, skin }).pause();
  }

  receber(ids) {
    if (this.saindo || performance.now() < this.pronto) return;
    const antes = this.p.colecao.moedas;
    const { progresso, recebidas } = receberConquistas(ids, this.guarda);
    this.p = progresso;
    if (!recebidas.length) {
      const c = CONQUISTAS[ids[0]];
      this.fala = !c ? 'Nenhum prêmio esperando agora.' : foiRecebida(this.p, c.id) ? 'Este prêmio já é seu.' : this.escondida(c) ? 'Encontre este herói na torre antes.' : 'Esta conquista ainda não saiu.';
      tocar('menu');
      this.montar();
      return;
    }
    this.pronto = performance.now() + PROTECAO;
    const ganhou = progresso.colecao.moedas - antes;
    const skins = recebidas.filter((id) => CONQUISTAS[id].premio.skin);
    this.fala = [ganhou ? `Você recebeu ${milhar(ganhou)} moedas.` : '', skins.length ? `${skins.length > 1 ? `${skins.length} skins novas` : `Skin nova: ${SKINS[skinDaConquista(skins[0])].nome}`}.` : ''].filter(Boolean).join(' ');
    tocar(skins.length ? 'pecaEpica' : 'moeda');
    this.montar();
    this.voar(recebidas);
  }

  /** As moedas saem de cada medalha recebida e vão para a sua conta. */
  voar(ids) {
    const aqui = this.lista.map((c) => c.id);
    let n = 0;
    for (const id of ids) {
      const i = aqui.indexOf(id);
      if (i < 0 || CONQUISTAS[id].premio.skin) continue;
      const { x, y, l } = this.casas[i];
      for (let k = 0; k < 5; k++, n++) {
        const m = this.add.image(x + l - 31 + (k % 3) * 7, y + 24 - (k % 2) * 6, 'arte', 'icone_moeda').setDepth(50);
        this.tweens.add({ targets: m, x: 560, duration: 420 + k * 45, delay: n * 22, ease: 'Quad.in' });
        this.tweens.add({ targets: m, y: 20, duration: 420 + k * 45, delay: n * 22, ease: 'Back.in', onComplete: () => m.destroy() });
      }
    }
  }

  // ---------- Desenho ----------

  montar() {
    for (const o of this.partes) o.destroy();
    const p = this.partes = [];
    const g = this.g.clear();
    this.frente.clear();
    const esperam = prontas(this.p);
    p.push(texto(this, 22, 15, this.guarda ? 'Conquistas de teste' : 'Conquistas', { cor: PEDRA.texto }), texto(this, 320, 15, `${quantasFeitas(this.p)} de ${TODAS}`, { origem: 0.5, cor: PEDRA.ouro }), ...moedas(this, 616, 15, this.p.colecao.moedas));
    const abas = ABAS.map((id) => {
      const minhas = Object.keys(GRUPOS[id].lista);
      const feitas = minhas.filter((c) => this.p.conquistas.feitas[c]).length;
      return { id, minhas, feitas, conta: `${feitas}/${minhas.length}`, pede: larguraDe(GRUPOS[id].nome) + larguraDe(`${minhas.length}/${minhas.length}`) + 15 };
    });
    // Cada aba tem a largura do que diz, e a sobra se divide por igual.
    const sobra = (LARGURA_DAS_ABAS - abas.reduce((s, q) => s + q.pede + 3, -3)) / abas.length;
    let aqui0 = CASA.x;
    abas.forEach(({ id, minhas, feitas, conta, pede }) => {
      const x = Math.round(aqui0);
      const l = Math.round(aqui0 + pede + sobra) - x;
      aqui0 += pede + sobra + 3;
      const ativa = id === this.aba;
      bloco(g, x, 36, l, 18, ativa ? TOM.ouro : TOM.pedra, ativa);
      p.push(texto(this, x + 6, ativa ? 40 : 39, GRUPOS[id].nome, { contorno: true, cor: PEDRA.texto }), texto(this, x + l - 6, ativa ? 40 : 39, conta, { origem: 1, contorno: true, cor: feitas === minhas.length ? PEDRA.sobe : ativa ? PEDRA.texto : PEDRA.clara }), this.area(x, 36, l, 21, () => this.trocarAba(id)));
      const aqui = esperam.filter((c) => minhas.includes(c)).length;
      if (aqui) { ret(this.frente, x + l - 10, 30, 13, 14, PEDRA.funda); ret(this.frente, x + l - 9, 31, 11, 12, PEDRA.ouro); p.push(texto(this, x + l - 3, 30, String(aqui), { origem: 0.5, cor: PEDRA.funda }).setDepth(3)); }
    });
    this.brilham = [];
    this.fundo.clear();
    this.corpo.setVisible(this.deHerois);
    if (this.deHerois) this.sala(p, g);
    this.casas = this.lista.map((c, i) => (this.aba === 'guardioes' ? this.porta(c, i, p, g) : this.casa(c, i, p, g)));
    const f = this.casas[this.foco];
    this.cantos.em({ x: f.x + 2, y: f.y + 2, l: f.l - 4, a: f.a - 4 });

    const { id } = this.lista[this.foco];
    const vale = moedasDe(esperam);
    const acoes = [
      ['Enter', !foiRecebida(this.p, id) ? 'Receber' : skinDaConquista(id) ? 'Ver a skin' : 'Recebido', estaPronta(this.p, id) ? 'ouro' : foiRecebida(this.p, id) && skinDaConquista(id) ? 'azul' : 'apagado', 140, () => this.usar()],
      ['R', esperam.length ? `Receber todas: ${esperam.length}` : 'Receber todas', esperam.length ? 'azul' : 'apagado', 158, () => this.receber(prontas(this.p))],
    ];
    let x = 12;
    for (const [tecla, nome, tom, l, usar] of [...acoes, ['Esc', 'Voltar', 'pedra', 98, () => this.voltar()]]) {
      const b = botao(this, tecla === 'Esc' ? 628 - l : x, 326, l, { tecla, nome, tom });
      const area = this.area(b.x, b.y, b.l, b.a, usar).on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false));
      p.push(...b.partes, area);
      x += l + 6;
    }
    const frase = this.fala || (esperam.length ? `Esperando você: ${[vale ? `${milhar(vale)} moedas` : '', esperam.some((c) => CONQUISTAS[c].premio.skin) ? 'skins' : ''].filter(Boolean).join(' e ')}` : `${this.deHerois && this.livres.length > 1 ? 'Setas dos lados: outro herói. ' : ''}Tab: outra aba`);
    // Entre os botões e o Voltar, em até duas linhas.
    const linhas = quebrar(frase, 200);
    linhas.slice(0, 2).forEach((t, i) => p.push(texto(this, 424, (linhas.length > 1 ? 326 : 332) + i * 12, t, { origem: 0.5, contorno: true, cor: this.fala ? PEDRA.ouro : PEDRA.fraco })));
  }

  /** A fileira de rostos e, embaixo, quem está escolhido, com a skin que veste e quantas das cinco já saíram. */
  sala(p, g) {
    const h = HEROIS[this.heroi];
    p.push(...seletorDeHerois(this, g, { x: SALA.x + 2, y: 65, l: SALA.l, salvo: this.p, livres: this.livres, atual: this.heroi, avisos: this.esperam, trocar: (id) => this.trocarHeroi(id), preso: (id) => { this.fala = ondeEsta(this.p, id); tocar('menu'); this.montar(); } }));
    vaga(this.fundo, SALA.x, SALA.y, SALA.l, PEDRA.junta, 0x201f32, SALA.a);
    ret(this.fundo, SALA.x + 1, PALCO.chao - 6, SALA.l - 2, SALA.y + SALA.a - PALCO.chao + 5, PEDRA.faixa);
    for (const [cor, r] of [[PEDRA.funda, 58], [PEDRA.junta, 56], [PEDRA.pedra, 52]]) this.fundo.fillStyle(cor).fillEllipse(PALCO.x, PALCO.chao, r * 2, r / 4);
    this.folha = folhaDe(this, this.heroi, skinVestida(this.p, this.heroi));
    const { lista } = this;
    const feitas = lista.filter((c) => this.p.conquistas.feitas[c.id]).length;
    p.push(texto(this, SALA.x + 10, SALA.y + 6, h.nome, { escala: 2, cor: h.cor }), texto(this, SALA.x + 10, SALA.y + 33, h.titulo, { cor: PEDRA.texto }), texto(this, SALA.x + 10, SALA.y + 52, `${feitas} de ${lista.length} feitas`, { cor: feitas === lista.length ? PEDRA.sobe : PEDRA.fraco }));
    pontos(g, SALA.x + 10, SALA.y + 68, feitas, lista.length, PEDRA.ouro, 12, 4);
  }

  /** Uma conquista: a medalha, o que pedir, até onde você chegou e o prêmio. */
  casa(c, i, p, g) {
    const [coluna, linha] = this.deHerois ? [1, i] : [i % 2, Math.floor(i / 2)];
    const x = CASA.x + coluna * CASA.passoX;
    const y = CASA.y + linha * CASA.passoY;
    const { l, a } = CASA;
    const foco = i === this.foco;
    const qual = medalhaDe(c);
    const { cor } = MEDALHAS[qual];
    const pronta = estaPronta(this.p, c.id);
    const recebida = foiRecebida(this.p, c.id);
    const feita = pronta || recebida;
    vaga(g, x, y, l, pronta ? PEDRA.ouro : foco ? PEDRA.clara : PEDRA.junta, foco ? PEDRA.aceso : feita ? PEDRA.faixa : 0x201f32, a);
    if (this.escondida(c)) {
      p.push(...medalha(this, x + 22, y + 1, qual, 'icone_distancia', false));
      p.at(-1).setVisible(false);
      cadeado(this.frente, x + 22, y + 27);
      p.push(texto(this, x + 48, y + 2, '?', { cor: PEDRA.fraco }), texto(this, x + 48, y + 14, 'De alguém ainda preso na torre.', { cor: PEDRA.pedra }));
      this.premio(c, x + l - 7, y + 3, false, p);
      p.push(this.area(x, y, l, a, () => this.clicar(i)));
      return { x, y, l, a };
    }
    if (feita) ret(g, x + 1, y + 1, 42, a - 2, fundoDaCor(cor));
    p.push(...medalha(this, x + 22, y + 1, qual, c.icone, feita));
    p.push(texto(this, x + 48, y + 2, c.nome, { cor: feita ? cor : PEDRA.texto }));
    quebrar(c.texto, LARGURA_DO_TEXTO).slice(0, 2).forEach((t, k) => p.push(texto(this, x + 48, y + 14 + k * 11, t, { cor: feita ? PEDRA.clara : PEDRA.fraco })));
    if (pronta) {
      this.brilham.push({ x, y, l, a });
      this.premio(c, x + l - 7, y + 3, true, p);
      bloco(g, x + l - 57, y + 22, 50, 15, TOM.ouro);
      p.push(texto(this, x + l - 32, y + 23, 'Receber', { origem: 0.5, contorno: true, cor: PEDRA.texto }));
    } else if (recebida) {
      this.premio(c, x + l - 7, y + 3, false, p);
      ret(g, x + l - 24, y + 28, 3, 3, PEDRA.sobe); ret(g, x + l - 21, y + 31, 3, 3, PEDRA.sobe); ret(g, x + l - 18, y + 28, 3, 3, PEDRA.sobe); ret(g, x + l - 15, y + 25, 3, 3, PEDRA.sobe); ret(g, x + l - 12, y + 22, 3, 3, PEDRA.sobe);
    } else {
      this.premio(c, x + l - 7, y + 3, false, p);
      const tempo = c.recorde?.(this.p);
      const n = medir(c, this.p);
      if (c.total > 1) {
        barra(g, x + 49, y + 39, 150, 3, n / c.total, cor);
        p.push(texto(this, x + l - 7, y + 32, `${milhar(n)}/${milhar(c.total)}`, { origem: 1, cor: PEDRA.fraco }));
      } else if (tempo) p.push(texto(this, x + l - 7, y + 32, relogio(tempo), { origem: 1, cor: PEDRA.fraco }));
    }
    p.push(this.area(x, y, l, a, () => this.clicar(i)));
    return { x, y, l, a };
  }

  /** Um guardião. As fileiras dividem a altura: três blocos cabem com o pedido por extenso, e a torre inteira, com cinco, ainda cabe só com o nome e o prêmio. */
  porta(c, i, p, g) {
    const { x, y, l, a } = lugarDaPorta(i, this.lista.length);
    const foco = i === this.foco;
    const qual = medalhaDe(c);
    const { cor } = MEDALHAS[qual];
    const pronta = estaPronta(this.p, c.id);
    const feita = pronta || foiRecebida(this.p, c.id);
    vaga(g, x, y, l, pronta ? PEDRA.ouro : foco ? PEDRA.clara : PEDRA.junta, foco ? PEDRA.aceso : feita ? PEDRA.faixa : 0x201f32, a);
    if (feita) ret(g, x + 1, y + 1, 38, a - 2, fundoDaCor(cor));
    p.push(...medalha(this, x + 20, y + 1, qual, c.icone, feita));
    const inteira = a >= PORTAS.inteira;
    const nome = quebrar(c.nome, l - 48);
    nome.slice(0, 2).forEach((t, k) => p.push(texto(this, x + 44, y + 2 + k * 11, t, { cor: feita ? cor : PEDRA.texto })));
    if (inteira) quebrar(c.texto, l - 48).slice(0, 2).forEach((t, k) => p.push(texto(this, x + 44, y + 5 + (nome.length + k) * 11, t, { cor: feita ? PEDRA.clara : PEDRA.fraco })));
    if (inteira) p.push(texto(this, x + 20, y + a - 15, String(i + 1), { origem: 0.5, cor: feita ? PEDRA.clara : PEDRA.fraco })); // o andar dele
    const pe = y + a - 16;
    if (pronta) {
      this.brilham.push({ x, y, l, a });
      bloco(g, x + l - 55, pe - 2, 50, 15, TOM.ouro);
      p.push(texto(this, x + l - 30, pe - 1, 'Receber', { origem: 0.5, contorno: true, cor: PEDRA.texto }));
      this.premio(c, x + l - 60, pe, true, p);
    } else {
      this.premio(c, x + l - (feita ? 22 : 7), pe, false, p);
      if (feita) for (const [dx, dy] of [[18, 6], [15, 9], [12, 6], [9, 3], [6, 0]]) ret(g, x + l - dx, pe + dy, 3, 3, PEDRA.sobe);
    }
    p.push(this.area(x, y, l, a, () => this.clicar(i)));
    return { x, y, l, a };
  }

  /** O que a conquista dá, terminando em x. */
  premio(c, x, y, aceso, p) {
    const { skin } = c.premio;
    const t = texto(this, x, y, skin ? 'Skin' : milhar(c.premio), { origem: 1, cor: aceso ? PEDRA.ouro : PEDRA.clara });
    p.push(t, this.add.image(x - t.width - 10, y + 6, 'arte', skin ? 'icone_skin' : 'icone_moeda').setAlpha(aceso ? 1 : 0.8));
  }

  clicar(i) {
    const { id } = this.lista[i];
    if (i !== this.foco) { this.foco = i; this.fala = ''; if (!estaPronta(this.p, id)) { tocar('menu'); this.montar(); return; } }
    if (estaPronta(this.p, id) || foiRecebida(this.p, id) && skinDaConquista(id)) this.usar();
  }

  area(x, y, l, a, fazer) { return this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer); }

  /** As que esperam respiram na borda. */
  update(tempo) {
    if (this.deHerois) this.corpo.setTexture(this.folha, `${this.heroi}_parada_${Math.floor(tempo / 170) % 6}`);
    const g = this.luz.clear();
    const forca = 0.25 + 0.25 * Math.sin(tempo / 260);
    for (const { x, y, l, a } of this.brilham) { ret(g, x + 1, y + 1, l - 2, 1, 0xfff2c8, forca); ret(g, x + 1, y + a - 2, l - 2, 1, 0xfff2c8, forca); ret(g, x + 1, y + 1, 1, a - 2, 0xfff2c8, forca); ret(g, x + l - 2, y + 1, 1, a - 2, 0xfff2c8, forca); }
  }

  voltar() {
    if (this.saindo || performance.now() < this.pronto) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
