import { NINHADA, RITUAL, VOO } from '../dados/inimigosDoNinho.js';
import { tocar } from '../sistemas/som.js';
import { TELA } from '../sistemas/tela.js';

/** O que faz parte só do Ninho do Dragão: os ovos com o bloco no meio, a sombra no alto e o Ritual. */
export const FAIXAS_DO_NINHO = {
  voo: ['Uma sombra no alto', 'Atraia a horda para baixo dela', 0xbfe6ff],
  ritual: ['O Ritual', 'Derrube os três antes de o Filhote despertar', 0x7fe0c8],
};
const LEITURA = 1.6; // o que resta da faixa da vitória quando o bloco se abre: a dele vem logo, antes de alguém subir
const ABERTO = { titulo: 'A torre está quieta', texto: 'O bloco se abriu', cor: 0xbfe6ff, falta: 4 };
const CHAO = -3; // camada do ninho: acima dos enfeites, abaixo de todos os corpos
const FRENTE = 12; // quando alguém passa por trás, ele cobre a pessoa e fica translúcido
const [LARGO, ALTO] = [75, 62]; // meia largura dos ovos, e do chão até o topo do bloco
const PE_DO_BLOCO = 22; // do meio do ninho até o meio do bloco
const QUASE = 0.001; // o passo de quem parou de medo: dividir depois devolve o de antes
const NEVE = 0xf2fbff;
const LUZ = 0x9ff4ff;
const AROS = 9; // da luz do bloco
const NUVEM = 0.9; // segundos da nuvem que descobre o ninho
const CACOS = 0.42; // e dos pedaços do bloco no ar
const ENTRE_MUDANCAS = 1.5;

export class Ninho {
  constructor(momentos) {
    this.momentos = momentos;
    this.cena = momentos.cena;
    this.lugar = null; // { x, y } do ninho no mundo; null onde não há ninho
    this.trincas = 0; // 0 inteiro, 1 e 2 trincado, 3 aberto e vazio
    this.falta = 0; // segundos até o bloco se partir, depois da queda do Dragão
    this.semMudar = 0;
    this.nuvem = -1; // relógio da neve que o descobre
    this.cacos = -1;
    this.atras = 0; // 0 a 1: você está atrás dele
    this.clarao = 0; // a trinca nova brilha mais
    this.passagens = 0;
    this.semSombra = 0;
    this.intervalo = 0;
    this.asas = { x: 0, y: 0, angulo: 0, t: -1, dura: 1, corre: 0, tamanho: 1 };
    this.parados = 0; // até que número de série a horda parou de medo; 0 se ninguém parou
    this.rito = { t: 0, filhote: null, serie: 0, cultistas: Array.from({ length: RITUAL.quantos }, () => ({ e: null, serie: 0 })) };
    this.alvos = [];
    this.guardarAlvo = (e) => { if (!e.tipo.chefe && !e.dorme) this.alvos.push(e); };
    this.passar = this.passar.bind(this);
    this.imagens = null;
  }

  /** O Mundo chama isto enquanto nasce: não leia cena.mundo aqui. O ninho fica até a próxima troca de andar, mesmo com o guardião caído. */
  entrarNoAndar(andar) {
    this.limpar();
    const { x, y } = this.cena.jogador;
    this.trincas = this.cena.setsuLivre || this.cena.estado?.heroi === 'setsu' ? 3 : 0; // quem dormia aqui já saiu
    this.falta = 0;
    this.clarao = 0;
    this.nuvem = -1;
    this.cacos = -1;
    this.por(andar.momentos?.some((m) => m.tipo === 'ninho') ? { x: Math.round(x), y: Math.round(y - NINHADA.acima) } : null);
  }

  /** Põe o ninho num lugar, e tira pedras e ossos de baixo dele. */
  por(lugar) {
    this.lugar = lugar;
    this.semMudar = ENTRE_MUDANCAS;
    const { chao } = this.cena;
    if (!chao || (!lugar && !chao.clareira)) return;
    chao.clareira = lugar ? { x: lugar.x, y: lugar.y + 12, a: LARGO + 26, b: 62 } : null;
    chao.versao++;
  }

