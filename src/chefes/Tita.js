import { Fera } from './Fera.js';
import { titaEm } from '../arte/tita.js';
import { nomesDaPose } from '../arte/chefes.js';
import { COR } from '../arte/paleta.js';
import { saidaSeca, lavaDaqui } from '../sistemas/saidaSeca.js';
import { tocar } from '../sistemas/som.js';

const { cos, sin, atan2, hypot, floor, min, max, random, PI } = Math;
const TAU = PI * 2;
const NO_EMBALO = 0.6; // reagir e ainda desfazer o caminho de quem corria para o lado errado
const FOLGA = 0.45; // depois do golpe, antes de voltar a andar: o corpo ainda não fere
const AVANCO = 0.35; // segundos que o corpo leva até o punho alcançar a marca
const PES = 29; // do meio do corpo ao chão que ele pisa, em qualquer tamanho
const PEITO = { peito: [16, 30] };
const PUNHO = [48, 60]; // onde fica a mão que bate, se o desenho não disser
const BRASAS = { lado: 5, entre: 9, acesa: 0xff7a2c, miolo: 0xffe08a, apagada: 0x4a3038, fundo: 0x12142a };
const UMA_VEZ = new Set(['punho', 'socos', 'palmada', 'explode', 'bebe_aviso']); // o resto é ciclo
const NOME_DO_EVENTO = 'palmada'; // a pose de quando ele usa o golpe de um evento
const RUMOS = 16;
const ENTRE_GOLES = 0.75; // segundos, no som
const meio = ([de, ate], f) => de + (ate - de) * f;
const entre = ([de, ate]) => de + random() * (ate - de);
const algumLado = () => (random() < 0.5 ? -1 : 1);

/**
 * Titã de Magma. Cresce um tamanho de tempos em tempos, e apanhar o faz encolher. O tamanho muda o corpo, o alcance e os golpes.
 * Nenhum golpe sai se a única fuga for pela lava: cada um tem formas menores para quando o chão seco é pouco.
 */
