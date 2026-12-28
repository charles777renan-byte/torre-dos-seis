import { INIMIGOS, LIMITE_INIMIGOS, VAGAS_RESERVADAS } from '../dados/inimigos.js';
import { CHEFES } from '../dados/chefes.js';
import { ELITES } from '../dados/eventos.js';
import { Grade } from '../sistemas/grade.js';
import { tocar } from '../sistemas/som.js';
import { pontoDeSurgimento } from '../sistemas/surgimento.js';
import { distanciaAoSegmento, diferencaDeAngulo } from '../sistemas/geometria.js';
import { ACERTO, corDoCorpo } from '../dados/impacto.js';
import { ABRACO, HEROIS } from '../dados/herois.js';
import { Alcateias } from './Alcateias.js';
import { Cantos } from './Cantos.js';
import { Escudos } from './Escudos.js';
import { Arremessos } from './Arremessos.js';
import { Sopros } from './Sopros.js';
import { Ritos } from './Ritos.js';
import { Salamandras } from './Salamandras.js';
import { SOPRO } from '../dados/inimigosDoNinho.js';
import { Tocas } from './Tocas.js';
import { Barris } from './Barris.js';
import { Automatos, Prensas } from './Automatos.js';
import { Torretas } from './Torretas.js';
import { Cinzas } from './Cinzas.js';
import { Centelhas } from './Centelhas.js';

const DISTANCIA_MAXIMA = 520;
const ESPACO = 13;
const ATRACAO_ALIADO = 75;
const GELO = 0x9fdcff;
const CHOQUE = 0xffe88a;
const MOLHADO = 0x86a8ff;
const TONTO = 0xe8d49a;
const MARCAS = 60; // flocos de lentidão à vista
const GEADA = 0xb4dcff; // com Setsu, quem está lento fica com cor de frio: é nele que o martelo dói mais
const ESTRELA = 0xffe14a; // giram na cabeça de quem está levando mais dano
const ESTRELAS_NO_MAXIMO = 24;
const ATRITO = 7; // com que pressa o empurrão acaba
const ATRITO_NO_GELO = 3.5; // no gelo, quem é empurrado voa o dobro
const PERTO = 20; // distância do corpo em que o inimigo estica as mãos
const CAPACIDADE = LIMITE_INIMIGOS + VAGAS_RESERVADAS;

/** A cor do golpe com só uma parte da força: por cima do desenho, menos cor é menos luz. */
const enfraquecer = (cor, f) => (Math.round(((cor >> 16) & 255) * f) << 16) | (Math.round(((cor >> 8) & 255) * f) << 8) | Math.round((cor & 255) * f);

/** Listas de quadros de cada tipo, normais e com contorno dourado de elite. */
const visuais = new Map();
function visualDe(t, elite) {
  if (!visuais.has(t)) {
    const listas = { quadros: t.quadros, ataque: t.ataque ?? [], morte: t.morte ?? [] };
    visuais.set(t, [listas, Object.fromEntries(Object.entries(listas).map(([k, l]) => [k, l.map((q) => `${q}_e`)]))]);
  }
  return visuais.get(t)[elite ? 1 : 0];
}

function piscar(e, dt) {
  if (e.brilho > 0) e.brilho -= dt;
  if (e.aceso > 0) e.aceso -= dt;
  if (e.amassa > 0) e.amassa -= dt;
}

/** Todos os inimigos. Os objetos são criados uma vez e reaproveitados. */
export class Horda {
  constructor(cena) {
    this.cena = cena;
    this.vivos = [];
    this.livres = [];
    this.grade = new Grade(24, 48, 40, CAPACIDADE);
    this.vizinhos = new Int32Array(CAPACIDADE);
    this.par = 0;
    this.isca = null; // quem todas as miras preferem, se estiver ao alcance: o ovo da Fênix
    for (let i = 0; i < CAPACIDADE; i++) {
      this.livres.push({
        sprite: cena.add.image(0, 0, 'arte', 'slime_0').setVisible(false),
        vivo: false, x: 0, y: 0, kx: 0, ky: 0, vida: 0, dano: 0, energia: 0, velocidade: 0,
        raio: 0, brilho: 0, amassa: 0, amassado: false, fase: 0, quadro: '', tipo: null, numero: null, onda: 0,
      });
    }
    this.cascas = Array.from({ length: 120 }, () => cena.add.image(0, 0, 'casca', 0).setDepth(10.5).setAlpha(0.8).setVisible(false));
    this.cascasEmUso = 0;
    this.escudos = Array.from({ length: LIMITE_INIMIGOS }, () => cena.add.image(0, 0, 'arte', 'escudo').setDepth(10.6).setVisible(false));
    this.escudosEmUso = 0;
    this.marcas = []; // flocos sobre quem está lento, só com Setsu
    this.marcasEmUso = 0;
    this.estrelas = cena.add.graphics().setDepth(12.5);
    this.estrelas.porCima = true;
    this.comEstrelas = false;
    this.maiorRaio = 12;
    this.nascidos = 0;
    this.contagem = new Map(); // tipo → quantos corpos dele estão em uso
    this.alcateias = new Alcateias(this);
    this.cantos = new Cantos(this);
    this.broqueis = new Escudos(this); // "escudos", ali em cima, são as cascas da Nevasca
    this.arremessos = new Arremessos(this);
    this.sopros = new Sopros(this);
    this.ritos = new Ritos(this);
    this.salamandras = new Salamandras(this);
    this.tocas = cena.tocas = new Tocas(this);
    this.barris = cena.barris = new Barris(this);
    this.cinzas = new Cinzas(this);
    this.centelhas = new Centelhas(this);
    this.automatos = new Automatos(this);
    this.torretas = new Torretas(this);
    this.prensas = new Prensas(this);
    this.escuro = null; // no apagão da Oficina, a função que dá a cor de cada um
    this.modulos = [this.broqueis, this.arremessos, this.sopros, this.ritos, this.salamandras, this.tocas, this.barris, this.cinzas, this.centelhas, this.automatos, this.torretas, this.prensas];
  }

