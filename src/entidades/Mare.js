import { BURACO, CAUSA_DA_LAVA, COR_DA_LAVA, LAJE, LAVA, MARE, PASSOS, REVEZA } from '../dados/lava.js';
import { CELULA, COLUNAS, DESVIO, LADO, LONGE, MEIOS_DO_VULCAO, RELEVOS, TRILHO, mapaDaLava } from '../sistemas/lava.js';
import { tocar } from '../sistemas/som.js';
import { CONTRASTE } from '../dados/contraste.js';
import { BEIRA, TELA } from '../sistemas/tela.js';
import { folhaDaLaje, pintarBuraco, prepararLava } from '../arte/lava.js';

const PES = 6; // é com os pés que se pisa na lava
const TURNOS = 4; // a horda é olhada um quarto por quadro
const AVISO_MINIMO = 1.5; // nem um golpe de chefe enche o andar com menos aviso que isto
const AVISO_DA_MAIOR = 3; // a que passa da marca comum pede mais caminho, e nenhum golpe a apressa
const ARDE = 0.2; // segundos de proteção depois de cada queimadura: ninguém usa a lava como escudo
const RESTO = COLUNAS - 1;
const LADO_DO_BURACO = BURACO.maximo * 2 + 16;
const CONTORNO = 17.5; // por cima da horda e das magias, como os outros avisos: com a tela cheia é que ele mais importa
const CHAO = CONTRASTE.veu.camada + 0.01; // por cima do véu do contraste: o que fere não escurece com o chão
const APAGA = 0.3; // quanto a lava escurece no contraste cheio, para a horda não se misturar com ela
const BOLHAS = 9;
const FAGULHAS = 16;
const DEPOIS = { baixa: 'aviso', aviso: 'sobe', sobe: 'cheia', cheia: 'desce', desce: 'baixa' };
const ESFRIA = 1.6; // segundos que a grade ainda brilha depois que o canal esvazia
const CHAPA = 64; // o chão da Oficina é de chapas deste lado: os canais e as esteiras se alinham com elas

/**
 * A maré da Forja: a lava que sobe e desce. Existe sempre; no andar sem lava, não faz nada.
 * Na Oficina ela não sobe nem desce ("reveza"): um jogo de canais está sempre cheio. As fases são baixa, aviso e sobe, e no fim de "sobe" os dois trocam de lugar.
 */
export class Mare {
  constructor(cena) {
    this.cena = cena;
    this.tipo = null;
    this.mapa = null;
    this.ox = 0; // onde o mapa da lava começa no mundo
    this.oy = 0;
    this.fase = 'baixa';
    this.resta = 0;
    this.nivel = 0;
    this.passo = 0; // o desenho que já está inteiro no chão: só ele queima
    this.segura = 0; // segundos em que o relógio dela não anda
    this.pedido = { fase: null, tempo: 0 }; // quanto vai durar uma fase que alguém pediu
    this.descida = MARE.desce;
    this.queima = 0;
    this.avisadoEm = 0;
    this.vez = 1; // cada maré fere cada inimigo uma vez só
    this.turno = 0;
    this.relogio = 0;
    this.avisou = false; // a faixa do primeiro aviso é uma só por subida
    this.buraco = { x: 0, y: 0, raio: 0, r: 0, nasceu: 0, ate: -1 };
    this.lajes = Array.from({ length: LAJE.quantos }, () => ({ x: 0, y: 0, raio: 0, r: 0, nasceu: 0, ate: -9, sprite: null })); // o chão seguro de "secar"
    this.temLaje = false;
    this.teto = PASSOS; // o degrau mais alto que ela pode alcançar neste andar
    this.topo = PASSOS; // e o que vai alcançar na próxima cheia
    this.quer = false; // alguém pediu a maré maior
    this.reveza = false; // canais, em vez de maré
    this.jogo = 0; // qual dos dois jogos de canais está cheio
    this.trocou = -9; // quando foi a última troca
    this.avisouCanais = false;
    this.folhas = null; // os nomes das texturas do andar
    this.camadas = null; // os desenhos do chão, de baixo para cima
    this.miudos = null; // bolhas e fagulhas
    this.cor = 0xffffff;
    this.pintado = -1; // que buraco está na textura
  }

  get ativa() { return this.mapa !== null; }

  // --- O andar

