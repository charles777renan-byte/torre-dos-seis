import { COR } from '../arte/paleta.js';
import { MOSTRUARIO, carregar, cenaPorVer } from '../sistemas/salvamento.js';
import { lerSubida, encerrarPendente } from '../sistemas/subida.js';
import { temNovidade } from '../sistemas/equipamentos.js';
import { temNaLoja } from '../sistemas/loja.js';
import { temNaVila } from '../sistemas/vila.js';
import { conferirConquistas } from '../sistemas/salvamento.js';
import { maisPerto, prontas } from '../sistemas/conquistas.js';
import { MEDALHAS, medalhaDe } from '../dados/conquistas.js';
import { melhorSubida } from '../sistemas/mapa.js';
import { quebrar } from '../sistemas/mudancas.js';
import { ambientar } from '../sistemas/musica.js';
import { diaDe } from '../sistemas/dia.js';
import { BLOCOS } from '../dados/andares/index.js';
import { HEROIS } from '../dados/herois.js';
import { folhaDe } from '../arte/vestir.js';
import { skinVestida } from '../sistemas/skins.js';
import { TESTE } from '../sistemas/teste.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto, moedas, relogio, milhar } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, pano, botao, navegar } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const CENTRO = 326;

/** O início: o menu no meio, as conquistas mais perto à esquerda e seus recordes à direita, sobre a torre. */
export class Titulo extends Phaser.Scene {
  constructor() { super('Titulo'); }

