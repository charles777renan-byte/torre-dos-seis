import { comForma } from '../sistemas/despertas.js';
import { HEROIS } from '../dados/herois.js';
import { MODELOS, RARIDADES, EPICO, LENDARIO, MITICO, SECRETO } from '../dados/equipamentos.js';
import { carregar, registrarFusao, mudarColecao } from '../sistemas/salvamento.js';
import { sorteDoDia } from '../sistemas/dia.js';
import { brilhoComEscolha, sortearCartas, sortearNaBigorna, sortearIniciais, sortearTracos, sortearEmblemas, banirCarta, podeBanir, aplicarCarta, levarRecusada, descreverCarta, dicaDeFusao, dadosDoPoder } from '../sistemas/cartas.js';
import { sortearReliquias, guardarReliquia, cheia } from '../sistemas/reliquias.js';
import { sorteProtegida } from '../sistemas/loja.js';
import { ofertaDoChefe, conjuntoDe, descreverConjunto, descreverPeca, receber, equipadas, espacosDePoder } from '../sistemas/equipamentos.js';
import { TESTE } from '../sistemas/teste.js';
import { CAMINHOS, NIVEL_DO_CAMINHO } from '../dados/caminhos.js';
import { HERANCAS } from '../dados/herancas.js';
import { nomesDasHerancas } from '../sistemas/herancas.js';
import { caminhosDevidos, cartasDoCaminho } from '../sistemas/caminhos.js';
import { LIMITE_DE_PACTOS } from '../dados/pactos.js';
import { UNIAO } from '../dados/uniao.js';
import { pactosFeitos, sortearPactos } from '../sistemas/pactos.js';
import { completaUniao } from '../sistemas/uniao.js';
import { emblemasDevidos } from '../sistemas/emblemas.js';
import { elementosDaBuild, tecnicasDevidas, sortearTecnicas } from '../sistemas/tecnicas.js';
import { tracosDevidos } from '../sistemas/tracos.js';
import { destinosDaCarta, levaAoAlvo, gastaDoAlvo, podeSortear, gastarSorteio, sortearDeNovo, marcarAlvo, alvoAtual, caminho, fusoesPossiveis } from '../sistemas/plano.js';
import { mudancasDaCarta, fichaDeAtributos, fichaCom, emLinhas, quebrar } from '../sistemas/mudancas.js';
import { opcoes } from '../sistemas/opcoes.js';
import { FUSOES, NIVEL_MAX_FUSAO } from '../dados/fusoes.js';
import { NIVEL_MAX_PODER } from '../dados/jogador.js';
import { PODERES } from '../dados/poderes.js';
import { RELIQUIAS, LIMITE_DE_RELIQUIAS } from '../dados/reliquias.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { SEGUNDA, valoresDe } from '../dados/bigorna.js';
import { rupturaDe, rupturasDe } from '../sistemas/rupturas.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto, estrelas, relogio, milhar } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, caveira, cantosDeFoco, botao, fundoDaCor, casaDePeca, cristal, trilha, blocoDaTrilha } from './pecas.js';
import { festa } from './festa.js';
import { TELA } from '../sistemas/tela.js';

const CHEGADAS = { [EPICO]: 'pecaEpica', [LENDARIO]: 'pecaLendaria', [MITICO]: 'pecaMitica' };
const PROTECAO = 280; // ms sem aceitar escolha, contra toques acidentais
const TOPO = 38;
/** Painel do meio: com as colunas dos lados ou, para equipamento, mais largo e sozinho. */
const COM_LADOS = { x: 166, l: 308 };
const SOZINHO = { x: 130, l: 380 };
const ARCO_IRIS = [0xff7a2c, 0xffd35c, 0x7ae07c, 0x4cc8f0, 0x8a7cf0, 0xff6a8c];
const FESTAS = { nivel: [0xff9ab0, 0xffe7a0], emblema: [0xd89a4c, 0xffe7a0], traco: [0x8a7cf0, 0xffc4e8], tecnica: [0xff8a3c, 0xa8e0ff], reliquia: [0x4cc8f0, 0xd8f4ff], pacto: [0x2c6054, 0x9af07a], ruptura: [0x4cc8f0, 0xffe7a0], bigorna: [0xb8621c, 0xffe7a0] };
const PAPEIS = { nome: PEDRA.fraco, antes: PEDRA.texto, depois: PEDRA.sobe, pior: PEDRA.cai };

/** Rachaduras que saem de dois cantos opostos da casa: a magia está cheia e se parte. Cada pedaço: [x, y, largura, altura] a partir do canto. */
const RACHA = [[1, 1, 3, 2], [3, 3, 2, 3], [5, 5, 3, 2], [7, 7, 2, 2], [9, 8, 4, 1], [6, 8, 1, 4]];
function rachar(g, x, y, l, cor) {
  for (const [cx, cy, cl, ca] of RACHA) {
    ret(g, x + l - cx - cl, y + cy, cl, ca, cor, 0.7);
    ret(g, x + cx, y + l - cy - ca, cl, ca, cor, 0.7);
  }
}

/** Toda escolha da partida: nível, caminho, técnica, emblema, traço, relíquia, a Bigorna e a peça do chefe. */
export class Cartas extends Phaser.Scene {
  constructor() { super('Cartas'); }

  create({ jogo, inicial = false }) {
    this.jogo = jogo;
    this.inicial = inicial;
    const { width, height } = TELA;
    this.add.rectangle(0, 0, width, height, 0x141030, 0.55).setOrigin(0);
    this.raios = festa(this, width / 2, 184, FESTAS.nivel);
    this.topo();
    this.nova = null; // relíquia esperando um espaço
    this.grupo = []; // tudo o que muda com as cartas
    this.lados = []; // o que muda com o foco
    this.piscam = [];
    this.brilhoDoFoco = this.add.graphics().setDepth(2);
    this.cantos = cantosDeFoco(this);
    this.distribuir();
    const mover = (d) => () => this.focar(this.foco + d);
    aoTeclar(this, {
      ...Object.fromEntries([0, 1, 2, 3].flatMap((i) => [[`Digit${i + 1}`, () => this.escolher(i)], [`Numpad${i + 1}`, () => this.escolher(i)]])),
      ArrowUp: mover(-1), KeyW: mover(-1), ArrowLeft: mover(-1), KeyA: mover(-1),
      ArrowDown: mover(1), KeyS: mover(1), ArrowRight: mover(1), KeyD: mover(1),
      Enter: () => this.escolher(this.foco), NumpadEnter: () => this.escolher(this.foco),
      KeyR: () => this.novoSorteio(),
      KeyB: () => this.banirFoco(),
      KeyF: () => this.perseguir(),
      KeyG: () => this.abrirGrimorio(),
      Escape: () => this.recusar(),
    });
  }

