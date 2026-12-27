import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';
import { conjuntoDeTres } from '../sistemas/equipamentos.js';

const DESLIZE = 0.9; // sem tecla nenhuma, quanto da velocidade se perde por segundo
const TAU = Math.PI * 2;

/**
 * Só de Setsu: ela se fecha num bloco de gelo que desliza com as setas, atropela sem se ferir e estoura no fim ou com Espaço de novo.
 * Com as três peças da Primeira Neve, o estouro solta três blocos menores, que vão atrás da horda.
 */
export class BlocoEterno extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.falta = 0; // segundos até estourar
    this.vx = 0;
    this.vy = 0;
    this.relogio = 0;
    this.atropelados = new Map(); // série do inimigo → quando pode ser atropelado outra vez
    this.menores = []; // { x, y, vx, vy, t, sprite }
    this.gelo = null;
  }

  /** Dentro do bloco. */
  get dentro() { return this.falta > 0; }

  /** Blocos do Forte e o corpo da Serpente não seguram quem está no gelo. */
  get correndo() { return this.dentro; }

  /** Enquanto dura, apertar de novo ainda é o mesmo uso. */
  get volta() { return this.falta; }

  get emVolta() { return this.falta / this.dados.duracao; }

  /** Quantos já foram atropelados, até o máximo que conta. */
  get juntos() { return Math.min(this.dados.contaAte, this.atropelados.size); }

  usar() {
    if (!this.dentro) return super.usar();
    if (this.dados.duracao - this.falta < this.dados.minimo) return false; // o mesmo toque não abre e fecha
    this.estourar();
    return true;
  }

  dano(d, porNivel) { const { cena, dados } = this; return (dados[d] + dados[porNivel] * (cena.estado.nivel - 1)) * cena.atuais.dano; }

  ativar() {
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    this.falta = dados.duracao;
    this.relogio = 0;
    this.atropelados.clear();
    // Andando, já sai deslizando; sem se mover, o bloco espera por você.
    const v = jogador.parada ? 0 : dados.topo * 0.7;
    this.vx = jogador.dir.x * v;
    this.vy = jogador.dir.y * v;
    efeitos.fagulhas('gelo', 14, jogador.x, jogador.y, 90);
    efeitos.tremer(2, 120);
    cena.dicas?.mostrar('blocoEterno');
    tocar('blocoFecha');
  }

  avancar(dt) {
    super.avancar(dt);
    this.levarMenores(dt);
    if (!this.dentro) return;
    const { cena, dados } = this;
    const { jogador, horda } = cena;
    this.relogio += dt;
    const { dir } = jogador;
    if (jogador.parada) { const k = Math.exp(-DESLIZE * dt); this.vx *= k; this.vy *= k; }
    else {
      const k = 1 - Math.exp(-dados.arranque * dt);
      // O passo dela já soma sozinho: aqui entra só o que falta até o topo.
      const v = Math.max(60, dados.topo - cena.atuais.velocidade);
      this.vx += (dir.x * v - this.vx) * k;
      this.vy += (dir.y * v - this.vy) * k;
    }
    jogador.x += this.vx * dt;
    jogador.y += this.vy * dt;
    jogador.invulneravel = Math.max(jogador.invulneravel, 0.15);
    jogador.posar('avanco_0', 0.08);
    const dano = this.dano('dano', 'danoPorNivel');
    const { x, y } = jogador;
    let bateu = null;
    horda.noCirculo(x, y, dados.largura * cena.atuais.area, (e) => {
      if ((this.atropelados.get(e.serie) ?? -1) > this.relogio) return;
      this.atropelados.set(e.serie, this.relogio + dados.descanso);
      bateu = e;
      cena.danificar(e, dano, 'blocoEterno', x - this.vx * 0.06, y - this.vy * 0.06, dados.empurrao);
      if (e.vivo) horda.tontear(e, 1);
    });
    if (bateu) { cena.efeitos.fagulhas('gelo', 5, (x + bateu.x) / 2, (y + bateu.y) / 2, 90); tocar('blocoAtropela', bateu); }
    if ((this.falta -= dt) <= 0) this.estourar();
  }

  estourar() {
    const { cena, dados } = this;
    const { jogador, efeitos, horda } = cena;
    const { x, y } = jogador;
    const { juntos } = this;
    this.falta = 0;
    const raio = (dados.raio + dados.porInimigo * juntos) * cena.atuais.area;
    const dano = this.dano('estouro', 'estouroPorNivel') * (1 + dados.forcaPorInimigo * juntos);
    jogador.invulneravel = Math.max(jogador.invulneravel, dados.invulneravel);
    jogador.posar('golpe_2', 0.25);
    efeitos.anim('bloco_estoura', 7, x, y - 4, { escala: raio / 62, duracao: 0.46, camada: 13 });
    efeitos.pedacos.explode(16, x, y);
    efeitos.fagulhas('gelo', 22, x, y, 170);
    efeitos.tremer(4, 220);
    efeitos.congelar(50);
    horda.noCirculo(x, y, raio, (e) => {
      cena.danificar(e, dano, 'blocoEterno', x, y, 120);
      if (e.vivo) horda.congelar(e, dados.prende);
    });
    tocar('blocoEstoura');
    const v = Math.hypot(this.vx, this.vy);
    if (v > 40) jogador.lancar?.(this.vx / v, this.vy / v);
    const tres = conjuntoDeTres(cena.estado);
    if (tres?.blocos) this.soltarMenores(tres, x, y, dano * tres.parte);
  }

  // ---------- Conjunto: Três Irmãos ----------

  soltarMenores(tres, x, y, dano) {
    const base = Math.atan2(this.vy, this.vx) || 0;
    for (let i = 0; i < tres.blocos; i++) {
      const a = base + (i * TAU) / tres.blocos;
      this.menores.push({ x, y, vx: Math.cos(a) * tres.rapidez, vy: Math.sin(a) * tres.rapidez, t: tres.dura + i * 0.12, dano, sprite: this.cena.add.image(x, y, 'bloco_menor', 0).setDepth(12.8) });
    }
    tocar('blocoMenor');
  }

  /** Cada um desliza para quem está mais perto, sem fazer curva fechada, e estoura no fim ou ao bater em alguém grande. */
  levarMenores(dt) {
    if (!this.menores.length) return;
    const { cena } = this;
    const tres = conjuntoDeTres(cena.estado) ?? {};
    const { rapidez = 190, alcance = 200, raio = 42, largura = 12 } = tres;
    const k = 1 - Math.exp(-4 * dt);
    for (const m of this.menores) {
      const alvo = cena.horda.maisProximos(m.x, m.y, alcance, 1)[0];
      if (alvo) {
        const d = Math.hypot(alvo.x - m.x, alvo.y - m.y) || 1;
        m.vx += (((alvo.x - m.x) / d) * rapidez - m.vx) * k;
        m.vy += (((alvo.y - m.y) / d) * rapidez - m.vy) * k;
      }
      m.x += m.vx * dt;
      m.y += m.vy * dt;
      m.t -= dt;
      const grande = alvo && (alvo.elite || alvo.tipo.chefe) && Math.hypot(alvo.x - m.x, alvo.y - m.y) < alvo.raio + largura;
      if (m.t > 0 && !grande) continue;
      m.t = 0;
      const r = raio * cena.atuais.area;
      cena.efeitos.anim('bloco_estoura', 7, m.x, m.y, { escala: r / 62, duracao: 0.36, camada: 13 });
      cena.horda.noCirculo(m.x, m.y, r, (e) => { cena.danificar(e, m.dano, 'blocoEterno', m.x, m.y, 90); if (e.vivo) cena.horda.congelar(e, this.dados.prende * 0.6); });
      tocar('blocoMenor', m);
      m.sprite.destroy();
    }
    this.menores = this.menores.filter((m) => m.t > 0);
  }

  // ---------- Na tela ----------

  aoTrocarDeAndar() { this.falta = 0; this.largar(); }

  largar() { for (const m of this.menores) m.sprite.destroy(); this.menores = []; }

  destruir() { this.largar(); this.gelo?.destroy(); }

  desenhar(tempo) {
    this.menores.forEach((m, i) => m.sprite.setPosition(Math.round(m.x), Math.round(m.y) - 4).setFrame(Math.floor(tempo * 8 + i) % 2));
    if (!this.dentro && !this.gelo) return;
    const { jogador, morrendo } = this.cena;
    // Dentro do quadro do jogador: por cima do corpo, para ela aparecer no gelo.
    this.gelo ??= this.cena.add.image(0, 0, 'bloco_eterno', 0).setDepth(20.9);
    this.gelo.setVisible(this.dentro && morrendo < 0);
    if (!this.dentro) return;
    // As rachaduras contam o tempo: no último pedaço ele treme.
    const q = this.falta < 0.4 ? 3 : this.falta < 0.9 ? 2 : Math.floor(tempo * 6) % 2;
    this.gelo.setPosition(Math.round(jogador.x) + (q === 3 ? Math.floor(tempo * 30) % 2 : 0), Math.round(jogador.y) - 13).setFrame(q);
  }
}
