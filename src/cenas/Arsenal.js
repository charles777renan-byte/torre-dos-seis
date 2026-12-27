import { CONJUNTOS, EFEITOS, ESPACOS } from '../dados/equipamentos.js';
import { bonusDe, compararPecas, conjuntoDe, descreverConjunto, descreverPeca, doEspaco, equipadas, equipar, equiparMelhores, estaEquipada, frasesDaTroca, melhoresPara, nomeDoValor, numeroDoValor, pecaDe, podeVestir, quemUsa, sairiaDeOutro, temNovidade, valoresDaPeca } from '../sistemas/equipamentos.js';
import { HEROIS, HEROI_PADRAO, JOGAVEIS } from '../dados/herois.js';
import { carregar, mudarColecao } from '../sistemas/salvamento.js';
import { ondeEsta } from '../sistemas/mapa.js';
import { quebrar } from '../sistemas/mudancas.js';
import { skinVestida } from '../sistemas/skins.js';
import { folhaDe } from '../arte/vestir.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { comecoDe } from './Preparo.js';
import { texto, moedas } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, cadeado, botao, cantosDeFoco, rostos, seletorDeHerois, casaDePeca } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const LISTA = Object.keys(ESPACOS);
const PLURAL = { cajado: 'Cajados', manto: 'Mantos', luvas: 'Luvas' };
const HEROI = { x: 10, y: 12, l: 262, a: 286 };
const LADO = { x: 280, y: 12, l: 350, a: 286 };
const VAGA = { x: 22, y: 78, l: 47, passo: 62 }; // os três espaços, ao lado do corpo
const PALCO = { x: 186, chao: 256, escala: 4 };
const GRADE = { x: 292, y: 41, l: 47, passoX: 54, passoY: 53, colunas: 6, linhas: 2 };
const FICHA = { x: 292, y: 145, l: 326, fim: 295 };
const LINHA = 13;
const PROTECAO = 300; // ms sem aceitar outro toque ao chegar, contra o clique duplo que vem da tela anterior

/** Vestir cada herói: ele no meio, os três espaços ao lado e, à direita, só as peças que cabem no espaço escolhido. */
export class Arsenal extends Phaser.Scene {
  constructor() { super('Arsenal'); }

  /** Olhar a roupa de outro herói aqui não muda quem vai subir. "n" é a peça que chega em foco, ao voltar da Oficina. */
  create({ volta, espaco = 'cajado', heroi = null, n = 0, noCorpo = false }) {
    this.scene.bringToTop(); // aberto da loja, ele fica por cima dela
    const { width, height } = TELA;
    mudarColecao(() => false); // grava a coleção inicial de quem ainda não tem uma
    this.salvo = carregar();
    this.livres = JOGAVEIS.filter((id) => id === HEROI_PADRAO || this.salvo.herois[id]);
    const quem = heroi ?? this.salvo.heroi;
    Object.assign(this, { volta, espaco, fila: null, pronto: performance.now() + PROTECAO, partes: [], aviso: '', saindo: false, noCorpo: false, topo: 0, foco: 0, heroi: this.livres.includes(quem) ? quem : HEROI_PADRAO });
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    const fundo = this.add.graphics();
    this.nome = painelDePedra(this, fundo, HEROI.x, HEROI.y, HEROI.l, HEROI.a, ' ');
    this.titulo = painelDePedra(this, fundo, LADO.x, LADO.y, LADO.l, LADO.a, ' ');
    for (const [cor, r] of [[PEDRA.funda, 58], [PEDRA.junta, 56], [PEDRA.pedra, 52]]) fundo.fillStyle(cor).fillEllipse(PALCO.x, PALCO.chao, r * 2, r / 4);
    this.g = this.add.graphics();
    this.corpo = this.add.image(PALCO.x, PALCO.chao - 13 * PALCO.escala, 'arte', `${this.heroi}_parada_0`).setScale(PALCO.escala);
    this.frente = this.add.graphics().setDepth(2); // o que fica por cima dos desenhos das peças
    this.cantos = cantosDeFoco(this);
    this.abrirEspaco(espaco, n, noCorpo);
    const usar = () => this.usar();
    const outro = () => this.trocarHeroi(this.livres[(this.livres.indexOf(this.heroi) + 1) % this.livres.length]);
    this.input.on('wheel', (_p, _o, _x, dy) => { if (this.noCorpo) this.focar(this.foco); else this.mover(0, dy > 0 ? 1 : -1); });
    aoTeclar(this, {
      ArrowLeft: () => this.mover(-1, 0), KeyA: () => this.mover(-1, 0), ArrowRight: () => this.mover(1, 0), KeyD: () => this.mover(1, 0),
      ArrowUp: () => this.mover(0, -1), KeyW: () => this.mover(0, -1), ArrowDown: () => this.mover(0, 1), KeyS: () => this.mover(0, 1),
      ...Object.fromEntries(LISTA.flatMap((e, i) => ['Digit', 'Numpad'].map((t) => [`${t}${i + 1}`, () => this.trocarEspaco(e)]))),
      Tab: outro, KeyQ: outro, Enter: usar, NumpadEnter: usar, Space: usar,
      KeyB: () => this.vestirMelhores(), KeyM: () => this.melhorar(), Escape: () => this.voltar(), KeyC: () => this.voltar(),
    });
  }

