import { EXPEDICAO, MORADORES, PRONTOS } from '../dados/vila.js';
import { ANDARES, BLOCOS } from '../dados/andares/index.js';
import { RARIDADES } from '../dados/equipamentos.js';
import { descreverPeca } from '../sistemas/equipamentos.js';
import { destinos, estaoFora, mandar, moedasDaExpedicao, receberExpedicao, voltarDaExpedicao, voltaram } from '../sistemas/expedicoes.js';
import { achados, mora, seMostra } from '../sistemas/vila.js';
import { carregar, mudarProgresso } from '../sistemas/salvamento.js';
import { tocar } from '../sistemas/som.js';
import { texto, moedas, milhar } from './ui.js';
import { PEDRA, ret, vaga, fundoDaCor, botao, casaDePeca } from './pecas.js';
import { CasaDaVila, LISTA, SALA } from './casaDaVila.js';

const COR = MORADORES.aia.cor;

/** A casa de Aia e Eni: para que andar já vencido elas vão, e o que trouxeram de lá. */
export class Expedicao extends CasaDaVila {
  constructor() { super('Expedicao'); }

  create({ volta, guarda, foco = null }) {
    let trouxe = null;
    // O que elas trazem entra no seu progresso assim que a porta se abre: sair da tela não perde nada.
    if (voltaram(carregar(guarda).vila)) mudarProgresso((p) => Boolean(trouxe = receberExpedicao(p)), guarda);
    this.p = carregar(guarda);
    this.abrirCasa({ volta, guarda }, {
      nome: 'Aia e Eni', titulo: trouxe ? `De volta do andar ${trouxe.andar}, ${ANDARES[trouxe.andar - 1].nome}` : 'Para onde elas vão?',
      sala: { fundo: (g) => this.parede(g) }, quem: [['aia', 72, 4], ['eni', 142, 4]],
    });
    if (trouxe) this.mostrar(trouxe); else this.escolher(foco);
  }

  /** Uma parede de tábuas com o mapa da torre pregado. */
  parede(g) {
    ret(g, SALA.x, SALA.y, SALA.l, SALA.a, 0x3a2c34);
    for (let x = SALA.x + 22; x < SALA.x + SALA.l; x += 22) ret(g, x, SALA.y, 1, SALA.a, 0x2c2029);
    ret(g, SALA.x, SALA.y + SALA.a - 24, SALA.l, 24, 0x6a3c2c);
    ret(g, SALA.x, SALA.y + SALA.a - 24, SALA.l, 2, 0x9a5c3c);
    ret(g, 58, 46, 94, 58, 0x80705f);
    ret(g, 59, 47, 92, 56, 0xece2c6);
    for (let i = 0; i < 5; i++) { const l = 34 - i * 5; ret(g, 105 - l / 2, 92 - i * 9, l, 7, 0xbfae8e); ret(g, 105 - l / 2, 92 - i * 9, l, 1, 0x80705f); }
    for (const [x, y] of [[70, 58], [76, 62], [82, 60], [130, 74], [136, 70], [141, 76]]) ret(g, x, y, 3, 2, 0xb4622f);
    for (const x of [62, 146]) ret(g, x, 49, 2, 2, 0x7c839b);
  }

  // ---------- Escolher o andar ----------

  escolher(foco) {
    const { p } = this;
    const andares = destinos(p);
    texto(this, LISTA.x, LISTA.topo, 'Elas voltam quando a sua próxima subida acabar, mesmo se você cair. Trazem moedas e, às vezes, uma peça ou algo que alguém da Vila perdeu.', { largura: LISTA.l, cor: PEDRA.fraco });
    const linhas = Math.max(4, Math.ceil(andares.length / 2));
    const topo = LISTA.topo + 32;
    const passo = Math.floor((LISTA.fim - topo) / linhas);
    const itens = andares.map((n, i) => this.casa(n, LISTA.x + (i % 2) * 199, topo + Math.floor(i / 2) * passo, 195, Math.min(50, passo - 4)));
    const onde = estaoFora(p.vila) ? p.vila.expedicao.andar : foco ?? p.vila.expedicao?.andar ?? andares.at(-1);
    this.ligar(itens, { inicial: Math.max(0, andares.indexOf(onde)), aoFocar: (q) => { if (q.andar) this.fala.setText(this.palpite(q.andar)); } });
    if (!andares.length) this.fala.setText('Vença um andar primeiro. A gente só vai aonde você já abriu caminho.');
  }

  /** O que Aia diz de cada andar: se há algo de alguém por lá. */
  palpite(andar) {
    const { vila } = this.p;
    if (estaoFora(vila) && vila.expedicao.andar === andar) return this.partiram ? 'Combinado! Boa subida para você também.' : 'É para lá que a gente vai. Quer mudar?';
    const falta = PRONTOS.filter((id) => !mora(vila, id) && seMostra(vila, id) && achados(vila, id) < MORADORES[id].pede && MORADORES[id].andares.includes(andar));
    if (falta.length) return `Lá pode estar algo ${falta.length > 1 ? 'de mais de uma pessoa daqui' : MORADORES[falta[0]].ate ? 'do Arquimago' : `de ${MORADORES[falta[0]].nome}`}. Vamos procurar!`;
    if (andar >= BLOCOS.forja.de) return 'Lá é quente: os casacos ficam em casa. E rende mais moedas ainda.';
    return andar >= 5 ? 'Eni já separou os casacos. Lá em cima rende mais moedas.' : 'Esse a gente faz de olhos fechados.';
  }

