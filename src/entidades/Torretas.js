import { INIMIGOS } from '../dados/inimigos.js';
import { tocar } from '../sistemas/som.js';

const { rua: RUA } = INIMIGOS.automato.eixos;
const { maximo: MAXIMO, tiro: { meia: MEIA } } = INIMIGOS.torreta;
const RAIZ = Math.SQRT1_2;
const LINHAS = [[[1, 0], [-1, 0], [0, 1], [0, -1]], [[RAIZ, RAIZ], [-RAIZ, -RAIZ], [RAIZ, -RAIZ], [-RAIZ, RAIZ]]]; // cruz e xis
const BOCA = 12; // a linha começa na ponta do cano
const MUDOU = 60; // andou mais que isto de uma vez: a Horda a trouxe de longe, e ela procura chão outra vez
const FORA = [326, 186]; // daqui em diante ela não está à vista
const PASSOS = [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]]; // o chão debaixo dela inteira
const EMENDA = [32, 27]; // o desenho do tiro se repete a cada tantos px; na diagonal, a cada tantos de cada lado, um por cima do outro para não abrir falha
const PEDACOS_DE_TIRO = 76; // dois tiros de elite ao mesmo tempo, com folga
const GIRA = 0.24; // segundos em que os canos passam da cruz para o xis, ou de volta

const nomes = (nome, n) => ['', '_e'].map((fim) => Array.from({ length: n }, (_, i) => `torreta_${nome}${i}${fim}`));
// O primeiro de cada par é com os canos em cruz; o segundo, em xis.
const PARADA = [nomes('', 4), nomes('xis_', 4)];
const CARREGA = [nomes('carrega_', 4), nomes('xis_carrega_', 4)];
const ATIRA = [nomes('atira_', 3), nomes('xis_atira_', 3)];
const VIRA = nomes('gira_', 3);
const TIRO = [nomes('tiro_', 3)[0], nomes('tirox_', 3)[0]];

/**
 * As Torretas. Plantadas no meio de uma rua dos autômatos, atiram em cruz e depois em xis. O tiro fere você e, muito mais, a horda.
 * Modos: 1 mira, com as linhas no chão, 2 atirou, 5 se monta no chão.
 */
export class Torretas {
  constructor(horda) {
    const { cena } = horda;
    this.horda = horda;
    this.comum = false;
    this.semMirar = 0;
    this.mirando = 0;
    this.alvos = [];
    this.lugar = { x: 0, y: 0 };
    this.claroes = Array.from({ length: MAXIMO * 2 }, () => ({ x: 0, y: 0, vez: 0, longe: 0, t: -1, dura: 1 }));
    this.proximo = 0;
    this.pedacos = null; // o desenho dos tiros: só existe depois que a primeira torreta aparece
    this.usados = 0;
    this.disparar = this.disparar.bind(this);
  }

  avancar(dt) {
    if (this.semMirar > 0) this.semMirar -= dt;
    let n = 0;
    for (const e of this.horda.vivos) if (e.vivo && e.modulo === this && e.modo === 1) n++;
    this.mirando = n;
    for (const c of this.claroes) if (c.t >= 0 && (c.t += dt) >= c.dura) c.t = -1;
  }

  mover(e, dt, dist) {
    if (!e.plantada || Math.abs(e.x - e.postoX) + Math.abs(e.y - e.postoY) > MUDOU) { this.plantar(e); return -1; }
    e.postoX = e.x;
    e.postoY = e.y;
    e.espera -= dt;
    if (!e.modo) { if (e.espera <= 0 && this.podeMirar(e, dist)) this.mirar(e); return -1; }
    if (e.espera > 0) return -1;
    if (e.modo === 1) { if (e.espera < -0.1) this.atirar(e); return -1; } // apagaram as linhas: ela atira mesmo assim
    e.espera = e.modo === 5 ? 0.3 : e.elite ? e.tipo.tiro.descansaElite : e.tipo.tiro.descansa;
    e.modo = 0;
    return -1;
  }

  // O lugar

  /** Procura o meio de uma rua, em chão que nunca alaga, fora das esteiras e longe de você. A que vem se mostrar já nasce à vista. */
  plantar(e) {
    const { jogador } = this.horda.cena;
    const { posto } = e.tipo;
    this.pedacos ??= Array.from({ length: PEDACOS_DE_TIRO }, () => this.horda.cena.add.image(0, 0, 'arte', TIRO[0][0]).setDepth(17.45).setVisible(false)); // por cima da horda, por baixo dos avisos
    this.largar(e);
    if (e.estreia || e.pertinho) {
      const a = e.aonde ?? Math.atan2(jogador.dir.y, jogador.dir.x || jogador.olhar);
      e.x = jogador.x + Math.cos(a) * posto.perto;
      e.y = jogador.y + Math.sin(a) * posto.perto;
    }
    const p = this.acharLugar(e, posto);
    e.x = p.x;
    e.y = p.y;
    Object.assign(e, { plantada: true, pertinho: false, aonde: null, postoX: e.x, postoY: e.y, modo: 5, espera: posto.monta, manso: posto.monta, vez: 0, atirou: false, kx: 0, ky: 0 });
  }