  // --- A sombra no alto

  voo({ fere = true, vezes = 1, intervalo = 0 }) {
    if (!fere) { this.assustar(); return; }
    this.passagens = vezes;
    this.intervalo = intervalo;
    this.semSombra = VOO.folga; // a faixa aparece antes da primeira
    this.momentos.avisar(FAIXAS_DO_NINHO.voo);
  }

  /** A primeira vez: ela cobre a tela, os comuns param, a música baixa. Ninguém se fere. */
  assustar() {
    this.acalmar(); // na sala de testes ela pode vir duas vezes seguidas: quem já parou volta a andar antes de parar de novo
    const { cena, asas } = this;
    const { dura, tamanho } = VOO.susto;
    Object.assign(asas, { x: cena.jogador.x, y: cena.jogador.y, angulo: Math.random() < 0.5 ? 0.12 : Math.PI - 0.12, t: 0, dura: dura + 0.8, corre: 1250, tamanho });
    this.momentos.quieto = true;
    this.parados = cena.horda.nascidos;
    for (const e of cena.horda.vivos) {
      if (!this.temMedo(e)) continue;
      e.velocidade *= QUASE;
      e.manso = Math.max(e.manso, asas.dura);
      e.quadroFixo ??= e.visual.quadros[0];
    }
    tocar('asasNoAlto', asas);
    cena.efeitos.tremer(1.5, 900);
  }

  temMedo(e) { return e.vivo && !e.elite && !e.tipo.chefe && e.serie <= this.parados; }

  /** Ela passou: todos voltam a andar. */
  acalmar() {
    if (!this.parados) return;
    for (const e of this.cena.horda.vivos) {
      if (!this.temMedo(e)) continue;
      e.velocidade /= QUASE;
      e.quadroFixo = null;
    }
    this.parados = 0;
    this.momentos.quieto = Boolean(this.momentos.calma);
  }

  /** A sombra passa por cima de onde você está, soprando. */
  assombrar() {
    const { cena, asas } = this;
    this.passagens--;
    this.semSombra = this.intervalo;
    const { x, y } = cena.jogador;
    const a = (Math.random() * 2 - 1) * VOO.inclina + (Math.random() < 0.5 ? Math.PI : 0);
    const cx = (Math.cos(a) * VOO.comprimento) / 2;
    const cy = (Math.sin(a) * VOO.comprimento) / 2;
    Object.assign(asas, { x, y, angulo: a, t: 0, dura: VOO.aviso + VOO.ativo, corre: VOO.comprimento + 200, tamanho: 1 });
    cena.perigos.criar({ forma: 'faixa', x: x - cx, y: y - cy, x2: x + cx, y2: y + cy, largura: VOO.largura, aviso: VOO.aviso, ativo: VOO.ativo, dano: VOO.dano * this.momentos.dano, causa: VOO.causa, aoDisparar: this.passar });
    tocar('asasNoAlto', asas);
  }

  /** A faixa inteira congela os comuns e vira estrada. */
  passar(p) {
    const { cena, alvos } = this;
    alvos.length = 0;
    cena.horda.naFaixa(p.x, p.y, p.x2, p.y2, p.largura, this.guardarAlvo);
    for (const e of alvos) cena.horda.soprar(e);
    cena.chao?.porEstrada(p.x, p.y, p.x2, p.y2, p.largura, VOO.estrada);
    for (let i = 0; i < 14; i++) cena.efeitos.fagulhas?.('gelo', 2, p.x + ((p.x2 - p.x) * (i + 0.5)) / 14, p.y + ((p.y2 - p.y) * (i + 0.5)) / 14, 80);
    cena.efeitos.tremer(2.5, 200);
    tocar('sombraSopra', this.asas);
  }

  // --- O Ritual

