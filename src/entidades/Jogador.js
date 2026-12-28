import { JOGADOR } from '../dados/jogador.js';
import { HEROIS } from '../dados/herois.js';
import { ESQUIVA } from '../dados/movimento.js';
import { gastarEscudo } from '../sistemas/reliquias.js';
import { quebrarFrenesi } from '../sistemas/frenesi.js';
import { EFEITOS } from '../dados/equipamentos.js';
import { RELIQUIAS } from '../dados/reliquias.js';
import { golpeNosEmblemas } from '../sistemas/emblemas.js';
import { contarGolpe, desviou, jaVisto, lembrarGolpe } from '../sistemas/tracos.js';
import { TRACOS } from '../dados/tracos.js';
import { contarEsquiva, contarFerida } from '../sistemas/conta.js';
import { deslizar, tocar } from '../sistemas/som.js';
import { passoNoFirme, passoNoGelo, topoNoGelo } from '../sistemas/gelo.js';
import { conterEmpurrao } from '../sistemas/chao.js';
import { TETO_POR_GOLPE } from '../dados/gelo.js';
import { Disparada } from './Disparada.js';
import { PEDRA, VIDA, barra } from '../cenas/pecas.js';

const PASSADA = 6.4; // pixels andados por quadro da corrida
const PATINADA = 11; // no gelo, cada passo leva mais longe
const PES = 6; // os pés ficam abaixo do centro do corpo
const ENTRE_FREADAS = 0.25;
const LASCAS = 0.24; // segundos que o leque de lascas fica na tela
const DESLIZA = 14; // abaixo desta velocidade, quem soltou tudo já parou
/** Golpes: os quadros que levam até a pose final, com 45 ms cada. */
const GOLPES = {
  corte_0: ['sobe_0', 'sobe_1', 'corte_0'],
  corte_1: ['desce_0', 'desce_1', 'corte_1'],
  baque: ['golpe_0', 'golpe_1', 'golpe_2'],
};

const avisarGolpe = (poderes, dano, evitado) => { for (const id in poderes) poderes[id].aoReceberGolpe(dano, evitado); };

export class Jogador {
  constructor(cena) {
    this.cena = cena;
    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.sobra = 0; // velocidade ganha no gelo que ainda resta no chão firme
    this.perde = 0;
    this.passo = 0; // velocidade do passo comum neste instante
    this.piso = 'firme';
    this.puxao = { x: 0, y: 0 }; // o que a água e as Ondinas pedem neste quadro
    this.levado = { x: 0, y: 0 }; // o que valeu no último, em px/s
    this.previsto = { x: 0, y: 0 };
    this.esperaFreada = 0;
    this.freada = null; // o leque de lascas de quem crava os pés
    this.idadeFreada = LASCAS;
    this.disparada = new Disparada(this);
    this.dir = { x: 0, y: 0 };
    this.olhar = 1;
    this.mira = 0; // segundos em que olha para o alvo, e não para onde corre
    this.alvoDaMira = 1;
    this.firme = false;
    this.invulneravel = 0;
    this.esquivando = 0;
    this.esperaEsquiva = 0;
    this.guardadas = this.maximoDeEsquivas; // esquivas prontas
    this.esperaFio = 0;
    this.rumo = { x: 1, y: 0 };
    this.andado = 0; // pixels percorridos no último quadro, sem contar a esquiva
    this.ferido = 0;
    this.poseDeMagia = 0;
    this.relogio = 0;
    this.pose = null;
    this.tempoPose = 0;
    this.idadePose = 0;
    this.passos = 0;
    this.passada = HEROIS[cena.estado.heroi]?.passada ?? PASSADA;
    this.sombra = cena.add.image(0, 0, 'arte', 'sombra').setDepth(8).setAlpha(0.45);
    this.sprite = cena.add.image(0, 0, cena.folha, cena.quadro('parada_0')).setDepth(20);
    this.barras = cena.add.graphics().setDepth(19.5); // acima da horda e da aura, atrás de Asahi
    this.aura = cena.add.image(0, 0, 'aura', 0).setDepth(19).setScale(1.3).setVisible(false);
    this.quadroAtual = 'parada_0';
    this.calarNaPausa(cena.events);
  }

  /** O som de deslizar é contínuo: com o jogo parado, ninguém o apagaria. */
  calarNaPausa(eventos) {
    if (!eventos?.on) return;
    const calar = () => deslizar(0);
    eventos.on('pause', calar);
    eventos.once('shutdown', () => { calar(); eventos.off('pause', calar); });
  }

  get parada() { return !this.dir.x && !this.dir.y; }

