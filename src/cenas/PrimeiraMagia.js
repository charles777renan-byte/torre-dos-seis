import { ELEMENTOS, PODERES } from '../dados/poderes.js';
import { HEROIS } from '../dados/herois.js';
import { pedirMagia } from '../sistemas/vila.js';
import { carregar, mudarProgresso } from '../sistemas/salvamento.js';
import { tocar } from '../sistemas/som.js';
import { texto } from './ui.js';
import { PEDRA, ret, vaga, fundoDaCor } from './pecas.js';
import { CasaDaVila, LISTA, SALA } from './casaDaVila.js';

const GRADE = { y: 56, passoX: 79, l: 78, a: 68, passoY: 71 };
const COR = 0x8fb8ff;

/** O observatório do Arquimago: qual das dez magias responde primeiro em toda subida, até trocar. */
export class PrimeiraMagia extends CasaDaVila {
  constructor() { super('PrimeiraMagia'); }

  create({ volta, guarda }) {
    const p = carregar(guarda);
    this.pedida = p.vila.primeira;
    this.heroi = p.heroi;
    this.abrirCasa({ volta, guarda }, { nome: 'Observatório', titulo: 'Qual magia responde primeiro?', sala: { fundo: (g) => this.ceu(g) }, quem: [['arquimago', 105, 3]] });
    texto(this, LISTA.x, LISTA.topo, 'Vale em toda subida, até você trocar.', { cor: PEDRA.fraco });
    this.nome = texto(this, LISTA.x + 4, 236, '', { cor: PEDRA.ouro });
    this.sobre = texto(this, LISTA.x + 4, 250, '', { largura: LISTA.l - 8, cor: PEDRA.texto });
    const itens = [...ELEMENTOS.map((id, i) => this.casa(id, LISTA.x + (i % 5) * GRADE.passoX, GRADE.y + Math.floor(i / 5) * GRADE.passoY)), this.sorte()];
    this.ligar(itens, { inicial: this.pedida ? ELEMENTOS.indexOf(this.pedida) : ELEMENTOS.length, aoFocar: (q) => { if (q.magia !== undefined) this.explicar(q.magia); } });
    this.fala.setText('O céu daqui não mudou. As magias ainda respondem a quem chama direito.');
  }

  /** A cúpula aberta e as estrelas: seis delas, maiores, são as do pergaminho. */
  ceu(g) {
    ret(g, SALA.x, SALA.y, SALA.l, SALA.a, 0x1b2550);
    ret(g, SALA.x, SALA.y + 70, SALA.l, 50, 0x232f63);
    ret(g, SALA.x, SALA.y + 104, SALA.l, 46, 0x2f3f7c);
    for (let i = 0; i < 46; i++) ret(g, SALA.x + 4 + (i * 67) % 170, SALA.y + 4 + (i * 41) % 118, 1, 1, i % 3 ? 0x8fb8ff : 0xffffff);
    [[34, 62], [58, 50], [150, 56], [172, 78], [44, 96], [166, 112]].forEach(([x, y], i) => { const { cor } = Object.values(HEROIS)[i]; ret(g, x - 2, y, 5, 1, cor); ret(g, x, y - 2, 1, 5, cor); ret(g, x, y, 1, 1, 0xffffff); });
    ret(g, SALA.x, SALA.y + SALA.a - 24, SALA.l, 24, 0x3b394b);
    ret(g, SALA.x, SALA.y + SALA.a - 24, SALA.l, 2, 0x5d5a6b);
    for (const x of [SALA.x, SALA.x + SALA.l - 9]) { ret(g, x, SALA.y, 9, SALA.a - 24, 0x4c5169); ret(g, x + 2, SALA.y, 2, SALA.a - 24, 0x7c839b); }
  }

  casa(id, x, y) {
    const d = PODERES[id];
    const g = this.add.graphics();
    this.add.image(x + GRADE.l / 2, y + 25, 'arte', d.icone).setScale(2);
    const nome = texto(this, x + GRADE.l / 2, y + 50, d.elemento, { origem: 0.5 });
    return this.item({ x, y, l: GRADE.l, a: GRADE.a, magia: id }, g, d.cor, (foco, vai) => { vaga(g, x + 18, y + 4, 42, d.cor, fundoDaCor(d.cor)); nome.setTint(vai ? PEDRA.ouro : PEDRA.texto); });
  }

  sorte() {
    const g = this.add.graphics();
    const y = GRADE.y + GRADE.passoY * 2;
    const nome = texto(this, LISTA.x + LISTA.l / 2, y + 6, 'Deixar para a sorte, como sempre', { origem: 0.5 });
    return this.item({ x: LISTA.x, y, l: LISTA.l, a: 26, magia: null }, g, COR, (_foco, vai) => nome.setTint(vai ? PEDRA.ouro : PEDRA.texto));
  }

  item(q, g, cor, resto) {
    q.dentro = 3;
    q.usar = () => this.pedir(q.magia);
    q.pintar = (foco) => {
      const vai = q.magia === this.pedida;
      g.clear();
      vaga(g, q.x, q.y, q.l, vai ? PEDRA.ouro : PEDRA.junta, vai ? fundoDaCor(cor) : foco ? PEDRA.aceso : PEDRA.funda, q.a);
      resto(foco, vai);
    };
    q.pintar(false);
    return q;
  }

  explicar(id) {
    const vai = id === this.pedida;
    this.nome.setText(id ? `${PODERES[id].elemento}, ${PODERES[id].nome}${vai ? ': é a que responde agora' : ''}` : `A sorte escolhe${vai ? ': é o que vale agora' : ''}`);
    if (!id) { this.sobre.setText('A subida começa com três magias para escolher, ou com a que o herói já tem.'); return; }
    const { magia, nome } = HEROIS[this.heroi];
    this.sobre.setText(`${PODERES[id].resumo}${this.comoVem(id, magia, nome)}`);
  }

  /** O que muda para quem vai subir agora. */
  comoVem(id, magia, nome) {
    if (!magia) return `\n${nome} já entra na torre com ela.`;
    return magia === id ? `\n${nome} sempre começa com ela: aqui nada muda.` : `\n${nome} começa com ${PODERES[magia].elemento} e recebe esta na primeira escolha, com certeza.`;
  }

  pedir(id) {
    if (this.cedo) return;
    if (id === this.pedida) { this.voltar(); return; } // escolher de novo a mesma fecha a porta
    const { feito, progresso } = mudarProgresso((p) => pedirMagia(p.vila, id), this.guarda);
    if (!feito) return;
    this.pedida = progresso.vila.primeira;
    tocar('equipar');
    this.fala.setText(id ? 'Está dito. Ela vai ouvir você antes das outras.' : 'Também gosto de surpresas. O céu está cheio delas.');
    this.repintar();
    this.explicar(id);
  }
}
