import { COR_DA_PROVACAO, MOEDAS_POR_PROVACAO, PROVACOES } from '../dados/provacoes.js';
import { ANDARES, BLOCOS, blocoCompleto } from '../dados/andares/index.js';
import { escolherProvacao, escolhida, liberadas } from '../sistemas/provacoes.js';
import { carregar, mudarProgresso } from '../sistemas/salvamento.js';
import { tocar } from '../sistemas/som.js';
import { texto } from './ui.js';
import { PEDRA, ret, vaga, fundoDaCor, botao, cadeado } from './pecas.js';
import { CasaDaVila, LISTA, SALA } from './casaDaVila.js';

const FALAS = [
  'Sem Provação, a torre bate no ritmo de sempre. Não há vergonha nisso.',
  'Um dente a mais na engrenagem. Mal se nota.',
  'De minuto em minuto, alguém grande vem ver quem é você.',
  'Eu seguro o ponteiro do evento por mais vinte segundos.',
  'A água das fontes pinga mais devagar. Beba com cuidado.',
  'Agora o relógio inteiro corre. Corra também.',
];
const LINHA = { y: 90, passo: 34, a: 31 };
/** "as Ruínas", "a Forja", "o Reino Morto". */
const ARTIGO = { ruinas: 'as', geleiras: 'as', forja: 'a', reino: 'o', ceus: 'a' };

/** A casa de Orin: a Provação que vale para as subidas que começam em cada bloco. */
export class Provacoes extends CasaDaVila {
  constructor() { super('Provacoes'); }

  create({ volta, guarda, bloco = null, foco = null }) {
    this.p = carregar(guarda);
    this.blocos = Object.keys(BLOCOS).filter((id) => ANDARES[BLOCOS[id].de - 1]);
    this.bloco = this.blocos.includes(bloco) ? bloco : this.blocos.find((id) => BLOCOS[id].de === this.p.comeco) ?? this.blocos[0];
    this.abrirCasa({ volta, guarda }, { nome: 'Oficina de Orin', titulo: 'As Provações', sala: { fundo: (g) => this.relogio(g) }, quem: [['orin', 105]] });
    texto(this, LISTA.x, LISTA.topo, 'Cada uma traz também as de cima, e rende 10% a mais de moedas.', { cor: PEDRA.fraco });
    texto(this, LISTA.x, 63, 'Começando em', { cor: PEDRA.texto });
    let x = LISTA.x + 72;
    const abas = this.blocos.map((id) => {
      const l = BLOCOS[id].nome.length * 6 + 22;
      const b = botao(this, x, 59, l, { a: 20, nome: BLOCOS[id].nome, tom: id === this.bloco ? 'azul' : 'pedra', aba: id, usar: () => this.trocarBloco(id) });
      x += l + 5;
      return b;
    });
    this.livres = liberadas(this.p, this.bloco);
    this.vale = escolhida(this.p, this.bloco);
    const linhas = [0, ...PROVACOES.map((_, i) => i + 1)].map((n) => this.linha(n));
    this.ligar([...abas, ...linhas], {
      inicial: foco ?? abas.length + this.vale,
      aoFocar: (q) => { if (q.nivel !== undefined) this.fala.setText(q.nivel > this.livres ? this.porque(q.nivel) : FALAS[q.nivel]); },
    });
  }