  /** Faixa de mana, abates, relógio e nível. A interface da luta some enquanto se escolhe. */
  topo() {
    const { estado } = this.jogo;
    this.faixaDeMana = this.add.graphics();
    caveira(this.add.graphics(), 15, 17);
    const t = (x, conteudo, origem, escala) => texto(this, x, escala > 1 ? 7 : 10, conteudo, { origem, escala, contorno: true });
    t(23, `${milhar(estado.abates)} abates`, 0, 1);
    t(TELA.width / 2, relogio(estado.noAndar), 0.5, 2);
    t(630, `Nível ${estado.nivel}`, 1, 2);
  }

  update(tempo) {
    const s = tempo / 1000;
    const g = this.faixaDeMana.clear();
    const passo = opcoes.festa ? Math.floor(s * 8) : 0;
    for (let i = 0; i < 24; i++) ret(g, i * 27, 0, 27, 5, ARCO_IRIS[(i + passo) % 6]);
    for (const o of this.piscam) o.setVisible(Math.floor(s * 3) % 2 === 0);
    // Um reflexo passa pela linha em foco.
    const b = this.brilhoDoFoco.clear();
    const q = this.linhas?.[this.foco];
    if (!q || !opcoes.festa) return;
    const p = q.x - 40 + ((s * 170) % (q.l + 260));
    const corta = (x) => Math.max(q.x + 1, Math.min(q.x + q.l - 1, x));
    b.fillStyle(0xffffff, 0.12).fillPoints([{ x: corta(p), y: q.y + 1 }, { x: corta(p + 30), y: q.y + 1 }, { x: corta(p), y: q.y + q.a - 1 }, { x: corta(p - 30), y: q.y + q.a - 1 }], true);
  }

  /** No Andar do Dia, a mão de cada vez é a mesma em toda tentativa. */
  sorte(assunto) { return sorteDoDia(this.jogo.estado, assunto); }

  /** A escolha é de nível: dá para trocar, banir e perseguir uma fusão. */
  get deNivel() { return !this.caminho && !this.tecnica && !this.traco && !this.emblema && !this.reliquia && !this.peca && !this.pacto && !this.bigorna; }

  distribuir() {
    this.pronto = performance.now() + PROTECAO;
    const n = this.jogo.niveisPendentes;
    // O altar ou a Bigorna que você acabou de tocar responde antes de tudo.
    this.pacto = !this.inicial && this.jogo.pactosPendentes > 0;
    this.bigorna = !this.inicial && !this.pacto && this.jogo.bigornasPendentes > 0;
    if (this.pacto || this.bigorna) { this.caminho = null; this.tecnica = this.emblema = this.traco = this.reliquia = this.peca = false; if (this.pacto) this.distribuirPactos(); else this.forjar(); return; }
    // Ordem: caminho, cartas do nível, técnica, emblema, traço, relíquia e, por último, a peça do chefe.
    const emblema = emblemasDevidos(this.jogo.estado) > 0;
    const devidos = tracosDevidos(this.jogo.estado) > 0;
    // O caminho vem logo depois da carta que levou a magia ao nível 3, mesmo com outros níveis na fila.
    [this.caminho = null] = this.inicial ? [] : caminhosDevidos(this.jogo.estado);
    const semTecnica = !this.inicial && !this.caminho && n <= 0;
    this.tecnica = semTecnica && tecnicasDevidas(this.jogo.estado) > 0;
    const livre = semTecnica && !this.tecnica;
    this.emblema = livre && emblema;
    this.traco = livre && !emblema && devidos;
    this.reliquia = livre && !emblema && !devidos && this.jogo.reliquiasPendentes > 0;
    this.peca = livre && !emblema && !devidos && !this.reliquia;
    this.ladoDoTitulo = '';
    if (this.peca) { this.distribuirPecas(); return; }
    if (this.reliquia) { this.distribuirReliquias(); return; }
    if (this.caminho) { this.distribuirCaminhos(); return; }
    if (this.tecnica) tocar('tecnica');
    if (this.traco) tocar('traco');
    if (this.emblema) tocar('emblema');
    this.cartas = this.inicial ? sortearIniciais(this.sorte('inicial'), this.jogo.estado.poderes, this.jogo.estado.prometida) : this.tecnica ? sortearTecnicas(this.jogo.estado, this.sorte('tecnica')) : this.emblema ? sortearEmblemas(this.jogo.estado, this.sorte('emblema')) : this.traco ? sortearTracos(this.jogo.estado, this.sorte('traco')) : this.novas ?? sortearCartas(this.jogo.estado, this.sorte('cartas'));
    this.titulo = this.inicial ? 'Qual magia responde?' : this.tecnica ? 'Aprenda uma técnica' : this.emblema ? 'Escolha seu emblema' : this.traco ? 'Um traço desperta' : 'Escolha uma melhoria';
    const faltam = n + (this.inicial ? 1 : 0); // a primeira magia não gasta nível
    if (this.deNivel && faltam > 1) this.ladoDoTitulo = `Faltam ${faltam} escolhas`;
    const uniao = this.deNivel && !this.inicial && this.cartas.find((c) => completaUniao(this.jogo.estado, c));
    this.nota = this.conselho() || (uniao ? `Com ${FUSOES[uniao.id].nome}, seu Despertar vira a ${UNIAO.nome}` : this.temRuptura ? this.avisoDaRuptura() : this.soPremios ? 'O Brilho deste nível já é seu. Escolha mais um prêmio' : this.deNivel && this.jogo.estado.primeiraLivre ? 'Página Aberta: nesta primeira escolha, troque quantas vezes quiser' : this.inicial ? this.convite() : this.tecnica ? 'Ela cresce com o seu nível. Com a magia do mesmo elemento no máximo, muda de forma' : this.emblema ? 'Ele dá o rumo da sua build até o fim da partida' : this.traco ? 'Ele muda as regras até o fim da partida' : '');
    this.raios.pintar(FESTAS[this.tecnica ? 'tecnica' : this.emblema ? 'emblema' : this.traco ? 'traco' : this.temRuptura ? 'ruptura' : 'nivel']);
    this.montar();
  }

