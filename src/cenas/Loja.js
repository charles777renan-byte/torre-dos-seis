import { MODELOS, EFEITOS, RARIDADES, EPICO } from '../dados/equipamentos.js';
import { LOJA, MELHORIAS, FALAS } from '../dados/loja.js';
import { HEROIS } from '../dados/herois.js';
import { descreverPeca, equipar, estaEquipada, podeVestir } from '../sistemas/equipamentos.js';
import { abrirLoja, compradaDe, comprarMelhoria, comprarPeca, custoDaMelhoria, guardarPeca, impedimento, lugares, mesmaPeca, nivelDaMelhoria, precoDe, precoDeRenovar, renovar } from '../sistemas/loja.js';
import { carregar, mudarColecao } from '../sistemas/salvamento.js';
import { quebrar } from '../sistemas/mudancas.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto, moedas, milhar, vizinho } from './ui.js';
import { PEDRA, TOM, ret, painelDePedra, bloco, vaga, pontos, botao, cantosDeFoco, fundoDaCor, rostos, casaDePeca } from './pecas.js';
import { TELA } from '../sistemas/tela.js';
import { descansa } from '../sistemas/mapa.js';

const BANCA = { x: 14, y: 36 };
const BALCAO_Y = BANCA.y + 136;
const KURI = { x: 106, y: 162, escala: 4 };
const X = 208; // painel da direita
const L = 422;
const CASA = { x: 220, y: 66, l: 131, a: 55, passoX: 135, passoY: 61, colunas: 3 };
const DETALHE = 190;
const PROTECAO = 300; // ms sem aceitar outro toque, contra clique duplo
const PRATELEIRAS = { pecas: 'Peças', melhorias: 'Melhorias', skins: 'Skins' }; // a de skins abre o guarda-roupa
export const ENFEITES = [[26, 47, 'icone_pocao'], [42, 47, 'icone_caderno'], [30, 83, 'icone_anel'], [46, 83, 'icone_moeda'], [150, 47, 'peca_raiz'], [168, 47, 'icone_concha'], [148, 83, 'icone_ima'], [166, 83, 'peca_viagem']];

/** A loja de Kuri: peças que mudam a cada subida e melhorias que ficam. Com "guarda", é a da sala de testes, que gasta de mentira. */
export class Loja extends Phaser.Scene {
  constructor() { super('Loja'); }

  create({ volta, guarda, prateleira = 'pecas', foco = 0 }) {
    this.scene.bringToTop();
    const { width, height } = TELA;
    const antes = carregar(guarda).loja;
    Object.assign(this, { volta, guarda, prateleira, foco, partes: [], confirmando: null, humor: null, saindo: false });
    this.proteger();
    this.ler(mudarColecao((c, loja, quem) => abrirLoja(c, loja, quem), guarda));
    this.salvo = carregar(guarda); // quem vai subir e a skin de cada um
    this.heroi = this.salvo.heroi;
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    this.banca();
    painelDePedra(this, this.add.graphics(), X, 12, L, 286, ' ');
    this.g = this.add.graphics();
    this.frente = this.add.graphics().setDepth(2);
    this.cantos = cantosDeFoco(this);
    this.dizer(guarda ? FALAS.ensaio : !antes.conhece ? FALAS.primeira : Phaser.Utils.Array.GetRandom(!antes.vista ? FALAS.novas : descansa(this.salvo, 'rai') ? FALAS.comRai : FALAS.oi), 'sorri');
    this.montar();
    const mover = (dx, dy) => () => this.focar(vizinho(this.casas, this.foco, dx, dy));
    const outra = () => this.trocarPrateleira(this.prateleira === 'pecas' ? 'melhorias' : 'pecas');
    const skins = () => this.trocarPrateleira('skins');
    const usar = () => this.fazer('comprar');
    aoTeclar(this, {
      ArrowLeft: mover(-1, 0), KeyA: mover(-1, 0), ArrowRight: mover(1, 0), KeyD: mover(1, 0), ArrowUp: mover(0, -1), KeyW: mover(0, -1), ArrowDown: mover(0, 1), KeyS: mover(0, 1),
      Tab: outra, KeyQ: outra, KeyV: skins, Enter: usar, NumpadEnter: usar, Space: usar,
      KeyG: () => this.fazer('guardar'), KeyR: () => this.fazer('renovar'), KeyC: () => this.fazer('arsenal'), Escape: () => this.voltar(),
    });
  }

