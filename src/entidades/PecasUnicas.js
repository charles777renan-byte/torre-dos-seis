import { tocar } from '../sistemas/som.js';
import { PecaRara } from './PecaRara.js';

const { sin, cos, hypot, floor, round, min, max, PI } = Math;

// ---------- Manto do Ninho (Fênix Negra) ----------

export class MantoDoNinho extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'ninho');
    this.t = 0; // segundos que faltam dentro do ovo
    this.espera = 0;
    this.giro = 0;
    this.ovo = this.imagem('ovo_cinza', 20.2);
    this.escondido = false;
  }

  /** O golpe já foi descontado. Se ele derrubou você, não há ovo que ajude. */
  aoSofrer() {
    const { cena, d } = this;
    const { estado, atributos, jogador } = cena;
    if (this.t > 0 || this.espera > 0 || estado.vida <= 0 || estado.vida > atributos.vidaMax * d.limite) return;
    this.t = d.dura;
    this.espera = this.combina ? d.esperaCurta : d.espera;
    this.giro = 0;
    jogador.invulneravel = max(jogador.invulneravel, 0.2);
    jogador.ferido = 0;
    cena.efeitos.fagulhas('fogo', 14, jogador.x, jogador.y, 120);
    cena.efeitos.congelar(70);
    tocar('ovoFecha');
  }

  avancar(dt) {
    const { cena, d } = this;
    const { jogador } = cena;
    if (this.t <= 0) {
      if (this.espera <= 0) return;
      this.espera -= dt;
      if (this.espera <= 0) { cena.efeitos.fagulhas('fogo', 8, jogador.x, jogador.y - 8, 70); tocar('escudo'); }
      return;
    }
    const antes = this.t;
    this.t -= dt;
    this.giro += (jogador.vx || 0) * dt * 0.06; // quem corre dentro do ovo rola com ele
    jogador.invulneravel = max(jogador.invulneravel, 0.15);
    if (floor(antes * 3) !== floor(this.t * 3)) cena.efeitos.fagulhas('fogo', 3, jogador.x, jogador.y, 60);
    if (this.t <= 0) this.chocar();
  }

  chocar() {
    const { cena, d } = this;
    const { jogador, horda, efeitos, atributos } = cena;
    const { x, y } = jogador;
    const raio = d.raio * cena.atuais.area;
    const { dano } = this;
    this.t = 0;
    jogador.invulneravel = max(jogador.invulneravel, d.invulneravel);
    efeitos.explosao(x, y, raio * 0.8);
    for (let i = 0; i < 3; i++) efeitos.anim('giro_fogo', 6, x, y, { escala: raio / 60, angulo: i * 2.1, duracao: 0.26 + i * 0.08, camada: 12, alfa: 0.9 });
    efeitos.fagulhas('fogo', 26, x, y, 200);
    efeitos.marcar('fogo', x, y, raio * 0.6);
    efeitos.tremer(5, 280);
    tocar('ovoChoca');
    this.ferir((fn) => horda.noCirculo(x, y, raio, fn), dano, x, y, d.empurrao);
    for (const e of this.juntar((fn) => horda.noCirculo(x, y, raio * 1.2, fn))) horda.queimar(e, d.queima, dano * d.parteDaQueima, 'peca_ninho');
    cena.curarPontos(atributos.vidaMax * d.cura);
  }

  limpar() { this.t = 0; }

  desenhar(tempo) {
    const { sprite, x, y } = this.cena.jogador;
    const dentro = this.t > 0;
    if (dentro !== this.escondido) { this.escondido = dentro; sprite?.setVisible?.(!dentro); this.ovo.setVisible(dentro); }
    if (!dentro) return;
    const f = 1 - this.t / this.d.dura; // 0 a 1: as trincas abrem
    const susto = f > 0.7 ? Math.round(sin(tempo * 60) * 1.4) : 0;
    this.ovo.setPosition(round(x) + susto, round(y) - 6).setFrame(min(3, floor(f * 4))).setRotation(this.giro).setScale(1 + 0.05 * sin(tempo * (6 + f * 20)));
  }
}

// ---------- Luvas do Outro Lado (Reflexo) ----------

const VIDRO = 0x9fdcff;
const FIO = 0xffffff;