  /** Mostra uma pose de ataque por um instante. A pose vem sem o nome do herói: 'corte_0'. */
  posar(quadro, duracao, firme = false) {
    if (this.firme && this.tempoPose > 0 && !firme) return; // a martelada de Setsu vai até o fim
    this.firme = firme;
    // Repetir a mesma pose só a prolonga; assim um feixe não reinicia o golpe a cada quadro.
    if (this.pose !== quadro || this.tempoPose <= 0) this.idadePose = 0;
    this.pose = quadro;
    this.tempoPose = duracao;
  }

  /** Vira para um lado por um instante, mesmo correndo para o outro. */
  mirar(lado, duracao) {
    this.alvoDaMira = this.olhar = lado;
    this.mira = duracao;
  }

  /** De 0 a 1: quanto falta para esquivar de novo. */
  get cargaDaEsquiva() { return this.guardadas > 0 ? 1 : 1 - this.esperaEsquiva / this.cena.atributos.esquiva; }

  get maximoDeEsquivas() { return this.cena.atributos.esquivas ?? 1; }

  /** Ganha uma esquiva na hora. */
  devolverEsquiva() {
    this.guardadas = Math.min(this.maximoDeEsquivas, this.guardadas + 1);
    if (this.guardadas >= this.maximoDeEsquivas) this.esperaEsquiva = 0;
  }

  /** Desliza na direção do movimento, sem levar dano. */
  esquivar() {
    if (this.guardadas <= 0 || this.esquivando > 0) return false;
    this.rumo.x = this.parada ? this.olhar : this.dir.x;
    this.rumo.y = this.parada ? 0 : this.dir.y;
    this.esquivando = ESQUIVA.duracao;
    if (this.guardadas >= this.maximoDeEsquivas || this.esperaEsquiva <= 0) this.esperaEsquiva = this.cena.atributos.esquiva;
    this.guardadas--;
    contarEsquiva(this.cena.estado.conta);
    this.invulneravel = Math.max(this.invulneravel, ESQUIVA.invulneravel);
    this.rastro = 0;
    const { x, y } = this; // o lugar de partida: as Adagas-Farol podem levar quem luta para longe
    this.cena.reliquias.aoEsquivar(x, y);
    this.cena.dons?.aoEsquivar(x, y);
    const { marcha } = this.cena.estado.tracos;
    if (marcha) marcha.resta = TRACOS.marcha.dura;
    tocar('deslize');
    for (const id in this.cena.poderes) this.cena.poderes[id].aoEsquivar(x, y);
    return true;
  }

  /** O golpe chegou durante a esquiva: o tempo desacelera e a esquiva volta. */
  porUmFio(contato) {
    const d = ESQUIVA.fio;
    if (this.esquivando <= 0 || this.esperaFio > 0) return;
    if (contato && ESQUIVA.duracao - this.esquivando > d.contato) return;
    const { cena } = this;
    this.esperaFio = d.intervalo;
    this.devolverEsquiva();
    cena.estado.fios++;
    cena.desacelerar(d.lento, d.ritmo);
    cena.impulso = d.duracao;
    cena.efeitos.anim('anel_luz', 6, this.x, this.y, { escala: 1.4, duracao: 0.3, camada: 19 });
    tocar('porUmFio');
  }

  get noGelo() { return this.piso === 'gelo'; }

  /** Em esquiva, na Carga em Chamas ou num salto de Oito Ventos: blocos e o corpo da Serpente não seguram. */
  get passaPorCima() { const q = this.cena.especial; return this.esquivando > 0 || Boolean(q?.correndo || q?.salto); }

  /** Onde você estará em "t" segundos se continuar assim. Devolve sempre o mesmo objeto. */
  onde(t) {
    const p = this.previsto;
    const salto = Math.min(t, this.esquivando); // o resto da esquiva primeiro, depois o passo
    p.x = this.x + this.rumo.x * this.impulsoDaEsquiva * salto + (this.vx + this.levado.x) * (t - salto);
    p.y = this.y + this.rumo.y * this.impulsoDaEsquiva * salto + (this.vy + this.levado.y) * (t - salto);
    return p;
  }

  get impulsoDaEsquiva() { return this.esquivando > 0 ? (ESQUIVA.distancia * (1 + this.cena.estado.equipamento.longe)) / ESQUIVA.duracao : 0; }

  /** Empurrão de fora (água, Ondina), em px/s. Vale por um quadro, somado aos outros. */
  arrastar(vx, vy) { this.puxao.x += vx; this.puxao.y += vy; }

