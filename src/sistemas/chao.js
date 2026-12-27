import { PLACA, PISTA, GELO } from '../dados/gelo.js';
import { EVENTOS } from '../dados/eventos.js';
import { CELULA, COLUNAS, COMECO_NO_MAPA, ILHAS, LADO, VAGA, mascaraDoGelo } from './gelo.js';
import { diferencaDeAngulo, distanciaAoSegmento } from './geometria.js';
import { BEIRA, TELA } from './tela.js';
import { prepararGelo } from '../arte/gelo.js';

const { largura: LARGURA, seco: SECO } = EVENTOS.degelo;
const PERIODO = LARGURA + SECO;
const ACHATADA = 1.4; // a placa é desenhada deitada
const FAIXAS = 7; // bastam para a tela inteira, em qualquer inclinação
const COMPRIDA = 900;
const FAIXA_NA_TELA = { racha: 'faixa_racha', agua: 'faixa_agua', brilha: 'faixa_brilha', gelo: 'faixa_gelo' };
const RASTRO = 26; // pontos do risco dos patins
const PROCURA = 260; // até onde se busca gelo para um veio de cristais
const RUMOS = 16;
const ESTRADAS = 8;
export const FATIAS = 8; // do leque do Dragão
const RAIO_DA_FATIA = 210; // o do desenho
const [ALTA, PONTA] = [48, 24]; // da imagem da estrada: a altura, e quanto dela é ponta de cada lado
const ESTICA = 0.22; // o gelo corre no sentido do sopro até o fim da estrada
const ABRE = 0.12; // e enche cada fatia

const resto = (a, b) => ((a % b) + b) % b;
/** Diferença entre dois lugares num mapa que se repete: sempre pela cópia mais perto. */
const volta = (d) => resto(d + LADO / 2, LADO) - LADO / 2;

/**
 * O que há debaixo dos pés: neve firme, gelo ou água. Guarda o mapa do andar e tudo que se põe por cima dele:
 * placas, pistas, os corredores que o Degelo deixa e as ilhas que a Serpente quebra.
 */
export class Chao {
  constructor(cena) {
    this.cena = cena;
    this.tipo = null;
    this.mascara = null;
    this.ox = 0; // onde o mapa do gelo começa no mundo
    this.oy = 0;
    this.placas = Array.from({ length: PLACA.maximo }, () => ({ x: 0, y: 0, nasceu: 0, ate: -1, sprite: null }));
    this.pistas = Array.from({ length: PISTA.maximo }, () => ({ x: 0, y: 0, x2: 0, y2: 0, largura: 0, nasceu: 0, ate: -1, sprite: null }));
    // O gelo que os sopros deixam. Não são as pistas: aquelas são do Manto de Nevisco.
    this.estradas = Array.from({ length: ESTRADAS }, () => ({ x: 0, y: 0, x2: 0, y2: 0, largura: 0, nasceu: 0, ate: -1, partes: null }));
    this.leque = { x: 0, y: 0, raio: 0, angulo: 0, meia: 0, tempo: 0, acesas: 0, ate: -1, nasceu: new Float64Array(FATIAS), noChao: false, sprites: null }; // "acesas": um bit por fatia já soprada
    this.clareira = null; // { x, y, a, b }: onde nenhum enfeite nasce, porque há outra coisa ali
    // Dois jogos de faixas: enquanto uma onda racha o chão, os corredores da anterior continuam lá.
    this.faixas = [0, 1].map(() => ({ fase: null, angulo: 0, x: 0, y: 0, ux: 1, uy: 0, alfa: 0, corre: 0, sprites: null }));
    this.quebradas = new Uint8Array(ILHAS.length);
    this.partidas = null;
    this.versao = 0; // muda quando os enfeites precisam sair do caminho
    this.escuro = 0;
    this.alvoEscuro = 0;
    this.cor = 0xffffff;
    this.rastro = Array.from({ length: RASTRO }, () => ({ x: 0, y: 0, ate: -1, solto: true }));
    this.proximoRastro = 0;
  }

  get agora() { return this.cena.estado.tempo; }

  // --- O andar

