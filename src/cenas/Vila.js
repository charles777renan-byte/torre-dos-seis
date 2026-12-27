import { ESPECIAIS } from '../dados/especiais.js';
import { PACTOS } from '../dados/pactos.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { MORADORES, NOVAS_DE_RAI, PRATOS, PRONTOS, TRAJES_POR_HEROI } from '../dados/vila.js';
import { HEROIS, HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { achados, casaNoPonto, chama, estadoDaCasa, podeReabrir, quantosMoram, reabrir, SINAL, sinalDaCasa, trajesDe } from '../sistemas/vila.js';
import { descansa } from '../sistemas/mapa.js';
import { opcoes } from '../sistemas/opcoes.js';
import { estaoFora, voltaram } from '../sistemas/expedicoes.js';
import { escolhida } from '../sistemas/provacoes.js';
import { COR_DA_PROVACAO, MOEDAS_POR_PROVACAO } from '../dados/provacoes.js';
import { ANDARES, BLOCOS } from '../dados/andares/index.js';
import { PODERES } from '../dados/poderes.js';
import { carregar, conferirConquistas, mudarProgresso } from '../sistemas/salvamento.js';
import { anunciar } from '../sistemas/conquistas.js';
import { skinVestida } from '../sistemas/skins.js';
import { temNaLoja } from '../sistemas/loja.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';
import { gerarVila, LOTES, RUA, LARGURA_DA_VILA } from '../arte/vila.js';
import { folhaDoMorador } from '../arte/moradores.js';
import { folhaDe } from '../arte/vestir.js';
import { texto, moedas, milhar } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, fundoDaCor, botao, pano } from './pecas.js';
import { Fogos } from './fogos.js';

const PES = 51 / 76; // onde o corpo pisa, na altura do quadro
const VOCE = -22; // você fica à esquerda da porta; quem mora ali, à direita
const DONO = 20;
const ENI = 27; // Eni fica ao lado da irmã
const BANDEIRAS = 6; // com tantos moradores, a rua se enfeita e o Arquimago se deixa achar
const DEMORA = 0.5; // segundos, no máximo, para correr de uma casa à outra
const PROTECAO = 300; // ms sem aceitar outro toque, contra clique duplo
const LETREIRO = [0xffd766, 0xff9a4a, 0x7cf08c, 0xfff2c8];
const ENTRE = { min: 384, fim: 622 }; // a metade direita do painel
const KURI = { nome: 'Kuri', papel: 'Comerciante', cor: 0x7cf08c, traz: 'Peças que mudam a cada subida, melhorias que ficam para sempre e skins para cada herói.' };

const loteDe = (id) => LOTES.find((l) => l.id === id);
const andaresDe = ({ andares }) => `Andares ${andares.slice(0, -1).join(', ')} e ${andares.at(-1)}`;

/** A rua da Vila: uma casa por morador, em ruínas ou acesa. As setas levam você de porta em porta. Com "guarda", é a da sala de testes, onde nada fica. */
export class Vila extends Phaser.Scene {
  constructor() { super('Vila'); }