  /** Quem cuida deste tipo de inimigo, além da própria Horda; null para os comuns. */
  moduloDe(t) { return t.broquel ? this.broqueis : t.arremesso ? this.arremessos : t.sopro && !t.chefe ? this.sopros : t.rito ? this.ritos : t.rastro ? this.salamandras : t.toca ? this.tocas : t.pavio ? this.barris : t.rebites ? this.cinzas : t.estoura ? this.centelhas : t.eixos ? this.automatos : t.tiro ? this.torretas : t.prensa ? this.prensas : null; }

  /** Vagas para a horda comum. As reservadas ficam para chefes, elites e casulos. */
  get vagas() { return Math.max(0, this.livres.length - VAGAS_RESERVADAS); }

  /** Ainda cabe um grupo deste tipo? "pedidos" são os que já estão a caminho sem estar na horda. */
  cabe(id, pedidos = 0) {
    const t = INIMIGOS[id];
    if (!t?.maximo) return true;
    return (this.contagem.get(t) ?? 0) + pedidos + (t.grupo ?? 1) <= t.maximo;
  }

  /** Três lobos que chegam juntos passam a caçar juntos. */
  agrupar(lista) { return this.alcateias.juntar(lista); }

  criar(id, x, y, multVida, multDano, elite = false) {
    const e = this.livres.pop();
    if (!e) return null;
    const t = INIMIGOS[id] ?? CHEFES[id] ?? id; // a peça solta do Colosso traz a própria ficha
    const tamanho = elite ? ELITES.tamanho : 1;
    const vida = t.vida * multVida * (elite ? ELITES.vida : 1);
    Object.assign(e, {
      vivo: true, x, y, kx: 0, ky: 0, vida, vidaMax: vida, dano: t.dano * multDano * (elite ? ELITES.dano : 1),
      energia: t.energia * (elite ? ELITES.energia : 1),
      velocidade: t.velocidade * (0.9 + Math.random() * 0.2), raio: t.raio * tamanho, escala: tamanho, brilho: 0, aceso: 0, proximoBranco: 0, proximaCor: 0, elemento: null, amassa: 0, amassado: false, proximoClarao: 0,
      fase: Math.random() * 8, perto: false, bote: 0, quadro: '', tipo: t, numero: null, onda: 0,
      preso: 0, gelo: false, estilhaco: 0, queima: 0, danoQueima: 0, fonteQueima: 'tornado', tique: 0, cercaAte: 0, frioAte: 0, pira: false, acumulado: 0,
      molhado: 0, forcaMolhado: 0, tonto: 0, suspenso: false, serie: ++this.nascidos,
      alvo: null, buscaAlvo: Math.random() * 0.4, vx: 0, vy: 0,
      elite, remontado: false, manso: 0, atravessa: Boolean(t.atravessa), marcha: 0, visual: visualDe(t, elite), quadroFixo: null,
      sobe: (t.sobe ?? 0) * tamanho, firmeza: elite ? Math.max(0.6, t.firmeza) : t.firmeza, escudo: false, intocavel: false, cor: null, altura: 0, lento: 0, exposto: false, fontes: null, engolido: false, sobrecarga: 0, foraDoTempo: false, pedra: false,
      modo: 0, espera: t.choca?.tempo ?? Math.random() * 2, controle: null, proximoBrilho: 0,
      cabeca: null, fragil: 0, fragilAte: 0, insiste: 0, insisteAte: 0, trincaAte: 0, trincaForca: 0, trincaDe: null, trio: null,
      modulo: null, broquel: 0, broquelMax: 0, quebrado: false, mira: 0, soprado: false, ligado: null, curado: false, dorme: false,
      debaixo: false, mergulhos: 0, menor: false, // ver Tocas e Barris
      estreia: false, // está se apresentando: nada o prende. Ver Momentos.solo
      naFila: false, vez: 0, atirou: false, plantada: false, pertinho: false, aonde: null, postoX: 0, postoY: 0, // ver Automatos e Torretas
      queimouNa: 0, // em que maré a lava já o pegou
      marca: null, marcaAte: 0, marcaPronta: 0, marcaDano: 0, marcaMem: null, jeito: null, erra: 0, fraco: false, golpeMarcado: 0, arrasto: 1, arrastoAte: 0, tom: 0xffffff, tomAte: 0, barras: null, // ver Marcas
      daCena: false, cacador: false, segurou: -1, // faz parte de uma cena do andar, e quando o broquel dele segurou o último golpe
    });
    e.modulo = this.moduloDe(t);
    if (t.broquel) this.broqueis.nascer(e);
    else if (t.rebites) this.cinzas.nascer(e);
    if (t.eixos) e.velocidade = t.velocidade; // todos no mesmo passo: é o que mantém a fila
    this.contagem.set(t, (this.contagem.get(t) ?? 0) + 1);
    if (t.atravessa) this.mirar(e);
    this.maiorRaio = Math.max(this.maiorRaio, e.raio);
    e.sprite.setTint(0xffffff).setTintMode(Phaser.TintModes.MULTIPLY).setVisible(true).setPosition(x, y).setScale(tamanho).setRotation(0).setAlpha(1);
    if (e.sprite.flipY) e.sprite.flipY = false; // o corpo de antes pode ter caído de costas
    this.vivos.push(e);
    this.cena.mundo.evento?.aoSurgir(e);
    return e;
  }

