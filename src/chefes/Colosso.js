import { Fera } from './Fera.js';
import { PecasSoltas } from './PecasSoltas.js';
import { ORDEM_DAS_PECAS, PECAS } from '../dados/colosso.js';
import { nomesDaPose } from '../arte/chefes.js';
import { CorpoDoColosso, colossoEm } from '../arte/colosso.js';
import { diferencaDeAngulo } from '../sistemas/geometria.js';
import { saidaNaEsteira } from '../sistemas/saidaNaEsteira.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, atan2, hypot, floor, min, max, random, exp, PI } = Math;
const TAU = PI * 2;
const FOLGA = 0.4; // depois do golpe, antes de voltar a andar: o corpo ainda não fere
const AVANCO = 0.4; // segundos que ele leva até o braço alcançar a marca
const NELE = 12; // golpe que nasce em cima dele não tem lado: vale o lado em que você está
const SEM_JEITO = 0.4; // nenhum golpe deixa saída agora: olha de novo daqui a pouco
const MEIO = 8; // quanto o golpe de um braço passa para o lado do outro
const PES = 6;
const RUMOS = 12;
const PASSOS = [81, 99]; // px/s: Setsu e Nagi
const PENSA = 0.3; // segundos entre duas escolhas de caminho do coração
const LENTIDAO = 0.8;
const ULTIMOS = 0.07; // perto do quinto, a peça escolhida começa a balançar
const UMA_VEZ = new Set(['martelada', 'morsa']);
const MARTELO = [86, 14]; // de onde ele está até onde a face do martelo bate, na pose
const OURO = 0xffd35c;
const FUNDO = 0x12142a;
const MARCA = { lado: 6, entre: 9, presa: 0xd8964a, solta: 0xff7a2c, quebrada: 0x3a3450, brilho: 0xfff6dc };
const ANEL = 15; // raio do anel em volta da peça que vai cair
const suave = (f) => f * f * (3 - 2 * f);
const entre = ([de, ate]) => de + random() * (ate - de);
const embaralhar = (l) => { for (let i = l.length - 1; i > 0; i--) { const k = floor(random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; };

/**
 * Colosso Sete. A cada quinto da vida cai a peça em que você mais bateu; ela luta sozinha, e o corpo perde o golpe dela.
 * Nenhum golpe sai, dele ou das peças, se você não tiver como escapar a pé de tudo o que já está no chão: é o que segura as combinações.
 */
export class Colosso extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.multVida = opcoes?.multVida ?? 1;
    this.batido = Object.fromEntries(ORDEM_DAS_PECAS.map((p) => [p, 0])); // só as que ainda estão no corpo
    this.escolhida = null; // a que vai cair
    this.ordem = []; // as que já caíram
    this.semCair = 0;
    this.sacudindo = 0;
    this.passo = null;
    this.avisoDoGolpe = 0;
    this.nucleo = null; // o coração solto: { fase, t, ux, uy, pensa, fora }
    this.quadrosDe = {};
    this.faltam = new Set();
    this.soltas = new PecasSoltas(this);
    if (!this.e) return;
    this.corpo = new CorpoDoColosso(cena);
    this.sinais = cena.add.graphics();
    this.quadroInteiro = null; // o desenho de agora, antes de tirar as peças
  }

  // --- A escolha

  tem(id) { return id in this.batido; }

  /** A peça que ainda está no corpo mais perto deste lado. */
  pecaDoLado(dx, dy) {
    const a = atan2(dy, dx);
    let melhor = null;
    let menor = Infinity;
    for (const id in this.batido) {
      const d = diferencaDeAngulo(a, PECAS[id].angulo);
      if (d < menor) { menor = d; melhor = id; }
    }
    return melhor;
  }

  /** Jogo.danificar conta aqui todo golpe que pegou nele, e de onde veio. */
  aoLevar(valor, ox, oy) {
    if (this.nucleo || !(valor > 0)) return;
    const { e, cena: { jogador } } = this;
    this.segurar();
    let dx = ox - e.x;
    let dy = oy - e.y;
    if (!(hypot(dx, dy) > NELE)) { dx = jogador.x - e.x; dy = jogador.y - e.y; }
    const id = this.pecaDoLado(dx, dy);
    if (id) this.batido[id] += valor;
  }

  /** Uma peça de cada vez: nenhum golpe passa da próxima queda. */
  segurar() { if (!this.nucleo) this.e.vida = max(this.e.vida, this.e.vidaMax * this.proximaQueda); }

  escolher(dt) {
    const { batido, dados: { memoria, troca } } = this;
    const resta = exp(-dt / memoria);
    let melhor = null;
    for (const id in batido) {
      batido[id] *= resta;
      if (batido[id] > 0 && (!melhor || batido[id] > batido[melhor])) melhor = id;
    }
    if (!melhor || melhor === this.escolhida) return;
    if (this.escolhida && batido[melhor] < batido[this.escolhida] * troca) return;
    this.escolhida = melhor;
    this.cena.dicas?.mostrar('colosso');
  }

  /** A vida em que cai a próxima peça, ou o próprio corpo. */
  get proximaQueda() { const { quedas, coracao } = this.dados; return quedas[this.ordem.length] ?? coracao.vida; }

  /** De 0, no começo do quinto, a 1, na hora de a peça cair. */
  get gasto() {
    const { quedas } = this.dados;
    const antes = this.ordem.length ? quedas[this.ordem.length - 1] : 1;
    return max(0, min(1, (antes - this.parteDaVida) / (antes - this.proximaQueda)));
  }

  get balancando() { return !this.nucleo && this.ordem.length < this.dados.quedas.length && this.parteDaVida - this.proximaQueda < ULTIMOS; }

  verQuedas(dt) {
    this.semCair -= dt;
    if (this.semCair > 0 || this.parteDaVida > this.proximaQueda + 1e-6) return; // segurar() para a vida bem em cima da linha
    if (this.ordem.length >= this.dados.quedas.length) { this.desmontar(); return; }
    const { e, cena: { jogador: j } } = this;
    this.derrubar(this.escolhida ?? this.pecaDoLado(j.x - e.x, j.y - e.y));
  }

  /** A peça se solta. O golpe que ele preparava se perde, e por um instante ele leva mais dano. */
  derrubar(id) {
    const { e, cena, dados: { sacode, entreQuedas } } = this;
    delete this.batido[id];
    this.escolhida = null;
    this.ordem.push(id);
    this.faltam.add(id);
    this.semCair = entreQuedas;
    this.calar();
    this.sacudindo = sacode.tempo;
    this.ocupado = sacode.tempo;
    this.espera = this.dados.descanso * 0.6;
    e.cabeca = [0, -e.sobe - 48];
    cena.horda.fragilizar?.(e, sacode.tempo, sacode.fragil);
    this.soltas.soltar(id, this.multVida);
    const { angulo, aviso: [titulo, texto] } = PECAS[id];
    cena.efeitos.explosao(e.x + cos(angulo) * 30, e.y - 20 + sin(angulo) * 26, 30, false);
    cena.efeitos.fagulhas('luz', 18, e.x + cos(angulo) * 30, e.y - 20 + sin(angulo) * 26, 170);
    cena.efeitos.tremer(4, 260);
    cena.efeitos.congelar(60);
    cena.mundo?.avisar(titulo, texto, OURO, 3.2);
    cena.dicas?.mostrar('peca');
    tocar('colossoPeca', e);
  }

  /** Tudo o que ele tinha marcado some do chão. */
  calar() {
    this.cena.perigos.apagarDe(this);
    this.agenda.length = 0;
    this.passo = null;
    this.avisoDoGolpe = 0;
    this.ultimo = null;
    this.tempoDePose = 0;
  }

  /** Nenhum golpe o derruba antes de o coração aparecer: ele sempre devolve o último pedaço da vida. */
  resiste() {
    if (this.nucleo) return false;
    this.segurar();
    return true;
  }

  // --- O ritmo da luta

  avancar(dt) {
    if (this.nucleo) { this.avancarCoracao(dt); return; }
    super.avancar(dt);
    const { e } = this;
    if (!e?.vivo) return;
    e.sprite.setFlipX(false); // máquina: anda de lado, e cada peça fica onde sempre esteve
    this.soltas.avancar(dt);
    if (this.chegando > 0) { e.quadroFixo = this.vestir(this.pose('anda')[0]); return; }
    this.escolher(dt);
    if (this.sacudindo > 0 && (this.sacudindo -= dt) <= 0) e.cabeca = null;
    if (this.passo) this.avancarPasso(dt);
    if (this.ocupado > 0) e.manso = 1;
    e.quadroFixo = this.vestir(this.quadroDoAtaque());
    this.verQuedas(dt);
  }

  opcoes() {
    const { dados, e, cena: { jogador } } = this;
    const dx = jogador.x - e.x;
    const d = hypot(dx, jogador.y - e.y);
    return super.opcoes().filter((id) => {
      const { peca, lado } = dados.ataques.find((a) => a.id === id);
      if (peca && !this.tem(peca)) return false;
      if (lado && dx * lado < -MEIO) return false;
      return id === 'giro2' || id === 'vapor' ? d < dados.vapor.raio + 20 : true;
    });
  }

  /** Tenta os golpes que tem, em ordem sorteada, até um que deixe saída. Se nenhum deixa, ele espera. */
  atacar() {
    const opcoes = this.opcoes();
    if (this.evento) opcoes.push('absorvido');
    const outras = embaralhar(opcoes.filter((a) => a !== this.ultimoGolpe));
    if (outras.length < opcoes.length) outras.push(this.ultimoGolpe);
    for (const id of outras) if (this.fazer(id)) { this.ultimoGolpe = id; return; }
    this.espera = SEM_JEITO;
  }

  /** Devolve false se o golpe não coube. */
  fazer(id) {
    const antes = this.ultimo;
    this.ultimo = id;
    this.tempoDePose = 0;
    if (this[id]() === false) { this.ultimo = antes; return false; }
    this.espera = this.dados.descanso * this.andamento.descanso;
    tocar(`chefe_${id}`, this.e);
    return true;
  }

  // --- Saídas

  /** Põe no chão a primeira forma do golpe de que se escapa a pé. Devolve -1, e deixa o chão como estava, se nenhuma serve. */
  comSaida(formas) {
    const { perigos } = this.cena;
    for (let i = 0; i < formas.length; i++) {
      const antes = perigos.lista.length;
      formas[i]();
      if (this.temSaida()) return i;
      perigos.lista.length = antes;
    }
    return -1;
  }

  /** Vale para quem anda mais devagar e para quem anda mais depressa: nos décimos em que ainda não viu o aviso, este vai mais longe. */
  temSaida() {
    const { jogador, perigos, mare, esteiras } = this.cena;
    return PASSOS.every((v) => saidaNaEsteira(jogador, perigos.lista, mare, esteiras, { v }));
  }

  /** Onde ele mira. Sem a cabeça, erra. */
  mira() {
    const { jogador: { x, y } } = this.cena;
    if (this.tem('cabeca')) return { x, y };
    const a = random() * TAU;
    const r = this.dados.erro * (0.5 + random() * 0.5);
    return { x: x + cos(a) * r, y: y + sin(a) * r };
  }

  /** A horda comum perde uma parte da vida; peça solta sob o golpe do corpo, uma parte menor: atraia o braço para cima dela. */
  ferirComuns(parte, fonte, x, y, busca, nasPecas = 0) {
    const { cena } = this;
    this.alvos ??= [];
    this.juntar ??= (o) => this.alvos.push(o);
    this.alvos.length = 0;
    busca(this.juntar);
    for (const o of this.alvos) {
      if (!o.vivo || o.elite || o.tipo.chefe) continue;
      const vale = o.tipo.peca ? nasPecas : parte;
      if (vale > 0) cena.danificar(o, o.vidaMax * vale, fonte, x, y, o.tipo.peca ? 0 : 60, true);
    }
  }

  // --- Os golpes

  /** O braço esquerdo da tela cai do lado dele, e o chão racha para fora. */
  martelada() {
    const { e, dados: { martelada: n } } = this;
    const m = this.mira();
    const dx = min(-MEIO, m.x - e.x);
    const dy = m.y - e.y;
    const d = hypot(dx, dy);
    const a = atan2(dy, dx);
    const longe = min(d, n.alcance);
    const cair = (ate, raio, racha) => () => {
      const x = e.x + cos(a) * ate;
      const y = e.y + sin(a) * ate;
      this.perigo({ forma: 'circulo', x, y, raio, aviso: n.aviso, dano: n.dano, aoDisparar: () => {
        this.bater(x, y, raio, n.horda);
        this.cena.efeitos.tremer(4, 260);
      } });
      if (!racha) return;
      const { depois, largura, comprimento, dano } = n.racha;
      const [x1, y1] = [x + cos(a) * raio, y + sin(a) * raio];
      const [x2, y2] = [x1 + cos(a) * comprimento, y1 + sin(a) * comprimento];
      this.perigo({ forma: 'faixa', x: x1, y: y1, x2, y2, largura, aviso: n.aviso + depois, dano, aoDisparar: () => {
        for (const f of [0.25, 0.6, 0.95]) this.cena.efeitos.explosao(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, largura * 0.7, false);
        this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => this.cena.horda.naFaixa(x1, y1, x2, y2, largura, fn), 0.12);
      } });
    };
    const perto = max(20, longe - n.raio * 0.6);
    if (this.comSaida([cair(longe, n.raio, true), cair(perto, n.raio, true), cair(perto, n.raio, false), cair(max(16, longe - n.raio), n.raio * 0.7, false)]) < 0) return false;
    this.preparar(n.aviso, 0);
    this.andarAte(e.x + max(-40, min(24, dx + MARTELO[0])), e.y + max(-26, min(26, dy - MARTELO[1])), n.aviso);
    return true;
  }

  bater(x, y, raio, horda) {
    const { efeitos } = this.cena;
    efeitos.explosao(x, y, raio, false);
    efeitos.fagulhas('terra', 10, x, y, 130);
    this.ferirComuns(horda, 'gigantes', x, y, (fn) => this.cena.horda.noCirculo(x, y, raio, fn), 0.2);
  }

  /** As duas mandíbulas batem dos lados; quem ficou no vão sai antes de ela fechar. */
  morsa() {
    const { e, dados: { morsa: n } } = this;
    const m = this.mira();
    const a = atan2(m.y - e.y, max(MEIO * 2, m.x - e.x));
    const fora = (n.vao + n.largura) / 2;
    const { x, y } = e;
    const faixa = (desvio, largura, dados, treme) => {
      const x1 = x - sin(a) * desvio + cos(a) * 18;
      const y1 = y + cos(a) * desvio + sin(a) * 18;
      const x2 = x1 + cos(a) * n.comprimento;
      const y2 = y1 + sin(a) * n.comprimento;
      this.perigo({ forma: 'faixa', x: x1, y: y1, x2, y2, largura, dano: n.dano, ...dados, aoDisparar: () => {
        for (const f of [0.25, 0.55, 0.85]) this.cena.efeitos.explosao(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, largura * 0.45, false);
        if (treme) this.cena.efeitos.tremer(3, 200);
        this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => this.cena.horda.naFaixa(x1, y1, x2, y2, largura, fn), 0.2);
      } });
    };
    const morder = (largura, fecha) => () => {
      for (const lado of [-1, 1]) faixa(lado * fora, largura, { aviso: n.aviso }, lado > 0);
      if (fecha) faixa(0, n.vao, { atraso: n.fecha * 0.6, aviso: n.aviso + n.fecha * 0.4, dano: n.dela.dano }, true);
    };
    const qual = this.comSaida([morder(n.largura, true), morder(n.largura * 0.7, true), morder(n.largura, false), morder(n.largura * 0.7, false)]);
    if (qual < 0) return false;
    this.preparar(n.aviso, qual < 2 ? n.fecha : 0);
    this.andarAte(e.x + 10, e.y, n.aviso);
    return true;
  }

  /** Gira o tronco com os braços que ainda tem. A engrenagem também manda nas esteiras: elas passam a correr ao contrário. */
  giro2() {
    const { e, cena, dados: { giro2: n } } = this;
    const { x, y } = e;
    const raio = n.raio + n.porBraco * (this.tem('martelo') + this.tem('morsa'));
    const girar = (r) => () => this.perigo({ forma: 'circulo', leve: true, x, y, raio: r, aviso: n.aviso, ativo: n.ativo, dano: n.dano, aoDisparar: () => {
      cena.efeitos.tremer(3, 260);
      cena.efeitos.anim('anel_luz', 6, x, y, { escala: r / 26, duracao: 0.35, camada: 9.7 });
      this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => cena.horda.noCirculo(x, y, r, fn), 0.2);
      cena.esteiras?.virar?.(n.vira);
    } });
    if (this.comSaida([girar(raio), girar(raio * 0.8)]) < 0) return false;
    this.preparar(n.aviso, n.ativo);
    return true;
  }

  /** O ombro cospe rebites para o alto: um cai em você, e os outros em volta. */
  cravos() {
    const { cena, dados: { cravos: n } } = this;
    const m = this.mira();
    const pontos = [m];
    for (let k = 0; k < 40 && pontos.length < n.quantos; k++) {
      const a = k * 2.4 + random() * 0.6;
      const d = entre(n.longe);
      const p = { x: m.x + cos(a) * d, y: m.y + sin(a) * d };
      if (pontos.every((q) => hypot(p.x - q.x, p.y - q.y) >= n.entre)) pontos.push(p);
    }
    const chover = (quantos) => () => pontos.slice(0, quantos).forEach(({ x, y }, i) => {
      this.perigo({ forma: 'circulo', x, y, raio: n.raio, aviso: n.aviso, atraso: i * n.cada, dano: n.dano, aoDisparar: () => {
        cena.efeitos.explosao(x, y, n.raio, false);
        this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => cena.horda.noCirculo(x, y, n.raio, fn), 0.06);
      } });
    });
    if (this.comSaida([chover(n.quantos), chover(4), chover(2)]) < 0) return false;
    this.preparar(n.aviso, 0.2);
    return true;
  }

  /** Um jato em você e um por encaixe vazio: o lado que você abriu é o que mais vaza. */
  vapor() {
    const { e, cena, dados: { vapor: n } } = this;
    const m = this.mira();
    const { x, y } = e;
    const mirado = atan2(m.y - y, m.x - x);
    const jatos = [mirado, ...this.ordem.map((id) => PECAS[id].angulo)].filter((a, i, l) => l.findIndex((b) => diferencaDeAngulo(a, b) < n.abertura) === i);
    const soltar = (lista, raio) => () => lista.forEach((a, i) => {
      this.perigo({ forma: 'leque', x, y, raio, angulo: a, abertura: n.abertura, aviso: n.aviso, ativo: n.ativo, dano: n.dano, aoDisparar: () => {
        for (const f of [0.35, 0.65, 0.92]) cena.efeitos.anim('vapor', 6, x + cos(a) * raio * f, y + sin(a) * raio * f, { angulo: a, escala: 0.35 + f * 0.6, duracao: 0.5, camada: 12 });
        if (!i) cena.efeitos.tremer(2, 300);
        this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => cena.horda.noLeque(x, y, raio, a, n.abertura, fn), 0.1);
      } });
    });
    if (this.comSaida([soltar(jatos, n.raio), soltar(jatos, n.raio * 0.75), soltar(jatos.slice(0, 1), n.raio)]) < 0) return false;
    this.preparar(n.aviso, n.ativo);
    return true;
  }

  /** Extra da segunda volta: hora extra. Dois golpes seguidos, e o segundo só mira quando o primeiro caiu. */
  serao() {
    const golpes = embaralhar(this.opcoes().filter((id) => id !== 'serao'));
    const primeiro = golpes.find((id) => this[id]() !== false);
    if (!primeiro) return false;
    this.ultimo = primeiro;
    tocar(`chefe_${primeiro}`, this.e);
    const { depois } = this.dados.serao;
    this.marcar(depois, () => {
      const segundo = embaralhar(this.opcoes().filter((id) => id !== 'serao' && id !== primeiro)).concat(primeiro).find((id) => this[id]() !== false);
      if (!segundo) return;
      this.ultimo = segundo;
      this.tempoDePose = 0;
      tocar(`chefe_${segundo}`, this.e);
    });
    this.parar(depois + 0.1);
    return true;
  }

  /** O golpe do evento também precisa deixar saída. */
  absorvido() {
    const doEvento = () => super.absorvido();
    if (this.comSaida([doEvento, doEvento, doEvento]) < 0) { this.ocupado = 0; return false; }
    this.preparar(0.9, 0);
    return true;
  }

  preparar(aviso, dura) { this.avisoDoGolpe = aviso; this.parar(aviso + dura + FOLGA); }

  /** Vai até ali enquanto bate. Sem as pernas, quase não sai do lugar. */
  andarAte(x, y, aviso) {
    const { e } = this;
    const f = this.tem('pernas') ? 1 : this.dados.semPernas.avanca;
    this.passo = { x0: e.x, y0: e.y, x1: e.x + (x - e.x) * f, y1: e.y + (y - e.y) * f, t: AVANCO - aviso };
  }

  get ritmoDoPasso() { return this.tem('pernas') ? 1 : this.dados.semPernas.passo; }

  avancarPasso(dt) {
    const { e, passo: p } = this;
    p.t += dt;
    if (p.t < 0) return;
    const g = suave(min(1, p.t / AVANCO));
    e.x = p.x0 + (p.x1 - p.x0) * g;
    e.y = p.y0 + (p.y1 - p.y0) * g;
    if (p.t >= AVANCO) this.passo = null;
  }

  // --- O coração

  /** O corpo desaba, e o que sobra dele corre. */
  desmontar() {
    const { e, cena, dados: { coracao: n } } = this;
    this.calar();
    this.ocupado = 0;
    this.sacudindo = 0;
    this.nucleo = { fase: 'salta', t: 0, dura: 0, ux: 0, uy: 0, pensa: 0, x0: e.x, y0: e.y, x1: e.x, y1: e.y };
    for (let i = 0; i < 6; i++) cena.efeitos.explosao(e.x + (random() - 0.5) * 70, e.y - 20 + (random() - 0.5) * 60, 22 + random() * 14, false);
    cena.efeitos.fagulhas('terra', 24, e.x, e.y, 180);
    cena.efeitos.tremer(6, 420);
    cena.efeitos.congelar(90);
    this.pensar();
    const { ux, uy } = this.nucleo;
    this.nucleo.x1 = e.x + ux * n.voa;
    this.nucleo.y1 = e.y + uy * n.voa;
    e.raio = n.raio;
    e.sobe = n.sobe;
    e.cabeca = null;
    e.manso = 1;
    e.vida = min(e.vida, e.vidaMax * n.vida);
    // As que ninguém escolheu se partem com o corpo: sobra só a sétima.
    for (const id in this.batido) {
      const { angulo, morte, sobe } = PECAS[id];
      cena.efeitos.queda({ visual: { morte }, tipo: this.dados, escala: 1, sprite: { x: e.x + cos(angulo) * 46, y: e.y + 6 + sin(angulo) * 26 - sobe, flipX: false } }, true);
    }
    this.batido = {};
    this.escolhida = null;
    cena.horda.fragilizar?.(e, 60, n.fragil);
    cena.mundo?.avisar('Sobrou o coração', 'Ele foge pelas esteiras. Corra atrás', OURO, 3.5);
    tocar('colossoCoracao', e);
  }

  /** Para onde fugir: longe de você, por cima da esteira se houver uma, e nunca por dentro da lava, onde você não o alcançaria. */
  pensar() {
    const { e, nucleo: c, cena: { jogador: j, mare, esteiras } } = this;
    const { dados: { coracao: n } } = this;
    let melhor = -Infinity;
    for (let i = 0; i < RUMOS; i++) {
      const a = (i / RUMOS) * TAU;
      const [ux, uy] = [cos(a), sin(a)];
      const [x, y] = [e.x + ux * 34, e.y + uy * 34];
      const d = hypot(x - j.x, y - j.y);
      let nota = min(d, n.longe) / 34 + (ux * c.ux + uy * c.uy) * 0.5; // sem ziguezague
      if (mare?.ativa && (mare.emLava(x, y + 6) || mare.vaiAlagar(x, y + 6))) nota -= 6;
      const p = esteiras?.em(x, y);
      if (p) nota += 0.8 + (p.ux * ux + p.uy * uy) * 1.2;
      if (nota > melhor) { melhor = nota; c.ux = ux; c.uy = uy; }
    }
    c.pensa = PENSA;
  }

  /** Corre, para para respirar e solta um choque, e corre de novo. Encostar nele não fere. */
  avancarCoracao(dtReal) {
    const { e, cena, nucleo: c, dados: { coracao: n } } = this;
    const dt = dtReal * (e.lento > 0 ? LENTIDAO : 1) * cena.especial.ritmoDe(e);
    this.relogio += dtReal;
    this.tempoDePose += dtReal;
    this.soltas.avancar(dtReal);
    e.manso = 1;
    c.t += dt;
    c.dura += dt;
    e.quadroFixo = this.quadroDoCoracao();
    if (c.fase === 'salta') {
      const f = min(1, c.t / n.salta);
      e.x = c.x0 + (c.x1 - c.x0) * f;
      e.y = c.y0 + (c.y1 - c.y0) * f;
      e.altura = 40 * (1 - f) + 90 * f * (1 - f);
      if (f >= 1) { e.altura = 0; this.mudarCoracao('corre'); }
      return;
    }
    const d = hypot(cena.jogador.x - e.x, cena.jogador.y - e.y);
    if (c.fase === 'corre') {
      // Só para onde a lava nunca chega: ali dá para alcançá-lo a pé.
      const { mare } = cena;
      const seco = !mare?.ativa || !mare.vaiAlagar(e.x, e.y + PES) || c.t > n.corre * 3;
      if (seco && (c.t >= n.corre || d > n.longe || c.dura > n.foge)) { this.mudarCoracao('ofega'); if (c.dura <= n.foge) this.pulsar(); return; }
      if ((c.pensa -= dt) <= 0) this.pensar();
      const p = cena.esteiras?.em(e.x, e.y);
      const v = p && p.ux * c.ux + p.uy * c.uy > 0.5 ? n.naEsteira : n.velocidade;
      e.x += c.ux * v * dt;
      e.y += c.uy * v * dt;
      e.fase += dt * 14;
      e.sprite.setFlipX(c.ux < 0);
      return;
    }
    if (c.t < n.ofega) return;
    if (c.dura > n.foge) return; // cansado de vez: fica onde está, sem mais nada para dar
    this.pensar();
    this.mudarCoracao('corre');
  }

  mudarCoracao(fase) { this.nucleo.fase = fase; this.nucleo.t = 0; }

  pulsar() {
    const { e, cena, dados: { coracao: { pulso: n } } } = this;
    const { x, y } = e;
    const bater = (raio) => () => this.perigo({ forma: 'circulo', x, y, raio, aviso: n.aviso, dano: n.dano, aoDisparar: () => {
      cena.efeitos.anim('anel_luz', 6, x, y, { escala: raio / 26, duracao: 0.3, camada: 9.7 });
      this.ferirComuns(0.4, 'gigantes', x, y, (fn) => cena.horda.noCirculo(x, y, raio, fn), 0.1);
    } });
    this.comSaida([bater(n.raio), bater(n.raio * 0.7)]);
  }

  // --- As poses

  /** Quadros de uma pose. Quem ainda não tem desenho fica no passo. */
  pose(nome) { return (this.quadrosDe[nome] ??= nomesDaPose(this.id, nome) ?? this.dados.quadros); }

  /** O desenho de agora sem as peças que caíram e com a rachadura na próxima. */
  vestir(quadro) { this.quadroInteiro = quadro; return this.corpo.montar(quadro, this.faltam, this.ordem.length < this.dados.quedas.length ? this.escolhida : null); }

  quadroDoAtaque() {
    const { tempoDePose: t, e } = this;
    if (this.sacudindo > 0) { const p = this.pose('abala'); return p[this.sacudindo > this.dados.sacode.tempo * 0.7 ? 0 : p.length - 1]; }
    if (this.ocupado <= 0) { const p = this.pose('anda'); return p[floor(e.fase) % p.length]; }
    const id = !this.ultimo || this.ultimo === 'absorvido' || this.ultimo === 'serao' ? this.dados.poseLivre : this.ultimo;
    if (t < this.avisoDoGolpe) { const p = this.pose(`${id}_aviso`); return p[floor(t * 9) % p.length]; }
    const p = this.pose(id);
    const q = floor((t - this.avisoDoGolpe) * 13);
    return p[UMA_VEZ.has(id) ? min(q, p.length - 1) : q % p.length];
  }

  quadroDoCoracao() {
    const cansa = this.nucleo.fase === 'ofega';
    const p = this.pose(cansa ? 'coracao_cansa' : 'coracao_corre');
    return p[floor(this.tempoDePose * (cansa ? 5 : 13)) % p.length];
  }

  // --- O que se vê

  desenhar(tempo) {
    const { sinais: g, e } = this;
    g.clear();
    if (this.nucleo || this.chegando > 0) return;
    this.desenharEscolha(g, e, tempo);
  }

  /** Um anel dourado em volta da peça que vai cair, por cima do corpo. Ele se enche conforme o quinto se gasta, e pisca no fim. */
  desenharEscolha(g, e, tempo) {
    const { escolhida } = this;
    const ponto = escolhida && this.ordem.length < this.dados.quedas.length && colossoEm(this.quadroInteiro)?.[escolhida];
    if (!ponto) return;
    const { sprite: s } = e;
    const [x, y] = [Math.round(s.x + ponto[0]), Math.round(s.y + ponto[1])];
    const pisca = this.balancando && floor(tempo * 8) % 2;
    g.setDepth(s.depth + 0.01);
    g.lineStyle(5, FUNDO, 0.75).strokeCircle(x, y, ANEL);
    g.lineStyle(2, OURO, 0.45).strokeCircle(x, y, ANEL);
    g.lineStyle(3, pisca ? MARCA.brilho : OURO, 1).beginPath().arc(x, y, ANEL, -PI / 2, -PI / 2 + TAU * max(0.04, this.gasto)).strokePath();
  }

  /** Uma luz por peça, na ordem em que elas ficam nele: presa, a que vai cair, solta e quebrada. A Interface chama, com o canto direito da barra. */
  desenharMarca(g, direita, y) {
    const { lado, entre: vao, presa, solta, quebrada, brilho } = MARCA;
    const pisca = floor(this.relogio * 5) % 2 === 0;
    ORDEM_DAS_PECAS.forEach((id, i) => {
      const x = direita - (ORDEM_DAS_PECAS.length - i) * vao;
      const noCorpo = this.tem(id);
      const viva = this.soltas.lista.some((p) => p.id === id);
      const alvo = noCorpo && id === this.escolhida;
      g.fillStyle(FUNDO, 1).fillRect(x - 1, y - 1, lado + 2, lado + 2);
      g.fillStyle(noCorpo ? (alvo && pisca ? brilho : presa) : viva ? solta : quebrada, 1);
      if (noCorpo || !viva) g.fillRect(x, y, lado, lado); else g.fillRect(x, y + 3, lado, lado - 3).fillRect(x + 2, y + 1, 2, 2); // a solta saiu do lugar
    });
  }

  cair() {
    const { e } = this;
    this.soltas.limpar();
    this.passo = null;
    this.nucleo = null;
    this.sacudindo = 0;
    e.cabeca = null;
    e.altura = 0;
    // A cena da queda mostra o Colosso inteiro, montado uma última vez.
    e.raio = this.dados.raio;
    e.sobe = this.dados.sobe;
    e.sprite.setFlipX(false);
    this.sinais.destroy();
    super.cair();
  }
}