export class LuvasDoOutroLado extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'outroLado');
    this.espera = this.d.espera / 3;
    this.t = 0;
    this.tique = 0;
    this.x = this.y = 0;
    this.outro = { x: 0, y: 0 };
    this.espelho = this.imagem('espelho_chao', 11.62);
    this.copia = cena.add.image(0, 0, cena.folha ?? 'arte', cena.quadro?.('parada_0') ?? 0).setDepth(19.8).setTint(VIDRO).setAlpha(0.9).setVisible(false);
    this.luz = cena.add.graphics().setDepth(12.15);
  }

  fincar() {
    const { cena: { jogador, efeitos }, d } = this;
    const m = hypot(jogador.dir.x, jogador.dir.y);
    this.x = jogador.x + (m ? jogador.dir.x / m : jogador.olhar) * d.frente;
    this.y = jogador.y + (m ? jogador.dir.y / m : 0) * d.frente;
    this.t = this.combina ? d.duraMais : d.dura;
    this.tique = 0.15;
    this.espera = d.espera;
    this.refletir();
    efeitos.fagulhas('gelo', 8, this.x, this.y, 90);
    tocar('espelhoFinca', this);
  }

  /** O outro lado: a mesma distância até o espelho, na direção contrária. */
  refletir() {
    const { cena: { jogador }, d, outro } = this;
    const [dx, dy] = [this.x - jogador.x, this.y - jogador.y];
    const longe = hypot(dx, dy) || 1;
    const k = min(1, d.maximo / longe);
    outro.x = this.x + dx * k;
    outro.y = this.y + dy * k;
    return longe;
  }

  avancar(dt) {
    const { cena, d, outro } = this;
    this.espera -= dt;
    if (this.t <= 0) { if (this.espera <= 0) this.fincar(); return; }
    this.t -= dt;
    if (this.refletir() > d.quebra || this.t <= 0) { this.quebrar(); return; }
    if ((this.tique -= dt) > 0) return;
    this.tique += d.ritmo;
    const { jogador, horda } = cena;
    const { x, y } = jogador;
    const largura = d.largura * cena.atuais.area;
    const alvos = this.juntar((fn) => horda.naFaixa(x, y, outro.x, outro.y, largura, fn));
    for (const e of alvos) { cena.danificar(e, this.dano, 'peca_outroLado', this.x, this.y, 0); if (e.vivo) horda.tontear(e, d.lento); }
    alvos.length = 0;
  }

  quebrar() {
    this.t = 0;
    this.cena.efeitos.fagulhas('gelo', 14, this.x, this.y - 8, 140);
    this.cena.efeitos.anim('nova_gelo', 7, this.x, this.y, { escala: 0.4, duracao: 0.26, eco: false, marca: false });
    tocar('escudoQuebra', this);
  }

  limpar() { this.t = 0; }

  desenhar(tempo) {
    const g = this.luz.clear();
    const { copia, espelho, outro, cena: { jogador } } = this;
    const aberto = this.t > 0;
    if (espelho.visible !== aberto) { espelho.setVisible(aberto); copia.setVisible(aberto); }
    if (!aberto) return;
    const pisca = this.t < 0.8 && floor(tempo * 14) % 2;
    espelho.setPosition(round(this.x), round(this.y) - 14).setFrame(floor(tempo * 6) % 4).setVisible(!pisca);
    const s = jogador.sprite;
    if (s?.frame) copia.setTexture(s.texture.key, s.frame.name).setScale(s.scaleX, s.scaleY).setFlipX(!s.flipX);
    copia.setPosition(round(outro.x), round(outro.y) - 6 - round(14 * (this.dons.tamanho - 1))).setVisible(!pisca);
    // A luz: larga e clara, com um fio branco que treme e brilhos que correm por ela.
    const [x, y] = [jogador.x, jogador.y - 2];
    const l = this.d.largura * this.cena.atuais.area;
    const [dx, dy] = [outro.x - x, outro.y - 2 - y];
    g.lineStyle(l, VIDRO, 0.3).lineBetween(x, y, x + dx, y + dy);
    g.lineStyle(l * 0.5, VIDRO, 0.65).lineBetween(x, y, x + dx, y + dy);
    g.lineStyle(2 + (floor(tempo * 16) % 2), FIO, 1).lineBetween(x, y, x + dx, y + dy);
    const tamanho = hypot(dx, dy) || 1;
    for (let i = 0; i < 7; i++) {
      const u = (i / 7 + tempo * 0.7) % 1;
      const lado = sin(i * 2.4 + tempo * 5) * l * 0.55;
      g.fillStyle(FIO, 1).fillRect(round(x + dx * u - (dy / tamanho) * lado) - 1, round(y + dy * u + (dx / tamanho) * lado) - 1, 3, 3);
    }
  }
}

