import { RELIQUIAS } from '../dados/reliquias.js';
import { avancarPedra, avancarAmpulheta, contarNaMoeda, contarNoColar, ehDeFogo, encherCalice, gastarCalice, refletir } from '../sistemas/reliquias.js';
import { tocar } from '../sistemas/som.js';

/** Efeitos das relíquias na cena: lâminas, explosões de cinza, escudo e ondas. */
export class Reliquias {
  constructor(cena) {
    this.cena = cena;
    this.laminas = Array.from({ length: 10 }, () => ({ sprite: cena.add.image(0, 0, 'arte', 'lamina_vento').setDepth(13).setVisible(false), t: 0, feridos: new Set() }));
    this.cinzas = [];
    this.reflexos = new Map(); // inimigo → o que o Espelho Rachado ainda vai devolver nele
    this.golpes = []; // onde Asahi foi ferida, para a Semente de Pedra
    this.pocas = []; // onde caíram encharcados, para a Concha do Fundo
    this.passado = []; // { x, y, vida } a cada amostra, do mais velho ao mais novo
    this.amostra = 0;
    this.voltou = false; // o Ponteiro só gira uma vez por partida
    this.bolha = cena.add.image(0, 0, 'arte', 'bolha').setDepth(20.5).setAlpha(0.75).setVisible(false);
  }

  get minhas() { return this.cena.estado.reliquias; }

  /** Dano fixo de uma relíquia, que cresce com o nível de Asahi. */
  dano(d) { return (d.dano + d.danoPorNivel * (this.cena.estado.nivel - 1)) * this.cena.atuais.dano * (1 + this.cena.estado.equipamento.reliquias); }

  /** Verdadeiro enquanto o Metrônomo acelera os poderes. */
  get acelerado() { return this.minhas.metronomo?.ativo > 0; }

