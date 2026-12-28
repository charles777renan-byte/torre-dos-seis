import { comForma, desperta, provaDe } from '../sistemas/despertas.js';
import { PACTOS, LIMITE_DE_PACTOS } from '../dados/pactos.js';
import { UNIAO } from '../dados/uniao.js';
import { AMULETOS, NIVEL_MAX_AMULETO } from '../dados/amuletos.js';
import { TRACOS } from '../dados/tracos.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { RELIQUIAS, LIMITE_DE_RELIQUIAS } from '../dados/reliquias.js';
import { ESPECIAIS } from '../dados/especiais.js';
import { GOLPES, GRAU_MAXIMO, nivelDoGolpe, proximoGrau } from '../dados/golpes.js';
import { FUSOES, NIVEL_MAX_FUSAO } from '../dados/fusoes.js';
import { NIVEL_MAX_PODER } from '../dados/jogador.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { caminhoDaForma, formaFinal, nivelDaTecnica, proximoNivelDaTecnica } from '../sistemas/tecnicas.js';
import { HERANCAS } from '../dados/herancas.js';
import { curtoDasHerancas, textoDasHerancas } from '../sistemas/herancas.js';
import { caminhoDe } from '../sistemas/caminhos.js';
import { dadosDoPoder, valoresAtuais } from '../sistemas/cartas.js';
import { fichaDeAtributos, quebrar } from '../sistemas/mudancas.js';
import { fusoesPossiveis, textoDoCaminho, marcarAlvo, alvoAtual } from '../sistemas/plano.js';
import { andarDe } from '../sistemas/torre.js';
import { LUME, BRILHO, RUPTURAS } from '../dados/rupturas.js';
import { rupturasDe, valorDe } from '../sistemas/rupturas.js';
import { nomesDasRupturas, resumoDaRuptura, textoDaRuptura } from '../sistemas/relatorio.js';
import { COR_DO_DIA, REGRAS } from '../dados/dia.js';
import { missoesDe } from '../sistemas/missoes.js';
import { PREMIO } from '../dados/missoes.js';
import { TESTE } from '../sistemas/teste.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { descreverPeca, descreverConjunto, grausAdiante } from '../sistemas/equipamentos.js';
import { texto, relogio, milhar } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, botao, navegar, fundoDaCor, cristal, duasFileiras, trilha, visto } from './pecas.js';
import { COR_DO_LUME, COR_DO_BRILHO } from './Interface.js';
import { TELA } from '../sistemas/tela.js';

const MAX_FUSOES = 6;
const minuscula = (t) => t[0].toLowerCase() + t.slice(1);
/** O que as Rupturas de uma magia fazem, por extenso ou, se com as duas não coubesse no pé da tela, cada vez mais curto. */
function comRupturas(frase, rupturas) {
  const juntar = (dizer) => `${frase}${rupturas.map((r) => ` ${RUPTURAS[r.id].nome}: ${minuscula(dizer(r))}`).join('')}`.replace(/ {2,}/g, ' ');
  const formas = [textoDaRuptura, (r) => `${resumoDaRuptura(r)}.`, (r) => `${RUPTURAS[r.id].mostra(valorDe(r))}.`];
  const cabe = (f) => quebrar(juntar(f), 598).length <= 3;
  return juntar(rupturas.length < 2 ? formas[0] : formas.find(cabe) ?? formas[2]);
}
const LARGO = 238; // o miolo de "Com você", de 16 até a moldura
const BLOCOS = 5; // o nível máximo de técnicas e amuletos
const ALTURA_DOS_ATRIBUTOS = 184; // de 59 até a moldura

/** A pausa é a ficha da build: o que você tem, o que cada coisa faz e para onde dá para ir. */
export class Pausa extends Phaser.Scene {
  constructor() { super('Pausa'); }

