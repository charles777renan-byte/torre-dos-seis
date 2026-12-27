import { SKINS, skinsDe } from '../dados/skins.js';
import { CONQUISTAS, MEDALHAS, medalhaDe } from '../dados/conquistas.js';
import { HEROIS, HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { carregar, mudarColecao, receberConquistas, vestir } from '../sistemas/salvamento.js';
import { comprarSkin, impedimentoDaSkin, skinVestida, temSkin } from '../sistemas/skins.js';
import { ondeEsta } from '../sistemas/mapa.js';
import { estaPronta, medir } from '../sistemas/conquistas.js';
import { quebrar } from '../sistemas/mudancas.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { amostrasDe, folhaDe } from '../arte/vestir.js';
import { medalha } from '../arte/medalhas.js';
import { texto, moedas, milhar, vizinho } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, barra, botao, cantosDeFoco, cadeado, fundoDaCor, seletorDeHerois } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const LISTA = { x: 10, y: 12, l: 262, a: 290 };
const CASA = { x: 18, y: 64, l: 120, a: 55, passoX: 126, passoY: 58 };
const RETRATO = { x: 25, y: 10, l: 23, a: 25 }; // o pedaço do quadro parado que aparece na casa, em dobro
const FICHA = { x: 432, y: 12, l: 198, a: 290 };
const PALCO = { x: 352, chao: 292, luz: 206, escala: 5 };
const AO_LADO = { setsu: 18 }; // o martelo no ombro dela não cabe entre os painéis com os pés no meio do palco
const LARGAS = { neve: 4, cristal: 4 }; // o que têm às costas só cabe inteiro num tamanho menor
const RAIO = 98; // até onde vai a luz, sem chegar nos botões
const PROTECAO = 300; // ms sem aceitar outro toque, contra clique duplo
/** O que o herói mostra no palco: [pose, quadros, quadros por segundo, voltas]. Ficam fora os golpes em que a arma passa do chão. */
const DESFILE = [['parada', 6, 6, 2], ['corre', 8, 12, 3], ['desce', 2, 6, 1], ['corte', 2, 5, 1], ['parada', 6, 6, 1], ['carga', 4, 8, 3]]
  .flatMap(([pose, n, ritmo, voltas]) => Array.from({ length: n * voltas }, (_, i) => ({ pose: `${pose}_${i % n}`, dura: 1000 / ritmo })));

/** O guarda-roupa: ver, comprar e vestir as skins de cada herói. Com "guarda", é o da sala de testes, onde nada fica. */
export class Skins extends Phaser.Scene {
  constructor() { super('Skins'); }

  /** "skin" abre já nela. "heroi" escolhe a aba; sem ele, é quem vai subir. */
  create({ volta, guarda, heroi, skin = null }) {
    this.scene.bringToTop();
    const { width, height } = TELA;
    this.p = carregar(guarda);
    this.livres = JOGAVEIS.filter((id) => id === HEROI_PADRAO || this.p.herois[id]);
    const quem = skin ? SKINS[skin].heroi : heroi ?? this.p.heroi;
    Object.assign(this, { volta, guarda, fila: null, partes: [], fala: '', confirmando: false, saindo: false, desperta: false, passo: 0, t: 0, heroi: this.livres.includes(quem) ? quem : HEROI_PADRAO });
    this.foco = Math.max(0, this.lista.indexOf(skin ?? skinVestida(this.p, this.heroi)));
    this.proteger();
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    this.raios = this.add.graphics({ x: PALCO.x, y: PALCO.luz });
    this.halo = this.add.graphics({ x: PALCO.x, y: PALCO.luz });
    this.palco();
    this.corpo = this.add.image(PALCO.x, PALCO.chao - 13 * PALCO.escala, 'arte', `${this.heroi}_parada_0`).setScale(PALCO.escala);
    // Os painéis vêm por cima: o cachecol e as fitas passam por trás deles.
    const g = this.add.graphics();
    painelDePedra(this, g, LISTA.x, LISTA.y, LISTA.l, LISTA.a, ' ');
    this.titulo = painelDePedra(this, g, FICHA.x, FICHA.y, FICHA.l, FICHA.a, ' ');
    this.g = this.add.graphics();
    this.frente = this.add.graphics().setDepth(2);
    this.cantos = cantosDeFoco(this);
    this.montar();
    const mover = (dx, dy) => () => this.focar(vizinho(this.casas, this.foco, dx, dy));
    const outro = () => this.trocarHeroi(this.livres[(this.livres.indexOf(this.heroi) + 1) % this.livres.length]);
    const usar = () => this.usar();
    aoTeclar(this, {
      ArrowLeft: mover(-1, 0), KeyA: mover(-1, 0), ArrowRight: mover(1, 0), KeyD: mover(1, 0), ArrowUp: mover(0, -1), KeyW: mover(0, -1), ArrowDown: mover(0, 1), KeyS: mover(0, 1),
      Tab: outro, KeyQ: outro, Enter: usar, NumpadEnter: usar, Space: usar, KeyE: () => this.acender(), Escape: () => this.voltar(),
    });
  }

