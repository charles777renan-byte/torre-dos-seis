import { comForma } from '../sistemas/despertas.js';
import { PACTOS } from '../dados/pactos.js';
import { UNIAO } from '../dados/uniao.js';
import { FUSOES } from '../dados/fusoes.js';
import { TRACOS } from '../dados/tracos.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { HEROIS } from '../dados/herois.js';
import { FRENESI } from '../dados/frenesi.js';
import { ESPECIAIS } from '../dados/especiais.js';
import { GOLPE_DA_FONTE } from '../dados/golpes.js';
import { PODERES } from '../dados/poderes.js';
import { EFEITOS, MODELOS, RARIDADES } from '../dados/equipamentos.js';
import { danoDaPartida } from '../sistemas/relatorio.js';
import { CAMINHOS } from '../dados/caminhos.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { rupturasDe } from '../sistemas/rupturas.js';
import { dadosDoPoder } from '../sistemas/cartas.js';
import { carregar, cenaPorVer } from '../sistemas/salvamento.js';
import { temNaLoja } from '../sistemas/loja.js';
import { MORADORES, PERTENCE } from '../dados/vila.js';
import { calarAvisos, estaPronta, moedasDe } from '../sistemas/conquistas.js';
import { CONQUISTAS, MEDALHAS, medalhaDe } from '../dados/conquistas.js';
import { ambientar } from '../sistemas/musica.js';
import { missoesDe } from '../sistemas/missoes.js';
import { TESTE } from '../sistemas/teste.js';
import { tocar } from '../sistemas/som.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { andarDe } from '../sistemas/torre.js';
import { texto, relogio, milhar, abreviado } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, barra, pano, botao, navegar, fundoDaCor, casaDePeca } from './pecas.js';
import { festa } from './festa.js';
import { TELA } from '../sistemas/tela.js';

/** Toda fonte de dano que não é magia, fusão nem técnica. Uma fonte sem registro aqui quebra a tela. */
export const OUTRAS_FONTES = {
  badalada: ESPECIAIS.badalada,
  tempestade: { nome: 'Tempestade', cor: 0xbfe6ff, icone: PODERES.raio.icone },
  contratempo: ESPECIAIS.contratempo,
  ...Object.fromEntries(Object.entries(ESPECIAIS).filter(([, d]) => d.dono || d.morador)),
  ...GOLPE_DA_FONTE,
  uniao: UNIAO,
  ...Object.fromEntries(['cinza', 'sapato', 'sininho', 'semente', 'estrela'].map((id) => [id, RELIQUIAS[id]])),
  ...Object.fromEntries(Object.entries(EFEITOS).map(([id, d]) => [`peca_${id}`, { nome: d.nome, icone: MODELOS[id].icone, cor: MODELOS[id].cor ?? RARIDADES[MODELOS[id].fixa].cor }])),
  ...Object.fromEntries(['golpeUnico', 'clarao', 'exagero', 'sombraFiel'].map((id) => [id, TRACOS[id]])),
  // O gelo e o que mora nele. Da Sombra da Serpente em diante são golpes dos inimigos que acertaram a própria horda.
  disparada: { nome: 'Disparada', cor: 0x8fe4ff, icone: 'icone_disparada' },
  degelo: { nome: 'Degelo', cor: 0x7ad8e8, icone: 'icone_degelo' },
  lago: { nome: 'Sombra da Serpente', cor: 0x3f8fb8, icone: 'icone_lago' },
  feras: { nome: 'Golpes das feras', cor: 0xb8d4e8, icone: 'icone_feras' },
  gigantes: { nome: 'Golpes dos guardiões', cor: 0xb4bacb, icone: 'icone_gigantes' },
  sopro: { nome: 'Sopro de gelo', cor: 0xbfe6ff, icone: 'icone_sopro' },
  lava: { nome: 'Lava', cor: 0xf0601c, icone: 'icone_lava' },
  barril: { nome: 'Barris e vagonetes', cor: 0xffb060, icone: 'icone_barril' },
  erupcao: { nome: 'Pedras da Erupção', cor: 0xff9a4a, icone: 'icone_erupcao' },
  centelha: { nome: 'Cadeia de Centelhas', cor: 0xffe14a, icone: 'icone_centelha' },
  torreta: { nome: 'Torretas', cor: 0xffa050, icone: 'icone_torreta' },
};
const FONTES = 6;
const FIM_DO_DANO = 414; // à esquerda do lugar de "100%", para as duas colunas ficarem retas

