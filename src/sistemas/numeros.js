export const milhar = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.');

const GRANDES = [[1e12, 'tri'], [1e9, 'bi'], [1e6, 'mi'], [1e3, 'mil']];
/** Inteiro abaixo de "desde"; daí em diante, "189,7 mil", "612 mi", "7,6 bi". "arredondar" é Math.floor ou Math.ceil. */
export function abreviado(valor, desde = 1e5, arredondar = Math.floor) {
  const n = Math.round(valor);
  if (n < desde) return milhar(n);
  const [casa] = GRANDES.find(([c]) => n >= c);
  const redondo = arredondar(n / (casa / 10)) * (casa / 10); // arredondado antes de escolher o nome: 999.999 para cima é 1 mi
  const [c, nome] = GRANDES.find(([g]) => redondo >= g);
  const decimos = Math.round(redondo / (c / 10));
  return `${milhar(Math.floor(decimos / 10))}${decimos % 10 ? `,${decimos % 10}` : ''} ${nome}`;
}

/** O dano que salta na luta: mais curto, porque são muitos ao mesmo tempo. */
export const danoEmNumero = (valor) => abreviado(valor, 1e4);