  /** A mão que vem com um Brilho, do andar 7 em diante: são sempre os mesmos três prêmios, então trocar só gastaria a troca. */
  get soPremios() { return this.deNivel && brilhoComEscolha(this.jogo.estado) && this.cartas.every((c) => c.tipo === 'reserva'); }

  get temRuptura() { return this.deNivel && this.cartas.some((c) => c.tipo === 'ruptura'); }

  avisoDaRuptura() { return Object.keys(this.jogo.estado.rupturas ?? {}).length ? 'Cada Ruptura só acontece uma vez por subida' : this.jogo.mundo?.andar.lava ? 'O calor da Forja racha o que já está cheio' : 'O frio das Geleiras racha o que já está cheio'; }

  /** O Altar Proibido mostra dois pactos; recusar também é resposta. */
  distribuirPactos() {
    const { estado } = this.jogo;
    this.cartas = sortearPactos(estado, this.sorte('pacto'));
    tocar('traco');
    this.titulo = 'O altar oferece um pacto';
    this.ladoDoTitulo = `Pactos: ${pactosFeitos(estado)} de ${LIMITE_DE_PACTOS}`;
    this.nota = this.conselho() || 'Vale até o fim da subida e rende +10% de moedas';
    this.raios.pintar(FESTAS.pacto);
    this.montar();
  }

  /** A Bigorna: uma segunda Ruptura numa magia que já rompeu ou, sem nenhuma, a primeira. */
  forjar() {
    this.cartas = sortearNaBigorna(this.jogo.estado, this.sorte('bigorna'));
    const [{ segunda, nivel, credito }] = this.cartas;
    this.titulo = 'O que a Bigorna forja?';
    this.ladoDoTitulo = segunda ? 'Segunda Ruptura' : '';
    this.nota = segunda ? `As duas somam, e a nova sobe com as cartas até o nível ${SEGUNDA.maximo}` : nivel > 1 && !credito ? 'Suas magias já têm duas Rupturas: uma delas sobe' : 'Suas magias ainda estão inteiras: a primeira Ruptura vem antes da hora';
    this.raios.pintar(FESTAS.bigorna);
    this.montar();
  }

  /** As duas versões da magia que chegou ao nível 3. */
  distribuirCaminhos() {
    const { nome, cor } = PODERES[this.caminho];
    this.cartas = cartasDoCaminho(this.caminho);
    tocar('traco');
    this.titulo = nome;
    this.ladoDoTitulo = 'Escolha um caminho';
    this.nota = this.conselho() || 'Ele vale até o fim da subida';
    this.raios.pintar([cor, 0xffe7a0]);
    this.montar();
  }

  /** Texto da primeira escolha, que as Luvas de Aprendiz mudam. */
  convite() {
    const { aprendiz } = this.jogo.estado.equipamento.efeitos;
    if (Object.keys(this.jogo.estado.poderes).length) return 'Lição Adiantada: escolha seu segundo poder';
    return aprendiz ? 'Escolha seu primeiro poder. Ele já começa no nível 2' : 'Escolha seu primeiro poder';
  }

  /** Ensina uma coisa de cada vez, só na primeira vez que ela serve. */
  conselho() {
    const { dicas, estado } = this.jogo;
    const magias = Object.keys(estado.poderes).filter((id) => PODERES[id]).length;
    const id = this.temRuptura && !dicas?.vistas?.romper ? 'romper' : this.pacto ? 'pacto' : this.caminho ? 'caminho' : this.emblema ? 'emblema' : this.tecnica || this.traco || this.inicial ? null : !estado.alvo && magias > 1 && this.cartas.some((c) => destinosDaCarta(c, estado).length) ? 'alvo' : estado.nivel > 5 ? 'banir' : null;
    return (id && dicas?.umaVez(id)) || '';
  }

  /** O chefe deixa escolher uma de três peças de equipamento. */
  distribuirPecas() {
    if (this.jogo.premios.length) { this.revelar(); return; }
    const { jogo } = this;
    // A oferta fica guardada: fechar e voltar mostra as mesmas três peças.
    jogo.oferta ??= ofertaDoChefe(jogo.estado.andar, carregar().colecao, jogo.estado.heroi, Math.random, sorteProtegida(jogo));
    jogo.guardar();
    this.cartas = jogo.oferta.map((peca) => ({ tipo: 'peca', id: peca.modelo, nivel: peca.nivel, peca }));
    const melhor = Math.max(...this.cartas.map((c) => c.peca.raridade));
    tocar(CHEGADAS[melhor] ?? 'bauAberto');
    if (melhor >= LENDARIO) this.clarao(300, 255, melhor === LENDARIO ? 200 : 80, 80);
    const { nome } = HEROIS[jogo.estado.heroi];
    const estreia = this.cartas.every((c) => MODELOS[c.id].dono);
    this.titulo = estreia ? `Peças feitas para ${nome}` : 'O chefe deixou uma peça';
    this.nota = estreia ? `Só ${nome} pode vestir. Escolha a primeira; as recusadas viram moedas` : 'Ela fica com você entre as partidas. As recusadas viram moedas';
    this.montar();
  }

  /** Guarda na hora: a peça vale mesmo que Asahi caia depois. */
  escolherPeca(i) {
    this.jogo.achadas.push(this.cartas[i].peca);
    if (this.jogo.premios.length) { this.jogo.premios.shift(); tocar('equipar'); this.seguir(); return; }
    if (!TESTE && !this.jogo.teste) this.jogo.estado.conquistas.push(...mudarColecao((c) => { receber(c, this.cartas.map((q) => q.peca), i, this.jogo.estado.andar); return true; }).conquistas);
    this.jogo.pecasPendentes--;
    this.jogo.oferta = null;
    tocar('equipar');
    this.seguir();
  }

