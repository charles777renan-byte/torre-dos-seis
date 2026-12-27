import { CICLO, EVENTOS, BONUS_FAVORECIDO, BONUS_DUPLO } from '../dados/eventos.js';
import { AGENDA } from '../dados/chefes.js';
import { FUSOES } from '../dados/fusoes.js';
import { ANDARES } from '../dados/andares/index.js';

const SACO = ['lua', 'nevasca', 'tempestade', 'fendas']; // os de um andar que não diz quais aceita

/** Um evento por andar. O que vale em cada instante depende só do relógio do andar. */
export class Calendario {
  constructor(sorte = Math.random) {
    this.sorte = sorte;
    this.ordem = [];
    this.forcado = null;
    this.andar = 0;
    this.duracao = CICLO.duracao; // uma Provação a estica
  }

  proximoAndar() {
    this.andar++;
    this.forcado = null;
    this.idDe(this.andar); // já sorteado quando a subida é guardada
  }

  /** Evento do andar n (1, 2, 3...). Onde o andar não escolhe os seus, todos aparecem antes de algum se repetir. */
  idDe(n) {
    while (this.ordem.length < n) {
      const { eventos } = ANDARES[this.ordem.length % ANDARES.length];
      if (eventos) this.ordem.push(this.tirar(eventos)); else this.ordem.push(...this.embaralhar());
    }
    return this.ordem[n - 1];
  }

  /** Um dos que o andar aceita, longe dos dois últimos vistos. */
  tirar(eventos) {
    const outros = eventos.filter((id) => !this.ordem.slice(-2).includes(id));
    const lista = outros.length ? outros : eventos;
    return lista[Math.floor(this.sorte() * lista.length)];
  }

  /** Os quatro embaralhados, para os andares sem lista que vêm em seguida. Entram juntos porque a subida guarda a ordem, e não o que sobrou no saco. */
  embaralhar() {
    const saco = [...SACO];
    for (let i = saco.length - 1; i > 0; i--) {
      const j = Math.floor(this.sorte() * (i + 1));
      [saco[i], saco[j]] = [saco[j], saco[i]];
    }
    if (saco[0] === this.ordem.at(-1)) saco.push(saco.shift());
    let seguidos = 1;
    while (seguidos < saco.length && !ANDARES[(this.ordem.length + seguidos) % ANDARES.length].eventos) seguidos++;
    return saco.slice(0, seguidos);
  }

  /** Adianta um evento. Usado no modo de teste. */
  forcar(id, tempo, aviso = CICLO.aviso) { this.forcado = { id, inicio: tempo + aviso }; }

  /** { id, inicio, fase: aviso | ativo | saida, falta, forca } ou null. */
  em(tempo) {
    if (this.forcado) {
      const f = this.descrever(this.forcado.id, this.forcado.inicio, tempo);
      if (f) return f;
      this.forcado = null;
    }
    return this.andar ? this.descrever(this.idDe(this.andar), CICLO.inicio, tempo) : null;
  }

  descrever(id, inicio, tempo) {
    const d = tempo - inicio;
    if (d < -CICLO.aviso || d >= this.duracao + CICLO.saida) return null;
    if (d < 0) return { id, inicio, fase: 'aviso', falta: -d, forca: 1 + d / CICLO.aviso };
    if (d < this.duracao) return { id, inicio, fase: 'ativo', falta: this.duracao - d, forca: 1 };
    return { id, inicio, fase: 'saida', falta: 0, forca: 1 - (d - this.duracao) / CICLO.saida };
  }
}

/** Quanto o evento multiplica o dano de um poder ou fusão. */
export function bonusDoEvento(idEvento, fonte) {
  const { favorece } = EVENTOS[idEvento];
  const elementos = FUSOES[fonte]?.par ?? [fonte];
  const n = elementos.filter((e) => favorece.includes(e)).length;
  return n === 0 ? 1 : n === 2 ? BONUS_DUPLO : BONUS_FAVORECIDO;
}

/** Segundos até o chefe do andar, só durante o aviso; senão null. */
export function avisoDoChefe(noAndar) {
  const falta = AGENDA.chega - noAndar;
  return falta > 0 && falta <= AGENDA.aviso ? falta : null;
}

/** Ataques que um chefe pode usar com esta fração de vida e nesta volta. */
export function ataquesLiberados(dados, ciclo, parteDaVida) {
  return dados.ataques.filter((a) => ciclo >= (a.ciclo ?? 0) && parteDaVida <= (a.vida ?? 1)).map((a) => a.id);
}
