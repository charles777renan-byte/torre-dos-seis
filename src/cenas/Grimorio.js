import { DESPERTAS } from '../dados/despertas.js';
import { desperta, provaDe } from '../sistemas/despertas.js';
import { PACTOS } from '../dados/pactos.js';
import { PODERES, ELEMENTOS } from '../dados/poderes.js';
import { CAMINHOS, NIVEL_DO_CAMINHO } from '../dados/caminhos.js';
import { TECNICAS } from '../dados/tecnicas.js';
import { HERANCAS } from '../dados/herancas.js';
import { nomesDasHerancas } from '../sistemas/herancas.js';
import { caminhoDaForma } from '../sistemas/tecnicas.js';
import { TRACOS } from '../dados/tracos.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { MORADORES } from '../dados/vila.js';
import { mora } from '../sistemas/vila.js';
import { EFEITOS, MODELOS, MITICO, UNICO, SECRETO, NASCIDAS_MITICAS } from '../dados/equipamentos.js';
import { combinaCom, conjuntoDe, descreverConjunto, descreverPeca, equipadas, modelosDe } from '../sistemas/equipamentos.js';
import { EMBLEMAS } from '../dados/emblemas.js';
import { ESPECIAIS } from '../dados/especiais.js';
import { HEROIS, HEROI_PADRAO } from '../dados/herois.js';
import { tocar } from '../sistemas/som.js';
import { FUSOES, fusaoDoPar } from '../dados/fusoes.js';
import { MARCAS, TIPOS_DE_INIMIGO } from '../dados/marcas.js';
import { gerarSinaisDasMarcas } from '../arte/sinaisDasMarcas.js';
import { REGRA, RUPTURAS } from '../dados/rupturas.js';
import { valoresDe } from '../dados/bigorna.js';
import { rupturaCom } from '../sistemas/rupturas.js';
import { quemRompeu } from '../sistemas/treino.js';
import { dadosDoPoder } from '../sistemas/cartas.js';
import { carregar } from '../sistemas/salvamento.js';
import { revelada, marcarAlvo, alvoAtual, alcancavel, caminho } from '../sistemas/plano.js';
import { aoTeclar } from '../sistemas/teclado.js';
import { texto } from './ui.js';
import { folhaDe } from '../arte/vestir.js';
import { skinVestida } from '../sistemas/skins.js';
import { PEDRA, TOM, ret, painelDePedra, bloco, vaga, pontos, botao, navegar, fundoDaCor, casaDePeca } from './pecas.js';
import { TELA } from '../sistemas/tela.js';

const ABAS = ['Fusões', 'Caminhos', 'Técnicas', 'Emblemas', 'Relíquias', 'Peças', 'Heróis', 'Raras'];
const [CAMINHO, TECNICA, EMBLEMA, RELIQUIA, PECA, HEROICAS] = [1, 2, 3, 4, 5, 6];
const LARGURA_DA_ABA = 62;
/** Como as casas se arrumam numa aba, da mais folgada à mais apertada: [quantas por fileira, lado, passo, altura da fileira, faixa do título]. */
const ARRUMACOES = [[4, 58, 72, 66, 28], [6, 43, 47, 52, 28], [7, 38, 40, 41, 26]];
const PE_DA_PAGINA = 342;
const BOTAO_DA_PAGINA = { fusao: 'Ver fusão', marca: 'Ver marca', forma: 'Ver forma' };
const MEIO = 479; // centro da página da direita
const LINHAS_DE_HEROI = 5; // quantos heróis cabem na página; com mais, a lista rola
const PASSO_DO_HEROI = 54;

/** O que os números de cada nível querem dizer, embaixo deles na página da Ruptura. */
export const LEGENDA_DA_RUPTURA = {
  mare: 'Área a mais', estouro: 'Dano, em parte da vida de quem caiu', arremate: 'Com quanta vida o alvo passa a sofrer o triplo', insistencia: 'Até onde o dano sobe',
  galope: 'Quanto tempo dura', trinca: 'Dano a mais das outras magias', anteparo: 'Tempo até voltar', sede: 'Quanto da sua vida ela cura',
};

/** Oito abas. À esquerda, os desenhos da coleção; à direita, a página do que está em foco. */
export class Grimorio extends Phaser.Scene {
  constructor() { super('Grimorio'); }