  /** Define a travessia em linha reta, passando perto de Asahi. */
  mirar(e, desvioX = (Math.random() - 0.5) * 90, desvioY = (Math.random() - 0.5) * 90) {
    const dx = this.cena.jogador.x + desvioX - e.x;
    const dy = this.cena.jogador.y + desvioY - e.y;
    const d = Math.hypot(dx, dy) || 1;
    e.vx = dx / d;
    e.vy = dy / d;
  }

  /** Imobiliza. Com gelo, a morte solta estilhaços de "estilhaco" de dano. */
  prender(e, tempo, estilhaco = 0, fonte = 'gelo') {
    tempo *= this.cena.atuais.efeitos;
    if (e.tipo.chefe) { e.lento = Math.max(e.lento, tempo); return; } // chefes só ficam mais lentos
    if (e.estreia) return;
    if (e.tipo.pulo || e.modulo) this.largarBote(e); // preso, o bote do Lobo não sai mais. O Javali das Ruínas segue como sempre foi
    if (estilhaco > e.estilhaco) e.fonteEstilhaco = fonte;
    e.preso = Math.max(e.preso, tempo);
    e.gelo = estilhaco > 0 || (e.gelo && e.preso > 0);
    e.estilhaco = Math.max(e.estilhaco, estilhaco);
  }

  /** Prende numa casca de gelo, sem estilhaços: é o gelo de Setsu. */
  congelar(e, tempo) { this.prender(e, tempo); if (e.preso > 0) e.gelo = true; }

  /** O sopro de gelo passou por aqui: tira a casca e congela os comuns. Quem fica assim se parte na Disparada sem gastar faísca. Devolve true se congelou. */
  soprar(e, tempo = SOPRO.prende) {
    if (!e.vivo || e.tipo.chefe) return false;
    e.escudo = false;
    if (e.elite || e.estreia) return false;
    this.prender(e, tempo, e.vidaMax * SOPRO.estilhaco, 'sopro');
    e.soprado = true;
    return true;
  }

  /** Devolve parte da vida. Chefe, nunca; elite, uma vez só. Devolve quanto curou. */
  curar(e, parte) {
    if (!e.vivo || e.tipo.chefe || (e.elite && e.curado)) return 0;
    const cura = Math.min(e.vidaMax - e.vida, e.vidaMax * parte);
    e.vida += cura;
    if (cura > 0) e.curado = true;
    return cura;
  }

  /** Parte o broquel de uma vez: pisão, bloco que cai ou Disparada de frente. Devolve true se havia o que partir. */
  quebrarBroquel(e) { return e.tipo.rebites ? this.cinzas.quebrar(e) : e.broquel > 0 && this.broqueis.quebrar(e); }

  /** Tira os vivos destes tipos, sem prêmio e sem contar abate. Elites ficam. */
  dispensar(ids) {
    for (const e of this.vivos) {
      if (!e.vivo || e.elite || !ids.some((id) => INIMIGOS[id] === e.tipo)) continue;
      this.cena.perigos.apagarDe(e);
      e.vivo = false;
      e.sprite.setVisible(false);
      this.cena.efeitos.queda(e);
    }
  }

  /** Abre lugar para uma cena do andar: saem, sem prêmio, os comuns que estão longe da tela. Devolve true quando já cabem "quantos"; senão, é só pedir de novo no quadro seguinte. */
  abrirVagas(quantos) {
    let faltam = quantos - this.vagas;
    if (faltam <= 0) return true;
    const { jogador } = this.cena;
    for (const e of this.vivos) {
      if (!e.vivo) { faltam--; continue; } // já caiu: a vaga dele volta sozinha
      if (faltam <= 0) break;
      if (e.elite || e.tipo.chefe || (e.modulo && (e.modo || !e.modulo.comum)) || e.daCena || e.trio || (Math.abs(e.x - jogador.x) < 340 && Math.abs(e.y - jogador.y) < 205)) continue;
      e.vivo = false;
      e.sprite.setVisible(false);
      faltam--;
    }
    return false;
  }

  /** Põe fogo comum: fere aos poucos em nome do poder "fonte". */
  queimar(e, tempo, dano, fonte) {
    e.queima = Math.max(e.queima, tempo * this.cena.atuais.efeitos);
    e.danoQueima = dano;
    e.fonteQueima = fonte;
  }