  /** Fim de esquiva, Carga ou salto: no gelo, você sai deslizando. "cheio" sai no topo; sem ele, no passo comum. */
  lancar(dx, dy, cheio = true) {
    const m = Math.hypot(dx, dy);
    if (!m) return;
    if (this.cena.chao?.em(this.x, this.y + PES) !== 'gelo') { this.sobra = 0; return; }
    const v = this.passo || (this.cena.atuais?.velocidade ?? this.cena.atributos.velocidade ?? 0);
    const s = cheio && !this.disparada.travada ? topoNoGelo(v) : v;
    this.vx = (dx / m) * s;
    this.vy = (dy / m) * s;
    this.sobra = s - v;
    this.perde = 0;
  }

  atropelar(e) { return this.disparada.atropelar(e); }

  /** Um passo pelo chão que há debaixo dos pés. */
  andar(dt, v) {
    if (this.noGelo) {
      const { vx, vy } = this;
      if (passoNoGelo(this, this.dir.x, this.dir.y, v, dt, this.disparada.travada)) this.cravar(vx, vy);
    } else passoNoFirme(this, this.dir.x, this.dir.y, v, dt);
    const f = conterEmpurrao(this.puxao.x, this.puxao.y);
    this.levado.x = this.puxao.x * f;
    this.levado.y = this.puxao.y * f;
    this.x += (this.vx + this.levado.x) * dt;
    this.y += (this.vy + this.levado.y) * dt;
    this.andado = Math.hypot(this.vx, this.vy) * dt;
  }

  /** Os pés cravam no gelo: raspada, lascas para onde você ia e pedaços no ar. */
  cravar(vx, vy) {
    if (this.esperaFreada > 0 || Math.hypot(vx, vy) < this.passo * 0.6) return;
    this.esperaFreada = ENTRE_FREADAS;
    this.idadeFreada = 0;
    this.freada ??= this.cena.add.image(0, 0, 'arte', 'lascas_0').setOrigin(0, 0.5).setDepth(20.3);
    const m = Math.hypot(vx, vy);
    this.freada.setPosition(Math.round(this.x + (vx / m) * 5), Math.round(this.y + PES + 2 + (vy / m) * 4)).setRotation(Math.atan2(vy, vx)).setVisible(true);
    this.cena.efeitos.pedacos.explode(6, this.x + (vx / m) * 8, this.y + PES);
    tocar('cravar');
  }

  /** O som e os riscos de quem patina. Fora do gelo, silencia uma vez só. */
  patinar(dt, v) {
    this.esperaFreada = Math.max(0, this.esperaFreada - dt);
    this.idadeFreada += dt;
    const s = Math.hypot(this.vx, this.vy);
    const patina = this.noGelo && s > DESLIZA;
    if (patina) {
      deslizar(s / topoNoGelo(v));
      if ((this.risco = (this.risco ?? 0) + s * dt) >= 5 || !this.patinando) { this.risco = 0; this.cena.chao.riscar?.(this.x, this.y + PES + 2, !this.patinando); }
    } else if (this.patinando) deslizar(0);
    this.patinando = patina;
    this.disparada.avancar(dt, this.noGelo, s, v);
  }

  avancar(dt, atributos, bonusVelocidade = 0) {
    this.relogio += dt;
    const v = atributos.velocidade * (1 + bonusVelocidade);
    this.passo = v;
    this.piso = this.cena.chao?.em(this.x, this.y + PES) ?? 'firme';
    if (this.guardadas < this.maximoDeEsquivas && (this.esperaEsquiva -= dt) <= 0) {
      this.guardadas++;
      this.esperaEsquiva = this.guardadas < this.maximoDeEsquivas ? this.cena.atributos.esquiva : 0;
    }
    this.esperaFio = Math.max(0, this.esperaFio - dt);
    this.andado = 0;
    if (this.esquivando > 0) {
      const t = Math.min(dt, this.esquivando);
      const passo = (ESQUIVA.distancia * (1 + this.cena.estado.equipamento.longe) / ESQUIVA.duracao) * t;
      this.x += this.rumo.x * passo;
      this.y += this.rumo.y * passo;
      this.esquivando -= t;
      if (this.esquivando <= 0) this.lancar(this.rumo.x, this.rumo.y);
      if ((this.rastro -= t) <= 0) { this.rastro = 0.045; this.cena.efeitos.imagem(this.x, this.y, 0xb8d8ff, { espelhar: this.olhar < 0, alfa: 0.55, duracao: 0.2 }); }
    } else this.andar(dt, v);
    this.puxao.x = 0;
    this.puxao.y = 0;
    this.patinar(dt, v);
    this.tempoPose = Math.max(0, this.tempoPose - dt);
    this.idadePose += dt;
    const antes = Math.floor(this.passos / 4);
    if (!this.noGelo || !this.parada) this.passos += this.andado / (this.noGelo ? PATINADA : this.passada);
    if (Math.floor(this.passos / 4) > antes) tocar(this.noGelo ? 'passo_gelo' : this.cena.mare?.ativa && this.cena.mare.vaiAlagar(this.x, this.y) ? 'passo_quente' : `passo_${this.cena.mundo?.andar.id}`); // dois pés por volta de 8 quadros
    if (this.dir.x) this.olhar = Math.sign(this.dir.x);
    else if (this.patinando && this.parada && Math.abs(this.vx) > 20) this.olhar = Math.sign(this.vx); // ninguém patina de costas
    if (this.mira > 0) { this.mira -= dt; this.olhar = this.alvoDaMira; }
    this.invulneravel = Math.max(0, this.invulneravel - dt);
    this.ferido = Math.max(0, this.ferido - dt);
    this.poseDeMagia = Math.max(0, this.poseDeMagia - dt);
  }