  /** "ouvidas": as casas que já contaram a novidade desta visita. */
  create({ volta = 'Titulo', guarda, foco = 'kuri', ouvidas = [] } = {}) {
    this.scene.settings.data = {}; // o Phaser repetiria isto na próxima vez
    this.scene.bringToTop();
    Object.assign(this, { volta, guarda, ouvidas, partes: [], gente: [], fala: '', visto: null, saindo: false, foco: Math.max(0, LOTES.findIndex((l) => l.id === foco)) });
    this.proteger();
    if (!guarda) anunciar(conferirConquistas()); // quem já tinha moradores quando as conquistas da Vila chegaram
    this.p = carregar(guarda);
    this.add.rectangle(0, 0, TELA.width, TELA.height, 0x2c2844).setOrigin(0);
    this.rua = this.add.container(0, 0);
    this.fundo = this.add.image(0, 0, this.ruaDeAgora()).setOrigin(0);
    this.rua.add(this.fundo);
    this.kuri = this.add.image(loteDe('kuri').x - 14, RUA - 1, 'arte', 'kuri_parada_0').setOrigin(0.5, 0.62).setCrop(0, 0, 76, 31); // só o que aparece no balcão
    this.rua.add(this.kuri);
    this.letreiro = descansa(this.p, 'rai') ? this.add.graphics() : null; // as lâmpadas que Rai ligou na caixa registradora
    if (this.letreiro) this.rua.add(this.letreiro);
    for (const id of Object.keys(this.p.vila.moradores)) this.receber(id);
    // Quem já saiu da torre e não vai subir agora espera perto do portão.
    this.livres = [HEROI_PADRAO, ...JOGAVEIS.filter((id) => this.p.herois[id])].filter((id) => id !== this.p.heroi);
    this.livres.forEach((id, i) => this.chegar(folhaDe(this, id, skinVestida(this.p, id)), id, loteDe('kuri').x + 72 + i * 92, RUA + 14));
    this.completa = quantosMoram(this.p.vila) === Object.keys(MORADORES).length;
    this.voce = { x: this.lote.x + VOCE, ritmo: 0, corpo: this.add.image(0, RUA + 17, folhaDe(this, this.p.heroi, skinVestida(this.p, this.p.heroi)), `${this.p.heroi}_parada_0`).setOrigin(0.5, PES) };
    this.rua.add(this.voce.corpo);
    this.camera = this.alvo;
    this.fogos = new Fogos(this, { largura: TELA.width, chao: 150, topo: [44, 96] });
    this.sinais = this.add.graphics();
    this.sinal = LOTES.map(() => texto(this, 0, 0, '!', { origem: 0.5, cor: PEDRA.funda }).setVisible(false));
    this.placa = this.add.graphics();
    this.nomeDaPlaca = texto(this, 0, 0, '', { origem: 0.5, cor: PEDRA.texto });

    const g = this.add.graphics();
    pano(g, 12, 10, 132, 20);
    texto(this, 20, 15, 'Vila da Torre', { cor: PEDRA.texto });
    this.conta = texto(this, 166, 15, '', { contorno: true, cor: PEDRA.brilho });
    texto(this, 408, 15, 'Clique ou setas: andar     Enter: entrar', { origem: 0.5, contorno: true, cor: PEDRA.fraco });
    ret(g, 548, 10, 82, 20, PEDRA.funda);
    const sair = botao(this, 558, 37, 72, { a: 20, tecla: 'Esc', nome: 'Voltar' });
    this.area(sair.x, sair.y, sair.l, sair.a, () => this.voltar()).on('pointerover', () => sair.pintar(true)).on('pointerout', () => sair.pintar(false));
    painelDePedra(this, g, 10, 260, 620, 92);
    ret(g, 372, 270, 1, 72, PEDRA.junta);
    this.g = this.add.graphics();
    this.fala = this.novidade();
    this.montar();

    // Clicar numa casa leva você até ela. Clicar de novo, já na porta, entra. Fora das casas, nada acontece.
    this.chao = this.add.zone(0, 60, TELA.width, 196).setOrigin(0).setInteractive()
      .on('pointerdown', (p) => this.clicar(this.casaEm(p))).on('pointerout', () => { this.noChao = false; this.mao(false); })
      .on('pointerover', () => { this.noChao = true; });
    this.noChao = false;
    this.input.on('wheel', (_p, _o, _x, dy) => this.focar(this.foco + Math.sign(dy)));
    const andar = (d) => () => this.focar(this.foco + d);
    const usar = () => this.usar();
    aoTeclar(this, { ArrowLeft: andar(-1), KeyA: andar(-1), ArrowRight: andar(1), KeyD: andar(1), Enter: usar, NumpadEnter: usar, Space: usar, Escape: () => this.voltar() });
  }

  /** A casa debaixo do mouse. O ponto do mouse vem em pontos da tela, que só no tamanho Normal são os do jogo: a câmera faz a conta. */
  casaEm(ponteiro) {
    const { x, y } = this.cameras.main.getWorldPoint(ponteiro.x, ponteiro.y);
    return casaNoPonto(LOTES, x, y, this.camera, TELA.width, LOTES.flatMap((l, i) => (chama(this.p, l.id) ? [i] : [])));
  }

  get naPorta() { return Math.abs(this.lote.x + VOCE - this.voce.x) <= 1; }