  /** Três Cultistas em roda e um Filhote Crescido que dorme no meio, do lado para onde você olha. */
  ritual({ dura = RITUAL.dura } = {}) {
    const { cena, rito } = this;
    const { horda, jogador } = cena;
    if (rito.filhote || horda.livres.length <= RITUAL.quantos) return false;
    const lado = jogador.olhar < 0 ? -1 : 1;
    const x = jogador.x + lado * RITUAL.longe;
    const { y } = jogador;
    const filhote = cena.surgir('filhote', 1, { x, y }, { elite: true, reserva: true });
    filhote.daCena = true; // longe de você, ninguém da roda é trazido de volta
    horda.sopros.adormecer(filhote, dura + 5);
    rito.t = dura;
    rito.filhote = filhote;
    rito.serie = filhote.serie;
    for (let i = 0; i < RITUAL.quantos; i++) {
      const a = (i / RITUAL.quantos) * Math.PI * 2; // o primeiro fica do outro lado: ninguém nasce em cima de você
      const c = cena.surgir('cultista', 1, { x: x + Math.cos(a) * RITUAL.roda * lado, y: y + Math.sin(a) * RITUAL.roda }, { reserva: true });
      rito.cultistas[i].e = c;
      rito.cultistas[i].serie = c.serie;
      horda.ritos.prenderNoRitual(c, filhote);
      c.daCena = true;
      c.manso = 1;
      c.sprite.flipX = c.x > x;
      cena.efeitos.fagulhas?.('gelo', 8, c.x, c.y, 60);
    }
    this.momentos.avisar(FAIXAS_DO_NINHO.ritual);
    tocar('ritoLiga', filhote);
  }

  /** Quantos Cultistas do Ritual ainda estão de joelhos. */
  get rezando() {
    let n = 0;
    for (const { e, serie } of this.rito.cultistas) if (e?.vivo && e.serie === serie) n++;
    return n;
  }

  avancarRitual(dt) {
    const { rito } = this;
    const { jogador } = this.cena;
    const { filhote: f } = rito;
    if (!f.vivo || f.serie !== rito.serie) { this.encerrarRitual(); return; }
    if (!this.rezando) { this.encerrarRitual(RITUAL.caido); return; } // caíram os três: ele acorda no chão
    if (f.preso <= 0) rito.t -= dt;
    // Longe demais, a Horda os traria de volta um a um, e a roda se desmancharia.
    if (rito.t <= 0 || Math.hypot(f.x - jogador.x, f.y - jogador.y) > RITUAL.desiste) this.encerrarRitual();
  }

  /** O Filhote acorda, caído ou inteiro, e quem sobrou segue na luta. */
  encerrarRitual(sentado = 0) {
    const { rito } = this;
    if (!rito.filhote) return;
    const { horda } = this.cena;
    const { filhote: f } = rito;
    for (const c of rito.cultistas) {
      if (c.e?.vivo && c.e.serie === c.serie) {
        c.e.daCena = false;
        horda.ritos.soltarDoRitual(c.e);
      }
      c.e = null;
    }
    if (f?.vivo && f.serie === rito.serie) {
      f.daCena = false;
      horda.sopros.despertar(f, sentado, RITUAL.fragil);
    }
    rito.filhote = null;
  }

  // --- O bloco de gelo

  /** O Dragão mudou de fase: o bloco racha mais um pouco e solta mais luz. */
  trincar(fase) {
    if (!this.lugar || fase <= this.trincas || this.trincas > 2) return;
    this.trincas = Math.min(2, fase);
    this.clarao = 1;
    const { x, y } = this.lugar;
    this.cena.efeitos.fagulhas?.('gelo', 16, x, y - PE_DO_BLOCO, 80);
    tocar('ninhoTrinca', this.lugar);
  }