  /** Encharca: qualquer poder passa a causar mais dano nele. */
  molhar(e, tempo, forca) {
    if (e.molhado <= 0) e.forcaMolhado = 0;
    e.molhado = Math.max(e.molhado, tempo * this.cena.atuais.efeitos);
    e.forcaMolhado = Math.max(e.forcaMolhado, forca);
  }

  /** Leva mais dano por um tempo. Vale também em chefes. Fica sempre a maior força. */
  fragilizar(e, tempo, forca) {
    const agora = this.cena.estado.tempo;
    if (e.fragilAte <= agora) e.fragil = 0;
    e.fragil = Math.max(e.fragil, forca);
    e.fragilAte = Math.max(e.fragilAte, agora + tempo);
  }

  /** Atordoa: anda devagar e não consegue lançar nada. */
  tontear(e, tempo) { if (!e.tipo.chefe && !e.estreia) e.tonto = Math.max(e.tonto, tempo * this.cena.atuais.efeitos * (1 + (this.cena.estado.equipamento?.frio ?? 0))); }

  /** Quem é parado no meio do aviso perde o bote, e a linha do chão some com ele. */
  largarBote(e) {
    if (e.modulo) { e.modulo.largar(e); return; }
    if (e.modo !== 1) return;
    this.cena.perigos.apagarDe(e);
    e.modo = 0;
    e.espera = (e.tipo.investida ?? e.tipo.pulo)?.descanso ?? 0.5;
  }

  /** Tira do chão: quem suspendeu passa a mover o inimigo, até soltá-lo. */
  suspender(e) {
    if (e.tipo.chefe || e.suspenso || e.estreia || !e.vivo) return false;
    this.largarBote(e);
    e.suspenso = true;
    e.kx = 0;
    e.ky = 0;
    return true;
  }

  soltar(e) { e.suspenso = false; e.altura = 0; }

  /** Empurra sem dar impulso: a parte que ele cede depende da firmeza. */
  deslocar(e, dx, dy) {
    if (e.tipo.chefe) return;
    e.x += dx * (1 - e.firmeza);
    e.y += dy * (1 - e.firmeza);
  }

  /** Arrasta o inimigo em direção a um ponto. */
  puxar(e, x, y, velocidade, dt) {
    const dx = x - e.x;
    const dy = y - e.y;
    const d = Math.hypot(dx, dy);
    if (d < 6) return;
    const passo = Math.min(d, velocidade * (1 - e.firmeza) * dt);
    e.x += (dx / d) * passo;
    e.y += (dy / d) * passo;
  }

  /** Setsu: por quantos segundos quem encosta fica lento. Nos outros heróis, zero. */
  get abraco() { return HEROIS[this.cena.estado.heroi]?.dom?.id === 'abraco' ? ABRACO.lento : 0; }

  /** Encostou em você. A Disparada acesa atropela os comuns; quem está manso não fere. */
  encostar(e, dano, contato = false) {
    const { jogador } = this.cena;
    if (!e.elite && (this.cena.dons?.atropela?.(e) || jogador.atropelar?.(e))) return;
    if (e.manso <= 0 && !this.cena.marcas?.aoAtacar(e)) jogador.ferir(dano, e.tipo, contato);
  }

  /** O corpo volta para a pilha dos que podem nascer. */
  guardar(e) {
    this.livres.push(e);
    this.contagem.set(e.tipo, this.contagem.get(e.tipo) - 1);
  }

  /** Tira da lista os que caíram, e as vagas deles se abrem. */
  recolher() {
    const { vivos } = this;
    for (let i = vivos.length - 1; i >= 0; i--) {
      if (vivos[i].vivo) continue;
      if (!vivos[i].debaixo) this.guardar(vivos[i]); // quem cavou guarda a vaga para voltar
      vivos[i] = vivos[vivos.length - 1];
      vivos.pop();
    }
  }

