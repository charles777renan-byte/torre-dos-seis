import { Golpe } from './Golpe.js';
import { tocar } from '../sistemas/som.js';

const POSE = 0.14; // segundos de cada estocada na tela
const FIO = 0xffe14a;

/**
 * Rai: estocadas rápidas e estreitas à frente, uma mão de cada vez. Quando a primeira é crítica, uma faísca salta para os vizinhos.
 * O Embalo Elétrico garante esse crítico: quem conta a corrida são as peças dele (entidades/PecasDeRai.js).
 */
export class ParDeFaiscas extends Golpe {
  constructor(cena, dados) {
    super(cena, dados);
    this.angulo = 0;
    this.certeiro = false; // enquanto vale, todo acerto deste golpe é crítico
    this.foiCritico = false; // quem marca é o jogo, quando um acerto daqui sai crítico
  }

  get pecas() { return this.cena.dons?.doHeroi; }

  alcance(atributos) { return this.n.alcance * atributos.area; }

  /** O Cajado Para-Raios põe uma estocada a mais. */
  get quantas() { return this.n.estocadas + this.cena.estado.equipamento.batidas; }

  bater(batida, n, atributos, jogador) {
    const { cena, dados } = this;
    const alvo = this.alvo(this.alcance(atributos) + 20);
    if (alvo) this.angulo = Math.atan2(alvo.y - jogador.y, alvo.x - jogador.x);
    const [dx, dy] = [Math.cos(this.angulo), Math.sin(this.angulo)];
    // Ele se vira para quem vai levar, mesmo fugindo para o outro lado.
    jogador.mirar(Math.abs(dx) > 0.05 ? Math.sign(dx) : jogador.olhar, POSE + dados.intervalo);
    const ultima = Boolean(n.atravessa) && batida === this.quantas - 1;
    jogador.posar(ultima ? 'golpe_2' : `golpe_${batida % 2}`, ultima ? POSE * 2 : POSE, true);
    const longe = this.alcance(atributos) * (ultima ? dados.fim.alcance : 1);
    // Uma estocada sai um pouco acima da outra: são duas mãos.
    const desvio = ultima ? 0 : batida % 2 ? 4 : -4;
    this.riscar(this.pecas?.arco ?? 'par', jogador.x, jogador.y, { escala: longe / 60, angulo: this.angulo + (desvio / longe), espelhar: batida % 2 === 1, duracao: ultima ? 0.26 : 0.17 });
    const primeira = batida === 0;
    this.certeiro = primeira && Boolean(this.pecas?.gastarEmbalo?.());
    const embalado = this.certeiro;
    this.foiCritico = false;
    const dano = this.forca(n.dano) * (ultima ? dados.fim.dano : 1);
    let atingido = null;
    let perto = Infinity;
    cena.horda.naFaixa(jogador.x, jogador.y, jogador.x + dx * longe, jogador.y + dy * longe, dados.largura * atributos.area, (e) => {
      const d = Math.hypot(e.x - jogador.x, e.y - jogador.y);
      if (d < perto) { perto = d; atingido = e; }
      cena.danificar(e, dano, dados.id, jogador.x, jogador.y, dados.empurrao * (ultima ? 2 : 1));
    });
    if (ultima) cena.efeitos.coice(this.angulo, 2);
    tocar(embalado ? 'estocadaForte' : 'estocada', jogador);
    if (primeira && this.foiCritico && atingido) this.saltar(atingido, n.saltos, dano * dados.salto.parte, atributos);
    this.certeiro = false;
    if (embalado) this.pecas.golpeDoEmbalo?.();
  }

  /** A faísca pula de um em um, sempre para o mais perto que ainda não levou. */
  saltar(de, quantos, dano, atributos) {
    const { cena, dados } = this;
    const vistos = new Set([de]);
    let { x, y } = de;
    this.certeiro = true; // ela carrega o crítico da estocada
    for (let i = 0; i < quantos; i++) {
      const outro = cena.horda.maisProximos(x, y, dados.salto.alcance * atributos.area, vistos.size + 1).find((e) => !vistos.has(e) && !e.intocavel);
      if (!outro) break;
      vistos.add(outro);
      cena.efeitos.raio(x, y, outro.x, outro.y, FIO, 0.18, 1);
      cena.efeitos.anim('estalo_raio', 5, outro.x, outro.y - 2, { duracao: 0.22, camada: 13 });
      ({ x, y } = outro);
      cena.danificar(outro, dano, dados.id, x, y, 0);
    }
    if (vistos.size > 1) tocar('faiscaSalta', { x, y });
  }
}