  casa(n, x, y, l, a) {
    const g = this.add.graphics();
    const duas = a >= 34; // com a torre inteira aberta, cada andar cabe numa linha só
    const folga = duas ? 6 : 1;
    const lado = a - folga * 2;
    texto(this, x + folga + lado / 2, y + a / 2 - (duas ? 13 : 7), String(n), { escala: duas ? 2 : 1, origem: 0.5, cor: PEDRA.texto });
    texto(this, x + lado + 14, y + (duas ? 8 : a / 2 - 7), ANDARES[n - 1].nome, { cor: PEDRA.texto });
    const conta = duas ? texto(this, x + lado + 14, y + 24, '') : null;
    if (!duas) texto(this, x + l - 8, y + a / 2 - 7, String(moedasDaExpedicao(n)), { origem: 1, cor: PEDRA.ouro });
    const item = {
      x, y, l, a, dentro: 3, andar: n, usar: () => this.mandar(n),
      pintar: (foco) => {
        const vai = estaoFora(this.p.vila) && this.p.vila.expedicao.andar === n;
        g.clear();
        vaga(g, x, y, l, vai ? COR : PEDRA.junta, vai ? fundoDaCor(COR) : foco ? PEDRA.aceso : PEDRA.funda, a);
        vaga(g, x + folga, y + folga, lado, vai ? COR : PEDRA.pedra, vai ? fundoDaCor(COR) : PEDRA.ardosia);
        conta?.setText(vai ? 'Elas vão para cá' : `${moedasDaExpedicao(n)} moedas`).setTint(vai ? PEDRA.sobe : PEDRA.ouro);
      },
    };
    item.pintar(false);
    return item;
  }

  mandar(n) {
    if (this.cedo) return;
    const { feito, progresso } = mudarProgresso((p) => mandar(p, n), this.guarda);
    if (!feito) { this.voltar(); return; } // escolher de novo o mesmo andar fecha a porta
    this.p = progresso;
    tocar('equipar');
    // Na sala de testes não há subida que acabe: elas voltam na hora.
    if (this.guarda) { mudarProgresso((p) => voltarDaExpedicao(p.vila, EXPEDICAO.minimo), this.guarda); this.scene.restart({ volta: this.volta, guarda: this.guarda }); return; }
    this.partiram = true;
    this.fala.setText(this.palpite(n));
    this.repintar();
  }

  // ---------- O que elas trouxeram ----------

  mostrar({ andar, moedas: quantas, peca, objeto, quantos }) {
    const g = this.add.graphics();
    let y = LISTA.topo + 4;
    const linha = (cor, icone, nome, sobre, corDoNome = PEDRA.texto) => {
      vaga(g, LISTA.x, y, LISTA.l, PEDRA.junta, PEDRA.funda, 60);
      if (cor !== null) vaga(g, LISTA.x + 6, y + 6, 48, cor, fundoDaCor(cor));
      const i = this.add.image(LISTA.x + 30, y + 30, 'arte', icone).setScale(2);
      if (cor === null) i.setDepth(1);
      texto(this, LISTA.x + 66, y + 8, nome, { escala: 2, cor: corDoNome });
      texto(this, LISTA.x + 66, y + 36, sobre, { largura: LISTA.l - 76, cor: PEDRA.fraco });
      y += 66;
    };
    linha(PEDRA.ouro, 'icone_moeda', `${milhar(quantas)} moedas`, `Agora você tem ${milhar(this.p.colecao.moedas)}.`, PEDRA.ouro);
    if (peca) {
      const d = descreverPeca(peca);
      casaDePeca(this, LISTA.x + 6, y + 6, 48, peca.raridade);
      linha(null, d.icone, d.nome, `${RARIDADES[peca.raridade].nome}. Já está guardada no Arsenal.`, d.cor);
    }
    if (objeto) {
      const m = MORADORES[objeto];
      linha(m.cor, m.icone, m.objeto, quantos >= m.pede ? `Era o que faltava. ${m.nome} já ${m.varios ? 'podem' : 'pode'} voltar para a Vila.` : `${quantos} de ${m.pede}.`, m.cor);
    }
    if (!peca && !objeto) texto(this, LISTA.x + 4, y + 6, 'Desta vez foram só moedas. Nas próximas, elas podem achar uma peça ou algo que alguém daqui perdeu.', { largura: LISTA.l - 8, cor: PEDRA.fraco });
    this.fala.setText(objeto ? 'Olha o que a Eni achou! Alguém vai ficar feliz.' : peca ? 'Estava no fundo de um baú que você deixou passar!' : 'Ninguém viu a gente. Quer que a gente vá de novo?');
    tocar(objeto ? 'pertence' : 'bauAberto');
    this.ligar([botao(this, LISTA.x, 262, LISTA.l, { a: 32, escala: 2, tom: 'azul', nome: 'Escolher o próximo andar', usar: () => { if (this.cedo) return; tocar('confirmar'); this.scene.restart({ volta: this.volta, guarda: this.guarda, foco: andar }); } })]);
  }
}
