// Liga as famílias de folhas.js à textura 'arte': o operário entrega adiantado, e quem pedir antes da hora recebe o desenho feito aqui.
import { FAMILIAS, LARGURA, familiaDe, montarFolha } from './folhas.js';
import { receberPiso } from './pisos.js';
import { receberGelo } from './gelo.js';
import { receberMascara } from '../sistemas/gelo.js';
import { receberLava } from './lava.js';
import { receberEfeitosDaForja } from './efeitosDaForja.js';
import { receberMapaDaLava } from '../sistemas/lava.js';

const prontas = new Map(); // família → nomes dos quadros
let tex = null;

/** Prende uma família pronta como mais uma folha da textura. Custa cerca de 1 ms. */
function prender({ id, altura, px, nomes, lugares }) {
  const tela = document.createElement('canvas');
  tela.width = LARGURA; tela.height = altura;
  tela.getContext('2d').putImageData(new ImageData(px, LARGURA, altura), 0, 0);
  const folha = tex.source.push(new Phaser.Textures.TextureSource(tex, tela, LARGURA, altura)) - 1;
  for (const { nome, r, p, L, A, sombra } of lugares) tex.add(nome, folha, p.x, p.y, r.l, r.a).setTrim(L, A, r.x, r.y, r.l, r.a).customData.sombra = sombra;
  prontas.set(id, nomes);
}

/** Chamado na abertura, antes dos outros desenhos: a outra linha começa a trabalhar. "primeiras" são as famílias de que se vai precisar antes. */
export function chamarOperario(primeiras = []) {
  try {
    const operario = new Worker(new URL('./operario.js', import.meta.url), { type: 'module' });
    operario.onmessage = ({ data }) => { if (data.piso) receberPiso(data.piso, data.m); else if (data.forja) receberEfeitosDaForja(data.forja); else if (data.gelo) { receberGelo(data.gelo, data.px); receberMascara(data.gelo, data.mascara); } else if (data.lava) { receberLava(data.lava, data.camadas); receberMapaDaLava(data.lava, data.mapa); } else if (!prontas.has(data.id)) prender(data); };
    operario.onerror = () => operario.terminate(); // sem ele o jogo segue: cada família nasce quando for pedida
    operario.postMessage([...new Set([...primeiras.filter((id) => FAMILIAS[id]), ...Object.keys(FAMILIAS)])]);
  } catch { /* navegador sem tarefa em módulo: idem */ }
}

/** Chamado logo depois de a folha principal existir. Quem pedir um quadro que ainda não chegou recebe o desenho feito na hora, e não um vazio. */
export function ligar(cena) {
  tex = cena.textures.get('arte');
  const { get } = tex;
  tex.get = function pegar(nome) {
    if (nome && !Object.hasOwn(this.frames, nome)) garantir(familiaDe(nome));
    return get.call(this, nome);
  };
}

/** Garante uma família agora. Devolve true se teve de desenhar aqui. */
export function garantir(id) {
  if (!tex || !FAMILIAS[id] || prontas.has(id)) return false;
  prender(montarFolha(id));
  return true;
}

/** As famílias que um andar usa: os inimigos, os que só aparecem numa cena dele e o guardião. */
export function familiasDoAndar(andar) {
  const ids = [andar.massa, ...Object.keys(andar.inimigos ?? {}), ...(andar.momentos ?? []).map((m) => m.id), andar.chefe];
  return [...new Set(ids.map((id) => familiaDe(`${id}_`)).filter(Boolean))];
}

/** Garante tudo o que um andar usa, atrás do escuro da passagem. Sem a textura (nos testes), não faz nada. */
export function prepararAndar(andar) { for (const id of familiasDoAndar(andar)) garantir(id); }

/** Os nomes dos quadros de uma família, ou null se não há textura (nos testes). */
export function nomesDe(id) {
  if (!tex) return null;
  garantir(id);
  return prontas.get(id);
}
