import { ESPACOS, MODELOS, RARIDADES, RARIDADE_MAXIMA, NIVEL_MAX_PECA, PECAS_DA_FORJA, EFEITOS, EPICO, LENDARIO, MITICO, UNICO } from '../dados/equipamentos.js';
import { descreverPeca, valoresDaPeca, numeroDoValor, nomeDoValor, forcaDoEfeito, doEspaco, pecaDe, quemUsa, trancar, custoDoNivel, subirNivel, valorDeVenda, podeSair, vender, paraForjar, forjar, extraDaForja, resumoDoValor } from '../sistemas/equipamentos.js';
import { sorteProtegida } from '../sistemas/loja.js';
import { mora } from '../sistemas/vila.js';
import { HEROIS } from '../dados/herois.js';
import { carregar, mudarColecao } from '../sistemas/salvamento.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto, moedas, estrelas } from './ui.js';
import { PEDRA, TOM, ret, painelDePedra, bloco, vaga, cadeado, pontos, botao, cantosDeFoco, fundoDaCor, rostos, casaDePeca } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const X0 = 22;
const Y0 = 70;
const CEL = 47;
const PASSO_X = 52;
const PASSO_Y = 55;
const COLUNAS = 6;
const LINHAS = 4;
const LISTA = Object.keys(ESPACOS);
const PLURAL = { cajado: 'Cajados', manto: 'Mantos', luvas: 'Luvas' };
const X = 356; // painel da peça em foco
const L = 274;

/** Onde as peças mudam: subir de nível, forjar, vender e trancar. Vestir é no Arsenal. */
export class Oficina extends Phaser.Scene {
  constructor() { super('Oficina'); }

  /** "n" é a peça que já chega em foco. */
  create({ volta, espaco = 'cajado', n = 0, guarda }) {
    this.scene.bringToTop(); // fica por cima do Arsenal
    const { width, height } = TELA;
    this.volta = volta;
    this.guarda = guarda; // na sala de testes, a gaveta dela
    this.saindo = false;
    this.pronto = performance.now() + 300; // o clique duplo da tela anterior não vale aqui
    this.confirmando = null;
    this.aviso = '';
    this.partes = [];
    this.colecao = mudarColecao(() => false, guarda).colecao;
    this.salvo = carregar(guarda);
    this.protegida = sorteProtegida(this.salvo.loja);
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    const fundo = this.add.graphics();
    painelDePedra(this, fundo, 10, 12, 336, 286, 'Melhorar peças');
    painelDePedra(this, fundo, X, 12, L, 286, ' ');
    this.g = this.add.graphics();
    this.frente = this.add.graphics().setDepth(2); // o que fica por cima dos desenhos das peças
    this.cantos = cantosDeFoco(this);
    const peca = pecaDe(this.colecao, n);
    this.trocarEspaco(peca ? MODELOS[peca.modelo].espaco : espaco, true);
    this.foco = Math.max(0, this.pecas.indexOf(peca));
    this.montar();
    // Para baixo, uma coluna sem peça na última linha leva à última peça.
    const mover = (d) => () => {
      const ultima = this.pecas.length - 1;
      const i = this.foco + d;
      this.focar(d === COLUNAS && i > ultima && Math.floor(this.foco / COLUNAS) < Math.floor(ultima / COLUNAS) ? ultima : i);
    };
    this.input.on('wheel', (_p, _o, _x, dy) => mover(dy > 0 ? COLUNAS : -COLUNAS)());
    const outro = (d) => () => this.trocarEspaco(LISTA[(LISTA.indexOf(this.espaco) + d) % LISTA.length]);
    aoTeclar(this, {
      ArrowLeft: mover(-1), KeyA: mover(-1), ArrowRight: mover(1), KeyD: mover(1), ArrowUp: mover(-COLUNAS), KeyW: mover(-COLUNAS), ArrowDown: mover(COLUNAS), KeyS: mover(COLUNAS),
      Tab: outro(1), KeyQ: outro(1),
      KeyU: () => this.fazer('subir'), KeyF: () => this.fazer('forjar'), KeyV: () => this.fazer('vender'), KeyT: () => this.fazer('trancar'),
      Escape: () => this.voltar(), KeyM: () => this.voltar(),
    });
  }

