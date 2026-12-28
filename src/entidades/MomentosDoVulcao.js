import { INIMIGOS } from '../dados/inimigos.js';
import { ILHA, PONTE, RASTILHO } from '../dados/inimigosDoVulcao.js';
import { LAJE } from '../dados/lava.js';
import { manaDoNivel } from '../sistemas/niveis.js';
import { tocar } from '../sistemas/som.js';

/** O que faz parte só do Coração do Vulcão: a fila de Centelhas, a ponte que afunda e a ilha cercada. */
export const FAIXAS_DO_VULCAO = {
  ponte: ['Ponte de pedra', 'Atravesse: ela afunda atrás de você', 0x8fe4ff],
  ilha: ['Ilha cercada', 'Fique na ilha e passe pelos cantos, entre as filas', 0xffb02e],
  venceu: ['A ilha é sua', 'Os cristais também', 0xffd35c],
};
const PES = 6;
const TAU = Math.PI * 2;
const OLHA = 8; // de quantos em quantos px se olha o chão ao procurar a travessia
const LADOS = [[0, -1], [0, 1], [-1, 0], [1, 0]];
const RENOVA = 2.5; // enquanto há lava, a laje à sua frente nunca tem menos vida que isto

export class MomentosDoVulcao {
  constructor(momentos) {
    this.momentos = momentos;
    this.cena = momentos.cena;
    // Ponte
    this.via = null; // { x, y, ux, uy, longe }: por onde ela passa
    this.lajes = Array.from({ length: PONTE.lajes }, () => ({ x: 0, y: 0, em: 0, afunda: false }));
    this.quantas = 0;
    this.passou = 0; // até onde você já andou por ela, desde que a lava encheu
    this.fio = 0; // a próxima laje a ganhar um cristal
    this.semFio = 0;
    // Ilha
    this.cerco = 0; // segundos que ela ainda dura
    this.ondas = 0;
    this.semOnda = 0;
    this.chuva = 0; // cristais do prêmio que ainda vão cair
    this.semGota = 0;
    this.bichos = []; // quem ainda anda em fila
    this.fechada = 0; // segundos em que nada acerta o rastilho: ele tem de chegar perto para a cadeia ser vista
  }

  // Rastilho

  /** Uma fila que serpenteia de fora da tela até você. Estourar a primeira leva todas. */
  rastilho({ quantos = RASTILHO.quantos, faixa = false } = {}) {
    const { cena } = this;
    if (!cena.horda.abrirVagas(quantos)) return false;
    const { x, y, dir } = cena.jogador;
    // Sempre deitada: assim quase toda a fila cabe na tela quando estoura.
    const lado = dir.x || (Math.random() < 0.5 ? -1 : 1);
    const a = (Math.random() * 2 - 1) * RASTILHO.inclina + (lado < 0 ? Math.PI : 0);
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    for (let i = 0; i < quantos; i++) {
      const longe = RASTILHO.longe + i * RASTILHO.passo;
      const onda = Math.sin(i * RASTILHO.vira) * RASTILHO.onda;
      const e = this.emFila('centelha', x + ux * longe - uy * onda, y + uy * longe + ux * onda, -ux, -uy, RASTILHO.velocidade, longe - RASTILHO.solta);
      if (!e) break;
      e.intocavel = true;
    }
    this.fechada = (RASTILHO.longe - RASTILHO.abre) / RASTILHO.velocidade;
    if (faixa) this.momentos.avisar(INIMIGOS.centelha.faixa);
    return true;
  }

  /** Um deles anda reto, no passo da fila, por "reto" pixels. Depois é um comum. */
  emFila(id, x, y, vx, vy, velocidade, reto) {
    const e = this.cena.surgir(id, 1, { x, y });
    if (!e) return null;
    Object.assign(e, { velocidade, atravessa: true, marcha: Math.max(0.1, reto / velocidade), vx, vy, daCena: true });
    this.bichos.push(e);
    return e;
  }

  soltarFilas() {
    for (let i = this.bichos.length - 1; i >= 0; i--) {
      const e = this.bichos[i];
      if (e.vivo && e.daCena && e.marcha > 0) continue;
      if (e.vivo && e.daCena) this.liberar(e);
      this.bichos[i] = this.bichos[this.bichos.length - 1];
      this.bichos.pop();
    }
  }

  liberar(e) {
    if (!e.modo) e.intocavel = false;
    Object.assign(e, { daCena: false, marcha: 0, atravessa: false });
    e.velocidade = e.tipo.velocidade;
  }

  // Ponte