  get colecao() { return this.salvo.colecao; }
  get peca() { return this.pecas[this.foco]; }
  get vestida() { return pecaDe(this.colecao, this.colecao.equipado[this.heroi]?.[this.espaco]); }
  /** O conjunto do herói desta tela, com o que ele veste agora. */
  get conjunto() { return descreverConjunto(this.heroi, conjuntoDe(equipadas(this.colecao, this.heroi))); }

  // ---------- Andar pela tela ----------

  get cedo() { return this.saindo || performance.now() < this.pronto; }

  abrirEspaco(espaco, n = 0, noCorpo = this.noCorpo) {
    this.espaco = espaco;
    this.pecas = doEspaco(this.colecao, espaco).filter((q) => podeVestir(q, this.heroi));
    this.topo = 0;
    const chega = this.pecas.findIndex((q) => q.n === n);
    this.foco = chega >= 0 ? chega : Math.max(0, this.pecas.indexOf(this.vestida));
    this.noCorpo = noCorpo;
    this.montar();
  }

  trocarEspaco(espaco, noCorpo = false) {
    if (this.saindo || (espaco === this.espaco && noCorpo === this.noCorpo)) return;
    this.aviso = '';
    this.noCorpo = noCorpo;
    tocar('menu');
    if (espaco === this.espaco) this.montar(); else this.abrirEspaco(espaco);
  }

  trocarHeroi(id) {
    if (this.saindo || id === this.heroi) return;
    this.heroi = id;
    this.aviso = '';
    tocar('menu');
    this.abrirEspaco(this.espaco);
  }

  focar(i) {
    if (this.saindo || i < 0 || i >= this.pecas.length || (i === this.foco && !this.noCorpo)) return;
    Object.assign(this, { foco: i, noCorpo: false, aviso: '' });
    tocar('menu');
    this.montar();
  }

  /** Setas: dentro da lista e, passando da primeira coluna, para os três espaços do corpo. */
  mover(dx, dy) {
    const { colunas } = GRADE;
    if (this.noCorpo) {
      if (dx > 0) { if (this.pecas.length) this.focar(this.foco); }
      else if (dy) { const e = LISTA[LISTA.indexOf(this.espaco) + dy]; if (e) this.trocarEspaco(e, true); }
      return;
    }
    if (dx) {
      if (dx < 0 && this.foco % colunas === 0) this.trocarEspaco(this.espaco, true);
      else if (dx < 0 || this.foco % colunas < colunas - 1) this.focar(this.foco + dx);
      return;
    }
    // Para baixo, uma coluna sem peça na última linha leva à última peça.
    const ultima = this.pecas.length - 1;
    const i = this.foco + dy * colunas;
    this.focar(i > ultima && Math.floor(this.foco / colunas) < Math.floor(ultima / colunas) ? ultima : i);
  }

  // ---------- Vestir ----------

  usar() {
    if (this.cedo) return;
    if (this.noCorpo) { this.mover(1, 0); return; }
    if (!this.peca) return;
    const { n } = this.peca;
    this.mudar((c) => equipar(c, n, this.heroi), 'Esta peça não está mais na coleção.', () => (this.vestida ? '' : 'Tirada. Este espaço ficou vazio.'));
  }

  vestirMelhores() {
    if (this.cedo) return;
    const tinha = LISTA.filter((e) => this.colecao.equipado[this.heroi]?.[e]);
    this.mudar((c) => equiparMelhores(c, this.heroi), `${HEROIS[this.heroi].nome} já está com as melhores.`, (quantas) => {
      const vazio = tinha.find((e) => !this.colecao.equipado[this.heroi]?.[e]);
      return `${quantas > 1 ? `${quantas} peças trocadas` : '1 peça trocada'}.${vazio ? ` ${ESPACOS[vazio]}: ficou sem peça.` : ''}`;
    });
  }