  /** Uma peça Única ou Secreta apareceu. Ela já está guardada; aqui só se mostra. */
  revelar() {
    const peca = this.jogo.premios[0];
    const secreta = peca.raridade === SECRETO;
    this.cartas = [{ tipo: 'peca', id: peca.modelo, nivel: 1, peca }];
    tocar(secreta ? 'pecaSecreta' : 'pecaUnica');
    this.clarao(500, secreta ? 230 : 63, secreta ? 220 : 232, secreta ? 255 : 216);
    this.titulo = secreta ? 'Um segredo da torre' : 'Uma peça única';
    this.nota = secreta ? 'Só existe uma, e você a encontrou. Ela já é sua' : `${MODELOS[peca.modelo].historia}. Ela já é sua`;
    this.montar();
  }

  clarao(...dados) { if (opcoes.claroes) this.cameras.main.flash(...dados); }

  /** Duas relíquias novas ou, com os espaços cheios, as quatro atuais para escolher qual sai. */
  distribuirReliquias() {
    const { estado } = this.jogo;
    this.cartas = this.nova ? Object.keys(estado.reliquias).map((id) => ({ tipo: 'reliquia', id, nivel: 0 })) : sortearReliquias(estado, this.sorte('reliquia'));
    if (!this.nova) tocar('reliquia');
    this.titulo = this.nova ? 'Qual relíquia sai?' : 'Uma relíquia se revela';
    this.nota = this.nova ? `Ela dá lugar a: ${descreverCarta(this.nova).nome}` : 'Ela muda uma regra até o fim da partida';
    this.raios.pintar(FESTAS.reliquia);
    this.montar();
  }

  /** Desenha o painel do meio, uma linha por carta e os botões. */
  montar() {
    this.limpar();
    const total = this.cartas.length;
    const area = this.peca ? SOZINHO : COM_LADOS;
    const x = area.x + 12;
    const l = area.l - 24;
    const y0 = TOPO + 27;
    const a = this.peca ? (total === 1 ? 116 : 62) : this.caminho || this.pacto ? 104 : total > 3 ? 52 : 72;
    const fim = y0 + total * (a + 3);
    const temBotoes = this.deNivel || this.pacto || Boolean(this.nova);
    if (this.peca) this.caixa = { x, y: fim + 3, l, a: total === 1 ? 54 : 310 - fim };
    // O painel termina logo depois do que ele tem: botões, detalhe da peça ou só a nota.
    const linhasDaNota = quebrar(this.nota, l);
    const pe = temBotoes ? 325 : (this.peca ? this.caixa.y + this.caixa.a : fim) + 6;
    const g = this.add.graphics();
    const titulo = painelDePedra(this, g, area.x, TOPO, area.l, pe + linhasDaNota.length * 11 + 10 - TOPO, this.titulo);
    this.lado = texto(this, area.x + area.l - 14, TOPO + 7, this.ladoDoTitulo, { origem: 1, cor: PEDRA.ouro });
    this.grupo.push(g, titulo, this.lado);
    this.foco = undefined;
    this.linhas = this.cartas.map((carta, i) => this.montarLinha(carta, i, { x, y: y0 + i * (a + 3), l, a }));
    this.montarBotoes();
    linhasDaNota.forEach((t, i) => this.grupo.push(texto(this, area.x + area.l / 2, pe + i * 11, t, { origem: 0.5, cor: this.deNivel && !this.inicial ? PEDRA.mana : PEDRA.fraco })));
    const ouro = this.cartas.findIndex((c) => c.tipo === 'fusao');
    const noAlvo = this.cartas.findIndex((c) => levaAoAlvo(c, this.jogo.estado));
    this.focar(noAlvo >= 0 ? noAlvo : Math.max(0, ouro));
  }

  limpar() {
    for (const o of [...this.grupo, ...this.lados]) o.destroy();
    this.grupo = [];
    this.lados = [];
    this.piscam = [];
  }