  clicar(i) {
    if (i < 0) return;
    if (i !== this.foco) { this.focar(i); return; }
    if (!this.naPorta) return;
    const { id } = this.lote;
    // Gastar moedas ou trocar de habilidade, só pelo botão: um clique na rua não pode fazer isso sem querer.
    if (this.acao()?.[2] && !this.entra) { this.fala = this.p.vila.moradores[id] ? 'Para levar esta habilidade, use o botão azul.' : 'Para pagar a reforma, use o botão dourado.'; tocar('menu'); this.montar(); return; }
    this.usar();
  }

  /** Clicar na casa em foco só abre portas e conta histórias. */
  get entra() { const { id } = this.lote; return id === 'kuri' || (Boolean(this.p.vila.moradores[id]) && !MORADORES[id].ensina); }

  /** A mãozinha só aparece sobre uma casa. O Phaser a apaga quando um botão do painel some, por isso ela é conferida sempre. */
  mao(sim) {
    const { style } = this.input.manager.canvas;
    const cursor = sim ? 'pointer' : '';
    if (style.cursor !== cursor) style.cursor = cursor;
  }

  /** A placa diz de quem é a casa debaixo do mouse, e a acompanha enquanto a rua anda. */
  emplacar() {
    const g = this.placa.clear();
    const i = this.noChao ? this.casaEm(this.input.activePointer) : -1;
    if (this.noChao) this.mao(i >= 0);
    const t = this.nomeDaPlaca.setVisible(i >= 0);
    if (i < 0) return;
    const { id, x } = LOTES[i];
    const { nome, ate = nome } = id === 'kuri' ? KURI : MORADORES[id];
    t.setText(i !== this.foco ? `Ir até ${ate}` : this.entra && this.naPorta ? this.acao()[0] : nome);
    const l = Math.ceil(t.width) + 14;
    const cx = Math.round(Math.max(l / 2 + 6, Math.min(TELA.width - l / 2 - 6, x - this.camera)));
    ret(g, cx - Math.round(l / 2) - 1, 119, l + 2, 20, PEDRA.ouro);
    ret(g, cx - Math.round(l / 2), 120, l, 18, PEDRA.funda);
    t.setPosition(cx, 122);
  }

  proteger() { this.pronto = performance.now() + PROTECAO; }

  get lote() { return LOTES[this.foco]; }

  /** Onde a rua para, para a casa em foco ficar no meio da tela. */
  get alvo() { return Math.max(0, Math.min(LARGURA_DA_VILA - TELA.width, this.lote.x - TELA.width / 2)); }

  // ---------- A rua ----------

  /** A rua desenhada com as casas que estão acesas hoje. Só a última fica guardada. */
  ruaDeAgora() {
    const acesas = PRONTOS.filter((id) => this.p.vila.moradores[id]);
    const chave = `rua_${acesas.join('_') || 'vazia'}`;
    if (!this.textures.exists(chave)) gerarVila(this, chave, acesas);
    return chave;
  }

  /** Põe na rua quem fica parado, respirando. */
  chegar(folha, id, x, y) {
    const corpo = this.add.image(x, y, folha, `${id}_parada_0`).setOrigin(0.5, PES);
    this.rua.add(corpo);
    this.gente.push({ corpo, id, y, fase: this.gente.length * 2 });
    return corpo;
  }

  /** Quem mora na casa chega à porta. Aia e Eni somem da rua enquanto exploram a torre. Devolve os corpos. */
  receber(id) {
    if (id === 'aia' && estaoFora(this.p.vila)) return [];
    const x = loteDe(id).x + DONO;
    const chega = (quem, onde) => this.chegar(folhaDoMorador(this, quem), quem, onde, RUA + 11);
    return id === 'aia' ? [chega('eni', x + ENI), chega('aia', x)] : [chega(id, x)];
  }