  /** Com "jogo", a aba das fusões conhece a partida: revela mais e deixa marcar a que você quer seguir. */
  create({ volta, aba = 0, jogo = null, topo = 0, foco = null }) {
    const { width, height } = TELA;
    this.folheia = 0; // na fusão em foco: 0 é ela, 1 a marca que ela deixa, 2 a forma desperta
    gerarSinaisDasMarcas(this);
    this.volta = volta;
    this.jogo = jogo;
    this.estado = jogo?.estado ?? null;
    this.aba = aba;
    this.topo = topo; // o primeiro herói à vista, na aba deles
    this.escondidos = 0; // quantos ficaram fora da página
    this.salvo = carregar();
    this.usos = this.salvo.fusoes;
    this.partes = [];
    this.add.image(0, 0, 'paisagem').setOrigin(0);
    this.add.rectangle(0, 0, width, height, 0x0d0b1c, 0.72).setOrigin(0);
    this.fundo = this.add.graphics();
    this.g = this.add.graphics();
    this.abas();
    const { itens, titulo } = aba ? this.colecao() : this.fusoes();
    painelDePedra(this, this.fundo, 10, 40, 308, 308, titulo);
    painelDePedra(this, this.fundo, 328, 40, 302, 308, ' ');
    this.titulo = texto(this, 342, 47, '', { cor: PEDRA.texto });
    this.botaoDaMarca = null;
    if (!aba) this.porBotaoDaMarca();
    const alvo = this.estado && alvoAtual(this.estado);
    this.nav = navegar(this, itens, { inicial: foco ?? Math.max(0, itens.findIndex((q) => q.id === alvo)), aoFocar: (q) => this.mostrar(q) });
    if (this.escondidos) this.input.on('wheel', (_p, _o, _x, dy) => this.rolar(Math.sign(dy)));
    const vertical = (d) => () => { const { foco: era } = this.nav; this.nav.mover(0, d); if (this.nav.foco === era) this.rolar(d); };
    aoTeclar(this, {
      ...this.nav.teclas, ArrowUp: vertical(-1), KeyW: vertical(-1), ArrowDown: vertical(1), KeyS: vertical(1),
      ...Object.fromEntries(ABAS.map((_, i) => [`Digit${i + 1}`, () => this.trocar(i)])),
      KeyE: () => this.virarPagina(),
      Tab: () => this.trocar(aba + 1), KeyQ: () => this.trocar(aba + 1),
      Escape: () => this.voltar(), KeyP: () => this.voltar(), KeyG: () => this.voltar(),
    });
  }