  create({ jogo }) {
    this.jogo = jogo;
    const { width, height } = TELA;
    const { estado } = jogo;
    this.confirmando = null;
    this.itens = [];
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    this.g = this.add.graphics();
    texto(this, 14, 3, 'Pausa', { escala: 2, contorno: true, cor: PEDRA.texto });
    texto(this, width - 14, 10, `Nível ${estado.nivel}     ${estado.provacao ? `Provação ${estado.provacao}     ` : ''}${estado.andar}. ${andarDe(estado.andar).nome}     ${relogio(estado.noAndar)}`, { origem: 1, contorno: true, cor: PEDRA.texto });
    this.missoes();
    this.poderes();
    this.colecao();
    this.fusoes();
    this.atributos();
    ret(this.g, 10, 255, 620, 52, PEDRA.funda);
    ret(this.g, 10, 255, 3, 52, PEDRA.panoLuz);
    this.nome = texto(this, 22, 257, '', { cor: PEDRA.ouro });
    this.dica = texto(this, 622, 257, '', { origem: 1, cor: PEDRA.fraco });
    this.sobre = texto(this, 22, 270, '', { largura: 598, cor: PEDRA.texto });
    this.acoes();
    this.nav = navegar(this, this.itens, { inicial: this.itens.findIndex((q) => q.acao === 'continuar'), aoFocar: (q) => this.explicar(q) });
    const abrir = (cena) => () => this.abrir(cena);
    aoTeclar(this, { ...this.nav.teclas, Escape: () => this.voltar(), KeyP: () => this.voltar(), KeyT: () => { if (this.jogo.treino) this.testar(); }, KeyG: abrir('Grimorio'), KeyO: abrir('Opcoes') });
  }

  /** Item que só se explica. O fundo acende quando está em foco. */
  item(x, y, l, a, dados, desenhar) {
    const g = this.add.graphics();
    const q = { x, y, l, a, dentro: 3, ...dados, pintar: (foco) => { g.clear(); desenhar(g, foco); } };
    q.pintar(false);
    this.itens.push(q);
  }

  /** As três da Guilda, ao lado do título. A barrinha de cada casa é o quanto falta. */
  missoes() {
    const lista = missoesDe(this.jogo.estado);
    if (!lista.length) return;
    texto(this, 92, 10, 'Missões', { contorno: true, cor: PEDRA.ouro });
    lista.forEach((m, i) => {
      const x = 138 + i * 27;
      const conta = m.cumprida ? 'cumprida' : m.total > 1 ? `${milhar(m.feito)} de ${milhar(m.total)}` : 'falta cumprir';
      this.item(x, 3, 24, 24, { nome: `${m.nome}: ${conta}`, sobre: `${m.texto} ${m.cumprida ? `As ${PREMIO} moedas chegam no fim da subida.` : `Vale ${PREMIO} moedas.`}`, usar: () => this.abrir('Missoes') }, (g, foco) => {
        vaga(g, x, 3, 24, m.cumprida ? PEDRA.sobe : PEDRA.junta, foco ? PEDRA.aceso : PEDRA.ardosia);
        ret(g, x + 2, 23, 20, 2, PEDRA.funda);
        ret(g, x + 2, 23, (20 * m.feito) / m.total, 2, m.cumprida ? PEDRA.sobe : PEDRA.ouro);
      });
      this.add.image(x + 12, 13, 'arte', m.icone);
      if (m.cumprida) { const g = this.add.graphics(); ret(g, x + 14, 2, 11, 11, PEDRA.funda); visto(g, x + 15, 3, PEDRA.sobe); }
    });
  }

  poderes() {
    const { estado } = this.jogo;
    const total = Object.values(estado.danoPorPoder).reduce((s, v) => s + v, 0) || 1;
    painelDePedra(this, this.g, 10, 32, 250, 216, 'Com você');
    texto(this, 244, 39, 'dano', { origem: 1, cor: PEDRA.brilho });
    const lista = Object.entries(estado.poderes);
    const casas = Math.max(3, lista.length); // com poucas magias, os espaços livres seguram o lugar delas
    const passo = this.passo = [20, 16, 15][Math.min(2, casas - 3)];
    const parte = (id) => (estado.danoPorPoder[id] ?? 0) / total;
    const maior = Math.max(0.01, parte(GOLPES[estado.heroi].id), ...lista.map(([id]) => parte(id)));
    for (let i = 0; i < casas; i++) {
      const y = 57 + i * passo;
      const [id, nivel] = lista[i] ?? [];
      if (!id) { vaga(this.g, 20, y + (passo - 18) / 2, 17, PEDRA.junta); texto(this, 42, y + passo / 2 - 7, 'Espaço livre', { cor: PEDRA.pedra }); continue; }
      const d = comForma(estado, id, dadosDoPoder(id));
      const prova = provaDe(estado, id);
      const c = caminhoDe(estado, id);
      const rupturas = rupturasDe(estado, id);
      this.linha(y, { d, nivel, maximo: FUSOES[id] ? NIVEL_MAX_FUSAO : NIVEL_MAX_PODER, rupturas, parte: parte(id), maior, prova: prova && prova.feito / prova.meta, nome: `${d.nome}, ${desperta(estado, id) ? `${FUSOES[id].nome} desperta` : `nível ${nivel}`}${prova ? `. Prova: ${prova.conta} ${prova.curto}` : ''}${c ? `. Caminho: ${c.nome}` : ''}${rupturas.length ? `. Rompeu com ${nomesDasRupturas(estado, id)}` : ''}`, sobre: comRupturas(prova ? `Para despertar: ${prova.texto} ${d.resumo}` : desperta(estado, id) ? `${d.resumo} ${textoDasHerancas(estado, id)}` : `${c?.texto ?? d.resumo} ${valoresAtuais(id, nivel, c)}. ${c ? `Na fusão: ${HERANCAS[estado.caminhos[id]].curto}.` : textoDasHerancas(estado, id)}`, rupturas) });
    }
    this.golpe(57 + casas * passo, parte, maior);
    this.fimDasMagias = 57 + (casas + 1) * passo;
  }