  update(tempo, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const { voce } = this;
    const falta = this.lote.x + VOCE - voce.x;
    const correndo = Math.abs(falta) > 1;
    if (correndo) voce.x += Math.sign(falta) * Math.min(Math.abs(falta), voce.ritmo * dt);
    voce.corpo.setX(Math.round(voce.x)).setFlipX(correndo && falta < 0).setFrame(`${this.p.heroi}_${correndo ? `corre_${Math.floor(tempo / 70) % 8}` : `parada_${Math.floor(tempo / 170) % 6}`}`);
    this.camera += (this.alvo - this.camera) * Math.min(1, dt * 7);
    if (Math.abs(this.alvo - this.camera) < 0.5) this.camera = this.alvo;
    this.rua.setX(-Math.round(this.camera));
    const n = Math.floor(tempo / 170);
    // Enquanto a festa dura, todo mundo pula.
    for (const { corpo, id, y, fase } of this.gente) corpo.setFrame(`${id}_parada_${(n + fase) % 6}`).setY(this.fogos.muitos ? Math.round(y - Math.abs(Math.sin(tempo / 170 + fase)) * 6) : y);
    if (this.completa) this.fogos.avancar(dt);
    this.kuri.setFrame(n % 23 === 7 ? 'kuri_pisca_0' : `kuri_parada_${n % 6}`);
    if (this.letreiro) this.piscar(tempo);
    this.avisar(tempo);
    this.emplacar();
  }

  /** Um "!" sobre cada casa que já dá para reabrir ou onde há algo esperando você. Se ela está fora da tela, ele espera na borda. */
  avisar(tempo) {
    const g = this.sinais.clear();
    LOTES.forEach(({ id, x }, i) => {
      const sim = chama(this.p, id);
      const t = this.sinal[i].setVisible(sim);
      if (!sim) return;
      const cx = sinalDaCasa(x, this.camera, TELA.width);
      const cy = SINAL.y + Math.round(Math.sin(tempo / 220) * 2);
      ret(g, cx - 8, cy - 1, 16, 18, PEDRA.funda);
      ret(g, cx - 7, cy, 14, 16, PEDRA.ouro);
      ret(g, cx - 7, cy, 14, 2, PEDRA.brilho);
      t.setPosition(cx, cy + 1);
    });
  }

  /** Lâmpadas coloridas na beira do telhado da loja, em fila como letreiro de fliperama. Sem clarões, ficam todas acesas. */
  piscar(tempo) {
    const g = this.letreiro.clear();
    const { x } = loteDe('kuri');
    ret(g, x - 48, RUA - 60, 96, 1, PEDRA.funda);
    for (let i = 0; i < 12; i++) {
      const forte = !opcoes.claroes || (Math.floor(tempo / 320) + i) % 4;
      const cx = x - 46 + i * 8;
      ret(g, cx - 1, RUA - 60, 5, 6, PEDRA.funda);
      ret(g, cx, RUA - 59, 3, 4, LETREIRO[i % 4], forte ? 1 : 0.4);
      if (forte) { ret(g, cx + 1, RUA - 58, 1, 2, 0xffffff); ret(g, cx - 2, RUA - 61, 7, 8, LETREIRO[i % 4], 0.18); }
    }
  }

  /** O que a casa em foco conta de Rai enquanto ele descansa na loja: uma vez por visita. */
  novidade() {
    const { id } = this.lote;
    const conta = NOVAS_DE_RAI[id] && !this.ouvidas.includes(id) && descansa(this.p, 'rai') && (id === 'kuri' || this.p.vila.moradores[id]);
    if (!conta) return '';
    this.ouvidas.push(id);
    return NOVAS_DE_RAI[id];
  }

  // ---------- O que se pode fazer ----------

  focar(i) {
    if (i < 0 || i >= LOTES.length || i === this.foco || this.saindo) return;
    this.foco = i;
    this.fala = this.novidade();
    this.visto = null;
    this.voce.ritmo = Math.max(260, Math.abs(this.lote.x + VOCE - this.voce.x) / DEMORA);
    tocar('menu');
    this.montar();
  }

  /** O botão da casa em foco: [rótulo, tom, o que faz]. Sem ação, ele só explica. */
  acao() {
    const { p } = this;
    const { id } = this.lote;
    if (id === 'kuri') return ['Entrar na loja', 'azul', () => this.abrir('Loja')];
    const m = MORADORES[id];
    const casa = estadoDaCasa(p.vila, id);
    if (casa === 'depois' || casa === 'longe') return null;
    if (casa === 'mora' && id === 'aia' && voltaram(p.vila)) return ['Ver o que há', 'ouro', () => this.abrir(m.abre)];
    if (casa === 'mora' && id === 'aia' && estaoFora(p.vila)) return ['Mudar o destino', 'azul', () => this.abrir(m.abre)];
    if (casa === 'mora' && m.ensina) return p.especial === m.ensina ? ['Já vai com você', 'apagado', null] : ['Levar na subida', 'azul', () => this.aprender(m.ensina)];
    if (casa === 'mora' && m.mostra) return [this.visto === null ? 'Saber mais' : 'Ver a seguinte', 'azul', () => this.contar(m)];
    if (casa === 'mora') return [m.acao, 'azul', () => this.abrir(m.abre)];
    return ['Reabrir a casa', podeReabrir(p, id) ? 'ouro' : 'apagado', podeReabrir(p, id) ? () => this.acender(id) : null];
  }