  trocarEspaco(espaco, calado = false) {
    this.espaco = espaco;
    this.aviso = '';
    this.confirmando = null;
    if (!calado) tocar('menu');
    this.pecas = doEspaco(this.colecao, espaco);
    this.topo = 0;
    this.foco = 0;
    this.montar();
  }

  get peca() { return this.pecas[this.foco]; }


  focar(i) {
    if (i < 0 || i >= this.pecas.length || i === this.foco) return;
    this.foco = i;
    this.confirmando = null;
    this.aviso = '';
    tocar('menu');
    this.montar();
  }

  /** O que dá para fazer com a peça em foco: [id, tecla, rótulo, cor, pode, explicação]. */
  acoes() {
    const { colecao: c, peca: q } = this;
    if (!q) return [];
    const custo = custoDoNivel(q);
    const usa = paraForjar(c, q);
    const sai = podeSair(c, q);
    const feita = q.raridade >= UNICO;
    const usam = quemUsa(c, q);
    const preso = MODELOS[q.modelo].fixa ? 'Só existe uma desta: ela não pode ser vendida.' : usam.length ? `${usam.map((h) => HEROIS[h].nome).join(' e ')} ${usam.length > 1 ? 'estão' : 'está'} com ela.` : 'Ela está trancada.';
    const { dono } = MODELOS[q.modelo];
    const faltam = PECAS_DA_FORJA - usa.length;
    // Há peça livre à vista, mas ela é a última do modelo: a forja a poupa, e a tela diz por quê.
    const poupada = faltam > 0 && c.pecas.some((x) => x !== q && x.raridade === q.raridade && MODELOS[x.modelo].dono && podeSair(c, x) && !usa.includes(x));
    return [
      ['subir', 'U', custo ? `Nível: ${custo}` : 'No máximo', 'ouro', custo && c.moedas >= custo, custo ? `Subir de nível custa ${custo} moedas, e você tem ${c.moedas}.` : 'Esta peça já está no nível máximo.'],
      ['forjar', 'F', 'Forjar', 'ouro', usa.length === PECAS_DA_FORJA, feita ? 'Peças feitas à mão não passam pela forja.' : q.raridade >= RARIDADE_MAXIMA ? 'Mítico é o mais alto que a forja alcança.' : poupada ? `${faltam > 1 ? 'Faltam' : 'Falta'} ${faltam}. A última cópia de uma peça de herói não é gasta.` : `A forja gasta ${PECAS_DA_FORJA} peças de raridade ${RARIDADES[q.raridade].nome}, livres e destrancadas. Faltam ${faltam}.`],
      ['vender', 'V', MODELOS[q.modelo].fixa ? 'Vender' : `Vender: ${valorDeVenda(q)}`, 'vermelho', sai, preso],
      ['trancar', 'T', q.trancada ? 'Soltar' : 'Trancar', 'pedra', true],
    ];
  }