export class Tita extends Fera {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    const { comeca } = this.dados.tamanhos;
    this.fila = [...this.dados.abertura];
    this.tamanho = comeca;
    this.crescendo = 0; // segundos desde a última vez que cresceu
    this.encolhendo = 0;
    this.pulso = 0; // brilho das brasas quando o tamanho muda
    this.gole = null; // { fase: 'anda' | 'ajoelha' | 'bebe', x, y, t, vida }
    this.proximoGole = 0;
    this.passo = null; // o corpo indo até a marca do punho
    this.avisoDoGolpe = 0;
    this.quadrosDe = {}; // nome da pose → quadros
    if (!this.e) return;
    this.sinais = cena.add.graphics().setDepth(17.9); // acima da horda, logo abaixo dos perigos
    this.vidaMarcada = this.e.vida; // a vida que ele tinha na última mudança
    this.escala = this.escalaDe(comeca);
    this.vestir();
  }

  // --- O tamanho

  /** De 0, no tamanho 1, a 1, no 5. */
  get porte() { return (this.tamanho - 1) / (this.dados.tamanhos.maior - 1); }

  escalaDe(t) { const { escala, maior } = this.dados.tamanhos; return meio(escala, (t - 1) / (maior - 1)); }

  /** O corpo do tamanho de agora. Os pés não saem do lugar. */
  vestir() {
    const { e, escala: k } = this;
    e.escala = k;
    e.raio = this.dados.raio * k;
    e.sobe = this.dados.sobe + 66 * (k - 1);
    e.sprite.setScale(k);
  }

  /** Parte da vida que ele perdeu desde a última mudança. */
  get apanhou() { return (this.vidaMarcada - this.e.vida) / this.e.vidaMax; }

  /** Dá para mudar de tamanho agora? No meio de um golpe, a marca no chão não combinaria mais com o corpo. */
  get calmo() { return this.ocupado <= 0 && this.encolhendo <= 0 && !this.gole && !this.agenda.length && !this.avisando; }

  mudar(tamanho) {
    this.tamanho = max(1, min(this.dados.tamanhos.maior, tamanho));
    this.vidaMarcada = this.e.vida;
    this.pulso = 0.5;
  }

  crescer() {
    const { e, cena: { efeitos, dicas } } = this;
    this.mudar(this.tamanho + 1);
    dicas?.mostrar('tita');
    efeitos.fagulhas('fogo', 8 + this.tamanho * 2, e.x, e.y - 10, 90 + this.tamanho * 10);
    tocar('titaCresce', e);
  }

  /** Apanhou bastante: desce um tamanho e perde um instante, curvado e soltando vapor. */
  encolher() {
    const { e, cena: { efeitos } } = this;
    const { tempo } = this.dados.encolhe;
    if (this.gole) this.largarGole();
    this.mudar(this.tamanho - 1);
    this.crescendo = min(this.crescendo, this.ritmoDeCrescer - this.dados.cresce.respiro);
    this.encolhendo = tempo;
    this.ocupado = tempo;
    this.tempoDePose = 0;
    efeitos.fagulhas('terra', 12, e.x, e.y + 6, 110);
    efeitos.tremer(2, 160);
    tocar('titaEncolhe', e);
  }

  get ritmoDeCrescer() { const { cada, depressa } = this.dados.cresce; return this.parteDaVida < depressa.vida ? depressa.cada : cada; }

  avancarTamanho(dt) {
    const { e, dados: { tamanhos, encolhe, bebe } } = this;
    if (this.pulso > 0) this.pulso -= dt;
    const alvo = this.escalaDe(this.tamanho);
    if (this.escala !== alvo) {
      const passo = (dt * (tamanhos.escala[1] - tamanhos.escala[0])) / tamanhos.muda;
      this.escala = Math.abs(alvo - this.escala) <= passo ? alvo : this.escala + Math.sign(alvo - this.escala) * passo;
      this.vestir();
    }
    if (this.encolhendo > 0) { this.encolhendo -= dt; return; }
    if (this.gole?.fase === 'bebe' && (this.gole.vida - e.vida) / e.vidaMax >= bebe.encolhe) { this.encolher(); return; }
    if (!this.gole && this.tamanho < tamanhos.maior) this.crescendo += dt;
    if (!this.calmo) return;
    if (this.apanhou >= encolhe.parte[this.tamanho - 1]) this.encolher();
    else if (this.crescendo >= this.ritmoDeCrescer && this.tamanho < tamanhos.maior) {
      this.crescendo = 0;
      this.crescer();
    }
  }

  // --- O ritmo da luta

  avancar(dt) {
    super.avancar(dt);
    const { e } = this;
    if (!e?.vivo) return;
    if (this.chegando > 0) { e.quadroFixo = this.pose('palmada_aviso')[0]; return; }
    if (this.virarEtapa()) this.cena.efeitos.tremer(3, 420);
    if (this.passo) this.avancarPasso(dt);
    if (this.gole) this.avancarGole(dt);
    this.avancarTamanho(dt);
    if (this.ocupado > 0) e.manso = 1; // golpeando, bebendo ou encolhido, o corpo não fere
    e.quadroFixo = this.quadroDoAtaque();
  }

  /** A abertura mostra os três golpes. No maior tamanho, o próximo é sempre a explosão. */
  atacar() {
    if (this.tamanho === this.dados.tamanhos.maior && (this.ilhas = this.acharIlhas())) { this.fazer('explode'); return; }
    if (this.fila.length && this.opcoes().includes(this.fila[0])) { this.fazer(this.fila.shift()); return; }
    const opcoes = this.opcoes();
    if (this.evento) opcoes.push('absorvido');
    const outras = opcoes.filter((a) => a !== this.ultimo);
    const livres = outras.length ? outras : opcoes;
    this.fazer(livres[floor(random() * livres.length)]);
  }

  opcoes() {
    const { dados, e, cena: { jogador } } = this;
    const d = hypot(jogador.x - e.x, jogador.y - e.y);
    return super.opcoes().filter((id) => (id === 'explode' ? false
      : id === 'bebe' ? this.tamanho < dados.tamanhos.maior && this.relogio >= this.proximoGole
        : id === 'palmada' ? d <= meio(dados.palmada.comprimento, this.porte) + 10 : true));
  }

  // --- Punho

  punho() { this.socarVezes(this.parteDaVida < this.dados.punho.duplo.vida ? 2 : 1); }

  /** Extra da segunda volta. */
  socos() {
    this.socarVezes(this.dados.socos.quantos);
    tocar('chefe_punho', this.e);
  }

  /** Cada soco mira de novo, depois que o anterior caiu. */
  socarVezes(vezes) {
    const { aviso, demora, duplo: { depois } } = this.dados.punho;
    this.avisoDoGolpe = aviso + meio(demora, this.porte);
    this.socar();
    for (let i = 1; i < vezes; i++) this.marcar(i * depois, () => { this.tempoDePose = 0; this.socar(); tocar('chefe_punho', this.e); });
    this.parar(this.avisoDoGolpe + (vezes - 1) * depois + FOLGA);
  }

  /** O soco cai em você, se alcançar. Onde o chão seco é pouco, cai mais perto dele, e sem respingos. */
  socar() {
    const { e, cena: { jogador }, dados: { punho: n }, porte } = this;
    const a = this.anguloDaHeroina();
    const raio = meio(n.raio, porte);
    const ate = min(hypot(jogador.x - e.x, jogador.y - e.y), meio(n.alcance, porte));
    const perto = max(10, ate - raio - 14);
    const menor = min(raio, max(16, ate - 14)); // com você colado nele, só um soco curto deixa você de fora
    this.comSaida([
      () => this.descerPunho(a, ate, raio, true),
      () => this.descerPunho(a, max(perto, ate - raio * 0.6), raio, true),
      () => this.descerPunho(a, max(perto, ate - raio * 0.6), raio, false),
      () => this.descerPunho(a, max(0, ate - menor - 12), menor, false),
    ]);
  }

  descerPunho(a, longe, raio, comRespingos) {
    const { e, dados: { punho: n }, porte, cena: { jogador } } = this;
    const r = n.respingos;
    const ux = cos(a);
    const uy = sin(a);
    const x = e.x + ux * longe;
    const y = e.y + uy * longe;
    this.levarPunho(x, y, ux);
    this.perigo({ forma: 'circulo', x, y, raio, aviso: this.avisoDoGolpe, dano: n.dano, aoDisparar: () => this.bateu(x, y, raio) });
    if (!comRespingos) return;
    // Os respingos seguem em frente até você, se você estiver longe.
    const passo = max(meio(r.passo, 0), min(r.passo[1], (hypot(jogador.x - x, jogador.y - y) + 20) / r.quantos));
    const gota = meio(r.raio, porte);
    for (let i = 0; i < r.quantos; i++) {
      const d = raio + gota + 2 + i * passo;
      const px = x + ux * d;
      const py = y + uy * d;
      this.perigo({ forma: 'circulo', x: px, y: py, raio: gota, aviso: this.avisoDoGolpe + (i + 1) * r.cada, dano: r.dano, aoDisparar: () => {
        this.cena.efeitos.explosao(px, py, gota, false);
        this.ferirComuns(n.horda, 'gigantes', px, py, (fn) => this.cena.horda.noCirculo(px, py, gota, fn));
      } });
    }
  }

  bateu(x, y, raio) {
    const { cena, dados: { punho: n } } = this;
    cena.efeitos.explosao(x, y, raio, false);
    cena.efeitos.fagulhas('fogo', 12, x, y, 130);
    cena.efeitos.tremer(2 + 2 * this.porte, 200);
    this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => cena.horda.noCirculo(x, y, raio, fn));
    if (this.parteDaVida < n.poca.vida) cena.rastros?.por(x, y, raio * n.poca.parte, n.poca.tempo);
  }

  /** O corpo avança no fim do aviso, para o punho cair mesmo no meio da marca. */
  levarPunho(x, y, ux) {
    const { e } = this;
    const lado = ux < 0 ? -1 : 1;
    const [px, py] = titaEm(this.pose('punho')[0])?.punho ?? PUNHO;
    const k = this.escalaDe(this.tamanho);
    e.sprite.setFlipX(lado < 0);
    this.passo = { x0: e.x, y0: e.y, x1: x - px * k * lado, y1: y - PES + (66 - py) * k, t: AVANCO - this.avisoDoGolpe };
  }

  avancarPasso(dt) {
    const { e, passo: p } = this;
    p.t += dt;
    if (p.t < 0) return;
    const f = min(1, p.t / AVANCO);
    const g = f * f * (3 - 2 * f);
    e.x = p.x0 + (p.x1 - p.x0) * g;
    e.y = p.y0 + (p.y1 - p.y0) * g;
    if (f >= 1) this.passo = null;
  }

  // --- Palmada

  /** Duas faixas, uma de cada lado, com o meio livre. Grande, ele solta também um anel com brecha. */
  palmada() {
    const { e, dados: { palmada: n }, porte } = this;
    this.avisoDoGolpe = n.aviso + meio(n.demora, porte);
    const comAnel = this.tamanho >= this.dados.tamanhos.grande;
    const a = this.anguloDaHeroina();
    const torto = algumLado() * entre(n.desvio); // o vão nasce ao lado de você: é preciso entrar nele
    const lado = algumLado();
    e.sprite.setFlipX(cos(a) < 0);
    const formas = [];
    if (comAnel) for (const l of [lado, -lado]) formas.push(() => { this.baterMaos(a + torto, 1); this.soltarAnel(a + l * entre(n.anel.desvio)); });
    formas.push(() => this.baterMaos(a + torto, 1), () => this.baterMaos(a - torto, 1), () => this.baterMaos(a, 0.6));
    const qual = this.comSaida(formas);
    this.parar(this.avisoDoGolpe + (comAnel && qual < 2 ? n.anel.depois : 0) + FOLGA);
  }

  baterMaos(a, parte) {
    const { e, dados: { palmada: n }, porte, cena } = this;
    const largura = meio(n.largura, porte) * parte;
    const comprido = meio(n.comprimento, porte);
    const { x, y } = e;
    for (const lado of [-1, 1]) {
      const fora = lado * (n.meio + largura) / 2;
      const x1 = x - sin(a) * fora;
      const y1 = y + cos(a) * fora;
      const x2 = x1 + cos(a) * comprido;
      const y2 = y1 + sin(a) * comprido;
      this.perigo({ forma: 'faixa', x: x1, y: y1, x2, y2, largura, aviso: this.avisoDoGolpe, dano: n.dano, aoDisparar: () => {
        for (const f of [0.3, 0.6, 0.9]) cena.efeitos.explosao(x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, largura * 0.42, false);
        if (lado > 0) cena.efeitos.tremer(3 + 2 * porte, 260);
        this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => cena.horda.naFaixa(x1, y1, x2, y2, largura, fn));
      } });
    }
  }

  soltarAnel(angulo) {
    const { x, y } = this.e;
    const n = this.dados.palmada.anel;
    this.perigo({ forma: 'anel', adiante: true, x, y, r0: n.r0, velocidade: n.velocidade, espessura: n.espessura, brecha: n.brecha, angulo, aviso: this.avisoDoGolpe + n.depois, ativo: (n.alcance - n.r0) / n.velocidade, dano: n.dano });
  }

  // --- Bebe

  /** Vai até a lava mais perto, ajoelha e bebe. Sem lava por perto, abre a dele no chão. */
  bebe() {
    const { e, dados: { bebe: n } } = this;
    const alvo = this.beiraDaLava();
    this.proximoGole = this.relogio + n.cada;
    this.avisoDoGolpe = n.aviso;
    this.gole = { fase: 'anda', x: alvo?.x ?? e.x, y: alvo?.y ?? e.y, lado: alvo ? alvo.lado : e.sprite.flipX ? -1 : 1, daqui: !alvo, t: 0, vida: e.vida };
    this.parar(0.1);
  }

  /** Onde ele se ajoelha com as mãos na lava, ou null. De dentro dela, ele sai primeiro para o seco: é lá que você alcança o peito dele. */
  beiraDaLava() {
    const { e, cena: { mare }, dados: { bebe: n } } = this;
    if (!mare?.ativa) return null;
    const de = mare.emLava(e.x, e.y) ? mare.secoPerto(e.x, e.y, n.procura) : e;
    if (!de) return { x: e.x, y: e.y, lado: e.sprite.flipX ? -1 : 1 };
    const giro = random() * TAU;
    for (let r = 12; r <= n.procura; r += 12) {
      for (let i = 0; i < RUMOS; i++) {
        const a = giro + (i / RUMOS) * TAU;
        if (!mare.emLava(de.x + cos(a) * r, de.y + sin(a) * r)) continue;
        const d = max(0, r - n.beira);
        return { x: de.x + cos(a) * d, y: de.y + sin(a) * d, lado: cos(a) < 0 ? -1 : 1 };
      }
    }
    return null;
  }

  avancarGole(dt) {
    const { e, gole: g, cena: { mare, horda, efeitos }, dados: { bebe: n, velocidade } } = this;
    g.t += dt;
    this.ocupado = max(this.ocupado, 0.1);
    if (g.fase === 'anda') {
      const dx = g.x - e.x;
      const dy = g.y - e.y;
      const d = hypot(dx, dy);
      const passo = velocidade * n.anda * dt;
      e.fase += dt * this.dados.ritmo * n.anda;
      if (d > passo && g.t < n.limite) { e.x += (dx / d) * passo; e.y += (dy / d) * passo; e.sprite.setFlipX(dx < 0); return; }
      this.trocarGole('ajoelha');
      e.sprite.setFlipX(g.lado < 0);
      mare?.beber?.(e.x, e.y, n.seca, n.aviso + n.tempo + n.folga);
      return;
    }
    if (g.fase === 'ajoelha') {
      if (g.t < n.aviso) return;
      this.trocarGole('bebe');
      g.vida = e.vida;
      const { peito: [px, py] } = titaEm(this.pose('bebe')[0]) ?? PEITO;
      e.cabeca = [px * this.escala, (py - 44) * this.escala - e.sobe - 3]; // as estrelas giram sobre a cabeça baixa
      horda.fragilizar?.(e, n.tempo, n.fragil);
      efeitos.tremer(2, 200);
      return;
    }
    if (floor(g.t / ENTRE_GOLES) !== floor((g.t - dt) / ENTRE_GOLES)) tocar('titaBebe', e); // um gole por vez: se ele for interrompido, o som para junto
    if (floor(g.t * 5) !== floor((g.t - dt) * 5)) efeitos.fagulhas('fogo', 2, e.x + g.lado * 30, e.y + 20, 50);
    if (g.t < n.tempo) return;
    this.largarGole();
    this.crescer();
    this.ocupado = FOLGA;
  }

  trocarGole(fase) { this.gole.fase = fase; this.gole.t = 0; this.tempoDePose = 0; }

  /** Levantou, ou foi interrompido: o peito se fecha. */
  largarGole() {
    if (this.gole.fase === 'bebe') this.e.fragilAte = min(this.e.fragilAte, this.cena.estado.tempo);
    this.e.cabeca = null;
    this.gole = null;
    this.ultimo = 'bebe';
    this.avisoDoGolpe = 0;
    this.tempoDePose = 9;
  }

  // --- Explode

  /** Um círculo enorme com três ilhas seguras, e uma delas sempre ao seu alcance. Gasta tudo: ele volta ao tamanho 2. */
  explode() {
    const { e, cena, dados: { explode: n } } = this;
    const ilhas = this.ilhas ?? this.acharIlhas() ?? [{ x: cena.jogador.x, y: cena.jogador.y, raio: n.ilha }];
    this.ilhas = null;
    this.avisoDoGolpe = n.aviso;
    const { x, y } = e;
    this.perigo({ forma: 'circulo', x, y, raio: n.raio, ilhas, aviso: n.aviso, ativo: 0.25, dano: n.dano, aoDisparar: () => {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU;
        const d = n.raio * (i % 2 ? 0.75 : 0.4);
        if (!ilhas.some((p) => hypot(x + cos(a) * d - p.x, y + sin(a) * d - p.y) < p.raio + 24)) cena.efeitos.explosao(x + cos(a) * d, y + sin(a) * d, 34, false);
      }
      cena.efeitos.anim('anel_luz', 6, x, y, { escala: 4, duracao: 0.5 });
      cena.efeitos.fagulhas('fogo', 30, x, y, 220);
      cena.efeitos.tremer(6, 460);
      this.ferirComuns(n.horda, 'gigantes', x, y, (fn) => cena.horda.noCirculo(x, y, n.raio, (o) => { if (!ilhas.some((p) => hypot(o.x - p.x, o.y - p.y) < p.raio)) fn(o); }));
      this.marcar(FOLGA, () => { this.mudar(n.volta); this.crescendo = 0; this.encolhendo = this.dados.encolhe.tempo; this.tempoDePose = 0; tocar('titaEncolhe', e); });
    } });
    this.parar(n.aviso + FOLGA + this.dados.encolhe.tempo);
  }

  /** Três lugares que seguem secos até bem depois do estouro. O primeiro é perto de você e tem caminho seco; os outros, em volta dele. null: agora não cabe. */
  acharIlhas() {
    const { e, cena: { jogador: j, mare, perigos }, dados: { explode: n } } = this;
    const giro = random() * TAU;
    let perto = null;
    const voltas = 5;
    const primeira = floor(random() * 3); // nem sempre a mais perto
    for (let v = 0; v < voltas && !perto; v++) {
      const d = meio(n.perto, ((v + primeira) % voltas) / (voltas - 1));
      for (let i = 0; i < RUMOS && !perto; i++) {
        const a = giro + (i / RUMOS) * TAU;
        const ilha = { x: j.x + cos(a) * d, y: j.y + sin(a) * d, raio: n.ilha };
        if (hypot(ilha.x - e.x, ilha.y - e.y) < e.raio + n.ilha || !this.cabeIlha(ilha)) continue;
        // A conta usa um círculo em você: vale também para quem está quase fora do grande.
        const prova = { forma: 'circulo', x: j.x, y: j.y, raio: n.raio * 2, ilhas: [ilha], aviso: n.aviso, ativo: 0.25, dano: 1, t: 0 };
        if (saidaSeca(j, [prova, ...perigos.lista], mare, { reacao: NO_EMBALO })) perto = ilha;
      }
    }
    if (!perto) return null;
    const ilhas = [perto];
    // As outras ficam o mais longe possível das que já existem. Onde quase tudo alaga, elas são menores.
    for (const raio of [n.ilha, n.ilha * 0.75]) {
      while (ilhas.length < n.ilhas) {
        let melhor = null;
        let maior = n.entre * (raio / n.ilha);
        for (let k = 0; k < 90; k++) {
          const a = giro + k * 2.4;
          const d = e.raio + raio + 8 + ((k % 9) / 8) * (n.raio - raio * 1.6 - e.raio);
          const ilha = { x: e.x + cos(a) * d, y: e.y + sin(a) * d, raio };
          const livre = min(...ilhas.map((p) => hypot(p.x - ilha.x, p.y - ilha.y))) * (0.8 + random() * 0.2);
          if (livre > maior && this.cabeIlha(ilha)) { maior = livre; melhor = ilha; }
        }
        if (!melhor) break;
        ilhas.push(melhor);
      }
    }
    return ilhas;
  }

  /** A roda inteira fica seca até depois do estouro? */
  cabeIlha({ x, y, raio }) {
    const { mare } = this.cena;
    const { seca } = this.dados.explode;
    if (!mare?.ativa) return true;
    for (let i = 0; i < 9; i++) {
      const r = i ? raio - 4 : 0;
      if (lavaDaqui(mare, x + cos(i * PI / 4) * r, y + sin(i * PI / 4) * r, seca)) return false;
    }
    return true;
  }

  // --- Evento do andar

  /** O golpe do evento também procura chão seco. Se não houver jeito, ele soca. */
  absorvido() {
    this.avisoDoGolpe = 0.9;
    const doEvento = () => super.absorvido();
    if (this.comSaida([doEvento, doEvento, doEvento, () => {}]) < 3) return;
    this.ultimo = 'punho';
    this.punho();
  }

  // --- As poses

  /** Quadros de uma pose no corpo do tamanho de agora. */
  pose(nome) {
    const chave = this.tamanho >= this.dados.tamanhos.grande ? `grande_${nome}` : nome;
    return (this.quadrosDe[chave] ??= nomesDaPose(this.id, chave) ?? nomesDaPose(this.id, nome) ?? this.dados.quadros);
  }

  quadroDoAtaque() {
    const { gole: g, tempoDePose: t, e } = this;
    const ciclo = (nome, ritmo) => { const p = this.pose(nome); return p[floor(t * ritmo) % p.length]; };
    const uma = (nome, dura) => { const p = this.pose(nome); return p[min(p.length - 1, floor((t / dura) * p.length))]; };
    if (this.encolhendo > 0) return ciclo('encolhido', 8);
    if (g?.fase === 'ajoelha') return uma('bebe_aviso', this.dados.bebe.aviso * 0.6);
    if (g?.fase === 'bebe') return ciclo('bebe', 7);
    if (g || this.ocupado <= 0) { const p = this.pose('anda'); return p[floor(e.fase) % p.length]; }
    const id = this.ultimo === 'absorvido' ? NOME_DO_EVENTO : this.ultimo ?? this.dados.poseLivre;
    if (t < this.avisoDoGolpe) return id === 'explode' ? uma('explode_aviso', this.avisoDoGolpe) : ciclo(`${id}_aviso`, 9);
    const p = this.pose(id);
    const q = floor((t - this.avisoDoGolpe) * 13);
    return p[UMA_VEZ.has(id) ? min(q, p.length - 1) : q % p.length];
  }

  // --- O que se vê

  /** O peito aberto, marcado em azul: é ali e agora. O arco se gasta com o tempo que resta. */
  desenhar(tempo) {
    const { sinais: g, e, gole, dados: { bebe: n } } = this;
    g.clear();
    if (gole?.fase !== 'bebe') return;
    const { peito: [px, py] } = titaEm(e.quadro) ?? PEITO;
    const x = e.sprite.x + px * this.escala * (e.sprite.flipX ? -1 : 1);
    const y = e.sprite.y + py * this.escala;
    const r = 15 * this.escala + 1.5 * sin(tempo * 9);
    g.lineStyle(4, 0x12142a, 0.6).strokeCircle(x, y, r);
    g.lineStyle(2, COR.seguro, 1).beginPath().arc(x, y, r, -PI / 2, -PI / 2 + TAU * max(0.02, 1 - gole.t / n.tempo)).strokePath();
  }


  /** Cinco brasas mostram o tamanho. A Interface chama, com o canto direito da barra. */
  desenharMarca(g, direita, y) {
    const { maior } = this.dados.tamanhos;
    const { lado, entre: vao, acesa, miolo, apagada, fundo } = BRASAS;
    const cheio = this.tamanho === maior && floor(this.relogio * 6) % 2 === 0;
    for (let i = 0; i < maior; i++) {
      const x = direita - (maior - i) * vao;
      const viva = i < this.tamanho;
      const salta = this.pulso > 0 && i === this.tamanho - 1 ? 1 : 0;
      g.fillStyle(fundo, 1).fillRect(x - 1 - salta, y - 1 - salta, lado + 2 + salta * 2, lado + 2 + salta * 2);
      g.fillStyle(viva ? (cheio ? miolo : acesa) : apagada, 1).fillRect(x - salta, y - salta, lado + salta * 2, lado + salta * 2);
      if (viva) g.fillStyle(miolo, 1).fillRect(x + 1, y + 1, 2, 2);
    }
  }

  cair() {
    this.gole = this.passo = this.ilhas = null;
    this.encolhendo = 0;
    this.e.cabeca = null;
    this.sinais.destroy();
    super.cair();
    this.e.altura = 0;
    this.cena.efeitos.fagulhas('fogo', 40, this.e.x, this.e.y, 200);
  }
}
