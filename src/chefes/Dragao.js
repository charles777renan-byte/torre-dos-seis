import { Fera } from './Fera.js';
import { Escamas } from './Escamas.js';
import { ATAQUES_DE_EVENTO } from '../dados/chefes.js';
import { nomesDaPose } from '../arte/chefes.js';
import { BEIRA, TELA } from '../sistemas/tela.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, atan2, hypot, floor, round, random, PI, min, max } = Math;
const TAU = PI * 2;
const AZUL = 0x8fe4ff; // a cor da sua Disparada
const NO_ALTO = 380; // passando disto, ele saiu da tela
const RENTE = 16; // altura do voo sobre você
const FUGA = { longe: 260, tempo: 1.5 }; // quem se afasta tanto assim ele vai buscar
const MAIS_NO_GELO = 3; // golpes em cima de um mesmo leque
const PERDIDO = 1.3; // voando sem golpe marcado, ele pousa de qualquer jeito
const ENTRE_RASPADAS = 1.5; // o som das garras que escorregam
const NINHO_PERTO = 300;
const QUANDO_SE_DESFAZ = 1500; // a câmera ainda está lenta quando ele some
const DE_CHAO = ['chuva', 'vendaval'];

/**
 * Dragão Branco. O sopro dele vira gelo, e nesse gelo ele não se firma: fica preso no lugar até o leque derreter.
 * Quem volta patinando com a Disparada acesa o derruba. Sem o leque, ele voa: Rasante e, depois, Sopro.
 */