  /** O Dragão caiu em (x, y): se o ninho está fora da tela, a nuvem de neve o descobre ali perto. */
  descobrir(x, y) {
    if (!this.lugar || this.naTela(this.lugar, -20)) return;
    this.por(this.lugarDaQueda(x, y));
    this.nuvem = 0;
    this.cena.efeitos.fagulhas?.('gelo', 24, this.lugar.x, this.lugar.y, 120);
  }

  /** Em volta da queda, o lugar mais perto do seu lado que caiba na tela e deixe a escadaria e os prêmios livres. */
  lugarDaQueda(x, y) {
    const { jogador } = this.cena;
    const base = Math.atan2(jogador.y - y, jogador.x - x);
    // A escadaria se abre entre você e a queda. É a mesma conta de Escadaria.abrir.
    const reta = Math.hypot(x - jogador.x, y - jogador.y) || 1;
    const longe = Math.max(80, Math.min(130, reta));
    const ex = jogador.x + ((x - jogador.x) / reta) * longe;
    const ey = jogador.y + ((y - jogador.y) / reta) * longe * 0.8;
    let melhor = null;
    let nota = -Infinity;
    for (let i = 0; i < 48; i++) {
      const a = base + (i % 2 ? 1 : -1) * Math.ceil((i & 15) / 2) * (Math.PI / 8);
      const d = NINHADA.daQueda + (i >> 4) * 25;
      const p = { x: Math.round(x + Math.cos(a) * d), y: Math.round(y + Math.sin(a) * d) };
      const folga = Math.max(Math.abs(p.x - ex) - 165, Math.abs(p.y - ey) - NINHADA.daEscadaria);
      const fora = Math.max(0, Math.abs(p.x - jogador.x) - 230) + Math.max(0, jogador.y - NINHADA.acima - p.y) + Math.max(0, p.y - jogador.y - 25); // mais abaixo, as faixas de texto o cobririam
      const n = Math.min(0, folga) * 8 - fora * 3 - (i & 15) - (i >> 4) * 4;
      if (n > nota) { nota = n; melhor = p; }
    }
    return melhor;
  }

  /** O bloco se parte 1,2 s depois da queda, e a faixa sai na fila. */
  abrir() { if (this.lugar && this.trincas < 3 && !(this.falta > 0)) this.falta = NINHADA.abre; }

  partir() {
    const { cena, lugar: { x, y } } = this;
    this.falta = 0;
    this.trincas = 3;
    this.cacos = 0;
    this.clarao = 1;
    cena.efeitos.fagulhas?.('gelo', 30, x, y - PE_DO_BLOCO, 130);
    cena.efeitos.luz?.explode(18, x, y - PE_DO_BLOCO);
    cena.efeitos.tremer(2, 260);
    tocar('ninhoAbre', this.lugar);
    cena.mundo?.esperar(ABERTO, LEITURA);
  }

  /** Subida retomada na escadaria: o Dragão já caiu, e o bloco está como ficou. */
  jaAberto() { if (this.lugar) this.trincas = 3; }

  // --- Onde ele está

  naTela({ x, y }, folga = 0) {
    const { jogador } = this.cena;
    return Math.abs(x - jogador.x) < TELA.width / 2 + LARGO + folga && y - ALTO - folga < jogador.y + TELA.height / 2 && y + 40 + folga > jogador.y - TELA.height / 2;
  }

  /** Na quietude e na luta ele não fica para trás: fora da tela, passa para a frente de quem anda. */
  acompanhar(dt) {
    if ((this.semMudar -= dt) > 0 || !(this.momentos.calma?.ninho || this.cena.mundo.chefes.length)) return;
    const { jogador } = this.cena;
    const dx = this.lugar.x - jogador.x;
    const dy = this.lugar.y - jogador.y;
    const d = Math.hypot(dx, dy);
    if (d <= NINHADA.longe || this.naTela(this.lugar, 12)) return;
    const { x, y } = jogador.dir;
    const parada = !x && !y;
    if (!parada && d < 560 && (dx * x + dy * y) / d > 0.6) return; // já está à frente: é só chegar
    this.por(this.aFrente(parada ? 0 : x, parada ? -1 : y));
  }