  montarLinha(carta, i, q) {
    const { x, y, l, a } = q;
    const d = carta.peca ? descreverPeca(carta.peca) : descreverCarta(carta);
    const { estado } = this.jogo;
    const baixa = a < 60; // quatro relíquias: nome pequeno para caber
    const casa = Math.min(a - 12, carta.tipo === 'caminho' || carta.tipo === 'pacto' ? 76 : 104);
    const meio = 6 + casa / 2; // centro do quadro do ícone, que pode ser mais baixo que a linha
    const tx = casa + (!carta.peca ? 14 : a > 100 ? 24 : 18); // onde começa o texto, dentro da linha
    const lt = l - tx - 8;
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const itens = [g, ...(carta.peca ? [casaDePeca(this, 6, 6, casa, carta.peca.raridade, { escala: a > 100 ? 2 : 1 })] : [])];
    itens.push(this.add.image(meio, carta.peca ? meio - (a > 100 ? 4 : 2) : meio, 'arte', d.icone).setScale(a > 100 ? 4 : baixa ? 1 : 2));
    itens.push(texto(this, tx, baixa ? 1 : 0, d.nome, { escala: baixa ? 1 : 2, cor: carta.peca || carta.tipo === 'fusao' ? d.cor : PEDRA.texto }));
    itens.push(texto(this, carta.peca ? 13 : 9, carta.peca ? 11 : 6, String(i + 1), { cor: PEDRA.fraco, contorno: Boolean(carta.peca) }).setVisible(this.cartas.length > 1));
    // Corpo: frases e números, linha por linha.
    let yt = baixa ? 13 : 23;
    const frase = (t, cor, largura = lt) => { for (const parte of quebrar(t, largura)) { itens.push(texto(this, tx, yt, parte, { cor })); yt += 11; } };
    const mudou = this.tecnica || this.reliquia || this.peca || this.traco || this.emblema ? [] : mudancasDaCarta(carta, estado);
    if (carta.peca) {
      frase(d.linhas.join(', '), PEDRA.sobe);
      if (d.preco) frase(d.preco, PEDRA.cai, lt - 50);
    } else if (carta.tipo === 'caminho') { frase(d.linhas[0], PEDRA.texto); yt += 3; }
    else if (d.linhas.length && (carta.tipo !== 'poder' || !mudou.length)) frase(d.linhas.join(' '), PEDRA.texto);
    for (const pedacos of emLinhas(mudou, lt)) { for (const p of pedacos) itens.push(texto(this, tx + p.x, yt, p.t, { cor: PAPEIS[p.papel] })); yt += 11; }
    // Pé da linha: o que ela é, à esquerda; aonde ela leva, à direita.
    const pe = a - 15;
    const gasta = gastaDoAlvo(carta, estado);
    const herda = carta.tipo === 'fusao' && nomesDasHerancas(estado, carta.id);
    const [destino] = destinosDaCarta(carta, estado);
    if (carta.peca) {
      itens.push(...estrelas(this, l - 12, a > 100 ? pe - 8 : 12, d.estrelas, d.cor, 8), texto(this, l - 8, pe, d.raridade, { origem: 1, cor: d.cor }));
      const { dono } = MODELOS[carta.id];
      if (dono && !d.preco) itens.push(texto(this, tx, pe, `Só ${HEROIS[dono].nome} veste`, { cor: HEROIS[dono].cor }));
      else if (dono) itens.push(texto(this, l - 8, pe - 12, `Só ${HEROIS[dono].nome} veste`, { origem: 1, cor: HEROIS[dono].cor }));
    } else if (d.preco || gasta) itens.push(texto(this, tx, pe, d.preco || `Gasta ${PODERES[gasta].elemento}, do seu alvo`, { cor: PEDRA.cai }));
    else if (!this.traco) itens.push(texto(this, tx, pe, carta.tipo === 'caminho' ? `Na fusão: ${HERANCAS[carta.id].curto}` : herda ? `Herda ${herda}` : d.selo, { cor: this.reliquia ? PEDRA.fraco : PEDRA.ouro }));
    // A magia que volta ao nível 3 retoma o caminho desta subida: nessa carta, é isso que importa saber.
    const volta = carta.tipo === 'poder' && carta.nivel === NIVEL_DO_CAMINHO && CAMINHOS[carta.id]?.[estado.caminhos[carta.id]];
    if (volta) itens.push(texto(this, l - 8, pe, `Volta como ${volta.nome}`, { origem: 1, cor: PEDRA.texto }));
    else if (destino) itens.push(texto(this, l - 8, pe, `rumo a ${FUSOES[destino.id].nome}`, { origem: 1, cor: levaAoAlvo(carta, estado) ? PEDRA.mana : d.cor }));
    else if (carta.tipo === 'tecnica') {
      // A forma final pede a magia do mesmo elemento: acesa, se ela já está com você.
      const { elemento, cor } = PODERES[d.magia];
      itens.push(texto(this, l - 8, pe, `Forma final com ${elemento}`, { origem: 1, cor: elementosDaBuild(estado).has(d.magia) ? cor : PEDRA.fraco }));
    } else if (carta.tipo === 'poder' && carta.nivel === 1) itens.push(texto(this, l - 8, pe, dicaDeFusao(carta, estado)?.texto ?? '', { origem: 1, cor: PEDRA.fraco }));
    if (levaAoAlvo(carta, estado)) itens.push(this.add.image(casa - 1, 13, 'arte', 'estrela').setTint(PEDRA.mana));
    // Qual magia rompe: o ícone dela fica preso no canto da casa.
    if (carta.tipo === 'ruptura') itens.push(this.add.image(casa - 6, casa - 6, 'arte', dadosDoPoder(carta.magia).icone), ...this.asDuas(carta, l - 8));
    c.add(itens);
    const area = this.add.zone(x, y, l, a).setOrigin(0).setInteractive({ useHandCursor: true });
    area.on('pointermove', () => { if (i !== this.foco) this.focar(i); });
    area.on('pointerdown', () => { this.focar(i); this.escolher(i); });
    this.grupo.push(c, area);
    c.x = x + 7;
    this.tweens.add({ targets: c, x, duration: 160, delay: i * 40, ease: 'Back.out' });
    const cor = carta.tipo === 'fusao' ? PEDRA.ouro : d.cor;
    const pintar = (foco) => {
      g.clear();
      ret(g, 0, 0, l, a, foco || carta.tipo === 'fusao' ? cor : PEDRA.junta);
      ret(g, 1, 1, l - 2, a - 2, foco || carta.tipo === 'fusao' ? fundoDaCor(cor) : PEDRA.faixa);
      if (!carta.peca) vaga(g, 6, 6, casa, cor, fundoDaCor(cor));
      if (carta.tipo === 'ruptura') { rachar(g, 6, 6, casa, cor); vaga(g, casa - 17, casa - 17, 22, dadosDoPoder(carta.magia).cor); }
    };
    return { ...q, pintar };
  }

  /** No alto da linha, à direita, as duas Rupturas que a magia terá: uma linha de cristais para cada. Quem ficaria só com uma não mostra nada. */
  asDuas(carta, fim) {
    const ficam = rupturasDe(this.jogo.estado, carta.magia).map((r) => (r.id === carta.id ? carta : r));
    if (!ficam.includes(carta)) ficam.push(carta);
    if (ficam.length < 2) return [];
    const g = this.add.graphics();
    ficam.forEach((r, i) => { for (let k = 0; k < r.nivel; k++) cristal(g, fim - (r.nivel - k) * 6, 6 + i * 11, RUPTURAS[r.id].cor); });
    return [g, ...ficam.map((r, i) => texto(this, fim - r.nivel * 6 - 4, 2 + i * 11, RUPTURAS[r.id].nome, { origem: 1, cor: r === carta ? PEDRA.sobe : PEDRA.fraco }))];
  }

  /** Tudo funciona por tecla e por clique. */
  montarBotoes() {
    const { estado } = this.jogo;
    const novo = (x, l, dados, acao) => {
      const b = botao(this, x, 295, l, { a: 22, ...dados });
      const area = this.add.zone(x, 295, l, 26).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', acao);
      this.grupo.push(...b.partes, area);
      return b;
    };
    this.botoes = null;
    novo(10, this.peca ? 112 : 146, { tecla: 'G', nome: 'Grimório' }, () => this.abrirGrimorio());
    if (this.nova) { novo(210, 220, { tecla: 'Esc', nome: 'Ficar com as que tenho', tom: 'azul' }, () => this.recusar()); return; }
    if (this.pacto) { novo(210, 220, { tecla: 'Esc', nome: 'Recusar', tom: 'azul' }, () => this.recusar()); return; }
    if (!this.deNivel) return;
    const trocas = estado.sorteios + (estado.sorteioGratis ? 1 : 0);
    const livre = estado.primeiraLivre; // Página Aberta: na primeira escolha não se gasta nada
    this.botoes = {
      banir: this.inicial ? null : novo(178, 88, { tecla: 'B', nome: 'Banir', conta: String(estado.banimentos) }, () => this.banirFoco()),
      seguir: this.inicial ? null : novo(273, 90, { tecla: 'F', nome: 'Seguir' }, () => this.perseguir()),
      trocar: novo(this.inicial ? 260 : 370, this.inicial ? 120 : livre ? 104 : 88, { tecla: 'R', nome: livre ? 'Trocar grátis' : 'Trocar', conta: livre ? '' : String(trocas) }, () => this.novoSorteio()),
    };
  }