  usar() {
    if (this.saindo || performance.now() < this.pronto) return;
    const acao = this.acao();
    if (!acao) return;
    if (acao[2]) { this.proteger(); acao[2](); return; }
    const { id } = this.lote;
    const m = MORADORES[id];
    if (m.ensina && this.p.vila.moradores[id]) { this.fala = 'Para trocar de habilidade, use a Preparação antes de subir.'; tocar('menu'); this.montar(); return; }
    const falta = m.custo - this.p.colecao.moedas;
    this.fala = estadoDaCasa(this.p.vila, id) === 'procura' ? 'Cada andar destes traz um por subida, com uma coluna de luz. O que você achar fica guardado, mesmo se cair.' : `${falta > 1 ? `Faltam ${milhar(falta)} moedas` : 'Falta 1 moeda'} para a reforma.`;
    tocar('menu');
    this.montar();
  }

  /** Mirela e Nara: a lição vira a sua habilidade já. */
  aprender(id) {
    this.p = mudarProgresso((p) => { p.especial = id; return true; }, this.guarda).progresso;
    this.fala = `${ESPECIAIS[id].nome} vai com você na próxima subida. Na luta, use a barra de espaço.`;
    tocar('equipar');
    this.montar();
  }

  /** Vesna e Haldo: cada toque conta o que a próxima das duas faz. */
  contar({ mostra: [tipo, ids] }) {
    this.visto = this.visto === null ? 0 : (this.visto + 1) % ids.length;
    const d = (tipo === 'pacto' ? PACTOS : RELIQUIAS)[ids[this.visto]];
    this.fala = d.preco ? `${d.texto}. Preço: ${d.preco[0].toLowerCase()}${d.preco.slice(1)}.` : `${d.texto} Combina com ${d.combina}.`;
    tocar('menu');
    this.montar();
  }

  /** A reforma: as moedas saem, a casa acende e a pessoa chega à porta. */
  acender(id) {
    const { progresso, feito } = mudarProgresso((p) => reabrir(p, id), this.guarda);
    this.p = progresso;
    if (!feito) { this.montar(); return; }
    const antes = this.fundo;
    this.fundo = this.add.image(0, 0, this.ruaDeAgora()).setOrigin(0).setAlpha(0);
    this.rua.addAt(this.fundo, 1);
    this.tweens.add({ targets: this.fundo, alpha: 1, duration: 900, delay: 250, onComplete: () => { const velha = antes.texture.key; antes.destroy(); this.textures.remove(velha); } });
    for (const corpo of this.receber(id)) {
      corpo.setAlpha(0).x -= DONO;
      this.tweens.add({ targets: corpo, alpha: 1, x: corpo.x + DONO, duration: 500, delay: 900 });
    }
    this.rua.moveTo(this.voce.corpo, this.rua.length - 1);
    for (let i = 0; i < 26; i++) {
      const f = this.add.rectangle(this.lote.x + (Math.random() - 0.5) * 96, RUA - Math.random() * 20, 2, 2, i % 3 ? PEDRA.ouro : PEDRA.brilho);
      this.rua.add(f);
      this.tweens.add({ targets: f, y: f.y - 50 - Math.random() * 60, alpha: 0, duration: 900 + Math.random() * 700, delay: 200 + Math.random() * 600, onComplete: () => f.destroy() });
    }
    this.fala = MORADORES[id].volta;
    tocar('casaAcende');
    this.comemorar(id);
    this.montar();
  }