  fazer(id) {
    if (this.saindo || performance.now() < this.pronto) return;
    const acao = this.acoes().find(([a]) => a === id);
    if (!acao) return;
    const { peca: q } = this;
    const { n } = q;
    if (!acao[4]) { this.aviso = acao[5]; this.confirmando = null; tocar('menu'); this.montar(); return; }
    // Forjar e vender gastam peças: pedem a tecla duas vezes.
    if ((id === 'forjar' || id === 'vender') && this.confirmando !== id) {
      this.confirmando = id;
      this.confirmouEm = performance.now();
      this.aviso = id === 'vender' ? `Vender ${descreverPeca(q).nome} por ${valorDeVenda(q)} moedas? Aperte V de novo`
        : `Vira ${RARIDADES[q.raridade + 1].nome}. Gasta ${paraForjar(this.colecao, q).map((x) => `${descreverPeca(x).nome} (nível ${x.nivel})`).join(' e ')}. Aperte F de novo`;
      tocar('menu');
      this.montar();
      return;
    }
    // Um clique duplo não confirma sozinho.
    if (this.confirmando && performance.now() - this.confirmouEm < 300) return;
    this.confirmando = null;
    const feitos = { subir: (c) => subirNivel(c, n), forjar: (c) => forjar(c, n), vender: (c) => vender(c, n), trancar: (c) => trancar(c, n) };
    const { colecao, feito } = mudarColecao(feitos[id], this.guarda, id === 'forjar' ? 'forjas' : null);
    this.colecao = colecao;
    this.pecas = doEspaco(colecao, this.espaco);
    const onde = this.pecas.findIndex((x) => x.n === n);
    this.foco = onde >= 0 ? onde : Math.max(0, Math.min(this.foco, this.pecas.length - 1));
    const agora = pecaDe(colecao, n);
    this.aviso = !feito ? '' : id === 'subir' ? `Agora no nível ${agora.nivel}.` : id === 'forjar' ? `A peça agora é ${RARIDADES[agora.raridade].nome}!` : id === 'vender' ? `Você ganhou ${feito} moedas.` : id === 'trancar' ? (agora.trancada ? 'Trancada: a forja e a venda não tocam nela.' : 'Destrancada.') : '';
    tocar({ subir: 'subirPeca', forjar: 'forjar', vender: 'moeda', trancar: 'menu' }[id]);
    const chegada = { [EPICO]: 'pecaEpica', [LENDARIO]: 'pecaLendaria', [MITICO]: 'pecaMitica' }[agora?.raridade];
    if (id === 'forjar') this.cameras.main.flash(180, 90, 160, 255);
    if (id === 'forjar' && chegada) tocar(chegada, { atraso: 0.6 });
    this.montar();
  }