  /** O relógio grande atrás de Orin. O mostrador tem uma marca por Provação. */
  relogio(g) {
    ret(g, SALA.x, SALA.y, SALA.l, SALA.a, 0x2a2438);
    for (let y = SALA.y + 13; y < SALA.y + SALA.a; y += 13) ret(g, SALA.x, y, SALA.l, 1, 0x201b2c);
    ret(g, SALA.x, SALA.y + SALA.a - 24, SALA.l, 24, 0x4c3436);
    ret(g, SALA.x, SALA.y + SALA.a - 24, SALA.l, 2, 0x7a5648);
    for (const [cor, r] of [[0x7a5648, 56], [0xc98a2c, 54], [0xffd35c, 51], [0xece2c6, 47]]) g.fillStyle(cor).fillCircle(105, 97, r);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; ret(g, 104 + Math.sin(a) * 42, 96 - Math.cos(a) * 42, i % 3 ? 2 : 3, i % 3 ? 2 : 3, 0x704a38); }
    for (const [x, y, r] of [[34, 58, 13], [177, 60, 12], [29, 176, 9]]) {
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ret(g, x - 2 + Math.cos(a) * r, y - 2 + Math.sin(a) * r, 5, 5, 0xc98a2c); }
      g.fillStyle(0xc98a2c).fillCircle(x, y, r - 1); g.fillStyle(0x2a2438).fillCircle(x, y, r / 3);
    }
    this.ponteiros = this.add.graphics();
  }

  update(tempo) {
    super.update(tempo);
    const g = this.ponteiros.clear();
    const passos = Math.floor(tempo / 1000);
    g.lineStyle(3, 0x3c2630).lineBetween(105, 97, 105 + Math.sin(passos / 60) * 28, 97 - Math.cos(passos / 60) * 28);
    g.lineStyle(2, 0x3c2630).lineBetween(105, 97, 105 + Math.sin(passos * 0.1047) * 40, 97 - Math.cos(passos * 0.1047) * 40);
  }

  porque(n) {
    const nome = `${ARTIGO[this.bloco]} ${BLOCOS[this.bloco].nome}`;
    if (!blocoCompleto(this.bloco)) return 'Começando por aqui, ainda não há o que marcar no relógio. Quem vem de baixo traz a sua Provação junto.';
    return this.livres ? `Vença ${nome} na Provação ${n - 1}, e eu abro esta.` : `Vença ${nome} uma vez. Depois a gente aperta o relógio.`;
  }

  linha(n) {
    const g = this.add.graphics();
    const { x, l } = LISTA;
    const y = LINHA.y + n * LINHA.passo;
    const { a } = LINHA;
    const presa = n > this.livres;
    const venceu = n > 0 && n <= (this.p.vila.provacoes.venceu[this.bloco] ?? 0);
    const d = PROVACOES[n - 1];
    if (!presa) texto(this, x + 16, y + 9, n ? String(n) : '-', { origem: 0.5, cor: PEDRA.texto }).setDepth(1);
    const nome = texto(this, x + 38, y + 9, d?.regra ?? 'Sem Provação', { cor: presa ? PEDRA.fraco : PEDRA.texto }).setDepth(1);
    const selo = texto(this, x + l - 10, y + 9, '', { origem: 1 }).setDepth(1);
    const item = {
      x, y, l, a, dentro: 3, nivel: n, usar: () => this.ligarNivel(n),
      pintar: (foco) => {
        const ligada = n > 0 && n <= this.vale;
        const vale = n === this.vale;
        g.clear();
        vaga(g, x, y, l, vale ? COR_DA_PROVACAO : PEDRA.junta, ligada || vale ? fundoDaCor(COR_DA_PROVACAO) : foco ? PEDRA.aceso : PEDRA.funda, a);
        vaga(g, x + 4, y + 4, 23, ligada || vale ? COR_DA_PROVACAO : PEDRA.pedra, PEDRA.ardosia);
        if (presa) cadeado(g, x + 16, y + 10);
        nome.setTint(ligada ? COR_DA_PROVACAO : presa ? PEDRA.fraco : PEDRA.texto);
        selo.setText(vale ? (n ? `Vale agora: +${Math.round(n * MOEDAS_POR_PROVACAO * 100)}% moedas` : 'Vale agora') : venceu ? 'Vencida' : presa || !n ? '' : `+${Math.round(n * MOEDAS_POR_PROVACAO * 100)}% moedas`)
          .setTint(vale ? PEDRA.ouro : venceu ? PEDRA.sobe : PEDRA.fraco);
      },
    };
    item.pintar(false);
    return item;
  }

  ligarNivel(n) {
    if (this.cedo) return;
    if (n > this.livres) { tocar('menu'); this.fala.setText(this.porque(n)); return; }
    if (n === this.vale) { this.voltar(); return; } // escolher de novo a que já vale fecha a porta
    const { feito, progresso } = mudarProgresso((p) => escolherProvacao(p, this.bloco, n), this.guarda);
    if (!feito) return;
    this.p = progresso;
    this.vale = escolhida(progresso, this.bloco);
    tocar('equipar');
    this.repintar();
  }

  trocarBloco(id) {
    if (this.cedo || id === this.bloco) return;
    tocar('menu');
    this.scene.restart({ volta: this.volta, guarda: this.guarda, bloco: id, foco: this.blocos.indexOf(id) });
  }
}