  proteger() { this.pronto = performance.now() + PROTECAO; }

  /** A roupa de sempre é null; depois vêm as skins dele. */
  get lista() { return [null, ...skinsDe(this.heroi)]; }
  get id() { return this.lista[this.foco]; }

  /** Pedra redonda onde o herói fica. */
  palco() {
    const g = this.add.graphics();
    for (let i = 0; i < 9; i++) {
      const l = Math.round(66 * Math.sqrt(1 - ((i - 4) / 5) ** 2));
      ret(g, PALCO.x - l - 1, PALCO.chao - 5 + i, l * 2 + 2, 6, PEDRA.funda);
    }
    for (let i = 0; i < 9; i++) { const l = Math.round(64 * Math.sqrt(1 - ((i - 4) / 5) ** 2)); ret(g, PALCO.x - l, PALCO.chao - 1 + i, l * 2, 1, PEDRA.junta); }
    for (let i = 0; i < 9; i++) { const l = Math.round(64 * Math.sqrt(1 - ((i - 4) / 5) ** 2)); ret(g, PALCO.x - l, PALCO.chao - 5 + i, l * 2, 1, i < 2 ? PEDRA.clara : PEDRA.pedra); }
  }

  // ---------- O que se pode fazer ----------

  focar(i) {
    if (i < 0 || i >= this.lista.length || i === this.foco) return;
    Object.assign(this, { foco: i, confirmando: false, fala: '' });
    tocar('menu');
    this.montar();
  }

  trocarHeroi(id) {
    if (id === this.heroi || this.saindo) return;
    Object.assign(this, { heroi: id, confirmando: false, fala: '' });
    this.foco = Math.max(0, this.lista.indexOf(skinVestida(this.p, id)));
    tocar('menu');
    this.montar();
  }

  acender() { this.desperta = !this.desperta; tocar('menu'); this.montar(); }

  /** O botão principal: [rótulo, tom, o que faz]. Sem ação, ele só explica. */
  acao() {
    const { id, p } = this;
    if ((skinVestida(p, this.heroi) ?? null) === id) return ['Vestindo', 'apagado', null];
    const nao = id && impedimentoDaSkin(p, id);
    if (!id || nao === 'sua') return ['Vestir', 'azul', 'vestir'];
    if (nao === 'conquista') return estaPronta(p, SKINS[id].conquista) ? ['Receber', 'ouro', 'receber'] : ['Só por conquista', 'apagado', null];
    return [this.confirmando ? 'Confirmar' : `Comprar: ${milhar(SKINS[id].preco)}`, nao ? 'apagado' : this.confirmando ? 'ouro' : 'azul', nao ? null : 'comprar'];
  }