// ---------- Cajado da Goela (Verme das Minas) ----------

const QUADROS_DA_GOELA = 9;

export class CajadoDaGoela extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'goela');
    this.espera = this.d.espera / 2;
    this.t = -1;
    this.mordeu = false;
    this.x = this.y = 0;
    this.sprite = this.imagem('goela', 11.64);
  }

  procurar() {
    const { cena: { horda, jogador }, d } = this;
    const raio = d.raio;
    const alvo = horda.maisDenso(jogador.x, jogador.y, d.alcance, raio);
    if (!alvo) return false;
    const { x, y } = alvo;
    if (!alvo.tipo.chefe && this.juntar((fn) => horda.noCirculo(x, y, raio, fn)).length < d.minimo) return false;
    this.x = x;
    this.y = y;
    this.t = 0;
    this.mordeu = false;
    tocar('goelaAvisa', this);
    return true;
  }

  avancar(dt) {
    const { cena, d } = this;
    this.espera -= dt;
    if (this.t < 0) { if (this.espera <= 0) this.espera = this.procurar() ? d.espera : 0.3; return; }
    const antes = this.t;
    this.t += dt;
    if (this.t < d.aviso) {
      if (floor(antes * 12) !== floor(this.t * 12)) cena.efeitos.fagulhas('terra', 2, this.x + cos(this.t * 40) * 30, this.y + sin(this.t * 40) * 18, 80);
      const raio = d.raio * 1.5 * cena.atuais.area;
      for (const e of this.juntar((fn) => cena.horda.noCirculo(this.x, this.y, raio, fn))) if (!e.suspenso && !e.tipo.chefe) cena.horda.puxar(e, this.x, this.y, d.puxa, dt);
      return;
    }
    if (!this.mordeu) this.morder();
    if (this.t >= d.dura) this.t = -1;
  }

  morder() {
    const { cena, d, x, y } = this;
    const { dano } = this;
    this.mordeu = true;
    const raio = d.raio * cena.atuais.area;
    const alvos = this.juntar((fn) => cena.horda.noCirculo(x, y, raio, fn));
    alvos.sort((a, b) => hypot(a.x - x, a.y - y) - hypot(b.x - x, b.y - y));
    let cabem = this.combina ? d.cabemMais : d.quantos;
    for (const e of alvos) {
      const comum = !e.elite && !e.tipo.chefe;
      if (comum && cabem > 0) { cabem--; cena.danificar(e, max(dano, e.vidaMax * 1.2), 'peca_goela', x, y, 0); } else cena.danificar(e, dano, 'peca_goela', x, y, 90);
    }
    alvos.length = 0;
    cena.efeitos.fagulhas('terra', 18, x, y, 170);
    cena.efeitos.tremer(4, 240);
    cena.efeitos.marcar('terra', x, y, raio * 0.8);
    tocar('goelaMorde', this);
  }

  limpar() { this.t = -1; }

  desenhar() {
    const { sprite, d } = this;
    if (this.t < 0) { if (sprite.visible !== false) sprite.setVisible(false); return; }
    // Abaixo da camada das magias: com a tela cheia, o contraste as deixa transparentes, e ela é um corpo. Três quadros de chão rachando, um salto, a mordida e a volta para baixo.
    const q = this.t < d.aviso ? floor((this.t / d.aviso) * 3) : 3 + floor(((this.t - d.aviso) / (d.dura - d.aviso)) * (QUADROS_DA_GOELA - 3));
    sprite.setPosition(round(this.x), round(this.y) - 22).setFrame(min(QUADROS_DA_GOELA - 1, q)).setScale(max(1, this.cena.atuais.area)).setDepth(this.t < d.aviso ? 9.3 : 11.64).setVisible(true);
  }
}