  /** Com seis casas acesas, o Arquimago se deixa achar. Com todas, a vila faz a festa. */
  comemorar(id) {
    const quantos = quantosMoram(this.p.vila);
    if (quantos === BANDEIRAS && id !== 'arquimago') this.fala = 'Seis casas acesas, e a rua cheia de bandeirinhas! No observatório, uma luz piscou: o Arquimago já deixa rastro na torre.';
    this.completa = quantos === Object.keys(MORADORES).length;
    if (this.completa) {
      this.fala = 'A Vila da Torre está inteira outra vez. Hoje a festa é sua!';
      this.time.delayedCall(1300, () => { this.fogos.festejar(12); tocar('vitoria'); });
    }
    if (!this.guarda) anunciar(conferirConquistas());
  }

  abrir(cena) {
    this.saindo = true;
    tocar('confirmar');
    // Na volta, a rua se refaz: moedas, prato, trajes e a skin de quem vai subir podem ter mudado.
    this.events.once(Phaser.Scenes.Events.RESUME, () => this.scene.restart({ volta: this.volta, guarda: this.guarda, foco: this.lote.id, ouvidas: this.ouvidas }));
    this.scene.launch(cena, { volta: 'Vila', guarda: this.guarda }).pause();
  }

  voltar() {
    if (this.saindo || performance.now() < this.pronto) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }

  // ---------- O painel ----------

  montar() {
    for (const o of this.partes) o.destroy();
    const p = this.partes = [];
    const g = this.g.clear();
    const { id } = this.lote;
    const casa = id === 'kuri' ? 'loja' : estadoDaCasa(this.p.vila, id);
    const m = id === 'kuri' ? KURI : MORADORES[id];
    const emCasa = casa === 'mora' || casa === 'loja';
    const quantos = quantosMoram(this.p.vila);
    this.conta.setText(`${quantos} de ${Object.keys(MORADORES).length} moradores`);
    p.push(...moedas(this, 624, 13, this.p.colecao.moedas));

    vaga(g, 18, 268, 62, emCasa ? m.cor : PEDRA.junta, emCasa ? fundoDaCor(m.cor) : PEDRA.funda, 76);
    p.push(this.retrato(id, emCasa));
    p.push(texto(this, 90, 266, m.nome, { escala: 2, cor: PEDRA.texto }), texto(this, 90, 291, m.papel, { cor: emCasa ? m.cor : PEDRA.fraco }));
    p.push(texto(this, 90, 306, this.fala || m.traz, { largura: 274, cor: this.fala ? PEDRA.brilho : PEDRA.texto }));
    this[casa](m, p, g, id);

    const acao = this.acao();
    if (!acao) return;
    const b = botao(this, 474, 319, 148, { a: 24, tecla: 'Enter', nome: acao[0], tom: acao[1] });
    b.pintar(Boolean(acao[2]));
    p.push(...b.partes, this.area(b.x, b.y, b.l, b.a, () => this.usar()));
  }

  /** O rosto de quem mora ali, em dobro. Quem ainda não voltou é um vulto. */
  retrato(id, emCasa) {
    const [folha, quadro] = id === 'kuri' ? ['arte', 'kuri_parada_0'] : [folhaDoMorador(this, id), `${id}_parada_0`];
    const topo = Math.max(0, this.textures.getFrame(folha, quadro).y - 1);
    const r = this.add.image(19 - 22 * 2, 269 - topo * 2, folha, quadro).setScale(2).setOrigin(0).setCrop(22, topo, 30, 37);
    return emCasa ? r : r.setTintMode(Phaser.TintModes.FILL).setTint(0x2b2848);
  }

  loja(_m, p) {
    p.push(texto(this, ENTRE.min, 266, this.letreiro ? 'Aberta, e agora com fase bônus' : 'A loja está aberta', { cor: PEDRA.ouro }),
      texto(this, ENTRE.min, 281, temNaLoja(this.p.colecao, this.p.loja) ? 'Há novidade na vitrine para você.' : 'A vitrine muda depois de cada subida.', { largura: 232, cor: PEDRA.texto }));
  }