  avancar(dt) {
    const { jogador, chao } = this.cena;
    const { vivos } = this;
    // Antes de recolher os corpos: o trio precisa saber quem dele caiu.
    this.alcateias.avancar(dt);
    this.cantos.avancar(dt);
    for (const m of this.modulos) m.avancar(dt);

    // Retira os que caíram no quadro anterior e monta a grade.
    this.recolher();
    this.grade.limpar(jogador.x, jogador.y);
    this.maiorRaio = 12;
    for (let i = 0; i < vivos.length; i++) {
      this.grade.inserir(i, vivos[i].x, vivos[i].y);
      this.maiorRaio = Math.max(this.maiorRaio, vivos[i].raio);
    }
    const pressaGeral = this.cena.mundo.velocidade;
    const { especial } = this.cena;
    const abraco = this.abraco;
    const { marcas } = this.cena;
    const { distancia } = this.cena.poderes; // Distância Infinita, se estiver com você

    this.par ^= 1;
    const atrito = Math.exp(-ATRITO * dt);
    const deslize = Math.exp(-ATRITO_NO_GELO * dt);
    for (let i = 0; i < vivos.length; i++) {
      const e = vivos[i];
      if (!e.vivo) continue; // caiu durante este mesmo quadro
      let dx = jogador.x - e.x;
      let dy = jogador.y - e.y;
      const dist = Math.hypot(dx, dy) || 1;

      if (e.queima > 0) {
        e.queima -= dt;
        e.tique -= dt;
        if (e.tique <= 0) {
          e.tique = 0.5;
          this.cena.ardendo = true;
          this.cena.danificar(e, e.danoQueima * 0.5, e.fonteQueima, e.x, e.y, 0);
          this.cena.ardendo = false;
          if (!e.vivo) continue;
        }
      }

      if (e.molhado > 0) e.molhado -= dt;
      if (e.suspenso) { piscar(e, dt); continue; }

      if (e.tipo.chefe) {
        // Quem move o chefe é o próprio controle, em src/chefes.
        piscar(e, dt);
        if (e.lento > 0) e.lento -= dt;
        if (dist < e.raio + 12 && e.controle?.trombar?.()) continue; // a sua Disparada o derrubou: ninguém se fere
        if (!e.intocavel && !(e.manso > 0) && dist < e.raio + 6) jogador.ferir(e.dano, e.tipo); // caído ou encalhado, o chefe não fere
        continue;
      }

      if (dist > DISTANCIA_MAXIMA && !e.daCena) { // quem é de uma cena fica no lugar dele até ela acabar
        if (e.tipo.some) { e.vivo = false; e.sprite.setVisible(false); continue; }
        const p = (e.trio && this.alcateias.lugarDe(e)) || pontoDeSurgimento(jogador.x, jogador.y, jogador.dir.x, jogador.dir.y);
        e.x = p.x;
        e.y = p.y;
        e.kx = 0;
        e.ky = 0;
        if (e.tipo.atravessa) this.mirar(e);
        else { e.atravessa = false; e.marcha = 0; }
        continue;
      }

      e.x += e.kx * dt;
      e.y += e.ky * dt;
      // Só quem está voando pergunta pelo chão.
      const solta = e.kx * e.kx + e.ky * e.ky > 400 && chao?.em(e.x, e.y) === 'gelo' ? deslize : atrito;
      e.kx *= solta;
      e.ky *= solta;
      piscar(e, dt);
      if (e.preso > 0) {
        e.preso -= dt;
        if (e.preso <= 0) { e.gelo = false; e.estilhaco = 0; e.soprado = false; }
        continue;
      }

      if (e.marcha > 0 && (e.marcha -= dt) <= 0) e.atravessa = Boolean(e.tipo.atravessa);
      if (e.sobrecarga > 0) e.sobrecarga -= dt;
      const pressa = pressaGeral * especial.ritmoDe(e) * (distancia?.ritmoEm(dist) ?? 1) * (e.arrastoAte > 0 ? marcas.ritmoDe(e) : 1);
      e.fase += dt * e.tipo.ritmo * pressa;
      e.perto = dist < e.raio + PERTO;
      if (abraco > 0 && dist < e.raio + 6 + ABRACO.folga) this.tontear(e, abraco); // antes de cada um decidir como anda
      if (e.bote > 0) e.bote -= dt;
      if (e.tonto > 0) e.tonto -= dt;
      if (e.jeito && marcas.mover(e, dt, pressa)) { // a marca de uma fusão manda no passo dele
        if ((i & 1) === this.par) this.separar(i, e, dt * 2);
        if (dist < e.raio + 6) this.encostar(e, e.dano, !e.elite);
        if (e.manso > 0) e.manso -= dt;
        continue;
      }
      let ritmo = pressa * (e.sobrecarga > 0 ? 1.5 : 1) * (e.tonto > 0 ? 0.45 : 1);
      if (e.tipo.choca) { if ((e.espera -= dt) <= 0) { this.cena.eclodir(e); continue; } }
      else if (e.modulo) {
        const anda = e.modulo.mover(e, dt, dist, pressa * (e.tonto > 0 ? 0.45 : 1));
        if (anda < 0) {
          if (e.manso > 0) e.manso -= dt;
          if (dist < e.raio + 6) this.encostar(e, e.dano, e.modo !== 2 && !e.elite);
          continue;
        }
        ritmo *= anda;
      } else if (e.tipo.disparo) ritmo *= this.lancar(e, dt, dist);
      else if (e.tipo.investida && this.investir(e, dt, dist, pressa)) {
        if (dist < e.raio + 6) this.encostar(e, e.dano);
        continue;
      } else if (e.trio && this.alcateias.mover(e, dt, dist, pressa * (e.tonto > 0 ? 0.45 : 1))) {
        if (e.manso > 0) e.manso -= dt;
        if (!e.modo && (i & 1) === this.par) this.separar(i, e, dt * 2);
        if (dist < e.raio + 6) this.encostar(e, e.dano, e.modo !== 2 && !e.elite);
        continue;
      } else if (e.tipo.canta) ritmo *= this.cantos.mover(e, dt, dist);
      else if (e.modo === 3) { // caído ou preso no gelo
        if ((e.espera -= dt) <= 0) e.modo = 0;
        ritmo = 0;
      }
      e.buscaAlvo -= dt;
      if (e.buscaAlvo <= 0) { e.buscaAlvo = 0.4; e.alvo = this.aliadoPerto(e); }
      let distAlvo = dist;
      if (e.atravessa) {
        dx = e.vx;
        dy = e.vy;
      } else {
        if (e.alvo?.vivo) { dx = e.alvo.x - e.x; dy = e.alvo.y - e.y; distAlvo = Math.hypot(dx, dy) || 1; }
        dx /= distAlvo;
        dy /= distAlvo;
      }
      const passo = distAlvo > (e.alvo?.vivo ? 12 : 4) ? e.velocidade * ritmo * dt : 0;
      e.x += dx * passo;
      e.y += dy * passo;
      e.sprite.flipX = dx < 0;

      // Cada inimigo se afasta dos vizinhos em quadros alternados.
      if (e.modo !== 3 && (i & 1) === this.par) this.separar(i, e, dt * 2);

      if (dist < e.raio + 6) this.encostar(e, e.dano * (e.sobrecarga > 0 ? 1.5 : 1), !e.elite);
      if (e.manso > 0) e.manso -= dt;
    }
  }

