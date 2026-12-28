import { ANDARES, BLOCOS } from '../dados/andares/index.js';
import { COR_DO_DIA, PREMIO_DO_DIA, REGRAS } from '../dados/dia.js';
import { HEROIS } from '../dados/herois.js';
import { ESPECIAIS } from '../dados/especiais.js';
import { diaDe, especialDoDia, hoje } from '../sistemas/dia.js';
import { carregar } from '../sistemas/salvamento.js';
import { encerrarPendente, lerSubida } from '../sistemas/subida.js';
import { skinVestida } from '../sistemas/skins.js';
import { folhaDe } from '../arte/vestir.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';
import { texto, relogio } from './ui.js';
import { PEDRA, botao, fundoDaCor, navegar, painelDePedra, ret, vaga } from './pecas.js';

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
/** '2026-12-28' → '28 de dezembro'. */
export const porExtenso = (data) => { const [, m, d] = data.split('-').map(Number); return `${d} de ${MESES[m - 1]}`; };
const D = { x: 252, l: 378 }; // o painel da direita
export const LARGURA_DA_REGRA = D.l - 62;

/** O Andar do Dia: quem sobe, por onde, as duas regras e como você foi hoje. */
export class AndarDoDia extends Phaser.Scene {
  constructor() { super('AndarDoDia'); }

  create({ volta = 'Titulo' } = {}) {
    this.scene.bringToTop();
    Object.assign(this, { volta, certeza: false, pronto: performance.now() + 250 });
    const salvo = carregar();
    const data = hoje();
    const dia = diaDe(salvo, data);
    this.heroi = dia.heroi;
    this.guardada = Boolean(lerSubida()?.ponto);
    const bloco = BLOCOS[dia.bloco];
    const { nome } = HEROIS[dia.heroi];
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, TELA.width, TELA.height, 0x0d0b1c, 0.6).setOrigin(0);
    const g = this.add.graphics();
    painelDePedra(this, g, 10, 12, 232, 290, `Hoje sobe ${nome}`);
    painelDePedra(this, g, D.x, 12, D.l, 290, `Andar do Dia: ${porExtenso(data)}`);
    ret(g, 16, 38, 220, 206, fundoDaCor(HEROIS[dia.heroi].cor));
    ret(g, 16, 232, 220, 12, PEDRA.funda);
    this.corpo = this.add.image(128, 178, folhaDe(this, dia.heroi, skinVestida(salvo, dia.heroi)), `${dia.heroi}_parada_0`).setScale(4);
    texto(this, 126, 250, `Habilidade: ${ESPECIAIS[especialDoDia(salvo, dia.heroi)].nome}`, { origem: 0.5, cor: PEDRA.fraco });
    texto(this, 126, 263, 'As peças são as do Arsenal.', { origem: 0.5, cor: PEDRA.fraco });

    const x = D.x + 14;
    texto(this, x, 40, bloco.nome, { escala: 2, cor: PEDRA.ouro });
    ANDARES.slice(bloco.de - 1, bloco.ate).forEach((a, i) => texto(this, x + (i % 2) * 176, 66 + Math.floor(i / 2) * 14, `${bloco.de + i}. ${a.nome}`, { cor: PEDRA.texto }));
    texto(this, x, 102, 'Regras de hoje', { cor: PEDRA.ouro });
    dia.regras.forEach((id, i) => {
      const y = 118 + i * 34;
      const cor = i ? PEDRA.sobe : PEDRA.cai;
      vaga(g, x - 2, y, D.l - 24, PEDRA.junta, PEDRA.funda, 30);
      vaga(g, x + 3, y + 4, 22, cor, fundoDaCor(cor));
      texto(this, x + 14, y + 8, i ? '+' : '!', { origem: 0.5, cor });
      texto(this, x + 34, y + 8, REGRAS[id].texto, { cor: PEDRA.texto });
    });
    const linha = (y, rotulo, valor, cor = PEDRA.texto) => { ret(g, x - 2, y, D.l - 24, 18, PEDRA.faixa); texto(this, x + 6, y + 2, rotulo, { cor: PEDRA.fraco }); texto(this, x + D.l - 34, y + 2, valor, { origem: 1, cor }); };
    linha(194, 'Tentativas hoje', String(dia.tentativas));
    linha(214, 'Melhor vitória de hoje', dia.melhor ? relogio(dia.melhor) : 'Nenhuma ainda', dia.melhor ? COR_DO_DIA : PEDRA.fraco);
    linha(234, 'Prêmio da primeira vitória', dia.pago ? 'Recebido' : `${PREMIO_DO_DIA} moedas`, dia.pago ? PEDRA.sobe : PEDRA.ouro);
    texto(this, x, 260, 'Os sorteios são os mesmos em toda tentativa. Amanhã a torre escolhe outro, e perder um dia não custa nada.', { largura: D.l - 28, cor: PEDRA.fraco });

    this.subir = botao(this, 432, 312, 196, { a: 32, escala: 2, nome: 'Subir', tom: 'azul', usar: () => this.comecar() });
    this.aviso = texto(this, 320, 344, '', { origem: 0.5, contorno: true, cor: PEDRA.ouro });
    const nav = navegar(this, [
      this.subir,
      botao(this, 12, 316, 94, { tecla: 'Esc', nome: 'Voltar', usar: () => this.voltar() }),
      botao(this, 114, 316, 94, { tecla: 'C', nome: 'Arsenal', usar: () => this.arsenal() }),
    ], { aoFocar: (q) => { if (this.certeza && q !== this.subir) this.perguntar(false); } });
    aoTeclar(this, { ...nav.teclas, KeyC: () => this.arsenal(), Escape: () => this.voltar() });
  }

  get cedo() { return performance.now() < this.pronto; }

  /** Com uma subida guardada, começar pede um segundo toque: ela é encerrada, e o que rendeu fica. */
  comecar() {
    if (this.cedo) return;
    if (this.guardada && !this.certeza) { tocar('menu'); this.perguntar(true); return; }
    this.pronto = Infinity;
    if (this.guardada) encerrarPendente();
    tocar('confirmar');
    this.scene.stop(this.volta);
    this.scene.start('Jogo', { dia: true });
  }

  perguntar(sim) {
    this.certeza = sim;
    Object.assign(this.subir, { nome: sim ? 'Tem certeza?' : 'Subir', tom: sim ? 'vermelho' : 'azul' });
    this.subir.pintar(sim);
    this.aviso.setText(sim ? 'Encerra a subida guardada. O que ela rendeu fica com você.' : '');
  }

  arsenal() {
    if (this.cedo) return;
    this.pronto = Infinity;
    tocar('confirmar');
    this.events.once(Phaser.Scenes.Events.RESUME, () => this.scene.restart({ volta: this.volta }));
    this.scene.launch('Arsenal', { volta: 'AndarDoDia', espaco: 'cajado', heroi: this.heroi }).pause();
  }

  voltar() {
    if (this.cedo) return;
    this.pronto = Infinity;
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }

  update(tempo) { this.corpo.setFrame(`${this.heroi}_parada_${Math.floor(tempo / 170) % 6}`); }
}
