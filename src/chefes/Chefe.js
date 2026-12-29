import { CHEFES, ATAQUES_DE_EVENTO, AVISO_MINIMO } from '../dados/chefes.js';
import { EVENTOS } from '../dados/eventos.js';
import { ataquesLiberados } from '../sistemas/calendario.js';
import { danoDaTorre } from '../sistemas/torre.js';
import { tocar } from '../sistemas/som.js';
import { nomesDaPose } from '../arte/chefes.js';

const CHEGADA = 1.2;
const LONGE = 430; // daqui para fora, ele vai buscar você
const LENTIDAO = 0.8;
const UMA_VEZ = new Set(['golpe', 'tremor', 'patada', 'muro', 'teto', 'travessia', 'cruz', 'aperto', 'mergulho', 'pisao', 'onda', 'varrida', 'pedra', 'caminhada', 'eco', 'sopro', 'rasante', 'vendaval']); // a pose termina e fica
const REPETE = { tremor: 1.2 }; // segundo golpe do mesmo ataque

/** Base dos chefes: chegada, perseguição, escolha de ataques e investidas. */
export class Chefe {
  constructor(cena, id, { ciclo = 0, multVida = 1, evento = null } = {}) {
    this.cena = cena;
    this.id = id;
    this.dados = CHEFES[id];
    this.poses = {};
    this.tempoDePose = 0;
    this.ciclo = ciclo;
    this.evento = evento; // na Convergência, o chefe absorve o evento
    this.dano = danoDaTorre(cena.estado);
    this.andamento = { aviso: 1, descanso: 1 };
    this.ocupado = 0;
    this.espera = 1;
    this.ultimo = null;
    this.arranque = null;
    this.relogio = 0;
    const { jogador } = cena;
    const lado = Math.random() < 0.5 ? -1 : 1;
    const lugar = this.ondeChega(jogador, lado);
    this.e = cena.horda.criar(id, lugar.x, lugar.y, multVida, this.dano);
    if (!this.e) return;
    this.e.intocavel = true;
    this.e.cor = this.corDoEvento;
    this.chegando = CHEGADA;
    this.perigo({ forma: 'circulo', x: this.e.x, y: this.e.y + 20, raio: 46, aviso: CHEGADA, dano: 14 });
  }

  /** O ponto do chão em que ele aparece. "lado" é 1 ou -1. */
  ondeChega({ x, y }, lado) { return { x: x + lado * 130, y: y - 60 }; }

  /** A cor que o evento absorvido dá ao corpo e aos perigos. O Reflexo mostra isso no vidro. */
  get corDoEvento() { return this.evento ? EVENTOS[this.evento].cor : null; }

  /** Texto da faixa quando o chefe absorve um evento. */
  convergencia(nome) { return `${this.dados.nome} absorve: ${nome}`; }

  get parteDaVida() { return this.e.vida / this.e.vidaMax; }

  /** De quanto é a barra cheia, para o número escrito nela. */
  get vidaDaBarra() { return this.e.vidaMax; }

  /** Cria um perigo deste chefe, com dano e aviso já ajustados. */
  perigo(p) {
    return this.cena.perigos.criar({
      ...p, dano: (p.dano ?? 0) * this.dano, causa: this.dados, dono: this,
      aviso: Math.max(AVISO_MINIMO, (p.aviso ?? 0.8) * this.andamento.aviso),
    });
  }

  /** Deixa o chefe parado na pose de ataque por este tempo. */
  parar(tempo) { this.ocupado = Math.max(this.ocupado, tempo); }

  anguloDaHeroina() { return Math.atan2(this.cena.jogador.y - this.e.y, this.cena.jogador.x - this.e.x); }

