// Procura uma saída patinando. Serve ao simulador (no navegador) e aos testes (no Node).
import { fereEm, fimDoPerigo } from '../src/sistemas/perigo.js';
import { passoNoGelo, topoNoGelo } from '../src/sistemas/gelo.js';
import { lavaDaqui, quandoSobe } from '../src/sistemas/saidaSeca.js';

const DT = 1 / 60;
const PASSOS = 3; // quadros entre uma decisão e a próxima
const CELULA = 6;
const MUITOS = 600; // caminhos vivos ao mesmo tempo; passando disto, um sorteio os afina
const RAMOS = 10; // lugares sorteados a cada nova mira do chefe
const PERTO_DO_MEIO = 50; // do olho: aqui dá para soltar as teclas e deslizar até parar
const DIRECOES = [[0, 0]];
for (let i = 0; i < 8; i++) DIRECOES.push([Math.cos((i * Math.PI) / 4), Math.sin((i * Math.PI) / 4)]);

/** Direção em que se estava indo, e a pressa de quem entra no golpe já no topo do gelo. O nono caso é ter soltado tudo. */
export function embalo(v, entrada = 1.4) {
  const solto = Math.random() < 1 / 9;
  const d = DIRECOES[1 + Math.floor(Math.random() * 8)];
  const s = entrada > 1 ? Math.min(topoNoGelo(v), v * entrada) : v * entrada;
  return { vx: d[0] * s, vy: d[1] * s, dir: solto ? DIRECOES[0] : d };
}

/**
 * Existe algum jeito de patinar até o fim de todos os perigos sem levar golpe?
 * perigos: a lista do jogo, com "t" no começo de tudo. proibido(x, y, t): encostar aqui fere. livrar(p, t): blocos e paredes empurram p.
 * passo: como o corpo anda. O padrão é o gelo; no chão firme, passoNoFirme. leva(p, t): { x, y } em px/s do que arrasta você, ou null.
 * mare: a lava do andar, na fase em que está agora; pisar nela conta como golpe.
 * fila: [{ falta, mirar(p) }], golpes que só miram depois; mirar devolve os perigos novos.
 */
export function haSaida({ perigos, heroi, dir, v = 90, reacao = 0.2, proibido = null, livrar = null, fila = [], passo = passoNoGelo, leva = null, mare = null }) {
  const sobe = quandoSobe(mare);
  const lista = perigos.map((p) => ({ p, nasceu: 0 }));
  const comeco = [{ x: heroi.x, y: heroi.y, vx: heroi.vx, vy: heroi.vy }];
  return simples(comeco[0], 0, lista, fila) || aoOlho(comeco[0], lista) || seguir(comeco, 0, lista, fila);

  function fim(lista) { return Math.max(0, ...lista.map(({ p, nasceu }) => nasceu + fimDoPerigo(p) - p.t)); }

  /** Anda alguns quadros numa direção. Devolve null se levou golpe. */
  function andar(c, d, t, ativos) {
    const n = { x: c.x, y: c.y, vx: c.vx, vy: c.vy };
    for (let i = 1; i <= PASSOS; i++) {
      passo(n, d[0], d[1], v, DT);
      n.x += n.vx * DT;
      n.y += n.vy * DT;
      const q = t + i * DT;
      if (leva) { const e = leva(n, q); if (e) { n.x += e.x * DT; n.y += e.y * DT; } }
      if (livrar) {
        const { x, y } = n;
        if (livrar(n, q)) { // o que ia contra a parede se perde
          const dx = n.x - x; const dy = n.y - y; const l = Math.hypot(dx, dy) || 1;
          const contra = (n.vx * dx + n.vy * dy) / l;
          if (contra < 0) { n.vx -= (contra * dx) / l; n.vy -= (contra * dy) / l; }
        }
      }
      if (proibido?.(n.x, n.y, q) || (mare && lavaDaqui(mare, n.x, n.y, q, sobe))) return null;
      for (const { p, nasceu } of ativos) if (fereEm(p, p.t + q - nasceu, n.x, n.y)) return null;
    }
    return n;
  }

  /** Quase sempre basta escolher um lado a cada golpe e ir: testa isso antes de abrir o leque. */
  function simples(c, t, lista, fila) {
    if (t < reacao - 1e-6) { c = reto(c, dir, t, reacao, lista); t = reacao; if (!c) return false; }
    const ate = Math.max(t, fila.length ? fila[0].falta : fim(lista));
    return DIRECOES.some((d) => {
      const n = reto(c, d, t, ate, lista);
      if (!n || !fila.length) return Boolean(n);
      return simples(n, ate, [...lista, ...fila[0].mirar(n).map((p) => ({ p, nasceu: ate }))], fila.slice(1));
    });
  }

  /** Onde o seguro é o meio de um anel parado, a mão de uma pessoa é uma só: ir para ele e soltar. A procura larga perde esse caminho quando afina os outros. */
  function aoOlho(c, lista) {
    const olho = lista.find(({ p }) => p.parado)?.p;
    if (!olho || fila.length) return false;
    for (let t = 0; t < fim(lista) && c; t += PASSOS * DT) {
      const [dx, dy] = [olho.x - c.x, olho.y - c.y];
      const longe = Math.hypot(dx, dy) > PERTO_DO_MEIO;
      const d = t < reacao - 1e-6 ? dir : longe ? DIRECOES[1 + ((Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8)] : DIRECOES[0];
      c = andar(c, d, t, lista);
    }
    return Boolean(c);
  }

  function seguir(vivos, t, lista, fila) {
    const ate = fila.length ? fila[0].falta : fim(lista);
    while (t < ate - 1e-6 && vivos.length) {
      const ativos = lista.filter(({ p, nasceu }) => { const q = p.t + t - nasceu; return q + PASSOS * DT >= p.aviso && q < fimDoPerigo(p); });
      const novos = new Map();
      for (const c of vivos) {
        for (const d of t < reacao - 1e-6 ? [dir] : DIRECOES) {
          const n = andar(c, d, t, ativos);
          if (!n) continue;
          const s = Math.hypot(n.vx, n.vy);
          const lado = s < 25 ? 0 : 1 + (Math.round(Math.atan2(n.vy, n.vx) / (Math.PI / 2)) & 3);
          novos.set(`${Math.round(n.x / CELULA)},${Math.round(n.y / CELULA)},${Math.min(2, Math.floor(s / 50))},${lado}`, n);
        }
      }
      vivos = [...novos.values()];
      if (vivos.length > MUITOS) vivos = vivos.filter(() => Math.random() < MUITOS / novos.size);
      t += PASSOS * DT;
    }
    if (!vivos.length || !fila.length) return vivos.length > 0;
    const [agora, ...depois] = fila;
    for (let i = 0; i < RAMOS; i++) {
      const c = vivos[Math.floor(Math.random() * vivos.length)];
      const novos = agora.mirar(c).map((p) => ({ p, nasceu: t }));
      if (seguir([c], t, [...lista, ...novos], depois)) return true;
    }
    return false;
  }

  /** Segue numa direção só. Devolve onde chegou, ou null se levou golpe. */
  function reto(c, d, t, ate, lista) {
    let n = c;
    for (; t < ate - 1e-6; t += PASSOS * DT) {
      const ativos = lista.filter(({ p, nasceu }) => { const q = p.t + t - nasceu; return q + PASSOS * DT >= p.aviso && q < fimDoPerigo(p); });
      n = andar(n, d, t, ativos);
      if (!n) return null;
    }
    return n;
  }
}