  /** O que a pessoa faz por você, com o que está valendo agora. */
  mora(m, p, g, id) {
    const { vila, heroi } = this.p;
    if (id === 'berta') {
      const d = PRATOS[vila.prato];
      vaga(g, ENTRE.min, 280, 28, d.cor, fundoDaCor(d.cor));
      p.push(texto(this, ENTRE.min, 264, 'Vai com você na próxima subida', { cor: PEDRA.ouro }), this.add.image(ENTRE.min + 14, 294, 'arte', d.icone), texto(this, ENTRE.min + 35, 277, d.nome, { cor: d.cor }));
      p.push(texto(this, ENTRE.min + 35, 289, d.texto, { largura: 206, cor: PEDRA.texto }));
      return;
    }
    if (m.ensina) {
      const d = ESPECIAIS[m.ensina];
      vaga(g, ENTRE.min, 280, 28, d.cor, fundoDaCor(d.cor));
      p.push(texto(this, ENTRE.min, 264, this.p.especial === m.ensina ? 'É a sua habilidade' : 'Pode ser a sua habilidade', { cor: PEDRA.ouro }), this.add.image(ENTRE.min + 14, 294, 'arte', d.icone));
      p.push(texto(this, ENTRE.min + 35, 277, `${d.nome}, a cada ${d.recarga} s`, { cor: d.cor }), texto(this, ENTRE.min + 35, 289, d.resumo, { largura: 206, cor: PEDRA.texto }));
      return;
    }
    if (m.mostra) {
      const [tipo, ids, onde] = m.mostra;
      p.push(texto(this, ENTRE.min, 264, onde, { cor: PEDRA.ouro }));
      ids.forEach((q, i) => {
        const d = (tipo === 'pacto' ? PACTOS : RELIQUIAS)[q];
        const x = ENTRE.min + i * 120;
        vaga(g, x, 281, 28, this.visto === i ? PEDRA.ouro : d.cor, fundoDaCor(d.cor));
        p.push(this.add.image(x + 14, 295, 'arte', d.icone), texto(this, x + 33, 283, d.nome, { largura: 86, cor: d.cor }));
      });
      return;
    }
    if (id === 'aia') { this.irmas(p, g); return; }
    if (id === 'orin') { this.provas(p, g); return; }
    if (id === 'arquimago') {
      const d = PODERES[vila.primeira];
      vaga(g, ENTRE.min, 280, 28, d?.cor ?? PEDRA.junta, d ? fundoDaCor(d.cor) : PEDRA.funda);
      p.push(texto(this, ENTRE.min, 264, d ? 'Responde primeiro' : 'A sorte escolhe a primeira magia', { cor: PEDRA.ouro }), this.add.image(ENTRE.min + 14, 294, 'arte', d?.icone ?? m.icone));
      p.push(texto(this, ENTRE.min + 35, 277, d?.elemento ?? 'Nenhuma pedida', { cor: d?.cor ?? PEDRA.texto }), texto(this, ENTRE.min + 35, 289, d ? 'Vale em toda subida, até você trocar.' : 'Peça uma, e ela vem em toda subida.', { largura: 206, cor: PEDRA.texto }));
      return;
    }
    const guardados = trajesDe(vila, heroi).filter(Boolean).length;
    const [titulo, estado] = {
      otto: ['A forja está acesa', 'Vela Invertida e Moeda de Duas Faces já podem sair dos baús.'],
      lina: ['O ateliê está aberto', guardados ? `${HEROIS[heroi].nome}: ${guardados} de ${TRAJES_POR_HEROI} trajes guardados.` : `Nenhum traje guardado para ${HEROIS[heroi].nome} ainda.`],
    }[id];
    p.push(texto(this, ENTRE.min, 266, titulo, { cor: PEDRA.ouro }), texto(this, ENTRE.min, 281, estado, { largura: 232, cor: PEDRA.texto }));
  }

  /** Onde as irmãs estão agora. */
  irmas(p, g) {
    const { vila } = this.p;
    const n = vila.expedicao?.andar;
    const [titulo, sobre] = voltaram(vila) ? ['Elas voltaram!', 'A mochila está cheia. Veja o que há nela.']
      : estaoFora(vila) ? ['Explorando a torre', 'Voltam quando a sua próxima subida acabar.'] : ['Prontas para sair', 'Escolha um andar que você já venceu.'];
    p.push(texto(this, ENTRE.min, 264, titulo, { cor: PEDRA.ouro }));
    if (!n || !(voltaram(vila) || estaoFora(vila))) { p.push(texto(this, ENTRE.min, 281, sobre, { largura: 232, cor: PEDRA.texto })); return; }
    vaga(g, ENTRE.min, 280, 28, MORADORES.aia.cor, fundoDaCor(MORADORES.aia.cor));
    p.push(texto(this, ENTRE.min + 14, 287, String(n), { origem: 0.5, cor: PEDRA.texto }), texto(this, ENTRE.min + 35, 277, ANDARES[n - 1].nome, { cor: MORADORES.aia.cor }), texto(this, ENTRE.min + 35, 289, sobre, { largura: 206, cor: PEDRA.texto }));
  }