  create() {
    ambientar({ cena: 'titulo', perigo: 0, evento: null, chefe: false, desperta: false, frenesi: 0, abafada: false });
    const { width } = TELA;
    this.certeza = false;
    const ponto = TESTE ? null : lerSubida()?.ponto ?? null;
    // Uma subida que parou no andar 1, ou na queda, não continua, mas o que ela rendeu é seu.
    const ganhos = TESTE || ponto ? null : encerrarPendente();
    const chegaram = conferirConquistas(); // o que você já tinha feito antes também conta
    const salvo = carregar();
    const esperam = prontas(salvo).length;
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.g = this.add.graphics();
    this.maisPerto(salvo);
    this.letreiro();
    this.recordes(salvo);
    this.heroi = salvo.heroi;
    this.slime = this.add.image(204, 311, 'arte', 'slime_0').setScale(2);
    this.corpo = this.add.image(108, 278, folhaDe(this, this.heroi, skinVestida(salvo, this.heroi)), `${this.heroi}_parada_0`).setScale(4);

    this.g.fillStyle(PEDRA.funda).fillRect(width - 82, 10, 72, 20);
    moedas(this, width - 16, 13, salvo.colecao.moedas);

    const abrir = (cena) => () => {
      tocar('confirmar');
      // Na volta, tudo é relido: moedas, conquistas e os avisos podem ter mudado.
      this.events.once(Phaser.Scenes.Events.RESUME, () => this.scene.restart());
      this.scene.launch(cena, { volta: 'Titulo' }).pause();
    };
    const subir = () => {
      tocar('confirmar');
      const cena = cenaPorVer();
      if (!salvo.dicas.historia) this.scene.start('Historia');
      else if (cena) this.scene.start(cena, { volta: 'Preparo' });
      else this.scene.start('Preparo');
    };
    const continuar = () => { tocar('confirmar'); this.scene.start('Jogo', { ponto }); };
    const outros = [['Torre', abrir('Mapa')], ['Arsenal', abrir('Arsenal'), temNovidade(salvo.colecao, salvo.heroi)], ['Vila', abrir('Vila'), temNaVila(salvo) || temNaLoja(salvo.colecao, salvo.loja)], ['Grimório', abrir('Grimorio')], ['Opções', abrir('Opcoes')]];
    const itens = ponto ? [
      botao(this, CENTRO - 76, 84, 152, { a: 32, escala: 2, nome: 'Continuar', tom: 'azul', sobre: this.ondeParou(ponto), usar: continuar }),
      botao(this, CENTRO - 76, 122, 152, { a: 24, escala: 2, nome: 'Nova subida', nova: true, aviso: Boolean(cenaPorVer()), sobre: 'Encerra a guardada. O que ela rendeu fica com você.', usar: () => this.confirmarNova(() => { encerrarPendente(); subir(); }) }),
      ...outros.map(([nome, usar, aviso], i) => botao(this, CENTRO - 56, 152 + i * 29, 112, { a: 23, escala: 2, nome, usar, aviso })),
    ] : [
      botao(this, CENTRO - 64, 96, 128, { a: 38, escala: 2, nome: 'Subir', tom: 'azul', aviso: Boolean(cenaPorVer()), usar: subir }),
      ...outros.map(([nome, usar, aviso], i) => botao(this, CENTRO - 56, 142 + i * 31, 112, { a: 25, escala: 2, nome, usar, aviso })),
    ];
    itens.push(botao(this, width - 82, 38, 72, { a: 20, nome: 'Testes', sobre: 'Uma sala para testar tudo. Nada dela é salvo.', usar: () => { tocar('confirmar'); this.scene.start('Jogo', { treino: {} }); } }));
    // Só depois do primeiro bloco: antes dele, a data não teria o que escolher. No mostruário, desde já.
    if (MOSTRUARIO || Object.keys(salvo.blocos).length) {
      const dia = diaDe(salvo);
      itens.push(botao(this, 470, 146, 158, { a: 23, escala: 2, nome: 'Andar do Dia', sobre: `Hoje: ${HEROIS[dia.heroi].nome}, ${BLOCOS[dia.bloco].nome} e duas regras.`, usar: abrir('AndarDoDia') }));
    }
    itens.push(botao(this, 12, 137, 158, { a: 23, escala: 2, nome: 'Conquistas', conta: esperam ? String(esperam) : '', usar: abrir('Conquistas') }));
    this.faixa = this.add.graphics();
    this.nota = texto(this, CENTRO, 300, '', { origem: 0.5, contorno: true, cor: PEDRA.ouro });
    this.notar(ganhos?.moedas ? `A última subida parou no meio e rendeu ${ganhos.moedas} ${ganhos.moedas === 1 ? 'moeda' : 'moedas'}.` : chegaram.length ? `${chegaram.length > 1 ? `${chegaram.length} conquistas novas esperam` : 'Uma conquista nova espera'} por você.` : '');
    this.nova = itens.find((q) => q.nova);
    const nav = navegar(this, itens, { aoFocar: (q) => this.explicar(q, ponto) });
    aoTeclar(this, nav.teclas);
    texto(this, width / 2, 342, 'WASD ou setas: mover    Q: esquiva    Espaço: habilidade    E: Despertar    Esc: pausa    M: som', { origem: 0.5, contorno: true, cor: PEDRA.fraco });
  }

  /** Onde a subida guardada recomeça. */
  ondeParou({ estado, escadaria }) { return `${HEROIS[estado.heroi].nome}, nível ${estado.nivel}, ${escadaria ? 'na escadaria' : 'no começo'} do andar ${estado.andar}`; }

  /** Embaixo do menu: a subida guardada ou o que o botão em foco faz com ela. Mudar de botão cancela a pergunta. */
  explicar(q, ponto) {
    if (!ponto && !q.sobre && !this.falou) return;
    this.falou = true;
    this.notar(q.sobre ?? '');
    if (this.certeza && !q.nova) this.perguntar(false);
  }

  /** Frase embaixo do menu, sobre uma faixa escura para não se perder nas luzes da vila. */
  notar(frase) {
    this.nota.setText(frase);
    this.faixa.clear();
    if (frase) this.faixa.fillStyle(PEDRA.funda, 0.85).fillRect(Math.round(CENTRO - this.nota.width / 2) - 6, 299, this.nota.width + 12, 17);
  }