  entrarNoAndar(andar) {
    this.tipo = RELEVOS[andar.lava] ? andar.lava : null;
    this.mapa = mapaDaLava(this.tipo);
    this.reveza = Boolean(RELEVOS[this.tipo]?.reveza);
    this.jogo = 0;
    this.trocou = -9;
    this.fase = 'baixa';
    this.resta = this.tempos.baixa;
    this.nivel = 0;
    this.passo = 0;
    this.segura = 0;
    this.pedido.fase = null;
    this.queima = 0;
    this.vez++;
    this.buraco.ate = -1;
    this.buraco.r = 0;
    this.teto = RELEVOS[this.tipo]?.maior ? PASSOS + 1 : PASSOS;
    this.topo = PASSOS;
    this.quer = false;
    this.tirarLajes();
    this.vestirAndar();
    if (!this.mapa) return;
    // Você começa em chão seco, com a lava à vista.
    const { x, y } = this.cena.jogador;
    const { comeco } = RELEVOS[this.tipo];
    this.ox = Math.round(x) - comeco.x;
    this.oy = Math.round(y) - comeco.y;
    if (this.reveza) { this.ox = this.alinhar(x); this.oy = this.alinhar(y); }
  }

  /** Na Oficina, o mapa começa onde as chapas do piso começam, e você, no meio de uma delas: longe dos canais e fora das esteiras. */
  alinhar(n) {
    const r = ((Math.round(n) % CHAPA) + CHAPA) % CHAPA;
    return Math.round(n) - (r <= 36 ? CHAPA * 2 : CHAPA * 3) - r;
  }

  get tempos() { return this.reveza ? REVEZA : MARE; }

  // --- Perguntas

  celula(x, y) { return (Math.floor((y - this.oy) / CELULA) & RESTO) * COLUNAS + (Math.floor((x - this.ox) / CELULA) & RESTO); }

  /** Há lava aqui agora? */
  emLava(x, y) { return this.mapa !== null && this.coberto(x, y) && !this.noBuraco(x, y) && !(this.temLaje && this.naLaje(x, y)); }

  /** A lava chegou até aqui, sem contar o buraco e as lajes. */
  coberto(x, y) {
    const { degrau } = this.mapa;
    if (!this.reveza) return degrau[this.celula(x, y)] <= this.passo;
    const a = this.jogo * DESVIO; // o cheio, que só perde lava enquanto o outro enche
    const b = DESVIO - a;
    return degrau[this.celula(x + a, y + a)] <= PASSOS - this.passo || degrau[this.celula(x + b, y + b)] <= this.passo;
  }

  /** Este ponto fica coberto na cheia. Uma laje não muda a resposta: ela acaba. Nos canais, vale para o que já está cheio e para o que vai encher. */
  vaiAlagar(x, y) { return this.mapa !== null && (this.reveza ? this.mapa.canal[this.celula(x, y)] === 1 : this.mapa.degrau[this.celula(x, y)] <= this.topo); }

  /** Este ponto nunca alaga, nem na maré maior. */
  seco(x, y) { return this.mapa === null || (this.reveza ? this.mapa.canal[this.celula(x, y)] === 0 : this.mapa.degrau[this.celula(x, y)] > this.teto); }

  /** O ponto seco mais perto, ou null. "folga": a quantos px da marca da cheia ele precisa ficar, no máximo 60. "sempre": as lajes não servem, porque o que nasce ali vai ficar. */
  secoPerto(x, y, alcance, folga = 0, sempre = false) {
    if (!this.mapa) return { x, y };
    const { degrau, beiras, canal, ateCanal, esteira } = this.mapa;
    const alto = sempre ? this.teto : this.topo;
    const cheia = beiras[alto];
    // Com folga, é para pôr algo ali: nada fica parado em cima de uma esteira.
    const serve = this.reveza ? (i) => !canal[i] && ateCanal[i] >= folga && !(folga > 0 && esteira[i]) : (i) => degrau[i] > alto && cheia[i] >= folga;
    if (serve(this.celula(x, y))) return { x, y };
    const cx = Math.floor((x - this.ox) / CELULA);
    const cy = Math.floor((y - this.oy) / CELULA);
    const n = Math.ceil(alcance / CELULA);
    let melhor = null;
    let menor = alcance * alcance;
    if (this.temLaje && !sempre) {
      for (const l of this.lajes) {
        if (!(l.r > folga) || l.ate - this.relogio < LAJE.avisa) continue;
        const d = Math.hypot(x - l.x, y - l.y);
        const falta = Math.max(0, d - Math.max(0, l.r - folga - 1));
        if (falta === 0) return { x, y };
        if (falta * falta > menor) continue;
        menor = falta * falta;
        melhor ??= { x: 0, y: 0 };
        melhor.x = x + ((l.x - x) / d) * falta;
        melhor.y = y + ((l.y - y) / d) * falta;
      }
    }
    for (let j = -n; j <= n; j++) {
      const py = this.oy + (cy + j + 0.5) * CELULA;
      for (let i = -n; i <= n; i++) {
        const px = this.ox + (cx + i + 0.5) * CELULA;
        const d = (px - x) ** 2 + (py - y) ** 2;
        if (d > menor || !serve(((cy + j) & RESTO) * COLUNAS + ((cx + i) & RESTO))) continue;
        menor = d;
        melhor ??= { x: 0, y: 0 };
        melhor.x = px;
        melhor.y = py;
      }
    }
    return melhor;
  }