  /** Durante o Tempo Parado só o piscar dos golpes continua. */
  avancarParada(dt) { this.cinzas.relogio += dt; for (const e of this.vivos) piscar(e, dt); }

  /** Xamã: para a distância e lança o feitiço. Devolve o quanto ainda anda. */
  lancar(e, dt, dist) {
    const t = e.tipo.disparo;
    if (e.tonto > 0) return 1;
    e.espera -= dt;
    if (dist > t.distancia + 40) return 1;
    if (e.espera < 0.25) e.bote = 0.3;
    if (e.espera <= 0) {
      const { jogador, projeteis } = this.cena;
      e.espera = t.ritmo * (0.8 + Math.random() * 0.5);
      projeteis.disparar(e.x, e.y, Math.atan2(jogador.y - e.y, jogador.x - e.x), t.velocidade, e.dano, e.tipo, null, 6, e);
      tocar('xamaLanca', e);
    }
    return dist > t.distancia ? 1 : 0;
  }

  /** Javali: avisa com uma linha, dispara em frente e descansa. Devolve true se já se moveu. */
  investir(e, dt, dist, pressa) {
    const t = e.tipo.investida;
    e.espera -= dt;
    if (e.modo === 0) {
      if (e.espera > 0 || dist > t.alcance) return false;
      this.mirar(e, 0, 0);
      e.modo = 1;
      e.espera = t.preparo;
      const alcance = t.velocidade * t.duracao;
      this.cena.perigos.criar({ forma: 'faixa', x: e.x, y: e.y, x2: e.x + e.vx * alcance, y2: e.y + e.vy * alcance, largura: 8, aviso: t.preparo, ativo: 0, dono: e });
      tocar('javaliAvisa', e);
    } else if (e.modo === 1) {
      e.sprite.flipX = e.vx < 0;
      if (e.espera <= 0) { e.modo = 2; e.espera = t.duracao; tocar('javaliCorre', e); }
    } else {
      e.x += e.vx * t.velocidade * pressa * dt;
      e.y += e.vy * t.velocidade * pressa * dt;
      if (e.espera <= 0) { e.modo = 0; e.espera = t.descanso; }
    }
    return true;
  }

  /** O andar foi vencido: todos se desfazem, sem contar como abate. */
  dissipar() {
    this.cena.marcas?.limpar();
    this.alcateias.limpar();
    this.cantos.limpar();
    for (const m of this.modulos) m.limpar();
    for (const e of this.vivos) {
      if (!e.vivo) continue;
      e.vivo = false;
      e.sprite.setVisible(false);
      if (Math.abs(e.x - this.cena.jogador.x) < 340 && Math.abs(e.y - this.cena.jogador.y) < 200) this.cena.efeitos.queda(e);
    }
  }

  /** Aliado que chama a atenção deste inimigo, se houver. */
  aliadoPerto(e) {
    let melhor = null;
    let menor = 1; // distância em relação ao quanto cada aliado chama a atenção
    for (const a of this.cena.aliados) {
      const d = ((a.x - e.x) ** 2 + (a.y - e.y) ** 2) / (a.provoca ?? ATRACAO_ALIADO) ** 2;
      if (d < menor) { menor = d; melhor = a; }
    }
    return melhor;
  }

  separar(i, e, dt) {
    const n = this.grade.consultar(e.x, e.y, ESPACO, this.vizinhos);
    let px = 0;
    let py = 0;
    for (let k = 0; k < n; k++) {
      const j = this.vizinhos[k];
      if (j === i) continue;
      const o = this.vivos[j];
      let dx = e.x - o.x;
      let dy = e.y - o.y;
      let d = Math.hypot(dx, dy);
      if (d >= ESPACO) continue;
      if (d < 0.01) { dx = i > j ? 1 : -1; dy = 0.3; d = 1; }
      const f = (ESPACO - d) / ESPACO / d;
      px += dx * f;
      py += dy * f;
    }
    const m = Math.hypot(px, py);
    if (m === 0) return;
    const forca = Math.min(1, m) * 60 * dt / m;
    e.x += px * forca;
    e.y += py * forca;
  }