  quadroDaPose() {
    if (this.pose === 'carga_0') return `carga_${Math.floor(this.relogio * 9) % 4}`;
    const golpe = GOLPES[this.pose];
    return golpe ? golpe[Math.min(golpe.length - 1, Math.floor(this.idadePose / 0.045))] : this.pose;
  }

  /** Respira e pisca de vez em quando. */
  quadroParada() {
    const q = Math.floor(this.relogio * 6) % 6;
    return q === 5 && Math.floor(this.relogio) % 3 === 0 ? 'pisca_0' : `parada_${q}`;
  }

  desenhar() {
    let quadro;
    if (this.poseDeMagia > 0) quadro = `magia_${Math.min(3, Math.floor(Math.max(0, 0.36 - this.poseDeMagia) / 0.08))}`;
    else if (this.ferido > 0.3) quadro = `dano_${this.ferido > 0.4 ? 0 : 1}`;
    else if (this.esquivando > 0) quadro = `desliza_${Math.floor(this.relogio * 16) % 2}`;
    else if (this.tempoPose > 0) quadro = this.quadroDaPose();
    else if (this.patinando && (this.parada || this.idadeFreada < 0.12)) quadro = `desliza_${Math.floor(this.relogio * 6) % 2}`;
    else if (!this.parada) quadro = `corre_${Math.floor(this.passos) % 8}`;
    else quadro = this.quadroParada();
    const x = Math.round(this.x);
    const y = Math.round(this.y);
    this.quadroAtual = quadro;
    this.desenharGelo(x, y);
    const desperta = this.cena.estado.despertar.ativo;
    if (desperta > 0) quadro += '_d';
    // Nos últimos 2 segundos a aura pisca, para avisar que vai acabar.
    this.aura.setVisible(desperta > 0 && (desperta > 2 || Math.floor(this.relogio * 10) % 2 === 0))
      .setFrame(Math.floor(this.relogio * 12) % 4).setPosition(x, y - 16).setTint(this.cena.corDaAura);
    this.sprite.setFrame(this.cena.quadro(quadro)).setPosition(x, y - 6).setFlipX(this.olhar < 0);
    this.sprite.setAlpha(this.ferido > 0 && Math.floor(this.relogio * 20) % 2 ? 0.45 : 1);
    this.sombra.setPosition(x - this.olhar, y + 8);
    this.desenharBarras(x, y);
  }

  desenharGelo(x, y) {
    this.disparada.desenhar(x, y);
    if (!this.freada?.visible) return;
    if (this.idadeFreada >= LASCAS) this.freada.setVisible(false);
    else this.freada.setFrame(`lascas_${Math.min(3, Math.floor((this.idadeFreada / LASCAS) * 4))}`);
  }

  /** Quem cai deixa de patinar: o som e as faíscas param junto. */
  largarOGelo() {
    deslizar(0);
    this.patinando = false;
    this.disparada.apagar();
    this.freada?.setVisible(false);
  }

  /** Vida e esquiva embaixo de Asahi, para ninguém precisar tirar o olho dela. */
  desenharBarras(x, y) {
    const { estado, atributos, morrendo } = this.cena;
    const g = this.barras.clear();
    if (morrendo >= 0) return;
    const parte = estado.vida / atributos.vidaMax;
    const [cor, luz] = parte <= 0.3 && Math.floor(this.relogio * 5) % 2 ? VIDA.aviso : VIDA.cheia;
    barra(g, x - 20, y + 15, 40, 4, parte, cor, luz);
    const pronta = this.cargaDaEsquiva;
    barra(g, x - 20, y + 21, 40, 2, pronta, pronta >= 1 ? PEDRA.ouro : PEDRA.pedra, pronta >= 1 ? PEDRA.brilho : PEDRA.clara);
  }