  /** Quantos px até a beira da lava de agora, de um lado ou do outro dela. No máximo 60. */
  beira(x, y) {
    if (!this.mapa) return LONGE;
    const d = this.reveza ? this.beiraDoCanal(x, y) : this.mapa.beiras[this.passo][this.celula(x, y)];
    if (this.temLaje && this.coberto(x, y) && !this.noBuraco(x, y)) {
      const laje = this.foraDaLaje(x, y);
      if (laje < 0) return Math.min(LONGE, -laje);
      if (laje < d) return laje;
    }
    if (!(this.buraco.r > 0)) return d;
    const { x: bx, y: by, r } = this.buraco;
    const longe = r - Math.hypot(x - bx, y - by);
    if (!this.coberto(x, y)) return d;
    return Math.min(LONGE, longe >= 0 ? longe : Math.min(d, -longe));
  }

  beiraDoCanal(x, y) {
    const { degrau, beiras } = this.mapa;
    const a = this.jogo * DESVIO;
    const b = DESVIO - a;
    const i = this.celula(x + a, y + a);
    const j = this.celula(x + b, y + b);
    const k = PASSOS - this.passo;
    const q = this.passo;
    const dentro = degrau[i] <= k;
    const noOutro = degrau[j] <= q;
    return dentro === noOutro ? (dentro ? Math.max(beiras[k][i], beiras[q][j]) : Math.min(beiras[k][i], beiras[q][j])) : dentro ? beiras[k][i] : beiras[q][j];
  }