  /**
   * Chama fn(inimigo) para cada inimigo vivo tocado pelo círculo.
   * Não chame outra busca dentro de fn: as buscas dividem a mesma lista.
   */
  noCirculo(x, y, raio, fn) {
    const n = this.grade.consultar(x, y, raio + this.maiorRaio, this.vizinhos);
    for (let k = 0; k < n; k++) {
      const e = this.vivos[this.vizinhos[k]];
      if (!e?.vivo) continue;
      const r = raio + e.raio;
      const dx = e.x - x;
      const dy = e.y - y;
      if (dx * dx + dy * dy <= r * r) fn(e);
    }
  }

  /** Como noCirculo, mas só dentro do leque apontado para "angulo". */
  noLeque(x, y, raio, angulo, abertura, fn) {
    this.noCirculo(x, y, raio, (e) => {
      const perto = Math.hypot(e.x - x, e.y - y) < 16;
      if (perto || diferencaDeAngulo(Math.atan2(e.y - y, e.x - x), angulo) <= abertura) fn(e);
    });
  }

  /** Todos os que tocam a faixa entre dois pontos. */
  naFaixa(x1, y1, x2, y2, largura, fn) {
    for (const e of this.vivos) {
      if (e.vivo && distanciaAoSegmento(e.x, e.y, x1, y1, x2, y2) <= largura / 2 + e.raio) fn(e);
    }
  }

  /** O alcance conta até a casca dele, e não até o meio. */
  iscaPerto(x, y, alcance) { const { isca } = this; return Boolean(isca?.vivo) && Math.hypot(isca.x - x, isca.y - y) < alcance + isca.raio; }

  /** Inimigo no meio da maior aglomeração dentro do alcance; null se não houver. */
  maisDenso(x, y, alcance, raio = 45) {
    if (this.iscaPerto(x, y, alcance)) return this.isca;
    const perto = this.vivos.filter((e) => e.vivo && (e.x - x) ** 2 + (e.y - y) ** 2 < alcance * alcance);
    let melhor = null;
    let maior = 0;
    const salto = Math.max(1, Math.floor(perto.length / 24));
    for (let i = 0; i < perto.length; i += salto) {
      const n = this.grade.consultar(perto[i].x, perto[i].y, raio, this.vizinhos);
      if (n > maior) { maior = n; melhor = perto[i]; }
    }
    return melhor;
  }

  /** Os "quantos" inimigos mais próximos dentro do alcance. */
  maisProximos(x, y, alcance, quantos) {
    const achados = [];
    const isca = this.iscaPerto(x, y, alcance) ? this.isca : null;
    if (isca) achados.push({ e: isca, d: -1 });
    for (const e of this.vivos) {
      if (!e.vivo || e === isca) continue;
      const d = (e.x - x) ** 2 + (e.y - y) ** 2;
      if (d > alcance * alcance) continue;
      let i = achados.length;
      while (i > 0 && achados[i - 1].d > d) i--;
      if (i < quantos) {
        achados.splice(i, 0, { e, d });
        if (achados.length > quantos) achados.pop();
      }
    }
    return achados.map((a) => a.e);
  }

  /**
   * Escolhe o quadro: passo, ataque de perto, feitiço do Xamã, investida do Javali ou pulo do Lobo.
   * Modos: 1 avisa no chão, 2 corre ou está no ar, 3 está caído ou preso, 4 canta.
   */
  quadroDe(e) {
    const { quadros, ataque } = e.visual;
    const s = e.sprite;
    const doModulo = e.modulo?.quadro(e);
    if (doModulo) { if (s.rotation) s.rotation = 0; return doModulo; }
    if (e.modulo) return e.perto && ataque.length ? ataque[Math.floor(e.fase * 0.7) % ataque.length] : quadros[Math.floor(e.fase) % quadros.length];
    if (e.modo === 2) {
      // O javali se inclina para onde corre, sem ficar de pé.
      s.rotation = Math.atan2(e.vy, Math.abs(e.vx)) * 0.4 * (e.vx < 0 ? -1 : 1);
      return ataque[2 + (Math.floor(e.fase * 2) % 2)];
    }
    if (s.rotation) s.rotation = 0;
    if (e.modo === 1) return ataque[e.espera > (e.tipo.investida ?? e.tipo.pulo).preparo / 2 ? 0 : 1];
    // Preso, o Peixe se debate; o Lobo só fica no chão. A Ondina canta com as quatro poses.
    if (e.modo === 3) return e.tipo.buraco ? ataque[Math.floor(e.fase * 1.3) % 2] : quadros[0];
    if (e.modo === 4) return ataque[Math.floor(e.fase * 0.8) % ataque.length];
    if (e.tipo.disparo) { if (e.bote > 0) return ataque[Math.min(2, Math.floor((0.3 - e.bote) * 10))]; }
    else if (e.perto && ataque.length && !e.tipo.investida && !e.tipo.pulo && !e.tipo.buraco && !e.tipo.canta) return ataque[Math.floor(e.fase * 0.7) % ataque.length];
    return quadros[Math.floor(e.fase) % quadros.length];
  }