  abas() {
    ABAS.forEach((nome, i) => {
      const x = 12 + i * (LARGURA_DA_ABA + 3);
      const ativa = i === this.aba;
      bloco(this.fundo, x, 11, LARGURA_DA_ABA, 18, ativa ? TOM.ouro : TOM.pedra, ativa);
      texto(this, x + LARGURA_DA_ABA / 2, ativa ? 15 : 14, nome, { origem: 0.5, contorno: true, cor: PEDRA.texto });
      this.add.zone(x, 11, LARGURA_DA_ABA, 21).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerdown', () => { if (!ativa) this.trocar(i); });
    });
    const b = botao(this, 534, 9, 94, { a: 20, tecla: 'Esc', nome: 'Voltar' });
    this.add.zone(b.x, b.y, b.l, b.a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false)).on('pointerdown', () => this.voltar());
  }

  trocar(i) {
    tocar('menu');
    this.scene.restart({ volta: this.volta, jogo: this.jogo, aba: i % ABAS.length });
  }

  /** A escada das fusões: cada casa é o encontro de dois elementos. */
  fusoes() {
    const itens = [];
    this.elementos = ELEMENTOS.map((e, n) => ({
      linha: n ? this.add.image(32, 88 + (n - 1) * 27 + 12, 'arte', PODERES[e].icone).setDepth(1) : null,
      coluna: n < ELEMENTOS.length - 1 ? this.add.image(48 + n * 28 + 12, 88 + n * 27 - 14, 'arte', PODERES[e].icone).setDepth(1) : null,
    }));
    for (let l = 1; l < ELEMENTOS.length; l++) for (let c = 0; c < l; c++) {
      const id = fusaoDoPar(ELEMENTOS[c], ELEMENTOS[l]);
      const x = 48 + c * 28;
      const y = 88 + (l - 1) * 27;
      const vista = revelada(id, this.usos, this.estado);
      if (vista) this.add.image(x + 12, y + 12, 'arte', FUSOES[id].icone).setDepth(1).setAlpha(this.estado && !alcancavel(this.estado, id) ? 0.35 : 1);
      else texto(this, x + 13, y + 6, '?', { origem: 0.5, cor: PEDRA.pedra }).setDepth(1);
      itens.push({ id, c, l: 25, a: 25, x, y, linha: l, vista, dentro: 2, usar: () => this.seguir(id) });
    }
    this.casas = itens;
    texto(this, 304, 72, 'Setas: escolher', { origem: 1, cor: PEDRA.fraco });
    texto(this, 304, 86, 'Tab: outra aba', { origem: 1, cor: PEDRA.fraco });
    return { itens, titulo: `Fusões: ${Object.keys(this.usos).length} de ${itens.length} feitas` };
  }

  /** Habilidade de um herói só: diz de quem é, e não entrega o nome enquanto essa pessoa não estiver livre. */
  deQuem({ dono, morador }) {
    if (morador && !mora(this.salvo.vila, morador)) return { falta: `${MORADORES[morador].nome} ensina, depois de voltar para a Vila.` };
    if (!dono) return {};
    if (dono !== HEROI_PADRAO && !this.salvo.herois?.[dono]) return { nome: '?', falta: 'É de alguém que ainda não está livre.' };
    return { falta: `Só de ${HEROIS[dono].nome}. Escolha na Preparação.` };
  }

  /** O que cada aba guarda: [{ nome, usos, itens: [{ id, nome, icone, cor, texto, preco, extra, falta }] }]. */
  grupos() {
    const { salvo, aba } = this;
    const lista = (tabela, usos, falta, mais = () => ({})) => Object.entries(tabela).map(([id, d]) => ({ id, nome: d.nome, icone: d.icone, cor: d.cor, texto: d.texto ?? d.resumo, visto: Boolean(usos[id]), falta, ...mais(d, id) }));
    if (aba === CAMINHO) return ELEMENTOS.map((magia) => ({
      magia, nome: PODERES[magia].elemento, verbo: 'seguidos',
      itens: lista(CAMINHOS[magia], salvo.caminhos, `Aparece quando ${PODERES[magia].nome} chega ao nível ${NIVEL_DO_CAMINHO}.`, (d, id) => ({ extra: `Caminho de ${PODERES[magia].elemento}`, antes: `${d.resumo}\nNa fusão: ${HERANCAS[id].texto}`, texto: `${d.resumo}\nNa fusão: ${HERANCAS[id].texto}` })),
    }));
    if (aba === TECNICA) return [
      { nome: 'Técnicas', verbo: 'usadas', itens: lista(TECNICAS, salvo.tecnicas, 'Aparece nas escolhas dos níveis 3 e 15.', (d, id) => ({ extra: `Técnica de ${HEROIS[d.dono].nome}`, texto: `${d.resumo}\n${caminhoDaForma(id)}\n${d.final.resumo}` })) },
      { nome: 'Habilidades', verbo: 'usadas', itens: lista(ESPECIAIS, salvo.especiais, 'Escolha esta habilidade antes de subir.', (d) => ({ ...this.deQuem(d), extra: `${d.dono ? `Só de ${HEROIS[d.dono].nome}. ` : ''}${d.usos > 1 ? `${d.usos} usos, ${d.recarga} s cada` : `Recarga de ${d.recarga} s`}` })) },
      { nome: 'Rupturas', verbo: 'ativas', fichas: true, itens: this.rupturas() },
    ];
    if (aba === EMBLEMA) return [
      { nome: 'Emblemas', verbo: 'usados', itens: lista(EMBLEMAS, salvo.emblemas, 'Você escolhe um no nível 5 e outro no 25.', (d) => ({ texto: `${d.texto}.`, preco: `${d.preco}.` })) },
      { nome: 'Traços', verbo: 'usados', itens: lista(TRACOS, salvo.tracos, 'Aparece nas escolhas dos níveis 10, 20 e 30.') },
    ];
    if (aba === RELIQUIA) return [
      { nome: 'Relíquias', verbo: 'achadas', itens: lista(RELIQUIAS, salvo.reliquias, 'Procure os Baús Selados.', (d) => ({ extra: `Combina com ${d.combina}`, ...(d.morador && !mora(salvo.vila, d.morador) && { falta: `Só entra nos Baús Selados depois que ${MORADORES[d.morador].nome} voltar para a Vila.` }) })) },
      { nome: 'Pactos', verbo: 'aceitos', itens: lista(PACTOS, salvo.pactos, 'O Altar Proibido surge uma vez em cada andar.', (d) => ({ texto: `${d.texto}.`, preco: `${d.preco}.`, ...(d.morador && !mora(salvo.vila, d.morador) && { falta: `Só sai no Altar Proibido depois que ${MORADORES[d.morador].nome} voltar para a Vila.` }) })) },
    ];
    // Peças: a melhor raridade que você já teve de cada modelo.
    const modelos = { ...salvo.modelos };
    for (const q of salvo.colecao.pecas) modelos[q.modelo] = Math.max(modelos[q.modelo] ?? 0, q.raridade + 1);
    const peca = ([id, m]) => {
      const visto = Boolean(modelos[id]);
      const raridade = m.fixa ?? Math.max(0, (modelos[id] ?? 1) - 1);
      const d = descreverPeca({ modelo: id, raridade, nivel: 1, extra: null });
      const secreta = m.fixa === SECRETO && !visto;
      return {
        id, visto, raridade, nome: secreta ? '???' : d.nome, icone: d.icone, cor: d.cor, extra: visto && !m.fixa ? `Melhor até agora: ${d.raridade}` : d.espaco,
        // Únicos mostram a condição; Secretos, só o enigma, até você achar.
        falta: m.fixa === MITICO ? `Do andar ${NASCIDAS_MITICAS.andar} em diante, um guardião pode trazer esta peça. Só existe uma.` : m.fixa === UNICO ? `${m.pede}.` : m.fixa ? `${m.enigma}.` : m.bloco === 3 ? 'Os guardiões da Forja deixam escolher esta peça.' : m.bloco === 2 ? 'Os guardiões das Geleiras deixam escolher esta peça.' : 'Cada chefe vencido deixa escolher uma peça.',
        texto: [...(m.fixa ? [] : d.linhas.map((t) => `${t}.`)), ...d.dons.map((o) => `${o.nome}: ${o.texto}.`)].join('\n'), preco: d.preco && `${d.preco}.`,
      };
    };
    const de = (teste) => Object.entries(MODELOS).filter(([, m]) => !m.dono && teste(m.fixa)).map(peca);
    if (aba === PECA) return [{ nome: 'Peças', verbo: 'achadas', itens: de((f) => !f) }];
    // Uma fileira por herói livre. O que cada peça faz aparece mesmo antes de achar, para dar vontade de buscar.
    if (aba === HEROICAS) return Object.keys(HEROIS).filter((h) => h === HEROI_PADRAO || salvo.herois[h]).map((h) => ({
      heroi: h, nome: HEROIS[h].nome, verbo: 'achadas',
      itens: modelosDe(h).map((id) => ({ combina: combinaCom(id), ...peca([id, MODELOS[id]]), nome: MODELOS[id].nome, antes: `${EFEITOS[id].nome}, no Épico: ${EFEITOS[id].texto}.\n${EFEITOS[id].nome} II, no Lendário: ${EFEITOS[id].segunda}.`, falta: `Só ${HEROIS[h].nome} veste. Os chefes dos andares pares trazem uma destas.` })),
    }));
    return [{ nome: 'Míticas de nascença', verbo: 'achadas', itens: de((f) => f === MITICO) }, { nome: 'Únicas', verbo: 'achadas', itens: de((f) => f === UNICO) }, { nome: 'Secretas', verbo: 'achadas', itens: de((f) => f === SECRETO) }];
  }

  /** As oito Rupturas estão sempre à vista. "ativa" é a que uma magia desta subida já tem. */
  rupturas() {
    return Object.entries(RUPTURAS).map(([id, d]) => {
      const magia = this.estado && quemRompeu(this.estado, id);
      const tem = magia && rupturaCom(this.estado, magia, id);
      const nivel = tem?.nivel ?? 0;
      const valores = tem ? valoresDe(tem) : d.valores; // os da segunda são outros
      return {
        id, visto: true, ativa: Boolean(magia), nivel, nome: d.nome, icone: d.icone, cor: d.cor, extra: 'Ruptura', texto: d.texto(valores[Math.max(0, nivel - 1)]),
        legenda: LEGENDA_DA_RUPTURA[id] ?? d.rotulo, valores: valores.map(d.mostra), onde: magia && `Nesta subida: ${dadosDoPoder(magia).nome}${tem.segunda ? ', a segunda dela' : ''}`,
        falta: `Do andar ${REGRA.andar} e do nível ${REGRA.nivel} em diante, uma magia no nível máximo pode romper. O nível ${REGRA.maximoNoAlto} é do andar ${REGRA.alto} em diante.`,
      };
    });
  }

  /** Ícone e nome lado a lado: oito casas em duas fileiras. A ativa nesta subida fica acesa. */
  fichaDeRuptura(d, x, y) {
    const [l, a] = [69, 24];
    this.add.image(x + 11, y + 12, 'arte', d.icone).setDepth(1);
    texto(this, x + 21, y + 5, d.nome, { cor: d.ativa ? PEDRA.texto : PEDRA.fraco }).setDepth(1);
    const g = this.add.graphics();
    const q = { ...d, x, y, l, a, dentro: 2, pintar: () => { g.clear(); vaga(g, x, y, l, d.ativa ? d.cor : PEDRA.junta, d.ativa ? fundoDaCor(d.cor) : PEDRA.funda, a); for (let i = 0; i < d.nivel; i++) ret(g, x + l - 5 - i * 5, y + 2, 3, 2, d.cor); } };
    q.pintar();
    return q;
  }

  /** Casa de uma peça, traço ou emblema; em silhueta, se ainda não foi vista. */
  casaDeItem(d, x, y, casa) {
    const icone = this.add.image(x + casa / 2, y + casa / 2, 'arte', d.icone).setScale(2).setDepth(1);
    if (!d.visto) icone.setTint(PEDRA.junta).setTintMode(Phaser.TintModes.FILL);
    const g = this.add.graphics();
    const rara = d.visto && d.raridade !== undefined;
    if (rara) { casaDePeca(this, x, y, casa, d.raridade); icone.setY(y + casa / 2 - 2); }
    const q = { ...d, x, y, l: casa, a: casa, dentro: 2, pintar: () => { g.clear(); if (!rara) vaga(g, x, y, casa, d.visto ? d.cor : PEDRA.junta, d.visto ? fundoDaCor(d.cor) : PEDRA.funda); } };
    q.pintar();
    return q;
  }

  /** O conjunto de um herói, depois das três peças dele. */
  conjunto(heroi, visto) {
    const c = descreverConjunto(heroi, conjuntoDe(equipadas(this.salvo.colecao, heroi)));
    return { id: `conjunto_${heroi}`, conjunto: true, visto, nome: c.nome, icone: c.icone, cor: c.cor, extra: `Conjunto de ${HEROIS[heroi].nome}`, partes: c.partes, vale: c.vale, falta: `${HEROIS[heroi].nome} veste ${c.conta.split(', ')[1]} agora.` };
  }

  /** Um herói por linha: o rosto, as três peças e o conjunto no fim. Cinco à vista; com mais, a lista rola quando o foco passa da borda. */
  dosHerois(todos) {
    const itens = [];
    const grupos = todos.filter((q) => q.itens.length);
    this.escondidos = Math.max(0, grupos.length - LINHAS_DE_HEROI);
    this.topo = Math.min(this.topo, this.escondidos);
    if (this.escondidos) {
      const alto = LINHAS_DE_HEROI * PASSO_DO_HEROI - 11;
      ret(this.g, 310, 78, 3, alto, PEDRA.funda);
      ret(this.g, 310, 78 + (alto * this.topo) / grupos.length, 3, (alto * LINHAS_DE_HEROI) / grupos.length, PEDRA.bronze);
    }
    grupos.slice(this.topo, this.topo + LINHAS_DE_HEROI).forEach((grupo, n) => {
      const y = 78 + n * PASSO_DO_HEROI;
      this.add.image(28 - 29 * 3, y + 3 - 23 * 3, folhaDe(this, grupo.heroi, skinVestida(this.salvo, grupo.heroi)), `${grupo.heroi}_parada_0`).setOrigin(0).setScale(3).setCrop(29, 23, 16, 12);
      texto(this, 84, y + 16, grupo.nome, { cor: HEROIS[grupo.heroi].cor });
      grupo.itens.forEach((d, i) => itens.push(this.casaDeItem(d, 122 + i * 45, y, 43)));
      itens.push(this.casaDeItem(this.conjunto(grupo.heroi, grupo.itens.every((d) => d.visto)), 264, y, 43));
    });
    const pecas = grupos.flatMap((q) => q.itens);
    return { itens, titulo: `Peças dos heróis: ${pecas.filter((i) => i.visto).length} de ${pecas.length} achadas` };
  }

  /** Passa a lista de heróis uma linha, com o foco na mesma coluna. Na ponta, não faz nada. */
  rolar(d) {
    const topo = this.topo + d;
    if (!d || topo < 0 || topo > this.escondidos) return;
    tocar('menu');
    this.scene.restart({ volta: this.volta, jogo: this.jogo, aba: this.aba, topo, foco: this.nav.foco });
  }

  /** Duas colunas de cinco magias, cada uma com os dois caminhos dela. */
  dosCaminhos(grupos) {
    const itens = [];
    grupos.forEach(({ magia, nome, itens: dois }, n) => {
      const x = 24 + Math.floor(n / 5) * 144;
      const y = 74 + (n % 5) * 53;
      this.add.image(x + 18, y + 14, 'arte', PODERES[magia].icone);
      texto(this, x + 18, y + 25, nome, { origem: 0.5, cor: PODERES[magia].cor });
      dois.forEach((d, i) => itens.push(this.casaDeItem(d, x + 42 + i * 47, y, 43)));
    });
    return { itens, titulo: `Caminhos: ${itens.filter((i) => i.visto).length} de ${itens.length} seguidos` };
  }

  colecao() {
    const grupos = this.grupos();
    if (this.aba === CAMINHO) return this.dosCaminhos(grupos);
    if (this.aba === HEROICAS) return this.dosHerois(grupos);
    const conta = (q) => `${q.nome}: ${q.itens.filter((i) => i.ativa ?? i.visto).length} de ${q.itens.length} ${q.verbo}`;
    const itens = [];
    let y = 74;
    // Vale a primeira arrumação que cabe na página: cada herói que chega traz mais uma habilidade.
    const pe = ([cada, lado, , fileira, titulo]) => grupos.reduce((s, q) => (q.fichas ? s + Math.ceil(q.itens.length / 4) * 27 : s + Math.ceil(q.itens.length / cada) * fileira), y + (grupos.length - 1) * titulo) - (grupos.at(-1).fichas ? 3 : fileira - lado);
    const [por, casa, passo, desce, faixa] = ARRUMACOES.find((a) => pe(a) <= PE_DA_PAGINA) ?? ARRUMACOES.at(-1);
    grupos.forEach((grupo, n) => {
      if (n) { ret(this.g, 24, y + 3, 280, 1, PEDRA.junta); texto(this, 26, y + 9, conta(grupo), { cor: PEDRA.ouro }); y += faixa; }
      if (grupo.fichas) { grupo.itens.forEach((d, i) => itens.push(this.fichaDeRuptura(d, 25 + (i % 4) * 70, y + Math.floor(i / 4) * 27))); return; }
      grupo.itens.forEach((d, i) => {
        const cx = 25 + (i % por) * passo;
        const cy = y + Math.floor(i / por) * desce;
        itens.push(this.casaDeItem(d, cx, cy, casa));
      });
      y += Math.ceil(grupo.itens.length / por) * desce;
    });
    return { itens, titulo: conta(grupos[0]) };
  }

  mostrar(q) {
    for (const o of this.partes) o.destroy();
    this.partes = [];
    if (this.aba) this.paginaDeItem(q);
    else {
      this.pintarEscada(q);
      for (const o of this.botaoDaMarca?.partes ?? []) o.setVisible(q.vista);
      const paginas = this.paginasDe(q);
      const agora = paginas[this.folheia % paginas.length];
      if (this.botaoDaMarca && q.vista) { this.botaoDaMarca.nome = BOTAO_DA_PAGINA[paginas[(this.folheia + 1) % paginas.length]]; this.botaoDaMarca.pintar(false); }
      if (agora === 'marca') this.paginaDaMarca(q);
      else if (agora === 'forma') this.paginaDaForma(q);
      else this.paginaDeFusao(q);
    }
  }

  /** As páginas de uma fusão, na ordem em que o botão as vira. */
  paginasDe({ id, vista }) { return !vista ? ['fusao'] : DESPERTAS[id] ? ['fusao', 'marca', 'forma'] : ['fusao', 'marca']; }

  /** A prova da fusão e a forma que ela acorda. Antes da primeira vez, o desenho fica apagado. */
  paginaDaForma({ id }) {
    const g = this.pagina();
    const f = FUSOES[id];
    const d = DESPERTAS[id];
    const vezes = this.salvo.despertas[id] ?? 0;
    const { estado } = this;
    const agora = estado && desperta(estado, id);
    const acesa = vezes > 0 || agora;
    this.titulo.setText('Forma desperta');
    vaga(g, 435, 74, 88, acesa ? PEDRA.ouro : PEDRA.junta, acesa ? fundoDaCor(d.cor) : PEDRA.funda);
    if (acesa) for (const [x, y] of [[435, 74], [517, 74], [435, 156], [517, 156]]) ret(g, x, y, 6, 6, PEDRA.brilho);
    const icone = this.add.image(MEIO, 118, 'arte', f.icone).setScale(4);
    if (!acesa) icone.setTint(PEDRA.junta).setTintMode(Phaser.TintModes.FILL);
    this.partes.push(icone);
    this.escrever(168, d.nome, { escala: 2, cor: acesa ? d.cor : PEDRA.fraco });
    this.escrever(196, d.resumo);
    ret(g, 344, 254, 270, 1, PEDRA.junta);
    const y = this.escrever(260, `Prova: ${d.prova.texto}`, { cor: PEDRA.ouro });
    const prova = estado && provaDe(estado, id);
    if (prova) { ret(g, 364, y + 5, 230, 6, PEDRA.funda); ret(g, 365, y + 6, (228 * prova.feito) / prova.meta, 4, PEDRA.ouro); }
    this.escrever(prova ? y + 14 : y + 6, agora ? 'Desperta nesta subida.' : prova ? `Nesta subida: ${prova.conta}.` : 'A prova começa quando a fusão chega ao nível 3 e vale por uma subida.', { cor: agora ? PEDRA.sobe : PEDRA.fraco });
    if (vezes) this.escrever(326, vezes === 1 ? 'Você já a despertou 1 vez.' : `Você já a despertou ${vezes} vezes.`, { cor: PEDRA.fraco });
  }

  /** No alto da página: vira entre a fusão, a marca que ela deixa e a forma desperta. */
  porBotaoDaMarca() {
    const b = this.botaoDaMarca = botao(this, 522, 43, 98, { a: 19, tecla: 'E', nome: 'Ver marca' });
    this.add.zone(b.x, b.y, b.l, b.a).setOrigin(0).setInteractive({ useHandCursor: true }).on('pointerover', () => b.pintar(true)).on('pointerout', () => b.pintar(false)).on('pointerdown', () => this.virarPagina());
  }

  virarPagina() {
    const q = this.casas?.[this.nav.foco];
    if (this.aba || !q?.vista) return;
    tocar('menu');
    this.folheia = (this.folheia + 1) % this.paginasDe(q).length;
    this.mostrar(q);
  }

  /** O que a marca da fusão faz em cada tipo de inimigo, com o sinal que aparece em cima dele. */
  paginaDaMarca({ id }) {
    const g = this.pagina();
    const f = FUSOES[id];
    const m = MARCAS[id];
    this.titulo.setText('Marca da fusão');
    vaga(g, 344, 70, 34, f.cor, fundoDaCor(f.cor));
    this.partes.push(this.add.image(361, 87, 'arte', f.icone).setScale(2), texto(this, 388, 70, m.nome, { escala: 2, cor: PEDRA.ouro }), texto(this, 388, 93, f.nome, { cor: PEDRA.fraco }));
    Object.entries(TIPOS_DE_INIMIGO).forEach(([tipo, t], i) => {
      const y = 112 + i * 46;
      ret(g, 344, y, 270, 1, PEDRA.junta);
      if (i < 4) this.partes.push(this.add.image(352, y + 12, 'sinal_marca', i).setTint(f.cor));
      else { ret(g, 346, y + 9, 13, 6, PEDRA.funda); ret(g, 347, y + 10, 8, 4, f.cor); }
      this.partes.push(texto(this, 364, y + 5, t.nome, { cor: PEDRA.texto }), texto(this, 614, y + 5, t.regra, { origem: 1, cor: PEDRA.fraco }), texto(this, 346, y + 18, `${m[tipo]}.`, { largura: 268, cor: PEDRA.texto }));
    });
  }

  /** Escreve no meio da página e devolve onde o texto termina. */
  escrever(y, t, opcoes = {}) {
    const o = texto(this, MEIO, y, t, { origem: 0.5, alinhar: 1, largura: 268, cor: PEDRA.texto, ...opcoes });
    this.partes.push(o);
    return y + o.height;
  }

  pagina() {
    this.folha?.destroy();
    this.folha = this.add.graphics();
    return this.folha;
  }

  /** A página do conjunto: o que duas e três peças dão. O que já vale fica verde. */
  paginaDoConjunto(d) {
    const g = this.pagina();
    this.titulo.setText(d.extra);
    vaga(g, 435, 74, 88, d.cor, fundoDaCor(d.cor));
    this.partes.push(this.add.image(MEIO, 118, 'arte', d.icone).setScale(4));
    let y = this.escrever(170, d.nome, { escala: 2, cor: d.cor }) + 6;
    d.partes.forEach((t, i) => { y = this.escrever(y, t, { cor: d.vale >= i + 2 ? PEDRA.sobe : PEDRA.texto }) + 6; });
    ret(g, 344, 302, 270, 1, PEDRA.junta);
    this.escrever(312, d.falta, { cor: PEDRA.fraco });
  }

  /** À direita do desenho de uma peça de herói: com o que ela rende mais. */
  combinacoes(lista) {
    this.partes.push(texto(this, 446, 72, 'Combina com', { cor: PEDRA.ouro }));
    lista.forEach((c, i) => {
      const y = 98 + i * 24;
      // Uma fusão que você ainda não conhece só mostra os elementos.
      const oculta = c.tipo === 'fusao' && !revelada(c.id, this.usos, this.estado);
      const icone = this.add.image(456, y, 'arte', c.icone);
      if (oculta) icone.setTint(PEDRA.pedra).setTintMode(Phaser.TintModes.FILL);
      const nome = oculta ? `Fusão de ${FUSOES[c.id].par.map((e) => PODERES[e].elemento).join(' e ')}` : c.nome;
      this.partes.push(icone, texto(this, 472, y - 7, nome, { cor: oculta ? PEDRA.fraco : c.cor }));
    });
  }

  /** A Ruptura por inteiro: a frase, os níveis lado a lado e em que magia ela está. */
  paginaDaRuptura(d) {
    const g = this.pagina();
    this.titulo.setText(d.extra);
    vaga(g, 435, 74, 88, d.cor, fundoDaCor(d.cor));
    this.partes.push(this.add.image(MEIO, 118, 'arte', d.icone).setScale(4));
    this.escrever(170, d.nome, { escala: 2, cor: d.cor });
    this.escrever(200, d.texto);
    const cada = Math.floor(273 / d.valores.length); // a página inteira, dividida pelos níveis
    const l = cada - 3;
    d.valores.forEach((v, i) => {
      const x = 344 + i * cada;
      const agora = d.nivel === i + 1;
      vaga(g, x, 232, l, agora ? d.cor : PEDRA.junta, agora ? fundoDaCor(d.cor) : PEDRA.faixa, 32);
      this.partes.push(texto(this, x + l / 2, 234, `Nível ${i + 1}`, { origem: 0.5, cor: agora ? PEDRA.texto : PEDRA.fraco }), texto(this, x + l / 2, 247, v, { origem: 0.5, cor: agora ? d.cor : PEDRA.texto }));
    });
    this.escrever(268, d.legenda, { cor: PEDRA.fraco });
    ret(g, 344, 288, 270, 1, PEDRA.junta);
    const y = d.onde ? this.escrever(294, d.onde, { cor: PEDRA.sobe }) + 2 : 298;
    this.escrever(y, d.falta, { cor: PEDRA.fraco });
  }

  paginaDeItem(d) {
    if (d.conjunto) { this.paginaDoConjunto(d); return; }
    if (d.valores) { this.paginaDaRuptura(d); return; }
    const g = this.pagina();
    this.titulo.setText(d.visto ? d.extra ?? 'Você já usou' : this.aba === CAMINHO ? 'Ainda não seguido' : this.aba < RELIQUIA ? 'Ainda não usado' : 'Ainda não encontrado');
    const x = d.combina ? 346 : 435;
    const rara = d.visto && d.raridade !== undefined; // uma peça que você já teve mostra a casa dela
    if (rara) this.partes.push(casaDePeca(this, x, 74, 88, d.raridade, { escala: 2 }));
    else vaga(g, x, 74, 88, d.visto ? d.cor : PEDRA.junta, d.visto ? fundoDaCor(d.cor) : PEDRA.funda);
    const icone = this.add.image(x + 44, rara ? 114 : 118, 'arte', d.icone).setScale(4);
    if (d.combina) this.combinacoes(d.combina);
    if (!d.visto) icone.setTint(PEDRA.junta).setTintMode(Phaser.TintModes.FILL);
    this.partes.push(icone);
    this.escrever(170, d.nome, { escala: 2, cor: d.visto ? d.cor : PEDRA.fraco });
    if (d.visto) {
      let y = this.escrever(200, d.texto);
      if (d.preco) y = this.escrever(y + 3, d.preco, { cor: PEDRA.cai });
      y = Math.max(262, y + 6);
      ret(g, 344, y, 270, 1, PEDRA.junta);
      this.escrever(y + 10, d.falta, { cor: PEDRA.fraco });
    } else {
      if (d.antes) { this.escrever(200, d.antes); ret(g, 344, 292, 270, 1, PEDRA.junta); }
      this.escrever(d.antes ? 302 : 202, d.falta, d.antes ? { cor: PEDRA.fraco } : {});
    }
  }

  /** Acende a linha e a coluna da casa em foco. */
  pintarEscada(foco) {
    const g = this.g.clear();
    const alvo = this.estado && alvoAtual(this.estado);
    for (const q of this.casas) {
      const cruz = q.c === foco.c || q.linha === foco.linha;
      vaga(g, q.x, q.y, 25, q === foco || q.id === alvo ? PEDRA.ouro : q.vista ? FUSOES[q.id].cor : PEDRA.junta, q.id === alvo ? 0x5a4414 : cruz ? 0x2c2944 : PEDRA.funda);
    }
    this.elementos.forEach(({ linha, coluna }, n) => { for (const o of [linha, coluna]) o?.setAlpha(n === foco.c || n === foco.linha ? 1 : 0.5); });
  }

  paginaDeFusao({ id, vista }) {
    const g = this.pagina();
    const f = FUSOES[id];
    const cor = vista ? f.cor : PEDRA.pedra;
    const { estado } = this;
    this.titulo.setText(vista ? 'Fusão' : 'Ainda não descoberta');
    f.par.forEach((e, i) => {
      const d = PODERES[e];
      const x = i ? 560 : 352;
      vaga(g, x, 74, 46, d.cor);
      ret(g, i ? 517 : 398, 96, 43, 2, d.cor);
      this.partes.push(this.add.image(x + 23, 97, 'arte', d.icone).setScale(2), texto(this, x + 23, 122, d.elemento, { origem: 0.5, cor: d.cor }));
    });
    vaga(g, 441, 68, 76, cor, vista ? fundoDaCor(f.cor) : PEDRA.funda);
    this.partes.push(vista ? this.add.image(MEIO, 106, 'arte', f.icone).setScale(4) : texto(this, MEIO + 1, 82, '?', { escala: 4, origem: 0.5, cor }));
    this.escrever(152, vista ? f.nome : '???', { escala: 2, cor: vista ? PEDRA.ouro : PEDRA.pedra });
    this.escrever(182, vista ? f.resumo : f.pista);

    ret(g, 344, 262, 270, 1, PEDRA.junta);
    const usos = this.usos[id];
    const feita = usos ? (usos === 1 ? 'Você já fez 1 vez.' : `Você já fez ${usos} vezes.`) : 'Você ainda não fez.';
    if (!estado) { this.escrever(272, feita, { cor: PEDRA.fraco }); this.escrever(288, 'Leve os dois poderes ao nível 5 para fundir. Ela herda algo do caminho de cada um.', { cor: PEDRA.fraco }); return; }
    const herda = nomesDasHerancas(estado, id);
    if (herda) this.escrever(302, `${estado.fusoesFeitas.includes(id) ? 'Herdou' : 'Vai herdar'} ${herda}.`, { cor: PEDRA.ouro });
    const c = caminho(estado, id);
    c.partes.forEach((p, i) => {
      const d = PODERES[p.elemento];
      this.partes.push(texto(this, 372, 222 + i * 16, d.elemento, { cor: d.cor }), texto(this, 586, 222 + i * 16, `${p.nivel} de ${p.pede}`, { origem: 1, cor: PEDRA.fraco }));
      pontos(g, 440, 226 + i * 16, p.nivel, p.pede, d.cor, 14, 6);
    });
    if (estado.fusoesFeitas.includes(id)) this.escrever(272, 'Já feita nesta partida.', { cor: PEDRA.sobe });
    else if (!alcancavel(estado, id)) this.escrever(272, 'Você baniu esta magia nesta partida.', { cor: PEDRA.cai });
    else {
      const segue = alvoAtual(estado) === id;
      this.escrever(270, segue ? 'Você está seguindo esta fusão.' : feita, { cor: segue ? PEDRA.ouro : PEDRA.fraco });
      this.escrever(288, segue ? 'As cartas dela vêm marcadas.' : 'Seguir marca as cartas que levam até ela.', { cor: PEDRA.fraco });
      // Só mostra a tecla: com o mouse, basta clicar na casa da fusão.
      this.escrever(318, segue ? 'Enter ou clique: largar' : 'Enter ou clique: seguir', { cor: PEDRA.texto });
    }
  }

  /** Marca ou solta a fusão em foco como alvo da partida. */
  seguir(id) {
    if (!this.estado || !alcancavel(this.estado, id)) return;
    marcarAlvo(this.estado, id);
    tocar('carta');
    this.mostrar(this.casas[this.nav.foco]);
  }

  voltar() {
    tocar('menu');
    this.scene.stop();
    this.scene.resume(this.volta);
  }
}