  avancar(dtReal) {
    const { e, cena } = this;
    const { jogador } = cena;
    this.relogio += dtReal;
    if (this.chegando > 0) {
      this.chegando -= dtReal;
      e.altura = this.alturaDaChegada(Math.max(0, this.chegando / CHEGADA));
      if (this.chegando <= 0) {
        e.altura = 0;
        e.intocavel = false;
        this.pousar();
      }
      return;
    }
    const dt = dtReal * (e.lento > 0 ? LENTIDAO : 1) * cena.especial.ritmoDe(e);
    const dx = jogador.x - e.x;
    const dy = jogador.y - e.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d > LONGE && !this.arranque && this.surgirPerto(dx / d, dy / d)) return;
    this.tempoDePose += dtReal;
    e.quadroFixo = this.ocupado > 0 ? this.quadroDoAtaque() : null;
    if (this.arranque) this.avancarArranque(dt);
    if (this.ocupado > 0) { this.ocupado -= dt; return; }
    e.fase += dt * this.dados.ritmo;
    this.pisar();
    const alvo = this.dados.distancia ?? 0;
    const sentido = d > alvo + 14 ? 1 : d < alvo - 20 ? -0.7 : 0;
    const anda = this.dados.velocidade * this.ritmoDoPasso;
    const v = anda * sentido * dt;
    // Quem mantém distância também circula em volta de Asahi.
    const giro = alvo && !sentido ? anda * 0.6 * dt : 0;
    e.x += (dx / d) * v - (dy / d) * giro;
    e.y += (dy / d) * v + (dx / d) * giro;
    e.sprite.flipX = dx < 0;
    this.espera -= dt;
    if (this.espera <= 0 && d < 260 && this.livre()) this.atacar();
  }

  /** O peso do corpo andando, para quem tem "passada" na ficha: { som, quadros } de uma pisada à outra. */
  pisar() {
    const { passada } = this.dados;
    if (!passada) return;
    const n = Math.floor(this.e.fase / passada.quadros);
    if (n !== this.pisadas) { this.pisadas = n; tocar(passada.som, this.e); }
  }

  /** Parte do passo comum que ele dá agora. Zero é ficar no lugar. */
  get ritmoDoPasso() { return 1; }

  /** Quanto ele ainda está acima do chão. "resta" vai de 1 a 0 durante a chegada. */
  alturaDaChegada(resta) { return resta ** 2 * 260; }

  /** O instante em que ele toca o chão. */
  pousar() {
    const { e, cena: { efeitos } } = this;
    efeitos.tremer(4, 260);
    efeitos.anim('anel_luz', 6, e.x, e.y + 20, { escala: 2, duracao: 0.4 });
    tocar(this.dados.pouso ?? 'chefe', e);
  }

  /** Fugir não resolve: ele volta a cair perto de Asahi. (dx, dy) aponta para ela. Devolve true se o quadro dele acabou aqui. */
  surgirPerto(dx, dy) {
    const { e, cena: { jogador } } = this;
    e.x = jogador.x - dx * 200;
    e.y = jogador.y - dy * 140;
    this.chegando = CHEGADA;
    e.intocavel = true;
    this.perigo({ forma: 'circulo', x: e.x, y: e.y + 20, raio: 46, aviso: CHEGADA, dano: 14 });
    return true;
  }

  /** Uma subclasse pode esperar os próprios perigos terminarem antes do próximo ataque. */
  livre() { return true; }

  /** Nada deste chefe ainda pode ferir: nem no chão, nem voando perto dele. */
  get limpo() {
    const { perigos, projeteis } = this.cena;
    return !perigos.lista.some((p) => p.dono === this) && !projeteis.ativos.some((p) => p.dono === this && Math.hypot(p.x - this.e.x, p.y - this.e.y) < 300);
  }

  /** Ids dos ataques possíveis agora. Cada id é um método da classe. */
  opcoes() { return ataquesLiberados(this.dados, this.ciclo, this.parteDaVida); }

  /** Números de um ataque; o quadro do aviso depende deles. */
  medidas(id) { return this.dados[id] ?? this.dados.golpe; }

  /** Imagens que acompanham o corpo. Chamado depois que a horda já foi posicionada. */
  desenhar(_tempo) {}

  atacar() {
    const opcoes = this.opcoes();
    if (this.evento) opcoes.push('absorvido');
    const livres = opcoes.filter((a) => a !== this.ultimo);
    this.fazer(livres[Math.floor(Math.random() * livres.length)]);
  }

  /** Começa este ataque. */
  fazer(id) {
    this.ultimo = id;
    this.tempoDePose = 0;
    this[id]();
    this.espera = this.dados.descanso * this.andamento.descanso;
    tocar(`chefe_${this.dados.vozes?.[id] ?? id}`, this.e); // vozes: o golpe que usa a voz de outro
  }

  /** Quadro do ataque em andamento: a pose de preparo durante o aviso e depois a do golpe. */
  quadroDoAtaque() {
    const id = this.ultimo ?? this.dados.poseLivre;
    const p = (this.poses[id] ??= {
      aviso: nomesDaPose(this.id, `${id}_aviso`) ?? nomesDaPose(this.id, id) ?? nomesDaPose(this.id, this.dados.poseLivre),
      golpe: nomesDaPose(this.id, id) ?? nomesDaPose(this.id, this.dados.poseLivre),
    });
    let t = this.tempoDePose;
    if (REPETE[id] && t >= REPETE[id]) t -= REPETE[id];
    const n = this.medidas(id);
    const aviso = Math.max(AVISO_MINIMO, (n?.aviso ?? 0.8) * this.andamento.aviso);
    if (t < aviso) return p.aviso[Math.floor(t * 9) % p.aviso.length];
    const q = Math.floor((t - aviso) * 13);
    return p.golpe[UMA_VEZ.has(id) ? Math.min(q, p.golpe.length - 1) : q % p.golpe.length];
  }

  /** Corrida em linha reta, marcada no chão antes. */
  correr({ aviso, largura, distancia, velocidade, dano }) {
    const { e } = this;
    const a = this.anguloDaHeroina();
    const x2 = e.x + Math.cos(a) * distancia;
    const y2 = e.y + Math.sin(a) * distancia;
    const tempo = distancia / velocidade;
    e.sprite.flipX = Math.cos(a) < 0;
    // A faixa só avisa. Quem fere é o corpo do chefe passando.
    this.perigo({ forma: 'faixa', x: e.x, y: e.y, x2, y2, largura, aviso, ativo: tempo, fraca: true, aoDisparar: () => {
      this.arranque = { vx: Math.cos(a) * velocidade, vy: Math.sin(a) * velocidade, t: tempo, raio: largura / 2, dano };
    } });
    this.parar(aviso * this.andamento.aviso + tempo + 0.35);
  }

  avancarArranque(dt) {
    const { e, arranque: r, cena } = this;
    e.x += r.vx * dt;
    e.y += r.vy * dt;
    r.t -= dt;
    cena.efeitos.pedacos.explode(1, e.x, e.y + 24);
    if (Math.hypot(cena.jogador.x - e.x, cena.jogador.y - e.y) < r.raio + 5) cena.jogador.ferir(r.dano * this.dano, this.dados);
    if (r.t <= 0) this.arranque = null;
  }

  /** Ataque roubado do evento absorvido na Convergência. */
  absorvido() {
    const n = ATAQUES_DE_EVENTO[this.evento];
    const { jogador, projeteis } = this.cena;
    const cor = this.corDoEvento ?? undefined; // sem cor, fica no rosa de sempre
    const { x, y } = jogador;
    if (this.evento === 'lua') {
      const base = Math.random() * Math.PI;
      for (const a of [base, base + Math.PI / 2]) {
        const cx = (Math.cos(a) * n.comprimento) / 2;
        const cy = (Math.sin(a) * n.comprimento) / 2;
        this.perigo({ forma: 'faixa', x: x - cx, y: y - cy, x2: x + cx, y2: y + cy, largura: n.largura, aviso: n.aviso, dano: n.dano, cor });
      }
    } else if (this.evento === 'nevasca') {
      const giro = Math.random() * Math.PI;
      this.perigo({ forma: 'circulo', x: this.e.x, y: this.e.y, raio: 40, aviso: n.aviso, dano: n.dano, cor, aoDisparar: () => {
        for (let i = 0; i < n.projeteis; i++) projeteis.disparar(this.e.x, this.e.y, giro + (i / n.projeteis) * Math.PI * 2, n.velocidade, n.dano * this.dano, this.dados, this);
      } });
    } else if (this.evento === 'tempestade') {
      for (let i = 0; i < n.quantidade; i++) {
        const a = (i / n.quantidade) * Math.PI * 2;
        const d = i ? n.espalha : 0;
        this.perigo({ forma: 'circulo', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, raio: n.raio, aviso: n.aviso, dano: n.dano, cor,
          aoDisparar: (p) => this.cena.efeitos.raio(p.x + 20, p.y - 230, p.x, p.y, EVENTOS.tempestade.cor, 0.2) });
      }
    } else if (this.evento === 'erupcao') {
      // Uma pedra em você e, logo depois, quatro em volta: onde a primeira caiu, já é seguro. Sempre em rosa: o laranja do evento sumiria sobre a lava.
      const giro = Math.random() * Math.PI * 2;
      for (let i = 0; i < n.quantidade; i++) {
        const a = giro + (i / (n.quantidade - 1)) * Math.PI * 2;
        const d = i ? n.espalha : 0;
        const p = this.perigo({ forma: 'circulo', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, raio: n.raio, aviso: n.aviso, atraso: i ? n.intervalo : 0, dano: n.dano });
        this.cena.pedras?.prender(p, n);
      }
    } else if (this.evento === 'degelo') {
      // Três correntes lado a lado, um pouco tortas. A do meio passa por você.
      const a = (Math.random() * 2 - 1) * n.inclina;
      const cx = (Math.cos(a) * n.comprimento) / 2;
      const cy = (Math.sin(a) * n.comprimento) / 2;
      for (let i = 0; i < n.faixas; i++) {
        const l = (i - (n.faixas - 1) / 2) * n.espaco;
        const mx = x - Math.sin(a) * l;
        const my = y + Math.cos(a) * l;
        this.perigo({ forma: 'faixa', x: mx - cx, y: my - cy, x2: mx + cx, y2: my + cy, largura: n.largura, aviso: n.aviso, dano: n.dano, cor });
      }
    } else {
      // Fendas em sequência, na direção em que Asahi corre.
      for (let i = 0; i < n.quantidade; i++) {
        this.perigo({ forma: 'circulo', x: x + jogador.dir.x * i * 38, y: y + jogador.dir.y * i * 38, raio: n.raio, aviso: n.aviso, atraso: i * n.intervalo, dano: n.dano, cor });
      }
    }
    this.parar(n.aviso);
  }

  /** Limpa tudo o que ainda poderia ferir Asahi. */
  cair() {
    const { cena, e } = this;
    cena.perigos.apagarDe(this);
    cena.projeteis.apagarDe(this);
    e.quadroFixo = null;
    e.cor = null;
    if (!cena.desfecho?.comecar(this)) this.desabar(); // com a cena da queda, ele desaba quando estoura
  }

  /** O que se vê onde ele cai. */
  desabar() {
    const { cena, e } = this;
    for (let i = 0; i < 7; i++) cena.efeitos.explosao(e.x + (Math.random() - 0.5) * 70, e.y + (Math.random() - 0.5) * 60, 22 + Math.random() * 18);
    cena.efeitos.anim('anel_luz', 6, e.x, e.y, { escala: 3, duracao: 0.6 });
    cena.efeitos.luz.explode(40, e.x, e.y);
    cena.efeitos.tremer(4, 420);
    cena.efeitos.congelar(120);
  }
}
