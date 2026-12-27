import { serie } from '../dados/visual.js';
import { tocar } from '../sistemas/som.js';

const TOMBA = 3; const CORRE = 2; // os modos. O 0 é de escudo erguido
const LEMBRA = 5; // de quantos ataques diferentes ele se lembra ao mesmo tempo
const TRONCO = 8;
const BRASA = [0xfff0a0, 0xffb02e, 0xf0601c];
const CARVAO = [0x8b8791, 0x5d5a6b, 0xffb02e];
const RESPINGO = { a_cada: 0.1, faiscas: 8, batidas: 2 }; // o que a horda inteira solta de luz e de som neste tempo

const DESENHADOS = 6; // rebites que o desenho tem: o elite, com mais acertos, os acende mais devagar
const QUADROS = ['', '_e'].map((fim) => {
  const poses = (nome, n) => serie(nome, n).map((q) => q + fim);
  return {
    // Um jogo de poses para cada rebite aceso
    anda: Array.from({ length: DESENHADOS }, (_, n) => poses(n ? `cinza_r${n}_` : 'cinza_', 8)),
    golpe: Array.from({ length: DESENHADOS }, (_, n) => poses(n ? `cinza_r${n}_golpe_` : 'cinza_golpe_', 5)),
    nu: poses('cinza_nu_', 8), nuGolpe: poses('cinza_nu_golpe_', 5), quebra: poses('cinza_quebra_', 4),
  };
});

/**
 * Os Cavaleiros de Cinza. O escudo não olha a força nem o lado do golpe: conta acertos, e cada um acende um rebite.
 * Com todos acesos ele se parte, o Cavaleiro tomba e depois corre, frágil. Quem bate forte e devagar também o abre: ver "forte" e "pesado" na ficha.
 */
export class Cinzas {
  constructor(horda) {
    this.horda = horda;
    this.gasto = 0; // quanto o escudo segurou no último "receber"
    this.relogio = 0; // anda até no Tempo Parado, senão ali cada ataque contaria uma vez só
    this.estilhacos = []; // escudos de elite que estouram no próximo quadro
    this.alvos = [];
    this.guardarAlvo = (e) => { if (!e.tipo.chefe && e.modulo !== this) this.alvos.push(e); };
    this.janela = 0;
    this.faiscas = 0;
    this.batidas = 0;
  }

  nascer(e) {
    const { acertos, elite } = e.tipo.rebites;
    e.rebites = e.rebitesMax = e.elite ? elite : acertos;
    const m = (e.memoria ??= { de: Array(LEMBRA).fill(null), t: new Float64Array(LEMBRA), vez: 0 });
    m.de.fill(null);
  }

  /** O mesmo ataque, no mesmo instante, é um acerto só. */
  repetido(e, fonte) {
    const { memoria: m } = e;
    const { instante } = e.tipo.rebites;
    for (let i = 0; i < LEMBRA; i++) {
      if (m.de[i] !== fonte) continue;
      if (this.relogio - m.t[i] < instante) return true;
      m.t[i] = this.relogio;
      return false;
    }
    m.de[m.vez] = fonte;
    m.t[m.vez] = this.relogio;
    m.vez = (m.vez + 1) % LEMBRA;
    return false;
  }

  /** Quantos rebites um golpe acende. */
  vale(e, valor) {
    const r = e.tipo.rebites;
    return valor >= e.vidaMax * r.pesado ? r.valePesado : valor >= e.vidaMax * r.forte ? r.vale : 1;
  }

  /**
   * Devolve o que chega à vida. O golpe que quebra o escudo passa inteiro; sem ele, tudo dói mais.
   * Roda dentro de danificar: não pode ferir ninguém nem procurar na horda.
   */
  receber(e, valor, fonte) {
    this.gasto = 0;
    if (!(e.rebites > 0)) return valor * (1 + e.tipo.rebites.fragil);
    if (this.repetido(e, fonte)) return 0;
    const acende = Math.min(e.rebites, this.vale(e, valor));
    e.rebites -= acende;
    if (e.rebites <= 0) { this.quebrar(e); return valor; }
    this.gasto = Math.min(valor, (e.vidaMax * acende) / e.rebitesMax); // para o resumo da subida: abrir um escudo vale uma vida dele
    e.segurou = this.relogio;
    this.segurar(e);
    return 0;
  }