  montar() {
    for (const o of this.partes) o.destroy();
    const p = this.partes = [];
    const g = this.g.clear();
    this.frente.clear();
    const { colecao: c, peca: q } = this;
    p.push(...moedas(this, 334, 19, c.moedas));
    LISTA.forEach((e, i) => {
      const x = X0 + i * 104;
      const ativo = e === this.espaco;
      bloco(g, x, 42, 100, 18, ativo ? TOM.ouro : TOM.pedra, ativo);
      p.push(texto(this, x + 50, ativo ? 46 : 45, `${PLURAL[e]} ${doEspaco(c, e).length}`, { origem: 0.5, contorno: true, cor: PEDRA.texto }), this.area(x, 42, 100, 20, () => { if (!ativo) this.trocarEspaco(e); }));
    });
    this.grade(p, g);
    if (q) this.mostrar(q, p, g);
    else this.cantos.em(null);

    [...this.acoes(), ['voltar', 'Esc', 'Voltar', 'pedra', true]].forEach(([id, tecla, nome, tom, pode], i) => {
      const quente = this.confirmando === id;
      const b = botao(this, 12 + i * 125, 319, 116, { tecla, nome: quente ? 'Confirmar' : nome, tom: quente ? 'vermelho' : pode ? tom : 'apagado' });
      const area = this.area(b.x, b.y, b.l, b.a, () => (id === 'voltar' ? this.voltar() : this.fazer(id)));
      area.on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false));
      p.push(...b.partes, area);
    });
    const sorte = c.azar >= this.protegida ? 'O próximo chefe traz um Épico' : `Épico certo em até ${this.protegida + 1 - c.azar} chefes`;
    p.push(texto(this, TELA.width / 2, 302, this.aviso || `Setas: escolher     Tab: outro tipo     ${sorte}`, { origem: 0.5, contorno: true, cor: this.confirmando ? PEDRA.cai : this.aviso ? PEDRA.ouro : PEDRA.fraco }));
  }

  /** Seis colunas e quatro linhas à vista. A lista só rola quando o foco sai da vista. */
  grade(p, g) {
    const { colecao: c, peca: q, frente } = this;
    const linha = Math.floor(this.foco / COLUNAS);
    const linhas = Math.max(LINHAS, Math.ceil(this.pecas.length / COLUNAS));
    this.topo = Math.min(linhas - LINHAS, Math.max(linha - LINHAS + 1, Math.min(this.topo, linha)));
    const usadas = new Set(this.confirmando === 'forjar' ? paraForjar(c, q) : []);
    for (let k = 0; k < COLUNAS * LINHAS; k++) {
      const i = this.topo * COLUNAS + k;
      const x = X0 + (k % COLUNAS) * PASSO_X;
      const y = Y0 + Math.floor(k / COLUNAS) * PASSO_Y;
      const o = this.pecas[i];
      if (!o) { vaga(g, x, y, CEL, 0x2a293e, 0x151423); continue; }
      const d = descreverPeca(o);
      const casa = casaDePeca(this, x, y, CEL, o.raridade);
      if (usadas.has(o)) casa.setTint(0xff7a7a); // a forja vai gastar esta
      p.push(casa, this.add.image(x + 23, y + 22, 'arte', d.icone).setScale(2), texto(this, x + 42, y + 28, String(o.nivel), { origem: 1, contorno: true, cor: PEDRA.ouro }).setDepth(3));
      p.push(...rostos(this, frente, this.salvo, quemUsa(c, o), x, y));
      if (o.trancada) cadeado(frente, x + 38, y + 11, true);
      if (i === this.foco) this.cantos.em({ x: x + 2, y: y + 2, l: CEL - 4, a: CEL - 4 });
      p.push(this.area(x, y, CEL, CEL, () => { this.focar(i); }));
    }
    if (linhas > LINHAS) {
      const alto = LINHAS * PASSO_Y - 8;
      ret(g, 334, Y0, 4, alto, PEDRA.funda);
      ret(g, 334, Y0 + (alto * this.topo) / linhas, 4, (alto * LINHAS) / linhas, PEDRA.bronze);
    }
    if (!q) p.push(texto(this, 178, 150, 'Nenhuma peça aqui. Os chefes da torre trazem novas.', { largura: 200, origem: 0.5, alinhar: 1, cor: PEDRA.texto }).setDepth(3));
  }

  /** Página da peça em foco: o que dá agora e no próximo nível, o preço, o efeito próprio e a forja. */
  mostrar(q, p, g) {
    const d = descreverPeca(q);
    const x = X + 12;
    const dir = X + L - 12;
    const sobe = q.nivel < NIVEL_MAX_PECA;
    const seguinte = sobe ? { ...q, nivel: q.nivel + 1 } : null;
    const { dono } = MODELOS[q.modelo];
    p.push(texto(this, X + 14, 19, `${RARIDADES[q.raridade].nome}${dono ? `, só de ${HEROIS[dono].nome}` : ''}`, { cor: PEDRA.texto }), ...estrelas(this, X + L - 16, 26, d.estrelas, d.cor, 8));
    p.push(casaDePeca(this, x, 42, 64, q.raridade), this.add.image(x + 32, 73, 'arte', d.icone).setScale(3));
    p.push(texto(this, x + 74, 42, d.nome, { cor: d.cor }), texto(this, x + 74, 56, `Nível ${q.nivel}`, { escala: 2, cor: PEDRA.texto }));
    pontos(g, x + 74, 92, q.nivel, NIVEL_MAX_PECA, PEDRA.ouro, 15, 6);

    const todos = (peca) => { const v = valoresDaPeca(peca); return [...v.ganha, ...(v.extra ? [v.extra] : [])]; };
    const agora = todos(q);
    const depois = seguinte && todos(seguinte);
    p.push(texto(this, sobe ? 540 : dir, 111, 'Agora', { origem: 1, cor: PEDRA.fraco }));
    if (sobe) p.push(texto(this, dir, 111, `Nível ${q.nivel + 1}`, { origem: 1, cor: PEDRA.sobe }));
    let y = 126;
    agora.forEach((v, i) => {
      ret(g, x - 4, y - 2, L - 16, 17, i % 2 ? PEDRA.ardosia : PEDRA.faixa);
      const novo = depois && numeroDoValor(depois[i]);
      p.push(texto(this, x, y, nomeDoValor(v, q.modelo), { cor: PEDRA.texto }), texto(this, sobe ? 540 : dir, y, numeroDoValor(v), { origem: 1, cor: PEDRA.texto }));
      if (sobe) p.push(novo === numeroDoValor(v) ? texto(this, dir, y, 'igual', { origem: 1, cor: PEDRA.pedra }) : texto(this, dir, y, novo, { origem: 1, cor: PEDRA.sobe }));
      y += 17;
    });
    const escrever = (t, cor) => { const o = texto(this, x, y, t, { cor, largura: L - 24 }); p.push(o); y += o.height + 1; };
    if (d.preco) { y += 1; escrever(d.preco, PEDRA.cai); }
    ret(g, x, y + 2, L - 24, 1, PEDRA.junta);
    y += 6;
    if (d.dons.length) {
      const mais = EFEITOS[q.modelo].fixo || !sobe ? '' : `+${Math.round((forcaDoEfeito(seguinte) / forcaDoEfeito(q) - 1) * 1000) / 10}%`.replace('.', ',');
      if (mais) p.push(texto(this, dir, y, mais, { origem: 1, cor: PEDRA.sobe }));
      for (const o of d.dons) { escrever(o.nome, d.cor); y -= 1; escrever(`${o.texto}.`, PEDRA.texto); }
    } else {
      escrever(`No Épico: ${EFEITOS[q.modelo].nome}`, RARIDADES[EPICO].cor);
      y -= 1;
      escrever(`${EFEITOS[q.modelo].texto}.`, PEDRA.fraco);
    }
    if (q.raridade < RARIDADE_MAXIMA) this.forja(q, d, p, g);
  }

  /** Com Otto na Vila, o atributo extra que a peça vai ganhar já aparece. */
  lido(q) {
    if (!mora(this.salvo.vila, 'otto') || q.extra || !RARIDADES[q.raridade + 1].extra) return '';
    const extra = extraDaForja(q);
    return `: ${resumoDoValor(valoresDaPeca({ ...q, raridade: q.raridade + 1, extra }).extra, q.modelo)}`;
  }

  /** A forja desenhada: esta peça mais as que ela gasta, e a raridade que sai. */
  forja(q, d, p, g) {
    const y = 264;
    const usa = paraForjar(this.colecao, q);
    const novo = RARIDADES[q.raridade + 1];
    ret(g, X + 8, y, L - 16, 28, PEDRA.funda);
    [q, ...Array.from({ length: PECAS_DA_FORJA }, (_, i) => usa[i])].forEach((o, i) => {
      const cx = X + 14 + i * 36;
      const da = o && descreverPeca(o);
      vaga(g, cx, y + 3, 22, da?.cor ?? PEDRA.junta, da ? fundoDaCor(da.cor) : PEDRA.funda);
      p.push(da ? this.add.image(cx + 11, y + 14, 'arte', da.icone) : texto(this, cx + 12, y + 8, '?', { origem: 0.5, cor: PEDRA.pedra }));
      if (i) p.push(texto(this, cx - 6, y + 8, '+', { origem: 0.5, cor: PEDRA.fraco }));
    });
    const falta = PECAS_DA_FORJA - usa.length;
    p.push(texto(this, X + L - 14, y + 2, falta ? `${falta > 1 ? 'Faltam' : 'Falta'} ${falta} para forjar` : 'Pronta para forjar', { origem: 1, cor: falta ? PEDRA.fraco : PEDRA.sobe }), texto(this, X + L - 14, y + 14, `${novo.nome}${this.lido(q)}`, { origem: 1, cor: novo.cor }));
  }

  area(x, y, l, a, fazer) { return this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer); }

  voltar() {
    if (this.saindo || performance.now() < this.pronto) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