  /** Quem acabou de chegar, ou de voltar do Arsenal, não aperta nada sem querer. */
  proteger() { this.pronto = performance.now() + PROTECAO; }

  ler({ colecao, loja }) {
    // Se o progresso foi apagado em outra aba, a vitrine se enche de novo.
    if (!loja.vitrine.length) ({ colecao, loja } = mudarColecao((c, l, quem) => abrirLoja(c, l, quem), this.guarda));
    Object.assign(this, { colecao, loja });
  }

  // ---------- A banca de Kuri ----------

  banca() {
    painelDePedra(this, this.add.graphics(), 10, 12, 190, 286, 'Loja de Kuri');
    this.add.image(BANCA.x, BANCA.y, 'banca').setOrigin(0);
    for (const [x, y, icone] of ENFEITES) this.add.image(BANCA.x + x - 6, BANCA.y + y, 'arte', icone);
    this.kuri = this.add.image(KURI.x, KURI.y, 'arte', 'kuri_parada_0').setScale(KURI.escala);
    this.add.image(BANCA.x, BALCAO_Y, 'balcao').setOrigin(0);
    for (const [x, y] of [[34, 5], [48, 5], [41, -7]]) this.add.image(BANCA.x + x, BALCAO_Y + y - 8, 'arte', 'icone_moeda');
    this.add.image(BANCA.x + 156, BALCAO_Y - 14, 'arte', 'icone_baralho').setScale(1);
    // O balão da fala, com a ponta para cima.
    const g = this.add.graphics();
    ret(g, 17, 211, 176, 82, PEDRA.funda);
    ret(g, 18, 212, 174, 80, 0xece2c6);
    ret(g, 18, 212, 174, 2, 0xffffff);
    ret(g, 18, 290, 174, 2, 0xbfae8e);
    for (let i = 0; i < 7; i++) ret(g, 100 - i, 205 + i, i * 2 + 1, 1, PEDRA.funda);
    for (let i = 0; i < 6; i++) ret(g, 100 - i, 207 + i, i * 2 + 1, 1, 0xffffff);
    this.fala = texto(this, 26, 218, '', { largura: 160, cor: 0x3c2630 });
  }

  /** Kuri fala e muda de cara por um instante. */
  dizer(frase, cara = null) {
    this.fala.setText(frase);
    this.fala.setY(Math.round(252 - this.fala.height / 2));
    if (cara) this.humor = { cara, ate: this.time.now + (cara === 'sorri' ? 1300 : 1100) };
  }

  update(tempo) {
    if (this.humor && tempo > this.humor.ate) this.humor = null;
    const n = Math.floor(tempo / 170);
    const quieta = n % 23 === 7 ? 'kuri_pisca_0' : n % 31 === 12 ? 'kuri_orelha_0' : `kuri_parada_${n % 6}`;
    this.kuri.setFrame(!this.humor ? quieta : this.humor.cara === 'sorri' ? `kuri_sorri_${Math.floor(tempo / 110) % 4}` : `kuri_pena_${Math.floor(tempo / 400) % 2}`);
  }

  // ---------- O que está à venda ----------

  /** Tudo o que se pode pôr em foco nesta prateleira: { peca } ou { id }. */
  get lista() { return this.prateleira === 'pecas' ? this.loja.vitrine.map((peca) => ({ peca })) : Object.keys(MELHORIAS).map((id) => ({ id })); }

  get item() { return this.lista[this.foco]; }

  trocarPrateleira(qual) {
    if (qual === this.prateleira || this.saindo) return;
    if (qual === 'skins') { this.abrir('Skins', { heroi: this.heroi }); return; }
    Object.assign(this, { prateleira: qual, foco: 0, confirmando: null });
    tocar('menu');
    if (qual === 'melhorias') this.dizer(FALAS.melhorias);
    else this.comentar();
    this.montar();
  }

  focar(i) {
    if (i < 0 || i >= this.lista.length || i === this.foco) return;
    this.foco = i;
    this.confirmando = null;
    tocar('menu');
    this.comentar();
    this.montar();
  }