  segurar(e) {
    const { cena } = this.horda;
    const aceso = 1 - e.rebites / e.rebitesMax;
    if (this.batidas < RESPINGO.batidas) { this.batidas++; tocar('cinzaRebite', { x: e.x, y: e.y, tom: 0.9 + 0.5 * aceso }); }
    if (this.faiscas >= RESPINGO.faiscas) return;
    this.faiscas += 2;
    for (let i = 0; i < 2; i++) cena.efeitos.impacto?.lascar(BRASA, e.x + (e.sprite.flipX ? -9 : 9), e.y - TRONCO, 80, 0, -30, 1);
  }

  /** O escudo se parte. Também vale para o que quebra broquéis de uma vez. */
  quebrar(e) {
    if (e.quebrado || !e.rebitesMax) return false;
    const r = e.tipo.rebites;
    const { cena } = this.horda;
    Object.assign(e, { rebites: 0, quebrado: true, modo: TOMBA, espera: r.tomba, manso: r.tomba, preso: 0, gelo: false, estilhaco: 0, kx: 0, ky: 0 });
    if (e.marcha > 0) { e.marcha = 0; e.atravessa = false; }
    for (let i = 0; i < 7; i++) cena.efeitos.impacto?.lascar(i % 2 ? CARVAO : BRASA, e.x + (e.sprite.flipX ? -9 : 9), e.y - TRONCO, 110, 0, -20, 1);
    if (e.elite) this.estilhacos.push({ x: e.x, y: e.y, ...r.estilhaca });
    tocar('cinzaQuebra', e);
    return true;
  }

  avancar(dt) {
    this.relogio += dt;
    if ((this.janela -= dt) <= 0) { this.janela = RESPINGO.a_cada; this.faiscas = this.batidas = 0; }
    if (!this.estilhacos.length) return;
    const { cena } = this.horda;
    for (const s of this.estilhacos) {
      this.alvos.length = 0;
      this.horda.noCirculo(s.x, s.y, s.raio, this.guardarAlvo);
      for (const o of this.alvos) if (o.vivo && !this.horda.centelhas.acender(o, 1)) cena.danificar(o, o.vidaMax * s.parte, 'centelha', s.x, s.y, 140, true);
      cena.efeitos.anim('centelha_estoura', 6, s.x, s.y, { escala: s.raio / 34, duracao: 0.4, camada: 12.2, eco: false });
      cena.efeitos.tremer(2, 140);
    }
    this.estilhacos.length = 0;
  }

  /** Um quadro de um deles. Devolve quanto do passo comum ele dá, ou -1 parado. */
  mover(e, dt) {
    const r = e.tipo.rebites;
    if (e.modo === TOMBA) {
      if ((e.espera -= dt) > 0) return -1;
      e.modo = CORRE;
      e.firmeza = e.estreia ? 1 : r.solto;
    }
    return e.modo === CORRE ? (e.elite ? r.correElite : r.corre) / e.tipo.velocidade : 1;
  }

  /** Preso no meio do tombo, ele termina de tombar depois. */
  largar() {}

  quadro(e) {
    const q = QUADROS[e.elite ? 1 : 0];
    if (e.modo === TOMBA) return q.quebra[Math.max(0, Math.min(3, Math.floor((1 - e.espera / e.tipo.rebites.tomba) * 4)))];
    const golpe = Math.floor(e.fase * 0.7) % 5;
    const passo = Math.floor(e.fase) % 8;
    if (e.modo === CORRE) return e.perto ? q.nuGolpe[golpe] : q.nu[passo];
    const n = Math.floor(DESENHADOS * (1 - e.rebites / e.rebitesMax));
    return e.perto ? q.golpe[n][golpe] : q.anda[n][passo];
  }

  limpar() { this.estilhacos.length = 0; }

  desenhar() {}
}