  usar() {
    if (this.saindo || performance.now() < this.pronto) return;
    const { id, heroi, guarda } = this;
    const [, , acao] = this.acao();
    this.fala = '';
    if (!acao) {
      const falta = id && SKINS[id].preco && !temSkin(this.p, id) ? SKINS[id].preco - this.p.colecao.moedas : 0;
      this.fala = falta > 0 ? `${falta > 1 ? `Faltam ${milhar(falta)} moedas` : 'Falta 1 moeda'}.` : (skinVestida(this.p, heroi) ?? null) === id ? `${HEROIS[heroi].nome} já está assim.` : 'Kuri não vende esta. Ela é o prêmio de uma conquista.';
      tocar('menu');
      this.montar();
      return;
    }
    this.proteger();
    // Gastar moedas pede a tecla duas vezes.
    if (acao === 'comprar' && !this.confirmando) { this.confirmando = true; tocar('menu'); this.montar(); return; }
    this.confirmando = false;
    let deu;
    if (acao === 'comprar') deu = Boolean(mudarColecao((c) => comprarSkin(c, id), guarda, 'compras').feito);
    else {
      if (acao === 'receber') receberConquistas([SKINS[id].conquista], guarda);
      deu = vestir(heroi, id, guarda);
    }
    this.p = carregar(guarda);
    this.fala = deu ? { comprar: 'É sua! Já está vestida.', receber: 'É sua! Já está vestida.', vestir: '' }[acao] : 'Seu progresso mudou em outra aba. Confira de novo.';
    tocar(!deu ? 'menu' : acao === 'vestir' ? 'equipar' : acao === 'comprar' ? 'moeda' : 'pecaEpica');
    if (deu && acao === 'comprar') tocar('equipar', { atraso: 0.18 });
    if (deu) this.festejar();
    this.montar();
  }

  /** Quem trocou de roupa dá um pulinho e mostra os golpes. */
  festejar() {
    this.passo = DESFILE.findIndex(({ pose }) => pose === 'desce_0');
    this.t = 0;
    const y = PALCO.chao - 13 * this.tamanho;
    this.tweens.killTweensOf(this.corpo);
    this.corpo.setY(y - 10).setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.tweens.add({ targets: this.corpo, y, duration: 180, ease: 'Quad.in' });
    this.time.delayedCall(90, () => this.corpo.setTintMode(Phaser.TintModes.MULTIPLY).clearTint());
  }

  // ---------- Desenho ----------

