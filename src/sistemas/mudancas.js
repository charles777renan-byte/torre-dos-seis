// O que uma carta muda, em números: "antes → depois".
import { larguraDe } from '../arte/fonte.js';
import { JOGADOR } from '../dados/jogador.js';
import { calcularAtributos } from './atributos.js';
import { aplicarCarta, dadosDoPoder, mudancasDoCaminho, mudancasDoNivel } from './cartas.js';
import { manaExtra } from './pactos.js';
import { caminhoDe } from './caminhos.js';
import { RUPTURAS } from '../dados/rupturas.js';
import { valoresDe } from '../dados/bigorna.js';
import { rupturaCom, valorDe } from './rupturas.js';

const porcento = (v) => { const n = Math.round(v * 100); return `${n >= 0 ? '+' : ''}${n}%`; };
const decimal = (v) => String(Math.round(v * 10) / 10).replace('.', ',');

/** Os atributos de Asahi, prontos para a tela. "bom" cresce quando o atributo melhora. */
export function fichaDeAtributos(estado) {
  const a = calcularAtributos(estado);
  const linha = (nome, texto, bom) => ({ nome, texto, bom });
  return [
    linha('Vida', `${Math.ceil(estado.vida)}/${a.vidaMax}`, a.vidaMax + estado.vida / 1e4),
    linha('Dano', porcento(a.dano - 1), a.dano),
    linha('Área', porcento(a.area - 1), a.area),
    linha('Recarga', porcento(a.recarga - 1), -a.recarga),
    linha('Velocidade', String(Math.round(a.velocidade)), a.velocidade),
    linha('Coleta', porcento(a.coleta / JOGADOR.raioColeta - 1), a.coleta),
    linha('Crítico', `${Math.round(a.critico * 100)}%`, a.critico),
    linha('Dano sofrido', porcento(a.defesa - 1), -a.defesa),
    linha('Mana', porcento(manaExtra(estado)), manaExtra(estado)),
    linha('Esquiva', `${decimal(a.esquiva)} s`, -a.esquiva),
  ];
}

/** A ficha depois de aceitar a carta, sem mexer no estado da partida. */
export function fichaCom(carta, estado) {
  const copia = structuredClone(estado);
  if (carta.tipo !== 'reliquia' && carta.tipo !== 'peca') aplicarCarta(copia, carta);
  return fichaDeAtributos(copia);
}

/** O número da Ruptura que sobe. A que acaba de chegar não tem antes: a carta mostra o que ela faz e, na Bigorna, também com que número ela vem. */
function mudancasDaRuptura(carta, estado) {
  const tem = rupturaCom(estado, carta.magia, carta.id);
  if (!tem && !carta.bigorna) return [];
  const { rotulo, mostra, sufixo = '' } = RUPTURAS[carta.id];
  return [{ nome: rotulo, antes: tem && mostra(valorDe(tem)), depois: `${mostra(valoresDe(carta)[carta.nivel - 1])}${sufixo}` }];
}

/** [{ nome, antes, depois }]. Poder novo e fusão não têm antes: a carta mostra o que eles fazem. */
export function mudancasDaCarta(carta, estado) {
  if (carta.tipo === 'poder') return carta.nivel > 1 ? mudancasDoNivel(dadosDoPoder(carta.id), carta.nivel, caminhoDe(estado, carta.id, carta.nivel)) : [];
  if (carta.tipo === 'caminho') return mudancasDoCaminho(carta.magia, carta.id, estado.poderes[carta.magia]);
  if (carta.tipo === 'fusao') return [];
  if (carta.tipo === 'ruptura') return mudancasDaRuptura(carta, estado);
  const depois = fichaCom(carta, estado);
  return fichaDeAtributos(estado).flatMap((a, i) => (a.texto === depois[i].texto ? [] : [{ nome: a.nome, antes: a.texto, depois: depois[i].texto, ...(depois[i].bom < a.bom ? { pior: true } : {}) }]));
}

/** Arruma as mudanças em linhas de até "largura". Cada pedaço: { t, x, papel }. Sem "antes", só o valor novo. */
export function emLinhas(mudancas, largura) {
  const linhas = [];
  let x = Infinity;
  for (const { nome, antes, depois, pior } of mudancas) {
    const pedacos = [[nome, 'nome', 5], ...(antes === null ? [] : [[antes, 'antes', 4], ['→', 'nome', 4]]), [depois, pior ? 'pior' : 'depois', 12]];
    const total = pedacos.reduce((s, [t, , vao]) => s + larguraDe(t) + vao, -12);
    if (x + total > largura) { linhas.push([]); x = 0; }
    for (const [t, papel, vao] of pedacos) { linhas.at(-1).push({ t, x, papel }); x += larguraDe(t) + vao; }
  }
  return linhas;
}

/** Quebra um texto pela largura real das letras. */
export function quebrar(frase, largura) {
  const linhas = [''];
  for (const p of frase.split(' ')) {
    const junto = linhas.at(-1) ? `${linhas.at(-1)} ${p}` : p;
    if (larguraDe(junto) > largura && linhas.at(-1)) linhas.push(p); else linhas[linhas.length - 1] = junto;
  }
  return linhas;
}
