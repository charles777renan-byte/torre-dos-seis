import { Especial } from './Especial.js';
import { tocar } from '../sistemas/som.js';
import { conjuntoDeTres } from '../sistemas/equipamentos.js';

const LONGE = 600; // mais que isto da partida não foi andando, e não há volta

/**
 * Só de Asahi: atravessa a horda em chamas, deixa o chão aceso e explode onde para.
 * Com as três peças do Sol da Manhã, usar de novo em até 2 s leva de volta ao ponto de partida.
 */
export class CargaEmChamas extends Especial {
  constructor(cena, dados) {
    super(cena, dados);
    this.falta = 0; // pixels até parar
    this.feridos = new Set();
    this.origem = { x: 0, y: 0 };
    this.volta = 0; // segundos que ainda dá para voltar
    this.parte = 1; // a volta causa só uma parte do dano
    this.marca = null;
  }

  get emVolta() { return this.correndo ? 0 : this.volta / (conjuntoDeTres(this.cena.estado)?.janela ?? 1); }

  /** Aonde a volta leva: a partida, ou até onde ela alcança. */
  get chegada() {
    const { jogador, estado } = this.cena;
    const dx = this.origem.x - jogador.x;
    const dy = this.origem.y - jogador.y;
    const d = Math.hypot(dx, dy) || 1;
    const anda = Math.min(d, conjuntoDeTres(estado)?.distancia ?? 0);
    return { x: jogador.x + (dx / d) * anda, y: jogador.y + (dy / d) * anda, dx: dx / d, dy: dy / d, d, anda };
  }

  usar() {
    if (this.correndo) return false;
    if (this.volta <= 0) return super.usar();
    const { dx, dy, anda } = this.chegada;
    this.volta = 0;
    this.correr(dx, dy, Math.max(8, anda), conjuntoDeTres(this.cena.estado).parte);
    tocar('cargaVolta');
    return true;
  }

  get correndo() { return this.falta > 0; }

  dano(d, porNivel) { const { cena, dados } = this; return (dados[d] + dados[porNivel] * (cena.estado.nivel - 1)) * cena.atuais.dano * this.parte; }

  ativar() {
    const { jogador } = this.cena;
    this.origem = { x: jogador.x, y: jogador.y };
    this.correr(jogador.parada ? jogador.olhar : jogador.dir.x, jogador.parada ? 0 : jogador.dir.y, this.dados.distancia, 1);
    tocar('carga');
  }

  correr(dx, dy, distancia, parte) {
    const { cena, dados } = this;
    const { jogador } = cena;
    Object.assign(this, { dx, dy, parte, falta: distancia });
    if (Math.abs(dx) > 0.1) jogador.olhar = Math.sign(dx);
    this.rastro = 0;
    this.feridos.clear();
    cena.efeitos.anim('batida', 5, jogador.x, jogador.y + 6, { escala: 1.6, duracao: 0.24, camada: 9 });
    cena.efeitos.anim('lanca_chama', 5, jogador.x, jogador.y - 4, { angulo: Math.atan2(this.dy, this.dx), duracao: distancia / dados.velocidade + 0.06, camada: 19.2, seguir: jogador, escala: 1.15 });
    cena.efeitos.tremer(2, 160);
  }

  avancar(dt) {
    super.avancar(dt);
    if (this.falta <= 0) {
      this.volta = this.volta > dt && this.chegada.d < LONGE ? this.volta - dt : 0;
      return;
    }
    const { cena, dados } = this;
    const { jogador, efeitos } = cena;
    const passo = Math.min(this.falta, dados.velocidade * dt);
    jogador.x += this.dx * passo;
    jogador.y += this.dy * passo;
    this.falta -= passo;
    jogador.invulneravel = Math.max(jogador.invulneravel, 0.15);
    jogador.posar('avanco_0', 0.08);
    const dano = this.dano('dano', 'danoPorNivel');
    cena.horda.noCirculo(jogador.x, jogador.y, dados.largura, (e) => {
      if (this.feridos.has(e)) return;
      this.feridos.add(e);
      cena.danificar(e, dano, 'cargaChamas', jogador.x - this.dx * 20, jogador.y - this.dy * 20, 190);
    });
    if ((this.rastro -= passo) <= 0) {
      this.rastro = dados.passo;
      const ida = this.parte === 1; // na volta, o chão já está aceso
      if (ida) cena.brasas.acender(jogador.x, jogador.y + 6, 22, dados.brasa, dano * dados.parteDaBrasa, 'cargaChamas');
      efeitos.imagem(jogador.x, jogador.y, ida ? 0xff7a2c : 0xffd35c, { quadro: 'avanco_0', espelhar: jogador.olhar < 0, alfa: 0.7, duracao: 0.26 });
    }
    if (this.falta <= 0) { this.explodir(); jogador.lancar?.(this.dx, this.dy); }
  }

  explodir() {
    const { cena, dados } = this;
    const { jogador: { x, y }, efeitos } = cena;
    const raio = dados.raio * cena.atuais.area;
    cena.jogador.invulneravel = Math.max(cena.jogador.invulneravel, dados.invulneravel);
    cena.jogador.posar('golpe_2', 0.25);
    efeitos.explosao(x, y, raio);
    efeitos.anim('racha_chao', 7, x, y + 6, { escala: raio / 44, duracao: 0.7, camada: 4 });
    efeitos.fogo.explode(24, x, y);
    efeitos.tremer(4, 220);
    efeitos.congelar(50);
    const dano = this.dano('explosao', 'explosaoPorNivel');
    cena.horda.noCirculo(x, y, raio, (e) => cena.danificar(e, dano, 'cargaChamas', x, y, 260));
    tocar('cargaFim');
    const tres = this.parte === 1 && conjuntoDeTres(cena.estado);
    if (!tres) return;
    this.volta = tres.janela;
    cena.dicas?.mostrar('idaEVolta');
  }

  aoTrocarDeAndar() { this.volta = 0; }

  destruir() { this.marca?.destroy(); }

  /** Enquanto dá para voltar, uma marca de fogo no chão mostra aonde a volta leva e se fecha com o tempo. */
  desenhar(tempo) {
    const parte = this.emVolta;
    if (parte <= 0 && !this.marca) return;
    const { cena } = this;
    const g = (this.marca ??= cena.add.graphics().setDepth(9.6)).clear();
    if (parte <= 0 || cena.morrendo >= 0) return;
    const { x, y, dx, dy, anda } = this.chegada;
    for (let d = 14 + ((tempo * 40) % 10); d < anda - 8; d += 10) g.fillStyle(0xffd35c, 0.85).fillRect(Math.round(x - dx * d) - 1, Math.round(y - dy * d) + 5, 2, 2);
    g.lineStyle(2, 0xff7a2c, 0.9).strokeEllipse(x, y + 6, 30, 16).lineStyle(1, 0xfff0b0, 1).strokeEllipse(x, y + 6, 8 + 20 * parte, 4 + 11 * parte);
  }
}
