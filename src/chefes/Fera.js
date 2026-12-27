import { Chefe } from './Chefe.js';
import { nomesDaPose } from '../arte/chefes.js';
import { saidaSeca } from '../sistemas/saidaSeca.js';

const LEVANTAR = 0.6; // respiro entre levantar e o próximo ataque

/** Base das feras das Geleiras: golpes marcados para depois, pressa no fim da luta e o tombo que você provoca. */
export class Fera extends Chefe {
  constructor(cena, id, opcoes) {
    super(cena, id, opcoes);
    this.agenda = []; // golpes que só miram depois: { falta, faz }
    this.tombada = 0; // segundos no chão, levando mais dano
    this.etapa = 0; // quantas das "fases" da ficha já passaram
  }

  /** Atacar e esperar usam o relógio dos perigos, para o golpe marcado cair junto com o aviso. */
  avancar(dt) {
    const { pressa } = this.dados;
    this.andamento.descanso = this.parteDaVida < pressa.vida ? pressa.descanso : 1;
    if (this.tombada > 0 && (this.tombada -= dt) <= 0) this.levantar();
    super.avancar(dt);
    if (this.dados.manso) this.e.manso = this.tombada > 0 || this.avisando ? 1 : 0;
    if (this.chegando > 0) { this.agenda.length = 0; return; } // foi buscar você: o que faltava se perde
    for (const a of this.agenda) a.falta -= dt;
    while (this.agenda[0]?.falta <= 0) this.agenda.shift().faz();
  }

  /** Há aviso dele no chão que ainda não disparou? Chefe com "manso" na ficha não fere no corpo durante esse tempo. */
  get avisando() {
    for (const p of this.cena.perigos.lista) if (p.dono === this && !p.disparou) return true;
    return false;
  }

  /** A vida passou de uma das "fases" da ficha, que são { vida, titulo, texto }? Avisa na faixa e devolve true só nesse quadro. */
  virarEtapa() {
    const { fases } = this.dados;
    const antes = this.etapa;
    while (fases[this.etapa] && this.parteDaVida <= fases[this.etapa].vida) this.etapa++;
    if (this.etapa === antes) return false;
    const { titulo, texto } = fases[this.etapa - 1];
    this.cena.mundo?.avisar(titulo, texto, 0xffd35c, 3);
    return true;
  }

  /** Guarda um golpe para daqui a "falta" segundos, sempre na ordem em que vão acontecer. */
  marcar(falta, faz) {
    this.agenda.push({ falta, faz });
    this.agenda.sort((a, b) => a.falta - b.falta);
  }

  /**
   * Põe no chão a primeira forma do golpe que deixa você sair a pé, por chão seco, mesmo que a lava suba no meio.
   * A última é a menor de todas e fica de qualquer jeito.
   */
  comSaida(formas) {
    const { perigos } = this.cena;
    for (let i = 0; i < formas.length; i++) {
      const antes = perigos.lista.length;
      formas[i]();
      if (i === formas.length - 1 || this.temSaida()) return i;
      perigos.lista.length = antes;
    }
    return -1;
  }

  temSaida() { return saidaSeca(this.cena.jogador, this.cena.perigos.lista, this.cena.mare); }

  livre() { return !this.agenda.length && this.tombada <= 0 && this.limpo; }

  /** Termina o golpe antes de ir atrás de você. Caída, não vai: quem derrubou aproveita. */
  surgirPerto(dx, dy) { return this.ocupado <= 0 && super.surgirPerto(dx, dy); }

  /** O truque da luta deu certo. */
  tombar({ tempo, fragil, cabeca = null }) {
    if (this.cena.estado?.feitos) this.cena.estado.feitos.tombos++;
    const { e, cena } = this;
    this.arranque = null;
    this.agenda.length = 0;
    this.tombada = tempo;
    this.ocupado = tempo;
    this.tempoDePose = 0;
    e.manso = tempo; // no chão, encostar nela não fere
    e.cabeca = cabeca; // onde as estrelas giram enquanto ela está deitada
    cena.horda.fragilizar?.(e, tempo, fragil);
    cena.efeitos.tremer(4, 320);
    cena.efeitos.congelar(70);
    cena.efeitos.luz.explode(18, e.x, e.y - 20);
  }

  levantar() {
    this.tombada = 0;
    this.e.manso = 0;
    this.e.cabeca = null;
    this.ocupado = 0;
    this.espera = LEVANTAR;
  }

  /** Nome da pose em que ela fica enquanto está no chão. */
  get poseTombada() { return this.dados.tombo; }

  quadroDoAtaque() {
    if (this.tombada <= 0) return super.quadroDoAtaque();
    const pose = (this.poses.tombo ??= nomesDaPose(this.id, this.poseTombada) ?? nomesDaPose(this.id, this.dados.poseLivre));
    return pose[Math.floor(this.tempoDePose * 4) % pose.length];
  }

  /** Comuns sob um golpe da fera perdem uma parte da vida. Elites e chefes, não. */
  ferirComuns(parte, fonte, x, y, busca) {
    const { cena } = this;
    busca((o) => { if (!o.elite && !o.tipo.chefe) cena.danificar(o, o.vidaMax * parte, fonte, x, y, 60, true); });
  }

  cair() {
    this.agenda.length = 0;
    this.tombada = 0;
    super.cair();
  }
}
