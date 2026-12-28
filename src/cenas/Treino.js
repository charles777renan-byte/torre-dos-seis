import { DESPERTAS } from '../dados/despertas.js';
import { comForma, desperta, despertarNaSala } from '../sistemas/despertas.js';
import { larguraDe } from '../arte/fonte.js';
import { PACTOS, LIMITE_DE_PACTOS } from '../dados/pactos.js';
import { HEROIS, JOGAVEIS } from '../dados/herois.js';
import { GOLPES, nivelDoGolpe } from '../dados/golpes.js';
import { ESPECIAIS, especiaisDe, especialDe } from '../dados/especiais.js';
import { PODERES, ELEMENTOS } from '../dados/poderes.js';
import { FUSOES } from '../dados/fusoes.js';
import { grausAdiante, modelosDe } from '../sistemas/equipamentos.js';
import { TECNICAS, NIVEL_MAX_TECNICA } from '../dados/tecnicas.js';
import { caminhoDaForma, formaFinal, nivelDaTecnica } from '../sistemas/tecnicas.js';
import { TRACOS } from '../dados/tracos.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { AMULETOS, NIVEL_MAX_AMULETO } from '../dados/amuletos.js';
import { ANDARES, BLOCOS, blocoCompleto } from '../dados/andares/index.js';
import { EVENTOS } from '../dados/eventos.js';
import { CHEFES } from '../dados/chefes.js';
import { INIMIGOS } from '../dados/inimigos.js';
import { TIPOS_DE_INIMIGO, tipoDoInimigo } from '../dados/marcas.js';
import { RUPTURAS, LUME, BRILHO } from '../dados/rupturas.js';
import { SEGUNDA } from '../dados/bigorna.js';
import { nomesDasRupturas, textoDaRuptura, valorDaRuptura } from '../sistemas/relatorio.js';
import { maximoDaRuptura, rupturaCom, rupturaDe } from '../sistemas/rupturas.js';
import { COR_DO_BRILHO, COR_DO_LUME, marcasDaRuptura } from './Interface.js';
import { MAGIAS_NO_TREINO, alternar, fusoesProntas, girarAmuleto, girarCaminho, girarMagia, herdeirasDe, girarTecnica, nivelMaximo, prepararFormas, PECAS_NO_TREINO, RARAS_NO_TREINO, girarRaras, COMECOS, FASES, LUMES_NO_TREINO, BRILHOS_NO_TREINO, andarDaSala, girarBrilho, girarLume, quemRompeu } from '../sistemas/treino.js';
import { dadosDoPoder, valoresAtuais } from '../sistemas/cartas.js';
import { CAMINHOS } from '../dados/caminhos.js';
import { HERANCAS } from '../dados/herancas.js';
import { curtoDasHerancas } from '../sistemas/herancas.js';
import { caminhoDe } from '../sistemas/caminhos.js';
import { SKINS } from '../dados/skins.js';
import { MORADORES, PRATOS, PRONTOS } from '../dados/vila.js';
import { vilaNova } from '../sistemas/vila.js';
import { carregar, ensaiar, mudarColecao, vestir } from '../sistemas/salvamento.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { tocar } from '../sistemas/som.js';
import { texto, milhar } from './ui.js';
import { PEDRA, ret, painelDePedra, vaga, pontos, botao, navegar, fundoDaCor } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const MOEDAS_DE_MENTIRA = 9999;
const ESCUDO = { quadro: 'broquel_l0', x: 14, y: 6 }; // é uma imagem à parte: sem ela, o Escudeiro da lista viria de mãos vazias
const ABAS = ['Herói', 'Magias', 'Build', 'Torre', 'Inimigos', 'Vila'];
const NIVEIS = [1, 5, 10, 16, 24, 40, 60];
const RITMOS = [[0.25, '25%'], [0.5, '50%'], [1, 'Normal'], [2, 'Dobro']];
const MOMENTOS = [[0, 'Começo'], [120, '2 min'], [170, 'Antes do evento'], [285, 'Antes do chefe']];

/** Painel do modo de testes. A luta espera parada enquanto ele está aberto; cada clique vale na hora. */
export class Treino extends Phaser.Scene {
  constructor() { super('Treino'); }