  /** Muda a coleção e conta o que aconteceu. "dizer" recebe o que "fazer" devolveu. */
  mudar(fazer, falhou, dizer) {
    const antes = this.conjunto;
    const { colecao, feito } = mudarColecao(fazer);
    this.salvo = carregar();
    this.salvo.colecao = colecao; // vale o que mudou, mesmo se o navegador não conseguiu salvar
    this.pecas = doEspaco(colecao, this.espaco).filter((q) => podeVestir(q, this.heroi));
    if (feito && this.vestida) this.foco = this.pecas.indexOf(this.vestida);
    this.foco = Math.max(0, Math.min(this.foco, this.pecas.length - 1));
    if (!feito) { this.aviso = falhou; tocar('menu'); this.montar(); return; }
    this.noCorpo = false;
    // O que o conjunto passou a dar, ou deixou de dar, vem na frente do resto.
    const agora = this.conjunto;
    const { tres } = CONJUNTOS[this.heroi];
    this.aviso = agora.vale > antes.vale ? agora.chegou : agora.vale === antes.vale ? dizer(feito)
      : agora.conta === antes.conta ? `${tres} saiu: pede três peças Raras ou melhores.` : `${agora.conta}. O conjunto ficou mais fraco.`;
    tocar('equipar');
    const y = PALCO.chao - 13 * PALCO.escala;
    this.tweens.killTweensOf(this.corpo);
    this.corpo.setY(y - 8);
    this.tweens.add({ targets: this.corpo, y, duration: 160, ease: 'Quad.in' });
    this.montar();
  }

  melhorar() {
    if (this.cedo) return;
    this.saindo = true;
    tocar('confirmar');
    const { volta, espaco, heroi, noCorpo } = this;
    const { n } = (noCorpo ? this.vestida : this.peca) ?? {};
    this.events.once(Phaser.Scenes.Events.RESUME, () => this.scene.restart({ volta, espaco, heroi, n, noCorpo }));
    this.scene.launch('Oficina', { volta: 'Arsenal', espaco, n }).pause();
  }

  // ---------- Desenho ----------