  acertarBotoes() {
    if (!this.botoes) return;
    const { estado } = this.jogo;
    const carta = this.cartas[this.foco];
    const [d] = destinosDaCarta(carta, estado);
    const { banir, seguir, trocar } = this.botoes;
    const por = (b, vale, tom, nome = b?.nome) => { if (b) { b.tom = vale ? tom : 'apagado'; b.nome = nome; b.pintar(false); } };
    por(banir, podeBanir(carta, estado), 'vermelho');
    por(seguir, Boolean(d), 'ouro', d && d.id === alvoAtual(estado) ? 'Largar' : 'Seguir');
    por(trocar, podeSortear(estado) && !this.soPremios, 'azul');
  }

  focar(i) {
    const total = this.cartas.length;
    const novo = (i + total) % total;
    if (this.foco !== undefined && novo !== this.foco) tocar('menu');
    this.foco = novo;
    this.linhas.forEach((q, k) => q.pintar(k === novo));
    this.cantos.em(this.linhas[novo]);
    this.acertarBotoes();
    for (const o of this.lados) o.destroy();
    this.lados = [];
    this.piscam = [];
    const carta = this.cartas[novo];
    if (this.peca) { this.raios.pintar([RARIDADES[carta.peca.raridade].cor, 0xffe7a0]); this.detalharPeca(carta.peca); return; }
    const g = this.add.graphics();
    this.lados.push(g);
    this.comVoce(g, carta);
    this.atributos(g, carta);
  }

  /** Coluna da esquerda: as suas magias pelo nome, as relíquias e, embaixo, aonde a carta em foco leva. */
  comVoce(g, carta) {
    const { estado } = this.jogo;
    const t = (x, y, conteudo, dados = {}) => { const o = texto(this, x, y, conteudo, dados); this.lados.push(o); return o; };
    const icone = (x, y, quadro, alfa = 1) => this.lados.push(this.add.image(x, y, 'arte', quadro).setAlpha(alfa));
    const acende = this.add.graphics(); // o que a carta em foco traz pisca aqui
    this.lados.push(painelDePedra(this, g, 10, TOPO, 146, 246, 'Com você'));
    const poderes = Object.entries(estado.poderes);
    const casas = Math.max(poderes.length, espacosDePoder(estado));
    const passo = casas > 4 ? 19 : 22;
    const nova = carta.tipo === 'poder' && !estado.poderes[carta.id] ? carta.id : null;
    for (let i = 0; i < casas; i++) {
      const y = 63 + i * passo;
      const a = passo - 1;
      const [id = i === poderes.length ? nova : null, nivel = 0] = poderes[i] ?? [];
      if (!id) {
        vaga(g, 19, y + (a - 17) / 2, 17, PEDRA.junta, PEDRA.funda);
        t(41, y + a / 2 - 7, 'Espaço livre', { cor: PEDRA.pedra });
        continue;
      }
      const d = comForma(estado, id, dadosDoPoder(id));
      const rompe = carta.tipo === 'ruptura' && carta.magia === id;
      const muda = rompe || (carta.tipo === 'poder' && carta.id === id) || (carta.tipo === 'fusao' && FUSOES[carta.id].par.includes(id));
      ret(g, 16, y, 134, a, muda ? PEDRA.aceso : PEDRA.faixa);
      ret(g, 16, y, 2, a, muda ? PEDRA.sobe : d.cor);
      icone(28, y + a / 2, d.icone, nivel ? 1 : 0.55);
      t(41, y - (casas > 4 ? 2 : 1), d.nome, { cor: d.cor });
      const maximo = FUSOES[id] ? NIVEL_MAX_FUSAO : NIVEL_MAX_PODER;
      const yt = y + a - (casas > 4 ? 6 : 7);
      const fim = trilha(g, 41, yt, nivel, maximo);
      if (carta.tipo === 'poder' && carta.id === id && nivel < maximo) blocoDaTrilha(acende, 41, yt, nivel, maximo);
      // Os cristais da primeira Ruptura e, depois de um vão, os da segunda. Os que a carta em foco traz piscam.
      let xc = fim;
      const [r = null, outra = null] = rupturasDe(estado, id);
      for (const [tem, sobe] of [[r, rompe && !carta.segunda], [outra, rompe && carta.segunda]]) {
        const quantos = sobe ? carta.nivel : tem?.nivel ?? 0;
        const cor = RUPTURAS[tem?.id ?? carta.id]?.cor;
        for (let k = 0; k < quantos; k++) cristal(k < (tem?.nivel ?? 0) ? g : acende, xc + k * 6, yt - 2, cor);
        xc += quantos * 6 + 4;
      }
    }
    const y0 = 63 + casas * passo + 2;
    t(20, y0 + 3, 'Relíquias', { cor: PEDRA.fraco });
    const reliquias = Object.keys(estado.reliquias);
    for (let i = 0; i < LIMITE_DE_RELIQUIAS; i++) {
      const x = 69 + i * 20;
      const r = RELIQUIAS[reliquias[i]];
      if (r) { vaga(g, x, y0, 19, r.cor, fundoDaCor(r.cor), 20); icone(x + 9, y0 + 10, r.icone); } else { ret(g, x, y0, 19, 20, PEDRA.funda); ret(g, x + 8, y0 + 9, 3, 3, PEDRA.junta); }
    }
    const y1 = y0 + 23;
    ret(g, 14, y1, 138, 280 - y1, PEDRA.funda);
    ret(g, 14, y1, 138, 1, PEDRA.junta);
    if (carta.tipo === 'ruptura') this.queRompe(g, carta, t, y1);
    else this.fusaoAdiante(g, acende, carta, t, icone, y1);
    // Por último, para piscar por cima de tudo.
    this.children.bringToTop(acende);
    this.lados.push(acende);
    this.piscam.push(acende);
  }