  entrarNoAndar(andar) {
    this.esvaziar();
    this.tipo = andar.gelo ?? null;
    this.mascara = mascaraDoGelo(this.tipo);
    const { x, y } = this.cena.jogador;
    // Você começa em chão firme: num canto de neve com um trilho à direita, no meio de uma ilha ou no centro de um fosso.
    const comeco = COMECO_NO_MAPA[this.tipo] ?? COMECO_NO_MAPA.trilhos;
    this.ox = x - comeco.x;
    this.oy = y - comeco.y;
    this.versao++;
    this.vestirMapa();
  }

  /** Tira tudo que foi posto por cima. O mapa do andar fica. */
  esvaziar() {
    for (const p of this.placas) { p.ate = -1; p.sprite?.setVisible(false); }
    for (const p of this.pistas) { p.ate = -1; p.sprite?.setVisible(false); }
    for (const p of this.estradas) { p.ate = -1; this.esconderEstrada(p); }
    this.partirLeque();
    this.leque.sprites?.forEach((s) => s.setVisible(false));
    for (const f of this.faixas) this.apagarFaixas(f);
    this.quebradas.fill(0);
    for (const r of this.rastro) r.ate = -1;
    this.escuro = 0;
    this.alvoEscuro = 0;
    this.sombra?.setVisible(false);
  }

  // --- Perguntas

  /** 'firme', 'gelo', 'agua', 'lava' ou 'esteira' neste ponto do chão. */
  em(x, y) {
    if (this.cena.mare?.emLava(x, y)) return 'lava';
    if (this.tipo === 'ilhas' && this.indiceDaIlha(x, y) >= 0) return 'firme';
    if (this.correnteza(x, y)) return 'agua';
    if (this.tipo === 'ilhas' || this.postoEm(x, y)) return 'gelo';
    if (this.mascara?.[this.celula(x, y)]) return 'gelo';
    return this.cena.esteiras?.em(x, y) ? 'esteira' : 'firme';
  }

  celula(x, y) {
    return (Math.floor((y - this.oy) / CELULA) & (COLUNAS - 1)) * COLUNAS + (Math.floor((x - this.ox) / CELULA) & (COLUNAS - 1));
  }

  /** Gelo que alguém pôs aqui: corredor, placa, pista ou placa do evento. */
  postoEm(x, y) {
    for (const f of this.faixas) if (f.fase === 'gelo' && this.dentro(f, x, y)) return true;
    const { agora } = this;
    for (const p of this.placas) {
      if (p.ate <= agora) continue;
      const dx = x - p.x;
      const dy = (y - p.y) * ACHATADA;
      if (dx * dx + dy * dy < PLACA.raio * PLACA.raio) return true;
    }
    for (const p of this.pistas) if (p.ate > agora && distanciaAoSegmento(x, y, p.x, p.y, p.x2, p.y2) <= p.largura / 2) return true;
    for (const p of this.estradas) if (p.ate > agora && distanciaAoSegmento(x, y, p.x, p.y, p.x2, p.y2) <= p.largura / 2) return true;
    if (this.lequeEm(x, y)) return true;
    return this.cena.mundo?.evento?.chaoEm?.(x, y) === 'gelo';
  }

  /** O enfeite cabe aqui? Pedras e ossadas ficam na neve; no lago, o que há está preso no gelo. */
  cabeEnfeite(x, y) {
    const { clareira: c, leque: l } = this;
    if (c && Math.abs(x - c.x) < c.a && Math.abs(y - c.y) < c.b) return false;
    if (l.noChao && this.noAlcanceDoLeque(x, y - 2)) return false;
    if (this.cena.mare?.ativa && !this.cena.mare.cabeEnfeite(x, y)) return false;
    if (!this.tipo && !this.faixas[0].fase && !this.faixas[1].fase) return true;
    // Os maiores têm uns 48 px de largura: os dois lados precisam caber.
    return this.pontoDeEnfeite(x - 22, y - 2) && this.pontoDeEnfeite(x, y - 2) && this.pontoDeEnfeite(x + 22, y - 2);
  }

  pontoDeEnfeite(x, y) {
    for (const f of this.faixas) if (f.fase && f.fase !== 'racha' && this.dentro(f, x, y)) return false;
    return this.tipo === 'ilhas' ? this.indiceDaIlha(x, y, true) < 0 : !this.mascara?.[this.celula(x, y)];
  }