  /** A lava sobe, e lajes ligam a sua ilha à do outro lado. */
  ponte() {
    const { mare, mundo } = this.cena;
    if (!mare?.ativa || !mare.secar) return;
    if (this.via || mundo.evento?.pedras || mundo.agora?.id === 'erupcao') return false; // as pedras da Erupção usam as mesmas lajes
    if (!this.achar()) return false;
    const { via } = this;
    this.quantas = Math.min(PONTE.lajes, Math.ceil(via.longe / PONTE.passo) + 1);
    for (let i = 0; i < this.quantas; i++) {
      const l = this.lajes[i];
      l.em = (via.longe * i) / (this.quantas - 1);
      l.x = Math.round(via.x + via.ux * l.em);
      l.y = Math.round(via.y + via.uy * l.em);
      l.afunda = false;
      mare.secar(l.x, l.y, PONTE.raio, RENOVA + i * 0.1);
    }
    this.passou = -Infinity;
    this.fio = 0;
    this.semFio = 0;
    mare.forcar('cheia', PONTE.dura);
    this.subiu = false;
    this.premiarIlha();
    this.momentos.avisar(FAIXAS_DO_VULCAO.ponte);
    return true;
  }

  /** A travessia mais curta a partir de onde você está, de seco a seco. Para onde você já anda vale mais. */
  achar() {
    const { mare, jogador } = this.cena;
    const de = mare.secoPerto(jogador.x, jogador.y + PES, PONTE.procura, 16, true);
    if (!de) return false;
    let melhor = Infinity;
    for (let i = 0; i < PONTE.rumos; i++) {
      const a = (i / PONTE.rumos) * TAU;
      const ux = Math.cos(a);
      const uy = Math.sin(a);
      let sai = -1;
      for (let d = 0; d < PONTE.procura + PONTE.ate; d += OLHA) {
        const seco = mare.seco(de.x + ux * d, de.y + uy * d);
        if (sai < 0) { if (mare.vaiAlagar(de.x + ux * d, de.y + uy * d)) sai = d; if (d > PONTE.procura) break; continue; }
        if (d - sai > PONTE.ate) break;
        // Do outro lado tem de caber você, com folga
        if (!seco || !mare.seco(de.x + ux * (d + 40), de.y + uy * (d + 40)) || !mare.seco(de.x + ux * (d + 75), de.y + uy * (d + 75)) || !mare.seco(de.x + ux * (d + 48) - uy * 24, de.y + uy * (d + 48) + ux * 24) || !mare.seco(de.x + ux * (d + 48) + uy * 24, de.y + uy * (d + 48) - ux * 24)) continue;
        if (d - sai < PONTE.de) break;
        const nota = (d - sai) + sai * 0.6 - (ux * jogador.dir.x + uy * jogador.dir.y) * 60;
        if (nota < melhor) {
          melhor = nota;
          const comeca = Math.max(0, sai - PONTE.entra);
          this.via = { x: de.x + ux * comeca, y: de.y + uy * comeca, ux, uy, longe: d + PONTE.entra - comeca };
        }
        break;
      }
    }
    return melhor < Infinity;
  }

  /** O prêmio da ponte já espera na outra margem. */
  premiarIlha() {
    const { cena, via } = this;
    const valor = (manaDoNivel(cena.estado) * PONTE.barra * (1 - PONTE.naPonte)) / PONTE.cristais;
    const x = via.x + via.ux * (via.longe + 34);
    const y = via.y + via.uy * (via.longe + 34);
    for (let i = 0; i < PONTE.cristais; i++) {
      const a = (i / PONTE.cristais) * TAU;
      const r = i % 2 ? 22 : 11;
      cena.energia.soltar(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, valor);
    }
  }

  /** Quanto você já andou por ela, ou null se está fora dela. */
  naPonte() {
    const { via, cena: { jogador } } = this;
    const dx = jogador.x - via.x;
    const dy = jogador.y + PES - via.y;
    const em = dx * via.ux + dy * via.uy;
    return em > -PONTE.raio && em < via.longe + PONTE.raio && Math.abs(dy * via.ux - dx * via.uy) < PONTE.raio + 8 ? em : null;
  }

  /** As lajes à sua frente ficam enquanto houver lava. As de trás afundam, uma a uma, com o aviso delas. */
  sustentar(dt) {
    const { cena } = this;
    const { mare } = cena;
    const { via } = this;
    if (mare.fase === 'cheia') this.subiu = true;
    if (!mare.ativa || (this.subiu && mare.nivel <= 0) || (!this.subiu && mare.fase === 'baixa')) { this.via = null; return; } // a lava foi embora: as lajes acabam sozinhas
    const em = this.naPonte();
    if (em !== null) {
      if (this.subiu) this.passou = Math.max(this.passou, em); // com o chão seco, ir ver o caminho e voltar não gasta a ponte
      const { centelhas } = cena.horda;
      if (centelhas) centelhas.semInchar = Math.max(centelhas.semInchar, 0.3); // não há para onde desviar: ali, nenhuma incha
    }
    for (let i = 0; i < this.quantas; i++) {
      const l = this.lajes[i];
      if (l.afunda) continue;
      if (this.passou - l.em < PONTE.atras && this.passou < via.longe) { mare.renovar(l.x, l.y, RENOVA); continue; }
      l.afunda = true;
      mare.afundar(l.x, l.y);
      tocar('ponteAfunda', l);
    }
    if (this.fio < this.quantas - 1 && (this.semFio -= dt) <= 0) {
      const l = this.lajes[++this.fio];
      this.semFio = 0.09;
      if (this.fio < this.quantas - 1) cena.energia.soltar(l.x, l.y - 4, (manaDoNivel(cena.estado) * PONTE.barra * PONTE.naPonte) / (this.quantas - 2));
    }
  }