  /** Uma magia ou o golpe: nome, níveis, cristais das Rupturas e, no fundo, o medidor de dano. A que mais fere enche a linha. */
  linha(y, { d, nivel, maximo, rupturas = [], prova = null, parte, maior, nome, sobre }) {
    const a = this.passo - 1;
    const justa = this.passo < 20; // com quatro magias ou mais, os cristais vão para o lado do nome
    this.item(16, y, LARGO, a, { nome, sobre, dentro: 4 }, (g, foco) => {
      ret(g, 16, y, LARGO, a, foco ? PEDRA.aceso : PEDRA.faixa);
      ret(g, 16, y, Math.max(2, (LARGO * parte) / maior), a, d.cor, foco ? 0.36 : 0.24);
      ret(g, 16, y, 2, a, d.cor);
      const fim = trilha(g, 42, y + a - (justa ? 4 : 6), nivel, maximo, justa ? 3 : 4);
      if (prova !== null) { ret(g, 16, y + a - 1, LARGO, 1, PEDRA.funda); ret(g, 16, y + a - 1, Math.max(1, LARGO * prova), 1, PEDRA.ouro); }
      const [r, outra] = rupturas;
      if (outra) { duasFileiras(g, 218, y + Math.floor((a - 13) / 2), rupturas); return; }
      for (let k = 0; k < (r?.nivel ?? 0); k++) cristal(g, justa ? 218 - (r.nivel - k) * 6 : fim + k * 6, justa ? y + a / 2 - 3 : y + a - 8, RUPTURAS[r.id].cor);
    });
    this.add.image(29, y + a / 2, 'arte', d.icone);
    texto(this, 42, y - (justa ? 2 : 1), d.nome, { cor: d.cor });
    texto(this, 244, y + a / 2 - 7, `${Math.round(100 * parte)}%`, { origem: 1, contorno: true, cor: PEDRA.texto });
  }

  /** O golpe corpo a corpo vem depois das magias, com os graus no lugar dos níveis. */
  golpe(y, parte, maior) {
    const { estado } = this.jogo;
    const adiante = grausAdiante(estado);
    const grau = nivelDoGolpe(estado.nivel, adiante);
    const d = GOLPES[estado.heroi];
    const nivel = proximoGrau(estado.nivel, adiante);
    this.linha(y, { d, nivel: grau, maximo: GRAU_MAXIMO, parte: parte(d.id), maior, nome: `${d.nome}, grau ${grau} de ${GRAU_MAXIMO}`, sobre: `${d.resumo} ${nivel ? `No nível ${nivel}: ${d.ganhos[grau - 1].toLowerCase()}.` : 'Está no grau máximo.'}` });
  }