  /** Kuri comenta o que está em foco. */
  comentar() {
    const { peca, id } = this.item;
    if (id) this.dizer(custoDaMelhoria(this.loja, id) === null ? FALAS.completa : MELHORIAS[id].fala);
    else this.dizer(peca.vendida ? (compradaDe(this.colecao, peca) ? FALAS.vendida : FALAS.saiu) : peca.guardada ? FALAS.guardada : FALAS.raridade[peca.raridade]);
  }

  /** Os botões de baixo: [id, tecla, rótulo, tom, pode, largura, por que não]. */
  acoes() {
    const { colecao: c, loja, item: { peca, id } } = this;
    const lista = [];
    if (id) {
      const custo = custoDaMelhoria(loja, id);
      lista.push(['comprar', 'Enter', custo === null ? 'Completa' : `Comprar: ${milhar(custo)}`, 'azul', custo !== null && c.moedas >= custo, 158, custo === null ? FALAS.completa : FALAS.faltam(custo - c.moedas)]);
    } else {
      const minha = compradaDe(c, peca);
      const levada = minha ? FALAS.vendida : FALAS.saiu;
      const nao = impedimento(c, peca);
      if (minha && !this.guarda) {
        const veste = estaEquipada(c, minha, this.heroi);
        const { dono } = MODELOS[peca.modelo];
        lista.push(['vestir', 'Enter', veste ? 'Vestida' : `Vestir em ${HEROIS[this.heroi].nome}`, 'azul', !veste && podeVestir(minha, this.heroi), 158, veste ? FALAS.vendida : FALAS.naoVeste(HEROIS[dono ?? this.heroi].nome)]);
      } else lista.push(['comprar', 'Enter', peca.vendida ? 'Vendida' : `Comprar: ${milhar(precoDe(peca))}`, 'azul', !nao, 158, nao === 'moedas' ? FALAS.faltam(precoDe(peca) - c.moedas) : nao === 'cheia' ? FALAS.cheia : levada]);
      const custo = precoDeRenovar(loja);
      lista.push(['guardar', 'G', peca.guardada ? 'Soltar' : 'Guardar', 'ouro', !peca.vendida, 98, levada]);
      lista.push(['renovar', 'R', `Renovar: ${milhar(custo)}`, 'pedra', c.moedas >= custo, 134, FALAS.faltam(custo - c.moedas)]);
    }
    if (!this.guarda) lista.push(['arsenal', 'C', 'Arsenal', 'pedra', true, 98]);
    return lista;
  }

  fazer(pedido) {
    // Enter compra ou, se a peça já é sua, veste.
    const acao = this.acoes().find(([a]) => a === pedido || (pedido === 'comprar' && a === 'vestir'));
    if (!acao || this.saindo || performance.now() < this.pronto) return;
    const [id, , , , pode, , motivo] = acao;
    if (id === 'arsenal') { this.arsenal(); return; }
    if (!pode) { this.confirmando = null; tocar('menu'); this.dizer(motivo, 'pena'); this.montar(); return; }
    // Gastar moedas pede a tecla duas vezes.
    if ((id === 'comprar' || id === 'renovar') && this.confirmando !== id) { this.confirmando = id; this.proteger(); tocar('menu'); this.montar(); return; }
    this.confirmando = null;
    const { foco: i, item } = this;
    const precos = (loja) => (id === 'renovar' ? precoDeRenovar(loja) : item.id && custoDaMelhoria(loja, item.id));
    const visto = precos(this.loja);
    let mudou = false;
    const { feito, ...agora } = mudarColecao((c, loja, quem) => {
      // Só vale para o que a tela mostrou: outra aba pode ter mudado a loja no meio tempo.
      mudou = precos(loja) !== visto || Boolean(item.peca) && !mesmaPeca(loja.vitrine[i], item.peca);
      if (mudou) return false;
      if (id === 'vestir') return equipar(c, loja.vitrine[i].vendida, quem.heroi);
      if (id === 'guardar') return guardarPeca(loja, i);
      if (id === 'renovar') return renovar(c, loja, quem);
      return item.id ? comprarMelhoria(c, loja, item.id, quem) : comprarPeca(c, loja, i);
    }, this.guarda, id === 'comprar' ? 'compras' : null);
    this.ler(agora);
    if (feito) this.festejar(id, item, feito);
    else if (mudou) { this.dizer(FALAS.mudou, 'pena'); this.foco = Math.min(this.foco, Math.max(0, this.lista.length - 1)); }
    if (id === 'renovar' && feito) this.foco = Math.max(0, this.loja.vitrine.findIndex((q) => !q.guardada));
    this.montar();
  }