  montar() {
    for (const o of this.partes) o.destroy();
    const p = this.partes = [];
    const g = this.g.clear();
    this.frente.clear();
    const { nome } = HEROIS[this.heroi];
    this.folha = folhaDe(this, this.heroi, skinVestida(this.salvo, this.heroi));
    this.nome.setText(nome);
    this.titulo.setText(`${PLURAL[this.espaco]} de ${nome}`);
    p.push(...moedas(this, LADO.x + LADO.l - 14, 19, this.colecao.moedas));
    p.push(...seletorDeHerois(this, g, { x: 20, y: 40, l: 246, salvo: this.salvo, livres: this.livres, atual: this.heroi, trocar: (id) => this.trocarHeroi(id), preso: (id) => { this.aviso = ondeEsta(this.salvo, id); tocar('menu'); this.montar(); } }));
    this.noLugar(p, g);
    this.grade(p, g);
    this.ficha(p, g);

    const { peca: q } = this;
    const jaMelhor = !Object.entries(melhoresPara(this.colecao, this.heroi)).some(([e, n]) => this.colecao.equipado[this.heroi]?.[e] !== n);
    const veste = q && estaEquipada(this.colecao, q, this.heroi);
    const botoes = [
      ['Enter', veste && !this.noCorpo ? 'Tirar' : 'Equipar', q && !this.noCorpo ? (veste ? 'pedra' : 'azul') : 'apagado', 112, () => this.usar()],
      ['B', 'Equipar melhores', jaMelhor ? 'apagado' : 'ouro', 150, () => this.vestirMelhores()],
      ['M', 'Melhorar peças', 'pedra', 140, () => this.melhorar(), temNovidade(this.colecao, this.heroi)],
      ['Esc', 'Voltar', 'pedra', 98, () => this.voltar()],
    ];
    let x = 12;
    for (const [tecla, rotulo, tom, l, usar, aviso] of botoes) {
      const b = botao(this, tecla === 'Esc' ? 628 - l : x, 319, l, { tecla, nome: rotulo, tom, aviso });
      const area = this.area(b.x, b.y, b.l, b.a, usar).on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false));
      p.push(...b.partes, area);
      x += l + 8;
    }
    const dica = this.aviso || `Setas: escolher     1, 2 e 3: espaço${this.livres.length > 1 ? '     Tab: outro herói' : ''}`;
    p.push(texto(this, 320, 302, dica, { origem: 0.5, contorno: true, cor: this.aviso ? PEDRA.ouro : PEDRA.fraco }));
  }

  /** Os três espaços do corpo, o conjunto e os números com que ele começa. */
  noLugar(p, g) {
    const { colecao: c, heroi } = this;
    LISTA.forEach((e, i) => {
      const { x, l } = VAGA;
      const y = VAGA.y + i * VAGA.passo;
      const q = pecaDe(c, c.equipado[heroi]?.[e]);
      const d = q && descreverPeca(q);
      const aberto = e === this.espaco;
      if (aberto) { ret(g, x - 3, y - 3, l + 6, l + 17, PEDRA.ouro); ret(g, x - 2, y - 2, l + 4, l + 15, PEDRA.aceso); }
      if (!d) vaga(g, x, y, l, PEDRA.junta, PEDRA.funda);
      if (d) this.desenhar(q, d, x, y, p);
      else p.push(texto(this, x + 24, y + 16, 'Vazio', { origem: 0.5, cor: PEDRA.pedra }));
      p.push(texto(this, x + 24, y + l + 1, ESPACOS[e], { origem: 0.5, cor: aberto ? PEDRA.ouro : PEDRA.fraco }), this.area(x - 3, y - 3, l + 6, l + 18, () => this.trocarEspaco(e)));
      if (aberto && this.noCorpo) this.cantos.em({ x: x + 2, y: y + 2, l: l - 4, a: l - 4 });
    });
    const { conta, vale } = this.conjunto;
    p.push(texto(this, HEROI.x + HEROI.l - 14, 19, conta, { origem: 1, cor: vale ? PEDRA.ouro : 0xe0a8b4 }));
    comecoDe(heroi, bonusDe(equipadas(c, heroi))).forEach(([nome, valor], i) => {
      const x = 86 + i * 82;
      const l = i ? 92 : 78;
      ret(g, x, 274, l, 17, PEDRA.funda);
      p.push(texto(this, x + 5, 275, nome, { cor: PEDRA.fraco }), texto(this, x + l - 5, 275, String(valor), { origem: 1, cor: PEDRA.texto }));
    });
  }

  /** O desenho de uma peça numa casa: a casa da raridade, o ícone e o nível. */
  desenhar(q, d, x, y, p) {
    p.push(casaDePeca(this, x, y, GRADE.l, q.raridade), this.add.image(x + 23, y + 22, 'arte', d.icone).setScale(2), texto(this, x + 42, y + 28, String(q.nivel), { origem: 1, contorno: true, cor: PEDRA.ouro }));
  }

  /** Seis colunas e duas linhas à vista. A lista só rola quando o foco sai da vista. */
  grade(p, g) {
    const { x: x0, y: y0, l, passoX, passoY, colunas, linhas: vistas } = GRADE;
    const linha = Math.floor(this.foco / colunas);
    const linhas = Math.max(vistas, Math.ceil(this.pecas.length / colunas));
    this.topo = Math.min(linhas - vistas, Math.max(linha - vistas + 1, Math.min(this.topo, linha)));
    if (!this.noCorpo) this.cantos.em(null);
    for (let k = 0; k < colunas * vistas; k++) {
      const i = this.topo * colunas + k;
      const x = x0 + (k % colunas) * passoX;
      const y = y0 + Math.floor(k / colunas) * passoY;
      const q = this.pecas[i];
      if (!q) { vaga(g, x, y, l, 0x2a293e, 0x151423); continue; }
      const d = descreverPeca(q);
      this.desenhar(q, d, x, y, p);
      p.push(...rostos(this, this.frente, this.salvo, quemUsa(this.colecao, q).sort((a, b) => (b === this.heroi) - (a === this.heroi)), x, y, this.heroi));
      if (q.trancada) cadeado(this.frente, x + 38, y + 11, true);
      if (i === this.foco && !this.noCorpo) this.cantos.em({ x: x + 2, y: y + 2, l: l - 4, a: l - 4 });
      p.push(this.area(x, y, l, l, () => { if (i === this.foco && !this.noCorpo) this.usar(); else this.focar(i); }));
    }
    if (linhas > vistas) {
      const alto = vistas * passoY - 5;
      ret(g, 620, y0, 4, alto, PEDRA.funda);
      ret(g, 620, y0 + (alto * this.topo) / linhas, 4, (alto * vistas) / linhas, PEDRA.bronze);
    }
  }

  /** Embaixo da lista: a peça em foco e o que muda se ela entrar no lugar da atual. */
  ficha(p, g) {
    const { x, l, fim } = FICHA;
    const dir = x + l;
    const { vestida: atual } = this;
    const q = this.noCorpo ? atual : this.peca;
    let { y } = FICHA;
    ret(g, x, y - 1, l, 1, PEDRA.junta);
    if (!q) {
      p.push(texto(this, x + l / 2, y + 40, this.pecas.length ? 'Nada neste espaço. Seta para a direita: escolher uma peça.' : 'Nenhuma peça aqui. Os chefes da torre trazem novas.', { largura: 260, origem: 0.5, alinhar: 1, cor: PEDRA.texto }));
      return;
    }
    const d = descreverPeca(q);
    p.push(texto(this, x, y + 3, d.nome, { cor: d.cor }), texto(this, dir, y + 3, d.selo, { origem: 1, cor: PEDRA.fraco }));
    y += 18;
    const cabe = (n = 1) => y + n * LINHA <= fim;
    const escrever = (t, cor) => { for (const parte of quebrar(t, l)) { if (!cabe()) return; p.push(texto(this, x, y, parte, { cor })); y += LINHA; } };
    const faixa = (i) => ret(g, x - 4, y - 1, l + 8, LINHA, i % 2 ? PEDRA.ardosia : PEDRA.faixa);

    if (q === atual) {
      const { ganha, paga, extra } = valoresDaPeca(q);
      [...ganha, ...(extra ? [extra] : []), ...paga].forEach((v, i) => {
        faixa(i);
        p.push(texto(this, x, y - 1, nomeDoValor(v, q.modelo), { cor: PEDRA.texto }), texto(this, dir, y - 1, numeroDoValor(v), { origem: 1, cor: paga.includes(v) ? PEDRA.cai : PEDRA.sobe }));
        y += LINHA;
      });
      y += 4;
      for (const o of d.dons) escrever(`${o.nome}: ${o.texto}.`, PEDRA.texto);
      if (!d.dons.length) escrever(`No Épico, ${EFEITOS[q.modelo].nome}: ${EFEITOS[q.modelo].texto}.`, PEDRA.fraco);
      return;
    }

    const mudanca = compararPecas(atual, q);
    const { linhas } = mudanca;
    const troca = this.contaDoConjunto(q);
    if (troca) linhas.push(troca);
    linhas.sort((a, b) => b.melhor - a.melhor).forEach((v, i) => {
      faixa(i);
      const cor = v.melhor ? PEDRA.sobe : PEDRA.cai;
      p.push(texto(this, x, y - 1, v.nome, { cor: PEDRA.texto }), texto(this, dir - 72, y - 1, v.antes, { origem: 1, cor: PEDRA.fraco }), texto(this, dir - 12, y - 1, v.depois, { origem: 1, cor }));
      for (let k = 0; k < 3; k++) ret(g, dir - 64 + k, y + 2 + k, 1, 5 - k * 2, PEDRA.pedra); // de um número para o outro
      for (let k = 0; k < 4; k++) ret(g, dir - 4 - k, y + (v.melhor ? 3 + k : 6 - k), k * 2 + 1, 1, cor);
      y += LINHA;
    });
    if (!linhas.length) escrever(atual ? 'Os mesmos números da que está vestida.' : 'Nada muda nos números.', PEDRA.fraco);
    y += 4;
    const sai = sairiaDeOutro(this.colecao, q, this.heroi);
    for (const f of frasesDaTroca(mudanca, q, sai, Math.floor((fim - y) / LINHA), (t) => quebrar(t, l).length)) escrever(f.texto, PEDRA[f.tom]);
  }

  /** Uma linha a mais quando a troca muda quantas peças do conjunto ele veste, ou tira e devolve o prêmio das três. */
  contaDoConjunto(q) {
    const agora = equipadas(this.colecao, this.heroi);
    const [a, b] = [agora, [...agora.filter((x) => x !== this.vestida), q]].map(conjuntoDe);
    const { nome, tres } = CONJUNTOS[this.heroi];
    if (a.quantas !== b.quantas) return { nome, antes: `${a.quantas} de 3`, depois: `${b.quantas} de 3`, melhor: b.quantas > a.quantas };
    return a.tres === b.tres ? null : { nome: tres, antes: a.tres ? 'Tem' : 'Não', depois: b.tres ? 'Tem' : 'Não', melhor: b.tres };
  }

  update(tempo) { this.corpo.setTexture(this.folha, `${this.heroi}_parada_${Math.floor(tempo / 170) % 6}`); }

  area(x, y, l, a, fazer) { return this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', fazer); }

  voltar() {
    if (this.cedo) return;
    this.saindo = true;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