/** De onde vieram as moedas, só o que rendeu algo. Cabem seis linhas: com mais que isso, o que se arriscou vira uma, e depois o que a torre pagou. */
export function linhasDosGanhos(g) {
  const { pactos = 0, provacao = 0, missoes = 0, dia = 0 } = g;
  const montar = (torre, guilda, risco) => [['Tempo', g.tempo], ...torre, ...guilda, ['Novidades', g.novidades], ['Bolso', g.bolso], ...risco].filter(([, v]) => v);
  const riscos = [['Riscos', pactos + provacao]];
  const torre = [['Guardiões', g.guardioes], ['Bloco', g.bloco]];
  const juntos = [['Guardiões', g.guardioes + g.bloco]];
  const guilda = [['Missões', missoes], ['Do dia', dia]];
  return [montar(torre, guilda, [['Pactos', pactos], ['Provação', provacao]]), montar(torre, guilda, riscos), montar(juntos, guilda, riscos)].find((l) => l.length <= 6) ?? montar(juntos, [['Prêmios', missoes + dia]], riscos);
}

/** O resumo da subida: o que você fez, de onde veio o dano e o que fica com você. */
export class Fim extends Phaser.Scene {
  constructor() { super('Fim'); }

  create({ jogo, vitoria = false }) {
    const { width, height } = TELA;
    const { estado } = jogo;
    // Partidas em modo de teste não valem recorde.
    const { antes, batidos, ganhos, total: carteira = 0, conquistas = [], irmas = 0 } = TESTE || jogo.teste ? { antes: null, batidos: [] } : jogo.encerrar();
    ambientar({ cena: 'fim', perigo: 0, evento: null, chefe: false, desperta: false, frenesi: 0, abafada: true });
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.6).setOrigin(0);
    if (vitoria || batidos.length) festa(this, vitoria ? width / 2 : 90, vitoria ? 150 : 300, [0xffd35c, 0xfff2c8], { forca: 0.2, cristais: 40 });
    this.g = this.add.graphics();
    const titulo = vitoria ? 'Subida vencida' : 'Você caiu';
    const t = texto(this, 34, 5, titulo, { escala: 4, contorno: true, cor: PEDRA.texto });
    pano(this.g, 14, 8, t.width + 34, 40);
    const c = estado.causaDaMorte;
    const lugar = `Andar ${estado.andar}, ${andarDe(estado.andar).nome}.`;
    texto(this, t.width + 74, batidos.length || irmas ? 16 : 23, vitoria ? `${HEROIS[estado.heroi].nome} desce com as magias inteiras.` : c ? `${lugar} Quem derrubou: ${[c.artigo, c.nome].filter(Boolean).join(' ')}.` : lugar, { contorno: true, cor: PEDRA.texto });
    if (irmas) texto(this, t.width + 74 + (batidos.length ? 92 : 0), 31, `Aia e Eni voltaram do andar ${irmas}: veja na Vila o que trouxeram.`, { contorno: true, cor: MORADORES.aia.cor });
    if (batidos.length) { texto(this, t.width + 74, 31, 'Novo recorde!', { contorno: true, cor: PEDRA.ouro }); this.time.delayedCall(500, () => tocar('recorde')); }

    this.subida(estado, antes, batidos);
    this.danos(estado, jogo.pecas);
    this.ganhos(estado, jogo.achadas, ganhos, carteira, irmas);