  montar() {
    for (const o of this.partes) o.destroy();
    const p = this.partes = [];
    const g = this.g.clear();
    this.frente.clear();
    const minhas = skinsDe(this.heroi).filter((s) => temSkin(this.p, s));
    p.push(texto(this, LISTA.x + 14, LISTA.y + 7, `${HEROIS[this.heroi].nome}: ${minhas.length} de ${skinsDe(this.heroi).length} skins`, { cor: PEDRA.texto }), ...moedas(this, LISTA.x + LISTA.l - 14, LISTA.y + 7, this.p.colecao.moedas));
    p.push(...seletorDeHerois(this, g, { x: CASA.x + 1, y: 40, l: 248, a: 17, salvo: this.p, livres: this.livres, atual: this.heroi, trocar: (id) => this.trocarHeroi(id), preso: (id) => { this.confirmando = false; this.fala = ondeEsta(this.p, id); tocar('menu'); this.montar(); } }));
    this.casas = this.lista.map((id, i) => this.casa(id, i, p, g));
    const f = this.casas[this.foco];
    this.cantos.em({ x: f.x + 2, y: f.y + 2, l: f.l - 4, a: f.a - 4 });
    this.ficha(p, g);
    this.vestirPalco();

    const [rotulo, tom] = this.acao();
    const botoes = [
      ['Enter', rotulo, tom, 176, () => this.usar()],
      ['E', this.desperta ? 'Forma comum' : 'Forma desperta', this.desperta ? 'ouro' : 'pedra', 140, () => this.acender()],
      ['Esc', 'Voltar', 'pedra', 98, () => this.voltar()],
    ];
    let x = 12;
    for (const [tecla, nome, cor, l, usar] of botoes) {
      const b = botao(this, tecla === 'Esc' ? 628 - l : x, 322, l, { tecla, nome, tom: cor });
      const area = this.area(b.x, b.y, b.l, b.a, usar).on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false));
      p.push(...b.partes, area);
      x += l + 8;
    }
    const dica = this.confirmando ? `Comprar ${SKINS[this.id].nome} por ${milhar(SKINS[this.id].preco)} moedas? Aperte Enter de novo` : this.fala || `Setas: escolher${this.livres.length > 1 ? '     Tab: outro herói' : ''}     Skins mudam só a aparência`;
    p.push(texto(this, 320, 305, dica, { origem: 0.5, contorno: true, cor: this.confirmando || this.fala ? PEDRA.ouro : PEDRA.fraco }));
  }

  /** Uma skin na lista: o retrato, o nome e, embaixo, o preço ou de onde ela vem. */
  casa(id, i, p, g) {
    const x = CASA.x + (i % 2) * CASA.passoX;
    const y = CASA.y + Math.floor(i / 2) * CASA.passoY;
    const { l, a } = CASA;
    const s = id ? SKINS[id] : { nome: 'De sempre', cor: HEROIS[this.heroi].cor };
    const foco = i === this.foco;
    const minha = !id || temSkin(this.p, id);
    const usa = skinVestida(this.p, this.heroi) === id;
    vaga(g, x, y, l, usa ? PEDRA.ouro : foco ? s.cor : PEDRA.junta, foco ? PEDRA.aceso : minha ? PEDRA.faixa : 0x201f32, a);
    ret(g, x + 2, y + 2, RETRATO.l * 2 + 1, a - 4, fundoDaCor(s.cor));
    const retrato = this.add.image(x + 2 - RETRATO.x * 2, y + 3 - RETRATO.y * 2, id ? amostrasDe(this, this.heroi) : 'arte', id ?? `${this.heroi}_parada_0`).setOrigin(0).setScale(2).setCrop(RETRATO.x, RETRATO.y, RETRATO.l, RETRATO.a);
    if (!minha) retrato.setTint(0xa8a8c0);
    p.push(retrato);
    const tx = x + 54;
    quebrar(s.nome, l - 57).slice(0, 2).forEach((t, k) => p.push(texto(this, tx, y + 3 + k * 11, t, { cor: minha ? s.cor : PEDRA.texto })));
    const base = y + 38;
    if (usa) p.push(texto(this, tx, base, 'Vestindo', { cor: PEDRA.ouro }));
    else if (minha) p.push(texto(this, tx, base, id ? 'Sua' : 'Vestir', { cor: PEDRA.sobe }));
    else if (s.preco) {
      const t = texto(this, tx + 14, base, milhar(s.preco), { contorno: true, cor: this.p.colecao.moedas < s.preco ? PEDRA.cai : PEDRA.ouro });
      p.push(t, this.add.image(tx + 5, base + 7, 'arte', 'icone_moeda'));
    } else if (estaPronta(this.p, s.conquista)) p.push(texto(this, tx, base, 'Pronta!', { cor: PEDRA.ouro }));
    else { cadeado(this.frente, tx + 5, base + 6); p.push(texto(this, tx + 15, base, 'Rara', { cor: PEDRA.fraco })); }
    p.push(this.area(x, y, l, a, () => { if (i === this.foco) this.usar(); else this.focar(i); }));
    return { x, y, l, a };
  }

  /** À direita: o nome, o que ela é e como se consegue. */
  ficha(p, g) {
    const { id } = this;
    const { x, l } = FICHA;
    const s = id ? SKINS[id] : null;
    this.titulo.setText(s?.nome ?? 'De sempre');
    let y = 42;
    const largura = l - 26;
    const linhas = (t, cor, depois = 6) => { for (const parte of quebrar(t, largura)) { p.push(texto(this, x + 13, y, parte, { cor })); y += 12; } y += depois; };
    linhas(!s ? `A roupa com que ${HEROIS[this.heroi].nome} chegou à torre` : s.preco ? 'Da loja de Kuri' : 'Rara: só por conquista', s?.cor ?? PEDRA.ouro);
    if (!s) { linhas(`${HEROIS[this.heroi].titulo}.`, PEDRA.texto); return; }
    linhas(s.texto, PEDRA.texto, 10);
    ret(g, x + 12, y, l - 24, 1, PEDRA.junta);
    y += 9;
    const tem = temSkin(this.p, id);
    if (s.preco) {
      // Kuri comenta, com o rosto ao lado do balão
      const fala = quebrar(s.fala, largura - 12);
      vaga(g, x + 11, y, l - 22, 0xbfae8e, 0xece2c6, fala.length * 12 + 10);
      fala.forEach((t, k) => p.push(texto(this, x + 18, y + 4 + k * 12, t, { cor: 0x3c2630 })));
      const base = y + fala.length * 12 + 10;
      for (let i = 0; i < 6; i++) ret(g, x + l - 52 + i, base - 1 + i, 11 - i * 2, 1, 0xece2c6);
      p.push(this.add.image(x + l - 44, base + 58, 'arte', `kuri_${tem ? 'sorri' : 'parada'}_0`).setScale(2));
      return;
    }
    const c = CONQUISTAS[s.conquista];
    const { cor } = MEDALHAS[medalhaDe(c)];
    p.push(...medalha(this, x + 28, y, medalhaDe(c), c.icone, tem || estaPronta(this.p, c.id)));
    p.push(texto(this, x + 50, y + 4, tem ? 'Você conquistou' : 'É o prêmio de', { cor: PEDRA.fraco }));
    quebrar(c.nome, largura - 40).forEach((t, k) => p.push(texto(this, x + 50, y + 17 + k * 12, t, { cor })));
    y += 50;
    linhas(c.texto, tem ? PEDRA.fraco : PEDRA.texto, 4);
    if (!tem && !estaPronta(this.p, c.id) && c.total > 1) barra(g, x + 13, y, l - 26, 4, medir(c, this.p) / c.total, cor);
  }

  /** Põe no palco a skin em foco. A folha dela é desenhada aqui, na primeira vez. */
  vestirPalco() {
    const { id } = this;
    this.folha = folhaDe(this, this.heroi, id);
    this.mostrar();
    if (!this.tweens.isTweening(this.corpo)) this.corpo.setY(PALCO.chao - 13 * this.tamanho);
    const cor = id ? SKINS[id].cor : HEROIS[this.heroi].cor;
    // Luz chapada em três discos; as raras e a forma desperta ganham raios que giram
    const forte = this.desperta ? 1.7 : 1;
    this.halo.clear();
    for (const [r, alfa] of [[88, 0.07], [70, 0.09], [48, 0.12]]) this.halo.fillStyle(cor, alfa * forte).fillCircle(0, 0, r);
    this.raios.clear().setVisible(Boolean(id && SKINS[id].conquista) || this.desperta).fillStyle(cor, 0.16 * forte);
    for (let i = 0; i < 10; i++) {
      const [a, b] = [i * 0.2 * Math.PI, (i * 0.2 + 0.09) * Math.PI];
      this.raios.fillTriangle(0, 0, Math.cos(a) * RAIO, Math.sin(a) * RAIO, Math.cos(b) * RAIO, Math.sin(b) * RAIO);
    }
  }

  get tamanho() { return LARGAS[this.id] ?? PALCO.escala; }

  mostrar() { this.corpo.setX(PALCO.x + (LARGAS[this.id] ? 0 : AO_LADO[this.heroi] ?? 0)).setScale(this.tamanho).setTexture(this.folha, `${this.heroi}_${DESFILE[this.passo].pose}${this.desperta ? '_d' : ''}`); }

  update(_, delta) {
    this.raios.angle += delta * 0.01;
    this.t += Math.min(delta, 100);
    if (this.t < DESFILE[this.passo].dura) return;
    this.t = 0;
    this.passo = (this.passo + 1) % DESFILE.length;
    this.mostrar();
  }

  area(x, y, l, a, fazer) { return this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer); }

  voltar() {
    if (this.saindo || performance.now() < this.pronto) return;
    if (this.confirmando) { this.confirmando = false; tocar('menu'); this.montar(); return; }
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