  geloPerto(x, y, alcance) {
    if (this.em(x, y) === 'gelo') return { x, y };
    for (let d = 8; d <= alcance; d += 8) {
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * Math.PI * 2;
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d;
        if (this.em(px, py) === 'gelo') return { x: px, y: py };
      }
    }
    return null;
  }

  /** Pontos em fila sobre o gelo: pelo corredor, se houver, ou pelo trilho mais perto. Vazia se não houver gelo por perto. */
  linhaDeGelo(x, y, quantos, passo) {
    const corredor = this.corredores;
    if (corredor) return this.linhaNoCorredor(corredor, x, y, quantos, passo);
    const borda = this.geloPerto(x, y, PROCURA);
    if (!borda) return [];
    // Da borda para o meio do trilho: quem pega o primeiro cristal já está com os dois pés no gelo.
    const ida = Math.atan2(borda.y - y, borda.x - x);
    let largura = 0;
    while (largura < 60 && this.em(borda.x + Math.cos(ida) * (largura + 4), borda.y + Math.sin(ida) * (largura + 4)) === 'gelo') largura += 4;
    const p = { x: borda.x + Math.cos(ida) * (largura / 2), y: borda.y + Math.sin(ida) * (largura / 2) };
    let rumo = this.melhorRumo(p, null, passo);
    const linha = [{ x: p.x, y: p.y }];
    while (linha.length < quantos) {
      rumo = this.melhorRumo(p, rumo, passo) ?? rumo;
      if (rumo === null) return [];
      p.x += Math.cos(rumo) * passo;
      p.y += Math.sin(rumo) * passo;
      linha.push({ x: p.x, y: p.y });
    }
    return linha;
  }

  linhaNoCorredor(f, x, y, quantos, passo) {
    const d = (y - f.y) * f.ux - (x - f.x) * f.uy;
    const meio = Math.round((d - PERIODO / 2) / PERIODO) * PERIODO + PERIODO / 2 - d;
    const { jogador } = this.cena;
    const lado = (jogador.dir?.x || jogador.olhar || 1) * f.ux + (jogador.dir?.y ?? 0) * f.uy < 0 ? -1 : 1;
    return Array.from({ length: quantos }, (_, i) => ({ x: x - f.uy * meio + f.ux * passo * i * lado, y: y + f.ux * meio + f.uy * passo * i * lado }));
  }

  /** Quantos dos 8 vizinhos a 20 px também são gelo: alto no meio do trilho, baixo na borda. */
  folga(x, y) {
    let n = 0;
    for (let i = 0; i < 8; i++) if (this.em(x + Math.cos((i * Math.PI) / 4) * 20, y + Math.sin((i * Math.PI) / 4) * 20) === 'gelo') n++;
    return n;
  }

  /** Entre 16 rumos, o que segue no gelo, perto do meio dele, e menos se afasta do rumo de antes. */
  melhorRumo(p, antes, passo) {
    let melhor = null;
    let maior = -Infinity;
    for (let i = 0; i < RUMOS; i++) {
      const a = (i / RUMOS) * Math.PI * 2;
      const x = p.x + Math.cos(a) * passo;
      const y = p.y + Math.sin(a) * passo;
      if (this.em(x, y) !== 'gelo') continue;
      const curva = antes === null ? 0 : Math.abs(Math.atan2(Math.sin(a - antes), Math.cos(a - antes)));
      const longe = this.em(x + Math.cos(a) * passo, y + Math.sin(a) * passo) === 'gelo' ? 3 : 0;
      const nota = this.folga(x, y) + longe - curva * 4;
      if (nota > maior) { maior = nota; melhor = a; }
    }
    return melhor;
  }

  // --- Ilhas

  /** Número da ilha neste ponto, ou -1. As quebradas só contam com "todas". */
  indiceDaIlha(x, y, todas = false) {
    const mx = resto(x - this.ox, LADO);
    const my = resto(y - this.oy, LADO);
    const i = Math.floor(my / VAGA) * 4 + Math.floor(mx / VAGA);
    const o = ILHAS[i];
    if (!todas && this.quebradas[i]) return -1;
    const dx = (mx - o.x) / o.a;
    const dy = (my - o.y) / o.b;
    return dx * dx + dy * dy < 1 ? i : -1;
  }

  /** A ilha, na cópia mais perto deste ponto. */
  ilha(indice, x, y) {
    const o = ILHAS[indice];
    return { indice, x: x + volta(this.ox + o.x - x), y: y + volta(this.oy + o.y - y), a: o.a, b: o.b };
  }

  ilhaEm(x, y) {
    const i = this.tipo === 'ilhas' ? this.indiceDaIlha(x, y) : -1;
    return i < 0 ? null : this.ilha(i, x, y);
  }

  ilhaPerto(x, y, alcance = Infinity) {
    if (this.tipo !== 'ilhas') return null;
    let melhor = -1;
    let menor = alcance;
    for (let i = 0; i < ILHAS.length; i++) {
      if (this.quebradas[i]) continue;
      const d = Math.hypot(volta(this.ox + ILHAS[i].x - x), volta(this.oy + ILHAS[i].y - y));
      if (d <= menor) { menor = d; melhor = i; }
    }
    return melhor < 0 ? null : this.ilha(melhor, x, y);
  }

  quebrarIlha(ilha) {
    if (ilha) this.quebradas[ilha.indice] = 1;
  }

  // --- Placas e pistas

  /** Um Slime Glacial caiu aqui: a neve em volta vira gelo por um tempo. */
  porPlaca(x, y) {
    const { jogador } = this.cena;
    if (this.tipo === 'ilhas' || Math.hypot(x - jogador.x, y - jogador.y) > PLACA.alcance) return;
    const { agora } = this;
    let livre = null;
    for (const p of this.placas) {
      if (p.ate <= agora) { livre ??= p; continue; }
      if (Math.hypot(x - p.x, y - p.y) < PLACA.junta) { p.ate = agora + PLACA.dura; return; }
    }
    if (!livre || this.em(x, y) !== 'firme') return;
    livre.x = x;
    livre.y = y;
    livre.nasceu = agora;
    livre.ate = agora + PLACA.dura;
  }

  /** Faixa de gelo entre dois pontos. A mais velha dá lugar à nova. */
  porPista(x, y, x2, y2, largura, tempo) {
    const p = this.pistas.reduce((a, b) => (a.ate <= b.ate ? a : b));
    p.x = x;
    p.y = y;
    p.x2 = x2;
    p.y2 = y2;
    p.largura = largura;
    p.nasceu = this.agora;
    p.ate = this.agora + tempo;
  }

  /** A estrada que um sopro deixa no chão. São oito; a mais velha dá lugar à nova. */
  porEstrada(x, y, x2, y2, largura, tempo) {
    const p = this.estradas.reduce((a, b) => (a.ate <= b.ate ? a : b));
    Object.assign(p, { x, y, x2, y2, largura, nasceu: this.agora, ate: this.agora + tempo });
  }

  /** Prepara o leque do Dragão: vai de angulo - meia a angulo + meia, em oito fatias. Nada é gelo até "soprarFatia". */
  porLeque(x, y, raio, angulo, meia, tempo) { Object.assign(this.leque, { x, y, raio, angulo, meia, tempo, acesas: 0, ate: -1 }); }

  /** O sopro passou pela fatia n (0 é a do menor ângulo). O tempo do leque inteiro conta da última que virou gelo. */
  soprarFatia(n) {
    const { leque, agora } = this;
    if (!(leque.acesas & (1 << n))) leque.nasceu[n] = agora;
    leque.acesas |= 1 << n;
    leque.ate = agora + leque.tempo;
    if (!leque.noChao) { leque.noChao = true; this.versao++; } // pedras e ossos saem de baixo do gelo de uma vez
  }

  /** O leque some na hora. Quem chama faz os cacos e o som. */
  partirLeque() {
    this.leque.ate = -1;
    this.leque.acesas = 0;
    this.recolherLeque();
  }

  /** O gelo do leque acabou: os enfeites voltam. */
  recolherLeque() { if (this.leque.noChao) { this.leque.noChao = false; this.versao++; } }

  /** Dentro dos 120 graus, com ou sem gelo ainda. */
  noAlcanceDoLeque(x, y) {
    const { leque: l } = this;
    const dx = x - l.x;
    const dy = y - l.y;
    return dx * dx + dy * dy < (l.raio + 20) ** 2 && diferencaDeAngulo(Math.atan2(dy, dx), l.angulo) <= l.meia + 0.08;
  }

  get temLeque() { return this.leque.ate > this.agora; }

  lequeEm(x, y) {
    const { leque } = this;
    if (leque.ate <= this.agora) return false;
    const dx = x - leque.x;
    const dy = y - leque.y;
    if (dx * dx + dy * dy > leque.raio * leque.raio) return false;
    const a = Math.atan2(dy, dx);
    if (diferencaDeAngulo(a, leque.angulo) > leque.meia) return false;
    const desde = resto(a - leque.angulo + leque.meia, Math.PI * 2);
    return Boolean(leque.acesas & (1 << Math.min(FATIAS - 1, Math.floor((desde / (leque.meia * 2)) * FATIAS))));
  }

  // --- Faixas do Degelo: rachadura, água, água parada e, por fim, corredor de gelo

  /** O corredor de gelo que ainda está no chão, ou null. */
  get corredores() { return this.faixas.find((f) => f.fase === 'gelo') ?? null; }

  get temAgua() { return this.faixas[0].fase === 'agua' || this.faixas[1].fase === 'agua' || this.faixas[0].fase === 'brilha' || this.faixas[1].fase === 'brilha'; }

  /** De que lado do centro o ponto está, contado em faixas. O chão seco fica centrado em quem estava em (f.x, f.y). */
  dentro(f, x, y) { return resto((y - f.y) * f.ux - (x - f.x) * f.uy + SECO / 2, PERIODO) >= SECO; }

  sentido(f, x, y) { return Math.floor(((y - f.y) * f.ux - (x - f.x) * f.uy + SECO / 2) / PERIODO) & 1 ? -1 : 1; }

  /** Faixa com água neste ponto, ou null. As ilhas ficam secas. */
  aguaEm(x, y) {
    for (const f of this.faixas) if ((f.fase === 'agua' || f.fase === 'brilha') && this.dentro(f, x, y)) return this.tipo === 'ilhas' && this.indiceDaIlha(x, y) >= 0 ? null : f;
    return null;
  }

  /** Para que lado a água deste ponto vai (1 ou -1, ao longo do ângulo da faixa); 0 se não há água. */
  correnteza(x, y) {
    const f = this.aguaEm(x, y);
    return f ? this.sentido(f, x, y) : 0;
  }

  /** O chão racha onde a água vai passar. Nunca debaixo de (x, y). */
  rachar(x, y, angulo) {
    const f = this.faixas[0].fase === 'gelo' ? this.faixas[1] : this.faixas[0];
    this.apagarFaixas(f);
    f.x = x;
    f.y = y;
    f.angulo = angulo;
    f.ux = Math.cos(angulo);
    f.uy = Math.sin(angulo);
    f.corre = 0;
    this.mudarFase(f, 'racha');
  }

  /** A água chega, e os corredores da onda anterior somem com ela. */
  inundar() {
    for (const f of this.faixas) {
      if (f.fase === 'racha') this.mudarFase(f, 'agua');
      else if (f.fase === 'gelo') this.apagarFaixas(f);
    }
    this.versao++;
  }

  /** A correnteza para e a água acende: é o aviso de que vai congelar. */
  acalmar() { for (const f of this.faixas) if (f.fase === 'agua') this.mudarFase(f, 'brilha'); }

  congelar() {
    for (const f of this.faixas) if (f.fase === 'agua' || f.fase === 'brilha') this.mudarFase(f, 'gelo');
    this.versao++;
  }

  /** O evento acabou: some o que ainda não virou gelo. Os corredores prontos ficam até o fim do andar. */
  secar() { for (const f of this.faixas) if (f.fase && f.fase !== 'gelo') { this.apagarFaixas(f); this.versao++; } }

  mudarFase(f, fase) {
    // A água já estava ali quando se acende ou congela; só a rachadura e a chegada aparecem aos poucos.
    if (fase === 'racha' || fase === 'agua') f.alfa = 0;
    f.fase = fase;
    if (f.sprites) for (const s of f.sprites) s.setTexture(FAIXA_NA_TELA[fase]);
  }

  apagarFaixas(f) {
    f.fase = null;
    if (f.sprites) for (const s of f.sprites) s.setVisible(false);
  }

  // --- Tempo e desenho

  /** Escurece o chão aos poucos: 0 é o normal, 1 é o breu. */
  escurecer(alvo) { this.alvoEscuro = alvo; }

  avancar(dt) {
    const passo = dt / 2;
    if (this.leque.noChao && !this.temLeque) this.recolherLeque();
    if (this.escuro !== this.alvoEscuro) this.escuro += Math.max(-passo, Math.min(passo, this.alvoEscuro - this.escuro));
    for (const f of this.faixas) {
      if (!f.fase) continue;
      f.alfa = Math.min(1, f.alfa + dt / (f.fase === 'racha' ? 0.8 : 0.35));
      if (f.fase === 'agua') f.corre += dt * EVENTOS.degelo.levaHorda;
    }
  }

  /** Marca a passagem dos patins. "solto" começa um risco novo, longe do anterior. */
  riscar(x, y, solto) {
    const r = this.rastro[this.proximoRastro];
    this.proximoRastro = (this.proximoRastro + 1) % RASTRO;
    r.x = x;
    r.y = y;
    r.ate = this.agora + 0.7;
    r.solto = solto;
  }

  vestir(cor) {
    if (cor === this.cor) return;
    this.cor = cor;
    this.cena.mare?.vestir(cor);
    this.mapa?.setTint(cor);
    if (this.partidas) for (const s of this.partidas) s.setTint(cor);
  }

  /** O mapa do andar é uma imagem só, que se repete por baixo de tudo. */
  vestirMapa() {
    const chave = this.tipo ? prepararGelo(this.cena, this.tipo, this.mascara) : null;
    if (chave) {
      const { width, height } = TELA;
      this.mapa ??= this.cena.add.tileSprite(-BEIRA, -BEIRA, width + BEIRA * 2, height + BEIRA * 2, chave).setOrigin(0).setScrollFactor(0).setDepth(-8.6);
      this.mapa.setTexture(chave).setTint(this.cor);
    }
    this.mapa?.setVisible(Boolean(chave));
    if (this.tipo === 'ilhas') this.partidas ??= ILHAS.map((o) => this.cena.add.image(0, 0, 'ilha_partida').setDepth(-8.5).setScale(o.a / 68, o.b / 48).setTint(this.cor).setVisible(false));
    else if (this.partidas) for (const s of this.partidas) s.setVisible(false);
  }

  desenhar(camera) {
    const { width, height } = TELA;
    const { scrollX, scrollY } = camera;
    const cx = scrollX + width / 2;
    const cy = scrollY + height / 2;
    if (this.tipo) this.mapa?.setTilePosition(Math.round(scrollX - this.ox) - BEIRA, Math.round(scrollY - this.oy) - BEIRA);
    if (this.tipo === 'ilhas') this.desenharPartidas(cx, cy);
    for (const f of this.faixas) if (f.fase) this.desenharFaixas(f, cx, cy);
    this.desenharPlacas();
    this.desenharPistas();
    this.desenharEstradas();
    this.desenharLeque();
    this.desenharRastro();
    if (this.escuro > 0) (this.sombra ??= this.cena.add.rectangle(-BEIRA, -BEIRA, width + BEIRA * 2, height + BEIRA * 2, 0x070a18).setOrigin(0).setScrollFactor(0).setDepth(-4)).setVisible(true).setAlpha(this.escuro);
    else this.sombra?.setVisible(false);
  }

  desenharPartidas(cx, cy) {
    for (let i = 0; i < ILHAS.length; i++) {
      const s = this.partidas[i];
      if (!this.quebradas[i]) { if (s.visible) s.setVisible(false); continue; }
      s.setVisible(true).setPosition(Math.round(cx + volta(this.ox + ILHAS[i].x - cx)), Math.round(cy + volta(this.oy + ILHAS[i].y - cy)));
    }
  }

  desenharFaixas(f, cx, cy) {
    f.sprites ??= Array.from({ length: FAIXAS }, () => this.cena.add.tileSprite(0, 0, COMPRIDA, LARGURA, FAIXA_NA_TELA[f.fase]).setDepth(-8).setVisible(false));
    const agua = f.fase === 'agua' || f.fase === 'brilha';
    const d = (cy - f.y) * f.ux - (cx - f.x) * f.uy;
    const longe = Math.round((cx - f.x) * f.ux + (cy - f.y) * f.uy);
    const primeira = Math.round(d / PERIODO) - (FAIXAS >> 1);
    for (let i = 0; i < FAIXAS; i++) {
      const k = primeira + i;
      const meio = k * PERIODO + PERIODO / 2;
      const lado = k & 1 ? -1 : 1;
      // A de sentido contrário é a mesma imagem virada: a água corre sempre para a direita dela.
      f.sprites[i].setVisible(true).setAlpha(f.alfa).setDepth(agua ? -7.9 : -8).setRotation(f.angulo + (lado < 0 ? Math.PI : 0))
        .setPosition(f.x + f.ux * longe - f.uy * meio, f.y + f.uy * longe + f.ux * meio)
        .setTilePosition(Math.round(longe * lado - COMPRIDA / 2 - f.corre), 0);
    }
  }

  desenharPlacas() {
    const { agora } = this;
    for (const p of this.placas) {
      if (p.ate <= agora) { if (p.sprite?.visible) p.sprite.setVisible(false); continue; }
      p.sprite ??= this.cena.add.image(0, 0, 'placa').setDepth(-8);
      const nova = Math.min(1, 0.4 + (agora - p.nasceu) * 4); // ela se espalha a partir de onde o Slime caiu
      p.sprite.setVisible(true).setPosition(Math.round(p.x), Math.round(p.y)).setScale((PLACA.raio / 44) * nova)
        .setAlpha(p.ate - agora < PLACA.pisca && Math.floor(agora * 8) % 2 ? 0.35 : 0.9);
    }
  }

  desenharPistas() {
    const { agora } = this;
    for (const p of this.pistas) {
      if (p.ate <= agora) { if (p.sprite?.visible) p.sprite.setVisible(false); continue; }
      p.sprite ??= this.cena.add.image(0, 0, 'pista').setDepth(-8);
      const comprida = Math.hypot(p.x2 - p.x, p.y2 - p.y) + p.largura * 0.5;
      p.sprite.setVisible(true).setPosition(Math.round((p.x + p.x2) / 2), Math.round((p.y + p.y2) / 2)).setRotation(Math.atan2(p.y2 - p.y, p.x2 - p.x))
        .setDisplaySize(comprida, p.largura).setAlpha(p.ate - agora < PLACA.pisca && Math.floor(agora * 8) % 2 ? 0.35 : 0.95);
    }
  }

  /**
   * A estrada do sopro: duas pontas e um meio que se repete, para os riscos não esticarem na mais comprida.
   * Ela corre de quem soprou até o fim, e pisca no último segundo.
   */
  desenharEstradas() {
    const { agora } = this;
    for (const p of this.estradas) {
      if (p.ate <= agora) { this.esconderEstrada(p); continue; }
      const partes = (p.partes ??= this.criarEstrada());
      const dx = p.x2 - p.x;
      const dy = p.y2 - p.y;
      const reta = Math.hypot(dx, dy) || 1;
      const ux = dx / reta;
      const uy = dy / reta;
      const inteira = reta + p.largura;
      const comprida = Math.max(PONTA * 2 + 2, inteira * Math.min(1, 0.3 + (0.7 * (agora - p.nasceu)) / ESTICA));
      const x = p.x - (ux * p.largura) / 2;
      const y = p.y - (uy * p.largura) / 2;
      const alfa = p.ate - agora < PLACA.pisca && Math.floor(agora * 8) % 2 ? 0.35 : 0.95;
      const angulo = Math.atan2(dy, dx);
      const alta = p.largura / ALTA;
      partes.meio.setSize(comprida - PONTA * 2, ALTA);
      this.porParte(partes.ini, x, y, ux, uy, PONTA / 2, angulo, alta, alfa);
      this.porParte(partes.meio, x, y, ux, uy, comprida / 2, angulo, alta, alfa);
      this.porParte(partes.fim, x, y, ux, uy, comprida - PONTA / 2, angulo, alta, alfa);
    }
  }

  porParte(s, x, y, ux, uy, d, angulo, alta, alfa) { s.setVisible(true).setPosition(x + ux * d, y + uy * d).setRotation(angulo).setScale(1, alta).setAlpha(alfa); }

  criarEstrada() {
    const { cena } = this;
    const t = cena.textures.get('estrada'); // as pontas já vêm arredondadas, e o meio emenda nele mesmo
    if (!t.has('ini')) {
      const { width } = t.getSourceImage();
      t.add('ini', 0, 0, 0, PONTA, ALTA);
      t.add('meio', 0, PONTA, 0, width - PONTA * 2, ALTA);
      t.add('fim', 0, width - PONTA, 0, PONTA, ALTA);
    }
    const p = (o) => o.setDepth(-8.2).setVisible(false);
    return { ini: p(cena.add.image(0, 0, 'estrada', 'ini')), meio: p(cena.add.tileSprite(0, 0, 100, ALTA, 'estrada', 'meio')), fim: p(cena.add.image(0, 0, 'estrada', 'fim')) };
  }

  esconderEstrada({ partes }) { if (partes?.ini.visible) { partes.ini.setVisible(false); partes.meio.setVisible(false); partes.fim.setVisible(false); } }

  /** Uma imagem por fatia, com a ponta no Dragão. A primeira e a última trazem a geada do lado de fora. */
  desenharLeque() {
    const { leque, agora } = this;
    if (leque.ate <= agora) { if (leque.sprites) for (const s of leque.sprites) s.setVisible(false); return; }
    leque.sprites ??= Array.from({ length: FATIAS }, (_, i) => this.cena.add.image(0, 0, 'fatia_gelo', i === 0 ? 1 : i === FATIAS - 1 ? 2 : 0).setOrigin(0, 0.5).setDepth(-8.2));
    const alfa = leque.ate - agora < PLACA.pisca && Math.floor(agora * 8) % 2 ? 0.35 : 0.95;
    const cada = (leque.meia * 2) / FATIAS;
    const escala = leque.raio / RAIO_DA_FATIA;
    for (let i = 0; i < FATIAS; i++) {
      const s = leque.sprites[i];
      if (!(leque.acesas & (1 << i))) { s.setVisible(false); continue; }
      s.setVisible(true).setPosition(leque.x, leque.y).setRotation(leque.angulo - leque.meia + (i + 0.5) * cada).setAlpha(alfa)
        .setScale(escala * Math.min(1, 0.35 + (0.65 * (agora - leque.nasceu[i])) / ABRE), escala);
    }
  }

  /** Dois riscos finos, um de cada pé, que somem atrás de quem patina. */
  desenharRastro() {
    const { agora } = this;
    let algum = false;
    for (const r of this.rastro) if (r.ate > agora) { algum = true; break; }
    if (!algum && !this.riscado) return;
    const g = (this.riscos ??= this.cena.add.graphics().setDepth(-7.8)).clear();
    this.riscado = algum;
    for (let i = 0; i < RASTRO; i++) {
      const b = this.rastro[(this.proximoRastro + i) % RASTRO];
      const a = this.rastro[(this.proximoRastro + i + RASTRO - 1) % RASTRO];
      if (!i || b.solto || a.ate <= agora) continue;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const m = Math.hypot(dx, dy) || 1;
      const nx = (-dy / m) * 3;
      const ny = (dx / m) * 2;
      g.lineStyle(1, 0xd8f2ff, Math.min(0.75, (a.ate - agora) * 1.3));
      g.lineBetween(a.x + nx, a.y + ny, b.x + nx, b.y + ny).lineBetween(a.x - nx, a.y - ny, b.x - nx, b.y - ny);
    }
  }
}

/** Quanto do empurrão de fora vale: a soma de todos nunca passa do teto. */
export const conterEmpurrao = (vx, vy) => Math.min(1, GELO.empurrao / (Math.hypot(vx, vy) || 1));