  /** A fusão para onde a carta em foco leva: os dois elementos, quanto falta e o que ela faz. */
  fusaoAdiante(g, acende, carta, t, icone, y1) {
    const { estado } = this.jogo;
    const alvo = alvoAtual(estado);
    const id = carta.tipo === 'fusao' ? carta.id : destinosDaCarta(carta, estado)[0]?.id ?? alvo ?? fusoesPossiveis(estado)[0]?.id;
    if (!id) {
      t(20, y1 + 5, 'Fusões', { cor: PEDRA.ouro });
      quebrar('Duas magias no nível 5 se unem numa só, bem mais forte.', 124).forEach((s, i) => t(20, y1 + 21 + i * 12, s, { cor: PEDRA.fraco }));
      return;
    }
    const f = FUSOES[id];
    vaga(g, 20, y1 + 5, 24, f.cor ?? PEDRA.ouro, fundoDaCor(f.cor ?? PEDRA.ouro));
    icone(32, y1 + 17, f.icone);
    t(49, y1 + 2, id === alvo ? 'Seu alvo' : carta.tipo === 'fusao' ? 'Esta fusão' : 'Fusão mais perto', { cor: id === alvo ? PEDRA.mana : PEDRA.ouro });
    t(49, y1 + 15, f.nome);
    const c = caminho(estado, id);
    let falta = c.falta;
    c.partes.forEach((p, i) => {
      const y = y1 + 31 + i * 13;
      t(20, y, PODERES[p.elemento].elemento, { cor: PODERES[p.elemento].cor });
      const ganha = carta.tipo === 'poder' && carta.id === p.elemento && p.nivel < p.pede;
      if (ganha) falta--;
      for (let q = 0; q < p.pede; q++) {
        const x = 76 + q * 14;
        ret(g, x, y + 5, 12, 4, q < p.nivel ? PODERES[p.elemento].cor : PEDRA.junta);
        if (ganha && q === p.nivel) ret(acende, x, y + 5, 12, 4, 0xffffff);
      }
    });
    const niveis = falta === 1 ? 'falta 1 nível' : `faltam ${falta} níveis`;
    const frase = falta === 0 ? (carta.tipo !== 'fusao' && c.falta ? 'Com esta, fica pronta' : 'Pronta para fundir') : falta < c.falta ? `Com esta, ${niveis}` : niveis[0].toUpperCase() + niveis.slice(1);
    t(20, y1 + 58, frase, { cor: falta ? PEDRA.texto : PEDRA.sobe });
    if (carta.tipo === 'fusao') return; // a carta já conta o que ela faz
    const linhas = quebrar(f.resumo, 126);
    linhas.slice(0, 2).forEach((s, i) => t(20, y1 + 71 + i * 11, i && linhas.length > 2 ? `${s.replace(/[.,:;]$/, '')}...` : s, { cor: PEDRA.fraco }));
  }

  /** No lugar da fusão, o que cada nível desta Ruptura dá. Os que você já tem ficam na cor dela; o da carta, em verde. */
  queRompe(g, carta, t, y1) {
    const { nome, mostra, rotulo, cor } = RUPTURAS[carta.id];
    const valores = valoresDe(carta); // a segunda tem os números dela
    const ja = rupturaDe(this.jogo.estado, carta.magia);
    t(20, y1 + 4, `Ruptura: ${nome}`, { cor });
    t(20, y1 + 17, rotulo);
    const l = Math.floor(126 / valores.length) - 2;
    valores.forEach((v, i) => {
      const x = 20 + i * (l + 2);
      const agora = i + 1 === carta.nivel;
      const antes = i + 1 < carta.nivel;
      vaga(g, x, y1 + 35, l, agora ? PEDRA.sobe : antes ? cor : PEDRA.junta, agora ? 0x1f4030 : PEDRA.ardosia, 42);
      for (let k = 0; k <= i; k++) cristal(g, Math.round(x + l / 2 - (i + 1) * 3) + k * 6, y1 + 41, cor, antes || agora);
      t(x + l / 2, y1 + 56, mostra(v), { origem: 0.5, cor: agora ? PEDRA.sobe : antes ? PEDRA.texto : PEDRA.fraco });
    });
    t(20, y1 + 80, carta.segunda && ja ? `Soma com ${RUPTURAS[ja.id].nome}` : 'Vale para uma magia só', { cor: PEDRA.fraco });
  }

  /** Coluna da direita: os atributos e, em verde ou vermelho, como eles ficam com a carta. */
  atributos(g, carta) {
    const { estado } = this.jogo;
    this.lados.push(painelDePedra(this, g, 484, TOPO, 146, 214, 'Atributos'));
    const depois = fichaCom(carta, estado);
    fichaDeAtributos(estado).forEach((a, i) => {
      const y = 66 + i * 18;
      if (i % 2 === 0) ret(g, 490, y - 2, 134, 17, PEDRA.faixa);
      const d = depois[i];
      const muda = d.texto !== a.texto;
      const valor = texto(this, 618, y, d.texto, { origem: 1, cor: !muda ? PEDRA.texto : d.bom >= a.bom ? PEDRA.sobe : PEDRA.cai });
      this.lados.push(valor, texto(this, 496, y, a.nome, { cor: PEDRA.fraco }));
      if (muda) this.lados.push(texto(this, 618 - valor.width - 4, y, `${a.texto} →`, { origem: 1, cor: PEDRA.fraco }));
    });
  }

