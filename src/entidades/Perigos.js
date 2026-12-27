import { tocar } from '../sistemas/som.js';
import { COR } from '../arte/paleta.js';
import { tocaPerigo, fereEm, fimDoPerigo, raioDoAnel, anguloDoAnel } from '../sistemas/perigo.js';

const LADOS = 48; // do anel parado: ele é feito de trapézios, porque um traço de 800 px de grossura se sobrepõe
const VOLTA = Array.from({ length: LADOS + 1 }, (_, i) => ({ x: Math.cos((i / LADOS) * Math.PI * 2), y: Math.sin((i / LADOS) * Math.PI * 2) }));
const ATE_FORA = 640; // cobre a tela inteira, esteja o meio onde estiver
const VENTOS = 7;

/**
 * Tudo o que é avisado no chão antes de ferir. Formas: circulo, faixa, leque e anel.
 * Um perigo com "teia" não fere: enquanto Asahi está nele, os poderes recarregam mais devagar.
 * Modos de desenho: "emenda" (leque que é fatia de um maior), "parado" (anel que não se move: fere tudo do lado de fora) e
 * "adiante" (anel que não vem sozinho: a brecha azul só aparece na frente dele),
 * "corpo" (anel que é o corpo de um chefe: só as bordas em rosa, para ele aparecer; "giro" roda a brecha),
 * "leve" (círculo que deixa ver o corpo do chefe girando dentro dele),
 * "fica" (faixa sem dano que continua à vista enquanto o corpo passa por ela).
 */
export class Perigos {
  constructor(cena) {
    this.cena = cena;
    this.lista = [];
    // Acima da horda, para o aviso continuar visível com a tela cheia.
    this.g = cena.add.graphics().setDepth(18);
  }

  /** "atraso" segura o aviso; "dono" permite apagar tudo quando o chefe cai. */
  criar(p) {
    const novo = { t: -(p.atraso ?? 0), aviso: 0.8, ativo: 0.15, dano: 0, cor: COR.perigo, dono: null, disparou: false, ...p };
    novo.cor ??= COR.perigo;
    this.lista.push(novo);
    return novo;
  }

  apagarDe(dono) { this.lista = this.lista.filter((p) => p.dono !== dono); }

  /** No Tempo Parado, só os perigos dos chefes continuam correndo. */
  avancar(dt, soDeChefes = false) {
    const { cena } = this;
    const { jogador } = cena;
    cena.enredada = false;
    const { lista } = this;
    for (let i = lista.length - 1; i >= 0; i--) {
      const p = lista[i];
      if (soDeChefes && !p.dono?.dados) continue;
      p.t += dt;
      if (!p.disparou && p.t >= p.aviso) {
        p.disparou = true;
        p.aoDisparar?.(p);
        if (p.dono?.dados && !p.teia) tocar('impacto', p); // só os golpes dos chefes pesam
      }
      if (fereEm(p, p.t, jogador.x, jogador.y)) jogador.ferir(p.dano, p.causa);
      if (p.teia && p.disparou && tocaPerigo(p, p.t, jogador.x, jogador.y, 0)) cena.enredada = true;
      if (p.t >= fimDoPerigo(p)) lista.splice(i, 1);
    }
  }

  desenhar(tempo) {
    const g = this.g.clear();
    for (const p of this.lista) {
      if (p.t < 0) continue;
      const f = Math.min(1, p.t / p.aviso);
      if (p.teia) this.desenharTeia(g, p, f, tempo);
      else if (p.forma === 'circulo') this.desenharCirculo(g, p, f);
      else if (p.forma === 'faixa') this.desenharFaixa(g, p, f);
      else if (p.forma === 'leque') p.emenda ? this.desenharFatia(g, p, f) : this.desenharLeque(g, p, f);
      else if (p.parado) this.desenharOlho(g, p, f);
      else this.desenharAnel(g, p, f);
    }
  }

  desenharCirculo(g, p, f) {
    if (p.disparou) { g.fillStyle(COR.perigoClaro, p.ilhas || p.leve ? 0.42 : 0.75).fillCircle(p.x, p.y, p.raio); if (p.ilhas) this.desenharIlhas(g, p, 1); return; }
    g.fillStyle(p.cor, 0.16).fillCircle(p.x, p.y, p.raio);
    g.fillStyle(p.cor, 0.3).fillCircle(p.x, p.y, p.raio * f);
    g.lineStyle(2, p.cor, 1).strokeCircle(p.x, p.y, p.raio);
    if (p.ilhas) this.desenharIlhas(g, p, f);
  }