  /** Logo depois da borda da tela, neste rumo. */
  aFrente(ux, uy) {
    const { jogador } = this.cena;
    const mx = TELA.width / 2 + LARGO + 14;
    const my = TELA.height / 2 + (uy > 0 ? ALTO + 14 : 54);
    const k = Math.min(mx / Math.max(1e-6, Math.abs(ux)), my / Math.max(1e-6, Math.abs(uy)));
    return { x: Math.round(jogador.x + ux * k), y: Math.round(jogador.y + uy * k) };
  }

  // --- Tempo

  /** Roda em todo quadro, também com o guardião em cena e depois da queda dele. */
  avancar(dt) {
    const { asas } = this;
    if (asas.t >= 0 && (asas.t += dt) >= asas.dura) this.sumir();
    if (this.rito.filhote) this.avancarRitual(dt);
    if (this.passagens > 0 && (this.semSombra -= dt) <= 0) this.assombrar();
    if (!this.lugar) return;
    if (this.falta > 0 && (this.falta -= dt) <= 0) this.partir();
    if (this.clarao > 0) this.clarao = Math.max(0, this.clarao - dt * 1.4);
    if (this.nuvem >= 0 && (this.nuvem += dt) > NUVEM) this.nuvem = -1;
    if (this.cacos >= 0 && (this.cacos += dt) > CACOS) this.cacos = -1;
    const alguem = this.naTela(this.lugar) && this.alguemAtras();
    this.atras = Math.max(0, Math.min(1, this.atras + (alguem ? dt : -dt) * 5));
    this.acompanhar(dt);
  }

  /** Você está entre o topo do bloco e o pé do ninho? A horda não conta: com ela, o bloco viveria apagado. */
  alguemAtras() {
    const { x, y } = this.lugar;
    const { jogador } = this.cena;
    return Math.abs(jogador.x - x) < 40 && jogador.y < y && jogador.y > y - ALTO;
  }

  /** O guardião chegou, ou a torre parou: nada novo começa. O que tem aviso no chão termina, e o Ritual acaba. */
  parar() {
    this.passagens = 0;
    this.encerrarRitual();
  }

  sumir() {
    this.asas.t = -1;
    this.imagens?.asas.setVisible(false);
    this.acalmar();
  }

  /** Some com a sombra e com o Ritual. O ninho não sai daqui: quem o tira é entrarNoAndar. */
  limpar() {
    this.parar();
    this.sumir();
  }

  // --- Desenho

  criarImagens() {
    const { add } = this.cena;
    return {
      brilho: add.graphics().setDepth(CHAO - 0.1),
      ovos: add.image(0, 0, 'arte', 'ninho_ovos').setVisible(false),
      bloco: add.image(0, 0, 'arte', 'ninho_bloco_0').setVisible(false),
      cacos: add.image(0, 0, 'arte', 'ninho_bloco_m0').setDepth(FRENTE + 0.5).setVisible(false),
      neve: add.graphics().setDepth(FRENTE + 1),
      asas: add.image(0, 0, 'sombra_dragao').setDepth(17).setVisible(false),
    };
  }

  desenhar(tempo) {
    if (!this.lugar && this.asas.t < 0) { if (this.imagens?.ovos.visible) this.esconderNinho(); return; }
    this.imagens ??= this.criarImagens();
    if (this.asas.t >= 0) this.desenharAsas(tempo);
    if (this.lugar && this.naTela(this.lugar, 30)) this.desenharNinho(tempo); else if (this.imagens.ovos.visible) this.esconderNinho();
  }

  esconderNinho() {
    const { brilho, ovos, bloco, cacos, neve } = this.imagens;
    brilho.clear();
    neve.clear();
    for (const s of [ovos, bloco, cacos]) s.setVisible(false);
  }

