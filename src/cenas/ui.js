import { COR } from '../arte/paleta.js';

/** Texto na fonte do jogo. origem: 0 esquerda, 0.5 centro, 1 direita. */
export function texto(cena, x, y, conteudo, { cor = COR.texto, escala = 1, origem = 0, contorno = false, largura = 0, alinhar = 0 } = {}) {
  // Os tamanhos 2 e 4 têm letras próprias, com as curvas alisadas.
  const propria = escala === 2 || escala === 4;
  const t = cena.add.bitmapText(x, y, `${contorno ? 'fonteContorno' : 'fonte'}${propria ? escala : ''}`, '').setTint(cor).setScale(propria ? 1 : escala).setOrigin(origem, 0);
  if (largura) t.setMaxWidth(largura);
  t.align = alinhar;
  return t.setText(conteudo);
}

export function relogio(segundos) {
  const s = Math.floor(segundos);
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

export const milhar = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');

const GRANDES = [[1e12, 'tri'], [1e9, 'bi'], [1e6, 'mi'], [1e3, 'mil']];
/** Inteiro até 99.999; daí em diante, "189,7 mil", "612 mi", "7,6 bi". "arredondar" é Math.floor ou Math.ceil. */
export function abreviado(n, arredondar = Math.floor) {
  if (n < 1e5) return milhar(n);
  const [casa] = GRANDES.find(([c]) => n >= c);
  const redondo = arredondar(n / (casa / 10)) * (casa / 10); // arredondado antes de escolher o nome: 999.999 para cima é 1 mi
  const [c, nome] = GRANDES.find(([g]) => redondo >= g);
  const decimos = Math.round(redondo / (c / 10));
  return `${milhar(Math.floor(decimos / 10))}${decimos % 10 ? `,${decimos % 10}` : ''} ${nome}`;
}

/** "12.450 / 30.000" na barra do chefe. Com ele de pé, nunca se lê zero; ferido, nunca parece cheio, porque a atual desce e a cheia sobe. */
export function vidaEmNumero({ parteDaVida, vidaDaBarra }) {
  const cheia = Math.ceil(vidaDaBarra);
  const atual = Math.min(cheia, Math.ceil(Math.max(0, parteDaVida) * vidaDaBarra * (1 - 1e-15) - 1e-6));
  const total = abreviado(cheia, Math.ceil);
  return `${atual >= cheia ? total : abreviado(atual)} / ${total}`;
}

/** O item mais perto na direção pedida, ou -1. O desvio lateral pesa mais que a distância. */
export function vizinho(itens, foco, dx, dy) {
  const a = itens[foco];
  const centro = (q) => [q.x + q.l / 2, q.y + q.a / 2];
  const [ax, ay] = centro(a);
  let melhor = Infinity;
  let achado = -1;
  itens.forEach((q, i) => {
    if (q === a) return;
    const [x, y] = centro(q);
    const frente = dx ? (x - ax) * dx : (y - ay) * dy;
    if (frente < 6) return;
    const lado = dx ? Math.max(0, Math.abs(y - ay) - (q.a + a.a) / 2 + 4) : Math.max(0, Math.abs(x - ax) - (q.l + a.l) / 2 + 4);
    const nota = frente + lado * 3;
    if (nota < melhor) { melhor = nota; achado = i; }
  });
  return achado;
}

/** Quantas moedas você tem, com o ícone, terminando em x. */
export function moedas(cena, x, y, quantas) {
  const t = texto(cena, x, y, milhar(quantas), { origem: 1, cor: COR.ouro, contorno: true });
  return [t, cena.add.image(x - t.width - 12, y + 6, 'arte', 'icone_moeda')];
}

/** Uma estrela por degrau de raridade, para ela não depender só da cor. Com "fila", elas crescem para a esquerda, em linhas. */
export const estrelas = (cena, x, y, quantas, cor, fila = 0) => Array.from({ length: quantas }, (_, i) => cena.add.image(fila ? x - (i % fila) * 11 : x + i * 11, y + (fila ? Math.floor(i / fila) * 11 : 0), 'arte', 'estrela').setTint(cor));