  /** As ilhas seguras de um círculo grande: o azul cobre o rosa. */
  desenharIlhas(g, p, f) {
    for (const i of p.ilhas) {
      g.fillStyle(COR.seguro, 0.42 + 0.2 * f).fillCircle(i.x, i.y, i.raio);
      g.lineStyle(2, 0xffffff, 0.9).strokeCircle(i.x, i.y, i.raio);
      g.lineStyle(1, COR.seguro, 1).strokeCircle(i.x, i.y, i.raio * (1.3 - 0.3 * f));
    }
  }

  /** Quadrilátero da faixa, com meia-largura h e comprimento até a fração "ate". */
  quadro(p, h, ate = 1) {
    const dx = p.x2 - p.x;
    const dy = p.y2 - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const nx = (-dy / d) * h;
    const ny = (dx / d) * h;
    const x2 = p.x + dx * ate;
    const y2 = p.y + dy * ate;
    return [{ x: p.x + nx, y: p.y + ny }, { x: x2 + nx, y: y2 + ny }, { x: x2 - nx, y: y2 - ny }, { x: p.x - nx, y: p.y - ny }];
  }

  desenharFaixa(g, p, f) {
    const h = p.largura / 2;
    if (p.disparou) {
      if (p.dano) g.fillStyle(COR.perigoClaro, p.fraca ? 0.3 : 0.8).fillPoints(this.quadro(p, h), true);
      else if (p.fica) g.fillStyle(p.cor, 0.24).fillPoints(this.quadro(p, h), true).lineStyle(1, p.cor, 0.6).strokePoints(this.quadro(p, h), true);
      return;
    }
    g.fillStyle(p.cor, 0.14).fillPoints(this.quadro(p, h), true);
    g.fillStyle(p.cor, 0.28).fillPoints(this.quadro(p, h, f), true);
    g.lineStyle(p.dano ? 2 : 1, p.cor, p.dano ? 1 : 0.6).strokePoints(this.quadro(p, h), true);
  }

  desenharLeque(g, p, f) {
    const fatia = (raio, cor, alfa) => g.fillStyle(cor, alfa).slice(p.x, p.y, raio, p.angulo - p.abertura, p.angulo + p.abertura).fillPath();
    if (p.disparou) { if (p.dano) fatia(p.raio, COR.perigoClaro, 0.75); return; }
    fatia(p.raio, p.cor, 0.14);
    fatia(p.raio * f, p.cor, 0.22);
    g.lineStyle(2, p.cor, 1).slice(p.x, p.y, p.raio, p.angulo - p.abertura, p.angulo + p.abertura).strokePath();
  }

  /** Uma fatia de um leque maior. Só risca o arco e, nas pontas, o lado de fora: "borda" é -1 na primeira e 1 na última. */
  desenharFatia(g, p, f) {
    const de = p.angulo - p.abertura;
    const ate = p.angulo + p.abertura;
    if (p.disparou) { g.fillStyle(COR.perigoClaro, 0.75).slice(p.x, p.y, p.raio, de, ate).fillPath(); return; }
    g.fillStyle(p.cor, 0.14).slice(p.x, p.y, p.raio, de, ate).fillPath();
    g.fillStyle(p.cor, 0.26).slice(p.x, p.y, p.raio * f, de, ate).fillPath();
    g.lineStyle(2, p.cor, 1).beginPath().arc(p.x, p.y, p.raio, de, ate).strokePath();
    if (p.borda) { const a = p.borda < 0 ? de : ate; g.lineBetween(p.x, p.y, p.x + Math.cos(a) * p.raio, p.y + Math.sin(a) * p.raio); }
  }

  /** O anel que não anda: fere quem está fora da roda. Dentro fica o azul de lugar seguro; fora, um rosa bem fraco e o vento girando. */
  desenharOlho(g, p, f) {
    const { x, y } = p;
    const r = p.r0 - p.espessura / 2;
    g.fillStyle(p.disparou ? COR.perigoClaro : p.cor, p.disparou ? 0.34 : 0.04 + 0.07 * f);
    for (let i = 0; i < LADOS; i++) {
      const a = VOLTA[i];
      const b = VOLTA[i + 1];
      g.fillTriangle(x + a.x * r, y + a.y * r, x + a.x * ATE_FORA, y + a.y * ATE_FORA, x + b.x * ATE_FORA, y + b.y * ATE_FORA);
      g.fillTriangle(x + a.x * r, y + a.y * r, x + b.x * ATE_FORA, y + b.y * ATE_FORA, x + b.x * r, y + b.y * r);
    }
    for (let i = 0; i < VENTOS; i++) {
      const de = p.t * (3.4 - i * 0.3) + i * 2.1;
      g.lineStyle(2, p.disparou ? COR.perigoClaro : p.cor, 0.2 + 0.5 * f).beginPath().arc(x, y, r + 22 + i * 38, de, de + 0.75).strokePath();
    }
    g.fillStyle(COR.seguro, 0.1).fillCircle(x, y, r);
    g.lineStyle(3, p.disparou ? COR.perigoClaro : p.cor, 0.55 + 0.45 * f).strokeCircle(x, y, r + 1);
    g.lineStyle(1, COR.seguro, 0.9).strokeCircle(x, y, r - 3);
  }