  /** Trocar a subida guardada por outra pede um segundo toque. */
  confirmarNova(fazer) {
    if (this.certeza) { fazer(); return; }
    tocar('menu');
    this.perguntar(true);
  }

  perguntar(sim) {
    this.certeza = sim;
    Object.assign(this.nova, { nome: sim ? 'Tem certeza?' : 'Nova subida', tom: sim ? 'vermelho' : 'pedra' });
    this.nova.pintar(sim);
  }

  letreiro() {
    pano(this.g, 196, 56, 268, 22);
    for (const [dy, cor] of [[5, PEDRA.funda], [3, 0xc06a2c]]) texto(this, CENTRO, 18 + dy, 'Torre dos Seis', { escala: 4, origem: 0.5, contorno: true, cor });
    texto(this, CENTRO + 2, 20, 'Torre dos Seis', { escala: 4, origem: 0.5, cor: PEDRA.texto });
    texto(this, CENTRO, 65, 'Seis heróis. Vinte andares. Uma promessa.', { origem: 0.5, cor: PEDRA.brilho });
  }

  /** As duas conquistas que faltam menos, para dar vontade de mais uma subida. */
  maisPerto(salvo) {
    maisPerto(salvo, 2).forEach((c, i) => {
      const y = 12 + i * 61;
      const { cor } = MEDALHAS[medalhaDe(c)];
      vaga(this.g, 12, y, 158, PEDRA.pedra, PEDRA.ardosia, 58);
      vaga(this.g, 16, y + 4, 28, cor);
      this.add.image(30, y + 18, 'arte', c.icone);
      texto(this, 31, y + 35, `${Math.floor((100 * c.feito) / c.total)}%`, { origem: 0.5, cor: PEDRA.sobe });
      // O que fazer vale mais que o nome: um pedido comprido fica com a linha dele.
      const linhas = quebrar(c.texto, 116);
      if (linhas.length < 4) texto(this, 50, y + 3, c.nome, { cor });
      linhas.slice(0, 4).forEach((t, k) => texto(this, 50, y + (linhas.length < 4 ? 15 : 4) + k * 11, t, { cor: PEDRA.texto }));
      ret(this.g, 16, y + 51, 150, 3, PEDRA.junta);
      ret(this.g, 16, y + 51, (150 * c.feito) / c.total, 3, PEDRA.sobe);
    });
  }

  recordes(salvo) {
    const r = salvo.recordes;
    const subida = melhorSubida(salvo);
    const vencidos = Object.keys(salvo.andares).length; // já ficam salvos antes de a partida terminar
    // "Melhor subida" só entra depois do primeiro bloco vencido.
    const linhas = [['Andar mais alto', String(Math.max(r.andar, vencidos) || 1)], ...(subida ? [['Melhor subida', relogio(subida)]] : []), ...(r.tempo ? [['Maior tempo', relogio(r.tempo)], ['Maior nível', String(r.nivel)], ['Abates', milhar(r.abates)]] : [])];
    const topo = subida ? 178 : 196;
    painelDePedra(this, this.g, 470, topo, 158, 308 - topo, 'Seus recordes');
    if (!r.tempo && !vencidos) { texto(this, 484, 230, 'A torre ainda não conhece seu nome. Suba e deixe a primeira marca.', { largura: 132, cor: PEDRA.fraco }); return; }
    linhas.forEach(([nome, valor], i) => {
      const y = topo + 29 + i * 19;
      if (i % 2 === 0) this.g.fillStyle(PEDRA.faixa).fillRect(476, y - 2, 146, 18);
      texto(this, 484, y, nome, { cor: PEDRA.fraco });
      texto(this, 614, y, valor, { origem: 1, cor: COR.ouro });
    });
  }

  update(tempo) {
    this.corpo.setFrame(`${this.heroi}_parada_${Math.floor(tempo / 170) % 6}`);
    this.slime.setFrame(`slime_${Math.floor(tempo / 110) % 8}`);
  }
}
