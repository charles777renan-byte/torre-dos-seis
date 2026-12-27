import { Poder } from '../poderes/Poder.js';
import { formaFinal, nivelDaTecnica } from '../sistemas/tecnicas.js';
import { tocar } from '../sistemas/som.js';

const OLHADA = 0.3; // segundos entre duas conferências da forma final

/** Base das técnicas: um poder que cresce sozinho, avisa quando sobe e, no fim, muda de forma. */
export class Tecnica extends Poder {
  constructor(cena, dados, id) {
    super(cena, dados);
    this.id = id;
    this.nivel = nivelDaTecnica(cena.estado, id);
    this.final = Boolean(cena.estado.tecnicas[id]?.final);
    this.olhada = 0;
  }

  avancar(dt, n, atributos) {
    this.relogio += dt;
    this.crescer();
    this.transformar(dt);
    this.agir(dt, n, atributos);
  }

  /** Os números do nível de agora, para quem precisa deles fora de "agir". */
  get n() { return this.dados.niveis[this.nivel - 1]; }

  /** A faixa só aparece se nada mais importante estiver nela. */
  crescer() {
    const { cena, dados } = this;
    const nivel = nivelDaTecnica(cena.estado, this.id);
    if (nivel === this.nivel || !nivel) return;
    const subiu = nivel > this.nivel;
    this.nivel = nivel;
    if (!subiu) return;
    const { x, y } = cena.jogador;
    cena.efeitos.anim('anel_luz', 6, x, y, { escala: 1.6, duracao: 0.4, camada: 19 });
    if (!cena.mundo.mensagem) cena.mundo.avisar(`${dados.nome} ${nivel}`, 'Sua técnica ficou mais forte', dados.cor, 2.4);
    tocar('golpeSobe');
  }

  /** A forma final chega com o último nível e o elemento no máximo. Fundir a magia não a desfaz. "final" fica no estado, para a festa ser uma só. */
  transformar(dt) {
    if ((this.olhada -= dt) > 0) return;
    this.olhada = OLHADA;
    const { cena, dados, id } = this;
    const minha = cena.estado.tecnicas[id];
    if (!minha) return;
    const antes = Boolean(minha.final);
    this.final = formaFinal(cena.estado, id);
    minha.final = this.final;
    if (!this.final || antes) return;
    const { x, y } = cena.jogador;
    cena.efeitos.anim('forma_final', 8, x, y - 4, { escala: 1, duracao: 0.7, camada: 16 });
    cena.efeitos.luz.explode(34, x, y);
    cena.efeitos.tremer(3, 260);
    cena.efeitos.congelar(90);
    cena.mundo.avisar(dados.final.nome, dados.final.resumo, dados.cor, 4);
    tocar('formaFinal');
  }

  /** O andar mudou: o que estava solto pelo chão fica para trás. */
  aoTrocarDeAndar() {}

  agir(_dt, _n, _atributos) {}
}
