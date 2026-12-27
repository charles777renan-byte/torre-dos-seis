// A cena falsa da Fênix, dividida entre fenix.test.js e fenix-rotas.test.js.
import { Fenix } from '../src/chefes/Fenix.js';
import { Mare } from '../src/entidades/Mare.js';
import { Perigos } from '../src/entidades/Perigos.js';
import { Rastros } from '../src/entidades/Rastros.js';
import { CHEFES } from '../src/dados/chefes.js';
import { criarEstado } from '../src/sistemas/estado.js';
import { tocaPerigo } from '../src/sistemas/perigo.js';
globalThis.Phaser ??= { TintModes: { MULTIPLY: 0, FILL: 1 } };

export const F = CHEFES.fenix;
export const DT = 1 / 60;
export const TAU = Math.PI * 2;
export const PES = 6;
const { cos, sin, hypot, random } = Math;
export const sorte = (a, b) => a + random() * (b - a);

/** Cena falsa: Fênix, perigos, fogo e maré de verdade, com desenhos e sons de mentira. O tempo anda na ordem do jogo. */
export function luta({ ciclo = 0, d = 100, a = sorte(0, TAU), vida = 1, evento = null, lava = 'vulcao', onde = null } = {}) {
  const tudo = new Proxy(() => tudo, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : tudo) });
  const sprite = { flipX: false, escala: 1, setFlipX(v) { this.flipX = v; return this; }, setScale(v) { this.escala = v; return this; }, setVisible() { return this; } };
  const cena = {
    estado: Object.assign(criarEstado('asahi'), { andar: 12, tempo: 10 }), efeitos: tudo, especial: { ritmoDe: () => 1, mundoParado: false }, avisos: [], abatidos: [], quedas: 0,
    add: { graphics: () => tudo, image: () => tudo, bitmapText: () => tudo }, dicas: { vistas: [], mostrar(k) { this.vistas.push(k); } },
    mundo: { avisar: (titulo) => cena.avisos.push(titulo) }, desfecho: { comecar: () => { cena.quedas++; return true; } },
    jogador: { x: 0, y: 0, vx: 0, vy: 0, dir: { x: 0, y: 0 }, golpes: 0, passaPorCima: true, invulneravel: 0, causas: [], ferir(dano, causa) { if (this.invulneravel > 0) return false; this.golpes++; this.causas.push(causa?.nome); this.invulneravel = 0.5; return true; } },
    horda: {
      vivos: [], isca: null, fragilizar: (e, tempo, forca) => { e.fragil = forca; e.fragilAte = cena.estado.tempo + tempo; }, deslocar(o, x, y) { o.x += x; o.y += y; },
      criar: (_, x, y) => ({ x, y, vivo: true, vida: 1000, vidaMax: 1000, raio: F.raio, tipo: F, lento: 0, fase: 0, altura: 0, sobe: F.sobe, fragilAte: 0, acumulado: 0, queima: 0, manso: 0, sprite, visual: { quadros: F.quadros, morte: F.morte } }),
      noCirculo(x, y, r, fn) { for (const e of this.vivos) if (hypot(e.x - x, e.y - y) <= r + e.raio) fn(e); },
      naFaixa(x, y, x2, y2, l, fn) { for (const e of this.vivos) if (tocaPerigo({ forma: 'faixa', x, y, x2, y2, largura: l }, 0, e.x, e.y, e.raio)) fn(e); },
    },
    // Como em Jogo.danificar: a vida cai, e só depois se pergunta a ela se acabou.
    danificar(e, dano, fonte) { if (!e.vivo || e.intocavel) return; e.vida -= dano; if (e.vida <= 0 && !e.controle?.resiste?.(fonte)) cena.abater(e, fonte); },
    abater(e, fonte) { e.vivo = false; cena.abatidos.push({ e, fonte }); const c = e.controle; e.controle = null; c?.cair(); },
    projeteis: { ativos: [], apagarDe() {}, disparar() {} },
  };
  cena.perigos = new Perigos(cena);
  cena.rastros = new Rastros(cena);
  cena.mare = new Mare(cena);
  cena.mare.vestirAndar = () => {};
  cena.mare.entrarNoAndar({ lava });
  const fenix = new Fenix(cena, 'fenix', { ciclo, evento });
  fenix.e.controle = fenix;
  cena.quadro = () => {
    cena.estado.tempo += DT;
    fenix.avancar(DT);
    cena.mare.avancar(DT);
    cena.perigos.avancar(DT);
    cena.rastros.avancar(DT);
    cena.jogador.invulneravel -= DT;
  };
  cena.correr = (s) => { for (let i = 0; i < Math.round(s * 60); i++) cena.quadro(); };
  cena.perigos.lista.length = 0;
  fenix.chegando = 0;
  fenix.espera = 1e9;
  fenix.e.vida = fenix.e.vidaMax * vida;
  while (F.fases[fenix.etapa] && vida <= F.fases[fenix.etapa].vida) fenix.etapa++;
  const lugar = onde ?? { x: 0, y: 0 };
  Object.assign(cena.jogador, lugar);
  Object.assign(fenix.e, { x: lugar.x + cos(a) * d, y: lugar.y + sin(a) * d, intocavel: false, altura: 0 });
  return { cena, fenix, e: fenix.e };
}

/** A luta até o ovo já poder apanhar. */
export function noOvo(dados) {
  const l = luta(dados);
  l.fenix.relogio = 60;
  l.cena.danificar(l.e, 1e9, 'fogo');
  l.cena.correr(F.ovo.cai + 0.05);
  return l;
}

/** Põe a maré num momento qualquer da volta dela. */
export function girarMare(mare, segundo = sorte(0, 25.5)) { for (let t = 0; t < segundo; t += DT) mare.avancar(DT); }

/** Em que degrau a lava estará em cada quadro daqui para a frente. */
export function futuro(mare, segundos) {
  const irma = Object.assign(Object.create(Mare.prototype), mare, { pedido: { ...mare.pedido }, buraco: { ...mare.buraco } });
  const quadros = [];
  for (let t = 0; t <= segundos + 0.1; t += DT) { quadros.push({ fase: irma.fase, resta: irma.resta, nivel: irma.nivel, passo: irma.passo }); irma.avancar(DT); }
  return { quadros, lava: (x, y, t) => mare.mapa.degrau[mare.celula(x, y + PES)] <= quadros[Math.min(quadros.length - 1, Math.round(t * 60))].passo };
}
export const fogos = (cena) => cena.rastros.lista.filter((f) => f.resta > 0).map((f) => ({ forma: 'circulo', x: f.x, y: f.y - PES, raio: f.raio - 1, dano: 1, t: f.t, aviso: 0, ativo: f.resta + f.t }));