  acharLugar(e, posto) {
    const p = this.lugar;
    const fora = this.fora(e.x, e.y);
    const rx = Math.round(e.x / RUA) * RUA;
    const ry = Math.round(e.y / RUA) * RUA;
    // Se ela vinha de fora da tela, continua de fora; se não houver onde, qualquer lugar serve.
    for (const soFora of fora ? [true, false] : [false]) {
      for (let n = 0; n <= posto.procura; n++) {
        let melhor = Infinity;
        for (let j = -n; j <= n; j++) {
          for (let i = -n; i <= n; i += Math.abs(j) === n ? 1 : 2 * n) {
            const x = rx + i * RUA;
            const y = ry + j * RUA;
            const d = Math.hypot(x - e.x, y - e.y);
            if (d >= melhor || (soFora && !this.fora(x, y)) || !this.serve(x, y, e, posto)) continue;
            melhor = d;
            p.x = x;
            p.y = y;
          }
        }
        if (melhor < Infinity) return p;
      }
    }
    p.x = rx;
    p.y = ry;
    return p;
  }

  fora(x, y) { const { jogador } = this.horda.cena; return Math.abs(x - jogador.x) > FORA[0] || Math.abs(y - jogador.y) > FORA[1]; }

  serve(x, y, e, posto) {
    const { jogador, mare, esteiras } = this.horda.cena;
    if (Math.hypot(x - jogador.x, y - jogador.y) < posto.de) return false;
    for (const [i, j] of PASSOS) if (mare?.ativa && mare.vaiAlagar(x + i, y + j) || esteiras?.em(x + i, y + j)) return false;
    for (const o of this.horda.vivos) if (o !== e && o.vivo && o.modulo === this && o.plantada && Math.hypot(o.x - x, o.y - y) < posto.entre) return false;
    return true;
  }

  // O tiro

  podeMirar(e, dist) {
    const { acende, juntas } = e.tipo.tiro;
    return dist < acende && this.mirando < juntas && this.semMirar <= 0 && !(e.tonto > 0) && !e.foraDoTempo;
  }

  mirar(e) {
    const { cena } = this.horda;
    const { aviso, ativo, longe, longeElite, dano, entre } = e.tipo.tiro;
    const ate = e.elite ? longeElite : longe;
    this.semMirar = entre;
    this.mirando++;
    e.modo = 1;
    e.espera = aviso;
    LINHAS[e.vez].forEach(([ux, uy], i) => cena.perigos.criar({
      forma: 'faixa', x: e.x + ux * BOCA, y: e.y + uy * BOCA, x2: e.x + ux * ate, y2: e.y + uy * ate, largura: MEIA * 2,
      aviso, ativo, dano: (e.dano * dano) / e.tipo.dano, causa: e.tipo, dono: e, fraca: true, aoDisparar: i ? null : this.disparar,
    }));
    tocar('torretaMira', e);
  }

  disparar({ dono: e }) { if (e.vivo && e.modo === 1) this.atirar(e); }

  atirar(e) {
    const { cena } = this.horda;
    const { clarao, longe, longeElite } = e.tipo.tiro;
    const ate = e.elite ? longeElite : longe;
    const { vez } = e;
    e.modo = 2;
    e.espera = clarao;
    e.vez = 1 - vez;
    e.atirou = true;
    Object.assign(this.claroes[this.proximo], { x: e.x, y: e.y, vez, longe: ate, t: 0, dura: clarao });
    this.proximo = (this.proximo + 1) % this.claroes.length;
    tocar('torretaAtira', e);
    this.varrer(e, vez, ate);
    if (Math.abs(e.x - cena.jogador.x) < FORA[0] && Math.abs(e.y - cena.jogador.y) < FORA[1]) cena.efeitos.tremer(1.2, 90);
  }