  /** Quantos px de lava funda, a que nunca seca, há em linha reta entre dois pontos. Nos canais nenhuma é para sempre: conta a de agora. */
  lavaNoCaminho(x, y, x2, y2) {
    if (!this.mapa) return 0;
    const n = Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / CELULA));
    let total = 0;
    for (let i = 0; i <= n; i++) {
      const [px, py] = [x + ((x2 - x) * i) / n, y + ((y2 - y) * i) / n];
      if (this.reveza ? this.coberto(px, py) : this.mapa.degrau[this.celula(px, py)] === 0) total += CELULA;
    }
    return total;
  }

  /** Onde a cheia cobre, a quantos px está o seco mais perto (no máximo 60). Zero onde nunca alaga. */
  fundura(x, y) { return this.vaiAlagar(x, y) ? (this.reveza ? this.mapa.ateCanal : this.mapa.beiras[this.topo])[this.celula(x, y)] : 0; }

  /** O meio da ilha mais perto, { x, y, raio }: uma roda deste raio fica seca na cheia comum. Null onde o andar não tem ilhas. */
  ilhaPerto(x, y) {
    if (!RELEVOS[this.tipo]?.ilhas) return null;
    let melhor = null;
    let menor = Infinity;
    for (const [ix, iy] of MEIOS_DO_VULCAO.lugares) {
      const cx = this.ox + ix + Math.round((x - this.ox - ix) / LADO) * LADO;
      const cy = this.oy + iy + Math.round((y - this.oy - iy) / LADO) * LADO;
      const d = (cx - x) ** 2 + (cy - y) ** 2;
      if (d >= menor) continue;
      menor = d;
      melhor = { x: cx, y: cy, raio: MEIOS_DO_VULCAO.raio };
    }
    return melhor;
  }

  /** O trilho das Minas mais perto deste y, ou null. */
  trilhoPerto(y) {
    if (!RELEVOS[this.tipo]?.trilho) return null;
    const { y: em, cada } = TRILHO;
    return this.oy + em + Math.round((y - this.oy - em) / cada) * cada;
  }

  /** Pedras e ossos: fora do que alaga e fora do trilho. */
  cabeEnfeite(x, y) {
    if (!this.mapa) return true;
    const trilho = this.trilhoPerto(y - 10);
    if (trilho !== null && Math.abs(y - 10 - trilho) < TRILHO.meia + 14) return false;
    if (this.reveza && (this.naEsteira(x, y - 30) || this.naEsteira(x - 22, y - 2) || this.naEsteira(x, y) || this.naEsteira(x + 22, y - 2))) return false;
    return this.seco(x, y - 34) && this.seco(x - 22, y - 2) && this.seco(x, y - 2) && this.seco(x + 22, y - 2);
  }

  naEsteira(x, y) { return this.mapa?.esteira?.[this.celula(x, y)] === 1; }

  noBuraco(x, y) {
    const { x: bx, y: by, r } = this.buraco;
    return r > 0 && (x - bx) * (x - bx) + (y - by) * (y - by) < r * r;
  }

  naLaje(x, y) {
    for (const { x: lx, y: ly, r } of this.lajes) if (r > 0 && (x - lx) * (x - lx) + (y - ly) * (y - ly) < r * r) return true;
    return false;
  }

  /** A laje debaixo deste ponto que ainda dura mais, ou null. */
  lajeEm(x, y) {
    let melhor = null;
    for (const l of this.lajes) if (l.r > 0 && (x - l.x) ** 2 + (y - l.y) ** 2 < l.r * l.r && !(melhor?.ate > l.ate)) melhor = l;
    return melhor;
  }

  /** Quantos segundos faltam para ela acabar. */
  tempoDaLaje(l) { return l.ate - this.relogio; }

  /** Aqui a lava nunca seca. */
  fundo(x, y) { return this.mapa !== null && !this.reveza && this.mapa.degrau[this.celula(x, y)] === 0; }

  /** Quantos px até a laje mais perto. Negativo dentro dela. */
  foraDaLaje(x, y) {
    let menor = Infinity;
    for (const l of this.lajes) if (l.r > 0) menor = Math.min(menor, Math.hypot(x - l.x, y - l.y) - l.r);
    return menor;
  }

  // --- Pedidos

  /** Muda de fase já. Para encher, passa antes pelo aviso; para baixar, a lava desce. "tempo" é quanto a fase pedida dura. */
  forcar(fase, tempo = this.tempos[fase]) {
    if (!this.mapa || !(fase in MARE)) return;
    if (this.reveza) { this.forcarCanais(fase, tempo); return; }
    if (fase === this.fase && fase !== 'desce') { this.resta = fase === 'aviso' ? Math.max(AVISO_MINIMO, tempo) : tempo; return; }
    this.pedido.fase = fase;
    this.pedido.tempo = tempo;
    if (fase === 'cheia' || fase === 'sobe') { if (this.fase === 'baixa' || this.fase === 'desce') this.entrar('aviso'); }
    else if (fase === 'aviso') { if (this.nivel < 1) this.entrar('aviso'); else this.pedido.fase = null; }
    else if (fase === 'desce') { if (this.nivel > 0) this.entrar('desce'); else { this.pedido.fase = null; if (this.fase !== 'baixa') this.entrar('baixa'); } } // no aviso ainda não há o que descer: ela só desiste
    else if (this.nivel > 0) { if (this.fase !== 'desce') this.entrar('desce'); } else this.entrar('baixa');
  }

  /** Nos canais, pedir que encha é pedir a troca, e "tempo" é quanto o jogo novo fica cheio. Pedir que baixe é pedir que tudo fique como está. */
  forcarCanais(fase, tempo) {
    if (fase === 'baixa' || fase === 'desce') {
      if (fase === 'baixa') { this.pedido.fase = fase; this.pedido.tempo = tempo; }
      if (this.fase === 'aviso' || (fase === 'baixa' && this.fase === 'baixa')) this.entrar('baixa'); // quem já está enchendo termina
      return;
    }
    if (this.fase === 'aviso' && fase === 'aviso') this.resta = Math.max(AVISO_MINIMO, tempo);
    if (this.fase === 'baixa') { if (fase === 'aviso') { this.pedido.fase = fase; this.pedido.tempo = tempo; } this.entrar('aviso'); }
    if (fase === 'cheia') { this.pedido.fase = 'baixa'; this.pedido.tempo = tempo; }
  }

  /** O relógio dela para por um tempo. */
  segurar(tempo) { this.segura = Math.max(this.segura, tempo); }

  /** Abre um buraco seco em volta de um ponto. Um só de cada vez: o novo toma o lugar do anterior. */
  beber(x, y, raio, tempo) {
    if (!this.mapa) return;
    Object.assign(this.buraco, { x, y, raio: Math.min(BURACO.maximo, raio), r: 0, nasceu: this.relogio, ate: this.relogio + tempo });
  }

  /** Põe um chão seguro redondo por um tempo. Se todos estiverem em uso, o que acabaria primeiro dá o lugar. */
  secar(x, y, raio, tempo) {
    if (!this.mapa) return false;
    let l = this.lajes[0];
    for (const o of this.lajes) if (o.ate < l.ate) l = o;
    Object.assign(l, { x: Math.round(x), y: Math.round(y), raio: Math.min(LAJE.maximo, Math.round(raio)), r: 0, nasceu: this.relogio, ate: this.relogio + tempo });
    l.sprite?.setVisible(false);
    this.temLaje = true;
    return true;
  }

  /** A laje deste ponto dura pelo menos mais "tempo" segundos. A que já some não volta. */
  renovar(x, y, tempo) { for (const l of this.lajes) if (l.x === x && l.y === y && l.ate - this.relogio >= LAJE.avisa) l.ate = Math.max(l.ate, this.relogio + tempo); }

  /** Ela começa a acabar já, com o sinal de sempre. */
  afundar(x, y) { for (const l of this.lajes) if (l.x === x && l.y === y) l.ate = Math.min(l.ate, this.relogio + LAJE.avisa); }

  /** Liga a maré maior: a próxima cheia passa um degrau da marca comum. Só nos andares que têm esse degrau. Desligada no alto, a lava desce. */
  maior(ligada) {
    this.quer = Boolean(ligada) && this.teto > PASSOS;
    if (this.fase === 'baixa' || this.fase === 'desce') { this.topo = this.quer ? this.teto : PASSOS; return; }
    if (this.quer || this.topo === PASSOS) return; // quem já subia continua até a marca que avisou
    this.topo = PASSOS;
    if (this.nivel > 1) this.entrar('desce');
  }

  /** O nível da cheia: 1, ou um degrau além. */
  get alto() { return this.topo / PASSOS; }

  // --- Tempo

  entrar(fase) {
    this.fase = fase;
    const pedido = this.pedido.fase === fase;
    const tempo = pedido ? this.pedido.tempo : this.tempos[fase];
    if (pedido) this.pedido.fase = null;
    this.resta = fase === 'aviso' ? Math.max(this.topo > PASSOS ? AVISO_DA_MAIOR : AVISO_MINIMO, tempo) : fase === 'sobe' ? tempo * (this.alto - this.nivel) : fase === 'desce' ? tempo * this.nivel : tempo;
    if (fase === 'aviso') this.avisar();
    else if (fase === 'sobe') { this.vez++; if (this.reveza) { tocar('canalEnche'); tocar('canalVaza'); } else tocar('mareSobe'); this.cena.tocas?.expulsar(); }
    else if (fase === 'desce') { this.topo = this.quer ? this.teto : PASSOS; this.descida = Math.max(0.2, tempo); tocar('mareDesce'); }
  }

  avisar() {
    this.avisadoEm = this.relogio;
    tocar('mareAvisa');
    this.cena.dicas?.mostrar('mare');
    if (this.reveza) {
      if (!this.avisouCanais) this.cena.mundo?.avisar('Os canais vão trocar', 'Saia da grade com contorno rosa', COR_DA_LAVA, MARE.aviso);
      this.avisouCanais = true;
      return;
    }
    if (this.avisou) return;
    this.avisou = true;
    this.cena.mundo?.avisar('A lava vai subir', RELEVOS[this.tipo].ilhas ? 'Fique nas ilhas, longe das rachaduras acesas' : 'Saia de dentro do contorno rosa', COR_DA_LAVA, MARE.aviso);
  }

  avancar(dt) {
    if (!this.mapa) return;
    this.relogio += dt;
    if (this.segura > 0) this.segura -= dt;
    else if (this.cena.mundo?.vencido && this.fase === 'baixa') this.resta = this.tempos.baixa; // com a escadaria aberta, ela não sobe mais
    else {
      if (this.cena.mundo?.vencido && this.fase !== 'desce') this.forcar('baixa');
      this.resta -= dt;
      if (this.fase === 'sobe') this.nivel = Math.min(this.alto, this.nivel + dt / MARE.sobe);
      else if (this.fase === 'desce') this.nivel = Math.max(0, this.nivel - dt / this.descida);
      if (this.resta <= 0) {
        if (this.fase === 'sobe') this.nivel = this.alto; else if (this.fase === 'desce') this.nivel = 0;
        if (this.reveza && this.fase === 'sobe') this.trocar(); else this.entrar(DEPOIS[this.fase]);
      }
      this.passo = Math.floor(this.nivel * PASSOS + 1e-6);
    }
    this.abrirBuraco();
    if (this.temLaje) this.envelhecerLajes();
    this.queimarVoce(dt);
    this.queimarHorda();
  }

  /** O jogo que enchia passa a ser o cheio. */
  trocar() {
    this.jogo ^= 1;
    this.nivel = 0;
    this.trocou = this.relogio;
    this.entrar('baixa');
  }

  abrirBuraco() {
    const b = this.buraco;
    const falta = b.ate - this.relogio;
    b.r = falta > 0 ? b.raio * Math.min(1, (this.relogio - b.nasceu) / BURACO.abre, falta / BURACO.fecha) : 0;
  }

  envelhecerLajes() {
    this.temLaje = false;
    for (const l of this.lajes) {
      const falta = l.ate - this.relogio;
      l.r = falta > 0 ? l.raio * Math.min(1, (this.relogio - l.nasceu) / LAJE.abre) : 0;
      if (falta > -LAJE.afunda) this.temLaje = true; else l.sprite?.setVisible(false);
    }
  }

  tirarLajes() {
    this.temLaje = false;
    for (const l of this.lajes) { l.r = 0; l.ate = -9; l.sprite?.setVisible(false); }
  }

  queimarVoce(dt) {
    const { jogador } = this.cena;
    this.queima = Math.max(0, this.queima - dt);
    if (this.queima > 0 || !this.emLava(jogador.x, jogador.y + PES) || jogador.passaPorCima) return;
    this.queima = LAVA.cada;
    if (!jogador.ferir(LAVA.dano, CAUSA_DA_LAVA)) return;
    jogador.invulneravel = Math.min(jogador.invulneravel, ARDE);
    tocar('queimaNaLava');
    this.cena.efeitos?.anim?.('chama_da_lava', 5, jogador.x, jogador.y + 2, { duracao: 0.4, camada: 20.4 });
  }

  queimarHorda() {
    const { cena, vez } = this;
    const { vivos } = cena.horda;
    const parte = this.reveza && this.fase !== 'sobe' ? LAVA.canal : LAVA.horda; // a lava fica à mão o tempo todo: só a troca vale o golpe inteiro
    this.turno = (this.turno + 1) % TURNOS;
    for (let i = this.turno; i < vivos.length; i += TURNOS) {
      const e = vivos[i];
      if (e.queimouNa === vez || !e.vivo || e.tipo.chefe || e.tipo.daLava || e.tipo.voa || e.suspenso || e.intocavel || !this.emLava(e.x, e.y + 3)) continue;
      e.queimouNa = vez;
      cena.danificar(e, e.vidaMax * parte * (e.elite ? LAVA.elite : 1), 'lava', e.x, e.y, 0, true);
    }
  }

  // --- Desenho

  vestirAndar() {
    if (this.camadas) for (const s of Object.values(this.camadas)) s.destroy(); // antes de as texturas do andar de baixo sumirem
    this.camadas = null;
    this.sumirMiudos();
    this.luz = null;
    this.folhas = prepararLava(this.cena, this.tipo);
    if (!this.folhas) return;
    const { leito, niveis, brasas, contorno } = this.folhas; // o contorno da maré maior toma o lugar do comum quando é a vez dela
    const { width, height } = TELA;
    const folha = (chave, camada) => this.cena.add.tileSprite(-BEIRA, -BEIRA, width + BEIRA * 2, height + BEIRA * 2, chave).setOrigin(0).setScrollFactor(0).setDepth(camada);
    this.camadas = {
      leito: folha(leito, -8.6).setTint(this.cor), baixa: folha(niveis[0], CHAO), alta: folha(niveis[0], CHAO + 0.002).setVisible(false),
      brasas: folha(brasas, CHAO - 0.002).setVisible(false), contorno: folha(contorno, CONTORNO).setVisible(false),
    };
    if (this.reveza) Object.assign(this.camadas, { cheia: folha(niveis[PASSOS], CHAO - 0.001), resto: folha(niveis[0], CHAO + 0.001).setVisible(false) }); // o jogo cheio, por baixo do que enche
  }

  /** O clima do evento passa pelo chão, não pela lava. */
  vestir(cor) { this.cor = cor; this.camadas?.leito.setTint(cor); }

  desenhar({ scrollX, scrollY }) {
    if (!this.camadas) return;
    const { leito, baixa, alta, brasas, contorno } = this.camadas;
    const x = Math.round(scrollX - this.ox) - BEIRA;
    const y = Math.round(scrollY - this.oy) - BEIRA;
    const { niveis } = this.folhas;
    leito.setTilePosition(x, y);
    const luz = Math.round(255 - 255 * APAGA * Math.round((this.cena.contraste?.forca ?? 0) * 12) / 12);
    if (luz !== this.luz) { this.luz = luz; const c = (luz << 16) | (luz << 8) | luz; baixa.setTint(c); alta.setTint(c); this.seca?.setTint(c); this.camadas.cheia?.setTint(c); this.camadas.resto?.setTint(c); }
    if (this.reveza) { this.desenharCanais(x, y, scrollX, scrollY); return; }
    // Um degrau inteiro no chão, e o próximo aparecendo por cima dele: ela sobe e desce sem salto.
    const falta = this.nivel * PASSOS - this.passo;
    if (baixa.texture.key !== niveis[this.passo]) baixa.setTexture(niveis[this.passo]);
    baixa.setTilePosition(x, y);
    alta.setVisible(falta > 0.02);
    if (alta.visible) {
      const chave = niveis[this.passo + 1];
      if (alta.texture.key !== chave) alta.setTexture(chave);
      alta.setTilePosition(x, y).setAlpha(Math.min(1, falta * 1.5));
    }
    const passou = this.fase === 'aviso' ? this.relogio - this.avisadoEm : 1;
    const forca = this.fase === 'aviso' || this.fase === 'sobe' ? Math.min(1, passou * 3) * (0.82 + 0.18 * Math.sin(this.relogio * 9)) : this.fase === 'desce' ? this.nivel * 0.8 : 0;
    brasas.setVisible(forca > 0);
    if (forca > 0) brasas.setTilePosition(x, y).setAlpha(forca);
    const avisa = this.fase === 'aviso' || this.fase === 'sobe';
    contorno.setVisible(avisa);
    const marca = this.topo > PASSOS ? this.folhas.contornoMaior : this.folhas.contorno;
    if (avisa && contorno.texture.key !== marca) contorno.setTexture(marca);
    if (avisa) contorno.setTilePosition(x, y).setAlpha(this.fase === 'sobe' ? 1 : 0.9 + 0.1 * Math.sin(passou * 11));
    this.desenharBuraco();
    if (this.temLaje) this.desenharLajes();
    this.desenharMiudos(scrollX, scrollY);
  }

  /** Os dois jogos de canais saem das mesmas folhas: o segundo é o primeiro deslocado. */
  desenharCanais(x, y, scrollX, scrollY) {
    const { baixa, alta, cheia, resto, brasas, contorno } = this.camadas;
    const a = this.jogo * DESVIO;
    const b = DESVIO - a;
    this.pintarCanal(cheia, resto, 1 - this.nivel, x + a, y + a);
    this.pintarCanal(baixa, alta, this.nivel, x + b, y + b);
    const avisa = this.fase === 'aviso' || this.fase === 'sobe';
    const passou = this.relogio - this.avisadoEm;
    const forca = avisa ? Math.min(1, passou * 1.2) * (0.85 + 0.15 * Math.sin(this.relogio * 9)) : Math.max(0, 1 - (this.relogio - this.trocou) / ESFRIA) * 0.3; // e a grade que esvaziou ainda esfria, bem mais fraca que o aviso
    brasas.setVisible(forca > 0);
    if (forca > 0) brasas.setTilePosition(x + b, y + b).setAlpha(forca);
    contorno.setVisible(avisa);
    if (avisa) contorno.setTilePosition(x + b, y + b).setAlpha(this.fase === 'sobe' ? 1 : 0.9 + 0.1 * Math.sin(passou * 11));
    this.desenharBuraco();
    if (this.temLaje) this.desenharLajes();
    this.desenharMiudos(scrollX, scrollY);
  }

  pintarCanal(inteiro, proximo, nivel, x, y) {
    const { niveis } = this.folhas;
    const k = Math.floor(nivel * PASSOS + 1e-6);
    const falta = nivel * PASSOS - k;
    inteiro.setVisible(k > 0);
    if (k > 0) { if (inteiro.texture.key !== niveis[k]) inteiro.setTexture(niveis[k]); inteiro.setTilePosition(x, y); }
    proximo.setVisible(falta > 0.02);
    if (falta > 0.02) { if (proximo.texture.key !== niveis[k + 1]) proximo.setTexture(niveis[k + 1]); proximo.setTilePosition(x, y).setAlpha(Math.min(1, falta * 1.5)); }
  }

  /** O chão seco do buraco é pintado de novo só quando ele muda de tamanho ou a maré muda de degrau. */
  desenharBuraco() {
    const { cena, buraco: { x, y, r } } = this;
    if (!(r > 0)) { this.seca?.setVisible(false); this.pintado = -1; return; }
    if (!this.seca?.scene) {
      if (!cena.textures.exists('lava_buraco')) cena.textures.createCanvas('lava_buraco', LADO_DO_BURACO, LADO_DO_BURACO);
      this.seca = cena.add.image(0, 0, 'lava_buraco').setDepth(CHAO + 0.004);
    }
    const cx = Math.round(x); const cy = Math.round(y);
    const agora = Math.round(r / 6) * 1000 + this.passo + this.jogo * 100;
    const [passo, vira] = this.reveza ? [PASSOS - this.passo, this.jogo * DESVIO] : [this.passo, 0]; // nos canais, o jogo cheio
    if (agora !== this.pintado) { this.pintado = agora; pintarBuraco(cena, cena.textures.get('lava_buraco'), this.tipo, passo, r, cx - this.ox + vira, cy - this.oy + vira, cx, cy); }
    this.seca.setPosition(cx, cy).setVisible(true);
  }

  /** Cada laje é uma imagem pronta: em brasa ao cair, fria, e com as rachaduras piscando quando vai acabar. Depois ela afunda. */
  desenharLajes() {
    for (const l of this.lajes) {
      const falta = l.ate - this.relogio;
      if (!(falta > -LAJE.afunda)) continue;
      const { chave, quadros } = folhaDaLaje(this.cena, l.raio);
      const s = (l.sprite ??= this.cena.add.image(0, 0, chave).setDepth(CHAO + 0.0045));
      if (s.texture.key !== chave) s.setTexture(chave);
      const idade = this.relogio - l.nasceu;
      const pressa = falta < LAJE.avisa / 2 ? 0.1 : 0.2; // o piscar aperta quando falta pouco
      s.setFrame(falta <= 0 ? quadros.afunda : falta < LAJE.avisa ? (Math.floor(falta / pressa) % 2 ? quadros.racha : quadros.acende) : idade < LAJE.brasa ? quadros.brasa : quadros.fria)
        .setPosition(l.x + (falta > 0 && falta < LAJE.avisa ? Math.round(Math.sin(falta * 45)) : 0), l.y).setAlpha(falta > 0 ? 1 : 1 + falta / LAJE.afunda).setScale(falta > 0 ? Math.max(0.3, l.r / l.raio) : 1 + falta * 0.25).setVisible(true);
    }
  }

  /** Bolhas que incham e estouram, e fagulhas que sobem. Poucas, e só onde há lava à vista. */
  desenharMiudos(cx, cy) {
    const { cena, relogio } = this;
    this.miudos ??= {
      bolhas: Array.from({ length: BOLHAS }, (_, i) => ({ s: cena.add.image(0, 0, 'bolha_lava', 0).setDepth(CHAO + 0.006).setVisible(false), x: 0, y: 0, nasceu: 0, volta: i * 0.3 })),
      fagulhas: Array.from({ length: FAGULHAS }, (_, i) => ({ s: cena.add.image(0, 0, 'fagulha_lava', 0).setDepth(8.5).setVisible(false), x: 0, y: 0, nasceu: 0, volta: i * 0.13 })),
    };
    for (const b of this.miudos.bolhas) {
      const t = relogio - b.nasceu;
      if (b.s.visible && t < 0.9) { b.s.setFrame(Math.min(4, Math.floor(t / 0.18))); continue; }
      if (b.s.visible) { b.s.setVisible(false); b.volta = relogio + 0.3 + Math.random() * 1.4; }
      if (relogio >= b.volta && this.sortearNaLava(b, cx, cy, 12)) b.s.setPosition(b.x, b.y).setFrame(0).setVisible(true);
    }
    for (const f of this.miudos.fagulhas) {
      const t = relogio - f.nasceu;
      if (f.s.visible && t < 1.3) { f.s.setPosition(Math.round(f.x + Math.sin(t * 5 + f.x) * 4), Math.round(f.y - t * 26)).setFrame(t < 0.5 ? 0 : t < 0.95 ? 1 : 2); continue; }
      if (f.s.visible) { f.s.setVisible(false); f.volta = relogio + Math.random() * 1.2; }
      if (relogio >= f.volta && this.sortearNaLava(f, cx, cy, 0)) f.s.setPosition(f.x, f.y).setFrame(0).setVisible(true);
    }
  }

  /** Um ponto da tela que tenha lava, longe da beira. Tenta uma vez só por quadro. */
  sortearNaLava(m, cx, cy, folga) {
    m.x = Math.round(cx + Math.random() * TELA.width);
    m.y = Math.round(cy + Math.random() * TELA.height);
    m.nasceu = this.relogio;
    return this.emLava(m.x, m.y) && this.beira(m.x, m.y) >= folga;
  }

  sumirMiudos() {
    if (!this.miudos) return;
    for (const l of Object.values(this.miudos)) for (const m of l) { m.s.setVisible(false); m.volta = 0; }
    this.seca?.setVisible(false);
    this.pintado = -1;
  }
}