  avancar(dt, andado) {
    const { cena, minhas } = this;
    const { jogador, horda, efeitos, atuais } = cena;
    if (avancarPedra(minhas.pedra, dt, jogador.parada)) { efeitos.luz.explode(8, jogador.x, jogador.y); tocar('escudo'); }
    if (avancarAmpulheta(minhas.metronomo, dt)) { efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { duracao: 0.35, camada: 9 }); tocar('ampulheta'); }
    if (minhas.sapato) {
      const d = RELIQUIAS.sapato;
      minhas.sapato.andado += andado;
      if (minhas.sapato.andado >= d.passo) {
        minhas.sapato.andado = Math.min(d.passo - 1, minhas.sapato.andado - d.passo);
        this.soltarLamina(jogador.dir.x || (jogador.dir.y ? 0 : jogador.olhar), jogador.dir.y);
      }
    }
    for (const l of this.laminas) {
      if (l.t <= 0) continue;
      l.t -= dt;
      l.x += l.vx * dt;
      l.y += l.vy * dt;
      l.sprite.setVisible(l.t > 0);
      const dano = this.dano(RELIQUIAS.sapato);
      horda.noCirculo(l.x, l.y, RELIQUIAS.sapato.raio * atuais.area, (e) => {
        if (l.feridos.has(e)) return;
        l.feridos.add(e);
        cena.danificar(e, dano, 'sapato', l.x, l.y, 60);
      });
    }
    if (minhas.ponteiro && !this.voltou && (this.amostra -= dt) <= 0) {
      const d = RELIQUIAS.ponteiro;
      this.amostra = d.amostra;
      this.passado.push({ x: jogador.x, y: jogador.y, vida: cena.estado.vida });
      if (this.passado.length > d.volta / d.amostra) this.passado.shift();
    }
    this.queimarCinzas();
    this.brotarEMolhar();
    this.espelhar(dt);
  }

  /** O reflexo cai: é dano que já passou por todos os bônus, e um reflexo não reflete outro. */
  espelhar(dt) {
    const { cena, reflexos } = this;
    let cacos = 0;
    for (const [e, r] of reflexos) {
      if (!e.vivo || e.serie !== r.serie) { reflexos.delete(e); continue; }
      if ((r.falta -= dt) > 0) continue;
      reflexos.delete(e);
      if (cacos++ < 10) cena.efeitos.anim('nova_gelo', 7, e.x, e.y, { escala: 0.2, duracao: 0.2, eco: false, marca: false });
      cena.danificar(e, r.dano, r.fonte, e.x, e.y, 0, true);
    }
    if (cacos) tocar('espelho');
  }

  /** Estrela de Bolso: um nível novo empurra a horda para longe. */
  aoSubir() {
    if (!this.minhas.estrela) return;
    const { cena } = this;
    const { x, y } = cena.jogador;
    const d = RELIQUIAS.estrela;
    const raio = d.raio * cena.atuais.area;
    const dano = this.dano(d);
    cena.efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.4, camada: 13 });
    cena.efeitos.luz.explode(24, x, y);
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'estrela', x, y, d.empurrao));
    tocar('estrela');
  }

  /** Cura que não coube na vida. */
  aoCurar(sobrou) { encherCalice(this.minhas.calice, sobrou); }

  /** O escudo do Cálice leva o golpe antes da vida. */
  absorver(dano) {
    const passa = gastarCalice(this.minhas.calice, dano);
    if (passa < dano) { this.cena.efeitos.luz.explode(6, this.cena.jogador.x, this.cena.jogador.y); tocar('escudoQuebra'); }
    return passa;
  }

  /** Ponteiro Perdido: o golpe fatal desfaz os últimos segundos de Asahi. */
  voltarNoTempo() {
    const { cena } = this;
    if (!this.minhas.ponteiro || this.voltou || !this.passado.length) return false;
    const d = RELIQUIAS.ponteiro;
    const { jogador, estado, atributos, efeitos } = cena;
    const antes = this.passado[0];
    this.voltou = true;
    for (let i = this.passado.length - 1; i >= 0; i -= 3) efeitos.imagem(this.passado[i].x, this.passado[i].y, 0xc4d0e8, { duracao: 0.25 + (this.passado.length - i) * 0.03 });
    this.passado.length = 0;
    estado.vida = Math.max(antes.vida, atributos.vidaMax * d.minimo);
    jogador.x = antes.x;
    jogador.y = antes.y;
    jogador.invulneravel = d.invulneravel;
    this.chegada = { x: antes.x, y: antes.y };
    efeitos.congelar(120);
    cena.desacelerar(0.8, 0.35);
    cena.mundo.avisar('5 SEGUNDOS ATRÁS', 'O ponteiro girou ao contrário. Ele não gira de novo', d.cor, 3);
    tocar('renascer');
    return true;
  }

  soltarLamina(dx, dy) {
    const d = RELIQUIAS.sapato;
    const l = this.laminas.find((q) => q.t <= 0);
    if (!l) return;
    l.feridos.clear();
    const { x, y } = this.cena.jogador;
    Object.assign(l, { x, y, vx: dx * d.velocidade, vy: dy * d.velocidade, t: d.vida });
    l.sprite.setRotation(Math.atan2(dy, dx)).setScale(this.cena.atuais.area).setVisible(true);
    tocar('lamina');
  }

  /** Golpes de Fogo passam a queimar com a Cinza Viva, e o Espelho guarda o das fusões. */
  aoFerir(e, dano, fonte) {
    if (this.minhas.espelho) refletir(this.reflexos, e, dano, fonte);
    if (!this.minhas.cinza || e.queima > 0 || !ehDeFogo(fonte)) return;
    const d = RELIQUIAS.cinza;
    this.cena.horda.queimar(e, d.queima, dano * d.parteDaQueima, fonte);
  }

  /** Um golpe entrou. O efeito espera, porque o golpe pode chegar no meio de uma busca. */
  aoSofrer(x, y) { if (this.minhas.semente) this.golpes.push({ x, y }); }

  /** O que o corpo deixa ao cair. Vale também para o esqueleto que ainda vai voltar. */
  aoCair(e) {
    if (this.minhas.concha && e.molhado > 0 && this.pocas.length < 30) this.pocas.push({ x: e.x, y: e.y });
    if (this.minhas.cinza && (e.queima > 0 || e.pira) && this.cinzas.length < 40) this.cinzas.push({ x: e.x, y: e.y });
  }

  aoAbater(e) {
    this.aoCair(e);
    if (e.elite && contarNaMoeda(this.minhas.duasFaces)) { this.cena.niveisPendentes++; this.cena.efeitos.luz.explode(14, e.x, e.y); tocar('moeda'); }
    const cura = contarNoColar(this.minhas);
    if (cura) {
      this.cena.curarPontos(cura);
      this.cena.efeitos.luz.explode(5, this.cena.jogador.x, this.cena.jogador.y);
    }
  }

  /** As explosões esperam o fim do quadro, porque uma busca não pode acontecer dentro de outra. */
  queimarCinzas() {
    const { cena } = this;
    const d = RELIQUIAS.cinza;
    const agora = this.cinzas.splice(0, 12);
    for (const c of agora) {
      const raio = d.raio * cena.atuais.area;
      cena.efeitos.explosao(c.x, c.y, raio, false);
      const dano = this.dano(d);
      cena.horda.noCirculo(c.x, c.y, raio, (e) => cena.danificar(e, dano, 'cinza', c.x, c.y, 60));
    }
  }

  brotarEMolhar() {
    const { cena } = this;
    const { horda, efeitos, atuais } = cena;
    if (this.chegada) {
      const { x, y } = this.chegada;
      const d = RELIQUIAS.ponteiro;
      this.chegada = null;
      efeitos.anim('anel_luz', 6, x, y, { escala: d.raio / 47, duracao: 0.4, camada: 13 });
      horda.noCirculo(x, y, d.raio, (e) => {
        if (e.tipo.chefe) return;
        const f = (d.empurrao * (1 - e.firmeza)) / (Math.hypot(e.x - x, e.y - y) || 1);
        e.kx = (e.x - x) * f;
        e.ky = (e.y - y) * f;
      });
    }
    for (const { x, y } of this.golpes.splice(0)) {
      const d = RELIQUIAS.semente;
      const raio = d.raio * atuais.area;
      const dano = this.dano(d);
      efeitos.anim('espinhos', 6, x, y, { escala: raio / 54, duracao: 0.42, camada: 12.4 });
      tocar('espinhos', { x, y });
      horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'semente', x, y, d.empurrao));
    }
    for (const { x, y } of this.pocas.splice(0, 10)) {
      const d = RELIQUIAS.concha;
      efeitos.anim('respingo', 5, x, y, { duracao: 0.25, camada: 9, escala: 1.4 });
      horda.noCirculo(x, y, d.raio * atuais.area, (e) => horda.molhar(e, d.tempo, d.molha / 100));
    }
  }

  aoEsquivar(x, y) {
    if (!this.minhas.sininho) return;
    const { cena } = this;
    const d = RELIQUIAS.sininho;
    const raio = d.raio * cena.atuais.area;
    const dano = this.dano(d);
    cena.efeitos.anim('anel_luz', 6, x, y, { escala: raio / 47, duracao: 0.3, camada: 13 });
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'sininho', x, y, d.empurrao));
    cena.projeteis.apagarNoCirculo(x, y, raio);
    tocar('pena');
  }

  desenhar(tempo) {
    for (const l of this.laminas) if (l.t > 0) l.sprite.setPosition(Math.round(l.x), Math.round(l.y));
    const { jogador } = this.cena;
    this.bolha.setVisible(Boolean(this.minhas.pedra?.escudo)).setPosition(Math.round(jogador.x), Math.round(jogador.y) - 5 + Math.round(Math.sin(tempo * 4)));
  }
}