  /** Seis grupos de ícones, dois por linha. O texto de cada um aparece ao passar por ele. */
  colecao() {
    const { estado, idEspecial } = this.jogo;
    const de = (tabela, ids, dados) => ids.map((id) => ({ icone: tabela[id].icone, cor: tabela[id].cor, nome: tabela[id].nome, ...dados(tabela[id], id) }));
    const pecas = this.jogo.pecas.map((q) => {
      const d = descreverPeca(q);
      return { icone: d.icone, cor: d.cor, nome: `${d.nome}: ${d.selo}`, sobre: `${[...d.linhas, ...d.dons.map((o) => `${o.nome}: ${o.texto}`)].join('. ')}.${d.preco ? ` Preço: ${d.preco}.` : ''}` };
    });
    if (estado.equipamento.conjunto.quantas) {
      const c = descreverConjunto(estado.heroi, estado.equipamento.conjunto);
      pecas.push({ icone: c.icone, cor: c.vale ? c.cor : PEDRA.pedra, nome: c.conta, sobre: c.partes.join(' ') });
    }
    const total = Object.values(estado.danoPorPoder).reduce((s, v) => s + v, 0) || 1;
    const tecnicas = de(TECNICAS, Object.keys(estado.tecnicas), (d, id) => {
      const nivel = nivelDaTecnica(estado, id);
      const proximo = proximoNivelDaTecnica(estado, id);
      const parte = `${Math.round((100 * (estado.danoPorPoder[id] ?? 0)) / total)}% do dano`;
      if (formaFinal(estado, id)) return { nivel, nome: `${d.final.nome}, forma final. ${parte}`, sobre: `${d.resumo} ${d.final.resumo} ${valoresAtuais(id, nivel)}.`, cor: PEDRA.ouro };
      return { nivel, nome: `${d.nome}, nível ${nivel}. ${parte}`, sobre: `${d.resumo} ${valoresAtuais(id, nivel)}. ${proximo ? `Sobe no seu nível ${proximo}. ` : ''}${caminhoDaForma(id, estado)}` };
    });
    const uniao = this.jogo.seis ? [{ icone: UNIAO.icone, cor: UNIAO.cor, nome: UNIAO.nome, sobre: `Seu Despertar dura ${UNIAO.duracao} s, e a cada ${UNIAO.ritmo} s um dos seis elementos ataca a tela inteira. No fim, os seis atacam juntos.` }] : [];
    [
      ['Técnicas', [...de(ESPECIAIS, [idEspecial], (d) => ({ sobre: d.resumo })), ...tecnicas, ...uniao]],
      ['Peças', pecas],
      ['Traços', [...de(EMBLEMAS, Object.keys(estado.emblemas), (d) => ({ nome: `Emblema: ${d.nome}`, sobre: `${d.texto}. Preço: ${d.preco}.` })), ...de(TRACOS, Object.keys(estado.tracos), (d) => ({ sobre: d.texto }))]],
      ['Relíquias', de(RELIQUIAS, Object.keys(estado.reliquias), (d) => ({ sobre: `${d.texto} Combina com ${d.combina}.` }))],
      ['Amuletos', de(AMULETOS, Object.keys(estado.amuletos), (d, id) => ({ nivel: estado.amuletos[id], nome: `${d.nome}, nível ${estado.amuletos[id]} de ${NIVEL_MAX_AMULETO}`, sobre: `${d.texto} por nível.` }))],
      ['Pactos', de(PACTOS, Object.keys(estado.pactos), (d) => ({ nome: `Pacto: ${d.nome}`, sobre: `${d.texto}. Preço: ${d.preco[0].toLowerCase()}${d.preco.slice(1)}.` }))],
    ].forEach(([titulo, lista], n) => this.grupo(titulo, lista, n));
  }

  /** Um grupo: o nome em cima e as casas embaixo, sempre quadradas. O da direita encosta na borda do painel. */
  grupo(titulo, lista, n) {
    const y0 = this.fimDasMagias + 1;
    const passo = Math.floor((244 - y0) / 3);
    const a = Math.min(23, passo - 12);
    const l = Math.min(23, a + 1);
    const casas = Math.max([5, 4, 5, LIMITE_DE_RELIQUIAS, Object.keys(AMULETOS).length, LIMITE_DE_PACTOS][n], lista.length);
    const y = y0 + Math.floor(n / 2) * passo;
    const x0 = n % 2 ? 253 - (casas - 1) * 25 - l : 17;
    texto(this, x0, y - 1, titulo, { cor: PEDRA.fraco });
    for (let i = 0; i < casas; i++) this.casa(x0 + i * 25, y + 12, l, a, lista[i]);
  }

  /** O desenho em cima e, para o que sobe de nível, os blocos dourados embaixo dele, dentro da moldura. */
  casa(x, y, l, a, d) {
    if (!d) { ret(this.g, x, y, l, a, PEDRA.funda); ret(this.g, x + Math.floor(l / 2) - 1, y + Math.floor(a / 2) - 1, 3, 3, PEDRA.junta); return; }
    const cor = d.cor ?? PEDRA.pedra;
    const b = l > 21 ? 3 : 2;
    const xb = x + Math.floor((l - BLOCOS * (b + 1) + 1) / 2);
    this.item(x, y, l, a, { nome: d.nome, sobre: d.sobre, dentro: 4 }, (g, foco) => {
      vaga(g, x, y, l, cor, foco ? PEDRA.aceso : fundoDaCor(cor), a);
      if (!d.nivel) return;
      ret(g, x + 1, y + a - 4, l - 2, 3, PEDRA.funda);
      for (let k = 0; k < BLOCOS; k++) ret(g, xb + k * (b + 1), y + a - 3, b, 2, k < d.nivel ? PEDRA.ouro : PEDRA.junta);
    });
    this.add.image(x + l / 2, y + (d.nivel ? a - 3 : a) / 2, 'arte', d.icone);
  }

