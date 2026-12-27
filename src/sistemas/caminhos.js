import { CAMINHOS, NIVEL_DO_CAMINHO } from '../dados/caminhos.js';

const INTEIROS = new Set(['alvos', 'soldados', 'blocos', 'estacas', 'raio', 'cura', 'largura', 'abates']);

/** Magias que já chegaram ao nível 3 e ainda não escolheram o caminho. */
export const caminhosDevidos = (estado) => Object.keys(estado.poderes).filter((id) => CAMINHOS[id] && estado.poderes[id] >= NIVEL_DO_CAMINHO && !estado.caminhos[id]);

/** A escolha vale a partida toda: se a magia for fundida e voltar, ela volta com o mesmo caminho. */
export function seguirCaminho(estado, magia, id) { estado.caminhos[magia] = id; }

/** O caminho que age agora na magia, ou null. Abaixo do nível 3 ele ainda dorme; "nivel" pergunta por outro nível. */
export const caminhoDe = (estado, magia, nivel = estado.poderes[magia]) => (nivel >= NIVEL_DO_CAMINHO && CAMINHOS[magia]?.[estado.caminhos?.[magia]]) || null;

/** As duas cartas da escolha. */
export const cartasDoCaminho = (magia) => Object.keys(CAMINHOS[magia]).map((id) => ({ tipo: 'caminho', id, magia, nivel: 0 }));

/** Os nomes dos números, sem os que o caminho deixou sem uso. */
export const rotulosDe = (dados, caminho) => (caminho?.rotulos ? Object.fromEntries(Object.entries({ ...dados.rotulos, ...caminho.rotulos }).filter(([, r]) => r)) : dados.rotulos);

const prontos = new Map();

/** Os números da magia neste nível, já com o que o caminho muda. São sempre os mesmos objetos, então dá para chamar a cada quadro. */
export function numerosDe(dados, nivel, caminho = null) {
  const n = dados.niveis[nivel - 1];
  if (!caminho || !(caminho.vezes || caminho.soma || caminho.troca)) return n;
  if (!prontos.has(caminho)) prontos.set(caminho, new Map());
  const guardados = prontos.get(caminho);
  if (!guardados.has(n)) {
    const novo = { ...n };
    const cada = (v, fn) => (Array.isArray(v) ? v.map(fn) : fn(v, 0));
    for (const [k, f] of Object.entries(caminho.vezes ?? {})) novo[k] = cada(n[k], (v, i) => { const r = v * (Array.isArray(f) ? f[i] : f); return INTEIROS.has(k) ? Math.ceil(r - 1e-9) : Math.round(r * 10) / 10; });
    for (const [k, s] of Object.entries(caminho.soma ?? {})) novo[k] = cada(n[k], (v) => v + s);
    guardados.set(n, Object.assign(novo, caminho.troca));
  }
  return guardados.get(n);
}