  desenhar() {
    const base = this.cena.jogador.y;
    const agora = this.cena.estado.tempo;
    this.cantos.desenhar(agora);
    for (const m of this.modulos) m.desenhar(agora);
    let cascas = 0;
    let escudos = 0;
    let marcas = 0;
    let tontos = 0;
    if (this.comEstrelas) this.estrelas.clear();
    const tonto = this.abraco > 0 ? GEADA : TONTO;
    for (const e of this.vivos) {
      if (!e.vivo) continue;
      if (e.fragilAte > agora && tontos < ESTRELAS_NO_MAXIMO) { tontos++; this.estrelar(e, agora); }
      const s = e.sprite;
      s.x = Math.round(e.x);
      s.y = Math.round(e.y - 3 - e.altura - e.sobe);
      if (e.modo === 1) s.x += Math.floor(e.espera * 30) % 2 ? 1 : -1;
      s.setDepth((e.tipo.chefe ? 11 : 10) + Math.round(e.y - base) / 2000);
      const q = e.quadroFixo ?? this.quadroDe(e);
      if (q !== e.quadro) { e.quadro = q; s.setFrame(q); }
      if (e.amassa > 0 || e.amassado) {
        // O corpo cede ao golpe: mais largo e mais baixo, com os pés no mesmo lugar.
        const k = Math.max(0, e.amassa) / ACERTO.amassa;
        e.amassado = k > 0;
        s.setScale(e.escala * (1 + 0.24 * k), e.escala * (1 - 0.2 * k));
        s.y += Math.round(k * 2);
      }
      const branco = e.brilho > 0;
      const aceso = !branco && !e.pedra && e.aceso > 0; // depois do branco, a cor do elemento clareia o desenho sem apagar o rosto
      const modo = branco || e.pedra ? Phaser.TintModes.FILL : aceso ? Phaser.TintModes.SCREEN : Phaser.TintModes.MULTIPLY;
      const cor = branco ? 0xffffff : aceso ? enfraquecer(corDoCorpo(e.elemento), ACERTO.forca * Math.sqrt(e.aceso / ACERTO.cor)) : e.preso > 0 ? (e.gelo ? GELO : CHOQUE) : e.sobrecarga > 0 ? 0xffe14a : e.cor ?? (e.tipo.chefe ? 0xffffff : e.queima > 0 ? 0xffa070 : e.tomAte > agora ? e.tom : e.molhado > 0 ? MOLHADO : e.tonto > 0 ? tonto : this.escuro ? this.escuro(e) : 0xffffff);
      if (s.tintMode !== modo) s.setTintMode(modo);
      if (s.tintTopLeft !== cor) s.setTint(cor);
      if (e.gelo && e.preso > 0 && cascas < this.cascas.length) {
        this.cascas[cascas++].setPosition(s.x, s.y + e.sobe).setScale(e.raio > 10 ? 1.7 : 1.25).setVisible(true);
      }
      if (this.abraco > 0 && marcas < MARCAS && !(e.preso > 0) && (e.tonto > 0 || e.lento > 0)) {
        const m = this.marcas[marcas] ??= this.cena.add.image(0, 0, 'marca_lento', 0).setDepth(11.6);
        marcas++;
        m.setPosition(s.x, Math.round(s.y - e.raio * 1.5 - 5)).setFrame(Math.floor(agora * 5 + e.x) % 4 === 0 ? 1 : 0).setVisible(true);
      }
      if (e.escudo && escudos < this.escudos.length) this.escudos[escudos++].setPosition(s.x, s.y + e.sobe).setScale(e.raio > 10 ? 1.7 : 1.35).setVisible(true);
    }
    for (let i = cascas; i < this.cascasEmUso; i++) this.cascas[i].setVisible(false);
    this.cascasEmUso = cascas;
    for (let i = escudos; i < this.escudosEmUso; i++) this.escudos[i].setVisible(false);
    this.escudosEmUso = escudos;
    for (let i = marcas; i < this.marcasEmUso; i++) this.marcas[i].setVisible(false);
    this.marcasEmUso = marcas;
    this.comEstrelas = tontos > 0;
  }

  /** Três estrelas girando na cabeça: é a hora de bater. */
  estrelar(e, tempo) {
    const g = this.estrelas;
    const n = e.tipo.chefe ? 2 : 1; // pontos por pixel da estrela
    // Quem está deitado diz onde ficou a cabeça.
    const x = e.x + (e.cabeca ? (e.sprite.flipX ? -e.cabeca[0] : e.cabeca[0]) : 0);
    const y = e.cabeca ? e.y + e.cabeca[1] : e.y - e.raio * 2 - 6 - e.sobe - e.altura;
    const raio = e.cabeca ? 15 : e.raio + 2;
    for (let i = 0; i < 3; i++) {
      const a = tempo * 5 + (i / 3) * Math.PI * 2;
      const px = Math.round(x + Math.cos(a) * raio);
      const py = Math.round(y + Math.sin(a) * 4);
      g.fillStyle(0x2a1c08, 1).fillRect(px - 3 * n, py - n, 7 * n, 3 * n).fillRect(px - n, py - 3 * n, 3 * n, 7 * n).fillRect(px - 2 * n, py - 2 * n, 5 * n, 5 * n);
      g.fillStyle(Math.sin(a) > 0 ? ESTRELA : 0xd89a28, 1).fillRect(px - 2 * n, py, 5 * n, n).fillRect(px, py - 2 * n, n, 5 * n).fillRect(px - n, py - n, 3 * n, 3 * n);
    }
  }
}