  /** Devolve true se o golpe entrou. "causa" aparece na tela de fim; "contato" é encostar em inimigo comum. */
  ferir(dano, causa, contato = false) {
    const { estado, efeitos } = this.cena;
    if (estado.vida > 0 && this.cena.especial?.aparar?.()) return false;
    if (estado.vida > 0 && this.esquivando > 0) { this.porUmFio(contato); avisarGolpe(this.cena.poderes, dano, true); }
    if (this.invulneravel > 0 || estado.vida <= 0) return false;
    avisarGolpe(this.cena.poderes, dano, false);
    if (gastarEscudo(estado.reliquias.pedra)) {
      this.invulneravel = RELIQUIAS.pedra.invulneravel;
      efeitos.luz.explode(14, this.x, this.y);
      tocar('escudoQuebra');
      return false;
    }
    if (this.cena.dons?.gastarCasca()) {
      this.invulneravel = EFEITOS.musgo.invulneravel;
      efeitos.luz.explode(14, this.x, this.y);
      tocar('escudoQuebra');
      return false;
    }
    if (this.cena.herancas?.gastarAnteparo?.()) {
      this.invulneravel = EFEITOS.musgo.invulneravel;
      efeitos.luz.explode(14, this.x, this.y);
      tocar('escudoQuebra');
      return false;
    }
    if (desviou(estado.tracos)) {
      this.invulneravel = TRACOS.olhar.invulneravel;
      this.cena.desacelerar(TRACOS.olhar.lento, TRACOS.olhar.ritmo);
      efeitos.imagem(this.x - this.olhar * 14, this.y, 0xff6464, { espelhar: this.olhar < 0, duracao: 0.4 });
      tocar('esquiva');
      return false;
    }
    // Das Geleiras em diante os golpes crescem mais que a vida: nenhum, sozinho, leva quem está inteiro.
    if ((estado.andar ?? 1) >= TETO_POR_GOLPE.andar) dano = Math.min(dano, this.cena.atributos.vidaMax * (causa?.chefe ? TETO_POR_GOLPE.chefe : TETO_POR_GOLPE.comum));
    dano *= (this.cena.atributos.defesa ?? 1) * (this.cena.dons?.amparo() ?? 1) * jaVisto(estado.tracos, causa);
    for (const p of Object.values(this.cena.poderes ?? {})) dano = p.amortecer(dano);
    dano = this.cena.marcas?.amortecer(dano, causa) ?? dano;
    this.cena.reliquias.aoSofrer?.(this.x, this.y);
    dano = this.cena.reliquias.absorver?.(dano) ?? dano;
    if (dano <= 0) { this.invulneravel = JOGADOR.invulneravel; return false; }
    const antes = estado.vida;
    estado.vida = Math.max(0, estado.vida - dano);
    this.cena.perderVida?.(antes - estado.vida);
    estado.causaDaMorte = causa;
    contarFerida(estado.conta);
    lembrarGolpe(estado.tracos, causa);
    this.invulneravel = JOGADOR.invulneravel;
    this.ferido = JOGADOR.invulneravel;
    this.cena.dons?.aoSofrer(causa);
    if (estado.vida <= 0 && !this.cena.reliquias.voltarNoTempo?.() && !this.cena.dons?.voltarDaMorte()) this.cena.pratos?.segurar();
    if (estado.vida <= 0) this.largarOGelo();
    quebrarFrenesi(estado.frenesi);
    golpeNosEmblemas(estado.emblemas);
    efeitos.tremer(3, 140);
    this.cena.events.emit('ferido');
    tocar('ferido');
    if (contarGolpe(estado, this.cena.atributos.vidaMax)) {
      this.cena.recalcular();
      this.cena.mundo.avisar('Teimosia', `+${Math.round(estado.tracos.teimosia.vezes * TRACOS.teimosia.dano * 100)}% de dano até o fim`, TRACOS.teimosia.cor);
      tocar('teimosia');
    }
    return true;
  }

  /** Pose do cajado erguido, usada pelas habilidades especiais. */
  conjurar(invulneravel) {
    this.invulneravel = Math.max(this.invulneravel, invulneravel);
    this.poseDeMagia = 0.36;
  }
}