  /** Som, fala e cara de cada ação que deu certo. */
  festejar(id, item, feito) {
    const fala = id === 'guardar' ? FALAS[feito] : id === 'renovar' ? FALAS.renovou : id === 'vestir' ? FALAS.vestiu : item.id === 'prateleira' ? FALAS.prateleira : item.id ? FALAS.melhorou : Phaser.Utils.Array.GetRandom(FALAS.comprou);
    this.dizer(fala, feito === 'soltou' ? null : 'sorri');
    tocar({ guardar: 'carta', renovar: 'bauAberto', vestir: 'equipar' }[id] ?? 'moeda');
    if (id !== 'comprar') return;
    tocar(item.id ? 'subirPeca' : 'equipar', { atraso: 0.18 });
    // As moedas voam da casa comprada para o balcão.
    const { x, y } = this.casas[this.foco];
    for (let k = 0; k < 7; k++) {
      const m = this.add.image(x + 96 + (k % 3) * 9, y + 40 - (k % 2) * 6, 'arte', 'icone_moeda').setDepth(50);
      this.tweens.add({ targets: m, x: BANCA.x + 44, duration: 420 + k * 45, delay: k * 30, ease: 'Quad.in', onComplete: () => m.destroy() });
      this.tweens.add({ targets: m, y: BALCAO_Y - 8, duration: 420 + k * 45, delay: k * 30, ease: 'Back.in' });
    }
  }

  // ---------- Desenho ----------