  create({ jogo, aba = 0, foco = null, frase = '' }) {
    Object.assign(this, { jogo, aba, treino: jogo.treino, itens: [] });
    const { width, height } = TELA;
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.88).setOrigin(0);
    this.g = this.add.graphics();
    ABAS.forEach((nome, i) => this.itens.push(botao(this, 12 + i * 82, 8, 77, { a: 21, nome, tom: i === aba ? 'ouro' : 'pedra', aba: true, sobre: '', usar: () => this.refazer({ aba: i, foco: i }) })));
    this.itens.push(botao(this, 512, 8, 116, { a: 21, tecla: 'T', nome: 'Voltar', tom: 'azul', sobre: 'Volta para a luta.', usar: () => this.voltar() }));
    painelDePedra(this, this.g, 10, 40, 620, 266);
    [this.heroi, this.magias, this.build, this.torre, this.inimigos, this.aldeia][aba].call(this);
    ret(this.g, 10, 314, 620, 38, PEDRA.funda);
    ret(this.g, 10, 314, 3, 38, PEDRA.panoLuz);
    this.nome = texto(this, 22, 316, '', { cor: PEDRA.ouro });
    this.sobre = texto(this, 22, 329, '', { largura: 600, cor: PEDRA.texto });
    const nav = navegar(this, this.itens, { inicial: Math.min(foco ?? aba, this.itens.length - 1), aoFocar: (q) => this.explicar(q) });
    this.nav = nav;
    if (frase) { this.nome.setText(frase); this.sobre.setText(''); }
    aoTeclar(this, { ...nav.teclas, Escape: () => this.voltar(), KeyT: () => this.voltar(), Tab: () => this.refazer({ aba: (aba + 1) % ABAS.length, foco: (aba + 1) % ABAS.length }) });
  }

  /** Desenha tudo de novo no mesmo lugar, com a frase do que acabou de acontecer. */
  refazer(dados) {
    tocar('menu');
    this.scene.restart({ jogo: this.jogo, aba: this.aba, foco: this.nav.foco, ...dados });
  }

  fazer(acao) { return () => { const frase = acao(); if (frase !== null) this.refazer({ frase }); }; }

  explicar(q) {
    this.nome.setText(q.titulo ?? (q.aba ? '' : q.nome));
    this.sobre.setText(q.sobre ?? '');
  }

  voltar() {
    tocar('menu');
    this.scene.stop();
    this.scene.resume('Jogo');
  }

  /** Recomeça a sala com outra pessoa, outra habilidade ou outras peças; o resto continua igual. */
  recomecar(muda) {
    tocar('confirmar');
    const foto = this.treino.foto();
    this.scene.start('Jogo', { treino: { ...foto, ...muda, ajustes: { ...foto.ajustes, ...muda.ajustes } } });
    return null;
  }

  // ---------- Peças do painel ----------

  rotulo(x, y, nome) { texto(this, x, y, nome, { cor: PEDRA.ouro }); }

  bloco(x, y, l, nome, sobre, acao, { tom = 'pedra', titulo } = {}) {
    this.itens.push(botao(this, x, y, l, { a: 21, nome, tom, titulo, sobre, usar: this.fazer(acao) }));
  }

  /** Liga e desliga. Ligado fica azul e diz "sim", para não depender só da cor. */
  chave(x, y, l, campo, nome, sobre, inverso = false) {
    const { ajustes } = this.treino;
    const sim = inverso ? !ajustes[campo] : ajustes[campo];
    this.bloco(x, y, l, `${nome}: ${sim ? 'sim' : 'não'}`, sobre, () => { ajustes[campo] = !ajustes[campo]; return `${nome}: ${sim ? 'não' : 'sim'}.`; }, { tom: sim ? 'azul' : 'pedra', titulo: nome });
  }

  /** Casa com ícone. "nivel" e "maximo" desenham os tracinhos embaixo. */
  casa(x, y, l, a, d, { ligada = false, nivel = 0, maximo = 0, escala = 1, corte = 0, ruptura = null, naMao = null, titulo = d.nome, sobre = d.resumo ?? d.texto, acao }) {
    const g = this.add.graphics();
    const cor = d.cor ?? PEDRA.clara;
    const icone = this.add.image(x + l / 2, y + (maximo ? (a - 5) / 2 : a / 2), 'arte', d.icone).setScale(escala).setAlpha(ligada || corte ? 1 : 0.5);
    // Desenhos grandes encolhem para caber na casa.
    if (corte) icone.setScale(Math.min(1.5, corte / Math.max(icone.width, icone.height)));
    if (naMao) this.add.image(icone.x + naMao.x * icone.scaleX, icone.y + naMao.y * icone.scaleY, 'arte', naMao.quadro).setScale(icone.scaleX);
    this.itens.push({
      x, y, l, a, dentro: 2, titulo, sobre, usar: this.fazer(acao),
      pintar: (foco) => {
        g.clear();
        vaga(g, x, y, l, ligada ? cor : PEDRA.junta, foco ? PEDRA.aceso : ligada ? fundoDaCor(cor) : PEDRA.funda, a);
        if (maximo) pontos(g, x + (l - maximo * 5 + 1) / 2, y + a - 6, nivel, maximo, PEDRA.ouro, 3, 3);
        if (ruptura) marcasDaRuptura(g, x, y + 1, l, ruptura);
      },
    });
    this.itens.at(-1).pintar(false);
  }

  // ---------- As abas ----------

  heroi() {
    const { jogo, treino } = this;
    const { estado } = jogo;
    this.rotulo(24, 48, 'Quem luta');
    const cada = Math.min(92, Math.floor(298 / JOGAVEIS.length)); // a fileira encolhe com a chegada de cada herói: seis ainda cabem com o nome inteiro
    JOGAVEIS.forEach((id, i) => {
      const h = HEROIS[id];
      this.bloco(24 + i * cada, 63, cada - (cada > 60 ? 6 : 4), h.nome, `Golpe: ${GOLPES[id].nome}. ${GOLPES[id].resumo} Trocar recomeça a sala, com a mesma build.`, () => this.recomecar({ heroi: id, especial: especialDe(id, treino.foto().especial) }), { tom: id === estado.heroi ? 'azul' : 'pedra' });
    });
    this.rotulo(248, 96, 'Aparência');
    this.bloco(248, 120, 68, 'Skins', 'Todas as skins soltas, até as raras, para ver e vestir. Nada disso fica no seu progresso.', () => this.skins(), { tom: 'ouro' });
    this.rotulo(24, 96, 'Habilidade');
    especiaisDe(estado.heroi).forEach((id, i) => this.casa(24 + i * 31, 115, 29, 29, ESPECIAIS[id], { ligada: id === jogo.idEspecial, sobre: `${ESPECIAIS[id].resumo} Trocar recomeça a sala, com a mesma build.`, acao: () => this.recomecar({ especial: id }) }));
    this.rotulo(24, 160, 'Nível');
    NIVEIS.forEach((n, i) => this.bloco(24 + i * 37, 175, 33, String(n), `Muda o dano. O golpe fica no grau ${nivelDoGolpe(n, grausAdiante(estado))}. Você está no nível ${estado.nivel}.`, () => treino.nivel(n), { tom: n === estado.nivel ? 'azul' : 'pedra', titulo: `Nível ${n}` }));
    this.rotulo(24, 208, 'Velocidade do jogo');
    RITMOS.forEach(([r, nome], i) => this.bloco(24 + i * 65, 223, 60, nome, 'Devagar é bom para ver os efeitos; no dobro, para adiantar.', () => { treino.ajustes.ritmo = r; return `Velocidade: ${nome}.`; }, { tom: treino.ajustes.ritmo === r ? 'azul' : 'pedra' }));
    this.rotulo(24, 254, 'Conquistas');
    this.bloco(24, 269, 138, 'Abrir a lista', 'Uma lista só desta sala, com cinco prêmios para experimentar. Nada dela é salvo.', () => this.conquistas(), { titulo: 'Lista de conquistas' });
    this.chave(170, 269, 138, 'contar', 'Contar aqui', 'O que você fizer na sala conta para a lista dela, e o aviso aparece na luta.');
    this.rotulo(330, 48, 'Regras');
    const l = 284;
    this.chave(330, 63, l, 'imortal', 'Não cair', 'Quando a vida acaba, ela volta cheia. Desligado, você cai como numa subida.');
    this.chave(330, 91, l, 'pronto', 'Tudo recarregado', 'Esquiva, habilidade e Despertar sempre prontos.');
    this.chave(330, 119, l, 'semCartas', 'Cartas ao subir de nível', 'Ligado, os níveis, emblemas e baús abrem as escolhas, como numa subida.', true);
    const { pecas } = treino.ajustes;
    this.rotulo(330, 152, RARAS_NO_TREINO[pecas] ? `Peças: ${RARAS_NO_TREINO[pecas]}` : 'Peças');
    const temDele = modelosDe(estado.heroi).length > 0;
    const { nome: dono } = HEROIS[estado.heroi];
    // Quem ainda não tem peças próprias luta sem nada: o botão aceso diz isso.
    const escolha = RARAS_NO_TREINO[pecas] ? 'forja' : temDele || pecas === 'minhas' ? pecas : 'nenhuma';
    let px = 330; // cada botão tem a largura do seu nome: os seis enchem a mesma linha
    Object.entries(PECAS_NO_TREINO).filter(([id]) => temDele || ['nenhuma', 'minhas', 'forja'].includes(id)).forEach(([id, nome]) => {
      const pl = larguraDe(nome) + 13;
      const sobre = id === 'nenhuma' ? 'Luta sem equipamento.' : id === 'minhas' ? `O que ${dono} está vestindo no seu progresso.` : id === 'forja' ? `Cada clique troca: as da Forja, as que nascem Míticas e cada Única. Agora vem: ${RARAS_NO_TREINO[girarRaras(pecas)]}.` : `As três peças que só ${dono} veste, ${nome.toLowerCase()}, no nível 1.`;
      this.bloco(px, 167, pl, nome, `${sobre} Mudar recomeça a sala, com a mesma build.`, () => this.recomecar({ ajustes: { pecas: id === 'forja' ? girarRaras(pecas) : id } }), { tom: escolha === id ? 'azul' : 'pedra', titulo: `Peças: ${nome.toLowerCase()}` });
      px += pl + 2;
    });
    this.rotulo(330, 200, 'Agora');
    this.bloco(330, 215, 90, 'Vida cheia', 'Cura tudo.', () => treino.vida(1));
    this.bloco(427, 215, 90, 'Vida em 20%', 'Para testar magias de Sangue e o que age com pouca vida.', () => treino.vida(0.2));
    this.bloco(524, 215, 90, 'Despertar', 'Enche a barra do Despertar.', () => treino.despertar());
    this.rotulo(330, 248, 'Loja');
    this.bloco(330, 263, 138, 'Abrir a loja', `Uma cópia da loja, com ${milhar(MOEDAS_DE_MENTIRA)} moedas de mentira. Nada do que você comprar nela é salvo.`, () => this.loja());
    const { melhorias } = treino.ajustes;
    this.bloco(476, 263, 138, `Melhorias: ${melhorias ? 'sim' : 'não'}`, 'Começa com todas as melhorias da loja no máximo. As trocas e os banimentos aparecem com as cartas ligadas. Mudar recomeça a sala.', () => this.recomecar({ ajustes: { melhorias: !melhorias } }), { tom: melhorias ? 'azul' : 'pedra', titulo: 'Melhorias da loja' });
  }

  /** A loja de verdade, mexendo numa cópia do progresso que some com a sala. */
  loja() {
    tocar('confirmar');
    this.treino.gaveta ??= ensaiar(MOEDAS_DE_MENTIRA);
    return this.abrir('Loja', this.treino.gaveta);
  }

  /** O guarda-roupa com todas as skins soltas, até as raras. */
  skins() {
    tocar('confirmar');
    this.treino.vestiario ??= ensaiar(MOEDAS_DE_MENTIRA, undefined, (p) => { for (const id of Object.keys(SKINS)) p.colecao.skins[id] = 1; for (const id of JOGAVEIS) p.herois[id] = 1; });
    return this.abrir('Skins', this.treino.vestiario, { heroi: this.jogo.estado.heroi });
  }

  /** Abre uma tela sobre uma gaveta da sala. Quem trocou de skin lá dentro volta com ela: a sala recomeça. */
  abrir(cena, guarda, dados = {}) {
    // Cada gaveta abre com o que a sala está usando, mesmo que a skin tenha vindo de outra.
    const { veste } = this.treino;
    mudarColecao((c) => { for (const id of Object.values(veste)) if (id) c.skins[id] = 1; return true; }, guarda);
    for (const h of JOGAVEIS) vestir(h, veste[h] ?? null, guarda);
    const antes = carregar(guarda).colecao.veste;
    this.events.once(Phaser.Scenes.Events.RESUME, () => {
      const agora = carregar(guarda).colecao.veste;
      const trocou = JOGAVEIS.filter((h) => agora[h] !== antes[h]);
      if (trocou.length) this.recomecar({ veste: { ...veste, ...Object.fromEntries(trocou.map((h) => [h, agora[h] ?? null])) } });
    });
    this.scene.launch(cena, { volta: 'Treino', guarda, ...dados }).pause();
    return null;
  }

  /** A Vila de verdade, sobre uma cópia do progresso. "abertas": com quem já dá para trazer de volta em casa; senão, falta só pagar as reformas. */
  visitar(abertas) {
    tocar('confirmar');
    const { treino } = this;
    const qual = abertas ? 'vilaAberta' : 'vilaFechada';
    treino[qual] ??= ensaiar(MOEDAS_DE_MENTIRA, undefined, (p) => { p.vila = { ...vilaNova(), objetos: Object.fromEntries(PRONTOS.map((id) => [id, MORADORES[id].pede])), moradores: abertas ? Object.fromEntries(PRONTOS.map((id) => [id, 1])) : {} };
      // Tudo vencido, para Orin e as irmãs terem o que oferecer. Elas já chegam com a mochila cheia.
      for (const a of ANDARES) p.andares[a.id] ??= 0;
      for (const id of Object.keys(BLOCOS).filter(blocoCompleto)) { p.blocos[id] ??= 0; p.vila.provacoes.venceu[id] = 4; }
      p.vila.expedicao = { andar: 3, onde: 'volta' };
    });
    return this.abrir('Vila', treino[qual]);
  }

  /** A lista de verdade, com o caderno da sala. */
  conquistas() {
    tocar('confirmar');
    return this.abrir('Conquistas', this.treino.conquistas);
  }

  /** Fecha o painel e mostra a fusão nascer. */
  fundir(id) {
    if (!this.treino.fundir(id)) return 'Leve duas magias ao nível máximo: qualquer par se funde.';
    this.scene.stop();
    return null;
  }

  magias() {
    const { treino } = this;
    const { estado } = this.jogo;
    const prontas = fusoesProntas(estado);
    const casa = (tabela, id, x, y, l, a, escala) => {
      const nivel = estado.poderes[id] ?? 0;
      const maximo = nivelMaximo(id);
      const d = comForma(estado, id, tabela[id]);
      const acordou = desperta(estado, id);
      const acorda = nivel === maximo && !acordou && DESPERTAS[id]; // o próximo clique
      const segue = caminhoDe(estado, id);
      if (prontas.includes(id)) {
        this.casa(x, y, l, a, { ...d, cor: PEDRA.ouro }, { ligada: true, escala, titulo: `${d.nome}: pronta para fundir`, sobre: `${d.resumo} Clique para unir as duas magias.`, acao: () => this.fundir(id) });
        return;
      }
      const ruptura = nivel ? rupturaDe(estado, id) : null;
      const rompeu = ruptura && nomesDasRupturas(estado, id);
      this.casa(x, y, l, a, d, {
        ligada: nivel > 0, nivel, maximo, escala, ruptura, titulo: `${d.nome}: ${acordou ? `${FUSOES[id].nome} desperta` : nivel ? `nível ${nivel} de ${maximo}${acorda ? ', o próximo clique desperta' : ''}${segue ? `, caminho ${segue.nome}` : ''}${rompeu ? `. Rompeu com ${rompeu}` : ''}` : 'fora'}`, sobre: acordou ? d.resumo : nivel && FUSOES[id] && curtoDasHerancas(estado, id) ? `${d.resumo} ${curtoDasHerancas(estado, id)}` : `${segue?.texto ?? d.resumo} ${valoresAtuais(id, Math.max(1, nivel), segue)}.`,
        acao: () => {
          if (despertarNaSala(estado, id)) { treino.mudou(); return `${d.nome} despertou: ${DESPERTAS[id].nome}.`; }
          const novo = girarMagia(estado, id);
          treino.mudou();
          return novo === null ? `Já são ${MAGIAS_NO_TREINO} magias. Tire uma antes.` : novo ? `${d.nome} no nível ${novo}.` : `${d.nome} saiu.`;
        },
      });
    };
    this.rotulo(24, 47, 'Magias');
    texto(this, 616, 47, 'Cada clique sobe um nível. Trinta fusões despertam depois do máximo.', { origem: 1, cor: PEDRA.fraco });
    ELEMENTOS.forEach((id, i) => casa(PODERES, id, 24 + i * 60, 62, 52, 46, 2));
    // Embaixo de cada magia, os dois caminhos dela.
    ELEMENTOS.forEach((magia, i) => Object.entries(CAMINHOS[magia]).forEach(([id, c], k) => {
      // Se a magia já virou fusão, o caminho dela troca só a herança.
      const filhas = estado.poderes[magia] ? [] : herdeirasDe(estado, magia);
      const segue = caminhoDe(estado, magia) === c || (filhas.length > 0 && estado.caminhos[magia] === id);
      this.casa(24 + i * 60 + k * 27, 110, 25, 21, c, {
        ligada: segue, titulo: `${c.nome}, caminho de ${PODERES[magia].elemento}${segue ? ': você está nele' : ''}`, sobre: `${filhas.length ? '' : `${c.resumo} `}Na fusão: ${HERANCAS[id].texto} ${segue ? 'Clique para sair dele.' : filhas.length ? `Muda ${FUSOES[filhas[0]].nome}${filhas.length > 1 ? ' e as outras' : ''}.` : ''}`,
        acao: () => {
          const pos = girarCaminho(estado, magia, id);
          treino.mudou();
          if (filhas.length) return pos ? `${filhas.map((f) => FUSOES[f].nome).join(' e ')}: herda ${c.nome}.` : `${c.nome} saiu da herança.`;
          return pos === null ? `Já são ${MAGIAS_NO_TREINO} magias. Tire uma antes.` : pos ? `${PODERES[magia].nome} segue o caminho ${c.nome}.` : `${PODERES[magia].nome} voltou a ser como era.`;
        },
      });
    }));
    this.rotulo(24, 133, 'Fusões');
    Object.keys(FUSOES).forEach((id, i) => casa(FUSOES, id, 24 + (i % 15) * 40, 148 + Math.floor(i / 15) * 39, 35, 35, 1));
    const ids = Object.keys(estado.poderes);
    this.bloco(24, 270, 114, 'Tudo no máximo', 'Sobe ao máximo as magias que estão com você.', () => { for (const id of ids) estado.poderes[id] = nivelMaximo(id); treino.mudou(); return ids.length ? 'Suas magias estão no máximo.' : 'Escolha uma magia antes.'; });
    this.bloco(144, 270, 114, 'Tudo no nível 1', 'Volta ao começo as magias que estão com você.', () => { for (const id of ids) estado.poderes[id] = 1; treino.mudou(); return 'Suas magias estão no nível 1.'; });
    this.bloco(264, 270, 114, 'Tirar todas', 'Ficam só o golpe e as técnicas.', () => { estado.poderes = {}; estado.fusoesFeitas = []; estado.caminhos = {}; estado.rupturas = {}; estado.despertas = {}; treino.mudou(); return 'Sem magias: ficaram o golpe e as técnicas.'; });
    this.bloco(384, 270, 114, 'União dos Seis', 'Troca suas magias por três fusões de seis elementos sorteados e enche o Despertar. Cada clique sorteia outros.', () => treino.seisElementos());
    this.bloco(504, 270, 113, 'Fundir', prontas.length ? `${prontas.map((id) => FUSOES[id].nome).slice(0, 4).join(', ')}: ${prontas.length > 1 ? 'prontas. Vai a primeira; clique no ícone dourado para escolher.' : 'pronta.'} Na luta, a tecla F faz o mesmo.` : 'Leve duas magias ao nível máximo: qualquer par se funde. Na luta, a tecla F faz o mesmo.', () => this.fundir(), { tom: prontas.length ? 'ouro' : 'apagado' });
  }

  build() {
    const { treino } = this;
    const { estado } = this.jogo;
    const fileira = (y, rotulo, tabela, grupo, x0 = 24, x1 = 100, passo = 43) => {
      this.rotulo(x0, y + 9, rotulo);
      Object.entries(tabela).forEach(([id, d], i) => this.casa(x1 + i * passo, passo < 38 ? y + 2 : y, passo - (passo < 38 ? 3 : 5), passo < 38 ? passo - 3 : 34, d, { // as fileiras cheias usam quadrados menores
        ligada: Boolean(estado[grupo][id]), sobre: `${d.texto}${d.preco ? `. Preço: ${d.preco}.` : ''}`,
        acao: () => {
          const pos = alternar(estado, grupo, id);
          treino.mudou();
          return pos === null ? (grupo === 'pactos' ? `Já são ${LIMITE_DE_PACTOS} pactos. Tire um antes.` : 'Já são 4 relíquias. Tire uma antes.') : pos ? `${d.nome} está com você.` : `${d.nome} saiu.`;
        },
      }));
    };
    this.rotulo(24, 54, 'Técnicas');
    texto(this, 616, 279, 'Clique para subir, pôr ou tirar', { origem: 1, cor: PEDRA.fraco });
    Object.entries(TECNICAS).forEach(([id, d], i) => {
      const nivel = nivelDaTecnica(estado, id);
      this.casa(100 + i * 43, 45, 38, 34, d, {
        ligada: nivel > 0, nivel, maximo: NIVEL_MAX_TECNICA, titulo: formaFinal(estado, id) ? `${d.final.nome}: forma final` : `${d.nome}, técnica de ${HEROIS[d.dono].nome}: ${nivel ? `nível ${nivel} de ${NIVEL_MAX_TECNICA}` : 'fora'}`, sobre: formaFinal(estado, id) ? `${d.final.resumo} ${valoresAtuais(id, nivel)}.` : `${d.resumo} ${valoresAtuais(id, Math.max(1, nivel))}. ${caminhoDaForma(id, estado)}`,
        acao: () => { const n = girarTecnica(estado, id); treino.mudou(); return n === null ? 'Já são 2 técnicas. Tire uma antes.' : n ? `${d.nome} no nível ${n}.` : `${d.nome} saiu.`; },
      });
    });
    fileira(83, 'Traços', TRACOS, 'tracos');
    fileira(121, 'Emblemas', EMBLEMAS, 'emblemas');
    fileira(159, 'Relíquias', RELIQUIAS, 'reliquias', 24, 100, 32); // são 16
    fileira(197, 'Pactos', PACTOS, 'pactos', 324, 363, 32); // são 8
    this.rotulo(24, 206, 'Amuletos');
    Object.entries(AMULETOS).forEach(([id, d], i) => {
      const nivel = estado.amuletos[id] ?? 0;
      this.casa(100 + i * 37, 197, 34, 34, d, { ligada: nivel > 0, nivel, maximo: NIVEL_MAX_AMULETO, titulo: `${d.nome}: ${nivel ? `nível ${nivel}` : 'fora'}`, sobre: `${d.texto} por nível.`, acao: () => { const n = girarAmuleto(estado, id); treino.mudou(); return n ? `${d.nome} no nível ${n}.` : `${d.nome} saiu.`; } });
    });
    this.crescimento(235);
    this.bloco(221, 274, 190, 'Formas finais', 'Leva suas técnicas ao nível 5 e as magias delas ao máximo. Elas mudam de forma na hora.', () => { const nomes = prepararFormas(estado); treino.mudou(); return nomes.length ? `${nomes.join(' e ')}: ${nomes.length > 1 ? 'prontas' : 'pronta'}.` : Object.keys(estado.tecnicas).length ? 'Faltou lugar para a magia. Tire uma antes.' : 'Escolha uma técnica antes.'; }, { tom: Object.keys(estado.tecnicas).length ? 'ouro' : 'apagado' });
    this.bloco(24, 274, 190, 'Tirar tudo', 'Tira técnicas, traços, emblemas, relíquias, pactos, amuletos, Rupturas, Lume e Brilho. As magias ficam.', () => { Object.assign(estado, { tecnicas: {}, tracos: {}, emblemas: {}, reliquias: {}, pactos: {}, amuletos: {}, rupturas: {}, creditoDeRuptura: {}, lumes: 0, brilhos: 0 }); treino.mudou(); return 'Só as magias ficaram.'; });
  }

  /** O que cresce depois do andar 4: as oito Rupturas, a luz dos guardiões e o Brilho. */
  crescimento(y) {
    const { treino } = this;
    const { estado } = this.jogo;
    const ate = maximoDaRuptura(estado); // cresce nos andares altos
    this.rotulo(24, y + 9, 'Rupturas');
    Object.entries(RUPTURAS).forEach(([id, d], i) => {
      const magia = quemRompeu(estado, id);
      const r = magia && rupturaCom(estado, magia, id);
      this.casa(100 + i * 43, y, 38, 34, d, {
        ligada: Boolean(r), nivel: r?.nivel ?? 0, maximo: r?.segunda ? SEGUNDA.maximo : ate, titulo: `${d.nome}: ${r ? `em ${dadosDoPoder(magia).nome}, nível ${r.nivel} de ${r.segunda ? SEGUNDA.maximo : Math.max(ate, r.nivel)}` : 'fora'}`,
        sobre: r ? `${textoDaRuptura(r)} ${valorDaRuptura(r)}.` : `${d.texto(d.valores[0])} Entra na primeira magia da sala que a aceita e ainda não rompeu.`, acao: () => treino.ruptura(id),
      });
    });
    const lumes = estado.lumes ?? 0;
    const brilhos = estado.brilhos ?? 0;
    const porcento = (n) => Math.round(n * 100);
    this.rotulo(454, y + 9, 'Lume');
    this.casa(487, y, 38, 34, { nome: 'Lume', icone: 'icone_lume', cor: COR_DO_LUME }, { ligada: lumes > 0, nivel: lumes, maximo: LUMES_NO_TREINO, titulo: `Lume: ${lumes || 'nenhum'}`, sobre: `A luz de um guardião vencido, do quarto em diante. Cada uma dá +${porcento(LUME.dano)}% de dano e +${porcento(LUME.vida)}% de vida. Depois de ${LUMES_NO_TREINO}, volta a nenhuma.`, acao: () => treino.luz(girarLume, 'Lume') });
    this.rotulo(540, y + 9, 'Brilho');
    this.casa(577, y, 38, 34, { nome: 'Brilho', icone: 'icone_brilho', cor: COR_DO_BRILHO }, { ligada: brilhos > 0, nivel: brilhos / BRILHOS_NO_TREINO.passo, maximo: BRILHOS_NO_TREINO.maximo / BRILHOS_NO_TREINO.passo, titulo: `Brilho: ${brilhos || 'nenhum'}`, sobre: `O que um nível dá quando não há mais carta. Cada um dá +${porcento(BRILHO.dano)}% de dano e +${BRILHO.vidaMax} de vida máxima. Cada clique põe ${BRILHOS_NO_TREINO.passo}.`, acao: () => treino.luz(girarBrilho, 'Brilho') });
  }

  torre() {
    const { treino } = this;
    const { mundo } = this.jogo;
    this.rotulo(24, 44, 'Ir para o andar');
    // Seis por fileira: uma torre maior ganha fileiras de botões mais estreitos, e não um painel mais alto.
    ANDARES.forEach((a, i) => this.bloco(24 + (i % 6) * 99, 58 + Math.floor(i / 6) * 25, 96, a.curto ?? a.nome, 'Entra no começo deste andar, com a sala vazia.', () => treino.irPara(i + 1), { tom: mundo.andar.id === a.id ? 'azul' : 'pedra', titulo: `${i + 1}. ${a.nome}` }));
    this.rotulo(24, 108, 'Momento do andar');
    const andar = andarDaSala(this.jogo.estado.andar);
    this.bloco(488, 122, 127, `Conta do andar ${treino.comeco}`, `De que andar a dificuldade conta: do 1, para quem subiu tudo, ou de um começo direto, no ${COMECOS.slice(1).join(' ou no ')}. Só vale do ${COMECOS[1]} em diante, e entra de novo no andar.`, () => treino.comecoDireto(andar), { tom: treino.comeco > 1 ? 'azul' : andar < COMECOS[1] ? 'apagado' : 'pedra', titulo: 'De onde a subida conta' });
    MOMENTOS.forEach(([s, nome], i) => this.bloco(24 + i * 116, 122, 111, nome, 'Entra de novo neste andar, já neste ponto. O evento vem aos 3 minutos e o chefe, aos 5, se a torre estiver agindo sozinha.', () => treino.irPara(andar, s)));
    this.chave(24, 147, 292, 'calmo', 'A torre age sozinha', 'Ligado, vêm horda, elites, evento e chefe, como numa subida. Desligado, só o que você chamar.', true);
    this.bloco(322, 147, 119, 'Abrir a escadaria', 'Como se o chefe tivesse caído.', () => treino.escadaria());
    this.bloco(446, 147, 53, 'Fonte', 'Um santuário que cura.', () => treino.santuario('fonte', 'Uma fonte'));
    this.bloco(562, 147, 53, 'Altar', 'O Altar Proibido oferece dois pactos.', () => treino.santuario('altar', 'Um altar'));
    this.bloco(504, 147, 53, 'Baú', 'O Baú Selado. A relíquia só aparece com as cartas ligadas.', () => treino.santuario('bau', 'Um baú'));
    this.rotulo(24, 172, 'Chamar um evento');
    Object.entries(EVENTOS).forEach(([id, d], i) => this.bloco(24 + i * 99, 186, 96, d.nome, `${d.texto}. Dura um minuto.`, () => treino.evento(id, d.nome)));
    this.rotulo(24, 211, 'Chamar um chefe');
    Object.entries(CHEFES).forEach(([id, d], i) => this.bloco(24 + (i % 6) * 99, 225 + Math.floor(i / 6) * 25, 96, d.nome, `${d.titulo}. Vem com a força do momento em que você está.`, () => treino.chefe(id), { titulo: d.nome }));
    this.bloco(24, 277, 115, 'Vencer o chefe', 'Derruba quem estiver na sala, para ver a queda e a escadaria.', () => treino.vencerChefe(), { tom: mundo.chefes.length ? 'vermelho' : 'apagado' });
    const { mare } = this.jogo;
    const temLava = Boolean(mare?.ativa);
    const naForja = `na Forja, do andar ${BLOCOS.forja.de} ao ${Math.min(ANDARES.length, BLOCOS.forja.ate)}`;
    this.bloco(143, 277, 154, temLava ? `Virar a maré: ${FASES[mare.fase]}` : 'Virar a maré', temLava ? 'Enche a lava, com o aviso antes, ou a faz descer. Na Oficina, os canais trocam de vez.' : `A lava só existe ${naForja}.`, () => treino.mare(), { tom: temLava ? 'pedra' : 'apagado', titulo: 'Virar a maré' });
    const temEsteira = Boolean(this.jogo.esteiras?.ativa);
    this.bloco(302, 277, 154, 'Virar as esteiras', temEsteira ? 'Todas passam a correr para o outro lado por alguns segundos, com o aviso antes.' : 'Só a Oficina dos Autômatos tem esteiras.', () => treino.esteiras(), { tom: temEsteira ? 'pedra' : 'apagado' });
    this.bloco(461, 277, 154, 'Chamar a Bigorna', temLava ? 'Ela surge num ponto seco por perto. Encoste por 1 segundo para escolher uma segunda Ruptura.' : `Ela só surge onde há lava: ${naForja}.`, () => treino.bigorna(), { tom: temLava ? 'pedra' : 'apagado' });
  }

  aldeia() {
    const { treino } = this;
    const { vila } = this.jogo.estado;
    this.rotulo(24, 48, 'Visitar a Vila');
    this.bloco(24, 63, 193, 'Em ruínas', 'Com moedas de mentira e tudo já achado na torre: reabra as casas para ver como é. Nada disso é salvo.', () => this.visitar(false), { tom: 'ouro' });
    this.bloco(224, 63, 193, 'Com os dez moradores', 'As dez casas abertas, para usar cada uma e ver a rua cheia. Nada disso é salvo.', () => this.visitar(true), { tom: 'ouro' });
    this.rotulo(24, 98, 'Objetos perdidos na torre');
    PRONTOS.forEach((id, i) => this.casa(24 + i * 46, 113, 42, 42, { nome: MORADORES[id].objeto, icone: MORADORES[id].icone, cor: MORADORES[id].cor }, { ligada: true, escala: 2, sobre: `Põe um por perto, na luta. Numa subida de verdade, ele aparece nos andares ${MORADORES[id].andares.join(' e ')}.`, acao: () => treino.pertence(id) }));
    this.rotulo(24, 170, 'Prato de Berta');
    Object.entries(PRATOS).forEach(([id, d], i) => this.casa(24 + i * 46, 185, 42, 42, d, { ligada: vila.prato === id, escala: 2, sobre: `${d.texto} Escolher de novo tira o prato.`, acao: () => treino.servir(vila.prato === id ? null : id) }));
    this.rotulo(224, 170, 'Relíquias de Otto');
    const sim = Boolean(vila.moradores.otto);
    this.bloco(224, 195, 193, `Podem sair nos baús: ${sim ? 'sim' : 'não'}`, 'A Vela Invertida e a Moeda de Duas Faces entram no sorteio dos baús. Para pegar uma agora, use a aba Build.', () => { if (sim) delete vila.moradores.otto; else vila.moradores.otto = 1; return `Podem sair nos baús: ${sim ? 'não' : 'sim'}.`; }, { tom: sim ? 'azul' : 'pedra', titulo: 'Relíquias de Otto' });
    this.rotulo(424, 170, 'Provações de Orin');
    const n = this.jogo.estado.provacao;
    this.bloco(424, 195, 193, n ? `Provação ${n}` : 'Sem Provação', 'Cada toque liga mais uma regra: vida da horda, elites, evento de 80 s, fontes e pressa. Vale para quem surgir daqui em diante.', () => treino.provar(), { tom: n ? 'azul' : 'pedra', titulo: 'Provações de Orin' });
  }

  inimigos() {
    const { treino } = this;
    this.rotulo(24, 48, 'Quantos por clique');
    [1, 10, 50].forEach((n, i) => this.bloco(140 + i * 45, 45, 40, String(n), 'Quantos inimigos cada clique chama.', () => { treino.quantos = n; return `${n} por clique.`; }, { tom: treino.quantos === n ? 'azul' : 'pedra' }));
    this.bloco(290, 45, 130, `De elite: ${treino.elite ? 'sim' : 'não'}`, 'Elites são maiores, mais fortes e deixam mais mana.', () => { treino.elite = !treino.elite; return `De elite: ${treino.elite ? 'sim' : 'não'}.`; }, { tom: treino.elite ? 'azul' : 'pedra', titulo: 'De elite' });
    Object.entries(INIMIGOS).forEach(([id, d], i) => {
      const x = 24 + (i % 12) * 49;
      const y = 73 + Math.floor(i / 12) * 45; // três fileiras de doze
      this.casa(x, y, 47, 43, { nome: d.nome, icone: d.quadros[0], cor: PEDRA.pedra }, { ligada: true, corte: 37, naMao: d.broquel ? ESCUDO : null, sobre: `Chama ${treino.quantos} em volta de você. ${d.matilha ? 'Cada um vem com mais dois. ' : d.buraco ? 'No gelo, sai de um buraco; fora dele, cai no chão. ' : ''}Tipo: ${TIPOS_DE_INIMIGO[tipoDoInimigo(d)].nome}. A força segue o andar e o momento em que você está.`, acao: () => treino.inimigos(id) });
    });
    this.chave(24, 211, 193, 'eternos', 'Inimigos não caem', 'Eles levam o dano e continuam de pé: bom para medir o dano por segundo.');
    this.chave(224, 211, 193, 'congelado', 'Mundo parado', 'Só você se mexe e ataca. Bom para olhar os efeitos com calma.');
    this.bloco(424, 211, 193, 'Encher a sala', 'Chama 300 inimigos deste andar.', () => treino.encher());
    this.bloco(24, 242, 193, 'Cerco', 'A horda fecha uma roda em volta de você.', () => treino.formar('cerco'));
    this.bloco(224, 242, 193, 'Parede', 'A horda atravessa a sala em fila.', () => treino.formar('parede'));
    [
      ['trio', 'Alcateia', 'Três lobos que caçam juntos, com o Alfa na frente.'], ['cardume', 'Cardume', 'Saltos em fila, com um vão. Precisa de gelo no chão.'],
      ['sombra', 'Sombra da Serpente', 'Algo nada embaixo de você e racha o gelo. Precisa de gelo no chão.'], ['bloco', 'Bloco de gelo', 'Segura você e a horda. É nele que o Urso bate a cabeça.'],
      ['cena', 'Cena do andar', treino.cenaDaVez ? `A próxima deste andar: ${treino.cenaDaVez}. Cada clique traz a seguinte.` : 'Este andar não tem cenas marcadas. Do andar 5 em diante, todos têm.'],
    ].forEach(([tipo, nome, sobre], i) => this.bloco(24 + i * 119, 273, 114, nome, sobre, () => treino.momento(tipo)));
    this.bloco(424, 242, 193, 'Limpar a sala', 'Tira todos os inimigos. Chefes ficam.', () => treino.limpar(), { tom: 'vermelho' });
  }
}