  // Ilha

  /** A cheia dura mais, e filas de Centelhas vêm por cima dela, dos quatro lados. */
  ilha({ dura = ILHA.dura } = {}) {
    if (this.cerco > 0 || this.via) return false;
    const { mare } = this.cena;
    if (mare?.ativa) mare.forcar('cheia', dura);
    this.cerco = dura + (mare?.ativa ? 0 : ILHA.espera);
    this.comLava = Boolean(mare?.ativa);
    this.ondas = 0;
    this.semOnda = this.comLava ? 0.3 : ILHA.espera;
    this.momentos.avisar(FAIXAS_DO_VULCAO.ilha);
    return true;
  }

  cercar(dt) {
    const { cena } = this;
    if (this.comLava && !this.ondas && cena.mare.fase !== 'cheia') { if (cena.mare.fase === 'aviso' || cena.mare.fase === 'sobe') return; } // eles só vêm com a lava no alto
    this.cerco -= dt;
    if (this.ondas < ILHA.ondas && (this.semOnda -= dt) <= 0) {
      const cabem = (ILHA.deitada + ILHA.dePe) * 2 + 2;
      if (cena.horda.abrirVagas(cabem)) { this.semOnda = ILHA.entre; this.enfileirar(this.ondas++); }
    }
    if (this.cerco > 0) return;
    this.cerco = 0;
    this.chuva = ILHA.cristais;
    this.semGota = 0;
    cena.curar?.(ILHA.cura);
    this.momentos.avisar(FAIXAS_DO_VULCAO.venceu);
    tocar('missao');
  }

  /** Uma fila de cada lado, de frente para você. Os cantos ficam livres. */
  enfileirar(onda) {
    const { cena } = this;
    const { x, y } = cena.jogador;
    for (const [lx, ly] of LADOS) {
      const n = ly ? ILHA.deitada : ILHA.dePe;
      const longe = ly ? ILHA.longe[1] : ILHA.longe[0];
      const cinza = ly && onda + 1 >= ILHA.cavaleiros && cena.horda.cabe('cinza');
      for (let i = 0; i < n; i++) {
        const t = (i - (n - 1) / 2) * ILHA.passo;
        this.emFila('centelha', x + lx * longe + ly * t, y + ly * longe + lx * t, -lx, -ly, ILHA.velocidade, longe - ILHA.solta);
      }
      if (cinza) this.emFila('cinza', x + lx * (longe + 26), y + ly * (longe + 26), -lx, -ly, ILHA.velocidade, longe - ILHA.solta);
    }
  }

  chover(dt) {
    if ((this.semGota -= dt) > 0) return;
    this.semGota = ILHA.cada;
    const { cena } = this;
    const i = --this.chuva;
    const a = i * 2.4;
    const r = 26 + (i % 4) * 14;
    const x = cena.jogador.x + Math.cos(a) * r;
    const y = cena.jogador.y + Math.sin(a) * r * 0.8;
    cena.energia.soltar(x, y, (manaDoNivel(cena.estado) * ILHA.barra) / ILHA.cristais);
    cena.efeitos.fagulhas?.('luz', 2, x, y, 45);
  }

  // O que o andar chama

  avancar(dt) {
    if (this.fechada > 0 && (this.fechada -= dt) <= 0) for (const e of this.bichos) if (!e.modo) e.intocavel = false;
    if (this.bichos.length) this.soltarFilas();
    if (this.via) this.sustentar(dt);
    if (this.cerco > 0) this.cercar(dt);
    if (this.chuva > 0) this.chover(dt);
  }

  /** O guardião chegou, ou a torre parou: nada novo começa. A ponte continua de pé até a lava baixar. */
  parar() {
    this.cerco = 0;
    this.ondas = 0;
  }

  limpar() {
    this.parar();
    this.via = null;
    this.fechada = 0;
    this.chuva = 0;
    for (const e of this.bichos) if (e.vivo && e.daCena) this.liberar(e);
    this.bichos.length = 0;
  }

  desenhar() {}
}