  montar() {
    for (const o of this.partes) o.destroy();
    const p = this.partes = [];
    const g = this.g.clear();
    this.frente.clear();
    const { colecao: c } = this;
    p.push(...moedas(this, X + L - 14, 19, c.moedas), texto(this, X + 14, 19, `${this.guarda ? 'De teste. ' : ''}${this.prateleira === 'pecas' ? 'Peças: outras chegam depois da próxima subida' : 'Melhorias: valem para todos os heróis'}`, { cor: PEDRA.texto }));
    Object.entries(PRATELEIRAS).forEach(([id, nome], i) => {
      const x = CASA.x + i * 104;
      const tecla = id === 'skins' ? ' (V)' : '';
      const ativa = id === this.prateleira;
      bloco(g, x, 42, 100, 18, ativa ? TOM.ouro : TOM.pedra, ativa);
      p.push(texto(this, x + 50, ativa ? 46 : 45, nome + tecla, { origem: 0.5, contorno: true, cor: PEDRA.texto }), this.area(x, 42, 100, 20, () => this.trocarPrateleira(id)));
    });
    this.casas = this.lista.map((o, i) => this.casa(o, i, p, g));
    // Os lugares que uma prateleira nova abre.
    if (this.prateleira === 'pecas') for (let i = this.casas.length; i < LOJA.lugaresMaximos; i++) { const [x, y] = this.lugar(i); vaga(g, x, y, CASA.l, 0x2a293e, 0x151423, CASA.a); if (i >= lugares(this.loja)) p.push(texto(this, x + CASA.l / 2, y + 20, 'Sem prateleira', { origem: 0.5, cor: PEDRA.pedra })); }
    ret(g, X + 12, DETALHE - 4, L - 24, 1, PEDRA.junta);
    const { peca, id } = this.item;
    if (id) this.mostrarMelhoria(id, p);
    else this.mostrarPeca(peca, p);
    this.cantos.em({ x: this.casas[this.foco].x + 2, y: this.casas[this.foco].y + 2, l: CASA.l - 4, a: CASA.a - 4 });

    let x = 12;
    for (const [acao, tecla, nome, tom, pode, l] of [...this.acoes(), ['voltar', 'Esc', 'Voltar', 'pedra', true, 98]]) {
      const quente = this.confirmando === acao;
      const b = botao(this, acao === 'voltar' ? 628 - l : x, 319, l, { tecla, nome: quente ? 'Confirmar' : nome, tom: quente ? 'ouro' : pode ? tom : 'apagado' });
      const area = this.area(b.x, b.y, b.l, b.a, () => (acao === 'voltar' ? this.voltar() : this.fazer(acao)));
      area.on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false));
      p.push(...b.partes, area);
      x += l + 6;
    }
    const dica = this.confirmando === 'comprar' ? `Comprar ${this.nomeEmFoco()} por ${milhar(this.precoEmFoco())} moedas? Aperte Enter de novo`
      : this.confirmando ? `Trocar a vitrine por ${milhar(precoDeRenovar(this.loja))} moedas? A peça guardada fica. Aperte R de novo`
        : this.prateleira === 'pecas' ? 'Setas: escolher     Tab: melhorias     Guardar: a peça espera você na vitrine' : 'Setas: escolher     Tab: peças';
    p.push(texto(this, TELA.width / 2, 302, dica, { origem: 0.5, contorno: true, cor: this.confirmando ? PEDRA.ouro : PEDRA.fraco }));
  }

  nomeEmFoco() { const { peca, id } = this.item; return id ? MELHORIAS[id].nome : MODELOS[peca.modelo].nome; }
  precoEmFoco() { const { peca, id } = this.item; return id ? custoDaMelhoria(this.loja, id) : precoDe(peca); }

  lugar(i) { return [CASA.x + (i % CASA.colunas) * CASA.passoX, CASA.y + Math.floor(i / CASA.colunas) * CASA.passoY]; }

  /** Uma casa da vitrine: ícone, nome em até duas linhas e, embaixo, o preço. */
  casa(o, i, p, g) {
    const [x, y] = this.lugar(i);
    const { l, a } = CASA;
    const foco = i === this.foco;
    const { peca, id } = o;
    const d = id ? MELHORIAS[id] : descreverPeca({ ...peca, nivel: 1 });
    const preco = id ? custoDaMelhoria(this.loja, id) : precoDe(peca);
    const saiu = id ? preco === null : Boolean(peca.vendida);
    vaga(g, x, y, l, foco ? d.cor : PEDRA.junta, foco ? PEDRA.aceso : PEDRA.faixa, a);
    const meio = peca ? 27 : 25;
    if (peca) p.push(casaDePeca(this, x + 4, y + 4, 46, peca.raridade, { calma: saiu }).setAlpha(saiu ? 0.35 : 1));
    else vaga(g, x + 5, y + 5, 40, d.cor, fundoDaCor(d.cor));
    p.push(this.add.image(x + meio, y + meio - (peca ? 1 : 0), 'arte', d.icone).setScale(2).setAlpha(saiu && !id ? 0.45 : 1));
    quebrar(d.nome, l - 57).slice(0, 2).forEach((t, k) => p.push(texto(this, x + 55, y + 3 + k * 11, t, { cor: saiu && !id ? PEDRA.fraco : id ? PEDRA.texto : d.cor })));
    if (id) pontos(g, x + 6, y + 48, nivelDaMelhoria(this.loja.melhorias, id), d.precos.length, PEDRA.ouro, Math.floor(40 / d.precos.length) - 2, 4);
    if (saiu) p.push(texto(this, x + l - 6, y + 38, id ? 'Completa' : compradaDe(this.colecao, peca) ? 'Sua' : 'Vendida', { origem: 1, cor: id || compradaDe(this.colecao, peca) ? PEDRA.sobe : PEDRA.fraco }));
    else {
      const [t, icone] = moedas(this, x + l - 6, y + 38, preco);
      if (this.colecao.moedas < preco) t.setTint(PEDRA.cai);
      p.push(t, icone);
      if (peca?.desconto) {
        const antes = texto(this, icone.x - 12, y + 38, milhar(LOJA.precos[peca.raridade]), { origem: 1, cor: PEDRA.fraco });
        ret(this.frente, antes.x - antes.width - 1, y + 45, antes.width + 2, 1, PEDRA.cai);
        p.push(antes);
      }
    }
    // O rosto de quem veste, no canto da casa, e a fita dourada da peça guardada.
    const dono = peca && MODELOS[peca.modelo].dono;
    if (dono) p.push(...rostos(this, this.frente, this.salvo, [dono], x + 2, y + 2));
    if (peca?.guardada) { ret(this.frente, x + 35, y + 3, 7, 13, PEDRA.ouro); ret(this.frente, x + 38, y + 13, 1, 3, PEDRA.funda); ret(this.frente, x + 37, y + 15, 3, 1, PEDRA.funda); }
    p.push(this.area(x, y, l, a, () => { if (i === this.foco) this.fazer('comprar'); else this.focar(i); }));
    return { x, y, l, a };
  }

  /** Escreve linhas de cima para baixo a partir do detalhe. */
  coluna(p) {
    let y = DETALHE;
    const largura = L - 24;
    return {
      titulo: (esquerda, cor, direita, corDireita) => { p.push(texto(this, X + 12, y, esquerda, { cor }), texto(this, X + L - 12, y, direita, { origem: 1, cor: corDireita })); y += 14; },
      frase: (t, cor) => { for (const parte of quebrar(t, largura)) { p.push(texto(this, X + 12, y, parte, { cor })); y += 11; } y += 1; this.fimDoDetalhe = y; },
    };
  }

  mostrarPeca(peca, p) {
    const d = descreverPeca({ ...peca, nivel: 1 });
    const minhas = this.colecao.pecas.filter((q) => q.modelo === peca.modelo).sort((a, b) => b.raridade - a.raridade || b.nivel - a.nivel);
    const c = this.coluna(p);
    c.titulo(d.nome, d.cor, `${d.espaco}, ${d.raridade}`, d.cor);
    c.frase(`${d.linhas.join('. ')}.`, PEDRA.sobe);
    if (d.preco) c.frase(`${d.preco}.`, PEDRA.cai);
    for (const o of d.dons) c.frase(`${o.nome}: ${o.texto}.`, PEDRA.texto);
    if (!d.dons.length) c.frase(`No Épico, ${EFEITOS[peca.modelo].nome}: ${EFEITOS[peca.modelo].texto}.`, PEDRA.fraco);
    const tem = minhas.length ? `Na sua coleção: ${RARIDADES[minhas[0].raridade].nome}, nível ${minhas[0].nivel}${minhas.length > 1 ? `, e mais ${minhas.length - 1}` : ''}` : 'Você ainda não tem esta peça';
    p.push(texto(this, X + 12, 281, tem, { cor: minhas.length ? PEDRA.fraco : PEDRA.ouro }));
    const estado = peca.vendida ? '' : peca.guardada ? 'Guardada para você' : peca.desconto ? 'Mais barata hoje' : '';
    if (estado) p.push(texto(this, X + L - 12, 281, estado, { origem: 1, cor: PEDRA.ouro }));
  }

  mostrarMelhoria(id, p) {
    p.push(texto(this, X + 12, 281, 'Você compra uma vez, e ela fica para sempre', { cor: PEDRA.fraco }));
    const m = MELHORIAS[id];
    const nivel = nivelDaMelhoria(this.loja.melhorias, id);
    const c = this.coluna(p);
    c.titulo(m.nome, m.cor, `Nível ${nivel} de ${m.precos.length}`, PEDRA.fraco);
    if (nivel) c.frase(`Agora: ${m.texto(nivel)}.`, PEDRA.texto);
    if (nivel < m.precos.length) c.frase(`${m.precos.length > 1 ? `Nível ${nivel + 1}` : 'Com ela'}: ${m.texto(nivel + 1)}.`, PEDRA.sobe);
  }

  area(x, y, l, a, fazer) { return this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer); }

  arsenal() { this.abrir('Arsenal'); }

  abrir(cena, dados = {}) {
    tocar('confirmar');
    // Na volta, a coleção pode ter mudado: vendas dão moedas e abrem espaço.
    this.saindo = true;
    this.events.once(Phaser.Scenes.Events.RESUME, () => { this.saindo = false; this.proteger(); this.salvo = carregar(this.guarda); this.ler(this.salvo); this.foco = Math.min(this.foco, Math.max(0, this.lista.length - 1)); this.confirmando = null; this.montar(); });
    this.scene.launch(cena, { volta: 'Loja', guarda: this.guarda, ...dados }).pause();
  }

  voltar() {
    if (this.saindo || performance.now() < this.pronto) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