  fusoes() {
    const { estado } = this.jogo;
    const lista = fusoesPossiveis(estado);
    painelDePedra(this, this.g, 268, 32, 192, 216, 'Fusões ao seu alcance');
    if (lista.length > MAX_FUSOES) texto(this, 450, 39, `e mais ${lista.length - MAX_FUSOES}`, { origem: 1, cor: PEDRA.brilho });
    if (!lista.length) texto(this, 364, 120, 'Aprenda outra magia para abrir uma fusão.', { largura: 142, origem: 0.5, alinhar: 1, cor: PEDRA.fraco });
    lista.slice(0, MAX_FUSOES).forEach((c, i) => {
      const f = FUSOES[c.id];
      const y = 59 + i * 31;
      const estrela = this.add.image(441, y + 14, 'arte', 'estrela').setDepth(1);
      const eAlvo = () => alvoAtual(estado) === c.id;
      this.item(276, y, 176, 28, {
        fusao: c.id, nome: f.nome, sobre: `${f.resumo} ${curtoDasHerancas(estado, c.id).replace('Herda', 'Vai herdar')}`,
        usar: () => { marcarAlvo(estado, c.id); tocar('carta'); this.itens.forEach((q, k) => q.fusao && q.pintar(k === this.nav.foco)); this.explicar(this.itens[this.nav.foco]); },
      }, (g, foco) => { vaga(g, 276, y, 176, eAlvo() ? PEDRA.ouro : PEDRA.junta, foco ? PEDRA.aceso : PEDRA.faixa, 28); estrela.setTint(eAlvo() ? PEDRA.ouro : PEDRA.junta); });
      this.add.image(292, y + 14, 'arte', f.icone);
      texto(this, 308, y + 1, f.nome, { cor: f.cor });
      texto(this, 308, y + 14, c.falta ? textoDoCaminho(c) : 'Pronta para fundir!', { cor: c.falta ? PEDRA.fraco : PEDRA.sobe });
    });
  }

  atributos() {
    const { estado } = this.jogo;
    painelDePedra(this, this.g, 468, 32, 162, 216, 'Atributos');
    const { lumes = 0, brilhos = 0 } = estado;
    const mais = (n) => `+${Math.round(n * 100)}%`;
    const linhas = [...fichaDeAtributos(estado), { nome: 'Trocas', texto: `${estado.sorteios}${estado.sorteioGratis ? ' + 1 grátis' : ''}` }, { nome: 'Banimentos', texto: String(estado.banimentos) },
      ...(estado.dia ? [{ nome: 'Andar do Dia', texto: '2 regras', cor: COR_DO_DIA, sobre: estado.dia.regras.map((id) => `${REGRAS[id].texto}.`).join(' ') }] : []),
      ...(lumes ? [{ nome: 'Lume', texto: String(lumes), cor: COR_DO_LUME, sobre: `A luz dos guardiões que caíram: ${mais(LUME.dano * lumes)} de dano e ${mais(LUME.vida * lumes)} de vida. Cada guardião vencido, do quarto em diante, deixa mais uma.` }] : []),
      ...(brilhos ? [{ nome: 'Brilho', texto: String(brilhos), cor: COR_DO_BRILHO, sobre: `O que cada nível dá quando não há mais carta: até agora, ${mais(BRILHO.dano * brilhos)} de dano e +${BRILHO.vidaMax * brilhos} de vida máxima.` }] : [])];
    // Com o Lume e o Brilho, as linhas se apertam para continuar dentro do painel.
    const passo = Math.min(15, Math.floor(ALTURA_DOS_ATRIBUTOS / linhas.length));
    linhas.forEach((a, i) => {
      const y = 59 + i * passo;
      const faixa = i % 2 ? PEDRA.ardosia : PEDRA.faixa;
      if (a.sobre) this.item(474, y, 150, passo, { nome: `${a.nome}: ${a.texto}`, sobre: a.sobre }, (g, foco) => ret(g, 474, y, 150, passo, foco ? PEDRA.aceso : faixa));
      else ret(this.g, 474, y, 150, passo, faixa);
      const yt = y + Math.floor((passo - 13) / 2);
      texto(this, 480, yt, a.nome, { cor: a.cor ?? PEDRA.fraco });
      texto(this, 618, yt, a.texto, { origem: 1, cor: PEDRA.texto });
    });
  }

