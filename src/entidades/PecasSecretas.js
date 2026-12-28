import { PODERES, ELEMENTOS } from '../dados/poderes.js';
import { NIVEL_MAX_PODER } from '../dados/jogador.js';
import { TELA, BEIRA } from '../sistemas/tela.js';
import { tocar } from '../sistemas/som.js';
import { PecaRara } from './PecaRara.js';

const { sin, cos, floor, round, min, max, PI } = Math;
const TAU = PI * 2;

// ---------- Cajado de Mil Nomes ----------

const APRESENTA = 1.3; // segundos que o nome fica sobre você

export class CajadoDeMilNomes extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'milNomes');
    this.emprestada = null; // { id, nivel }: a cena a trata como uma magia sua, sem ocupar espaço
    this.espera = this.d.espera / 3;
    this.t = 0;
    this.ultima = null;
    this.icone = this.imagem('arte', 22.4, 'icone_fogo');
    this.nome = cena.add.bitmapText?.(0, 0, 'fonteContorno', '').setOrigin(0.5).setDepth(22.5).setVisible(false) ?? null;
  }

  pedir() {
    const { cena: { estado, jogador, efeitos }, d } = this;
    const livres = ELEMENTOS.filter((id) => !estado.poderes[id] && id !== this.ultima);
    if (!livres.length) return;
    const id = livres[floor(Math.random() * livres.length)];
    this.ultima = id;
    this.emprestada = { id, nivel: min(NIVEL_MAX_PODER, d.nivel + floor(estado.nivel / d.sobe)) };
    this.t = d.dura;
    this.icone.setFrame?.(PODERES[id].icone);
    this.nome?.setText(PODERES[id].nome).setTint(PODERES[id].cor);
    efeitos.anim('anel_luz', 6, jogador.x, jogador.y, { escala: 1.3, duracao: 0.35, camada: 19 });
    tocar('nomeEmprestado');
  }

  avancar(dt) {
    this.espera -= dt;
    if (this.emprestada) {
      this.t -= dt;
      if (this.t <= 0 || this.cena.estado.poderes[this.emprestada.id]) { this.t = 0; this.emprestada = null; }
      return;
    }
    if (this.espera <= 0) { this.espera = this.d.espera; this.pedir(); }
  }

  desenhar(tempo) {
    const { t, d, icone, nome, cena: { jogador } } = this;
    if (t <= 0) { if (icone.visible !== false) { icone.setVisible(false); nome?.setVisible(false); } return; }
    const idade = d.dura - t;
    const sobe = min(1, idade / 0.15);
    // Primeiro se apresenta em cima; depois acompanha de lado, menor, e pisca antes de ir embora.
    const grande = idade < APRESENTA;
    const x = round(grande ? jogador.x : jogador.x - jogador.olhar * 20);
    const y = round(jogador.y - (grande ? 34 + sobe * 8 : 26) + sin(tempo * 4) * 1.5);
    icone.setPosition(x, y).setScale(grande ? 1.5 : 1).setVisible(t > 1.5 || floor(tempo * 12) % 2 === 0);
    nome?.setPosition(x, y - 17).setVisible(grande);
  }
}

// ---------- Manto da Hora Parada ----------

const HORAS = 12;
const CEU = 0x24407c;
const PONTEIRO = 0xdff4ff;
const APAGADA = 0x3a4a78;

export class MantoDaHoraParada extends PecaRara {
  constructor(cena, dons) {
    super(cena, dons, 'horaParada');
    this.folego = this.d.dura;
    this.quieto = 0;
    this.cansado = false;
    this.lento = false;
    this.pinta = 0; // de 0 a 1: quanto a tela azulou
    this.veu = cena.add.rectangle?.(-BEIRA, -BEIRA, TELA.width + BEIRA * 2, TELA.height + BEIRA * 2, CEU).setOrigin(0).setScrollFactor(0).setDepth(9.6).setVisible(false) ?? null;
    this.relogio = cena.add.graphics().setDepth(9.65);
  }

  /** Quanto o tempo anda agora. "dt" é o tempo de verdade. */
  ritmo(dt) {
    const { d, cena: { jogador } } = this;
    const antes = this.lento;
    if (jogador.parada && !(jogador.esquivando > 0)) this.quieto += dt;
    else {
      this.quieto = 0;
      this.folego = min(d.dura, this.folego + (d.dura / d.enche) * dt);
      if (this.folego >= d.minimo) this.cansado = false;
    }
    this.lento = !this.cansado && this.quieto >= d.depois;
    if (this.lento && (this.folego -= dt) <= 0) { this.folego = 0; this.cansado = true; this.lento = false; }
    if (this.lento !== antes) tocar(this.lento ? 'horaPara' : 'horaVolta');
    this.pinta = max(0, min(1, this.pinta + (this.lento ? dt : -dt) * 6));
    return this.lento ? d.ritmo : 1;
  }

  /** Suas magias não sentem a demora. */
  get pressa() { return this.lento ? 1 / this.d.ritmo : 1; }

  desenhar(tempo) {
    this.veu?.setAlpha(0.34 * this.pinta).setVisible(this.pinta > 0);
    const g = this.relogio.clear();
    const { d, folego, cena: { jogador } } = this;
    if (this.pinta <= 0 && folego >= d.dura) return;
    // Doze horas em volta dos pés: as acesas são o tempo que ainda dá para segurar.
    const x = round(jogador.x);
    const y = round(jogador.y + 4);
    const acesas = Math.ceil((folego / d.dura) * HORAS);
    const r = 38 + 14 * this.pinta;
    const alto = 0.56; // o mostrador deitado no chão
    if (this.pinta > 0) g.lineStyle(3, CEU, 1).strokeEllipse(x, y, r * 2 + 14, (r * 2 + 14) * alto).lineStyle(1, PONTEIRO, 1).strokeEllipse(x, y, r * 2 + 14, (r * 2 + 14) * alto);
    for (let i = 0; i < HORAS; i++) {
      const a = (i / HORAS) * TAU - PI / 2;
      const m = i % 3 === 0 ? 3 : 2;
      g.fillStyle(i < acesas ? PONTEIRO : APAGADA, i < acesas ? 1 : 0.8).fillRect(round(x + cos(a) * r) - m, round(y + sin(a) * r * alto) - m, m * 2, m * 2);
    }
    if (this.pinta <= 0) return;
    const a = (1 - folego / d.dura) * TAU - PI / 2;
    g.lineStyle(3, PONTEIRO, 1).lineBetween(x, y, x + cos(a) * r * 0.82, y + sin(a) * r * 0.82 * alto);
  }
}