  /** Embaixo das peças: a que está equipada hoje e o que os efeitos da peça em foco fazem. */
  detalharPeca(peca) {
    const { x, y, l, a } = this.caixa;
    const g = this.add.graphics();
    ret(g, x, y, l, a, PEDRA.funda, 0.8);
    this.lados.push(g);
    const linhas = [];
    const frase = (t, cor) => { for (const s of quebrar(t, l - 16)) linhas.push([s, cor]); };
    const { espaco, dono } = MODELOS[peca.modelo];
    const { heroi } = this.jogo.estado;
    const veste = equipadas(carregar().colecao, heroi);
    const atual = veste.find((q) => MODELOS[q.modelo].espaco === espaco && q.n !== peca.n);
    // Quanto do conjunto você teria vestindo a peça em foco.
    this.lado.setText(dono ? `Com ela: ${descreverConjunto(heroi, conjuntoDe([...veste.filter((q) => MODELOS[q.modelo].espaco !== espaco), peca])).conta}` : '');
    if (this.cartas.length > 1) frase(atual ? `Com você agora: ${MODELOS[atual.modelo].nome}, ${descreverPeca(atual).selo}` : 'Nada equipado neste espaço', PEDRA.fraco);
    for (const dom of descreverPeca(peca).dons) frase(dom.texto, RARIDADES[peca.raridade].cor);
    // As Míticas de nascença têm mais a dizer: as linhas se juntam um pouco para caber na caixa.
    const passo = Math.min(11, Math.floor((a - 1) / linhas.length));
    linhas.forEach(([s, cor], i) => this.lados.push(texto(this, x + 8, y + (passo < 11 ? 0 : 3) + i * passo, s, { cor })));
  }

  /** Marca ou solta, como alvo, a fusão que a carta em foco mostra primeiro. */
  perseguir() {
    if (!this.deNivel) return;
    const [d] = destinosDaCarta(this.cartas[this.foco], this.jogo.estado);
    if (!d) return;
    marcarAlvo(this.jogo.estado, d.id);
    tocar('carta');
    this.remontar();
  }

  /** Refaz as mesmas cartas, mantendo o foco. */
  remontar() {
    const { foco } = this;
    this.montar();
    this.focar(foco);
  }

  abrirGrimorio() {
    this.events.once(Phaser.Scenes.Events.RESUME, () => this.remontar());
    this.scene.launch('Grimorio', { volta: 'Cartas', jogo: this.jogo }).pause();
  }

  novoSorteio() {
    if (performance.now() < this.pronto || !this.deNivel || this.soPremios || !gastarSorteio(this.jogo.estado)) return;
    this.novas = this.inicial ? null : sortearDeNovo(this.jogo.estado, this.sorte('troca'));
    this.distribuir();
    this.novas = null;
  }

  /** A carta em foco sai do sorteio até o fim da partida, e outra ocupa o lugar dela. */
  banirFoco() {
    if (performance.now() < this.pronto || this.inicial || !this.deNivel) return;
    if (!podeBanir(this.cartas[this.foco], this.jogo.estado)) return; // pedir em vão não gasta a sorte do dia
    banirCarta(this.jogo.estado, this.cartas, this.foco, this.sorte('banir'));
    tocar('banir');
    this.clarao(120, 90, 20, 30);
    if (this.soPremios || this.cartas.every((c) => c.tipo === 'brilho' || c.id === 'brilho')) { this.seguir(); return; } // não sobrou o que escolher
    this.pronto = performance.now() + PROTECAO;
    this.montar();
  }

  escolher(i) {
    if (performance.now() < this.pronto || !this.cartas[i]) return;
    const { jogo } = this;
    const carta = this.cartas[i];
    if (this.peca) { this.escolherPeca(i); return; }
    if (this.reliquia) { this.escolherReliquia(carta); return; }
    aplicarCarta(jogo.estado, carta);
    const junto = this.deNivel && !this.inicial ? levarRecusada(jogo.estado, this.cartas, i, this.sorte('recusada')) : null;
    if (junto) jogo.recadear(`${descreverCarta(junto).nome} veio junto`);
    if (this.deNivel) jogo.estado.primeiraLivre = false;
    if (this.inicial) this.comecar(carta);
    jogo.recalcular();
    tocar(this.pacto ? 'pacto' : this.bigorna ? 'bigornaBate' : carta.tipo === 'ruptura' ? 'ruptura' : 'carta');
    if (this.pacto) jogo.pactosPendentes--;
    if (this.bigorna) jogo.bigornasPendentes--;
    if (this.deNivel && !this.inicial) jogo.niveisPendentes--;
    if (carta.tipo === 'fusao') {
      const nova = registrarFusao(carta.id);
      if (nova) jogo.estado.novidades++;
      jogo.guardar();
      this.pronto = Infinity;
      this.scene.start('Fusao', { jogo, id: carta.id, nova });
      return;
    }
    if (this.inicial) { if (this.mais) { this.distribuir(); return; } this.inicial = false; }
    this.seguir();
  }

  /** Depois do primeiro poder: nível 2 e, no Lendário, um segundo poder, com as Luvas de Aprendiz. */
  comecar(carta) {
    const { estado } = this.jogo;
    const { aprendiz } = estado.equipamento.efeitos;
    const primeiro = Object.keys(estado.poderes).length === 1;
    if (aprendiz && primeiro) estado.poderes[carta.id] = 2;
    this.mais = Boolean(aprendiz?.segunda) && primeiro;
  }

  escolherReliquia(carta) {
    const { jogo } = this;
    if (!this.nova && cheia(jogo.estado)) { this.nova = carta; tocar('menu'); this.distribuir(); return; }
    if (this.nova) guardarReliquia(jogo.estado, this.nova.id, carta.id);
    else guardarReliquia(jogo.estado, carta.id);
    this.concluirReliquia();
  }

  /** Só dá para recusar um pacto ou a troca de relíquia. */
  recusar() {
    if (performance.now() < this.pronto) return;
    if (this.pacto) { this.jogo.pactosPendentes--; tocar('menu'); this.seguir(); } else if (this.nova) this.concluirReliquia();
  }

  concluirReliquia() {
    this.nova = null;
    this.jogo.reliquiasPendentes--;
    tocar('carta');
    this.seguir();
  }

  seguir() {
    this.jogo.resolverNiveis?.(); // um nível sem escolha de verdade não abre outra tela
    this.jogo.guardar(); // antes da próxima carta: o que já foi escolhido não volta
    if (this.jogo.temEscolha) { this.distribuir(); return; }
    this.pronto = Infinity; // a tela só fecha no próximo quadro: um segundo toque até lá não escolhe de novo
    this.scene.stop();
    this.scene.resume('Jogo');
  }
}