  /** A Provação que vale em cada bloco já vencido. */
  provas(p, g) {
    p.push(texto(this, ENTRE.min, 264, 'Provações escolhidas', { cor: PEDRA.ouro }));
    const vencidos = Object.keys(BLOCOS).filter((id) => Object.hasOwn(this.p.blocos, id));
    if (!vencidos.length) { p.push(texto(this, ENTRE.min, 281, 'Vença as Ruínas uma vez para abrir a primeira.', { largura: 232, cor: PEDRA.texto })); return; }
    vencidos.forEach((id, i) => {
      const n = escolhida(this.p, id);
      const x = ENTRE.min + (i % 2) * 120;
      const y = 279 + Math.floor(i / 2) * 19;
      const l = vencidos.length > 2 ? 17 : 28;
      vaga(g, x, y, l, n ? COR_DA_PROVACAO : PEDRA.junta, n ? fundoDaCor(COR_DA_PROVACAO) : PEDRA.funda);
      p.push(texto(this, x + l / 2, y + l / 2 - 7, n ? String(n) : '-', { origem: 0.5, cor: PEDRA.texto }), texto(this, x + l + 6, y + (l > 20 ? 1 : 2), BLOCOS[id].nome, { cor: PEDRA.texto }));
      if (l > 20) p.push(texto(this, x + l + 6, y + 14, n ? `+${Math.round(n * MOEDAS_POR_PROVACAO * 100)}% moedas` : 'Nenhuma', { cor: n ? PEDRA.ouro : PEDRA.fraco }));
    });
  }

  /** O pedido: o que falta achar, onde e quanto custa a reforma. */
  procura(m, p, g, id) {
    const tem = achados(this.p.vila, id);
    const tudo = tem >= m.pede;
    p.push(texto(this, ENTRE.min, 266, tudo ? 'Você achou tudo' : m.pedido, { cor: PEDRA.ouro }), texto(this, ENTRE.min, 280, tudo ? 'Agora falta só a reforma da casa' : andaresDe(m), { cor: PEDRA.fraco }));
    for (let i = 0; i < m.pede; i++) {
      const x = ENTRE.min + i * 26;
      const achou = i < tem;
      vaga(g, x, 297, 24, achou ? PEDRA.ouro : PEDRA.junta, achou ? fundoDaCor(PEDRA.ouro) : PEDRA.funda);
      const icone = this.add.image(x + 12, 309, 'arte', m.icone);
      p.push(achou ? icone : icone.setTintMode(Phaser.TintModes.FILL).setTint(0x3f3a62));
    }
    p.push(texto(this, ENTRE.min, 326, `${tem} de ${m.pede}`, { cor: tudo ? PEDRA.sobe : PEDRA.fraco }), texto(this, 480, 299, 'Reforma', { cor: PEDRA.fraco }), ...moedas(this, ENTRE.fim, 299, m.custo));
  }

  pronta(...q) { this.procura(...q); }

  longe(m, p) {
    const faltam = m.espera - quantosMoram(this.p.vila);
    p.push(texto(this, ENTRE.min, 266, 'O observatório está escuro', { cor: PEDRA.fraco }), texto(this, ENTRE.min, 281, `Ele só deixa rastro na torre quando a vila tiver ${BANDEIRAS === m.espera ? 'seis' : m.espera} moradores. ${faltam > 1 ? `Faltam ${faltam}` : 'Falta 1'}.`, { largura: 232, cor: PEDRA.fraco }));
  }

  depois(_m, p) {
    p.push(texto(this, ENTRE.min, 266, 'A casa está fechada', { cor: PEDRA.fraco }), texto(this, ENTRE.min, 281, 'Ninguém responde ainda. Esta pessoa volta numa próxima parte da Vila.', { largura: 232, cor: PEDRA.fraco }));
  }

  area(x, y, l, a, fazer) { return this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer); }
}