    this.jogo = jogo;
    this.corpo = this.add.image(76, vitoria ? 312 : 316, jogo.folha, jogo.quadro('parada_0')).setScale(2);
    this.vitoria = vitoria;
    this.pronto = performance.now() + 600; // um clique duplo na tela anterior não pode pular esta
    const ir = (cena, sai = true) => () => {
      if (performance.now() < this.pronto) return;
      tocar('confirmar');
      if (sai) this.scene.stop('Jogo');
      // Quem foi achado nesta subida se apresenta antes de aparecer na Preparação.
      const porVer = cena === 'Preparo' && cenaPorVer();
      if (porVer) this.scene.start(porVer, { volta: 'Preparo' });
      else this.scene.start(cena, jogo.deNovo(cena));
    };
    // Na sala de testes não há moedas para gastar: a loja fica de fora.
    const fila = [
      [156, { tom: 'azul', nome: 'Subir de novo', usar: ir('Jogo', false) }], [124, { nome: 'Preparação', usar: ir('Preparo') }],
      ...(jogo.treino ? [] : [[82, { nome: 'Loja', aviso: this.novaNaLoja(), usar: () => { if (performance.now() >= this.pronto) this.abrir('Loja'); } }]]), [90, { nome: 'Início', usar: ir('Titulo') }],
    ];
    // As conquistas desta subida, com o prêmio ainda por receber, ganham uma faixa acima dos botões. Ela já diz o que os avisos diriam.
    calarAvisos();
    this.scene.stop('Medalha');
    this.novas = jogo.treino ? [] : [...new Set([...estado.conquistas, ...conquistas])];
    this.faixa = this.porReceber().length ? this.conquistas() : null;
    let x = 148;
    const botoes = fila.map(([l, dados]) => { const b = botao(this, x, this.faixa ? 300 : 287, l, { a: this.faixa ? 34 : 38, escala: 2, ...dados }); x += l + 10; return b; });
    if (this.faixa) botoes.push(this.faixa);
    this.botaoDaLoja = botoes.find((b) => b.nome === 'Loja');
    const nav = navegar(this, botoes);
    aoTeclar(this, { ...nav.teclas, KeyR: ir('Jogo', false), KeyC: () => this.faixa?.usar() });
  }

  subida(estado, antes, batidos) {
    const missoes = missoesDe(estado);
    painelDePedra(this, this.g, 10, 62, 196, 206, estado.dia ? 'Andar do Dia' : 'Esta subida');
    if (antes) texto(this, 196, 69, 'recorde', { origem: 1, cor: PEDRA.brilho });
    [
      ['Andar', String(estado.andar), 'andar', antes?.andar && String(antes.andar)],
      ['Tempo', relogio(estado.tempo), 'tempo', antes && relogio(antes.tempo)],
      ['Nível', String(estado.nivel), 'nivel', antes && String(antes.nivel)],
      ['Abates', milhar(estado.abates), 'abates', antes && milhar(antes.abates)],
      ['Chefes', String(estado.chefes)],
      ['Frenesi', FRENESI.graus[estado.frenesi.melhor - 1]?.nome ?? 'Nenhum'],
      ...(missoes.length ? [['Missões', `${missoes.filter((m) => m.cumprida).length} de ${missoes.length}`]] : []),
    ].forEach(([nome, valor, chave, antigo], i, { length }) => {
      const passo = length > 6 ? 25 : 29;
      const y = 90 + i * passo;
      const novo = batidos.includes(chave);
      ret(this.g, 16, y, 184, passo - 2, i % 2 ? PEDRA.ardosia : PEDRA.faixa);
      const yt = y + Math.floor((passo - 15) / 2);
      texto(this, 24, yt, nome, { cor: PEDRA.fraco });
      texto(this, chave ? 138 : 194, yt, valor, { origem: 1, cor: PEDRA.texto });
      if (chave && (antigo || novo)) texto(this, 194, yt, novo ? 'Novo!' : antigo, { origem: 1, cor: novo ? PEDRA.sobe : PEDRA.fraco });
    });
  }

  /** Dano de cada fonte, com a barra proporcional à maior. */
  danos(estado, pecas) {
    painelDePedra(this, this.g, 216, 62, 236, 206, 'Dano por poder');
    const total = Object.values(estado.danoPorPoder).reduce((s, v) => s + v, 0) || 1;
    // Com alguma peça vestida, a última linha é delas, mesmo que o dano não esteja entre os maiores.
    const { lista, dePecas } = danoDaPartida(estado, pecas, FONTES);
    if (!lista.length) texto(this, 334, 150, 'Nenhum dano desta vez', { origem: 0.5, cor: PEDRA.fraco });
    lista.forEach(([id, v], i) => {
      const p = comForma(estado, id, dadosDoPoder(id) ?? OUTRAS_FONTES[id]);
      const y = 90 + i * 29;
      vaga(this.g, 223, y, 26, p.cor, fundoDaCor(p.cor));
      this.add.image(236, y + 13, 'arte', p.icone);
      texto(this, 256, y + 1, p.nome, { cor: p.cor });
      texto(this, 444, y + 1, `${Math.round((100 * v) / total)}%`, { origem: 1, cor: PEDRA.texto });
      texto(this, FIM_DO_DANO, y + 1, abreviado(v), { origem: 1, cor: PEDRA.texto });
      barra(this.g, 256, y + 17, 187, 6, v / lista[0][1], p.cor, 0xffffff);
    });
    if (!dePecas.length) return;
    const y = 90 + (FONTES - 1) * 29;
    ret(this.g, 222, y - 2, 224, 1, PEDRA.junta);
    dePecas.forEach(({ peca, dano }, i) => {
      const x = 223 + i * 75;
      const cor = RARIDADES[peca.raridade].cor;
      vaga(this.g, x, y, 26, dano ? cor : PEDRA.junta, dano ? fundoDaCor(cor) : PEDRA.funda);
      this.add.image(x + 13, y + 13, 'arte', MODELOS[peca.modelo].icone).setAlpha(dano ? 1 : 0.4);
      const parte = (100 * dano) / total;
      // "menos de 1%" não cabe ao lado do ícone: vai em duas linhas, como "sem dano".
      const frase = !dano ? ['sem', 'dano'] : parte < 1 ? ['menos', 'de 1%'] : [`${Math.round(parte)}%`];
      frase.forEach((t, k) => texto(this, x + 30, y + (frase.length > 1 ? 1 + k * 12 : 7), t, { cor: dano ? PEDRA.texto : PEDRA.fraco }));
    });
  }

  ganhos(estado, achadas, ganhos, carteira, irmas = 0) {
    const { treino } = this.scene.get('Jogo');
    painelDePedra(this, this.g, 462, 62, 168, 206, treino ? 'Modo de testes' : 'O que fica com você');
    if (treino) texto(this, 472, 92, 'Nada daqui conta: nem moedas, nem recordes, nem peças. Seu progresso está como você deixou.', { largura: 148, cor: PEDRA.texto });
    else {
      this.add.image(480, 98, 'arte', 'icone_moeda');
      const ganhou = texto(this, 492, 87, `+${milhar(ganhos?.total ?? 0)}`, { escala: 2, cor: PEDRA.ouro });
      this.carteira = texto(this, 620, 94, '', { origem: 1, cor: PEDRA.fraco });
      this.limite = 620 - ganhou.x - ganhou.width - 8;
      this.mostrarCarteira(carteira);
      this.partes(ganhos);
    }
    // O que alguém da Vila tinha perdido na torre: já é seu, mesmo com a queda.
    const daVila = treino ? [] : [...new Set(estado.vila.achados)].map((id) => MORADORES[id]).filter(Boolean);
    if (treino) achadas = [];
    else if (!achadas.length) texto(this, 472, daVila.length ? 145 : 151, daVila.length ? `Achado para a Vila: ${daVila.map((m) => m.objeto).join(' e ')}.` : 'Vença um chefe para levar uma peça.', { largura: 148, cor: daVila.length ? PERTENCE.cor : PEDRA.fraco });
    // As últimas peças da subida, já guardadas no Arsenal.
    achadas.slice(-3).forEach((q, i) => {
      const x = 472 + i * 50;
      casaDePeca(this, x + 2, 143, 42, q.raridade);
      this.add.image(x + 23, 162, 'arte', MODELOS[q.modelo].icone).setScale(2);
    });
    texto(this, 472, 189, 'Nesta subida', { cor: PEDRA.ouro });
    const icones = [...daVila.map(({ icone }) => ({ icone, cor: PERTENCE.cor })), ...estado.fusoesFeitas.map((id) => FUSOES[id]), ...Object.keys(estado.rupturas ?? {}).flatMap((m) => rupturasDe(estado, m)).map(({ id }) => RUPTURAS[id]).filter(Boolean), ...Object.keys(estado.tecnicas).map((id) => TECNICAS[id]), ...Object.keys(estado.emblemas).map((id) => EMBLEMAS[id]), ...Object.keys(estado.pactos).map((id) => PACTOS[id]), ...Object.keys(estado.tracos).map((id) => TRACOS[id]), ...Object.keys(estado.reliquias).map((id) => RELIQUIAS[id]), ...Object.entries(estado.caminhos).map(([magia, id]) => CAMINHOS[magia][id])];
    if (!icones.length) texto(this, 472, 204, 'Nenhuma fusão, técnica ou relíquia ainda.', { largura: 148, cor: PEDRA.fraco });
    const passo = icones.length > 12 ? 20 : 25;
    const porLinha = Math.floor(150 / passo);
    const casas = porLinha * 3;
    const visiveis = icones.length > casas ? casas - 1 : casas; // o que não coube vira um número na última casa
    if (icones.length > casas) texto(this, 472 + (porLinha - 0.5) * passo, 204 + 2 * passo + 2, `+${icones.length - visiveis}`, { origem: 0.5, cor: PEDRA.texto });
    icones.slice(0, visiveis).forEach((d, i) => {
      const x = 472 + (i % porLinha) * passo;
      const y = 204 + Math.floor(i / porLinha) * passo;
      vaga(this.g, x, y, passo - 1, d.cor, fundoDaCor(d.cor));
      this.add.image(x + (passo - 1) / 2, y + (passo - 1) / 2, 'arte', d.icone);
    });
  }

  /** De onde vieram as moedas: só o que rendeu algo aparece. */
  partes(ganhos) {
    if (!ganhos) return;
    const renderam = linhasDosGanhos(ganhos);
    const ditas = [[472, 532, renderam.filter((_, i) => i % 2 === 0)], [540, 620, renderam.filter((_, i) => i % 2)]];
    const y = ditas.some(([, , linhas]) => linhas.length > 2) ? 107 : 110; // com três linhas, a última encostaria na moldura das peças
    for (const [x0, x1, linhas] of ditas) linhas.forEach(([nome, v], i) => { texto(this, x0, y + i * 11, nome, { cor: PEDRA.fraco }); texto(this, x1, y + i * 11, milhar(v), { origem: 1, cor: PEDRA.texto }); });
  }

  mostrarCarteira(moedas) {
    this.carteira.setText(`Total ${milhar(moedas)}`);
    if (this.carteira.width > this.limite) this.carteira.setText(milhar(moedas));
  }

  /** Medalhas pequenas, quantas são e o que valem. Devolve o item para navegar(). */
  conquistas() {
    const [x, y, l, a] = [148, 273, 482, 20];
    const g = this.add.graphics();
    const t = texto(this, x + 8, y + 3, '', { cor: PEDRA.ouro });
    const d = texto(this, x + l - 8, y + 3, '', { origem: 1, cor: PEDRA.texto });
    let casas = [];
    let aceso = false;
    const item = {
      x, y, l, a, nome: 'Conquistas',
      pintar: (foco) => { aceso = foco; g.clear(); vaga(g, x, y, l, PEDRA.ouro, foco ? PEDRA.aceso : PEDRA.ardosia, a); for (const { cx, cor } of casas) vaga(g, cx, y + 1, 18, cor, fundoDaCor(cor)); },
      usar: () => { if (performance.now() >= this.pronto) this.abrir('Conquistas'); },
      /** Conta só o que ainda espera por você: na volta da lista, o que foi recebido já saiu daqui. */
      refazer: () => {
        for (const { icone } of casas) icone.destroy();
        const ids = this.porReceber();
        const vale = moedasDe(ids);
        const skins = ids.filter((id) => CONQUISTAS[id].premio.skin).length;
        t.setText(!ids.length ? 'Conquistas desta subida' : ids.length > 1 ? `${ids.length} conquistas` : CONQUISTAS[ids[0]].nome);
        d.setText(ids.length ? `C: receber ${[vale ? `${milhar(vale)} moedas` : '', skins ? (skins > 1 ? `${skins} skins` : 'uma skin') : ''].filter(Boolean).join(' e ')}` : 'Tudo recebido').setTint(ids.length ? PEDRA.texto : PEDRA.sobe);
        const cabem = Math.max(0, Math.floor((d.x - d.width - t.x - t.width - 20) / 22));
        casas = ids.slice(0, cabem).map((id, i) => { const cx = t.x + t.width + 10 + i * 22; return { cx, cor: MEDALHAS[medalhaDe(CONQUISTAS[id])].cor, icone: this.add.image(cx + 9, y + 10, 'arte', CONQUISTAS[id].icone).setDepth(1) }; });
        item.pintar(aceso);
      },
    };
    item.refazer();
    return item;
  }

  /** As conquistas desta subida com o prêmio ainda esperando. */
  porReceber() { const p = carregar(); return this.novas.filter((id) => estaPronta(p, id)); }

  novaNaLoja() { const { colecao, loja } = carregar(); return temNaLoja(colecao, loja); }

  abrir(cena) {
    tocar('confirmar');
    // Na volta, o total mudou e o que foi visto não avisa mais.
    this.events.once(Phaser.Scenes.Events.RESUME, () => {
      this.pronto = performance.now() + 400;
      this.mostrarCarteira(carregar().colecao.moedas);
      if (cena === 'Loja') for (const o of this.botaoDaLoja.partes.slice(2)) o.setVisible(false);
      this.faixa?.refazer();
    });
    this.scene.launch(cena, { volta: 'Fim' }).pause();
  }

  /** Vencendo, espera de pé. Caindo, descansa no chão antes da próxima subida. */
  update(tempo) { this.corpo.setFrame(this.jogo.quadro(this.vitoria ? `parada_${Math.floor(tempo / 170) % 6}` : `queda_${1 + (Math.floor(tempo / 700) % 2)}`)); }
}