  /** O anel mostra a brecha em azul desde o aviso. Com velocidade negativa, ele fecha em vez de abrir. */
  desenharAnel(g, p, f) {
    const fim = p.r0 + p.velocidade * p.ativo;
    const angulo = anguloDoAnel(p, p.t);
    if (p.adiante) this.desenharBrecha(g, p, f, fim); else g.fillStyle(COR.seguro, 0.2).slice(p.x, p.y, Math.max(p.r0, fim), angulo - p.brecha, angulo + p.brecha).fillPath();
    const arco = (raio, larg, cor, alfa) => g.lineStyle(larg, cor, alfa).beginPath().arc(p.x, p.y, raio, angulo + p.brecha, angulo - p.brecha + Math.PI * 2).strokePath();
    // O que fecha começa longe: a linha de partida aparece inteira, para ninguém ficar parado nela.
    if (!p.disparou && p.velocidade < 0) arco(p.r0, p.espessura, p.cor, 0.16 + 0.2 * f);
    if (!p.disparou) { arco(p.r0 + (fim - p.r0) * f, 1, p.cor, 0.7); arco(fim, 1, p.cor, 0.35); return; }
    const r = raioDoAnel(p, p.t);
    if (p.corpo) { arco(r - p.espessura / 2, 2, p.cor, 1); arco(r + p.espessura / 2, 2, p.cor, 1); return; }
    arco(r, p.espessura, p.cor, 0.85);
    arco(r, Math.max(2, p.espessura / 3), COR.perigoClaro, 1);
  }

  /** Onde vem mais de um anel, o azul de cada um acende conforme a hora dele chega, e só sobra na frente dele: atrás, já é a vez do outro. */
  desenharBrecha(g, p, f, fim) {
    const de = p.angulo - p.brecha;
    const ate = p.angulo + p.brecha;
    const r = p.disparou ? Math.min(fim - 1, raioDoAnel(p, p.t)) : 0;
    g.fillStyle(COR.seguro, p.disparou ? 0.24 : 0.11 + 0.12 * f).beginPath().arc(p.x, p.y, fim, de, ate);
    if (r) g.arc(p.x, p.y, r, ate, de, true); else g.lineTo(p.x, p.y);
    g.closePath().fillPath();
    g.lineStyle(1, COR.seguro, p.disparou ? 0.7 : 0.3 + 0.4 * f).beginPath().arc(p.x, p.y, fim, de, ate).strokePath();
  }

  desenharTeia(g, p, f, tempo) {
    if (!p.disparou) {
      g.lineStyle(2, 0xc0b8e8, 1).strokeCircle(p.x, p.y, p.raio);
      g.fillStyle(0x201838, 0.35).fillCircle(p.x, p.y, p.raio * f);
      return;
    }
    const acaba = fimDoPerigo(p) - p.t;
    const alfa = Math.min(1, acaba);
    g.fillStyle(0x181030, 0.5 * alfa).fillCircle(p.x, p.y, p.raio);
    // Teia: oito fios presos na borda e voltas que balançam um pouco.
    const ponto = (i, r) => { const q = (i / 8) * Math.PI * 2 + 0.2; return { x: p.x + Math.cos(q) * r, y: p.y + Math.sin(q) * r }; };
    g.lineStyle(1, 0xd8d4f0, 0.75 * alfa);
    for (let i = 0; i < 8; i++) { const q = ponto(i, p.raio); g.lineBetween(p.x, p.y, q.x, q.y); }
    for (const parte of [0.28, 0.52, 0.76, 1]) {
      const r = p.raio * parte;
      const volta = [];
      for (let i = 0; i < 8; i++) volta.push(ponto(i, r), ponto(i + 0.5, r * (0.88 + 0.02 * Math.sin(tempo * 3 + i))));
      g.lineStyle(parte === 1 ? 2 : 1, 0xc0b8e8, alfa).strokePoints(volta, true);
    }
  }
}