  /** Metade da vida de cada um que está nas linhas; elites e a prensa sentem menos, e os barris acendem. */
  varrer(e, vez, ate) {
    const { horda, alvos } = this;
    const { cena } = horda;
    const { parte, noForte } = e.tipo.tiro;
    // Primeiro anota, depois fere: ferir pode chamar outra busca.
    alvos.length = 0;
    for (const o of horda.vivos) {
      if (o === e || !o.vivo || o.tipo.chefe || o.suspenso || o.intocavel) continue;
      let dx = o.x - e.x;
      let dy = o.y - e.y;
      if (vez) { const a = (dx + dy) * RAIZ; dy = (dy - dx) * RAIZ; dx = a; } // girado, o xis é uma cruz
      const largo = MEIA + o.raio;
      if ((Math.abs(dy) <= largo && Math.abs(dx) <= ate) || (Math.abs(dx) <= largo && Math.abs(dy) <= ate)) alvos.push(o);
    }
    for (const o of alvos) {
      if (!o.vivo) continue;
      if (o.modulo === horda.barris) horda.barris.acender(o, o.tipo.pavio.cadeia, true);
      else cena.danificar(o, o.vidaMax * (o.elite || o.tipo.raro ? noForte : parte), 'torreta', e.x, e.y, 40, true);
    }
  }

  // O que a Horda chama

  /** Presa ou erguida no meio da mira: as linhas somem, e a vez não passa. */
  largar(e) {
    if (e.modo !== 1) return;
    this.horda.cena.perigos.apagarDe(e);
    e.modo = 0;
    e.espera = e.tipo.tiro.descansa;
  }

  quadro(e) {
    const v = e.elite ? 1 : 0;
    const { aviso, clarao, descansa } = e.tipo.tiro;
    if (e.modo === 1) return CARREGA[e.vez][v][Math.max(0, Math.min(3, Math.floor((1 - e.espera / aviso) * 4)))];
    if (e.modo === 2) return ATIRA[1 - e.vez][v][Math.max(0, Math.min(2, Math.floor((1 - e.espera / clarao) * 3)))]; // a vez já passou
    const virando = e.modo || e.elite || !e.atirou ? 1 : (descansa - e.espera) / GIRA;
    if (virando < 1) { const i = Math.floor(Math.max(0, virando) * 3); return VIRA[v][e.vez ? i : 2 - i]; }
    return PARADA[e.vez][v][Math.floor(e.fase) & 3];
  }

  /** Traz até "quantas" para perto de você, em volta: as que ficaram longe mudam de lugar, e só depois vêm outras. */
  cercar(quantas) {
    const { cena, vivos } = this.horda;
    const { jogador } = cena;
    const giro = Math.random() * Math.PI * 2;
    let n = 0;
    const longe = [];
    for (const e of vivos) if (e.vivo && e.modulo === this) { if (this.fora(e.x, e.y)) longe.push(e); else n++; }
    for (; n < quantas; n++) {
      const a = giro + (n / quantas) * Math.PI * 2;
      const e = longe.pop() ?? (this.horda.cabe('torreta') ? cena.surgir('torreta', 1, { x: jogador.x + Math.cos(a) * 150, y: jogador.y + Math.sin(a) * 150 }) : null);
      if (!e) return n;
      Object.assign(e, { plantada: false, pertinho: true, aonde: a });
    }
    return n;
  }

  limpar() {
    for (const c of this.claroes) c.t = -1;
    this.semMirar = 0;
    this.desenharTiros();
  }

  desenhar() {
    for (const e of this.horda.vivos) {
      if (!e.vivo || e.modulo !== this) continue;
      if (e.modo === 5) e.sprite.setScale(e.escala, e.escala * Math.max(0.15, Math.min(1, 1.1 - e.espera / e.tipo.posto.monta)));
      else if (e.sprite.scaleY !== e.escala && !(e.amassa > 0)) e.sprite.setScale(e.escala);
    }
    this.desenharTiros();
  }

  desenharTiros() {
    const antes = this.usados;
    this.usados = 0;
    for (const c of this.claroes) if (c.t >= 0) this.clarear(c);
    for (let i = this.usados; i < antes; i++) this.pedacos[i].setVisible(false);
  }

  /** O tiro inteiro de uma vez, dos canos até a ponta das linhas, afinando até virar brasa. */
  clarear({ x, y, vez, longe, t, dura }) {
    const quadro = TIRO[vez][Math.min(2, Math.floor((t / dura) * 3))];
    const passo = vez ? EMENDA[1] / RAIZ : EMENDA[0];
    for (const [ux, uy] of LINHAS[vez]) {
      for (let d = BOCA + passo / 2; d < longe; d += passo) {
        if (this.usados >= PEDACOS_DE_TIRO) return;
        this.pedacos[this.usados++].setFrame(quadro).setPosition(Math.round(x + ux * d), Math.round(y + uy * d)).setRotation(vez || ux ? 0 : Math.PI / 2).setFlipX(vez ? ux * uy < 0 : ux < 0).setVisible(true);
      }
    }
  }
}