export class Dragao extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.fila = [...this.dados.abertura];
    this.vez = 'sopro'; // o próximo golpe quando não há leque no chão
    this.varreAte = 0; // quando termina a varrida, no relógio dele
    this.golpesNoGelo = 0;
    this.gelo = { x: NaN, y: NaN }; // de onde ele soprou
    this.varrida = null; // { angulo, lado, volta } do Sopro em curso
    this.voo = null; // 'sobe', 'fora' ou 'passa'
    this.passagem = { x: 0, y: 0, ux: 1, uy: 0, vai: 0, anda: 0, pousa: false, dano: 0 };
    this.rumo = 0; // do último mergulho
    this.sumido = 0; // segundos fora da tela
    this.longe = 0; // segundos em que você está longe demais
    this.ventania = 0; // segundos de vento que ainda sopram a horda
    this.cerco = 0; // 0 a 1: o anel azul que se fecha em volta dele
    this.raspada = 0;
    this.poseAte = 0;
    this.quadrosDe = {}; // nome da pose → quadros
    this.alvos = [];
    this.juntar = (o) => this.alvos.push(o);
    this.doEvento = this.medidasDoEvento();
    if (!this.e) return;
    this.escamas = new Escamas(cena, this.dados.chuva.quantidade);
    this.sombras = [-2, 17].map((camada) => cena.add.image(0, 0, 'sombra_dragao').setDepth(camada).setVisible(false));
    this.anel = cena.add.graphics().setDepth(17.5);
  }

  // --- Chegada

  /** Pousa sobre a beira do ninho: o bloco de gelo continua à vista, e a cabeça dele não some atrás da barra de vida. */
  ondeChega(jogador, lado) {
    const ninho = this.cena.momentos?.doNinho?.lugar;
    if (!ninho || hypot(ninho.x - jogador.x, ninho.y - jogador.y) > NINHO_PERTO) return super.ondeChega(jogador, lado);
    return { x: ninho.x + lado * 74, y: ninho.y + 44 };
  }

  pousar() {
    super.pousar();
    this.levantarNeve(this.e.x, this.e.y);
  }

  /** O branco dele é o do gelo: a Nevasca não o tinge. */
  get corDoEvento() { return this.evento === 'nevasca' ? null : super.corDoEvento; }

  /** Quem foge longe demais ele busca de Rasante, e não caindo do céu. */
  surgirPerto() { return false; }

  // --- O ritmo da luta

  /** O leque está no chão e as patas dele, em cima. Na sala de testes cabem dois Dragões: só vale o do sopro dele. */
  get preso() {
    const { chao } = this.cena;
    return !this.voo && Boolean(chao?.temLeque) && chao.leque.x === this.gelo.x && chao.leque.y === this.gelo.y;
  }

  get ritmoDoPasso() { return this.voo || this.preso ? 0 : 1; }

  /** Dá para derrubá-lo agora? Só do fim da varrida até o gelo sumir. */
  get escorregadio() { return this.preso && this.tombada <= 0 && this.relogio >= this.varreAte && this.e.vivo; }

  opcoes() {
    const liberados = super.opcoes();
    if (!this.preso) return this.vez === 'sopro' ? ['sopro'] : liberados.filter((a) => a === 'rasante' || a === 'cruz');
    const chao = DE_CHAO.filter((a) => liberados.includes(a));
    if (this.podeAbsorver) chao.push('absorvido');
    return chao;
  }

  /** O Olho só vale com você perto o bastante para chegar a ele. */
  get podeAbsorver() {
    const { e, cena: { jogador } } = this;
    return Boolean(this.evento) && (this.evento !== 'nevasca' || hypot(jogador.x - e.x, jogador.y - e.y) <= this.doEvento.ate);
  }

  /** Abre com o Sopro. O primeiro golpe em cima do gelo é o Olho, que chama você para perto; sem evento, a Chuva. */
  atacar() {
    if (this.fila[0] === 'sopro') { this.fazer(this.fila.shift()); return; }
    if (this.preso && ++this.golpesNoGelo > MAIS_NO_GELO) return; // o que falta do leque é seu
    const livres = this.opcoes().filter((a) => a !== this.ultimo);
    const estreia = this.evento ? 'absorvido' : 'chuva';
    if (this.fila.length && livres.includes(estreia)) { this.fila.length = 0; this.fazer(estreia); return; }
    this.fazer(livres[floor(random() * livres.length)]);
  }

  medidas(id) { return id === 'absorvido' ? this.doEvento : super.medidas(id); }

  medidasDoEvento() {
    const { folga, nevasca } = this.dados.absorvido;
    if (!this.evento || this.evento === 'nevasca') return nevasca;
    const n = ATAQUES_DE_EVENTO[this.evento];
    return { ...n, aviso: n.aviso * folga };
  }

  avancar(dt) {
    super.avancar(dt);
    const { e } = this;
    if (!e || !e.vivo) return;
    if (this.chegando > 0) { e.quadroFixo = this.quadroDaPose('rasante', 6); return; }
    if (this.virarEtapa()) this.mudarDeFase();
    this.voar(dt);
    this.escamas.avancar(dt);
    if (this.ventania > 0) { this.ventania -= dt; this.soprarHorda(this.dados.vendaval.alcance, dt); }
    if (this.voo || this.preso) e.manso = max(e.manso, 1); // no ar só fere a marca; no gelo, encostar não fere
    this.vigiar(dt);
    this.cercar(dt);
    if (this.preso && this.ocupado <= 0) { e.quadroFixo = this.quadroDaPose('patina', 9); this.raspar(dt); }
  }

  /** Fugir não dá descanso: ele arranca as garras do gelo e vem voando. */
  vigiar(dt) {
    const { e, cena: { jogador } } = this;
    const longe = !this.voo && this.tombada <= 0 && hypot(jogador.x - e.x, jogador.y - e.y) > FUGA.longe;
    this.longe = longe ? this.longe + dt : 0;
    if (this.longe < FUGA.tempo || this.ocupado > 0 || !this.livre()) return;
    this.longe = 0;
    this.partirGelo();
    this.fazer('rasante');
  }

  raspar(dt) {
    if ((this.raspada -= dt) > 0) return;
    const { e } = this;
    this.raspada = ENTRE_RASPADAS;
    this.cena.efeitos.fagulhas('gelo', 3, e.x + (random() - 0.5) * 60, e.y + 6, 60);
    tocar('dragaoPatina', e);
  }

  /** O bloco do ninho racha mais um pouco a cada fase. Na segunda o teto se vai, e começa a nevar. */
  mudarDeFase() {
    const { cena, e } = this;
    cena.momentos?.doNinho?.trincar?.(this.etapa);
    cena.efeitos.tremer(3, 420);
    this.levantarNeve(e.x, e.y);
    this.nevar();
  }

  // --- O truque

  /** Você encostou nele. Com a Disparada acesa em cima do gelo do Sopro, ele perde as patas. A Horda pergunta a cada quadro. */
  trombar() {
    const { cena: { jogador, efeitos }, e } = this;
    const { disparada } = jogador;
    if (!disparada?.acesa || !this.escorregadio) return false;
    const { x, y } = e;
    this.cena.perigos.apagarDe(this);
    this.escamas.quebrar();
    this.ventania = 0;
    this.partirGelo();
    this.tombar(this.dados.escorregado);
    efeitos.anim('impacto_vento', 5, (x + jogador.x) / 2, (y + jogador.y) / 2 - 10, { angulo: atan2(jogador.vy, jogador.vx), escala: 1.5, duracao: 0.25, camada: 19 });
    efeitos.tremer(5, 360);
    disparada.gastar(hypot(jogador.vx, jogador.vy) || 1); // apaga o rastro e protege você por um instante, como na última faísca
    tocar('dragaoCai', e);
    return true;
  }

  /** O leque vira cacos. */
  partirGelo() {
    const { chao, efeitos } = this.cena;
    if (!chao?.temLeque) return;
    const { x, y, raio, angulo, meia } = chao.leque;
    chao.partirLeque();
    for (let i = 0; i < 9; i++) {
      const a = angulo + (random() * 2 - 1) * meia;
      const d = raio * (0.2 + random() * 0.75);
      efeitos.fagulhas('gelo', 3, x + cos(a) * d, y + sin(a) * d, 90);
      if (i % 3 === 0) efeitos.anim('nova_gelo', 7, x + cos(a) * d, y + sin(a) * d, { escala: 0.45, duracao: 0.35, camada: 9.5, eco: false, marca: false });
    }
  }

  /** O anel azul diz que é agora: fecha enquanto a sua Disparada está acesa sobre o gelo dele. */
  cercar(dt) {
    const { jogador, chao } = this.cena;
    const agora = this.escorregadio && jogador.disparada?.acesa && chao.lequeEm(jogador.x, jogador.y + 6);
    this.cerco = agora ? min(1, this.cerco + dt / 0.3) : 0;
  }

  // --- Golpes de chão

  /** Junta os alvos primeiro e só depois age: ferir dentro de uma busca pode começar outra. */
  atingir(busca, faz) {
    const { alvos } = this;
    alvos.length = 0;
    busca(this.juntar);
    for (let i = 0; i < alvos.length; i++) if (alvos[i].vivo) faz(alvos[i]);
    alvos.length = 0;
  }

  /** Comuns perdem uma parte da vida. */
  machucar(o, parte, x, y) { if (!o.elite && !o.tipo.chefe) this.cena.danificar(o, o.vidaMax * parte, 'sopro', x, y, 60, true); }

  /** Varre 120 graus. As oito fatias aparecem de uma vez e enchem em ordem; cada uma vira gelo depois de soprada. */
  sopro() {
    const { e, cena, dados: { sopro: n } } = this;
    const meia = n.abre / 2;
    const angulo = this.anguloDaHeroina();
    const lado = random() < 0.5 ? -1 : 1;
    const volta = this.parteDaVida < n.volta.vida ? n.varre + n.volta.pausa : 0;
    const { x, y } = e;
    cena.chao?.porLeque(x, y, n.raio, angulo, meia, n.leque);
    for (let i = 0; i < n.fatias; i++) this.fatia(x, y, angulo, i, lado, 0);
    if (volta) for (let i = 0; i < n.fatias; i++) this.fatia(x, y, angulo, i, -lado, volta);
    const fim = n.aviso + volta + (n.varre * (n.fatias - 1)) / n.fatias + n.ativo;
    this.gelo.x = x;
    this.gelo.y = y;
    this.varrida = { angulo, lado, volta };
    this.varreAte = this.relogio + fim;
    if (volta) this.marcar(n.aviso + volta, () => tocar('soproVarre', e));
    this.vez = 'rasante';
    this.golpesNoGelo = 0;
    e.sprite.setFlipX(cos(angulo) < 0);
    this.marcar(fim, () => cena.dicas?.mostrar('leque'));
    this.descansar(fim + 0.3, fim);
  }

  fatia(x, y, angulo, ordem, lado, atraso) {
    const n = this.dados.sopro;
    const h = n.abre / 2 / n.fatias;
    const qual = lado > 0 ? ordem : n.fatias - 1 - ordem; // contada do menor ângulo, como no Chao
    const a = angulo - n.abre / 2 + h * (2 * qual + 1);
    this.perigo({ forma: 'leque', emenda: true, borda: qual === 0 ? -1 : qual === n.fatias - 1 ? 1 : 0, x, y, raio: n.raio, angulo: a, abertura: h, aviso: n.aviso + (ordem * n.varre) / n.fatias, atraso, ativo: n.ativo, dano: n.dano, aoDisparar: () => this.soprarFatia(x, y, a, h, qual) });
  }

  soprarFatia(x, y, a, h, qual) {
    const { chao, horda, efeitos } = this.cena;
    const n = this.dados.sopro;
    chao?.soprarFatia(qual);
    this.atingir((fn) => horda.noLeque(x, y, n.raio, a, h, fn), (o) => horda.soprar(o, n.prende));
    for (const d of [85, 160]) efeitos.anim('nova_gelo', 7, x + cos(a) * d, y + sin(a) * d, { escala: 0.2 + d / 420, duracao: 0.4, camada: 12, eco: false, marca: false });
    efeitos.fagulhas('gelo', 4, x + cos(a) * n.raio * 0.8, y + sin(a) * n.raio * 0.8, 110);
  }

  /** Uma escama em você e sete em volta. Da fase 2 em diante, cinco voltam para ele em linha reta. */
  chuva() {
    const { cena: { jogador, horda, efeitos }, dados: { chuva: n } } = this;
    const volta = this.parteDaVida < n.volta.vida;
    const giro = random() * TAU;
    for (let i = 0; i < n.quantidade; i++) {
      const a = giro + (i / (n.quantidade - 1)) * TAU;
      const d = i && n.perto + random() * (n.longe - n.perto);
      const atraso = i * n.intervalo;
      const p = this.perigo({ forma: 'circulo', x: jogador.x + cos(a) * d, y: jogador.y + sin(a) * d, raio: n.raio, aviso: n.aviso, atraso, dano: n.dano, aoDisparar: () => {
        this.escamas.cravar(i);
        efeitos.anim('nova_gelo', 7, p.x, p.y, { escala: n.raio / 80, duracao: 0.28, eco: false });
        this.atingir((fn) => horda.noCirculo(p.x, p.y, n.raio, fn), (o) => this.machucar(o, n.horda, p.x, p.y));
      } });
      this.escamas.soltar(i, p, n.crava + (volta ? n.quantidade * n.intervalo : 0));
    }
    const caiu = n.aviso + n.quantidade * n.intervalo;
    if (volta) this.marcar(caiu + n.crava - n.volta.aviso, () => this.chamarEscamas());
    this.descansar(caiu + (volta ? n.crava + 0.45 : 0.3), caiu);
  }

  chamarEscamas() {
    const { e, cena: { horda } } = this;
    const { chuva: { horda: parte }, chuva: { volta: n } } = this.dados;
    for (let i = 0; i < n.quantas; i++) {
      if (!this.escamas.cravada(i)) continue;
      const { x, y } = this.escamas.lista[i];
      const f = 1 - min(30, hypot(e.x - x, e.y - y) / 2) / (hypot(e.x - x, e.y - y) || 1); // param antes do corpo dele
      const x2 = x + (e.x - x) * f;
      const y2 = y + (e.y - y) * f;
      this.escamas.chamar(i);
      this.perigo({ forma: 'faixa', x, y, x2, y2, largura: n.largura, aviso: n.aviso, ativo: 0.2, dano: this.dados.chuva.dano, aoDisparar: () => {
        this.escamas.voltar(i, x2, y2);
        this.atingir((fn) => horda.naFaixa(x, y, x2, y2, n.largura, fn), (o) => this.machucar(o, parte, x, y));
      } });
    }
  }

  /** Dois anéis de vento. A brecha do segundo fica ao lado da do primeiro, e a horda é levada para longe. */
  vendaval() {
    const { e, dados: { vendaval: n } } = this;
    const lado = random() < 0.5 ? -1 : 1;
    const base = this.anguloDaHeroina() + (random() * 2 - 1) * 0.7;
    const abre = (n.alcance - n.r0) / n.velocidade;
    for (let i = 0; i < 2; i++) {
      this.perigo({ forma: 'anel', adiante: true, x: e.x, y: e.y, r0: n.r0, velocidade: n.velocidade, espessura: n.espessura, brecha: n.brecha, angulo: base + lado * n.giro * i, aviso: n.aviso, atraso: i * n.intervalo, ativo: abre, dano: n.dano, aoDisparar: () => {
        this.ventania = abre;
        this.levantarNeve(e.x, e.y);
        this.cena.efeitos.tremer(3, 260);
      } });
    }
    this.descansar(n.aviso + n.intervalo + 0.8);
  }

  /** O vento das asas leva só a horda. */
  soprarHorda(alcance, dt) {
    const { e, cena: { horda } } = this;
    const passo = this.dados.vendaval.sopra * dt;
    for (const o of horda.vivos) {
      if (!o.vivo || o.tipo.chefe) continue;
      const dx = o.x - e.x;
      const dy = o.y - e.y;
      const d = hypot(dx, dy) || 1;
      if (d < alcance) horda.deslocar(o, (dx / d) * passo, (dy / d) * passo);
    }
  }

  /** O evento do andar. Na Nevasca o ataque é dele: o Olho. Nos outros, o de sempre, com o aviso das Geleiras. */
  absorvido() {
    if (this.evento === 'nevasca') { this.olho(); return; }
    this.andamento.aviso = this.dados.absorvido.folga;
    super.absorvido();
    this.andamento.aviso = 1;
    this.descansar(this.doEvento.aviso + 0.4);
  }

  /** Três rajadas ferem tudo o que está fora da roda em volta dele. */
  olho() {
    const { e, dados: { absorvido: { nevasca: n } } } = this;
    const { x, y } = e;
    this.cena.dicas?.mostrar('olho');
    for (let i = 0; i < n.rajadas; i++) {
      this.perigo({ forma: 'anel', parado: true, x, y, r0: n.olho + 405, velocidade: 0, espessura: 800, brecha: -1, angulo: 0, aviso: n.aviso, atraso: i * n.intervalo, ativo: n.ativo, dano: n.dano, aoDisparar: () => this.rajada(x, y) });
    }
    const fim = n.aviso + (n.rajadas - 1) * n.intervalo + n.ativo;
    this.descansar(fim + 0.3, fim);
  }

  rajada(x, y) {
    const { horda, efeitos } = this.cena;
    const { olho, prende } = this.dados.absorvido.nevasca;
    for (const o of horda.vivos) if (o.vivo && !o.elite && !o.tipo.chefe && hypot(o.x - x, o.y - y) > olho) horda.soprar(o, prende);
    efeitos.tremer(2, 180);
    tocar('olhoVenta', this.e);
  }

  // --- Pelo ar

  rasante() {
    const { aviso, dano, duplo } = this.dados.rasante;
    this.decolar({ aviso, dano, depois: duplo.depois, giro: null }, this.parteDaVida < duplo.vida ? 2 : 1);
  }

  /** Extra da segunda volta: passa direto e volta em ângulo reto. */
  cruz() {
    const { aviso, dano, intervalo } = this.dados.cruz;
    this.decolar({ aviso, dano, depois: intervalo, giro: random() < 0.5 ? PI / 2 : -PI / 2 }, 2);
  }

  /** Sobe até sair da tela e marca a passagem. "giro": quanto a segunda vem virada em relação à primeira; null é de onde ele estiver. */
  decolar(golpe, vezes) {
    const { e, dados: { rasante: n } } = this;
    this.vez = 'sopro';
    this.voo = 'sobe';
    this.sumido = 0;
    e.intocavel = true;
    e.sprite.setFlipX(this.cena.jogador.x < e.x);
    this.levantarNeve(e.x, e.y);
    this.marcar(n.sobe, () => this.mirar(golpe, vezes, null));
    this.descansar(n.sobe + golpe.aviso * vezes + golpe.depois * (vezes - 1) + n.corre / n.velocidade + 0.4);
  }

  /** Vem de fora da tela na sua direção. A última passagem pousa onde você estava; as outras seguem até sumir do outro lado. */
  mirar(golpe, faltam, giro) {
    const { e, cena: { jogador }, dados: { rasante: n } } = this;
    const { x, y } = jogador;
    const { passagem: q } = this;
    // Ainda passando, ele volta de onde vai sumir.
    const deX = this.voo === 'passa' ? q.x + q.ux * q.vai : e.x;
    const deY = this.voo === 'passa' ? q.y + q.uy * q.vai : e.y;
    this.rumo = giro === null ? atan2(y - deY, x - deX) : this.rumo + giro;
    const ux = cos(this.rumo);
    const uy = sin(this.rumo);
    const pousa = faltam <= 1;
    const vai = pousa ? n.corre : n.corre * 2;
    const x1 = x - ux * n.corre;
    const y1 = y - uy * n.corre;
    if (this.voo !== 'passa') { e.x = x1; e.y = y1; }
    this.perigo({ forma: 'faixa', x: x1, y: y1, x2: x1 + ux * vai, y2: y1 + uy * vai, largura: n.largura, aviso: golpe.aviso, ativo: vai / n.velocidade, fraca: true, fica: true, aoDisparar: (p) => { this.passar(x1, y1, ux, uy, vai, pousa, golpe.dano); this.passagem.faixa = p; } });
    if (pousa) this.perigo({ forma: 'circulo', x, y, raio: n.pouso, aviso: golpe.aviso + vai / n.velocidade, dano: golpe.dano });
    else this.marcar(golpe.aviso + golpe.depois, () => { this.mirar(golpe, faltam - 1, golpe.giro); tocar('chefe_rasante', e); });
  }

  passar(x, y, ux, uy, vai, pousa, dano) {
    const { e } = this;
    Object.assign(this.passagem, { x, y, ux, uy, vai, pousa, dano, anda: 0, faixa: null });
    this.voo = 'passa';
    this.sumido = 0;
    e.x = x;
    e.y = y;
    e.intocavel = false; // passando rente, ele pode ser ferido
    e.sprite.setVisible(true).setFlipX(ux < 0);
  }

  voar(dt) {
    if (!this.voo) return;
    const { e, dados: { rasante: n } } = this;
    if (this.voo === 'sobe') {
      this.sumido += dt;
      const f = min(1, this.sumido / n.sobe);
      e.altura = NO_ALTO * f * f;
      e.quadroFixo = f < 0.25 ? this.quadroDaPose('rasante_aviso', 10) : this.quadroDaPose('rasante', 10); // agacha e salta
      this.soprarHorda(110, dt);
      if (f >= 1) this.sumir();
      return;
    }
    if (this.voo === 'fora') {
      // Se o golpe que o traria foi apagado, ele pousa perto de você.
      if ((this.sumido += dt) > PERDIDO && !this.agenda.length && this.limpo) this.passar(e.x, e.y, cos(this.anguloDaHeroina()), sin(this.anguloDaHeroina()), max(40, hypot(this.cena.jogador.x - e.x, this.cena.jogador.y - e.y) - 90), true, 0);
      return;
    }
    this.avancarPassagem(dt);
  }

  /** Quem fere é o corpo passando: você, se estiver na faixa, e cada comum uma vez só. */
  avancarPassagem(dt) {
    const { e, passagem: q, cena: { jogador, horda }, dados: { rasante: n } } = this;
    const antes = q.anda;
    q.anda = min(q.vai, q.anda + n.velocidade * dt);
    e.x = q.x + q.ux * q.anda;
    e.y = q.y + q.uy * q.anda;
    if (q.faixa) { q.faixa.x = e.x - q.ux * 30; q.faixa.y = e.y - q.uy * 30; } // atrás dele o chão já é seguro: o rosa encolhe
    const f = q.anda / q.vai;
    e.altura = q.pousa ? RENTE * (1 - f ** 4) + 40 * (1 - f) ** 3 : RENTE + 40 * (2 * f - 1) ** 4;
    e.quadroFixo = this.quadroDaPose('rasante', 10);
    if (q.dano && hypot(jogador.x - e.x, jogador.y - e.y) < n.largura / 2 + 5) jogador.ferir(q.dano * this.dano, this.dados);
    for (const o of horda.vivos) {
      if (!o.vivo || !q.dano) continue;
      const dx = o.x - q.x;
      const dy = o.y - q.y;
      const ao = dx * q.ux + dy * q.uy;
      if (ao > antes && ao <= q.anda && Math.abs(dy * q.ux - dx * q.uy) <= n.largura / 2 + o.raio) this.machucar(o, n.horda, e.x - q.ux * 20, e.y - q.uy * 20);
    }
    if (q.anda < q.vai) return;
    if (q.pousa) this.descer(); else this.sumir();
  }

  sumir() {
    const { e } = this;
    this.voo = 'fora';
    this.sumido = 0;
    e.intocavel = true;
    e.altura = 0;
    e.sprite.setVisible(false);
  }

  descer() {
    const { e, cena: { efeitos } } = this;
    this.voo = null;
    e.altura = 0;
    e.intocavel = false;
    efeitos.tremer(4, 260);
    this.levantarNeve(e.x, e.y);
  }

  // --- O que se vê

  levantarNeve(x, y) {
    const { efeitos } = this.cena;
    efeitos.anim('respingo', 5, x, y + 12, { escala: 2.8, duracao: 0.4, camada: 9.5, eco: false, marca: false });
    efeitos.fagulhas('gelo', 16, x, y + 10, 130);
  }

  /** Fica no lugar por "tempo"; a pose do golpe dura "pose" segundos, e depois as patas voltam a escorregar. */
  descansar(tempo, pose = tempo) {
    this.parar(tempo);
    this.poseAte = pose;
  }

  quadroDaPose(nome, ritmo) {
    const pose = (this.quadrosDe[nome] ??= nomesDaPose(this.id, nome) ?? nomesDaPose(this.id, this.dados.poseLivre));
    return pose[floor(this.relogio * ritmo) % pose.length];
  }

  quadroDoAtaque() {
    if (this.tombada > 0) return super.quadroDoAtaque();
    if (this.voo) return this.quadroDaPose('rasante', 10);
    if (this.preso && this.tempoDePose > this.poseAte) return this.quadroDaPose('patina', 9);
    if (this.ultimo === 'sopro') return this.quadroDoSopro();
    // Chuva, Vendaval e Olho: ele abre as asas e depois as sacode.
    return this.tempoDePose < this.medidas(this.ultimo).aviso ? this.quadroDaPose('chuva_aviso', 7) : this.quadroDaPose('chuva', 12);
  }

  /** A cabeça acompanha a varrida: para cima, em frente ou para baixo. */
  quadroDoSopro() {
    const { aviso, varre } = this.dados.sopro;
    const { angulo, lado, volta } = this.varrida;
    const t = this.tempoDePose - aviso;
    if (t < 0) return this.quadroDaPose('sopro_aviso', 8);
    const pausa = volta && t > varre && t < volta;
    if (pausa) return this.quadroDaPose('sopro_aviso', 8);
    const vai = volta && t >= volta ? 1 - min(1, (t - volta) / varre) : min(1, t / varre);
    const a = angulo + lado * (vai - 0.5) * this.dados.sopro.abre;
    this.e.sprite.setFlipX(cos(a) < 0);
    const pose = (this.quadrosDe.sopro ??= nomesDaPose(this.id, 'sopro'));
    const s = sin(a);
    return pose[min(pose.length - 1, s < -0.4 ? 0 : s > 0.4 ? 2 : 1)];
  }

  desenhar(tempo) {
    if (!this.escamas) return;
    this.escamas.desenhar(this.cena.jogador.y);
    this.desenharSombra();
    this.desenharAnel(tempo);
    this.desenharNeve(tempo);
  }

  /** Uma sombra por baixo de tudo e outra, fraca, por cima da horda: no meio de trezentos a de baixo não aparece. */
  desenharSombra() {
    const { e, voo, sombras } = this;
    const noAr = e.vivo && (voo === 'sobe' || voo === 'passa' || this.chegando > 0);
    for (let i = 0; i < 2; i++) {
      const s = sombras[i];
      s.setVisible(Boolean(noAr));
      if (!noAr) continue;
      const alto = min(1, e.altura / NO_ALTO);
      s.setPosition(round(e.x), round(e.y + 14)).setScale(0.85 + alto * 0.5, 0.45 + alto * 0.25).setFlipX(e.sprite.flipX).setAlpha((i ? 0.2 : 0.45) * (1 - alto * 0.8));
    }
  }

  desenharAnel(tempo) {
    const g = this.anel.clear();
    if (!(this.cerco > 0)) return;
    const { e } = this;
    const f = 1 - (1 - this.cerco) ** 2;
    const raio = 96 - 54 * f + (this.cerco >= 1 ? sin(tempo * 12) * 2 : 0);
    g.lineStyle(6, AZUL, 0.22 * f).strokeCircle(e.x, e.y, raio + 2);
    g.lineStyle(2, AZUL, 0.4 + 0.6 * f).strokeCircle(e.x, e.y, raio);
    g.lineStyle(1, 0xffffff, 0.8 * f).strokeCircle(e.x, e.y, raio - 2);
  }

  /** Neve fraca, para sentir que o teto se foi. */
  nevar() {
    const { width, height } = TELA;
    this.neve ??= this.cena.add.tileSprite?.(-BEIRA, -BEIRA, width + BEIRA * 2, height + BEIRA * 2, 'flocos').setOrigin(0).setScrollFactor(0).setDepth(24).setAlpha(0);
  }

  desenharNeve(tempo) {
    const { neve } = this;
    if (!neve) return;
    const { scrollX, scrollY } = this.cena.cameras.main;
    neve.setAlpha(min(0.4, neve.alpha + 0.004)).setTilePosition(round(scrollX * 0.9 + tempo * 22), round(scrollY * 0.9 - tempo * 46));
  }

  // --- A queda

  cair() {
    const { cena, e } = this;
    this.voo = null;
    this.ventania = 0;
    this.cerco = 0;
    e.altura = 0;
    this.partirGelo();
    this.escamas?.quebrar();
    super.cair();
    this.escamas?.destruir();
    this.escamas = null;
    this.anel?.destroy();
    for (const s of this.sombras ?? []) s.destroy();
    this.pararDeNevar();
    if (e.vivo) return; // tiraram-no da sala de testes: ninguém o venceu
    const ninho = cena.momentos?.doNinho;
    ninho?.descobrir?.(e.x, e.y);
    ninho?.abrir?.();
    cena.desacelerar?.(1, 0.35);
  }

  pararDeNevar() {
    const { neve } = this;
    this.neve = null;
    if (!neve) return;
    if (!this.cena.tweens) { neve.destroy(); return; }
    this.cena.tweens.add({ targets: neve, alpha: 0, duration: 1600, onComplete: () => neve.destroy() });
  }

  /** Ele deita a cabeça e vira neve. O que explode fica embaixo dele, e a neve sobe quando o corpo já se desfez. */
  desabar() {
    const { cena, cena: { efeitos }, e: { x, y } } = this;
    this.levantarNeve(x, y);
    efeitos.anim('nova_gelo', 7, x, y + 10, { escala: 1.1, duracao: 0.8, camada: 9.2, eco: false });
    efeitos.luz.explode(40, x, y);
    efeitos.tremer(4, 420);
    efeitos.congelar(120);
    cena.time?.delayedCall(QUANDO_SE_DESFAZ, () => {
      for (let i = 0; i < 8; i++) efeitos.fagulhas('gelo', 5, x + (random() - 0.5) * 130, y + (random() - 0.3) * 40, 100);
    });
  }
}