  /** Ela entra por um lado e sai pelo outro. As asas batem devagar. */
  desenharAsas(tempo) {
    const { x, y, angulo, t, dura, corre, tamanho } = this.asas;
    const p = t / dura;
    const d = (p - 0.5) * corre;
    const bate = 1 + Math.sin(tempo * 7) * 0.09;
    this.imagens.asas.setVisible(true).setPosition(Math.round(x + Math.cos(angulo) * d), Math.round(y + Math.sin(angulo) * d)).setRotation(angulo)
      .setScale(tamanho, tamanho * bate).setAlpha(Math.min(1, p * 7, (1 - p) * 7) * (tamanho > 1 ? 0.62 : 0.5));
  }

  desenharNinho(tempo) {
    const { ovos, bloco, cacos, brilho } = this.imagens;
    const { x, y } = this.lugar;
    const camada = this.atras > 0 ? FRENTE : CHAO;
    const alfa = (1 - this.atras * 0.4) * (this.nuvem >= 0 ? Math.min(1, this.nuvem * 2.4) : 1);
    ovos.setVisible(true).setPosition(x, y).setDepth(camada).setAlpha(alfa);
    bloco.setVisible(true).setFrame(`ninho_bloco_${this.trincas}`).setPosition(x, y - PE_DO_BLOCO).setDepth(camada + 0.001).setAlpha(alfa);
    this.desenharLuz(brilho.clear(), x, y - PE_DO_BLOCO, tempo);
    if (this.cacos >= 0) cacos.setVisible(true).setFrame(`ninho_bloco_m${Math.min(2, Math.floor((this.cacos / CACOS) * 3))}`).setPosition(x, y - PE_DO_BLOCO - Math.round(this.cacos * 12));
    else if (cacos.visible) cacos.setVisible(false);
    const neve = this.imagens.neve.clear();
    this.desenharPontos(neve, x, y - PE_DO_BLOCO, tempo);
    this.desenharNeve(neve, x, y);
  }

  /** O bloco clareia a neve em volta: pouco no começo, mais a cada trinca. */
  desenharLuz(g, x, y, tempo) {
    const forca = [0.07, 0.13, 0.2, 0.1][this.trincas] * (0.85 + 0.15 * Math.sin(tempo * 2)) + this.clarao * 0.25;
    // Muitas voltas fracas em vez de poucas fortes: a luz morre sem degrau.
    for (let i = 1; i <= AROS; i++) g.fillStyle(LUZ, (forca * 2) / AROS).fillEllipse(x, y + 14, (104 + this.trincas * 30) * (i / AROS), (62 + this.trincas * 17) * (i / AROS));
  }

  /** Trincado, ele solta pontos de luz que sobem devagar: mais a cada fase da luta. */
  desenharPontos(g, x, y, tempo) {
    if (!this.trincas || this.trincas > 2) return;
    for (let i = 0; i < this.trincas * 6; i++) {
      const volta = tempo * (0.35 + (i % 3) * 0.08) + i * 0.37;
      const p = volta % 1;
      const de = ((i * 37 + Math.floor(volta) * 23) % 36) - 18;
      g.fillStyle(i % 3 ? LUZ : NEVE, Math.min(1, p * 5, (1 - p) * 2.2) * 0.95).fillRect(Math.round(x + de + Math.sin(p * 6 + i) * 3), Math.round(y + 16 - p * 62), i % 4 ? 1 : 2, i % 4 ? 2 : 3);
    }
  }

  /** A nuvem de neve que se abre e mostra o ninho. */
  desenharNeve(g, x, y) {
    if (this.nuvem < 0) return;
    const p = this.nuvem / NUVEM;
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4;
      const d = (0.25 + p * 0.9) * (30 + (i % 4) * 16);
      g.fillStyle(NEVE, (1 - p) * 0.75).fillCircle(Math.round(x + Math.cos(a) * d * 1.7), Math.round(y - 14 + Math.sin(a) * d * 0.7), 20 - (i % 3) * 4 - p * 8);
    }
  }
}