  acoes() {
    const { treino } = this.jogo;
    const sair = (cena) => {
      if (!TESTE && !treino) this.jogo.encerrar();
      if (cena !== 'Jogo') this.scene.stop('Jogo');
      this.scene.start(cena, this.jogo.deNovo(cena));
    };
    // Do andar 2 em diante, ou com o guardião vencido, há de onde continuar.
    const { ponto } = this.jogo;
    const depois = () => { this.jogo.guardar(); this.scene.stop('Jogo'); this.scene.start('Titulo'); };
    const aoSair = ponto?.escadaria ? 'Volta ao início. A subida fica guardada aqui na escadaria.' : ponto ? 'Volta ao início. A subida fica guardada no começo deste andar, como você chegou nele.' : 'Do segundo andar da subida em diante, guarda a subida para você continuar outra hora.';
    [
      ['continuar', 'Esc', 'Continuar', 'azul', 'Volta para a luta.', () => this.voltar()],
      ['grimorio', 'G', 'Grimório', 'pedra', 'Todas as fusões, traços, emblemas, relíquias e equipamentos.', () => this.abrir('Grimorio')],
      ['opcoes', 'O', 'Opções', 'pedra', 'Som, tremor de tela, números de dano e tela cheia.', () => this.abrir('Opcoes')],
      treino ? ['treino', 'T', 'Testes', 'ouro', 'Abre o painel do modo de testes.', () => this.testar()] : ['sair', '', 'Sair', ponto ? 'pedra' : 'apagado', aoSair, ponto ? () => this.confirmar('sair', depois) : () => tocar('menu')],
      ['recomecar', '', 'Recomeçar', 'pedra', treino ? 'Recomeça o teste com a mesma build.' : 'Encerra esta subida e começa outra com a mesma habilidade e as mesmas peças.', () => this.confirmar('recomecar', () => sair('Jogo'))],
      ['desistir', '', 'Desistir', 'vermelho', treino ? 'Sai do modo de testes. Nada daqui é salvo.' : 'Encerra esta subida e volta ao início. As peças e as moedas ganhas ficam com você.', () => this.confirmar('desistir', () => sair('Titulo'))],
    ].forEach(([acao, tecla, nome, tom, sobre, usar], i) => this.itens.push(botao(this, 10 + i * 104, 317, 100, { a: 26, tecla, nome, tom, acao, sobre, usar, original: { nome, tom } })));
  }

  /** O que encerra a partida pede um segundo toque. Mudar de item cancela. */
  confirmar(acao, fazer) {
    if (this.confirmando === acao) { tocar('confirmar'); fazer(); return; }
    this.confirmando = acao;
    tocar('menu');
    this.explicar(this.itens[this.nav.foco], true);
  }

  explicar(q, pergunta = false) {
    if (!pergunta) this.confirmando = null;
    for (const b of this.itens) {
      if (!b.original) continue;
      const quente = b.acao === this.confirmando;
      const nome = quente ? 'Tem certeza?' : b.original.nome;
      if (nome === b.nome) continue;
      Object.assign(b, { nome, tom: quente ? 'vermelho' : b.original.tom });
      b.pintar(b === q);
    }
    this.nome.setText(q.original?.nome ?? q.nome);
    this.sobre.setText(q.sobre);
    this.dica.setText(this.confirmando ? 'Enter: confirmar     Setas: cancelar' : q.fusao ? `Enter: ${alvoAtual(this.jogo.estado) === q.fusao ? 'largar' : 'seguir'}` : '');
  }

  abrir(cena) {
    const { jogo } = this;
    tocar('confirmar');
    // A ficha é refeita na volta: o alvo pode ter mudado no Grimório.
    this.events.once(Phaser.Scenes.Events.RESUME, () => this.scene.restart({ jogo }));
    this.scene.launch(cena, { volta: 'Pausa', jogo }).pause();
  }

  testar() {
    tocar('confirmar');
    this.scene.start('Treino', { jogo: this.jogo });
  }

  voltar() {
    tocar('menu');
    this.scene.stop();
    this.scene.resume('Jogo');
  }
}
